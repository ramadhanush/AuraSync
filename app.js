/* ══════════════════════════════════════════════════════
   app.js — Main controller (v2 — word universe)
══════════════════════════════════════════════════════ */

/* ═══ State ════════════════════════════════════════════ */
const S = {
  track:        null,
  lyrics:       null,
  flatWords:    [],
  progressMs:   0,
  serverMs:     0,
  pollTimer:    null,
  rafId:        null,
  syncOffsetMs: 0,
  settings: {
    wordSize:  90,
    lyricStyle:'auto',
    theme:     'auto',
    bgEnabled: true,
    showAll:   true,
    romanize:  true,
    singBar:   false,
    keepControlsOpen: false,
    reactor:   'auto',
    npStyle:   'floating_vinyl',
    perfMode:  'auto',
    fontColor: 'auto',
    fontFamily:'auto',
    noLyricsStyle: 'auto',
    colorGradient: 'auto',
    scene3D: 'auto',
    emojiFx: true,
    autoWordSize: true,
    lyricsEnabled: true,
    bgAnim: 'auto',
    coverBackdrop: true,
    randVibes: []
  }
};

/* ═══ DOM ══════════════════════════════════════════════ */
const D = {
  setup:       document.getElementById('setup-screen'),
  viz:         document.getElementById('viz-screen'),
  btnAuth:     document.getElementById('btn-spotify-auth'),
  btnLaunch:   document.getElementById('btn-launch'),
  btnBack:     document.getElementById('btn-back'),
  btnFS:       document.getElementById('btn-fullscreen'),
  btnSettings: document.getElementById('btn-settings'),
  btnCloseSet: document.getElementById('btn-close-settings'),
  btnPcAudio:  document.getElementById('btn-pc-audio'),
  btnMicAudio: document.getElementById('btn-mic-audio'),
  btnPcHud:    document.getElementById('btn-pc-audio-hud'),
  cidInput:    document.getElementById('client-id-input'),
  authStatus:  document.getElementById('auth-status'),
  setupError:  document.getElementById('setup-error'),
  albumArt:    document.getElementById('album-art'),
  trackName:   document.getElementById('track-name'),
  artistName:  document.getElementById('artist-name'),
  srcBadge:    document.getElementById('lyrics-src-badge'),
  progressFill:document.getElementById('progress-fill'),
  timeElapsed: document.getElementById('time-elapsed'),
  timeTotal:   document.getElementById('time-total'),
  syncWrap:    document.getElementById('sync-offset-wrap'),
  syncToggle:  document.getElementById('sync-toggle-btn'),
  syncReset:   document.getElementById('sync-reset'),
  syncM250:    document.getElementById('sync-m250'),
  syncM50:     document.getElementById('sync-m50'),
  syncP50:     document.getElementById('sync-p50'),
  syncP250:    document.getElementById('sync-p250'),
  syncLabel:   document.getElementById('sync-label'),
  noLyrics:    document.getElementById('no-lyrics'),
  idleState:   document.getElementById('idle-state'),
  settingsPanel:document.getElementById('settings-panel'),
  wordSzSlider: document.getElementById('font-size-slider'),
  styleSelect:  document.getElementById('lyric-style-select'),
  themeSelect:  document.getElementById('theme-select'),
  bgToggle:     document.getElementById('bg-toggle'),
  showAllToggle:document.getElementById('show-all-toggle'),
  romanizeToggle:document.getElementById('romanize-toggle'),
  singBar:      document.getElementById('sing-line-bar'),
  singCurrent:  document.getElementById('sing-line-current'),
  singNext:     document.getElementById('sing-line-next'),
  singBarToggle:document.getElementById('singbar-toggle'),
  coverBackdrop:document.getElementById('cover-backdrop'),
  playerDock:   document.getElementById('player-dock'),
  btnDockToggle:document.getElementById('btn-dock-toggle'),
  btnPrev:      document.getElementById('btn-prev'),
  btnPlayPause: document.getElementById('btn-playpause'),
  btnNext:      document.getElementById('btn-next'),
  volSlider:    document.getElementById('vol-slider'),
  btnQueue:     document.getElementById('btn-queue'),
  queuePanel:   document.getElementById('queue-panel'),
  queueList:    document.getElementById('queue-list'),
  btnCloseQueue:document.getElementById('btn-close-queue'),
  keepControlsToggle: document.getElementById('keep-controls-toggle'),
  reactorSelect: document.getElementById('reactor-select'),
  npStyleSelect: document.getElementById('np-style-select'),
  perfSelect:    document.getElementById('perf-select'),
  fontColorSelect: document.getElementById('font-color-select'),
  fontFamilySelect: document.getElementById('font-family-select'),
  noLyricsSelect: document.getElementById('no-lyrics-select'),
  gradientSelect: document.getElementById('gradient-select'),
  scene3DSelect: document.getElementById('scene-3d-select'),
  emojiFxToggle: document.getElementById('emoji-fx-toggle'),
  autoSizeToggle: document.getElementById('auto-size-toggle')
};

/* ═══ Helpers ══════════════════════════════════════════ */
function fmt(ms) {
  const s=Math.floor(ms/1000);
  return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
    s.style.opacity = '1';
  });
  const el = document.getElementById(id);
  el.style.display  = 'flex';
  el.style.opacity  = '1';
  el.classList.add('active');
}

function setAuthStatus(msg,type='info') {
  D.authStatus.textContent=msg;
  D.authStatus.className='status-badge '+type;
}

function showError(msg) {
  D.setupError.textContent=msg;
  D.setupError.classList.remove('hidden');
}

function estimatedMs() {
  if (!S.track?.isPlaying) return S.progressMs;
  return Math.min(S.progressMs + (Date.now()-S.serverMs), S.track.durationMs||Infinity);
}

/* ═══ Settings ═════════════════════════════════════════ */
let _detectedVibe = 'dreamy';
let _detectedPalette = null;

function applyActiveVibe() {
  const vibeToUse = S.settings.theme !== 'auto' ? S.settings.theme : _detectedVibe;
  const paletteToUse = S.settings.theme !== 'auto' ? null : _detectedPalette;
  const seedStr = S.track ? (S.track.trackId || S.track.trackName) : 'preview';
  const vibeLabel = Visualizer.applyVibe(
    vibeToUse,
    'auto',
    paletteToUse,
    seedStr,
    S.settings.lyricStyle,
    S.settings.reactor || 'auto'
  );
  if (S.track) {
    const srcText = S.lyrics?.source || (S.lyrics ? 'plain lyrics' : 'no lyrics');
    D.srcBadge.textContent = `${vibeLabel} · ${srcText}`;
  }
}

function _detectAutoWordSize() {
  const minDim = Math.min(window.innerWidth * 0.78, window.innerHeight);
  // Scales smoothly from ~85% on small laptops up to ~160% on large 32-inch/4K screens
  const pct = Math.round(Math.max(75, Math.min(185, (minDim / 780) * 105)) / 5) * 5;
  return pct;
}

