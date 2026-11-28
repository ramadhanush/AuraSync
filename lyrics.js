/* ══════════════════════════════════════════════════════
   lyrics.js — Fetches + parses synced lyrics
   Priority:
     1. Local Musixmatch Proxy (/api/lyrics) — true RichSync
        word-by-word timestamps or official Musixmatch LRC
     2. lrclib.net — community LRC / word-tag fallback
══════════════════════════════════════════════════════ */

const LyricsEngine = (() => {

  /* ── Helpers ──────────────────────────────────────── */
  function _parseWordTags(rawLine) {
    const rx = /<(\d{1,3}):(\d{2})[.:](\d{1,3})>([^<]*)/g;
    const words = [];
    let m;
    while ((m = rx.exec(rawLine)) !== null) {
      const time = parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + parseFloat('0.' + m[3]);
      const chunk = m[4].trim();
      if (!chunk) continue;
      const parts = chunk.split(/\s+/).filter(Boolean);
      parts.forEach((w, idx) => {
        words.push({ word: w, time: time + idx * 0.18 });
      });
    }
    return words.length ? words : null;
  }

  const _QUICK_FILLERS = new Set([
    'a', 'an', 'the', 'in', 'on', 'at', 'to', 'of', 'for', 'and', 'or', 'but',
    'is', 'am', 'are', 'was', 'be', 'it', 'its', 'my', 'your', 'i', 'me', 'we',
    'ka', 'ki', 'ke', 'ko', 'se', 'ne', 'me', 'hai', 'ho', 'ye', 'wo', 'na', 'ni', 'lo'
  ]);

  /* Estimate how long a word is sung based on syllables, diphthongs,
     filler-word brevity, and punctuation pauses */
  function _wordWeight(word, isLastInLine = false) {
    const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!clean) return 1.0;

    // Singers clip short filler/function words quickly
    if (_QUICK_FILLERS.has(clean) && !isLastInLine) return 0.75;

    // Count vowel clusters (syllables) + bonus for diphthongs/long vowels
    const syllables = (clean.match(/[aeiouy]+/g) || []).length || 1;
    const longVowels = (clean.match(/([aeiouy])\1+|ai|ea|ee|oo|ou|oa|ie|ei/g) || []).length * 0.75;
    const pause = /[,\.\!\?\;\:\—]+$/.test(word) ? 0.9 : 0;
    // The last word of a line is often held slightly longer into the breath
    const endHold = isLastInLine ? 0.65 : 0;

    return 0.85 + syllables * 1.15 + Math.min(clean.length, 10) * 0.10 + longVowels + pause + endHold;
  }

  function _distributeWords(text, startSec, nextLineSec) {
    const clean = text.replace(/<[^>]+>/g, '').trim();
    const raw = clean.split(/\s+/).filter(Boolean);
    if (!raw.length) return [];

    const gap = Math.max(nextLineSec - startSec, 0.5);
    const weights = raw.map((w, i) => _wordWeight(w, i === raw.length - 1));
    const totalWeight = weights.reduce((a, b) => a + b, 0);

    // Spread smoothly across most of the line's time window (capped for long instrumental gaps)
    const maxSingingSpan = Math.max(1.8, raw.length * 0.88);
    const dur = Math.min(gap * 0.93, Math.max(gap * 0.80, Math.min(maxSingingSpan, totalWeight * 0.30)));

    let t = startSec;
    return raw.map((word, i) => {
      const time = t;
      t += (weights[i] / totalWeight) * dur;
      return { word, time };
    });
  }

  function _parseLRC(raw, sourceLabel = 'lrclib') {
    if (!raw) return null;
    const parsed = [];
    for (const line of raw.split('\n')) {
      const m = line.match(/^\[(\d{1,3}):(\d{2})[.:]([\d]{1,3})\](.*)/);
      if (!m) continue;
      const time = parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + parseFloat('0.' + m[3]);
      const rawText = m[4].trim();
      const text = rawText.replace(/<[^>]+>/g, '').trim();
      if (text && text !== '♪') parsed.push({ time, text, rawText });
    }
    if (!parsed.length) return null;
    parsed.sort((a, b) => a.time - b.time);

    let hasWordTags = false;
    const lines = parsed.map((line, idx, arr) => {
      const nextTime = arr[idx + 1]?.time ?? (line.time + 4);
      const embedded = _parseWordTags(line.rawText);
      if (embedded) hasWordTags = true;
      const words = embedded || _distributeWords(line.text, line.time, nextTime);
      return { time: line.time, text: line.text, words, endTime: nextTime };
    });

    return {
      type: 'synced',
      lines,
      source: hasWordTags ? `${sourceLabel} (word-sync)` : sourceLabel
    };
  }

  /* ── Musixmatch RichSync parser ───────────────────── */
  function _parseRichSync(richsyncArr, sourceLabel = 'Musixmatch (word-sync)') {
    if (!Array.isArray(richsyncArr) || !richsyncArr.length) return null;
    const lines = [];

    for (const item of richsyncArr) {
      const ts = Number(item.ts ?? 0);
      const te = Number(item.te ?? ts + 4);
      const chunks = Array.isArray(item.l) ? item.l : [];

      // Group character/syllable chunks into whole words
      const words = [];
      let curWord = '';
      let curTime = ts;

      for (const ch of chunks) {
        const c = String(ch.c ?? '');
        const o = Number(ch.o ?? 0);
        if (!c.trim()) {
          if (curWord) {
            words.push({ word: curWord, time: curTime });
            curWord = '';
          }
        } else {
          if (!curWord) curTime = ts + o;
          curWord += c;
        }
      }
      if (curWord) words.push({ word: curWord, time: curTime });

      const text = (item.x || words.map(w => w.word).join(' ')).trim();
      if (text && text !== '♪' && words.length) {
        lines.push({ time: ts, text, words, endTime: te });
      }
    }

    return lines.length ? { type: 'synced', lines, source: sourceLabel } : null;
  }

  const _lyricsCache = new Map();

  /* ── 1. Local Proxy (/api/lyrics) with fast timeout ─ */
  async function _fetchProxy({ trackName, artistName, durationMs }, source = 'mxm', timeoutMs = 2400) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const qs = new URLSearchParams({
        track: trackName,
        artist: artistName,
        duration: Math.round((durationMs || 0) / 1000),
        source
      });
      const res = await fetch('/api/lyrics?' + qs, { signal: ctrl.signal });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.type === 'richsync' && data.richsync) {
        return _parseRichSync(data.richsync, data.source || 'Musixmatch (word-sync)');
      }
      if (data.type === 'lrc' && data.lrc) {
        return _parseLRC(data.lrc, data.source || (source === 'netease' ? 'NetEase' : 'Musixmatch'));
      }
    } catch (_) {}
    finally { clearTimeout(timer); }
    return null;
  }

  function _cleanTitle(t) {
    return (t || '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\s*[\(\[].*?[\)\]]/g, '')
      .replace(/\s*-\s*(?:remaster|live|single|radio|acoustic|deluxe|slowed|reverb|sped up|from\b).*$/gi, '')
      .trim() || t;
  }

  function _primaryArtist(a) {
    return (a || '').split(/\s*(?:,|&|feat\.|ft\.|x)\s*/i)[0].trim() || a;
  }

  /* ── 2. lrclib.net fallback ───────────────────────── */
  async function _fetchLrclib({ trackName, artistName, albumName, durationMs }) {
    const params = new URLSearchParams({
      track_name:  trackName,
      artist_name: artistName,
      album_name:  albumName || '',
      duration:    Math.round((durationMs || 0) / 1000)
    });

    let data = null;
    try {
      const res = await fetch('https://lrclib.net/api/get?' + params,
        { headers: { 'Lrclib-Client': 'LyricVision/2.3' } });
      if (res.ok) data = await res.json();
    } catch (_) {}

    if (!data?.syncedLyrics) {
      const cleanT = _cleanTitle(trackName);
      const primA  = _primaryArtist(artistName);
      const durSec = Math.round((durationMs || 0) / 1000);
      const queries = Array.from(new Set([
        `${cleanT} ${primA}`.trim(),
        `${trackName} ${artistName}`.trim(),
        cleanT
      ].filter(Boolean)));
      for (const q of queries) {
        try {
          const sp  = new URLSearchParams({ q });
          const res = await fetch('https://lrclib.net/api/search?' + sp,
            { headers: { 'Lrclib-Client': 'LyricVision/2.4' } });
          if (res.ok) {
            const arr = await res.json();
            const isCloseDur = (r) => !durSec || !r.duration || Math.abs(r.duration - durSec) <= 10;
            const synced = arr.find(r => r.syncedLyrics && isCloseDur(r)) || (q !== cleanT ? arr.find(r => r.syncedLyrics) : null);
            if (synced) { data = synced; break; }
            if (!data && arr[0] && isCloseDur(arr[0])) data = arr[0];
          }
        } catch (_) {}
      }
    }

    if (!data) return null;
    if (data.syncedLyrics) return _parseLRC(data.syncedLyrics, 'lrclib');

    if (data.plainLyrics) {
      const lines = data.plainLyrics.split('\n')
        .map(t => ({ time: null, text: t.trim(), words: [], endTime: null }))
        .filter(l => l.text);
      return { type: 'plain', lines, source: 'lrclib (plain)' };
    }
    return null;
  }

  /* ── Romanization (Non-English -> English Spelling) ─ */
  function _hasNonLatin(text) {
    return /[^\u0000-\u024F\s\d.,!?'"()\-:;♪]/.test(text);
  }

  async function attachRomanization(lyricsData) {
    if (!lyricsData?.lines?.length) return lyricsData;
    const needsRom = lyricsData.lines.some(l => _hasNonLatin(l.text));
    if (!needsRom) return lyricsData;

    try {
      const res = await fetch('/api/romanize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines: lyricsData.lines.map(l => l.text) })
      });
      if (!res.ok) return lyricsData;
      const data = await res.json();
      const romLines = Array.isArray(data.lines) ? data.lines : null;
      if (!romLines || romLines.length !== lyricsData.lines.length) return lyricsData;

      lyricsData.hasRomanized = true;
      lyricsData.lines.forEach((line, idx) => {
        const romText = (romLines[idx] || line.text).trim();
        line.romanText = romText;
        const romTokens = romText.split(/\s+/).filter(Boolean);
        const origWords = line.words || [];

        if (!origWords.length) {
          line.romanWords = [];
          return;
        }

        if (romTokens.length === origWords.length) {
          // Exact 1-to-1 timestamp match
          line.romanWords = romTokens.map((w, wi) => ({ word: w, time: origWords[wi].time }));
        } else {
          // Interpolate timestamps smoothly across the original line's vocal span
          const t0 = origWords[0].time;
          const t1 = origWords[origWords.length - 1].time;
          const span = Math.max(0.2, t1 - t0);
          line.romanWords = romTokens.map((w, wi) => {
            const frac = romTokens.length > 1 ? wi / (romTokens.length - 1) : 0;
            return { word: w, time: t0 + frac * span };
          });
        }
      });
    } catch (_) {
      // Proxy offline — keep original script
    }
    return lyricsData;
  }

  /* ── 3. lyrics.ovh plain-lyrics last-resort fallback ── */
  async function _fetchLyricsOvh({ trackName, artistName }) {
    const cleanT = _cleanTitle(trackName);
    const primA  = _primaryArtist(artistName);
    if (!cleanT || !primA) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    try {
      const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(primA)}/${encodeURIComponent(cleanT)}`;
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.lyrics) {
        const lines = data.lyrics.split('\n')
          .map(t => ({ time: null, text: t.trim(), words: [], endTime: null }))
          .filter(l => l.text);
        if (lines.length) return { type: 'plain', lines, source: 'lyrics.ovh (plain)' };
      }
    } catch (_) {}
    finally { clearTimeout(timer); }
    return null;
  }

  /* ── Main fetch (streams fastest synced source immediately, caches results) ── */
  async function fetchLyrics(trackInfo, onEarlyResult = null) {
    const cacheKey = trackInfo.trackId || `${trackInfo.trackName}|${trackInfo.artistName}`;
    if (_lyricsCache.has(cacheKey)) {
      return _lyricsCache.get(cacheKey);
    }

    let earlySent = false;
    const lrcPromise = _fetchLrclib(trackInfo).then(async (lrc) => {
      if (lrc?.type === 'synced' && !earlySent) {
        earlySent = true;
        await attachRomanization(lrc);
        if (typeof onEarlyResult === 'function') onEarlyResult(lrc);
      }
      return lrc;
    });

    const mxmPromise = _fetchProxy(trackInfo, 'mxm', 4500);

    const [mxm, lrc] = await Promise.all([mxmPromise, lrcPromise]);

    let result = null;
    if (mxm?.source?.includes('word-sync')) {
      result = mxm;
    } else if (lrc?.type === 'synced') {
      result = lrc;
    } else if (mxm?.type === 'synced') {
      result = mxm;
    } else {
      const ne = await _fetchProxy(trackInfo, 'netease', 4000);
      result = (ne?.type === 'synced') ? ne : (lrc || mxm || ne);
      if (!result) {
        result = await _fetchLyricsOvh(trackInfo);
      }
    }

    if (result && !result.hasRomanized) {
      await attachRomanization(result);
    }
    if (result) _lyricsCache.set(cacheKey, result);
    return result;
  }

  function flattenWords(lyricsData, useRomanized = true) {
    if (!lyricsData?.lines) return [];
    const out = [];
    for (let li = 0; li < lyricsData.lines.length; li++) {
      const line = lyricsData.lines[li];
      const wordList = (useRomanized && line.romanWords?.length)
        ? line.romanWords
        : (line.words?.length
          ? line.words
          : _distributeWords(line.text, line.time ?? 0, line.endTime ?? (line.time ?? 0) + 4));
      for (let wi = 0; wi < wordList.length; wi++) {
        const w = wordList[wi];
        out.push({
          word: w.word,
          time: w.time,
          lineIdx: li,
          wordInLine: wi,
          lineLen: wordList.length
        });
      }
    }
    return out;
  }

  function computeWPM(lyricsData) {
    if (!lyricsData?.lines?.length || lyricsData.type !== 'synced') return 100;
    const words = flattenWords(lyricsData);
    if (words.length < 4) return 100;
    const first = words[0].time;
    const last  = words[words.length - 1].time;
    const mins  = Math.max((last - first) / 60, 0.25);
    return Math.round(words.length / mins);
  }

  return { fetchLyrics, flattenWords, computeWPM };
})();
