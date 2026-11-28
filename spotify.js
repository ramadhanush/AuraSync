/* ══════════════════════════════════════════════════════
   spotify.js — Spotify Web API + internal lyrics endpoint
   Uses Authorization Code PKCE (no server required)
══════════════════════════════════════════════════════ */

const Spotify = (() => {
  const SCOPES = [
    'user-read-currently-playing',
    'user-read-playback-state',
    'user-read-playback-position',
    'user-modify-playback-state'
  ].join(' ');

  /* Always use 127.0.0.1:8888 (Spotify requires loopback IP instead of localhost) */
  const REDIRECT_URI = 'http://127.0.0.1:8888/';

  let _clientId     = '';
  let _accessToken  = '';
  let _tokenExpiry  = 0;
  let _refreshToken = '';
  let _rateLimitUntil = 0;

  /* ── PKCE ─────────────────────────────────────────── */
  function _rand(len) { const a = new Uint8Array(len); crypto.getRandomValues(a); return a; }
  function _b64u(buf) { return btoa(String.fromCharCode(...buf)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''); }
  async function _sha256(s) { const e = new TextEncoder().encode(s); return new Uint8Array(await crypto.subtle.digest('SHA-256',e)); }
  async function _pkce() { const v=_b64u(_rand(32)), c=_b64u(await _sha256(v)); return {v,c}; }

  /* ── Auth ─────────────────────────────────────────── */
  async function login(clientId) {
    _clientId = clientId;
    localStorage.setItem('lv_cid', clientId);
    const {v,c} = await _pkce();
    localStorage.setItem('lv_pkce', v);
    location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({
      response_type:'code', client_id:clientId, scope:SCOPES,
      redirect_uri:REDIRECT_URI, code_challenge_method:'S256',
      code_challenge:c, state:_b64u(_rand(8))
    });
  }

  async function handleCallback() {
    const p     = new URLSearchParams(location.search);
    const code  = p.get('code');
    const error = p.get('error');
    if (error)  return { error };
    if (!code)  return null;
    const cid = localStorage.getItem('lv_cid') || '';
    const ver = localStorage.getItem('lv_pkce') || '';
    if (!cid || !ver) return { error:'Missing credentials' };
    const res  = await fetch('https://accounts.spotify.com/api/token', {
      method:'POST',
      headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body: new URLSearchParams({ grant_type:'authorization_code', code,
        redirect_uri:REDIRECT_URI, client_id:cid, code_verifier:ver })
    });
    const d = await res.json();
    if (d.error) return { error: d.error_description || d.error };
    _store(d, cid);
    history.replaceState({}, '', location.pathname);
    return { ok:true };
  }

  function _store(d, cid) {
    _accessToken  = d.access_token;
    _refreshToken = d.refresh_token || _refreshToken;
    _tokenExpiry  = Date.now() + (d.expires_in - 60) * 1000;
    _clientId     = cid || _clientId;
    localStorage.setItem('lv_at',  _accessToken);
    localStorage.setItem('lv_rt',  _refreshToken);
    localStorage.setItem('lv_exp', _tokenExpiry);
  }

  function loadStored() {
    _clientId    = localStorage.getItem('lv_cid') || '';
    _accessToken = localStorage.getItem('lv_at')  || '';
    _refreshToken= localStorage.getItem('lv_rt')  || '';
    _tokenExpiry = Number(localStorage.getItem('lv_exp') || 0);
    return !!_accessToken;
  }

  async function _refresh() {
    if (!_refreshToken || !_clientId) return false;
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method:'POST',
      headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body: new URLSearchParams({ grant_type:'refresh_token',
        refresh_token:_refreshToken, client_id:_clientId })
    });
    const d = await res.json();
    if (d.access_token) { _store(d); return true; }
    return false;
  }

  async function _token() {
    if (!_accessToken) return null;
    if (Date.now() > _tokenExpiry) { if (!await _refresh()) return null; }
    return _accessToken;
  }

  function logout() {
    ['lv_at','lv_rt','lv_exp','lv_cid','lv_pkce'].forEach(k=>localStorage.removeItem(k));
    _accessToken=_refreshToken=_clientId=''; _tokenExpiry=0;
  }

  function isLoggedIn() { return !!_accessToken; }
  function getClientId() { return _clientId; }
  async function getAccessToken() { return _token(); }

  /* ── API helpers ──────────────────────────────────── */
  async function _api(path, extraHeaders={}, attempt=0, method='GET') {
    if (Date.now() < _rateLimitUntil) {
      return { error: 429, retryAfter: Math.ceil((_rateLimitUntil - Date.now()) / 1000), message: 'Rate limited — waiting to retry' };
    }
    const token = await _token();
    if (!token) return null;
    const res = await fetch('https://api.spotify.com/v1' + path, {
      method,
      headers: { Authorization:'Bearer '+token, ...extraHeaders }
    });
    if (res.status===401 && attempt===0) { await _refresh(); return _api(path, extraHeaders, 1, method); }
    if (res.status===204 || res.status===202) return { ok: true };
    if (!res.ok) {
      const errJson = await res.json().catch(()=>null);
      let retryAfter = 0;
      if (res.status === 429) {
        const ra = parseInt(res.headers.get('Retry-After') || '', 10);
        retryAfter = Number.isFinite(ra) && ra > 0 ? ra : 60;
        _rateLimitUntil = Date.now() + retryAfter * 1000;
      }
      return { error: res.status, retryAfter, message: errJson?.error?.message || '' };
    }
    return res.json().catch(()=>({ ok: true }));
  }

  /* Current playback with RTT-adjusted progress */
  async function getCurrentlyPlaying() {
    const t0  = performance.now();
    const data = await _api('/me/player?additional_types=track,episode');
    const rtt = performance.now() - t0;
    if (!data) return { authError: true };
    if (data.error === 401 || data.error === 403) return { authError: true, status: data.error, message: data.message };
    if (data.error) return { apiError: true, status: data.error, retryAfter: data.retryAfter, message: data.message };
    if (data.ok && !data.item) return { idle: true };
    if (!data.item) return { idle: true };
    const adj = data.is_playing ? Math.round(rtt / 2) : 0;
    const item = data.item;
    const artists = Array.isArray(item.artists) ? item.artists : [];
    const album = item.album || item.show || {};
    return {
      isPlaying:     data.is_playing,
      progressMs:    (data.progress_ms || 0) + adj,
      durationMs:    item.duration_ms || 180000,
      volumePercent: data.device?.volume_percent ?? 80,
      trackId:       item.id,
      trackName:     item.name,
      artistId:      artists[0]?.id || '',
      artistName:    artists.map(a=>a.name).join(', ') || item.show?.publisher || '',
      albumName:     album.name || '',
      albumArtUrl:   album.images?.[0]?.url || item.images?.[0]?.url || '',
      albumArtSmall: album.images?.[1]?.url || album.images?.[0]?.url || item.images?.[0]?.url || '',
      serverMs:      Date.now()
    };
  }

  async function togglePlayPause(currentlyPlaying) {
    return _api(currentlyPlaying ? '/me/player/pause' : '/me/player/play', {}, 0, 'PUT');
  }

  async function nextTrack() {
    return _api('/me/player/next', {}, 0, 'POST');
  }

  async function prevTrack() {
    return _api('/me/player/previous', {}, 0, 'POST');
  }

  async function setVolume(percent) {
    const p = Math.max(0, Math.min(100, Math.round(percent)));
    return _api('/me/player/volume?volume_percent=' + p, {}, 0, 'PUT');
  }

  async function getQueue() {
    const data = await _api('/me/player/queue');
    if (!data || data.error || !Array.isArray(data.queue)) return [];
    return data.queue.slice(0, 10).map(item => ({
      id: item.id,
      name: item.name,
      artist: (item.artists || []).map(a => a.name).join(', '),
      art: item.album?.images?.[2]?.url || item.album?.images?.[1]?.url || item.album?.images?.[0]?.url || ''
    }));
  }

  const _genreCache = new Map();

  /* Fetch artist genres to help classify the song's style/vibe (cached) */
  async function getArtistGenres(artistId) {
    if (!artistId) return [];
    if (_genreCache.has(artistId)) return _genreCache.get(artistId);
    const data = await _api('/artists/' + artistId).catch(() => null);
    const genres = Array.isArray(data?.genres) ? data.genres : [];
    _genreCache.set(artistId, genres);
    return genres;
  }

  /* Audio features endpoint was deprecated by Spotify for new apps (returns 403).
     Kept as a no-op returning null so we don't spam 403 errors in console. */
  async function getAudioFeatures() {
    return null;
  }

  /* Internal spclient endpoint is restricted to first-party web player tokens. */
  async function getSpotifyLyrics() {
    return null;
  }

  return {
    login, handleCallback, loadStored,
    isLoggedIn, getClientId, getAccessToken, logout,
    getCurrentlyPlaying, getArtistGenres, getAudioFeatures, getSpotifyLyrics,
    togglePlayPause, nextTrack, prevTrack, setVolume, getQueue
  };
})();