function applySettings(reapplyVibe = false) {
  const { wordSize, autoWordSize, bgEnabled, showAll, singBar, keepControlsOpen, npStyle, perfMode, fontColor, fontFamily, noLyricsStyle, colorGradient, scene3D, emojiFx, bgAnim, coverBackdrop } = S.settings;
  const effWordSize = autoWordSize !== false ? _detectAutoWordSize() : wordSize;
  const wordSzVal = document.getElementById('word-size-val');
  if (wordSzVal) wordSzVal.textContent = (autoWordSize !== false ? 'Auto · ' : '') + effWordSize + '%';
  if (D.wordSzSlider && autoWordSize !== false) D.wordSzSlider.value = effWordSize;
  document.documentElement.style.setProperty('--lyric-text-color', fontColor || 'auto');
  document.documentElement.style.setProperty('--lyric-font-override', fontFamily || 'auto');
  if (fontFamily && fontFamily !== 'auto') {
    document.documentElement.style.setProperty('--lyric-font', fontFamily);
  }
  const seedStr = S.track ? (S.track.trackId || S.track.trackName) : 'preview';
  if (Visualizer.setNoLyricsStyle) Visualizer.setNoLyricsStyle(noLyricsStyle || 'auto', seedStr);
  if (Visualizer.setColorGradient) Visualizer.setColorGradient(colorGradient || 'auto', fontColor || 'auto');
  if (Visualizer.set3DScene) Visualizer.set3DScene(scene3D || 'auto', seedStr);
  if (Visualizer.setEmojiFx) Visualizer.setEmojiFx(emojiFx !== false);
  if (Visualizer.setBgAnim) Visualizer.setBgAnim(bgAnim || 'auto');
  Visualizer.setEnabled(bgEnabled);
  if (Visualizer.setPerfMode) Visualizer.setPerfMode(perfMode || 'auto');
  if (Visualizer.wordUniverse) {
    Visualizer.wordUniverse.baseSize = effWordSize;
    Visualizer.wordUniverse.showAll  = showAll;
    Visualizer.wordUniverse._layoutBookRows?.();
  }
  const lyricsOn = S.settings.lyricsEnabled !== false;
  const wuEl = document.getElementById('word-universe');
  if (wuEl) wuEl.style.display = lyricsOn ? '' : 'none';
  if (!lyricsOn) {
    Visualizer.setNoLyricsMode(true, S.settings.theme !== 'auto' ? S.settings.theme : _detectedVibe);
  } else if (S.lyrics?.type === 'synced') {
    Visualizer.setNoLyricsMode(false);
  }
  D.singBar.classList.toggle('hidden', !lyricsOn || !singBar || S.lyrics?.type !== 'synced');
  D.coverBackdrop.style.opacity = (bgEnabled && coverBackdrop !== false) ? '0.14' : '0';
  D.viz.classList.toggle('controls-pinned', !!keepControlsOpen);
  if (keepControlsOpen) D.playerDock.classList.remove('collapsed');

  document.body.className = document.body.className.replace(/np-\S+/g, '').trim();
  document.body.classList.add('np-' + (npStyle || 'floating_vinyl'));

  if (reapplyVibe) applyActiveVibe();
}

function saveSettings() { localStorage.setItem('lv_settings2', JSON.stringify(S.settings)); }
function loadSettings() {
  try { Object.assign(S.settings, JSON.parse(localStorage.getItem('lv_settings2')||'{}')); } catch(_) {}
  if (['glow', 'pop', 'wave', 'slide'].includes(S.settings.lyricStyle)) S.settings.lyricStyle = 'auto';
  if (['dark', 'neon', 'fire', 'ocean', 'pastel'].includes(S.settings.theme)) S.settings.theme = 'auto';
  D.wordSzSlider.value  = S.settings.wordSize;
  const wordSzVal = document.getElementById('word-size-val');
  if (wordSzVal) wordSzVal.textContent = S.settings.wordSize + '%';
  D.styleSelect.value   = S.settings.lyricStyle;
  D.themeSelect.value   = S.settings.theme;
  D.bgToggle.checked    = S.settings.bgEnabled;
  D.showAllToggle.checked = S.settings.showAll;
  D.romanizeToggle.checked = S.settings.romanize !== false;
  D.singBarToggle.checked = !!S.settings.singBar;
  D.keepControlsToggle.checked = !!S.settings.keepControlsOpen;
  D.reactorSelect.value = S.settings.reactor || 'auto';
  D.npStyleSelect.value = S.settings.npStyle || 'floating_vinyl';
  D.perfSelect.value    = S.settings.perfMode || 'auto';
  if (D.fontColorSelect) D.fontColorSelect.value = S.settings.fontColor || 'auto';
  if (D.fontFamilySelect) D.fontFamilySelect.value = S.settings.fontFamily || 'auto';
  if (D.noLyricsSelect) D.noLyricsSelect.value = S.settings.noLyricsStyle || 'auto';
  if (D.gradientSelect) D.gradientSelect.value = S.settings.colorGradient || 'auto';
  if (D.scene3DSelect) D.scene3DSelect.value = S.settings.scene3D || 'auto';
  if (D.emojiFxToggle) D.emojiFxToggle.checked = S.settings.emojiFx !== false;
  if (D.autoSizeToggle) D.autoSizeToggle.checked = S.settings.autoWordSize !== false;
  const lyricsToggle = document.getElementById('lyrics-enabled-toggle');
  if (lyricsToggle) lyricsToggle.checked = S.settings.lyricsEnabled !== false;
  const bgAnimSel = document.getElementById('bg-anim-select');
  if (bgAnimSel) bgAnimSel.value = S.settings.bgAnim || 'auto';
  const coverToggle = document.getElementById('cover-backdrop-toggle');
  if (coverToggle) coverToggle.checked = S.settings.coverBackdrop !== false;
  const savedSync = localStorage.getItem('lv_sync');
  S.syncOffsetMs = savedSync !== null ? Number(savedSync) : 250;
  D.syncLabel.textContent = (S.syncOffsetMs > 0 ? '+' : '') + S.syncOffsetMs + 'ms';
}

/* ═══ Track change ═════════════════════════════════════ */
let _loadingFor = '';

async function onTrackChange(track) {
  S.track     = track;
  S.progressMs = track.progressMs;
  S.serverMs   = track.serverMs;

  // HUD update with modern slide-in animation
  const hudLeft = document.getElementById('hud-left');
  if (hudLeft) {
    hudLeft.classList.remove('track-swap');
    void hudLeft.offsetWidth;
    hudLeft.classList.add('track-swap');
  }
  D.trackName.textContent  = track.trackName;
  D.artistName.textContent = track.artistName;
  D.albumArt.src           = track.albumArtSmall;
  if (D.coverBackdrop && track.albumArtUrl) {
    D.coverBackdrop.style.backgroundImage = `url("${track.albumArtUrl}")`;
  }
  D.timeTotal.textContent  = fmt(track.durationMs);
  D.srcBadge.textContent   = '';

  if (_loadingFor === track.trackId) return;
  _loadingFor = track.trackId;

  _lastSingLineIdx = -99;
  _lastSingWordIdx = -99;
  D.noLyrics.classList.remove('active');
  D.idleState.classList.remove('active');

  // Smooth dissolve-out of old lyrics (scale + blur + fade)
  const wuEl = document.getElementById('word-universe');
  const hadOldLyrics = S.flatWords.length > 0;
  let fadeOutDone = Promise.resolve();
  if (wuEl && hadOldLyrics) {
    wuEl.classList.add('song-out');
    fadeOutDone = new Promise(r => setTimeout(r, 380));
  }

  // 1. Immediately update background & vibe from album art + artist genres (~50-150ms)
  const vibePromise = Promise.all([
    Visualizer.extractVibeFromImage(track.albumArtSmall || track.albumArtUrl).catch(() => ({ vibe: 'dreamy', palette: null })),
    Spotify.getArtistGenres(track.artistId).catch(() => [])
  ]).then(([artVibe, genres]) => {
    if (_loadingFor !== track.trackId) return { artVibe, genres };
    _detectedVibe = Visualizer.classifySongVibe({
      genres,
      wpm: 105,
      artVibe: artVibe.vibe,
      trackName: track.trackName,
      trackId: track.trackId
    });
    _detectedPalette = artVibe.palette;
    applyActiveVibe();
    return { artVibe, genres };
  });

  // 2. Helper to swap in lyrics smoothly after dissolve-out finishes
  const applyLyrics = async (lyrics, artVibe, genres) => {
    await fadeOutDone;
    if (_loadingFor !== track.trackId) return;
    S.lyrics = lyrics;

    if (artVibe && genres) {
      const wpm = LyricsEngine.computeWPM(lyrics);
      _detectedVibe = Visualizer.classifySongVibe({
        genres,
        wpm,
        artVibe: artVibe.vibe,
        trackName: track.trackName,
        trackId: track.trackId
      });
      _detectedPalette = artVibe.palette;
    }

    if (lyrics?.type === 'synced') {
      _lastSingLineIdx = -99;
      _lastSingWordIdx = -99;
      S.flatWords = LyricsEngine.flattenWords(lyrics, S.settings.romanize !== false);
      Visualizer.wordUniverse.load(S.flatWords);
      // Pre-warm 1 frame while still invisible so words appear in position, then bloom in
      const posSec = estimatedMs() / 1000 + S.syncOffsetMs / 1000;
      Visualizer.wordUniverse.update(posSec);
      Visualizer.wordUniverse.render();
      Visualizer.setNoLyricsMode(S.settings.lyricsEnabled === false, _detectedVibe);
      D.noLyrics.classList.remove('active');
      D.singBar.classList.toggle('hidden', S.settings.lyricsEnabled === false || !S.settings.singBar);
    } else {
      S.flatWords = [];
      Visualizer.wordUniverse.load([]);
      D.singCurrent.innerHTML = '';
      D.singNext.textContent = '';
      Visualizer.setNoLyricsMode(true, _detectedVibe);
      D.noLyrics.classList.remove('active');
      D.singBar.classList.add('hidden');
    }

    applyActiveVibe();
    if (wuEl) {
      requestAnimationFrame(() => wuEl.classList.remove('song-out'));
    }
  };

  // 3. Stream fastest synced lyrics immediately, then refine if RichSync arrives
  let earlyApplied = false;
  const lyrics = await LyricsEngine.fetchLyrics({
    trackId:    track.trackId,
    trackName:  track.trackName,
    artistName: track.artistName,
    albumName:  track.albumName,
    durationMs: track.durationMs
  }, async (earlyLrc) => {
    if (_loadingFor !== track.trackId || earlyApplied) return;
    earlyApplied = true;
    const { artVibe, genres } = await vibePromise;
    applyLyrics(earlyLrc, artVibe, genres);
  });

  if (_loadingFor !== track.trackId) return;
  const { artVibe, genres } = await vibePromise;
  // Apply final result if nothing applied yet OR if final is higher-quality word-sync
  if (!earlyApplied || lyrics?.source?.includes('word-sync')) {
    applyLyrics(lyrics, artVibe, genres);
  }
}

/* ═══ Polling ══════════════════════════════════════════ */
async function poll() {
  if (Visualizer.isPcAudioActive?.()) return;
  try {
    const track = await Spotify.getCurrentlyPlaying();

    if (!track || track.authError) {
      Visualizer.setPlayingState?.(false);
      const p = D.idleState.querySelector('p');
      if (p) {
        p.textContent = track?.status === 403
          ? `Spotify 403 Forbidden: ${track.message || 'Check Premium / Users & Access in Developer Dashboard'}`
          : 'Spotify session expired — click ← to reconnect';
      }
      D.idleState.classList.add('active');
      D.noLyrics.classList.remove('active');
      Visualizer.setNoLyricsMode(false);
      D.srcBadge.textContent = track?.status === 403 ? '⚠ Spotify 403' : '⚠ Reconnect Spotify';
      S.track = null;
      return;
    }

    if (track.apiError) {
      Visualizer.setPlayingState?.(false);
      const p = D.idleState.querySelector('p');
      const waitMsg = track.retryAfter ? ` — retrying in ${track.retryAfter}s` : '';
      if (p) p.textContent = `Spotify API Error (${track.status}): ${track.message || 'Rate limited or unavailable'}${waitMsg}`;
      D.idleState.classList.add('active');
      D.noLyrics.classList.remove('active');
      Visualizer.setNoLyricsMode(false);
      D.srcBadge.textContent = track.retryAfter ? `⚠ 429 (${track.retryAfter}s)` : `⚠ Spotify ${track.status}`;
      S.track = null;
      return;
    }

    if (track.idle || !track.trackId) {
      Visualizer.setPlayingState?.(false);
      const p = D.idleState.querySelector('p');
      if (p) p.textContent = 'Play something on Spotify…';
      D.idleState.classList.add('active');
      D.noLyrics.classList.remove('active');
      Visualizer.setNoLyricsMode(false);
      S.track = null;
      return;
    }

    D.idleState.classList.remove('active');
    Visualizer.setPlayingState?.(!!track.isPlaying);

    const isNew = !S.track || track.trackId !== S.track.trackId;
    if (isNew) {
      await onTrackChange(track);
    } else {
      S.progressMs = track.progressMs;
      S.serverMs   = track.serverMs;
      if (S.track) S.track.isPlaying = track.isPlaying;
    }

    // Progress bar + play/pause + volume sync
    const pct = Math.min(100, (track.progressMs/track.durationMs)*100);
    D.progressFill.style.width = pct+'%';
    D.timeElapsed.textContent  = fmt(track.progressMs);
    D.btnPlayPause.textContent = track.isPlaying ? '⏸' : '▶';
    if (typeof track.volumePercent === 'number' && document.activeElement !== D.volSlider) {
      D.volSlider.value = track.volumePercent;
    }

  } catch(e) {
    console.warn('Poll error:', e);
    if (D.srcBadge) D.srcBadge.textContent = '⚠ ' + (e?.message || 'Poll error');
    const p = D.idleState?.querySelector('p');
    if (p) p.textContent = 'Error: ' + (e?.message || 'Check Console (F12)');
    D.idleState?.classList.add('active');
  }
}

let _lastSingLineIdx = -99;
let _lastSingWordIdx = -99;

function updateSingAlongBar() {
  if (!S.settings.singBar || !S.lyrics || S.lyrics.type !== 'synced' || !Visualizer.wordUniverse) {
    D.singBar.style.opacity = '0';
    return;
  }
  const ai = Visualizer.wordUniverse.activeIdx;
  if (ai < 0 || !S.flatWords[ai]) {
    D.singCurrent.innerHTML = '';
    D.singNext.textContent = S.lyrics.lines[0]
      ? (S.settings.romanize !== false && S.lyrics.lines[0].romanText ? S.lyrics.lines[0].romanText : S.lyrics.lines[0].text)
      : '';
    D.singBar.style.opacity = D.singNext.textContent ? '0.85' : '0';
    return;
  }

  D.singBar.style.opacity = '1';
  const curFW = S.flatWords[ai];
  const lineIdx = curFW.lineIdx;
  const wordInLine = curFW.wordInLine;

  if (lineIdx !== _lastSingLineIdx) {
    _lastSingLineIdx = lineIdx;
    _lastSingWordIdx = -99;

    const lineWords = S.flatWords.filter(w => w.lineIdx === lineIdx);
    D.singCurrent.innerHTML = lineWords
      .map((w, i) => `<span class="sl-w" data-wi="${i}">${w.word.replace(/</g, '&lt;')}</span>`)
      .join(' ');

    const nextLine = S.lyrics.lines[lineIdx + 1];
    D.singNext.textContent = nextLine
      ? (S.settings.romanize !== false && nextLine.romanText ? nextLine.romanText : nextLine.text)
      : '';
  }

  if (wordInLine !== _lastSingWordIdx) {
    _lastSingWordIdx = wordInLine;
    const spans = D.singCurrent.querySelectorAll('.sl-w');
    spans.forEach((sp, i) => {
      sp.classList.toggle('past', i < wordInLine);
      sp.classList.toggle('now', i === wordInLine);
    });
  }
}

/* ═══ 60fps tick ════════════════════════════════════════ */
function tick() {
  S.rafId = requestAnimationFrame(tick);

  if (!S.track) return;

  const posMs  = estimatedMs();
  const posSec = posMs / 1000;

  // Update word universe
  if (Visualizer.wordUniverse && S.flatWords.length) {
    Visualizer.wordUniverse.update(posSec + S.syncOffsetMs/1000);
    Visualizer.wordUniverse.render();
    updateSingAlongBar();
  }

  // Smooth progress bar
  if (S.track.isPlaying) {
    const pct = Math.min(100, posMs/S.track.durationMs*100);
    D.progressFill.style.width = pct+'%';
    D.timeElapsed.textContent  = fmt(posMs);
  }
}

/* ═══ HUD & Controls auto-minimize ═════════════════════ */
let _hudTimer;
function showHud() {
  D.viz.classList.add('hud-on');
  clearTimeout(_hudTimer);
  _hudTimer = setTimeout(() => {
    const hoveringPanel = D.settingsPanel?.matches(':hover') || D.queuePanel?.matches(':hover');
    if (hoveringPanel) { showHud(); return; }
    D.viz.classList.remove('hud-on');
    if (!S.settings.keepControlsOpen) {
      D.playerDock?.classList.add('collapsed');
      D.syncWrap?.classList.add('collapsed');
      D.settingsPanel?.classList.add('hidden');
      D.queuePanel?.classList.add('hidden');
    }
  }, 3000);
}

/* ═══ Setup screen ═════════════════════════════════════ */
function initSetup() {
  const cfg = window.LYRICVISION_CONFIG || {};
  const defaultCid = (cfg.CLIENT_ID || '').trim();
  const savedCid = localStorage.getItem('lv_cid') || defaultCid || '';
  if (savedCid) D.cidInput.value = savedCid;

  const btnResetCid = document.getElementById('btn-reset-cid');
  if (btnResetCid) {
    btnResetCid.style.display = defaultCid ? '' : 'none';
    btnResetCid.addEventListener('click', () => {
      localStorage.removeItem('lv_cid');
      D.cidInput.value = defaultCid;
      D.setupError.classList.add('hidden');
    });
  }

  const shouldAutoLaunch = cfg.AUTO_LAUNCH !== false && !sessionStorage.getItem('lv_manual_back');

  if (Spotify.loadStored()) {
    setAuthStatus('✓ Connected to Spotify', 'ok');
    D.btnLaunch.disabled = false;
    if (shouldAutoLaunch && !location.search.includes('code=')) {
      setTimeout(launch, 60);
    }
  }

  if (location.search.includes('code=') || location.search.includes('error=')) {
    setAuthStatus('⏳ Finishing Spotify login…', 'info');
    D.setupError.classList.add('hidden');

    Spotify.handleCallback().then(res => {
      if (res?.ok) {
        setAuthStatus('✓ Authorized! Launching…', 'ok');
        D.btnLaunch.disabled = false;
        sessionStorage.removeItem('lv_manual_back');
        if (cfg.AUTO_LAUNCH !== false || sessionStorage.getItem('lv_autolaunch')) {
          sessionStorage.removeItem('lv_autolaunch');
          launch();
        }
      } else if (res?.error) {
        setAuthStatus('✗ ' + res.error, 'err');
        showError('Auth failed: ' + res.error + '\n\nTip: Clear browser storage (F12 → Application → Local Storage → Clear) then try again.');
      } else {
        setAuthStatus('✗ Unknown error — check Console (F12)', 'err');
      }
    }).catch(e => {
      setAuthStatus('✗ Network error', 'err');
      showError('Could not reach Spotify: ' + e.message);
    });
  }

  D.btnAuth.addEventListener('click', () => {
    const cid = D.cidInput.value.trim();
    if (!cid) { showError('Enter your Spotify Client ID first (or add it to config.js).'); return; }
    sessionStorage.setItem('lv_autolaunch', '1');
    Spotify.login(cid);
  });

  D.btnLaunch.addEventListener('click', launch);

  D.cidInput.addEventListener('input', () => {
    D.setupError.classList.add('hidden');
    D.btnLaunch.disabled = !Spotify.isLoggedIn();
  });
}

/* ═══ Launch ════════════════════════════════════════════ */
async function launch() {
  clearInterval(S.pollTimer);
  cancelAnimationFrame(S.rafId);

  showScreen('viz-screen');
  Visualizer.init();
  if (Visualizer.wordUniverse) {
    Visualizer.wordUniverse.onSectionChange = (energy) => {
      if (S.settings.theme !== 'auto' || S.settings.lyricStyle !== 'auto') return;
      const label = Visualizer.evolveSection(energy);
      const srcText = S.lyrics?.source || 'synced';
      D.srcBadge.textContent = `${label} · ${srcText}`;
    };
  }
  loadSettings();
  applySettings();

  // Start 60fps ticker immediately
  tick();

  // Poll immediately then every 1.2 seconds
  poll();
  S.pollTimer = setInterval(poll, 3500);

  // HUD events
  D.viz.addEventListener('mousemove', showHud);
  D.viz.addEventListener('touchstart', showHud);
  showHud();
}

/* ═══ Settings events ══════════════════════════════════ */
function initSettings() {
  let settingsLocked = localStorage.getItem('lv_settings_locked') === '1';
  const btnLock = document.getElementById('btn-lock-settings');
  const syncLockUI = () => {
    D.settingsPanel?.classList.toggle('pos-locked', settingsLocked);
    if (!btnLock) return;
    btnLock.classList.toggle('locked', settingsLocked);
    btnLock.textContent = settingsLocked ? '🔒' : '🔓';
    btnLock.title = settingsLocked ? 'Position Locked (click to allow dragging)' : 'Lock Settings Position (prevent dragging)';
  };
  syncLockUI();
  btnLock?.addEventListener('click', (e) => {
    e.stopPropagation();
    settingsLocked = !settingsLocked;
    localStorage.setItem('lv_settings_locked', settingsLocked ? '1' : '0');
    syncLockUI();
  });

  // Restore saved panel position if dragged previously
  try {
    const savedPos = JSON.parse(localStorage.getItem('lv_settings_pos') || 'null');
    if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
      const maxX = Math.max(8, window.innerWidth - 320);
      const maxY = Math.max(8, window.innerHeight - 160);
      D.settingsPanel.style.right = 'auto';
      D.settingsPanel.style.left = Math.max(8, Math.min(maxX, savedPos.left)) + 'px';
      D.settingsPanel.style.top  = Math.max(8, Math.min(maxY, savedPos.top)) + 'px';
    }
  } catch (_) {}

  // Free drag via .settings-header
  const header = D.settingsPanel?.querySelector('.settings-header');
  if (header) {
    let dragging = false, offX = 0, offY = 0;
    header.addEventListener('pointerdown', (e) => {
      if (settingsLocked || e.target.closest('button')) return;
      dragging = true;
      const rect = D.settingsPanel.getBoundingClientRect();
      offX = e.clientX - rect.left;
      offY = e.clientY - rect.top;
      D.settingsPanel.style.right = 'auto';
      D.settingsPanel.style.left = rect.left + 'px';
      D.settingsPanel.style.top = rect.top + 'px';
      header.setPointerCapture?.(e.pointerId);
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const w = D.settingsPanel.offsetWidth || 420;
      const h = D.settingsPanel.offsetHeight || 300;
      const nx = Math.max(8, Math.min(window.innerWidth - w - 8, e.clientX - offX));
      const ny = Math.max(8, Math.min(window.innerHeight - Math.min(h, 120) - 8, e.clientY - offY));
      D.settingsPanel.style.left = nx + 'px';
      D.settingsPanel.style.top = ny + 'px';
    });
    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      const left = parseFloat(D.settingsPanel.style.left);
      const top = parseFloat(D.settingsPanel.style.top);
      if (Number.isFinite(left) && Number.isFinite(top)) {
        localStorage.setItem('lv_settings_pos', JSON.stringify({ left, top }));
      }
    });
  }

  D.btnSettings.addEventListener('click', (e)=>{
    e.stopPropagation();
    D.settingsPanel.classList.toggle('hidden');
  });
  D.btnCloseSet.addEventListener('click', ()=>D.settingsPanel.classList.add('hidden'));

  // Always close Settings when clicking anywhere outside it
  document.addEventListener('pointerdown', (e) => {
    if (D.settingsPanel.classList.contains('hidden')) return;
    if (D.settingsPanel.contains(e.target) || D.btnSettings.contains(e.target)) return;
    D.settingsPanel.classList.add('hidden');
  });

  const btnUpdate = document.getElementById('btn-check-update');
  const updateStatus = document.getElementById('update-status');
  btnUpdate?.addEventListener('click', async () => {
    btnUpdate.disabled = true;
    if (updateStatus) updateStatus.textContent = 'Checking GitHub…';
    try {
      const res = await fetch('/api/update', { method: 'POST' });
      if (res.status === 404) {
        if (updateStatus) updateStatus.textContent = 'Restart python server.py once to enable live update';
        btnUpdate.disabled = false;
        return;
      }
      const data = await res.json();
      if (data.ok && data.updated) {
        if (updateStatus) updateStatus.textContent = `Updated v${data.localVer} → v${data.remoteVer}! Refreshing…`;
        setTimeout(() => location.replace(location.pathname + '?u=' + Date.now()), 700);
      } else if (data.ok) {
        if (updateStatus) updateStatus.textContent = `Up to date (v${data.localVer})`;
        btnUpdate.disabled = false;
      } else {
        if (updateStatus) updateStatus.textContent = `Error: ${data.error || 'Failed'}`;
        btnUpdate.disabled = false;
      }
    } catch (e) {
      if (updateStatus) updateStatus.textContent = 'Update failed (check server)';
      btnUpdate.disabled = false;
    }
  });

  const btnRandomize     = document.getElementById('btn-randomize-look');
  const btnRandomizeWild = document.getElementById('btn-randomize-wild');
  const btnResetAuto     = document.getElementById('btn-reset-auto');
  const randStatus       = document.getElementById('randomize-status');
  const vibeChips        = document.querySelectorAll('#vibe-chips .vibe-chip');
  if (!Array.isArray(S.settings.randVibes)) S.settings.randVibes = [];

  const syncVibeChips = () => {
    vibeChips.forEach(ch => ch.classList.toggle('active', S.settings.randVibes.includes(ch.dataset.vibe)));
  };
  syncVibeChips();
  vibeChips.forEach(ch => {
    ch.addEventListener('click', () => {
      const v = ch.dataset.vibe;
      const idx = S.settings.randVibes.indexOf(v);
      if (idx >= 0) S.settings.randVibes.splice(idx, 1);
      else S.settings.randVibes.push(v);
      syncVibeChips();
      saveSettings();
      if (randStatus) {
        randStatus.textContent = S.settings.randVibes.length
          ? `Vibes: ${S.settings.randVibes.join(', ')}`
          : 'Auto (Matches Song)';
      }
    });
  });

  const VIBE_POOLS = {
    chill:     { choreos: ['wave_ribbon', 'horizon_glide', 'ig_story', 'bloom_float'], scenes: ['aurelia_3d', 'moonlight_meadow_3d', 'sunset_horizon_3d', 'particle_love_3d'], grads: ['aurora', 'moonlight', 'ocean', 'emerald'], bgs: ['waves', 'stars', 'bubbles'] },
    dreamy:    { choreos: ['constellation', 'horizon_glide', 'bloom_float', 'sphere_globe_3d', 'carousel_ring_3d'], scenes: ['aurelia_3d', 'particle_love_3d', 'cosmic_galaxy_3d', 'moonlight_meadow_3d'], grads: ['cosmic', 'moonlight', 'aurora', 'ocean'], bgs: ['stars', 'waves', 'petals'] },
    romantic:  { choreos: ['bloom_float', 'wave_ribbon', 'ig_story', 'carousel_ring_3d'], scenes: ['aurelia_3d', 'moonlight_meadow_3d', 'sunset_horizon_3d'], grads: ['sunset', 'cosmic', 'aurora', 'solar'], bgs: ['petals', 'waves', 'bubbles'] },
    sad:       { choreos: ['rain_drop', 'typewriter_stack', 'ig_story', 'constellation'], scenes: ['rain_storm_3d', 'moonlight_meadow_3d', 'aurelia_3d'], grads: ['rain_night', 'moonlight', 'ocean'], bgs: ['rain', 'waves', 'stars'] },
    rap:       { choreos: ['kinetic_slam', 'typewriter_glitch', 'orbital_vortex', 'plain_sight_3d'], scenes: ['wireframe_terrain', 'kinetic_polyhedron', 'star_tunnel'], grads: ['sunset', 'cyber', 'solar'], bgs: ['fire', 'lightning', 'stars'] },
    energetic: { choreos: ['orbital_vortex', 'typewriter_glitch', 'karaoke_sweep', 'helix_spiral_3d'], scenes: ['star_tunnel', 'wireframe_terrain', 'aurora_ribbons_3d', 'particle_love_3d'], grads: ['cyber', 'aurora', 'cosmic'], bgs: ['lightning', 'stars', 'waves'] },
    rock:      { choreos: ['spotlight_stage', 'kinetic_slam', 'orbital_vortex', 'helix_spiral_3d'], scenes: ['wireframe_terrain', 'kinetic_polyhedron', 'cosmic_galaxy_3d', 'particle_love_3d'], grads: ['sunset', 'cyber', 'rain_night'], bgs: ['lightning', 'fire', 'stars'] },
    happy:     { choreos: ['bloom_float', 'karaoke_sweep', 'wave_ribbon', 'ig_story'], scenes: ['sunset_horizon_3d', 'cosmic_galaxy_3d', 'aurelia_3d'], grads: ['solar', 'sunset', 'aurora', 'emerald'], bgs: ['bubbles', 'waves', 'petals'] },
    jazz:      { choreos: ['typewriter_stack', 'spotlight_stage', 'horizon_glide', 'ig_story'], scenes: ['rain_storm_3d', 'moonlight_meadow_3d', 'sunset_horizon_3d'], grads: ['solar', 'moonlight', 'sunset'], bgs: ['rain', 'petals', 'waves'] },
    ig_story:  { choreos: ['ig_story', 'horizon_glide', 'wave_ribbon'], scenes: ['moonlight_meadow_3d', 'sunset_horizon_3d', 'aurelia_3d'], grads: ['aurora', 'cosmic', 'moonlight', 'sunset'], bgs: ['petals', 'waves', 'stars'] }
  };

  const pickRand = (arr, cur) => {
    if (!arr?.length) return null;
    if (arr.length > 1 && arr.includes(cur)) {
      const others = arr.filter(v => v !== cur);
      return others[Math.floor(Math.random() * others.length)];
    }
    return arr[Math.floor(Math.random() * arr.length)];
  };
  const pickRandOpt = (sel, exclude = ['auto', 'off']) => {
    if (!sel) return null;
    const opts = Array.from(sel.options).map(o => o.value).filter(v => !exclude.includes(v));
    return pickRand(opts, sel.value);
  };

  const applyRandomized = (theme, style, scene, grad, react, nl, font, bgA, tag = '') => {
    if (theme) { S.settings.theme = theme; D.themeSelect.value = theme; }
    if (style) { S.settings.lyricStyle = style; D.styleSelect.value = style; }
    if (scene) { S.settings.scene3D = scene; D.scene3DSelect.value = scene; }
    if (grad)  { S.settings.colorGradient = grad; D.gradientSelect.value = grad; }
    if (react) { S.settings.reactor = react; D.reactorSelect.value = react; }
    if (nl)    { S.settings.noLyricsStyle = nl; D.noLyricsSelect.value = nl; }
    if (font)  { S.settings.fontFamily = font; D.fontFamilySelect.value = font; }
    if (bgA)   { S.settings.bgAnim = bgA; const el = document.getElementById('bg-anim-select'); if (el) el.value = bgA; }

    S.settings.bgEnabled = true;
    if (D.bgToggle) D.bgToggle.checked = true;
    applySettings(true);
    saveSettings();

    const themeLabel = D.themeSelect?.selectedOptions?.[0]?.textContent || theme;
    const sceneLabel = D.scene3DSelect?.selectedOptions?.[0]?.textContent || scene;
    if (randStatus) randStatus.textContent = `${tag}${themeLabel} · ${sceneLabel}`;
  };

  btnRandomize?.addEventListener('click', () => {
    const selected = S.settings.randVibes || [];
    const targetVibe = selected.length
      ? selected[Math.floor(Math.random() * selected.length)]
      : (_detectedVibe || 'dreamy');
    const pool = VIBE_POOLS[targetVibe] || VIBE_POOLS.dreamy;
    applyRandomized(
      targetVibe,
      pickRand(pool.choreos, S.settings.lyricStyle),
      pickRand(pool.scenes, S.settings.scene3D),
      pickRand(pool.grads, S.settings.colorGradient),
      pickRandOpt(D.reactorSelect),
      'auto',
      pickRandOpt(D.fontFamilySelect),
      pickRand(pool.bgs, S.settings.bgAnim),
      selected.length ? '🎯 ' : '🎵 '
    );
  });

  btnRandomizeWild?.addEventListener('click', () => {
    applyRandomized(
      pickRandOpt(D.themeSelect),
      pickRandOpt(D.styleSelect),
      pickRandOpt(D.scene3DSelect),
      pickRandOpt(D.gradientSelect),
      pickRandOpt(D.reactorSelect),
      pickRandOpt(D.noLyricsSelect),
      pickRandOpt(D.fontFamilySelect),
      pickRandOpt(document.getElementById('bg-anim-select')),
      '🎲 '
    );
  });

  btnResetAuto?.addEventListener('click', () => {
    S.settings.theme = 'auto';
    S.settings.lyricStyle = 'auto';
    S.settings.scene3D = 'auto';
    S.settings.colorGradient = 'auto';
    S.settings.reactor = 'auto';
    S.settings.noLyricsStyle = 'auto';
    S.settings.fontFamily = 'auto';
    S.settings.fontColor = 'auto';
    S.settings.bgAnim = 'auto';
    if (D.themeSelect) D.themeSelect.value = 'auto';
    if (D.styleSelect) D.styleSelect.value = 'auto';
    if (D.scene3DSelect) D.scene3DSelect.value = 'auto';
    if (D.gradientSelect) D.gradientSelect.value = 'auto';
    if (D.reactorSelect) D.reactorSelect.value = 'auto';
    if (D.noLyricsSelect) D.noLyricsSelect.value = 'auto';
    if (D.fontFamilySelect) D.fontFamilySelect.value = 'auto';
    if (D.fontColorSelect) D.fontColorSelect.value = 'auto';
    const bgAEl = document.getElementById('bg-anim-select');
    if (bgAEl) bgAEl.value = 'auto';
    applySettings(true);
    saveSettings();
    if (randStatus) randStatus.textContent = 'Auto (Song-Matched)';
  });

  document.querySelectorAll('.settings-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      const cat = tabBtn.dataset.tab || 'all';
      document.querySelectorAll('.settings-tab').forEach(b => b.classList.toggle('active', b === tabBtn));
      document.querySelectorAll('#settings-panel .setting-card').forEach(card => {
        card.classList.toggle('is-hidden', cat !== 'all' && card.dataset.cat !== cat);
      });
    });
  });

  D.wordSzSlider.addEventListener('input', ()=>{
    S.settings.autoWordSize = false;
    if (D.autoSizeToggle) D.autoSizeToggle.checked = false;
    S.settings.wordSize = Number(D.wordSzSlider.value);
    applySettings(false); saveSettings();
  });
  if (D.autoSizeToggle) {
    D.autoSizeToggle.addEventListener('change', ()=>{
      S.settings.autoWordSize = D.autoSizeToggle.checked;
      applySettings(false); saveSettings();
    });
  }
  const lyricsToggleEl = document.getElementById('lyrics-enabled-toggle');
  if (lyricsToggleEl) {
    lyricsToggleEl.addEventListener('change', ()=>{
      S.settings.lyricsEnabled = lyricsToggleEl.checked;
      applySettings(false); saveSettings();
    });
  }
  window.addEventListener('resize', () => {
    if (S.settings.autoWordSize !== false) applySettings(false);
  });
  D.styleSelect.addEventListener('change', ()=>{
    S.settings.lyricStyle = D.styleSelect.value;
    applySettings(true); saveSettings();
  });
  D.themeSelect.addEventListener('change', ()=>{
    S.settings.theme = D.themeSelect.value;
    applySettings(true); saveSettings();
  });
  D.bgToggle.addEventListener('change', ()=>{
    S.settings.bgEnabled = D.bgToggle.checked;
    applySettings(false); saveSettings();
  });
  D.showAllToggle.addEventListener('change', ()=>{
    S.settings.showAll = D.showAllToggle.checked;
    applySettings(false); saveSettings();
  });
  D.romanizeToggle.addEventListener('change', ()=>{
    S.settings.romanize = D.romanizeToggle.checked;
    saveSettings();
    if (S.lyrics?.type === 'synced') {
      _lastSingLineIdx = -99;
      S.flatWords = LyricsEngine.flattenWords(S.lyrics, S.settings.romanize);
      Visualizer.wordUniverse.load(S.flatWords);
    }
  });
  D.singBarToggle.addEventListener('change', ()=>{
    S.settings.singBar = D.singBarToggle.checked;
    applySettings(false); saveSettings();
  });
  D.keepControlsToggle.addEventListener('change', ()=>{
    S.settings.keepControlsOpen = D.keepControlsToggle.checked;
    applySettings(false); saveSettings();
  });
  D.reactorSelect.addEventListener('change', ()=>{
    S.settings.reactor = D.reactorSelect.value;
    applySettings(true); saveSettings();
  });
  D.npStyleSelect.addEventListener('change', ()=>{
    S.settings.npStyle = D.npStyleSelect.value;
    applySettings(false); saveSettings();
  });
  D.perfSelect.addEventListener('change', ()=>{
    S.settings.perfMode = D.perfSelect.value;
    applySettings(false); saveSettings();
  });
  if (D.fontColorSelect) {
    D.fontColorSelect.addEventListener('change', ()=>{
      S.settings.fontColor = D.fontColorSelect.value;
      applySettings(true); saveSettings();
    });
  }
  if (D.fontFamilySelect) {
    D.fontFamilySelect.addEventListener('change', ()=>{
      S.settings.fontFamily = D.fontFamilySelect.value;
      applySettings(false); saveSettings();
    });
  }
  if (D.noLyricsSelect) {
    D.noLyricsSelect.addEventListener('change', ()=>{
      S.settings.noLyricsStyle = D.noLyricsSelect.value;
      applySettings(false); saveSettings();
    });
  }
  if (D.gradientSelect) {
    D.gradientSelect.addEventListener('change', ()=>{
      S.settings.colorGradient = D.gradientSelect.value;
      applySettings(true); saveSettings();
    });
  }
  const bgAnimSelectEl = document.getElementById('bg-anim-select');
  if (bgAnimSelectEl) {
    bgAnimSelectEl.addEventListener('change', ()=>{
      S.settings.bgAnim = bgAnimSelectEl.value;
      applySettings(true); saveSettings();
    });
  }
  const coverToggleEl = document.getElementById('cover-backdrop-toggle');
  if (coverToggleEl) {
    coverToggleEl.addEventListener('change', ()=>{
      S.settings.coverBackdrop = coverToggleEl.checked;
      applySettings(false); saveSettings();
    });
  }
  if (D.scene3DSelect) {
    D.scene3DSelect.addEventListener('change', ()=>{
      S.settings.scene3D = D.scene3DSelect.value;
      applySettings(false); saveSettings();
    });
  }
  if (D.emojiFxToggle) {
    D.emojiFxToggle.addEventListener('change', ()=>{
      S.settings.emojiFx = D.emojiFxToggle.checked;
      applySettings(false); saveSettings();
    });
  }

  // Player dock (playback, volume, queue)
  D.btnDockToggle.addEventListener('click', () => {
    D.playerDock.classList.toggle('collapsed');
  });

  async function _handlePlayerRes(res) {
    if (res?.error === 403 || res?.error === 401) {
      D.srcBadge.textContent = '⚠ Reconnect Spotify for playback controls';
    }
  }

  D.btnPrev.addEventListener('click', async () => {
    _handlePlayerRes(await Spotify.prevTrack());
    setTimeout(poll, 350);
  });
  D.btnPlayPause.addEventListener('click', async () => {
    const playing = !!S.track?.isPlaying;
    const res = await Spotify.togglePlayPause(playing);
    _handlePlayerRes(res);
    if (!res?.error && S.track) {
      S.track.isPlaying = !playing;
      D.btnPlayPause.textContent = S.track.isPlaying ? '⏸' : '▶';
    }
    setTimeout(poll, 350);
  });
  D.btnNext.addEventListener('click', async () => {
    _handlePlayerRes(await Spotify.nextTrack());
    setTimeout(poll, 350);
  });

  let _volTimer;
  D.volSlider.addEventListener('input', () => {
    const v = Number(D.volSlider.value);
    clearTimeout(_volTimer);
    _volTimer = setTimeout(async () => {
      _handlePlayerRes(await Spotify.setVolume(v));
    }, 120);
  });

  D.btnQueue.addEventListener('click', async () => {
    D.queuePanel.classList.toggle('hidden');
    if (!D.queuePanel.classList.contains('hidden')) {
      D.queueList.innerHTML = '<div style="font-size:.78rem;color:rgba(255,255,255,.5)">Loading queue…</div>';
      const items = await Spotify.getQueue();
      if (!items.length) {
        D.queueList.innerHTML = '<div style="font-size:.78rem;color:rgba(255,255,255,.5)">Queue is empty or unavailable.</div>';
        return;
      }
      D.queueList.innerHTML = items.map(q =>
        `<div class="q-item"><img src="${q.art}" alt=""/><div class="q-meta"><div class="q-title">${q.name.replace(/</g,'&lt;')}</div><div class="q-artist">${q.artist.replace(/</g,'&lt;')}</div></div></div>`
      ).join('');
    }
  });
  D.btnCloseQueue.addEventListener('click', () => D.queuePanel.classList.add('hidden'));

  // Precision sync offset toggle & buttons
  D.syncToggle.addEventListener('click', () => D.syncWrap.classList.toggle('collapsed'));
  D.syncM250.addEventListener('click', () => { S.syncOffsetMs -= 250; updateSyncUI(); });
  D.syncM50.addEventListener('click',  () => { S.syncOffsetMs -= 50;  updateSyncUI(); });
  D.syncReset.addEventListener('click', () => { S.syncOffsetMs = 250; updateSyncUI(); });
  D.syncP50.addEventListener('click',  () => { S.syncOffsetMs += 50;  updateSyncUI(); });
  D.syncP250.addEventListener('click', () => { S.syncOffsetMs += 250; updateSyncUI(); });
}

/* ═══ Nav ══════════════════════════════════════════════ */
function initNav() {
  D.btnBack.addEventListener('click', ()=>{
    sessionStorage.setItem('lv_manual_back', '1');
    clearInterval(S.pollTimer);
    cancelAnimationFrame(S.rafId);
    Visualizer.stopPcAudio?.();
    Visualizer.stopBeat?.();
    showScreen('setup-screen');
  });

  async function togglePcAudio(sourceType = 'system') {
    if (Visualizer.isPcAudioActive?.()) {
      clearInterval(S.shazamTimer);
      S.shazamTimer = null;
      Visualizer.stopPcAudio();
      Visualizer.setNoLyricsMode(false);
      if (D.btnPcHud) D.btnPcHud.style.opacity = '';
      poll();
      return;
    }
    try {
      await Visualizer.startPcAudio(sourceType, () => {
        clearInterval(S.shazamTimer);
        S.shazamTimer = null;
        Visualizer.setNoLyricsMode(false);
        if (D.btnPcHud) D.btnPcHud.style.opacity = '';
        poll();
      });
      S.track = null;
      S.lyrics = null;
      S.flatWords = [];
      D.idleState.classList.remove('active');
    Visualizer.setPlayingState?.(!!track.isPlaying);
      D.noLyrics.classList.remove('active');
      if (D.albumArt) D.albumArt.src = '';
      if (D.trackName) D.trackName.textContent = sourceType === 'mic' ? '🎙️ Live Mic / Line-In' : '🎧 Live PC Audio';
      if (D.artistName) D.artistName.textContent = 'Listening to identify song…';
      if (D.srcBadge) D.srcBadge.textContent = '🎧 Identifying…';
      if (D.btnPcHud) D.btnPcHud.style.opacity = '1';
      Visualizer.setNoLyricsMode(true, S.settings.theme === 'auto' ? 'dreamy' : S.settings.theme);
      applySettings();

      let _shazamBusy = false;
      const recognizeNow = async () => {
        if (!Visualizer.isPcAudioActive?.() || _shazamBusy) return;
        _shazamBusy = true;
        try {
          const clipMs = 4200;
          const tStart = Date.now();
          const rec = await Visualizer.recordPcAudioWav(clipMs);
          if (!Visualizer.isPcAudioActive?.()) return;
          if (rec.silent || !rec.blob) return;

          const res = await fetch('/api/recognize', {
            method: 'POST',
            headers: { 'Content-Type': 'audio/wav' },
            body: rec.blob
          });
          if (!res.ok) {
            const err = await res.json().catch(() => null);
            if (err?.error && D.srcBadge) D.srcBadge.textContent = '⚠ ' + err.error.slice(0, 32);
            return;
          }
          const data = await res.json();
          if (!Visualizer.isPcAudioActive?.()) return;
          if (!data.matched || !data.trackName) {
            if (!S.track && D.artistName) D.artistName.textContent = 'Listening (no song match yet)…';
            return;
          }

          const elapsedSinceStartMs = Date.now() - tStart;
          const livePosMs = Math.max(0, Math.round((data.offsetSec || 0) * 1000 + elapsedSinceStartMs));
          const isNew = !S.track || S.track.trackId !== data.trackId;
          if (isNew) {
            const shazamTrack = {
              isPlaying: true,
              progressMs: livePosMs,
              durationMs: 300000,
              volumePercent: 80,
              trackId: data.trackId,
              trackName: data.trackName,
              artistId: '',
              artistName: data.artistName || '',
              albumName: data.albumName || '',
              albumArtUrl: data.albumArtUrl || '',
              albumArtSmall: data.albumArtUrl || '',
              serverMs: Date.now(),
              isPcAudio: true
            };
            await onTrackChange(shazamTrack);
          } else if (S.track) {
            const est = estimatedMs();
            if (Math.abs(est - livePosMs) > 1400) {
              S.progressMs = livePosMs;
              S.serverMs = Date.now();
            }
          }
        } catch (_) {}
        finally { _shazamBusy = false; }
      };

      recognizeNow();
      clearInterval(S.shazamTimer);
      S.shazamTimer = setInterval(recognizeNow, 13000);
    } catch (e) {
      const p = D.idleState?.querySelector('p');
      if (p) p.textContent = e?.message || 'Could not capture PC audio';
    }
  }
  D.btnPcAudio?.addEventListener('click', () => togglePcAudio('system'));
  D.btnMicAudio?.addEventListener('click', () => togglePcAudio('mic'));
  D.btnPcHud?.addEventListener('click', () => togglePcAudio('system'));

  D.btnFS.addEventListener('click', ()=>{
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
    else document.exitFullscreen();
  });

  document.addEventListener('keydown', e=>{
    if (e.key==='f'||e.key==='F') D.btnFS.click();
    if (e.key==='Escape' && !D.settingsPanel.classList.contains('hidden'))
      D.settingsPanel.classList.add('hidden');
    // Arrow keys: manual sync nudge (50ms, or 250ms with Shift)
    if (D.viz.classList.contains('active')) {
      const step = e.shiftKey ? 250 : 50;
      if (e.key==='ArrowLeft')  { S.syncOffsetMs-=step; updateSyncUI(); }
      if (e.key==='ArrowRight') { S.syncOffsetMs+=step; updateSyncUI(); }
    }
  });
}

function updateSyncUI() {
  S.syncOffsetMs = Math.max(-3000, Math.min(3000, S.syncOffsetMs));
  D.syncLabel.textContent = (S.syncOffsetMs > 0 ? '+' : '') + S.syncOffsetMs + 'ms';
  localStorage.setItem('lv_sync', S.syncOffsetMs);
}

/* ═══ Boot ═════════════════════════════════════════════ */
(function boot() {
  // Ensure user is on 127.0.0.1:8888 so origin matches Spotify Redirect URI & localStorage
  if (location.hostname === 'localhost' || location.hostname === '[::1]') {
    location.replace('http://127.0.0.1:' + (location.port || '8888') + location.pathname + location.search);
    return;
  }
  initSetup();
  initSettings();
  initNav();
  showScreen('setup-screen');
})();
