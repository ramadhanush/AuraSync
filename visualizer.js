/* ══════════════════════════════════════════════════════
   visualizer.js — Genre-Matched Choreographies & FX
   Each genre/vibe has its own pool of distinct lyric
   animations, selected deterministically via song seed.
══════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────────
   DETERMINISTIC SEEDED RNG
───────────────────────────────────────────────────── */
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ─────────────────────────────────────────────────────
   VIBE SYSTEM + CHOREOGRAPHY POOLS
───────────────────────────────────────────────────── */
const CHOREO_LABELS = {
  ig_story:          'IG Story Pop',
  karaoke_sweep:     'Karaoke Sweep',
  horizon_glide:     'Horizon Glide',
  typewriter_stack:  'Poetic Stack',
  kinetic_slam:      'Kinetic Slam',
  constellation:     'Constellation',
  wave_ribbon:       'Wave Ribbon',
  rain_drop:         'Raindrop Drift',
  orbital_vortex:    'Orbital Vortex',
  '3d_depth_stage':  '3D Depth Stage',
  'sphere_globe_3d': '3D Sphere Globe',
  'helix_spiral_3d': '3D Helix Spiral',
  'carousel_ring_3d':'3D Carousel Ring',
  'plain_sight_3d':  '3D Plain Sight Matrix',
  spotlight_stage:   'Stage Spotlight',
  bloom_float:       'Lantern Bloom',
  typewriter_glitch: 'Glitch Pulse'
};

const VIBES = {
  ig_story: {
    label: 'IG Story / Minimal',
    bg: ['#090910', '#12121f', '#050509'],
    accent: '#f472b6', accent2: '#38bdf8', glow: '#ffffff',
    anim: 'petals', fx: 'stardust', theme: 'dark',
    choreos: ['ig_story'],
    motion: { sk: 0.16, damp: 0.88, punch: 0.0, smooth: true, upper: false, spacing: '-0.02em', font: "'Montserrat', 'Outfit', sans-serif", weight: 800, italic: false }
  },
  rap: {
    label: 'Hard / Rap',
    bg: ['#120308', '#22060d', '#070204'],
    accent: '#ef4444', accent2: '#f97316', glow: '#ff4d4d',
    anim: 'fire', fx: 'explosion', theme: 'fire',
    choreos: ['kinetic_slam', 'typewriter_glitch', 'orbital_vortex'],
    motion: { sk: 0.30, damp: 0.74, punch: 0.14, smooth: false, upper: true, spacing: '0.04em', font: "'Bebas Neue', sans-serif", weight: 400, italic: false }
  },
  energetic: {
    label: 'Electric / Dance',
    bg: ['#0d0018', '#1b0036', '#060012'],
    accent: '#c026d3', accent2: '#06b6d4', glow: '#e879f9',
    anim: 'lightning', fx: 'spark', theme: 'neon',
    choreos: ['orbital_vortex', 'typewriter_glitch', 'karaoke_sweep'],
    motion: { sk: 0.18, damp: 0.80, punch: 0.08, smooth: false, upper: false, spacing: '0.01em', font: "'Orbitron', sans-serif", weight: 800, italic: false }
  },
  rock: {
    label: 'Rock / Psychedelic',
    bg: ['#0b0518', '#1c0b2b', '#05030a'],
    accent: '#f59e0b', accent2: '#8b5cf6', glow: '#fbbf24',
    anim: 'stars', fx: 'nebula', theme: 'neon',
    choreos: ['spotlight_stage', 'constellation', 'horizon_glide'],
    motion: { sk: 0.10, damp: 0.85, punch: 0.0, smooth: true, upper: false, spacing: '-0.02em', font: "'Syne', sans-serif", weight: 800, italic: false }
  },
  happy: {
    label: 'Upbeat / Pop',
    bg: ['#02120a', '#052214', '#020a06'],
    accent: '#22c55e', accent2: '#facc15', glow: '#4ade80',
    anim: 'bubbles', fx: 'bokeh', theme: 'dark',
    choreos: ['karaoke_sweep', 'ig_story', 'bloom_float', 'wave_ribbon'],
    motion: { sk: 0.12, damp: 0.84, punch: 0.0, smooth: true, upper: false, spacing: '-0.01em', font: "'Outfit', sans-serif", weight: 800, italic: false }
  },
  chill: {
    label: 'Chill / Lo-Fi',
    bg: ['#02101a', '#041c2c', '#020910'],
    accent: '#0ea5e9', accent2: '#2dd4bf', glow: '#38bdf8',
    anim: 'waves', fx: 'bokeh', theme: 'ocean',
    choreos: ['horizon_glide', 'ig_story', 'wave_ribbon', 'karaoke_sweep'],
    motion: { sk: 0.08, damp: 0.88, punch: 0.0, smooth: true, upper: false, spacing: '0.01em', font: "'Plus Jakarta Sans', sans-serif", weight: 800, italic: false }
  },
  jazz: {
    label: 'Jazz / Acoustic',
    bg: ['#140c04', '#241608', '#080502'],
    accent: '#f59e0b', accent2: '#fb923c', glow: '#fcd34d',
    anim: 'waves', fx: 'bokeh', theme: 'dark',
    choreos: ['typewriter_stack', 'ig_story', 'spotlight_stage', 'horizon_glide'],
    motion: { sk: 0.09, damp: 0.88, punch: 0.0, smooth: true, upper: false, spacing: '0.01em', font: "'Playfair Display', Georgia, serif", weight: 800, italic: true }
  },
  sad: {
    label: 'Moody / Ballad',
    bg: ['#060816', '#0c1026', '#03040c'],
    accent: '#6366f1', accent2: '#64748b', glow: '#818cf8',
    anim: 'rain', fx: 'raindrop', theme: 'dark',
    choreos: ['rain_drop', 'ig_story', 'typewriter_stack', 'constellation'],
    motion: { sk: 0.07, damp: 0.90, punch: 0.0, smooth: true, upper: false, spacing: '0.02em', font: "'Cormorant Garamond', Georgia, serif", weight: 700, italic: true }
  },
  romantic: {
    label: 'Romantic / Soul',
    bg: ['#180410', '#2b081c', '#0e0208'],
    accent: '#f43f5e', accent2: '#fb923c', glow: '#fda4af',
    anim: 'petals', fx: 'petal', theme: 'pastel',
    choreos: ['bloom_float', 'ig_story', 'karaoke_sweep', 'wave_ribbon'],
    motion: { sk: 0.09, damp: 0.88, punch: 0.0, smooth: true, upper: false, spacing: '0.01em', font: "'Playfair Display', Georgia, serif", weight: 800, italic: true }
  },
  dreamy: {
    label: 'Dreamy / Cosmic',
    bg: ['#060414', '#0d0724', '#03020a'],
    accent: '#a78bfa', accent2: '#38bdf8', glow: '#d8b4fe',
    anim: 'stars', fx: 'stardust', theme: 'neon',
    choreos: ['constellation', 'ig_story', 'horizon_glide', 'bloom_float'],
    motion: { sk: 0.08, damp: 0.89, punch: 0.0, smooth: true, upper: false, spacing: '0.02em', font: "'Syne', sans-serif", weight: 800, italic: false }
  }
};

function classifySongVibe({ genres = [], wpm = 100, artVibe = 'dreamy', trackName = '', trackId = '' } = {}) {
  const g = genres.join(' ').toLowerCase();
  const t = trackName.toLowerCase();

  if (/\b(rap|hip hop|hip-hop|trap|drill|grime|phonk|desi hip hop)\b/.test(g)) return 'rap';
  if (/\b(edm|electro|house|techno|dubstep|drum and bass|dance|hyperpop|trance|reggaeton|bhangra|k-pop|club)\b/.test(g)) return 'energetic';
  if (/\b(rock|metal|punk|grunge|psychedelic|prog|classic rock|indie rock|alt-rock)\b/.test(g)) return 'rock';
  if (/\b(jazz|blues|bossa|acoustic|singer-songwriter|folk|classical)\b/.test(g)) return 'jazz';
  if (/\b(lo-fi|lofi|chill|ambient|downtempo|trip hop)\b/.test(g)) return 'chill';
  if (/\b(sad|emo|ballad|melanchol)\b/.test(g)) return 'sad';
  if (/\b(r&b|soul|neo soul|romantic|slow jam|sufi|ghazal)\b/.test(g)) return 'romantic';
  if (/\b(dream pop|shoegaze|synthwave|vaporwave|space)\b/.test(g)) return 'dreamy';

  // Indian / Bollywood / Tollywood / Pop / Indie — differentiate by WPM + title + art mood
  if (/\b(filmi|bollywood|tollywood|kollywood|telugu|hindi|tamil|punjabi|indian|pop|indie)\b/.test(g) || !g) {
    if (/\b(party|dance|remix|club|dj|bhangra|nach|fire|boom)\b/.test(t) || wpm >= 145) return 'energetic';
    if (/\b(sad|cry|tears|alone|broken|hurt|pain|dard|tanhai|judai|alvida)\b/.test(t)) return 'sad';
    if (/\b(love|pyar|pyaar|ishq|dil|prema|prem|mohabbat|jaan|heart|kiss|hug|forever)\b/.test(t)) return 'romantic';
    if (wpm <= 72) return (artVibe === 'sad' || artVibe === 'chill') ? artVibe : 'romantic';
    if (wpm >= 120) return (artVibe === 'angry' || artVibe === 'rap') ? 'rap' : 'happy';
    // Spread remaining tracks across distinct moods based on artVibe + song seed
    const pool = ['chill', 'romantic', 'happy', 'dreamy', 'rock'];
    const s = hashSeed(trackId || trackName || 'vibe');
    return VIBES[artVibe] && artVibe !== 'dreamy' ? artVibe : pool[s % pool.length];
  }

  if (wpm >= 150) return artVibe === 'angry' ? 'rap' : 'energetic';
  if (wpm <= 75)  return (artVibe === 'sad' || artVibe === 'chill' || artVibe === 'romantic') ? artVibe : 'dreamy';

  if (artVibe === 'angry') return 'rap';
  return VIBES[artVibe] ? artVibe : 'dreamy';
}

/* ─────────────────────────────────────────────────────
   BACKGROUND CANVAS ENGINE
───────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────
   BACKGROUND CANVAS ENGINE — 7 Rich Multi-Layer Scenes
───────────────────────────────────────────────────── */
const BgEngine = (() => {
  let canvas, ctx, W, H;
  let _t = 0, _pace = 1, _targetPace = 1, _anim = 'stars', _prevAnim = 'stars', _sceneFade = 1, _enabled = true, _beat = 0, _targetBeat = 0;
  let _vibe = { bg: ['#060414', '#0d0724', '#03020a'], accent: '#a78bfa', accent2: '#38bdf8', glow: '#d8b4fe' };
  let _targetVibe = { ..._vibe };

  function _hexToRgb(hex) {
    const h = (hex || '#000000').replace('#', '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6);
    const n = parseInt(full, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function _lerpHex(cA, cB, amt) {
    const [r1, g1, b1] = _hexToRgb(cA);
    const [r2, g2, b2] = _hexToRgb(cB);
    const r = Math.round(r1 + (r2 - r1) * amt);
    const g = Math.round(g1 + (g2 - g1) * amt);
    const b = Math.round(b1 + (b2 - b1) * amt);
    return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join('');
  }

  // Persistent state for warp stars, bubbles, ripples, and shooting stars
  const _warpStars = [];
  const _bgBubbles = [];
  const _ripples = [];
  let _boltTimer = 0, _boltPts = [];

  function _initSceneObjects() {
    _warpStars.length = 0;
    for (let i = 0; i < 140; i++) {
      _warpStars.push({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random()
      });
    }
    _bgBubbles.length = 0;
    for (let i = 0; i < 24; i++) {
      _bgBubbles.push({
        x: Math.random(), y: Math.random(),
        r: 14 + Math.random() * 44,
        vy: 0.0005 + Math.random() * 0.0014,
        wobble: Math.random() * Math.PI * 2
      });
    }
  }

  function _blob(cx, cy, r, color, alpha) {
    const beatR = r * (1 + _beat * 0.16);
    const beatA = Math.min(0.75, alpha * (1 + _beat * 0.32));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, beatR);
    g.addColorStop(0, color + 'ff');
    g.addColorStop(0.45, color + '55');
    g.addColorStop(1, color + '00');
    ctx.save();
    ctx.globalAlpha = beatA;
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, beatR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* 1. WAVES (Chill / Lo-Fi / Jazz): Layered Aurora & Ocean Ribbons */
  function _drawWaves() {
    const [c0, c1, c2] = _vibe.bg;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c0); g.addColorStop(.55, c1 || c0); g.addColorStop(1, c2 || c0);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    _blob(W * .25 + Math.sin(_t * .22) * W * .15, H * .32, W * .48, _vibe.accent, .22);
    _blob(W * .75 + Math.cos(_t * .18) * W * .12, H * .45, W * .42, _vibe.accent2, .18);

    // 5 overlapping translucent aurora wave ribbons reacting smoothly to the beat
    for (let layer = 0; layer < 5; layer++) {
      const baseY = H * (0.42 + layer * 0.11);
      const amp = H * (0.055 + layer * 0.01) * (1 + _beat * 0.42);
      const speed = (0.35 + layer * 0.12);
      const col = layer % 2 === 0 ? _vibe.accent : _vibe.accent2;

      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) {
        const y = baseY
          + Math.sin(x * 0.0045 + _t * speed + layer * 1.4) * amp
          + Math.cos(x * 0.009 - _t * speed * 0.7 + layer) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();

      const wg = ctx.createLinearGradient(0, baseY - amp, 0, H);
      wg.addColorStop(0, col + '2e');
      wg.addColorStop(0.5, col + '10');
      wg.addColorStop(1, col + '00');
      ctx.fillStyle = wg;
      ctx.fill();

      // Shimmering crest line
      ctx.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y = baseY
          + Math.sin(x * 0.0045 + _t * speed + layer * 1.4) * amp
          + Math.cos(x * 0.009 - _t * speed * 0.7 + layer) * (amp * 0.45);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col + '50';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  /* 2. LIGHTNING (Electric / Dance / EDM): 3D Neon Horizon Grid + Prism Beams + Bolts */
  function _drawLightning() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, _vibe.bg[0]);
    g.addColorStop(0.52, _vibe.bg[1] || _vibe.bg[0]);
    g.addColorStop(1, '#04000c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const horizonY = H * 0.54;
    const p = 0.5 + 0.5 * Math.sin(_t * 2.2);
    _blob(W * 0.5, horizonY, W * (0.28 + p * 0.1), _vibe.accent, 0.24 + p * 0.12);

    // Retro synthwave sun on the horizon
    ctx.save();
    const sunR = Math.min(W, H) * 0.15;
    const sg = ctx.createLinearGradient(0, horizonY - sunR, 0, horizonY);
    sg.addColorStop(0, _vibe.accent2 + 'cc');
    sg.addColorStop(1, _vibe.accent + '22');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(W * 0.5, horizonY, sunR, Math.PI, 0);
    ctx.fill();
    ctx.restore();

    // Rotating prism light beams in upper sky
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i++) {
      const ang = _t * 0.22 + i * (Math.PI / 2);
      const bx = W * 0.5 + Math.cos(ang) * W * 0.65;
      const by = horizonY - Math.abs(Math.sin(ang)) * H * 0.65;
      const bg = ctx.createLinearGradient(W * 0.5, horizonY, bx, by);
      bg.addColorStop(0, (i % 2 === 0 ? _vibe.accent : _vibe.accent2) + '26');
      bg.addColorStop(1, '#00000000');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, horizonY);
      ctx.lineTo(bx - 90, by);
      ctx.lineTo(bx + 90, by);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3D perspective scrolling floor grid
    ctx.save();
    ctx.strokeStyle = _vibe.accent2 + '45';
    ctx.lineWidth = 1;
    // Perspective vertical lines
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * (W * 0.025), horizonY);
      ctx.lineTo(W * 0.5 + i * (W * 0.14), H);
      ctx.stroke();
    }
    // Scrolling horizontal depth lines
    const scroll = (_t * 0.45) % 1;
    for (let j = 0; j < 12; j++) {
      const f = Math.pow((j + scroll) / 12, 2.1);
      const y = horizonY + f * (H - horizonY);
      ctx.globalAlpha = 0.15 + f * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // Occasional procedural lightning bolt
    _boltTimer--;
    if (_boltTimer <= 0 && Math.random() < 0.03) {
      _boltTimer = 10;
      _boltPts = [];
      let bx = W * (0.15 + Math.random() * 0.7), by = 0;
      _boltPts.push({ x: bx, y: by });
      while (by < horizonY) {
        bx += (Math.random() - 0.5) * 70;
        by += 25 + Math.random() * 45;
        _boltPts.push({ x: bx, y: by });
      }
    }
    if (_boltTimer > 0 && _boltPts.length > 1) {
      ctx.save();
      ctx.globalAlpha = (_boltTimer / 10) * 0.75;
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = _vibe.accent;
      ctx.shadowBlur = 22;
      ctx.lineWidth = 2;
      ctx.beginPath();
      _boltPts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.restore();
    }
  }

  /* 3. FIRE (Rap / Hard / Angry): Rising Flame Waves + Bass Equalizer Bars */
  function _drawFire() {
    const g = ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, '#2e0600'); g.addColorStop(.45, '#190306'); g.addColorStop(1, '#060103');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Rising flame silhouettes
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 18) {
        const h = H * (0.20 + l * 0.08)
          + Math.sin(x * 0.012 + _t * (2.2 + l * 0.6) + l) * (H * 0.07)
          + Math.cos(x * 0.025 - _t * 3.1) * (H * 0.04);
        ctx.lineTo(x, H - h);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      const fg = ctx.createLinearGradient(0, H * 0.55, 0, H);
      fg.addColorStop(0, (l === 0 ? _vibe.accent2 : _vibe.accent) + '00');
      fg.addColorStop(0.5, (l === 0 ? _vibe.accent2 : _vibe.accent) + '26');
      fg.addColorStop(1, _vibe.accent + '48');
      ctx.fillStyle = fg;
      ctx.fill();
    }

    // Dynamic bass equalizer bars along the bottom
    const bars = 42;
    const barW = W / bars;
    ctx.save();
    for (let i = 0; i < bars; i++) {
      const n = Math.abs(Math.sin(i * 0.45 + _t * 3.6) * Math.cos(i * 0.22 - _t * 2.1));
      const bh = 16 + n * H * 0.16;
      const bg = ctx.createLinearGradient(0, H - bh, 0, H);
      bg.addColorStop(0, _vibe.accent2 + '88');
      bg.addColorStop(1, _vibe.accent + '22');
      ctx.fillStyle = bg;
      ctx.fillRect(i * barW + 2, H - bh, Math.max(2, barW - 5), bh);
    }
    ctx.restore();
  }

  /* 4. RAIN (Sad / Ballad): Moody Storm Clouds + Parallax Rain + Water Ripples */
  const _bgRainDrops = [];
  function _drawRain() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, _vibe.bg[0] || '#050714');
    g.addColorStop(0.65, _vibe.bg[1] || '#0b1028');
    g.addColorStop(1, _vibe.bg[2] || '#040610');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Drifting storm cloud banks at the top
    for (let i = 0; i < 6; i++) {
      const cx = ((W * (i * 0.22) + _t * 14 * (i % 2 === 0 ? 1 : 0.7)) % (W + 300)) - 150;
      const cy = H * (0.12 + (i % 3) * 0.07);
      _blob(cx, cy, W * 0.26, _vibe.accent, 0.12 + _beat * 0.05);
    }

    // 3-layer realistic parallax rain streaks
    if (!_bgRainDrops.length) {
      for (let i = 0; i < 110; i++) {
        const layer = i % 3;
        _bgRainDrops.push({
          x: Math.random(), y: Math.random(),
          vy: 0.008 + layer * 0.007 + Math.random() * 0.005,
          len: 12 + layer * 14 + Math.random() * 10,
          layer
        });
      }
    }
    const lowEnd = !!window.__LV_LOW_END;
    const dropCount = lowEnd ? 55 : _bgRainDrops.length;
    const wind = 0.0018 + Math.sin(_t * 0.35) * 0.0009;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < dropCount; i++) {
      const d = _bgRainDrops[i];
      d.x += wind * (1 + d.layer * 0.35) * _pace;
      d.y += d.vy * (1 + _beat * 0.25) * _pace;
      if (d.y > 1.05) {
        d.y = -0.05; d.x = Math.random();
        if (d.layer === 2 && _ripples.length < 14 && Math.random() < 0.35) {
          _ripples.push({ x: d.x * W, y: H * (0.76 + Math.random() * 0.20), r: 2, maxR: 35 + Math.random() * 48 });
        }
      }
      if (d.x > 1.05) d.x -= 1.1;
      const sx = d.x * W, sy = d.y * H;
      const dx = wind * W * 1.4, dy = d.len * 1.35;
      const dg = ctx.createLinearGradient(sx, sy, sx + dx, sy + dy);
      dg.addColorStop(0, 'transparent');
      dg.addColorStop(0.75, d.layer === 2 ? '#e2e8f055' : _vibe.accent + '44');
      dg.addColorStop(1, d.layer === 2 ? '#ffffffaa' : _vibe.accent + '88');
      ctx.strokeStyle = dg;
      ctx.lineWidth = d.layer === 0 ? 0.9 : (d.layer === 1 ? 1.4 : 2.0);
      ctx.globalAlpha = d.layer === 0 ? 0.45 : (d.layer === 1 ? 0.65 : 0.85);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + dx, sy + dy); ctx.stroke();
    }

    // Expanding raindrop ripples on lower third
    if (Math.random() < 0.10 && _ripples.length < 14) {
      _ripples.push({
        x: W * (0.08 + Math.random() * 0.84),
        y: H * (0.74 + Math.random() * 0.22),
        r: 2,
        maxR: 40 + Math.random() * 55
      });
    }
    for (let i = _ripples.length - 1; i >= 0; i--) {
      const rp = _ripples[i];
      rp.r += 0.95 * _pace;
      const a = (1 - rp.r / rp.maxR) * 0.38;
      if (a <= 0.01) { _ripples.splice(i, 1); continue; }
      ctx.strokeStyle = _vibe.accent;
      ctx.globalAlpha = a;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 5. STARS (Dreamy / Cosmic / Rock): 3D Starfield Warp Trails + Spiral Nebula */
  function _drawStars() {
    ctx.fillStyle = _vibe.bg[0]; ctx.fillRect(0, 0, W, H);

    // Swirling dual nebula arms with soft core
    for (let arm = 0; arm < 3; arm++) {
      const ang = _t * 0.14 + arm * (Math.PI * 2 / 3);
      const cx = W * 0.5 + Math.cos(ang) * W * (0.14 + arm * 0.04);
      const cy = H * 0.5 + Math.sin(ang) * H * (0.12 + arm * 0.03);
      _blob(cx, cy, W * 0.46, arm % 2 === 0 ? _vibe.accent : _vibe.accent2, 0.18);
    }

    // 3D warp starfield with motion-streak trails
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';
    for (const s of _warpStars) {
      const prevZ = s.z;
      s.z -= 0.0028 * _pace;
      if (s.z <= 0.02) {
        s.x = (Math.random() - 0.5) * 2;
        s.y = (Math.random() - 0.5) * 2;
        s.z = 1;
        continue;
      }
      const px = W * 0.5 + (s.x / s.z) * W * 0.42;
      const py = H * 0.5 + (s.y / s.z) * H * 0.42;
      const ox = W * 0.5 + (s.x / Math.min(1, prevZ + 0.014)) * W * 0.42;
      const oy = H * 0.5 + (s.y / Math.min(1, prevZ + 0.014)) * H * 0.42;
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
      const depth = 1 - s.z;
      ctx.globalAlpha = depth * 0.85;
      ctx.strokeStyle = depth > 0.72 ? _vibe.accent2 : '#ffffff';
      ctx.lineWidth = Math.max(0.6, depth * 2.4);
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke();
    }
    ctx.restore();
  }

  /* 6. BUBBLES (Upbeat / Pop): Luminous Depth-of-Field Bokeh & Iridescent Orbs */
  function _drawBubbles() {
    const [c0, c1, c2] = _vibe.bg;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c0); g.addColorStop(.5, c1 || c0); g.addColorStop(1, c2 || c0);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    _blob(W * 0.3, H * 0.25, W * 0.48, _vibe.accent, 0.22);
    _blob(W * 0.72, H * 0.7, W * 0.44, _vibe.accent2, 0.18);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const b of _bgBubbles) {
      b.y -= b.vy * (_pace + _beat * 0.45);
      if (b.y < -0.12) { b.y = 1.12; b.x = Math.random(); }
      const bx = b.x * W + Math.sin(_t * 0.65 + b.wobble) * 20;
      const by = b.y * H;
      const br = b.r * (1.1 + _beat * 0.14);

      const og = ctx.createRadialGradient(bx - br * 0.25, by - br * 0.25, br * 0.08, bx, by, br);
      og.addColorStop(0, '#ffffff44');
      og.addColorStop(0.55, _vibe.accent + '22');
      og.addColorStop(0.88, _vibe.accent2 + '40');
      og.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.42 + _beat * 0.2;
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* 7. PETALS (Romantic / Soul): Velvet Silk Curtains + Painterly Warm Bokeh */
  function _drawPetals() {
    const [c0, c1, c2] = _vibe.bg;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c0); g.addColorStop(.5, c1 || c0); g.addColorStop(1, c2 || c0);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 4; i++) {
      const cx = W * (0.2 + i * 0.2) + Math.sin(_t * 0.25 + i * 1.3) * W * 0.08;
      const cy = H * 0.45 + Math.cos(_t * 0.2 + i) * H * 0.12;
      _blob(cx, cy, W * 0.34, i % 2 === 0 ? _vibe.accent : _vibe.accent2, 0.22);
    }

    // Soft radial-gradient dreamy bokeh orbs
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 18; i++) {
      const b = _bgBubbles[i];
      if (!b) continue;
      b.y -= b.vy * 0.55 * _pace;
      if (b.y < -0.12) { b.y = 1.12; b.x = Math.random(); }
      const bx = b.x * W + Math.sin(_t * 0.45 + b.wobble) * 26;
      const by = b.y * H;
      const br = b.r * 1.45;
      const col = i % 2 === 0 ? _vibe.accent : _vibe.accent2;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, col + '38');
      bg.addColorStop(0.65, col + '18');
      bg.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  const DRAWERS = {
    waves: _drawWaves, lightning: _drawLightning,
    bubbles: _drawBubbles, rain: _drawRain,
    fire: _drawFire, petals: _drawPetals, stars: _drawStars
  };

  function draw() {
    if (!_enabled) { ctx.clearRect(0, 0, W, H); return; }
    _pace += (_targetPace - _pace) * 0.04;
    _beat += (_targetBeat - _beat) * 0.11;
    _t += 0.016 * _pace;

    // Smoothly morph background & accent colors toward target song palette
    _vibe.accent  = _lerpHex(_vibe.accent,  _targetVibe.accent,  0.045);
    _vibe.accent2 = _lerpHex(_vibe.accent2, _targetVibe.accent2, 0.045);
    _vibe.glow    = _lerpHex(_vibe.glow,    _targetVibe.glow,    0.045);
    _vibe.bg = [
      _lerpHex(_vibe.bg[0], _targetVibe.bg[0], 0.045),
      _lerpHex(_vibe.bg[1] || _vibe.bg[0], _targetVibe.bg[1] || _targetVibe.bg[0], 0.045),
      _lerpHex(_vibe.bg[2] || _vibe.bg[0], _targetVibe.bg[2] || _targetVibe.bg[0], 0.045)
    ];

    ctx.clearRect(0, 0, W, H);
    if (_sceneFade < 1 && _prevAnim !== _anim) {
      _sceneFade = Math.min(1, _sceneFade + 0.022);
      ctx.save();
      ctx.globalAlpha = 1;
      (DRAWERS[_prevAnim] || _drawWaves)();
      ctx.globalAlpha = _sceneFade;
      (DRAWERS[_anim] || _drawWaves)();
      ctx.restore();
    } else {
      (DRAWERS[_anim] || _drawWaves)();
    }
  }

  function init(c) {
    canvas = c; ctx = canvas.getContext('2d');
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    _initSceneObjects();
    window.addEventListener('resize', () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; });
  }

  function applyVibe(v, customPalette) {
    const base = VIBES[v] || VIBES.dreamy;
    const next = customPalette ? { ...base, ...customPalette } : base;
    _targetVibe = {
      bg: [...(next.bg || base.bg)],
      accent: next.accent || base.accent,
      accent2: next.accent2 || base.accent2,
      glow: next.glow || base.glow
    };
    const nextAnim = next.anim || base.anim;
    if (nextAnim !== _anim) {
      _prevAnim = _anim;
      _anim = nextAnim;
      _sceneFade = 0;
    }
    const r = document.documentElement.style;
    r.setProperty('--lyric-glow', _targetVibe.glow);
    r.setProperty('--accent', _targetVibe.accent);
    r.setProperty('--accent2', _targetVibe.accent2);
  }

  function setEnabled(v) { _enabled = v; }
  function setPace(p) { _targetPace = Math.max(0.4, Math.min(2.0, p)); }
  function setBeat(b) { _targetBeat = b || 0; }
  function setAnim(anim) {
    if (DRAWERS[anim] && anim !== _anim) {
      _prevAnim = _anim;
      _anim = anim;
      _sceneFade = 0;
    }
  }

  return { init, draw, applyVibe, setEnabled, setPace, setBeat, setAnim, getVibe: () => _vibe, getAnim: () => _anim };
})();

/* ─────────────────────────────────────────────────────
   FX ENGINE — Particles + Constellation Lines + Spotlight
───────────────────────────────────────────────────── */
const FxEngine = (() => {
  let canvas, ctx, W, H;
  const particles = [], shockwaves = [], ambient = [];
  let _fxMode = 'stardust';
  let _t = 0;

  // Dynamic overlays driven by active choreography
  let _constellationPts = []; // [{x,y,alpha,active}]
  let _spotlightTarget = null; // {x, y}
  let _reactorMode = 'top_bottom';
  let _beatEnergy = 0;
  let _noLyricsActive = false;
  let _noLyricsBpm = 105;
  let _noLyricsStyle = 'auto';
  let _noLyricsSeed = 1;
  let _scene3D = 'auto';
  let _scene3DSeed = 1;
  let _curVibeName = 'dreamy';
  let _colorGradient = 'auto';
  let _fontColorOverride = 'auto';
  let _lastSub = 0, _lastKick = 0, _lastSnare = 0, _lastHat = 0;
  let _subE = 0, _kickE = 0, _snareE = 0, _hatE = 0;
  let _sSub = 0, _sKick = 0, _sSnare = 0, _sHat = 0;
  let _isPlaying = false, _playActivity = 0.15;
  function setPlayingState(playing) { _isPlaying = !!playing; }
  let _pcAudioActive = false, _pcCtx = null, _pcAnalyser = null, _pcStream = null, _pcFreqData = null;
  let _pcPeak = 0.35, _pcLastBeatAt = 0, _pcOnEnded = null;

  function stopPcAudio() {
    _pcAudioActive = false;
    if (_pcStream) {
      try { _pcStream.getTracks().forEach(tr => tr.stop()); } catch (_) {}
      _pcStream = null;
    }
    if (_pcCtx) {
      try { _pcCtx.close(); } catch (_) {}
      _pcCtx = null;
    }
    _pcAnalyser = null;
    _pcFreqData = null;
  }

  async function startPcAudio(sourceType = 'system', onEnded = null) {
    stopPcAudio();
    _pcOnEnded = onEnded;
    let stream;
    if (sourceType === 'mic') {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
    } else {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      stream.getVideoTracks().forEach(tr => tr.stop());
      if (!stream.getAudioTracks().length) {
        throw new Error('No audio track captured. Check "Share system audio" or "Share tab audio" in the popup.');
      }
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctxAudio = new AC();
    if (ctxAudio.state === 'suspended') await ctxAudio.resume();
    const src = ctxAudio.createMediaStreamSource(stream);
    const analyser = ctxAudio.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.72;
    src.connect(analyser);

    _pcStream = stream;
    _pcCtx = ctxAudio;
    _pcAnalyser = analyser;
    _pcFreqData = new Uint8Array(analyser.frequencyBinCount);
    _pcPeak = 0.30;
    _pcAudioActive = true;

    const aTrack = stream.getAudioTracks()[0];
    if (aTrack) {
      aTrack.onended = () => {
        stopPcAudio();
        if (typeof _pcOnEnded === 'function') _pcOnEnded();
      };
    }
    return true;
  }

  function recordPcAudioWav(durationMs = 4200) {
    return new Promise((resolve, reject) => {
      if (!_pcAudioActive || !_pcCtx || !_pcStream) {
        reject(new Error('PC audio not active'));
        return;
      }
      const sr = _pcCtx.sampleRate || 44100;
      const src = _pcCtx.createMediaStreamSource(_pcStream);
      const proc = _pcCtx.createScriptProcessor(4096, 1, 1);
      const silentGain = _pcCtx.createGain();
      silentGain.gain.value = 0;

      const chunks = [];
      let totalSamples = 0;
      let energySum = 0;
      const targetSamples = Math.floor((sr * durationMs) / 1000);
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        try { proc.disconnect(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
        try { silentGain.disconnect(); } catch (_) {}

        const rms = totalSamples ? Math.sqrt(energySum / totalSamples) : 0;
        if (rms < 0.002) {
          resolve({ silent: true, blob: null, durationMs });
          return;
        }

        const pcm = new Int16Array(totalSamples);
        let offset = 0;
        for (const ch of chunks) {
          for (let i = 0; i < ch.length && offset < totalSamples; i++) {
            const s = Math.max(-1, Math.min(1, ch[i]));
            pcm[offset++] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
        }
        const wavLen = 44 + pcm.byteLength;
        const buf = new ArrayBuffer(wavLen);
        const view = new DataView(buf);
        const writeStr = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
        writeStr(0, 'RIFF');
        view.setUint32(4, wavLen - 8, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sr, true);
        view.setUint32(28, sr * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, pcm.byteLength, true);
        new Uint8Array(buf, 44).set(new Uint8Array(pcm.buffer));
        resolve({ silent: false, blob: new Blob([buf], { type: 'audio/wav' }), durationMs });
      };

      proc.onaudioprocess = (ev) => {
        if (!_pcAudioActive || done) { finish(); return; }
        const input = ev.inputBuffer.getChannelData(0);
        const copy = new Float32Array(input);
        for (let i = 0; i < copy.length; i++) energySum += copy[i] * copy[i];
        chunks.push(copy);
        totalSamples += copy.length;
        if (totalSamples >= targetSamples) finish();
      };

      src.connect(proc);
      proc.connect(silentGain);
      silentGain.connect(_pcCtx.destination);
      setTimeout(finish, durationMs + 1200);
    });
  }
  let _nlOrbitAngle = 0, _nlGridScroll = 0, _terrainZ = 0, _tunnelRoll = 0, _polyRx = 0.4, _polyRy = 0.2;
  let _nlStars = [], _nlTrailStars = [], _nlMeteors = [], _nlElements = [], _nlRipples = [], _nlStreaks = [];
  let _3dTunnelRings = [], _3dTunnelStars = [], _3dRingPts = [], _3dMonoliths = [], _3dRainDrops = [], _3dPuddles = [];

  const SCENE_3D_MODES = ['wireframe_terrain', 'star_tunnel', 'kinetic_polyhedron', 'aurora_ribbons_3d', 'rain_storm_3d'];
  const NO_LYRICS_MODES = ['starlight_trails', 'fluid_aurora', 'orbital_cosmos', 'prism_swarm', 'cyber_horizon', 'nebula_ripples', 'rain_atmosphere'];
  const COLOR_GRADIENTS = {
    aurora:     { c1: '#22d3ee', c2: '#34d399', c3: '#a855f7', sky: ['#020814', '#061626', '#01040a'] },
    sunset:     { c1: '#f97316', c2: '#ec4899', c3: '#facc15', sky: ['#14050c', '#220918', '#090206'] },
    cosmic:     { c1: '#a855f7', c2: '#38bdf8', c3: '#f472b6', sky: ['#070414', '#110828', '#03020a'] },
    moonlight:  { c1: '#e2e8f0', c2: '#60a5fa', c3: '#818cf8', sky: ['#02040c', '#060c1f', '#010206'] },
    ocean:      { c1: '#0ea5e9', c2: '#2dd4bf', c3: '#38bdf8', sky: ['#010a14', '#031829', '#01050a'] },
    rain_night: { c1: '#7dd3fc', c2: '#94a3b8', c3: '#38bdf8', sky: ['#030712', '#0a1428', '#02040a'] },
    cyber:      { c1: '#f43f5e', c2: '#06b6d4', c3: '#a855f7', sky: ['#090212', '#150426', '#040108'] },
    solar:      { c1: '#fbbf24', c2: '#f97316', c3: '#fef08a', sky: ['#120902', '#201104', '#080401'] },
    emerald:    { c1: '#10b981', c2: '#a3e635', c3: '#2dd4bf', sky: ['#02100a', '#051e13', '#010805'] }
  };

  function setNoLyricsMode(active, bpm = 105) {
    _noLyricsActive = !!active;
    _noLyricsBpm = bpm || 105;
  }

  function setNoLyricsStyle(style, seedStr = '') {
    _noLyricsStyle = style || 'auto';
    if (seedStr) _noLyricsSeed = hashSeed(seedStr);
  }

  function set3DScene(mode, seedStr = '') {
    _scene3D = mode || 'auto';
    if (seedStr) _scene3DSeed = hashSeed(seedStr + '_3d');
  }

  function setVibeName(vibeName) {
    _curVibeName = vibeName || 'dreamy';
  }

  function _pickAuto3DMode() {
    const vibeMap = {
      sad:       ['rain_storm_3d', 'moonlight_meadow_3d'],
      chill:     ['aurelia_3d', 'moonlight_meadow_3d', 'sunset_horizon_3d'],
      jazz:      ['moonlight_meadow_3d', 'rain_storm_3d'],
      romantic:  ['aurelia_3d', 'moonlight_meadow_3d', 'sunset_horizon_3d'],
      dreamy:    ['aurelia_3d', 'particle_love_3d', 'cosmic_galaxy_3d', 'moonlight_meadow_3d'],
      rock:      ['particle_love_3d', 'cosmic_galaxy_3d', 'wireframe_terrain'],
      happy:     ['sunset_horizon_3d', 'cosmic_galaxy_3d'],
      ig_story:  ['sunset_horizon_3d', 'moonlight_meadow_3d'],
      energetic: ['particle_love_3d', 'star_tunnel', 'aurora_ribbons_3d'],
      rap:       ['wireframe_terrain', 'kinetic_polyhedron']
    };
    const pool = vibeMap[_curVibeName] || ['moonlight_meadow_3d', 'cosmic_galaxy_3d', 'sunset_horizon_3d', 'rain_storm_3d'];
    return pool[_scene3DSeed % pool.length];
  }

  function setColorGradient(grad, fontColor = 'auto') {
    _colorGradient = grad || 'auto';
    _fontColorOverride = fontColor || 'auto';
  }

  function _getActiveColors() {
    if (_colorGradient !== 'auto' && COLOR_GRADIENTS[_colorGradient]) {
      return COLOR_GRADIENTS[_colorGradient];
    }
    const a1 = document.documentElement.style.getPropertyValue('--accent').trim() || '#1DB954';
    const a2 = document.documentElement.style.getPropertyValue('--accent2').trim() || '#a855f7';
    const a3 = document.documentElement.style.getPropertyValue('--lyric-glow').trim() || a1;
    const hasFc = _fontColorOverride && _fontColorOverride !== 'auto';
    return {
      c1: hasFc ? _fontColorOverride : a1,
      c2: a2,
      c3: hasFc ? a1 : a3,
      sky: ['#020510', '#070e22', '#010207']
    };
  }

  function _updateBeatBands() {
    const now = performance.now();
    if (_pcAudioActive && _pcAnalyser && _pcFreqData) {
      _pcAnalyser.getByteFrequencyData(_pcFreqData);
      const bandAvg = (lo, hi) => {
        let sum = 0, n = Math.max(1, hi - lo + 1);
        for (let i = lo; i <= hi && i < _pcFreqData.length; i++) sum += _pcFreqData[i];
        return sum / (n * 255);
      };
      const subRaw   = bandAvg(1, 3);
      const kickRaw  = bandAvg(2, 6);
      const snareRaw = bandAvg(8, 34);
      const hatRaw   = bandAvg(55, 190);
      const hasSignal = Math.max(subRaw, kickRaw, snareRaw) > 0.015;
      _playActivity += ((hasSignal ? 1.0 : 0.06) - _playActivity) * 0.04;
      _pcPeak = Math.max(0.22, _pcPeak * 0.996, kickRaw, snareRaw * 0.95);
      const norm = (v) => Math.min(1.0, v / _pcPeak);

      const subN = norm(subRaw), kickN = norm(kickRaw), snareN = norm(snareRaw), hatN = norm(hatRaw);
      if (hasSignal && kickN > 0.60 && kickN > _kickE + 0.10 && now - _pcLastBeatAt > 180) {
        _pcLastBeatAt = now;
        pulseReactor(0.62);
        CoronaEngine.pulse(0.38);
        const cols = _getActiveColors();
        _nlRipples.push({ r: Math.min(W, H) * 0.05, vr: 3.6, lw: 4.5, alpha: 0.78, col: cols.c1 });
      }
      _subE   = Math.max(_subE * 0.92, hasSignal ? subN : 0);
      _kickE  = Math.max(_kickE * 0.88, hasSignal ? kickN : 0);
      _snareE = Math.max(_snareE * 0.85, hasSignal ? snareN : 0);
      _hatE   = Math.max(_hatE * 0.80, hasSignal ? hatN : 0);

      _sSub   += (_subE   - _sSub)   * 0.18;
      _sKick  += (_kickE  - _sKick)  * 0.24;
      _sSnare += (_snareE - _sSnare) * 0.24;
      _sHat   += (_hatE   - _sHat)   * 0.26;
      BgEngine.setBeat(Math.min(1, (_sKick * 0.88 + _sSnare * 0.48) * _playActivity));
      BgEngine.setPace(0.06 + 0.94 * _playActivity);
      return;
    }

    _playActivity += ((_isPlaying ? 1.0 : 0.06) - _playActivity) * 0.035;
    BgEngine.setPace(0.06 + 0.94 * _playActivity);
    const beatMs = 60000 / Math.max(55, Math.min(180, _noLyricsBpm));

    if (_playActivity > 0.25) {
      if (now - _lastSub >= beatMs * 2) {
        _lastSub = now;
        _subE = 1.0;
      }
      if (now - _lastKick >= beatMs) {
        _lastKick = now;
        _kickE = 1.0;
        if (_noLyricsActive) {
          pulseReactor(0.62);
          const cols = _getActiveColors();
          _nlRipples.push({ r: Math.min(W, H) * 0.05, vr: 3.4, lw: 4.5, alpha: 0.72, col: cols.c1 });
        }
      }
      if (now - _lastSnare >= beatMs * 0.5) {
        _lastSnare = now;
        if ((Math.floor(now / (beatMs * 0.5)) % 2) === 1) {
          _snareE = 0.88;
          if (_noLyricsActive) {
            pulseReactor(0.32);
            const cols = _getActiveColors();
            _nlRipples.push({ r: Math.min(W, H) * 0.04, vr: 2.6, lw: 3.0, alpha: 0.55, col: cols.c2 });
            if (_nlMeteors.length < 6) {
              const fromLeft = Math.random() > 0.5;
              _nlMeteors.push({
                x: fromLeft ? Math.random() * W * 0.45 : W * (0.55 + Math.random() * 0.45),
                y: Math.random() * H * 0.35,
                vx: (fromLeft ? 1 : -1) * (8 + Math.random() * 6),
                vy: 3.5 + Math.random() * 4,
                len: 10 + Math.random() * 8,
                life: 1.0,
                col: Math.random() > 0.5 ? cols.c1 : cols.c3
              });
            }
          }
        }
      }
      if (now - _lastHat >= beatMs * 0.25) {
        _lastHat = now;
        _hatE = 0.68;
      }
    }

    _subE   *= 0.94;
    _kickE  *= 0.90;
    _snareE *= 0.87;
    _hatE   *= 0.82;

    _sSub   += (_subE   - _sSub)   * 0.12;
    _sKick  += (_kickE  - _sKick)  * 0.16;
    _sSnare += (_snareE - _sSnare) * 0.18;
    _sHat   += (_hatE   - _sHat)   * 0.20;
    BgEngine.setBeat(Math.min(1, (_sKick * 0.88 + _sSnare * 0.48) * _playActivity));
  }

  function _ensure3DPools() {
    if (_3dTunnelRings.length) return;
    for (let i = 0; i < 22; i++) {
      _3dTunnelRings.push({ z: 0.6 + (i / 22) * 13.4, sides: i % 2 === 0 ? 8 : 6, rot: i * 0.18, colorIdx: i % 3 });
    }
    for (let i = 0; i < 64; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.35 + Math.random() * 1.1;
      _3dTunnelStars.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0.4 + Math.random() * 13.6, colorIdx: i % 3 });
    }
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      _3dRingPts.push({ a, r: 1.75 + (i % 3) * 0.22, yOff: ((i % 5) - 2) * 0.06, colorIdx: i % 3 });
    }
    for (let i = 0; i < 10; i++) {
      _3dMonoliths.push({
        x: (i % 2 === 0 ? -1 : 1) * (1.2 + (i % 5) * 0.65),
        y: ((i % 3) - 1) * 0.55,
        z: 1.5 + i * 1.15,
        w: 0.26 + (i % 3) * 0.08,
        h: 0.85 + (i % 4) * 0.28,
        phase: i * 0.9,
        colorIdx: i % 3
      });
    }
    for (let i = 0; i < 120; i++) {
      _3dRainDrops.push({
        x: (Math.random() - 0.5) * 9.0,
        y: -2.8 + Math.random() * 4.5,
        z: 1.2 + Math.random() * 9.8,
        speed: 0.075 + Math.random() * 0.065,
        len: 0.22 + Math.random() * 0.24,
        colorIdx: i % 3
      });
    }
  }

  function _draw3DWireframeTerrain(t, cols, lowEnd, alphaScale) {
    const colsN = lowEnd ? 12 : 18;
    const rowsN = lowEnd ? 10 : 14;
    const fov = Math.min(W, H) * 0.85;
    const cx = W * 0.5, cy = H * 0.48;
    _terrainZ = (_terrainZ + 0.035 + _sSnare * 0.055) % 1.0;

    const pts = [];
    for (let r = 0; r < rowsN; r++) {
      const row = [];
      const z = 1.6 + (r + (1 - _terrainZ)) * 0.72;
      for (let c = 0; c < colsN; c++) {
        const nx = (c / (colsN - 1) - 0.5) * 2.0; // -1..1
        const gx = nx * 5.2;
        const valley = 0.35 + Math.pow(Math.abs(nx), 1.3) * 0.95; // keeps center clean for lyrics
        const wave = Math.sin(gx * 0.85 + t * 1.1) * Math.cos((r - _terrainZ) * 0.55) * (0.48 + _sKick * 0.55)
                   + Math.sin(gx * 1.6 - t * 1.6) * (0.18 + _sSnare * 0.25);
        const gy = 1.45 - wave * valley;
        const sc = fov / z;
        row.push({ sx: cx + gx * sc, sy: cy + gy * sc, z, h: wave * valley });
      }
      pts.push(row);
    }

    ctx.lineCap = 'round';
    for (let r = 0; r < rowsN; r++) {
      const depthFade = Math.max(0.05, 1 - r / rowsN);
      ctx.strokeStyle = r % 3 === 0 ? cols.c1 : (r % 3 === 1 ? cols.c2 : cols.c3);
      ctx.lineWidth = (1.1 + depthFade * 1.4 + _sKick * 0.6);
      ctx.globalAlpha = depthFade * (0.34 + _sKick * 0.28) * alphaScale;
      ctx.beginPath();
      for (let c = 0; c < colsN; c++) {
        const p = pts[r][c];
        c === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }
    for (let c = 0; c < colsN; c++) {
      ctx.strokeStyle = c % 2 === 0 ? cols.c1 : cols.c2;
      ctx.lineWidth = 1.1;
      ctx.globalAlpha = (0.18 + _sSnare * 0.22) * alphaScale;
      ctx.beginPath();
      for (let r = 0; r < rowsN; r++) {
        const p = pts[r][c];
        r === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }
    if (!lowEnd) {
      ctx.fillStyle = '#ffffff';
      for (let r = 1; r < rowsN - 1; r += 2) {
        for (let c = 1; c < colsN - 1; c += 2) {
          const p = pts[r][c];
          if (p.h > 0.28) {
            ctx.globalAlpha = (0.25 + _sHat * 0.55) * (1 - r / rowsN) * alphaScale;
            ctx.beginPath(); ctx.arc(p.sx, p.sy, 1.8 + _sHat * 2.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }
  }

  function _draw3DStarTunnel(t, cols, lowEnd, alphaScale) {
    const cx = W * 0.5 + Math.sin(t * 0.45) * (W * 0.045 * (0.5 + _sSub));
    const cy = H * 0.5 + Math.cos(t * 0.35) * (H * 0.035 * (0.5 + _sSub));
    const fov = Math.min(W, H) * 0.55;
    const palette = [cols.c1, cols.c2, cols.c3];
    const speed = 0.055 + _sKick * 0.14 + _sSub * 0.04;
    _tunnelRoll += 0.004 + _sSnare * 0.015;

    const ringCount = lowEnd ? 12 : _3dTunnelRings.length;
    for (let i = 0; i < ringCount; i++) {
      const rg = _3dTunnelRings[i];
      rg.z -= speed;
      if (rg.z < 0.5) rg.z += 13.5;
      const sc = fov / rg.z;
      const rad = sc * (1.2 + _sKick * 0.22);
      const fade = Math.max(0, Math.min(1, (14 - rg.z) / 11)) * Math.min(1, rg.z * 0.9);
      ctx.strokeStyle = palette[rg.colorIdx];
      ctx.lineWidth = Math.max(1.0, (3.2 / rg.z) * (1 + _sSnare * 0.6));
      ctx.globalAlpha = fade * (0.38 + _sKick * 0.35) * alphaScale;
      ctx.beginPath();
      for (let s = 0; s <= rg.sides; s++) {
        const a = (s / rg.sides) * Math.PI * 2 + rg.rot + _tunnelRoll;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    const starCount = lowEnd ? 32 : _3dTunnelStars.length;
    ctx.lineCap = 'round';
    for (let i = 0; i < starCount; i++) {
      const st = _3dTunnelStars[i];
      const prevZ = st.z;
      st.z -= speed * 1.45;
      if (st.z < 0.35) st.z += 13.6;
      const s1 = fov / prevZ, s2 = fov / st.z;
      const x1 = cx + st.x * s1, y1 = cy + st.y * s1;
      const x2 = cx + st.x * s2, y2 = cy + st.y * s2;
      const fade = Math.max(0, Math.min(1, (14 - st.z) / 10));
      ctx.strokeStyle = palette[st.colorIdx];
      ctx.lineWidth = Math.max(1, 2.2 / st.z + _sHat * 1.2);
      ctx.globalAlpha = fade * (0.35 + _sHat * 0.55) * alphaScale;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
  }

  function _draw3DPolyhedron(t, cols, lowEnd, alphaScale) {
    const cx = W * 0.5, cy = H * 0.49;
    const fov = Math.min(W, H) * 0.58;
    const scale = 1.0 + _sSub * 0.16 + _sKick * 0.22;
    _polyRx += 0.006 + _sSnare * 0.014;
    _polyRy += 0.009 + _sKick * 0.012;

    const phi = (1 + Math.sqrt(5)) / 2;
    const rawV = [
      [-1,  phi, 0], [ 1,  phi, 0], [-1, -phi, 0], [ 1, -phi, 0],
      [ 0, -1,  phi], [ 0,  1,  phi], [ 0, -1, -phi], [ 0,  1, -phi],
      [ phi, 0, -1], [ phi, 0,  1], [-phi, 0, -1], [-phi, 0,  1]
    ];
    const edges = [
      [0,11],[0,5],[0,1],[0,7],[0,10], [1,5],[5,11],[11,10],[10,7],[7,1],
      [3,9],[3,4],[3,2],[3,6],[3,8],    [4,9],[2,4],[6,2],[8,6],[9,8],
      [1,9],[5,4],[11,2],[10,6],[7,8],  [9,5],[4,11],[2,10],[6,7],[8,1]
    ];

    const cosX = Math.cos(_polyRx), sinX = Math.sin(_polyRx);
    const cosY = Math.cos(_polyRy), sinY = Math.sin(_polyRy);
    const proj = rawV.map(([vx, vy, vz]) => {
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;
      const zCam = 4.6 + z2;
      const p = fov / zCam;
      return { sx: cx + x1 * scale * p * 0.58, sy: cy + y2 * scale * p * 0.58, z: zCam };
    });

    // Inner core glow
    const coreG = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * (0.22 + _sKick * 0.08));
    coreG.addColorStop(0, cols.c1 + '44');
    coreG.addColorStop(0.55, cols.c2 + '18');
    coreG.addColorStop(1, 'transparent');
    ctx.fillStyle = coreG;
    ctx.globalAlpha = (0.55 + _sSub * 0.35) * alphaScale;
    ctx.fillRect(0, 0, W, H);

    // Wireframe edges
    ctx.lineCap = 'round';
    edges.forEach(([a, b], idx) => {
      const pa = proj[a], pb = proj[b];
      ctx.strokeStyle = idx % 3 === 0 ? cols.c1 : (idx % 3 === 1 ? cols.c2 : cols.c3);
      ctx.lineWidth = 2.0 + _sKick * 2.2;
      ctx.globalAlpha = (0.36 + _sSnare * 0.42) * alphaScale;
      ctx.beginPath(); ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy); ctx.stroke();
    });

    // Glowing vertices
    proj.forEach((p, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : cols.c1;
      ctx.globalAlpha = (0.55 + _sKick * 0.4) * alphaScale;
      ctx.beginPath(); ctx.arc(p.sx, p.sy, 3.2 + _sKick * 3.5, 0, Math.PI * 2); ctx.fill();
    });

    // Orbiting 3D Saturn particle ring (Hi-Hat)
    const palette = [cols.c1, cols.c2, cols.c3];
    const step = lowEnd ? 2 : 1;
    for (let i = 0; i < _3dRingPts.length; i += step) {
      const rp = _3dRingPts[i];
      const ang = rp.a + t * 0.65;
      const rx = Math.cos(ang) * rp.r * (1 + _sHat * 0.08);
      const rz = Math.sin(ang) * rp.r * (1 + _sHat * 0.08);
      const ry = rp.yOff + Math.sin(ang * 2 + t) * 0.12;
      // Tilt ring 22 deg
      const yT = ry * 0.92 - rz * 0.38;
      const zT = ry * 0.38 + rz * 0.92 + 4.6;
      const p = fov / zT;
      const sx = cx + rx * p * 0.65, sy = cy + yT * p * 0.65;
      ctx.fillStyle = palette[rp.colorIdx];
      ctx.globalAlpha = (0.32 + _sHat * 0.55) * alphaScale;
      ctx.beginPath(); ctx.arc(sx, sy, 2.0 + _sHat * 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  function _draw3DAuroraRibbons(t, cols, lowEnd, alphaScale) {
    const cx = W * 0.5, cy = H * 0.5;
    const fov = Math.min(W, H) * 0.72;
    const palette = [cols.c1, cols.c2, cols.c3];

    // Twisting 3D helical ribbons
    const segs = lowEnd ? 26 : 44;
    for (let r = 0; r < 2; r++) {
      ctx.strokeStyle = r === 0 ? cols.c1 : cols.c2;
      ctx.lineWidth = 3.2 + _sSub * 3.0 + _sKick * 2.0;
      ctx.globalAlpha = (0.34 + _sSnare * 0.34) * alphaScale;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const z = 1.6 + u * 8.5;
        const ang = u * Math.PI * 3.5 + t * (1.1 + r * 0.35) + r * Math.PI;
        const rad = 1.45 + Math.sin(u * Math.PI + t) * (0.35 + _sSub * 0.35);
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad * 0.45 + (u - 0.5) * 0.8;
        const p = fov / z;
        const sx = cx + x * p, sy = cy + y * p;
        i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Floating 3D glass/neon monoliths sorted back-to-front
    const sorted = _3dMonoliths.map((m) => {
      const z = ((m.z - t * (0.6 + _sSnare * 0.5)) % 11.5 + 11.5) % 11.5 + 1.2;
      return { ...m, curZ: z };
    }).sort((a, b) => b.curZ - a.curZ);

    sorted.forEach((m) => {
      const p = fov / m.curZ;
      const sx = cx + m.x * p;
      const sy = cy + (m.y + Math.sin(t * 0.9 + m.phase) * 0.14) * p;
      const rw = m.w * p;
      const rh = m.h * p * (1 + _sKick * 0.18);
      const fade = Math.max(0, Math.min(1, (12 - m.curZ) / 9));
      const col = palette[m.colorIdx];
      ctx.fillStyle = col + '22';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5 + _sHat * 1.2;
      ctx.globalAlpha = fade * (0.32 + _sKick * 0.35) * alphaScale;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(sx - rw * 0.5, sy - rh * 0.5, rw, rh, 6) : ctx.rect(sx - rw * 0.5, sy - rh * 0.5, rw, rh);
      ctx.fill();
      ctx.stroke();
    });
  }

  function _draw3DRainStorm(t, cols, lowEnd, alphaScale) {
    const cx = W * 0.5, cy = H * 0.48;
    const fov = Math.min(W, H) * 0.72;
    const groundY = 1.68;
    const wind = 0.014 + Math.sin(t * 0.45) * 0.006 + _sSub * 0.008;

    // Subtle atmospheric horizon mist (Sub-Bass)
    const mistG = ctx.createLinearGradient(0, H * 0.55, 0, H);
    mistG.addColorStop(0, 'transparent');
    mistG.addColorStop(0.5, cols.c1 + '16');
    mistG.addColorStop(1, cols.c2 + '22');
    ctx.fillStyle = mistG;
    ctx.globalAlpha = (0.45 + _sSub * 0.35) * alphaScale;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);

    // 3D perspective falling raindrops
    const dropCount = lowEnd ? 60 : _3dRainDrops.length;
    ctx.lineCap = 'round';
    for (let i = 0; i < dropCount; i++) {
      const d = _3dRainDrops[i];
      d.x += wind;
      d.y += d.speed * (1 + _sKick * 0.35);
      if (d.y >= groundY) {
        if (_3dPuddles.length < (lowEnd ? 14 : 26) && Math.random() < 0.45) {
          _3dPuddles.push({ x: d.x, z: d.z, r: 0.03, maxR: 0.32 + _sKick * 0.28, alpha: 0.75, col: d.colorIdx === 0 ? cols.c1 : cols.c2 });
        }
        d.y = -2.8 - Math.random() * 0.8;
        d.x = (Math.random() - 0.5) * 9.0;
        d.z = 1.2 + Math.random() * 9.8;
      }
      const sc = fov / d.z;
      const sx1 = cx + d.x * sc, sy1 = cy + d.y * sc;
      const sx2 = cx + (d.x - wind * 2.2) * sc, sy2 = cy + (d.y - d.len) * sc;
      const fade = Math.max(0.08, Math.min(1, (11.2 - d.z) / 9.5));
      ctx.strokeStyle = d.colorIdx === 0 ? '#e2e8f0' : (d.colorIdx === 1 ? cols.c1 : cols.c2);
      ctx.lineWidth = Math.max(0.8, (2.6 / d.z) * (1 + _sHat * 0.35));
      ctx.globalAlpha = fade * (0.28 + _sHat * 0.34) * alphaScale;
      ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
    }

    // 3D perspective puddle splash ripples on the ground plane
    for (let i = _3dPuddles.length - 1; i >= 0; i--) {
      const p = _3dPuddles[i];
      p.r += 0.014 * (1 + _sSnare * 0.6);
      p.alpha *= 0.945;
      if (p.alpha < 0.03 || p.r > p.maxR) { _3dPuddles.splice(i, 1); continue; }
      const sc = fov / p.z;
      const sx = cx + p.x * sc, sy = cy + groundY * sc;
      const rx = p.r * sc, ry = rx * 0.26;
      ctx.strokeStyle = p.col;
      ctx.lineWidth = Math.max(1.0, 2.2 / p.z + _sKick * 0.8);
      ctx.globalAlpha = p.alpha * alphaScale;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function _draw3DScene(t) {
    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.isReady()) {
      const psActive = !_noLyricsActive && ThreeEngine.isPlainSightActive && ThreeEngine.isPlainSightActive();
      const mode = psActive
        ? 'plain_sight_3d'
        : ((_scene3D === 'off') ? 'off' : ((_scene3D && _scene3D !== 'auto') ? _scene3D : _pickAuto3DMode()));
      ThreeEngine.render({
        t, mode, cols: _getActiveColors(),
        sub: _sSub, kick: Math.max(_sKick, _beatEnergy * 0.85), snare: Math.max(_sSnare, _beatEnergy * 0.65), hat: _sHat,
        noLyrics: _noLyricsActive, activity: _playActivity
      });
      return;
    }
    if (_scene3D === 'off') return;
    _ensure3DPools();
    const mode = (_scene3D && _scene3D !== 'auto')
      ? _scene3D
      : SCENE_3D_MODES[_scene3DSeed % SCENE_3D_MODES.length];
    const cols = _getActiveColors();
    const lowEnd = !!window.__LV_LOW_END;
    const alphaScale = _noLyricsActive ? 0.95 : 0.56;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (mode === 'star_tunnel')            _draw3DStarTunnel(t, cols, lowEnd, alphaScale);
    else if (mode === 'kinetic_polyhedron') _draw3DPolyhedron(t, cols, lowEnd, alphaScale);
    else if (mode === 'aurora_ribbons_3d')  _draw3DAuroraRibbons(t, cols, lowEnd, alphaScale);
    else if (mode === 'rain_storm_3d')      _draw3DRainStorm(t, cols, lowEnd, alphaScale);
    else                                    _draw3DWireframeTerrain(t, cols, lowEnd, alphaScale);
    ctx.restore();
  }

  function _ensureNoLyricsPools() {
    if (_nlStars.length) return;
    for (let i = 0; i < 130; i++) {
      _nlStars.push({
        x: Math.random(), y: Math.random(),
        r: 0.6 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
        band: i % 3
      });
    }
    for (let i = 0; i < 72; i++) {
      _nlTrailStars.push({
        angle: Math.random() * Math.PI * 2,
        dist: 0.08 + Math.random() * 0.68,
        speed: (0.14 + Math.random() * 0.24) * (i % 5 === 0 ? 1.35 : 1),
        size: 1.0 + Math.random() * 2.1,
        band: i % 3
      });
    }
    for (let i = 0; i < 42; i++) {
      const layer = i % 3; // 0: deep slow orb, 1: mid diamond/shard, 2: fast sparkle
      _nlElements.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * (0.0005 + layer * 0.0006),
        vy: (Math.random() - 0.5) * (0.0005 + layer * 0.0006),
        size: layer === 0 ? (26 + Math.random() * 34) : (layer === 1 ? (10 + Math.random() * 14) : (3 + Math.random() * 4.5)),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        phase: Math.random() * Math.PI * 2,
        layer,
        colorIdx: i % 3
      });
    }
    for (let i = 0; i < 18; i++) {
      _nlStreaks.push({
        lane: (Math.random() - 0.5) * 2.4,
        z: Math.random(),
        speed: 0.006 + Math.random() * 0.01,
        colorIdx: i % 3
      });
    }
  }

  function _traceFluidBlob(cx, cy, baseR, amp, lobes, phase, pts = 96) {
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = baseR
        + Math.sin(a * lobes + phase) * amp
        + Math.cos(a * (lobes - 2) - phase * 0.7) * (amp * 0.55)
        + Math.sin(a * (lobes + 3) + phase * 1.3) * (amp * 0.25);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function _drawStarlightTrails(t, cols, lowEnd) {
    // Only draw opaque sky backdrop if no 3D scene is active underneath
    const has3D = typeof ThreeEngine !== 'undefined' && ThreeEngine.isReady() && _scene3D !== 'off';
    if (!has3D) {
      const skyG = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      skyG.addColorStop(0, cols.sky[1]);
      skyG.addColorStop(0.55, cols.sky[0]);
      skyG.addColorStop(1, cols.sky[2]);
      ctx.fillStyle = skyG;
      ctx.globalAlpha = 0.86;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle colored night-sky nebula glow (Sub-Bass)
    ctx.globalCompositeOperation = 'screen';
    const nebR = Math.max(W, H) * (0.42 + _sSub * 0.14);
    const nebG = ctx.createRadialGradient(W * 0.5, H * 0.48, 0, W * 0.5, H * 0.48, nebR);
    nebG.addColorStop(0, cols.c1 + '22');
    nebG.addColorStop(0.5, cols.c2 + '14');
    nebG.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.55 + _sSub * 0.35;
    ctx.fillStyle = nebG;
    ctx.fillRect(0, 0, W, H);

    // Twinkling stars (Hi-Hat)
    const starCount = lowEnd ? 75 : _nlStars.length;
    for (let i = 0; i < starCount; i++) {
      const s = _nlStars[i];
      const sx = s.x * W, sy = s.y * H;
      const tw = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      const col = s.band === 0 ? '#ffffff' : (s.band === 1 ? cols.c1 : cols.c2);
      ctx.globalAlpha = Math.min(1, 0.22 + tw * 0.45 + _sHat * 0.38);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * (0.85 + _sHat * 0.85), 0, Math.PI * 2);
      ctx.fill();
    }

    // Curved star trails around celestial pole (Kick drives trail length & speed, rests when paused)
    const cx = W * 0.5, cy = H * 0.46;
    const maxR = Math.hypot(W, H) * 0.56;
    _nlOrbitAngle += (0.0005 + _sKick * 0.011 + _sSub * 0.003) * _playActivity;
    const trailSpan = 0.04 + (_sKick * 0.28 + _sSub * 0.08) * _playActivity;
    const trailCount = lowEnd ? 40 : _nlTrailStars.length;
    ctx.lineCap = 'round';
    for (let i = 0; i < trailCount; i++) {
      const ts = _nlTrailStars[i];
      const aEnd = ts.angle + _nlOrbitAngle * ts.speed;
      const aStart = aEnd - trailSpan * ts.speed;
      const r = ts.dist * maxR;
      const x1 = cx + Math.cos(aStart) * r, y1 = cy + Math.sin(aStart) * r;
      const x2 = cx + Math.cos(aEnd) * r,   y2 = cy + Math.sin(aEnd) * r;
      const col = ts.band === 0 ? cols.c1 : (ts.band === 1 ? cols.c2 : cols.c3);
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, col + '00');
      grad.addColorStop(0.6, col + '88');
      grad.addColorStop(1, '#ffffff');
      ctx.strokeStyle = grad;
      ctx.lineWidth = ts.size * (0.9 + _sKick * 0.65);
      ctx.globalAlpha = 0.38 + _sKick * 0.48;
      ctx.beginPath();
      ctx.arc(cx, cy, r, aStart, aEnd);
      ctx.stroke();
    }

    // Shooting stars / flying comets (Snare)
    for (let i = _nlMeteors.length - 1; i >= 0; i--) {
      const m = _nlMeteors[i];
      m.x += m.vx * (1 + _sSnare * 0.8);
      m.y += m.vy * (1 + _sSnare * 0.8);
      m.life -= 0.016;
      if (m.life <= 0) { _nlMeteors.splice(i, 1); continue; }
      const tx = m.x - m.vx * m.len, ty = m.y - m.vy * m.len;
      const mg = ctx.createLinearGradient(tx, ty, m.x, m.y);
      mg.addColorStop(0, m.col + '00');
      mg.addColorStop(0.7, m.col + 'aa');
      mg.addColorStop(1, '#ffffff');
      ctx.strokeStyle = mg;
      ctx.lineWidth = 2.6 + _sSnare * 1.4;
      ctx.globalAlpha = Math.min(1, m.life * 1.4);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();
    }
  }

  function _drawFluidAurora(t, cols, lowEnd) {
    const cx = W * 0.5, cy = H * 0.49;
    const baseR = Math.min(W, H) * 0.175;

    // Layer 1: Outer thick filled fluid aura blob (Sub-Bass + Kick)
    const rOuter = baseR * (1.18 + _sSub * 0.16 + _sKick * 0.24);
    _traceFluidBlob(cx, cy, rOuter, baseR * (0.14 + _sKick * 0.18), 5, t * 0.9);
    const gOuter = ctx.createRadialGradient(cx, cy, rOuter * 0.15, cx, cy, rOuter * 1.28);
    gOuter.addColorStop(0, cols.c1 + '55');
    gOuter.addColorStop(0.55, cols.c2 + '33');
    gOuter.addColorStop(1, cols.c3 + '00');
    ctx.fillStyle = gOuter;
    ctx.fill();

    // Layer 2: Thick glowing fluid ribbon ring (Snare)
    const rMid = baseR * (0.86 + _sSnare * 0.22);
    _traceFluidBlob(cx, cy, rMid, baseR * (0.10 + _sSnare * 0.15), 6, -t * 1.25);
    const gRing = ctx.createLinearGradient(cx - rMid, cy - rMid, cx + rMid, cy + rMid);
    gRing.addColorStop(0, cols.c1);
    gRing.addColorStop(0.5, cols.c2);
    gRing.addColorStop(1, cols.c3);
    ctx.strokeStyle = gRing;
    ctx.lineWidth = Math.max(10, baseR * (0.11 + _sSnare * 0.08));
    ctx.globalAlpha = 0.44 + _sSnare * 0.36;
    if (!lowEnd) { ctx.shadowColor = cols.c1; ctx.shadowBlur = 28; }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Layer 3: Thick rounded fluid spectrum capsules orbiting the ring (Hi-Hat + Kick)
    const bars = 28;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(6, baseR * 0.065);
    for (let i = 0; i < bars; i++) {
      const a = (Math.PI * 2 * i / bars) + t * 0.28;
      const wave = 0.5 + 0.5 * Math.sin(i * 0.65 + t * 3.8);
      const e = (i % 3 === 0) ? _sKick : (i % 3 === 1 ? _sSnare : _sHat);
      const rIn = baseR * (1.02 + wave * 0.08);
      const rOut = rIn + baseR * (0.08 + e * 0.38 * (0.55 + 0.45 * wave));
      ctx.strokeStyle = i % 3 === 0 ? cols.c1 : (i % 3 === 1 ? cols.c2 : cols.c3);
      ctx.globalAlpha = 0.28 + e * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.stroke();
    }

    // Layer 4: Inner luminous liquid core orb (Kick + Hi-Hat)
    const rCore = baseR * (0.48 + _sKick * 0.18 + _sHat * 0.07);
    _traceFluidBlob(cx, cy, rCore, baseR * (0.06 + _sHat * 0.08), 4, t * 1.6);
    const gCore = ctx.createRadialGradient(cx - rCore * 0.2, cy - rCore * 0.2, 0, cx, cy, rCore * 1.15);
    gCore.addColorStop(0, '#ffffffcc');
    gCore.addColorStop(0.45, cols.c1 + 'bb');
    gCore.addColorStop(1, cols.c2 + '22');
    ctx.globalAlpha = 0.65 + _sKick * 0.30;
    ctx.fillStyle = gCore;
    ctx.fill();
  }

  function _drawOrbitalCosmos(t, cols, lowEnd) {
    const cx = W * 0.5, cy = H * 0.48;
    const baseR = Math.min(W, H) * 0.23;

    // Sub-Bass central ambient core glow
    const gBg = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * (1.4 + _sSub * 0.4));
    gBg.addColorStop(0, cols.c1 + '38');
    gBg.addColorStop(0.5, cols.c2 + '18');
    gBg.addColorStop(1, 'transparent');
    ctx.fillStyle = gBg;
    ctx.globalAlpha = 0.7 + _sSub * 0.3;
    ctx.fillRect(0, 0, W, H);

    // 3 Separate beat-reactive orbital rings
    const rings = [
      { r: baseR * (0.55 + _sKick * 0.16), tilt: 0.32, rot: t * 0.4, lw: 4 + _sKick * 4, col: cols.c1, e: _sKick },
      { r: baseR * (0.92 + _sSnare * 0.14), tilt: -0.45, rot: -t * 0.55, lw: 3.5 + _sSnare * 3.5, col: cols.c2, e: _sSnare },
      { r: baseR * (1.28 + _sHat * 0.10), tilt: 0.18, rot: t * 0.28, lw: 2.5 + _sHat * 2.5, col: cols.c3, e: _sHat }
    ];

    rings.forEach((rg, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rg.tilt);
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.lw;
      ctx.globalAlpha = 0.34 + rg.e * 0.48;
      if (!lowEnd) { ctx.shadowColor = rg.col; ctx.shadowBlur = 18; }
      ctx.beginPath();
      ctx.ellipse(0, 0, rg.r, rg.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Orbiting satellites with glowing comet trails on each ring
      const satCount = idx === 2 ? 4 : 3;
      for (let j = 0; j < satCount; j++) {
        const a = rg.rot * (1.1 + idx * 0.35) + (j * Math.PI * 2 / satCount);
        const sx = Math.cos(a) * rg.r;
        const sy = Math.sin(a) * rg.r * 0.42;
        const tailA = a - (0.28 + rg.e * 0.35);
        const tx = Math.cos(tailA) * rg.r;
        const ty = Math.sin(tailA) * rg.r * 0.42;

        const sg = ctx.createLinearGradient(tx, ty, sx, sy);
        sg.addColorStop(0, rg.col + '00');
        sg.addColorStop(1, '#ffffff');
        ctx.strokeStyle = sg;
        ctx.lineWidth = 4 + rg.e * 4;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.55 + rg.e * 0.4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5 + rg.e * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function _drawPrismSwarm(t, cols, lowEnd) {
    const count = lowEnd ? 24 : _nlElements.length;
    const palette = [cols.c1, cols.c2, cols.c3];

    for (let i = 0; i < count; i++) {
      const el = _nlElements[i];
      const bandE = el.layer === 0 ? _sKick : (el.layer === 1 ? _sSnare : _sHat);
      const speedBoost = 1 + bandE * (el.layer === 0 ? 1.4 : el.layer === 1 ? 2.6 : 3.4);

      el.x += el.vx * speedBoost + Math.sin(t * 0.7 + el.phase) * 0.0004;
      el.y += el.vy * speedBoost + Math.cos(t * 0.6 + el.phase) * 0.0004;
      el.rot += el.vrot * speedBoost;

      if (el.x < -0.1) el.x = 1.1; else if (el.x > 1.1) el.x = -0.1;
      if (el.y < -0.1) el.y = 1.1; else if (el.y > 1.1) el.y = -0.1;

      const px = el.x * W, py = el.y * H;
      const col = palette[el.colorIdx];
      const sz = el.size * (0.9 + bandE * 0.55 + _sSub * 0.15);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(el.rot);
      if (el.layer === 0) {
        // Large soft bokeh orb reacting to Kick & Sub-Bass
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, sz);
        g.addColorStop(0, col + '88');
        g.addColorStop(0.55, palette[(el.colorIdx + 1) % 3] + '33');
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.32 + bandE * 0.42;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, sz, 0, Math.PI * 2); ctx.fill();
      } else if (el.layer === 1) {
        // Luminous faceted crystal shard with inner radial glow
        const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, sz * 1.25);
        sg.addColorStop(0, '#ffffff66');
        sg.addColorStop(0.45, col + '44');
        sg.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.35 + bandE * 0.45;
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, sz * 1.25, 0, Math.PI * 2); ctx.fill();

        ctx.globalAlpha = 0.42 + bandE * 0.48;
        ctx.fillStyle = col + '35';
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.55, -sz * 0.15);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.55, -sz * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff88';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else {
        // Fast tiny firefly sparks reacting to Hi-Hat
        ctx.globalAlpha = 0.45 + bandE * 0.55;
        ctx.fillStyle = '#ffffff';
        if (!lowEnd) { ctx.shadowColor = col; ctx.shadowBlur = 12; }
        ctx.beginPath(); ctx.arc(0, 0, sz * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }
  }

  function _drawCyberHorizon(t, cols, lowEnd) {
    const horizonY = H * 0.54;
    const cx = W * 0.5;

    // Sky stars (Hi-Hat)
    const starN = lowEnd ? 35 : 70;
    for (let i = 0; i < starN; i++) {
      const s = _nlStars[i];
      const sy = s.y * horizonY * 0.92;
      ctx.globalAlpha = 0.2 + _sHat * 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + s.phase));
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : cols.c3;
      ctx.beginPath(); ctx.arc(s.x * W, sy, s.r * 0.9, 0, Math.PI * 2); ctx.fill();
    }

    // Horizon glowing gradient sun (Kick + Sub-Bass)
    const sunR = Math.min(W, H) * (0.17 + _sKick * 0.035 + _sSub * 0.02);
    const sunG = ctx.createLinearGradient(cx, horizonY - sunR * 1.4, cx, horizonY);
    sunG.addColorStop(0, cols.c3);
    sunG.addColorStop(0.5, cols.c1);
    sunG.addColorStop(1, cols.c2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, horizonY);
    ctx.clip();
    ctx.globalAlpha = 0.55 + _sKick * 0.35;
    if (!lowEnd) { ctx.shadowColor = cols.c1; ctx.shadowBlur = 35; }
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(cx, horizonY - sunR * 0.15, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Horizon glow line
    const hg = ctx.createLinearGradient(0, horizonY, W, horizonY);
    hg.addColorStop(0, cols.c1 + '00');
    hg.addColorStop(0.5, cols.c2);
    hg.addColorStop(1, cols.c3 + '00');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 2.5 + _sKick * 3;
    ctx.globalAlpha = 0.65 + _sKick * 0.35;
    ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();

    // Perspective floor grid (Snare drives scroll speed & glow)
    _nlGridScroll = (_nlGridScroll + 0.012 + _sSnare * 0.028) % 1;
    ctx.strokeStyle = cols.c1;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.22 + _sSnare * 0.34;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * (W * 0.035), horizonY);
      ctx.lineTo(cx + i * (W * 0.24), H);
      ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const p = (i + _nlGridScroll) / 10;
      const y = horizonY + (p * p) * (H - horizonY);
      ctx.globalAlpha = (0.15 + _sSnare * 0.35) * p;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Flying light streaks along lanes (Kick + Hat)
    const palette = [cols.c1, cols.c2, cols.c3];
    for (let i = 0; i < _nlStreaks.length; i++) {
      const st = _nlStreaks[i];
      st.z += st.speed * (1 + _sKick * 2.2);
      if (st.z > 1) st.z = 0.04;
      const z1 = st.z, z2 = Math.min(1, st.z + 0.12 + _sHat * 0.08);
      const x1 = cx + st.lane * W * 0.22 * (z1 * z1);
      const y1 = horizonY + (z1 * z1) * (H - horizonY);
      const x2 = cx + st.lane * W * 0.22 * (z2 * z2);
      const y2 = horizonY + (z2 * z2) * (H - horizonY);
      ctx.strokeStyle = palette[st.colorIdx];
      ctx.lineWidth = 2 + z2 * 3;
      ctx.globalAlpha = (0.35 + _sKick * 0.5) * z1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
  }

  function _drawNebulaRipples(t, cols, lowEnd) {
    const cx = W * 0.5, cy = H * 0.5;
    const maxR = Math.min(W, H) * 0.48;

    // Bioluminescent expanding ripples (Kick + Snare)
    for (let i = _nlRipples.length - 1; i >= 0; i--) {
      const rp = _nlRipples[i];
      rp.r += rp.vr * (1 + _sSub * 0.5);
      rp.alpha *= 0.972;
      if (rp.alpha < 0.02 || rp.r > maxR * 1.35) { _nlRipples.splice(i, 1); continue; }
      ctx.strokeStyle = rp.col;
      ctx.lineWidth = rp.lw;
      ctx.globalAlpha = rp.alpha;
      ctx.beginPath();
      ctx.arc(cx, cy, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3 flowing sine-wave light ribbons (Sub-Bass + Snare)
    const palette = [cols.c1, cols.c2, cols.c3];
    for (let r = 0; r < 3; r++) {
      const amp = H * (0.045 + r * 0.015 + _sSub * 0.05 + _sSnare * 0.04);
      ctx.strokeStyle = palette[r];
      ctx.lineWidth = 3 + (r === 1 ? _sSnare * 3 : _sKick * 2.5);
      ctx.globalAlpha = 0.35 + _sSnare * 0.35;
      ctx.beginPath();
      const step = lowEnd ? 28 : 14;
      for (let x = 0; x <= W; x += step) {
        const y = cy + Math.sin(x * 0.005 + t * (1.2 + r * 0.4) + r * 2.1) * amp
                     + Math.cos(x * 0.009 - t * 0.8) * (amp * 0.4);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Drifting glowing spores (Hi-Hat)
    const sporeN = lowEnd ? 18 : 34;
    for (let i = 0; i < sporeN; i++) {
      const el = _nlElements[i];
      el.y -= 0.0008 * (1 + _sHat * 2.5);
      if (el.y < -0.05) el.y = 1.05;
      const sx = el.x * W + Math.sin(t + el.phase) * 18;
      const sy = el.y * H;
      ctx.fillStyle = palette[i % 3];
      ctx.globalAlpha = 0.25 + _sHat * 0.55;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + _sHat * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function _drawRainAtmosphere(t, cols, lowEnd) {
    // Deep rainy night sky backdrop
    const skyG = ctx.createLinearGradient(0, 0, 0, H);
    skyG.addColorStop(0, cols.sky[0]);
    skyG.addColorStop(0.65, cols.sky[1]);
    skyG.addColorStop(1, cols.sky[2]);
    ctx.fillStyle = skyG;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'screen';
    // Soft blurred city/window bokeh lights (Sub-Bass)
    const bokehN = lowEnd ? 8 : 16;
    for (let i = 0; i < bokehN; i++) {
      const el = _nlElements[i];
      const bx = el.x * W + Math.sin(t * 0.3 + el.phase) * 14;
      const by = el.y * H * 0.72;
      const br = 22 + (i % 4) * 14 + _sSub * 16;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, (i % 2 === 0 ? cols.c1 : cols.c2) + '30');
      bg.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.35 + _sSub * 0.35;
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }

    // Slanted glowing rain streaks (Hi-Hat + Kick)
    const dropN = lowEnd ? 50 : 95;
    ctx.lineCap = 'round';
    for (let i = 0; i < dropN; i++) {
      const el = _nlElements[i % _nlElements.length];
      const sp = (0.012 + (i % 5) * 0.004) * (1 + _sKick * 0.4);
      const px = ((el.x + t * 0.08 + i * 0.07) % 1.1) * W;
      const py = ((el.y + t * sp * 28 + i * 0.13) % 1.05) * H;
      const len = 18 + (i % 4) * 10 + _sHat * 14;
      ctx.strokeStyle = i % 3 === 0 ? '#e2e8f0' : (i % 3 === 1 ? cols.c1 : cols.c2);
      ctx.lineWidth = i % 3 === 0 ? 1.6 : 1.0;
      ctx.globalAlpha = 0.18 + _sHat * 0.36;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + len * 0.16, py + len); ctx.stroke();
    }

    // Beat-synced puddle ripples on lower third (Kick + Snare)
    const cx = W * 0.5, cy = H * 0.80;
    for (let i = _nlRipples.length - 1; i >= 0; i--) {
      const rp = _nlRipples[i];
      rp.r += rp.vr * (1 + _sSnare * 0.4);
      rp.alpha *= 0.968;
      if (rp.alpha < 0.02 || rp.r > Math.min(W, H) * 0.45) { _nlRipples.splice(i, 1); continue; }
      ctx.strokeStyle = rp.col;
      ctx.lineWidth = rp.lw * 0.75;
      ctx.globalAlpha = rp.alpha * 0.85;
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(i * 2.3) * W * 0.18, cy + Math.cos(i * 1.7) * H * 0.06, rp.r, rp.r * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function _drawDancingShapes(t) {
    if (_noLyricsStyle === 'off') return;
    const explicitNoLyrics = _noLyricsStyle && _noLyricsStyle !== 'auto';
    if (!_noLyricsActive && !explicitNoLyrics) return;
    // If user explicitly chose a 3D scene while No-Lyrics Visual is on Auto, keep 3D clean without overlapping 2D center clutter
    if (_noLyricsStyle === 'auto' && _scene3D !== 'off' && _scene3D !== 'auto') return;
    _ensureNoLyricsPools();

    const cols = _getActiveColors();
    const lowEnd = !!window.__LV_LOW_END;
    const mode = (_noLyricsStyle && _noLyricsStyle !== 'auto')
      ? _noLyricsStyle
      : NO_LYRICS_MODES[_noLyricsSeed % NO_LYRICS_MODES.length];

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (mode === 'starlight_trails')      _drawStarlightTrails(t, cols, lowEnd);
    else if (mode === 'orbital_cosmos')   _drawOrbitalCosmos(t, cols, lowEnd);
    else if (mode === 'prism_swarm')      _drawPrismSwarm(t, cols, lowEnd);
    else if (mode === 'cyber_horizon')    _drawCyberHorizon(t, cols, lowEnd);
    else if (mode === 'nebula_ripples')   _drawNebulaRipples(t, cols, lowEnd);
    else if (mode === 'rain_atmosphere')  _drawRainAtmosphere(t, cols, lowEnd);
    else                                  _drawFluidAurora(t, cols, lowEnd);
    ctx.restore();
  }

  const REACTOR_MODES = ['top_bottom', 'sides', 'frame', 'bottom_wave', 'corner_lasers'];

  function pulseReactor(v = 0.7) {
    _beatEnergy = Math.min(1.0, _beatEnergy + v);
  }

  function setReactorMode(mode) {
    _reactorMode = mode || 'top_bottom';
  }

  function _drawReactor(t) {
    _beatEnergy *= 0.90;
    BgEngine.setBeat(_beatEnergy);
    document.documentElement.style.setProperty('--beat-pulse', _beatEnergy.toFixed(3));
    if (_reactorMode === 'off') return;

    const cols = _getActiveColors();
    const accent = cols.c1;
    const accent2 = cols.c2;
    const boost = 0.25 + _beatEnergy * 0.85;

    ctx.save();
    if (_reactorMode === 'top_bottom') {
      const bars = 48;
      const bw = W / bars;
      for (let i = 0; i < bars; i++) {
        const wave = 0.3 + 0.7 * Math.abs(Math.sin(i * 0.35 + t * 3.8) * Math.cos(i * 0.18 - t * 2.4));
        const h = (10 + wave * 54) * boost;
        const gTop = ctx.createLinearGradient(0, 0, 0, h);
        gTop.addColorStop(0, accent + 'bb');
        gTop.addColorStop(1, accent2 + '00');
        ctx.fillStyle = gTop;
        ctx.fillRect(i * bw + 2, 0, Math.max(2, bw - 5), h);

        const gBot = ctx.createLinearGradient(0, H, 0, H - h);
        gBot.addColorStop(0, accent2 + 'bb');
        gBot.addColorStop(1, accent + '00');
        ctx.fillStyle = gBot;
        ctx.fillRect(i * bw + 2, H - h, Math.max(2, bw - 5), h);
      }
    } else if (_reactorMode === 'sides') {
      const bars = 32;
      const bh = H / bars;
      for (let i = 0; i < bars; i++) {
        const wave = 0.3 + 0.7 * Math.abs(Math.sin(i * 0.4 + t * 3.5) * Math.cos(i * 0.21 + t * 2.1));
        const w = (12 + wave * 68) * boost;
        const gL = ctx.createLinearGradient(0, 0, w, 0);
        gL.addColorStop(0, accent + 'bb');
        gL.addColorStop(1, accent + '00');
        ctx.fillStyle = gL;
        ctx.fillRect(0, i * bh + 2, w, Math.max(2, bh - 5));

        const gR = ctx.createLinearGradient(W, 0, W - w, 0);
        gR.addColorStop(0, accent2 + 'bb');
        gR.addColorStop(1, accent2 + '00');
        ctx.fillStyle = gR;
        ctx.fillRect(W - w, i * bh + 2, w, Math.max(2, bh - 5));
      }
    } else if (_reactorMode === 'frame') {
      const thick = 28 + _beatEnergy * 48;
      ctx.globalAlpha = 0.22 + _beatEnergy * 0.45;
      // Top, bottom, left, right edge glow gradients
      let g = ctx.createLinearGradient(0, 0, 0, thick);
      g.addColorStop(0, accent); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, thick);

      g = ctx.createLinearGradient(0, H, 0, H - thick);
      g.addColorStop(0, accent2); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, H - thick, W, thick);

      g = ctx.createLinearGradient(0, 0, thick, 0);
      g.addColorStop(0, accent); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, thick, H);

      g = ctx.createLinearGradient(W, 0, W - thick, 0);
      g.addColorStop(0, accent2); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(W - thick, 0, thick, H);
    } else if (_reactorMode === 'radial_halo') {
      const cx = W * 0.5, cy = H * 0.5;
      const baseR = Math.min(W, H) * (0.24 + _beatEnergy * 0.04);
      const count = 64;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i / count) + t * 0.25;
        const len = (8 + 38 * Math.abs(Math.sin(i * 0.5 + t * 4.2))) * boost;
        ctx.strokeStyle = i % 2 === 0 ? accent : accent2;
        ctx.globalAlpha = 0.25 + _beatEnergy * 0.45;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * baseR, cy + Math.sin(ang) * baseR);
        ctx.lineTo(cx + Math.cos(ang) * (baseR + len), cy + Math.sin(ang) * (baseR + len));
        ctx.stroke();
      }
    } else if (_reactorMode === 'bottom_wave') {
      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 10) {
          const amp = (14 + _beatEnergy * 46) * (layer === 0 ? 1 : 0.65);
          const y = H - 14 - Math.abs(Math.sin(x * 0.012 + t * (3.2 + layer)) * Math.cos(x * 0.005 - t * 1.8)) * amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fillStyle = (layer === 0 ? accent : accent2) + (layer === 0 ? '44' : '33');
        ctx.fill();
      }
    } else if (_reactorMode === 'corner_lasers') {
      ctx.globalCompositeOperation = 'screen';
      const corners = [[0, 0], [W, 0], [0, H], [W, H]];
      corners.forEach(([cx, cy], idx) => {
        const ang = Math.atan2(H * 0.5 - cy, W * 0.5 - cx) + Math.sin(t * 1.6 + idx * 1.5) * 0.45;
        const len = Math.max(W, H) * (0.45 + _beatEnergy * 0.35);
        const ex = cx + Math.cos(ang) * len, ey = cy + Math.sin(ang) * len;
        const lg = ctx.createLinearGradient(cx, cy, ex, ey);
        lg.addColorStop(0, (idx % 2 === 0 ? accent : accent2) + '55');
        lg.addColorStop(1, 'transparent');
        ctx.fillStyle = lg;
        ctx.globalAlpha = 0.35 + _beatEnergy * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex - 40, ey + 40);
        ctx.lineTo(ex + 40, ey - 40);
        ctx.closePath();
        ctx.fill();
      });
    }
    ctx.restore();
  }

  function _buildAmbient() {
    ambient.length = 0;
    const count = _fxMode === 'raindrop' ? 80 : _fxMode === 'bokeh' ? 30 : 110;
    for (let i = 0; i < count; i++) {
      ambient.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: _fxMode === 'bokeh' ? (8 + Math.random() * 24) : (0.6 + Math.random() * 1.8),
        vx: _fxMode === 'raindrop' ? 1.2 : (Math.random() - 0.5) * 0.35,
        vy: _fxMode === 'raindrop' ? (7 + Math.random() * 6) : _fxMode === 'bokeh' ? -(0.25 + Math.random() * 0.5) : -(0.1 + Math.random() * 0.25),
        alpha: _fxMode === 'bokeh' ? (0.04 + Math.random() * 0.1) : (0.15 + Math.random() * 0.45),
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.9
      });
    }
  }

  function _drawAmbient(t) {
    const accent = document.documentElement.style.getPropertyValue('--accent').trim() || '#ffffff';
    for (const s of ambient) {
      s.x += s.vx; s.y += s.vy;
      if (s.y < -30) { s.y = H + 20; s.x = Math.random() * W; }
      if (s.y > H + 30) { s.y = -20; s.x = Math.random() * W; }
      if (s.x < -30) s.x = W + 20;
      if (s.x > W + 30) s.x = -20;

      if (_fxMode === 'raindrop') {
        ctx.strokeStyle = `rgba(150, 185, 255, ${s.alpha * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.vx * 2, s.y + 14); ctx.stroke();
      } else if (_fxMode === 'bokeh') {
        ctx.save();
        ctx.globalAlpha = s.alpha * (0.7 + 0.3 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.globalAlpha = s.alpha * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function _drawConstellation() {
    if (_constellationPts.length < 2) return;
    const glow = document.documentElement.style.getPropertyValue('--lyric-glow').trim() || '#ffffff';
    ctx.save();
    ctx.lineWidth = 1.2;
    for (let i = 0; i < _constellationPts.length - 1; i++) {
      const a = _constellationPts[i];
      const b = _constellationPts[i + 1];
      const alpha = Math.min(a.alpha, b.alpha) * (a.active || b.active ? 0.65 : 0.28);
      if (alpha < 0.02) continue;
      ctx.strokeStyle = glow;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function _drawSpotlight() {
    if (!_spotlightTarget) return;
    const glow = document.documentElement.style.getPropertyValue('--lyric-glow').trim() || '#ffffff';
    const { x, y } = _spotlightTarget;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    // Diagonal volumetric beam from top-center to active word
    const g = ctx.createLinearGradient(W * 0.5, -40, x, y + 80);
    g.addColorStop(0, glow + '28');
    g.addColorStop(0.6, glow + '16');
    g.addColorStop(1, glow + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(W * 0.45, -20);
    ctx.lineTo(W * 0.55, -20);
    ctx.lineTo(x + 220, y + 120);
    ctx.lineTo(x - 220, y + 120);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  class Particle {
    constructor(x, y, vx, vy, color, r, gravity = 0.06, drag = 0.97, shape = 'dot', maxLife = 45) {
      this.x = x; this.y = y; this.vx = vx; this.vy = vy;
      this.color = color; this.r = r;
      this.gravity = gravity; this.drag = drag;
      this.shape = shape;
      this.rot = Math.random() * Math.PI * 2;
      this.drot = (Math.random() - 0.5) * 0.06;
      this.maxLife = maxLife; this.life = 0;
    }
    update() {
      this.life++;
      this.x += this.vx; this.y += this.vy;
      this.vy += this.gravity;
      this.vx *= this.drag;
      this.rot += this.drot;
    }
    draw() {
      const a = 1 - this.life / this.maxLife;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 10;
      if (this.shape === 'petal') {
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, this.r, this.r * 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    get dead() { return this.life >= this.maxLife; }
  }

  class Shockwave {
    constructor(x, y, color, maxRFrac = 0.25, speed = 55, doubleRing = true) {
      this.x = x; this.y = y; this.color = color;
      this.r = 0; this.maxR = Math.max(W, H) * maxRFrac;
      this.life = 0; this.maxLife = speed;
      this.doubleRing = doubleRing;
    }
    update() { this.life++; this.r = this.maxR * (this.life / this.maxLife); }
    draw() {
      const a = (1 - this.life / this.maxLife) * .42;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.stroke();
      if (this.doubleRing && this.r > 20) {
        ctx.globalAlpha = a * .45;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.r * .6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    get dead() { return this.life >= this.maxLife; }
  }

  class EmojiParticle {
    constructor(x, y, emoji, glowCol) {
      const side = Math.random() > 0.5 ? 1 : -1;
      this.x = x + side * (55 + Math.random() * 85);
      this.y = y + (Math.random() - 0.5) * 36;
      this.vx = side * (0.35 + Math.random() * 0.55);
      this.vy = -(0.85 + Math.random() * 0.85);
      this.emoji = emoji;
      this.glowCol = glowCol;
      const tier = Math.random();
      this.baseSize = tier < 0.35 ? (30 + Math.random() * 10) : (tier < 0.75 ? (42 + Math.random() * 14) : (56 + Math.random() * 16));
      this.phase = Math.random() * Math.PI * 2;
      this.rot = (Math.random() - 0.5) * 0.25;
      this.drot = (Math.random() - 0.5) * 0.012;
      this.life = 0;
      this.maxLife = 72;
    }
    update() {
      this.life++;
      this.x += this.vx + Math.sin(this.life * 0.12 + this.phase) * 0.45;
      this.y += this.vy;
      this.vy *= 0.99;
      this.rot += this.drot;
    }
    draw() {
      const p = this.life / this.maxLife;
      const pop = p < 0.16 ? (0.35 + (p / 0.16) * 0.78) : (1.13 - Math.max(0, p - 0.16) * 0.15);
      const alpha = p < 0.15 ? (p / 0.15) : Math.max(0, 1 - (p - 0.15) / 0.85);
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.scale(pop, pop);
      ctx.globalAlpha = alpha * 0.78;
      ctx.font = `${Math.round(this.baseSize)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (!window.__LV_LOW_END) { ctx.shadowColor = this.glowCol; ctx.shadowBlur = 14; }
      ctx.fillText(this.emoji, 0, 0);
      ctx.restore();
    }
    get dead() { return this.life >= this.maxLife; }
  }

  const _emojiParticles = [];
  let _emojiFxEnabled = true;
  let _lastEmojiAt = 0;
  let _emojiWordCounter = 0;
  const LYRIC_EMOJI_RULES = [
    { re: /\b(love|heart|hearts|adore|kiss|darling|babe|baby|crush|forever|soul|hug)\b/i, list: ['💖', '💘', '💕', '✨'] },
    { re: /\b(fire|burn|burning|flame|flames|lit|hot|smoke|heat|spark|wild|crazy)\b/i, list: ['🔥', '⚡', '💥'] },
    { re: /\b(rain|raining|storm|tears|tear|cry|crying|weep|sad|broken|pain|hurt|lonely|alone)\b/i, list: ['🌧️', '💧', '💔', '🫧'] },
    { re: /\b(star|stars|moon|night|midnight|sky|space|galaxy|universe|cosmos|dream|dreams)\b/i, list: ['✨', '🌙', '⭐', '🪐'] },
    { re: /\b(sun|sunshine|shine|bright|gold|golden|light|glow|morning)\b/i, list: ['☀️', '🌟', '✨'] },
    { re: /\b(ocean|sea|wave|waves|water|swim|dive|blue|tide)\b/i, list: ['🌊', '🫧', '🐚'] },
    { re: /\b(dance|dancing|party|club|beat|music|song|sing|vibe|groove|rhythm|dj)\b/i, list: ['🪩', '🎵', '🎶', '🎧'] },
    { re: /\b(money|cash|rich|diamond|diamonds|crown|king|queen|boss|win|champ)\b/i, list: ['👑', '💎', '💸', '🏆'] },
    { re: /\b(car|drive|driving|fast|speed|road|highway|fly|flying|wings|soar|angel|heaven)\b/i, list: ['🏎️', '💨', '🪽', '🕊️'] },
    { re: /\b(rose|roses|flower|flowers|bloom|petal|garden|spring)\b/i, list: ['🌹', '🌸', '✨'] },
    { re: /\b(ice|cold|freeze|frozen|snow|chill|winter)\b/i, list: ['❄️', '🧊', '✨'] },
    { re: /\b(time|clock|hour|hours|wait|yesterday|tomorrow)\b/i, list: ['⏳', '🕰️'] },
    { re: /\b(eyes|eye|look|smile|laugh|happy|joy)\b/i, list: ['👀', '😊', '✨'] },
    { re: /\b(ghost|shadow|dark|monster|demon|devil)\b/i, list: ['👻', '🦇', '🖤'] }
  ];
  const AMBIENT_EMOJIS = ['✨', '🎵', '🦋', '💫', '🎧', '🌙', '🪩'];

  function setEmojiFx(v) { _emojiFxEnabled = !!v; }

  function _pickEmojiForWord(wordText) {
    if (!wordText) return null;
    const clean = String(wordText).replace(/[^a-zA-Z']/g, '');
    if (clean.length < 3) return null;
    for (let i = 0; i < LYRIC_EMOJI_RULES.length; i++) {
      if (LYRIC_EMOJI_RULES[i].re.test(clean)) {
        const l = LYRIC_EMOJI_RULES[i].list;
        return l[Math.floor(Math.random() * l.length)];
      }
    }
    _emojiWordCounter++;
    if (_emojiWordCounter % 7 === 0) {
      return AMBIENT_EMOJIS[Math.floor(Math.random() * AMBIENT_EMOJIS.length)];
    }
    return null;
  }

  function triggerWordFX(x, y, color, wordText = '') {
    const c = color || document.documentElement.style.getPropertyValue('--lyric-glow').trim() || '#ffffff';

    if (_emojiFxEnabled && _emojiParticles.length < 10) {
      const now = performance.now();
      if (now - _lastEmojiAt > 360) {
        const em = _pickEmojiForWord(wordText);
        if (em) {
          _lastEmojiAt = now;
          _emojiParticles.push(new EmojiParticle(x, y, em, c));
        }
      }
    }

    if (_fxMode === 'explosion') {
      for (let i = 0; i < 22; i++) {
        const ang = (Math.PI * 2 * i / 22) + Math.random() * 0.4;
        const spd = 2.5 + Math.random() * 5.2;
        particles.push(new Particle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, c, 2.2, 0.08, 0.96, 'dot', 38));
      }
      shockwaves.push(new Shockwave(x, y, c, 0.24, 40, true));
    }
    else if (_fxMode === 'spark') {
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.8 + Math.random() * 4;
        particles.push(new Particle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd - 1.2, c, 1.8, 0.04, 0.97, 'dot', 36));
      }
      shockwaves.push(new Shockwave(x, y, c, 0.16, 48, false));
    }
    else if (_fxMode === 'nebula') {
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.6 + Math.random() * 1.6;
        particles.push(new Particle(x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 40, Math.cos(ang) * spd, Math.sin(ang) * spd, c, 2.4, -0.01, 0.985, 'dot', 70));
      }
    }
    else if (_fxMode === 'bokeh') {
      for (let i = 0; i < 5; i++) {
        const px = x + (Math.random() - 0.5) * 160;
        const py = y + (Math.random() - 0.5) * 60;
        particles.push(new Particle(px, py, (Math.random() - 0.5) * 0.8, -(0.5 + Math.random() * 1.1), c, 3 + Math.random() * 5, -0.005, 0.99, 'dot', 75));
      }
    }
    else if (_fxMode === 'raindrop') {
      shockwaves.push(new Shockwave(x, y, c, 0.13, 88, false));
    }
    else if (_fxMode === 'petal') {
      for (let i = 0; i < 6; i++) {
        const px = x + (Math.random() - 0.5) * 140;
        const py = y + (Math.random() - 0.5) * 50;
        particles.push(new Particle(px, py, (Math.random() - 0.5) * 1.1, 0.3 + Math.random() * 0.8, c, 3.2, 0.008, 0.99, 'petal', 90));
      }
    }
    else {
      for (let i = 0; i < 8; i++) {
        const px = x + (Math.random() - 0.5) * 180;
        const py = y + (Math.random() - 0.5) * 70;
        particles.push(new Particle(px, py, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, c, 1.8, 0, 0.985, 'dot', 65));
      }
    }
  }

  function setMode(mode) {
    if (_fxMode !== mode) {
      _fxMode = mode || 'stardust';
      if (W && H) _buildAmbient();
    }
  }

  function setConstellationPts(pts) { _constellationPts = pts; }
  function setSpotlight(pt) { _spotlightTarget = pt; }

  const _glassDrops = [];
  function _drawGlassDroplets(t) {
    const active3D = (_scene3D === 'rain_storm_3d') || (_scene3D === 'auto' && _pickAuto3DMode() === 'rain_storm_3d');
    const activeNL = _noLyricsActive && (_noLyricsStyle === 'rain_atmosphere' || (_noLyricsStyle === 'auto' && NO_LYRICS_MODES[_noLyricsSeed % NO_LYRICS_MODES.length] === 'rain_atmosphere'));
    const activeBG = BgEngine.getAnim && BgEngine.getAnim() === 'rain';
    if (!active3D && !activeNL && !activeBG) return;

    if (!_glassDrops.length) {
      for (let i = 0; i < 28; i++) {
        _glassDrops.push({
          x: Math.random(), y: Math.random(),
          r: 2.5 + Math.random() * 5.2,
          slide: i % 3 === 0,
          vy: 0.00035 + Math.random() * 0.00065,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    const count = window.__LV_LOW_END ? 14 : _glassDrops.length;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const g = _glassDrops[i];
      if (g.slide) {
        g.y += g.vy * (1 + _sKick * 0.8);
        g.x += Math.sin(t * 1.4 + g.phase) * 0.00018;
        if (g.y > 1.04) { g.y = -0.04; g.x = Math.random(); }
      }
      const px = g.x * W, py = g.y * H;
      // Wet trail behind sliding droplets
      if (g.slide) {
        const tg = ctx.createLinearGradient(px, py - g.r * 5, px, py);
        tg.addColorStop(0, 'transparent');
        tg.addColorStop(1, 'rgba(200,225,255,0.16)');
        ctx.strokeStyle = tg;
        ctx.lineWidth = g.r * 0.55;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py - g.r * 5); ctx.lineTo(px, py); ctx.stroke();
      }
      // Translucent refractive droplet body + subtle dark edge
      ctx.fillStyle = 'rgba(200, 225, 255, 0.14)';
      ctx.strokeStyle = 'rgba(10, 18, 35, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(px, py, g.r * 0.88, g.r * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crisp specular highlight dot on upper-left
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(px - g.r * 0.28, py - g.r * 0.32, Math.max(0.9, g.r * 0.24), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  let _activeChoreo = 'constellation';
  function setChoreo(c) { _activeChoreo = c || 'constellation'; }

  const GLOBE_EMOJIS = ['✨', '🎵', '💫', '⭐', '🌙', '💖', '🪩'];
  function _drawSphereGlobeAura(t) {
    if (_noLyricsActive || _activeChoreo !== 'sphere_globe_3d') return;
    const cols = _getActiveColors();
    const cx = W * 0.5, cy = H * 0.49;
    const R = Math.min(W, H) * (0.40 + _sKick * 0.018);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.15);
    g.addColorStop(0, cols.c1 + '22');
    g.addColorStop(0.65, cols.c2 + '14');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.15, 0, Math.PI * 2); ctx.fill();

    // Latitude & rotating meridian rings
    ctx.strokeStyle = cols.c1;
    ctx.lineWidth = 1.1;
    for (let i = -2; i <= 2; i++) {
      const lat = i * 0.38;
      const rLat = R * Math.cos(lat);
      const yLat = cy + R * Math.sin(lat);
      ctx.globalAlpha = 0.12 + _sSnare * 0.08;
      ctx.beginPath();
      ctx.ellipse(cx, yLat, rLat * 1.18, rLat * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const lon = t * 0.25 + (i * Math.PI / 4);
      const rx = Math.max(4, Math.abs(Math.cos(lon)) * R * 1.18);
      ctx.globalAlpha = 0.10 + _sHat * 0.08;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, R, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 36 Fibonacci 3D sphere nodes (glowing stars + emojis) rotating on the globe surface
    const nPts = window.__LV_LOW_END ? 20 : 36;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nPts; i++) {
      const yNorm = 1 - (i / (nPts - 1)) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = golden * i + t * 0.28;
      const x3 = Math.cos(theta) * rSlice * R * 1.16;
      const y3 = yNorm * R;
      const z3 = Math.sin(theta) * rSlice * R;
      const front = (z3 + R) / (2 * R);
      const px = cx + x3, py = cy + y3;
      if (i % 2 === 0 && _emojiFxEnabled) {
        const em = GLOBE_EMOJIS[i % GLOBE_EMOJIS.length];
        const sizeVar = 0.72 + ((i * 7) % 5) * 0.16; // varied emoji sizes (0.72x .. 1.36x)
        const emPx = Math.round((20 + front * 28) * sizeVar * (1 + _sKick * 0.12));
        ctx.globalAlpha = 0.14 + front * 0.46;
        ctx.font = `${emPx}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(em, px, py);
      } else {
        ctx.fillStyle = i % 2 === 0 ? cols.c1 : cols.c3;
        ctx.globalAlpha = 0.18 + front * (0.45 + _sHat * 0.3);
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + front * 2.5 + _sKick * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function _drawSaturnCarousel(t) {
    if (_noLyricsActive || _activeChoreo !== 'carousel_ring_3d') return;
    const cols = _getActiveColors();
    const cx = W * 0.5, cy = H * 0.50;
    const satR = Math.min(W, H) * (0.145 + _sSub * 0.012);

    ctx.save();
    // 1. Back half of Saturn's beat-reactive concentric rings (PI..2PI)
    const rings = [
      { rx: satR * (1.75 + _sSnare * 0.14), ry: satR * 0.42, lw: 4 + _sSnare * 5, col: cols.c2, a: 0.38 + _sSnare * 0.35 },
      { rx: satR * (2.25 + _sKick * 0.18),  ry: satR * 0.54, lw: 6 + _sKick * 6,  col: cols.c1, a: 0.44 + _sKick * 0.40 },
      { rx: satR * (2.75 + _sHat * 0.12),   ry: satR * 0.66, lw: 2.5 + _sHat * 3, col: cols.c3, a: 0.30 + _sHat * 0.38 }
    ];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    rings.forEach(rg => {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.lw;
      ctx.globalAlpha = rg.a * 0.7;
      ctx.beginPath();
      ctx.ellipse(0, 0, rg.rx, rg.ry, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // 2. Shaded 3D Saturn Planet body in the center
    const pHalo = ctx.createRadialGradient(cx, cy, satR * 0.6, cx, cy, satR * (1.6 + _sKick * 0.25));
    pHalo.addColorStop(0, cols.c1 + '55');
    pHalo.addColorStop(1, 'transparent');
    ctx.fillStyle = pHalo;
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.arc(cx, cy, satR * 1.85, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, satR, 0, Math.PI * 2); ctx.clip();
    const pGrad = ctx.createLinearGradient(cx - satR, cy - satR, cx + satR, cy + satR);
    pGrad.addColorStop(0, '#fef3c7');
    pGrad.addColorStop(0.38, cols.c1);
    pGrad.addColorStop(0.75, cols.c2);
    pGrad.addColorStop(1, '#090d1a');
    ctx.fillStyle = pGrad;
    ctx.globalAlpha = 0.94;
    ctx.fillRect(cx - satR, cy - satR, satR * 2, satR * 2);
    // Subtle atmospheric bands across Saturn
    for (let b = -3; b <= 3; b++) {
      ctx.fillStyle = b % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(10,14,28,0.16)';
      ctx.fillRect(cx - satR, cy + b * (satR * 0.22), satR * 2, satR * 0.11);
    }
    ctx.restore();

    // 3. Front half of Saturn's beat-reactive rings (0..PI)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.globalCompositeOperation = 'screen';
    rings.forEach(rg => {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.lw;
      ctx.globalAlpha = rg.a;
      if (!window.__LV_LOW_END) { ctx.shadowColor = rg.col; ctx.shadowBlur = 16; }
      ctx.beginPath();
      ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI);
      ctx.stroke();
    });
    ctx.restore();
    ctx.restore();
  }

  function draw() {
    _t += 0.06 + 0.94 * _playActivity;
    ctx.clearRect(0, 0, W, H);
    _updateBeatBands();
    _drawAmbient(_t * 0.016);
    _draw3DScene(_t * 0.016);
    _drawSphereGlobeAura(_t * 0.016);
    _drawSaturnCarousel(_t * 0.016);
    _drawReactor(_t * 0.016);
    _drawDancingShapes(_t * 0.016);
    _drawGlassDroplets(_t * 0.016);
    _drawSpotlight();
    _drawConstellation();

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      shockwaves[i].update(); shockwaves[i].draw();
      if (shockwaves[i].dead) shockwaves.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update(); particles[i].draw();
      if (particles[i].dead) particles.splice(i, 1);
    }
    for (let i = _emojiParticles.length - 1; i >= 0; i--) {
      _emojiParticles[i].update(); _emojiParticles[i].draw();
      if (_emojiParticles[i].dead) _emojiParticles.splice(i, 1);
    }
  }

  function init(c) {
    canvas = c; ctx = canvas.getContext('2d');
    W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    _buildAmbient();
    window.addEventListener('resize', () => {
      W = canvas.width = innerWidth; H = canvas.height = innerHeight;
      _buildAmbient();
    });
  }

  return { init, draw, triggerWordFX, setEmojiFx, setChoreo, setMode, setConstellationPts, setSpotlight, pulseReactor, setReactorMode, setNoLyricsMode, setNoLyricsStyle, set3DScene, setVibeName, setColorGradient, setPlayingState, COLOR_GRADIENTS, getBeatEnergy: () => _beatEnergy, REACTOR_MODES, startPcAudio, stopPcAudio, isPcAudioActive: () => _pcAudioActive, recordPcAudioWav };
})();

/* ─────────────────────────────────────────────────────
   CORONA CANVAS — active word glow overlay
───────────────────────────────────────────────────── */
const CoronaEngine = (() => {
  let canvas, ctx, W, H;
  let _intensity = 0, _t = 0, _cx = 0.5, _cy = 0.5;

  function init(c) {
    canvas = c; ctx = canvas.getContext('2d');
    W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    window.addEventListener('resize', () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; });
  }

  function pulse(v, x = null, y = null) {
    _intensity = Math.min(1, _intensity + v);
    if (x !== null && W) _cx = x / W;
    if (y !== null && H) _cy = y / H;
  }

  function draw() {
    _t += 0.06 + 0.94 * _playActivity;
    _intensity *= 0.93;
    ctx.clearRect(0, 0, W, H);
    if (_intensity < 0.01) return;

    const glow = document.documentElement.style.getPropertyValue('--lyric-glow').trim() || '#ffffff';
    const accent = document.documentElement.style.getPropertyValue('--lyric-accent').trim() || '#38bdf8';
    const p = .5 + .5 * Math.sin(_t * .08);
    const alpha = _intensity * (.28 + p * .12);
    const r = Math.min(W, H) * .28 * (1 + p * .08);
    const cx = _cx * W, cy = _cy * H;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. Wide ambient aura
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, glow + '50');
    g.addColorStop(0.4, accent + '26');
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 2. Anamorphic horizontal lens flare streak
    const flareW = W * (0.28 + _intensity * 0.24);
    const flareH = Math.max(2, 6 * _intensity);
    const fg = ctx.createLinearGradient(cx - flareW, cy, cx + flareW, cy);
    fg.addColorStop(0, 'transparent');
    fg.addColorStop(0.35, accent + '44');
    fg.addColorStop(0.5, glow + 'aa');
    fg.addColorStop(0.65, accent + '44');
    fg.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha * 0.75;
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, flareW, flareH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return { init, draw, pulse };
})();

/* ─────────────────────────────────────────────────────
   WORD UNIVERSE — 8 Seeded Genre Choreographies
───────────────────────────────────────────────────── */
class WordUniverse {
  constructor(container) {
    this.container = container;
    this.words = [];
    this.activeIdx = -1;
    this._prevActive = -1;
    this._smoothAi = 0;
    this.W = innerWidth;
    this.H = innerHeight;
    this.showAll = true;
    this.baseSize = 100;
    this.motion = VIBES.dreamy.motion;
    this.choreo = 'constellation';
    this.seed = 12345;
    this._t = 0;
    this._beatScale = 1;
    this._beatTarget = 1;
    this._sectionEnergy = 'medium';
    this._lastShiftAt = 0;
    this.autoEvolve = true;
    this.onSectionChange = null;
    window.addEventListener('resize', () => {
      this.W = innerWidth;
      this.H = innerHeight;
      this._layoutBookRows();
    });
  }

  setConfig({ motion, choreo, seed, autoEvolve = true }) {
    this.motion = motion || VIBES.dreamy.motion;
    this.choreo = choreo || 'constellation';
    this.seed = seed || 12345;
    this.autoEvolve = autoEvolve;
  }

  _getEffSize() {
    const screenScale = Math.max(0.55, Math.min(2.15, Math.min(this.W * 0.78, this.H) / 760));
    return this.baseSize * screenScale;
  }

  _layoutBookRows() {
    if (!this.words.length) return;
    const W = this.W, H = this.H;
    const effSize = this._getEffSize();
    const emSize = Math.max(18, Math.min(effSize * 0.48, W * 0.075, H * 0.115));
    const maxLineEm = Math.max(10, (W * 0.84) / emSize);

    const linesMap = new Map();
    for (const wo of this.words) {
      if (!linesMap.has(wo.lineIdx)) linesMap.set(wo.lineIdx, []);
      linesMap.get(wo.lineIdx).push(wo);
    }

    let globalRow = 0;
    for (const lineWords of linesMap.values()) {
      let rowWords = [];
      let rowEm = 0;

      const flushRow = () => {
        if (!rowWords.length) return;
        let cur = -rowEm * 0.5;
        for (const item of rowWords) {
          item.w.bookOffsetEm = cur + item.em * 0.5;
          item.w.visualRow = globalRow;
          cur += item.em;
        }
        globalRow++;
        rowWords = [];
        rowEm = 0;
      };

      for (const w of lineWords) {
        const wEm = Math.max(1.25, w.text.length * 0.56 + 0.65);
        if (rowWords.length > 0 && (rowEm + wEm > maxLineEm || rowWords.length >= 6)) {
          flushRow();
        }
        rowWords.push({ w, em: wEm });
        rowEm += wEm;
      }
      flushRow();
    }
  }

  load(flatWords) {
    this.container.innerHTML = '';
    this.words = [];
    this.activeIdx = -1;
    this._prevActive = -1;
    this._smoothAi = 0;
    FxEngine.setConstellationPts([]);
    FxEngine.setSpotlight(null);

    const rng = makeRng(this.seed);
    const W = this.W, H = this.H;
    for (let i = 0; i < flatWords.length; i++) {
      const fw = flatWords[i];
      const wo = new WordObj(fw.word, i, fw.time, W, H, rng, fw.lineIdx ?? 0, fw.wordInLine ?? 0, fw.lineLen ?? 1);
      this.container.appendChild(wo.el);
      this.words.push(wo);
    }

    this._layoutBookRows();
  }

  beat(intensity) {
    this._beatTarget = 1 + intensity * (this.motion.punch || 0.05);
    CoronaEngine.pulse(intensity * 0.4);
  }

  update(positionSec) {
    this._t++;
    this._beatScale += (this._beatTarget - this._beatScale) * 0.2;
    this._beatTarget += (1 - this._beatTarget) * 0.08;

    let ai = -1;
    for (let i = 0; i < this.words.length; i++) {
      if (this.words[i].time <= positionSec) ai = i;
      else break;
    }

    const activeWord = ai >= 0 ? this.words[ai] : null;
    const nextWord = (ai >= 0 && ai + 1 < this.words.length) ? this.words[ai + 1] : null;
    const wordDur = activeWord && nextWord
      ? Math.max(0.24, Math.min(2.6, nextWord.time - activeWord.time))
      : 0.65;
    const paceFactor = Math.max(0.55, Math.min(1.35, 0.58 / wordDur));
    BgEngine.setPace(paceFactor);

    if (ai !== this._prevActive && ai >= 0) {
      this._prevActive = ai;
      this._beatTarget = 1 + (this.motion.punch || 0.05);
      const fxX = activeWord ? activeWord.x : this.W / 2;
      const fxY = activeWord ? activeWord.y : this.H / 2;
      FxEngine.triggerWordFX(fxX, fxY, null, activeWord ? activeWord.text : '');
      FxEngine.pulseReactor(0.75);
      CoronaEngine.pulse(0.65, fxX, fxY);
    }

    this.activeIdx = ai;
    if (ai >= 0) {
      if (Math.abs(ai - this._smoothAi) > 12) this._smoothAi = ai;
      else this._smoothAi += (ai - this._smoothAi) * 0.085;
    }

    // Mid-song section energy detection (rolling 8-second window)
    if (this.autoEvolve && this.words.length > 6 && (Date.now() - this._lastShiftAt > 9000)) {
      let count8s = 0;
      for (let i = 0; i < this.words.length; i++) {
        const wt = this.words[i].time;
        if (wt >= positionSec - 4 && wt <= positionSec + 4) count8s++;
        else if (wt > positionSec + 4) break;
      }
      const localWpm = (count8s / 8) * 60;
      const energy = localWpm < 75 ? 'calm' : localWpm > 140 ? 'intense' : 'medium';
      if (energy !== this._sectionEnergy) {
        this._sectionEnergy = energy;
        this._lastShiftAt = Date.now();
        if (typeof this.onSectionChange === 'function') this.onSectionChange(energy);
      }
    }

    const W = this.W, H = this.H, t = this._t, bs = this._beatScale;
    const show = this.showAll;
    const choreo = this.choreo;
    const activeLineIdx = activeWord ? activeWord.lineIdx : -1;
    const activeVisualRow = activeWord ? (activeWord.visualRow ?? 0) : 0;
    const effSize = this._getEffSize();

    if (typeof ThreeEngine !== 'undefined' && ThreeEngine.setPlainSightState) {
      if (choreo === 'plain_sight_3d' && activeLineIdx >= 0) {
        const lineWords = this.words.filter(w => w.lineIdx === activeLineIdx).map(w => w.text);
        const activeInLine = activeWord ? (activeWord.wordInLine ?? 0) : -1;
        ThreeEngine.setPlainSightState(true, activeLineIdx, lineWords, activeInLine);
      } else {
        ThreeEngine.setPlainSightState(false, -1, [], -1);
      }
    }

    if (ai >= 0 && (choreo === 'wave_ribbon' || choreo === 'karaoke_sweep' || choreo === 'horizon_glide')) {
      const gap = Math.max(30, effSize * 0.45);
      const estHw = (idx) => {
        const w = this.words[idx];
        const d = Math.abs(idx - ai);
        const sz = d === 0 ? effSize * 0.88 : effSize * Math.max(0.26, 0.46 - d * 0.045);
        return Math.max(24, w.text.length * sz * 0.31);
      };
      const anchor = this.words[ai];
      const hw0 = estHw(ai);
      anchor._ribbonX = W * 0.5 - (this._smoothAi - ai) * (hw0 * 1.4 + gap);
      for (let i = ai - 1; i >= Math.max(0, ai - 12); i--) {
        this.words[i]._ribbonX = this.words[i + 1]._ribbonX - estHw(i + 1) - gap - estHw(i);
      }
      for (let i = ai + 1; i <= Math.min(this.words.length - 1, ai + 12); i++) {
        this.words[i]._ribbonX = this.words[i - 1]._ribbonX + estHw(i - 1) + gap + estHw(i);
      }
    }

    for (let i = 0; i < this.words.length; i++) {
      const wo = this.words[i];
      const dist = i - ai;
      wo.update(dist, t, W, H, bs, show, effSize, this.motion, choreo, this.seed, paceFactor, activeLineIdx, activeVisualRow, this._smoothAi);
    }

    // Gentle damped separation for visible words (skip grid, flowing horizontal lines & exact 3D-surface choreos)
    if (choreo !== 'ig_story' && choreo !== 'wave_ribbon' && choreo !== 'karaoke_sweep' && choreo !== 'horizon_glide' && choreo !== 'sphere_globe_3d' && choreo !== 'helix_spiral_3d' && choreo !== 'carousel_ring_3d' && choreo !== 'plain_sight_3d') {
      const vis = [];
      for (let i = 0; i < this.words.length; i++) {
        const w = this.words[i];
        if (w.alpha > 0.04 && w.sz > 4) vis.push(w);
      }
      for (let i = 0; i < vis.length; i++) {
        const a = vis[i];
        const aw = Math.max(36, a.text.length * a.sz * 0.54 + 18);
        const ah = Math.max(20, a.sz * 1.12 + 12);
        for (let j = i + 1; j < vis.length; j++) {
          const b = vis[j];
          const bw = Math.max(36, b.text.length * b.sz * 0.54 + 18);
          const bh = Math.max(20, b.sz * 1.12 + 12);
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const ox = (aw + bw) * 0.5 - Math.abs(dx);
          const oy = (ah + bh) * 0.5 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            const aPinned = a.idx === ai;
            const bPinned = b.idx === ai;
            const signX = dx >= 0 ? 1 : -1;
            const signY = dy >= 0 ? 1 : -1;
            if (aPinned || bPinned) {
              // Push unpinned word radially outward from center so it never bumps behind the active word
              const other = aPinned ? b : a;
              const rx = other.x - W * 0.5;
              const ry = other.y - H * 0.5;
              const rLen = Math.max(1, Math.hypot(rx, ry));
              const push = Math.min(14, Math.min(ox, oy) * 0.22);
              other.x += (rx / rLen) * push;
              other.y += (ry / rLen) * push;
            } else if (ox < oy) {
              const nudge = Math.min(10, ox * 0.14);
              a.x -= signX * nudge * 0.5; b.x += signX * nudge * 0.5;
            } else {
              const nudge = Math.min(10, oy * 0.14);
              a.y -= signY * nudge * 0.5; b.y += signY * nudge * 0.5;
            }
          }
        }
      }
      for (let i = 0; i < vis.length; i++) {
        const w = vis[i];
        if (w.idx <= ai || w.alpha < 0.25) continue;
        w.x = Math.max(85, Math.min(W - 85, w.x));
        w.y = Math.max(80, Math.min(H - 80, w.y));
      }
    }

    // Update canvas overlays for Constellation & Stage Spotlight
    if (choreo === 'constellation' && ai >= 0) {
      const pts = [];
      for (let k = Math.max(0, ai - 5); k <= Math.min(this.words.length - 1, ai + 6); k++) {
        const w = this.words[k];
        if (w.alpha > 0.03) pts.push({ x: w.x, y: w.y, alpha: w.alpha, active: k === ai });
      }
      FxEngine.setConstellationPts(pts);
    } else {
      FxEngine.setConstellationPts([]);
    }

    if (choreo === 'spotlight_stage' && activeWord) {
      FxEngine.setSpotlight({ x: activeWord.x, y: activeWord.y });
    } else {
      FxEngine.setSpotlight(null);
    }
  }

  render() {
    for (const wo of this.words) wo.render(this.motion, this.choreo);
  }
}

class WordObj {
  constructor(text, idx, time, W, H, rng, lineIdx = 0, wordInLine = 0, lineLen = 1) {
    this.text = text;
    this.idx = idx;
    this.time = time;
    this.lineIdx = lineIdx;
    this.wordInLine = wordInLine;
    this.lineLen = lineLen;

    // Seeded deterministic coordinates
    this.r1 = rng();
    this.r2 = rng();
    this.r3 = rng();

    this.ambX = W * 0.12 + this.r1 * W * 0.76;
    this.ambY = H * 0.14 + this.r2 * H * 0.72;

    this.x = this.ambX;
    this.y = this.ambY;
    this.vx = 0; this.vy = 0;

    this.sz = 0;
    this.alpha = 0;
    this.blur = 3;
    this.glow = 0;
    this.baseTilt = (this.r3 - 0.5) * 2;
    this.rot = this.baseTilt * 10;
    this._vis = false;

    this._ph = this.r1 * Math.PI * 2;
    this._dax = 18 + this.r2 * 45;
    this._day = 12 + this.r3 * 35;

    this.el = document.createElement('div');
    this.el.className = 'fw';
    this.el.textContent = text;
  }

  update(dist, t, W, H, beatScale, showAll, baseSize, motion, choreo, seed, paceFactor = 1, activeLineIdx = -1, activeVisualRow = 0, smoothAi = 0) {
    const sameLine = activeLineIdx >= 0 && this.lineIdx === activeLineIdx;
    if (!sameLine && Math.abs(dist) > 24 && dist !== 0) {
      this.alpha += (0 - this.alpha) * 0.12;
      return;
    }

    const tf = t * 0.016 * Math.min(1.4, Math.max(0.6, paceFactor));
    let tx = this.x, ty = this.y, tSz = this.sz || 0, tAlpha = 0, tBlur = 0, tGlow = 0, tRot = 0, tRotY = 0;
    let sk = motion.sk || 0.14;
    const sDist = this.idx - smoothAi;

    // Balanced 4-quarter screen coordinates for smooth non-overlapping entry & exit
    const q = (this.idx + seed) & 3; // 0: TL, 1: TR, 2: BL, 3: BR
    const qSignX = (q & 1) ? 1 : -1;
    const qSignY = (q & 2) ? 1 : -1;
    const qSpreadX = 0.22 + ((this.idx * 7) % 5) * 0.045;
    const qSpreadY = 0.18 + ((this.idx * 11) % 5) * 0.045;
    const absDist = Math.abs(dist);
    const quadX = W * 0.5 + qSignX * W * (qSpreadX + Math.min(3, absDist) * 0.032);
    const quadY = H * 0.5 + qSignY * H * (qSpreadY + Math.min(3, absDist) * 0.026);

    /* ── 1. KINETIC SLAM (Rap / Hip-Hop) ───────────────────── */
    if (choreo === 'kinetic_slam') {
      const side = (this.idx % 2 === 0) ? -1 : 1;
      if (dist === 0) {
        tx = W / 2 + (this.r1 - 0.5) * W * 0.06;
        ty = H / 2 + (this.r2 - 0.5) * H * 0.06;
        tSz = baseSize * 1.08 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 1; tRot = this.baseTilt * 3; sk = 0.34;
      } else if (dist > 0 && dist <= 3) {
        tx = W / 2 + side * (W * 0.25 + dist * 60);
        ty = H / 2 + (dist - 1.5) * H * 0.14;
        tSz = baseSize * (0.45 - dist * 0.08);
        tAlpha = 0.55 - dist * 0.12; tBlur = dist * 0.5; tRot = side * 12; sk = 0.18;
      } else if (dist < 0 && dist >= -4) {
        tx = W / 2 - side * (W * 0.22 + Math.abs(dist) * 90);
        ty = H / 2 + dist * H * 0.12;
        tSz = baseSize * 0.35; tAlpha = Math.max(0, 0.45 + dist * 0.11); tBlur = 1.5; tRot = -side * 15; sk = 0.22;
      }
    }

    /* ── 2. CONSTELLATION (Dreamy / Indie / Rock) ─────────── */
    else if (choreo === 'constellation') {
      const starX = W * 0.15 + ((this.idx * 137 + seed) % 100) / 100 * W * 0.7;
      const starY = H * 0.18 + ((this.idx * 251 + seed) % 100) / 100 * H * 0.64;
      const driftX = Math.sin(tf * 0.5 + this._ph) * 14;
      const driftY = Math.cos(tf * 0.4 + this._ph) * 12;

      if (dist === 0) {
        tx = starX * 0.45 + W * 0.5 * 0.55;
        ty = starY * 0.45 + H * 0.5 * 0.55;
        tSz = baseSize * 0.92 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; sk = 0.09;
      } else if (Math.abs(dist) <= 6) {
        tx = starX + driftX; ty = starY + driftY;
        const fade = Math.max(0.15, 1 - Math.abs(dist) * 0.14);
        tSz = baseSize * (dist === 1 ? 0.42 : 0.22);
        tAlpha = showAll ? fade * 0.75 : (Math.abs(dist) <= 2 ? fade : 0);
        tBlur = Math.abs(dist) > 2 ? 0.8 : 0;
        tGlow = dist === 1 ? 0.35 : 0.05;
        tRot = 0; sk = 0.06;
      }
    }

    /* ── 3. WAVE RIBBON (Chill / Lo-Fi / R&B) ─────────────── */
    else if (choreo === 'wave_ribbon') {
      const spacingX = Math.max(W * 0.20, Math.min(W * 0.26, baseSize * 2.5));
      const wavePhase = tf * 1.15 + sDist * 0.62;
      tx = this._ribbonX !== undefined ? this._ribbonX : (W * 0.5 + sDist * spacingX);
      ty = H * 0.5 + Math.sin(wavePhase) * (H * 0.105);
      const offX = Math.max(0, tx < 0 ? -tx : (tx > W ? tx - W : 0));
      const edgeFade = Math.max(0, Math.min(1, 1 - Math.max(0, offX - 40) / 160));
      if (Math.abs(sDist) <= 8 && edgeFade > 0.01) {
        if (dist === 0) {
          tSz = baseSize * 0.88 * beatScale;
          tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; sk = 0.14;
        } else {
          const prox = Math.max(0, 1 - Math.abs(sDist) / 6.0);
          tSz = baseSize * (0.26 + prox * 0.22);
          tAlpha = edgeFade * (0.38 + prox * 0.45);
          tBlur = offX > 20 ? 0.6 : 0;
          tGlow = dist === 1 ? 0.25 : 0;
          tRot = Math.cos(wavePhase) * 4.2;
          sk = 0.12;
        }
      } else {
        tAlpha = 0;
        tSz = baseSize * 0.26;
        sk = 0.12;
      }
    }

    /* ── 4. RAINDROP DRIFT (Sad / Ballad / Folk) ──────────── */
    else if (choreo === 'rain_drop') {
      if (dist === 0) {
        tx = W * 0.5 + (this.r1 - 0.5) * W * 0.12;
        ty = H * 0.48;
        tSz = baseSize * 0.92 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 0.95; tRot = 0; sk = 0.09;
      } else if (dist > 0 && dist <= 4) {
        tx = quadX;
        ty = H * (0.18 + ((this.idx * 3) % 4) * 0.06);
        tSz = baseSize * (0.36 - dist * 0.05);
        tAlpha = 0.58 - dist * 0.10; tBlur = dist * 0.45; tRot = 0; sk = 0.07;
      } else if (dist < 0 && dist >= -5) {
        tx = quadX;
        ty = quadY + absDist * H * 0.03;
        tSz = baseSize * Math.max(0.16, 0.40 + dist * 0.05);
        tAlpha = Math.max(0, 0.48 + dist * 0.09);
        tBlur = absDist * 0.85; tRot = qSignX * 4; sk = 0.07;
      }
    }

    /* ── 5. ORBITAL VORTEX (EDM / Dance / Synthwave) ──────── */
    else if (choreo === 'orbital_vortex') {
      if (dist === 0) {
        tx = W / 2; ty = H / 2;
        tSz = baseSize * 1.05 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; sk = 0.24;
      } else if (Math.abs(dist) <= 9) {
        const angle = tf * 0.9 + dist * 0.72 + (seed % 6);
        const radius = (Math.abs(dist) * 0.055 + 0.14) * Math.min(W, H);
        tx = W / 2 + Math.cos(angle) * radius * 1.45;
        ty = H / 2 + Math.sin(angle) * radius * 0.85;
        const fade = 1 - Math.abs(dist) / 10;
        tSz = baseSize * (0.14 + fade * 0.36);
        tAlpha = fade * 0.8;
        tBlur = Math.abs(dist) > 3 ? 1 : 0;
        tGlow = Math.abs(dist) === 1 ? 0.3 : 0;
        tRot = (Math.sin(angle) * 14);
        sk = 0.15;
      }
    }

    /* ── 6. STAGE SPOTLIGHT (Rock / Soul / Classic) ───────── */
    else if (choreo === 'spotlight_stage') {
      if (dist === 0) {
        tx = W * 0.5 + ((this.idx % 3) - 1) * W * 0.08;
        ty = H * 0.48;
        tSz = baseSize * 0.96 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 1; tRot = this.baseTilt * 4; sk = 0.14;
      } else if (Math.abs(dist) <= 5) {
        tx = quadX; ty = quadY;
        tSz = baseSize * (absDist === 1 ? 0.42 : 0.24);
        tAlpha = Math.max(0.1, 0.54 - absDist * 0.09);
        tBlur = absDist * 0.7; tRot = qSignX * 6; sk = 0.08;
      }
    }

    /* ── 7. LANTERN BLOOM (Romantic / Pop / Happy) ────────── */
    else if (choreo === 'bloom_float') {
      const swayX = Math.sin(tf * 0.7 + this._ph) * 24;
      const swayY = Math.cos(tf * 0.5 + this._ph) * 16;
      if (dist === 0) {
        tx = W / 2 + swayX * 0.3; ty = H / 2 + swayY * 0.3;
        tSz = baseSize * 0.96 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 1; tRot = swayX * 0.1; sk = 0.1;
      } else if (dist > 0 && dist <= 5) {
        tx = quadX + swayX; ty = quadY + swayY;
        tSz = baseSize * (0.42 - dist * 0.06);
        tAlpha = showAll ? (0.65 - dist * 0.1) : (dist <= 2 ? 0.5 : 0);
        tBlur = dist * 0.4; tRot = this.baseTilt * 8; sk = 0.07;
      } else if (dist < 0 && dist >= -5) {
        tx = quadX + swayX * 1.2; ty = quadY - absDist * H * 0.035;
        tSz = baseSize * Math.max(0.16, 0.42 + dist * 0.05);
        tAlpha = Math.max(0, 0.50 + dist * 0.09);
        tBlur = absDist * 0.5; tRot = swayX * 0.15; sk = 0.07;
      }
    }

    /* ── 8. GLITCH PULSE (Phonk / Electro / Alt) ──────────── */
    else if (choreo === 'typewriter_glitch') {
      if (dist === 0) {
        const jitterX = (Math.random() < 0.18) ? (Math.random() - 0.5) * 14 : 0;
        const jitterY = (Math.random() < 0.18) ? (Math.random() - 0.5) * 8 : 0;
        tx = W / 2 + jitterX; ty = H / 2 + jitterY;
        tSz = baseSize * 1.02 * beatScale;
        tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; sk = 0.32;
      } else if (Math.abs(dist) <= 5) {
        tx = quadX;
        ty = quadY;
        tSz = baseSize * Math.max(0.18, 0.38 - absDist * 0.04);
        tAlpha = Math.max(0, 0.55 - absDist * 0.10);
        tBlur = absDist * 0.6; tRot = qSignX * 5; sk = 0.14;
      }
    }

    /* ── 9. KARAOKE SWEEP (Clean, zero-shake horizontal phrase) ─ */
    else if (choreo === 'karaoke_sweep') {
      const spacingX = Math.max(W * 0.20, Math.min(W * 0.26, baseSize * 2.6));
      tx = this._ribbonX !== undefined ? this._ribbonX : (W / 2 + sDist * spacingX);
      ty = H * 0.5;
      const offX = Math.max(0, tx < 0 ? -tx : (tx > W ? tx - W : 0));
      const edgeFade = Math.max(0, Math.min(1, 1 - Math.max(0, offX - 40) / 160));
      if (Math.abs(sDist) <= 7 && edgeFade > 0.01) {
        if (dist === 0) {
          tSz = Math.min(baseSize * 0.72, W * 0.095);
          tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; sk = 0.15;
        } else {
          tSz = Math.min(baseSize * 0.44, W * 0.068);
          tAlpha = (dist < 0 ? 0.65 : 0.34) * edgeFade;
          tBlur = 0; tGlow = dist < 0 ? 0.2 : 0; tRot = 0; sk = 0.15;
        }
      } else {
        tAlpha = 0;
        tSz = Math.min(baseSize * 0.42, W * 0.065);
        sk = 0.15;
      }
    }

    /* ── 10. HORIZON GLIDE (Calm 3-lane cloud drift) ──────── */
    else if (choreo === 'horizon_glide') {
      const lane = (this.idx % 3) - 1; // -1, 0, +1
      const spacingX = Math.max(W * 0.16, Math.min(W * 0.22, baseSize * 2.1));
      tx = this._ribbonX !== undefined ? this._ribbonX : (W * 0.5 + sDist * spacingX);
      ty = H * 0.5 + (dist === 0 ? 0 : lane * H * 0.14);
      const offX = Math.max(0, tx < 0 ? -tx : (tx > W ? tx - W : 0));
      const edgeFade = Math.max(0, Math.min(1, 1 - Math.max(0, offX - 40) / 160));
      if (Math.abs(sDist) <= 8 && edgeFade > 0.01) {
        if (dist === 0) {
          tSz = baseSize * 0.72;
          tAlpha = 1; tBlur = 0; tGlow = 0.9; tRot = 0; sk = 0.12;
        } else {
          const prox = Math.max(0, 1 - Math.abs(sDist) / 6.5);
          tSz = baseSize * (0.28 + prox * 0.22);
          tAlpha = edgeFade * (0.28 + prox * 0.42);
          tBlur = offX > 20 ? 0.6 : 0; tGlow = 0; tRot = 0; sk = 0.10;
        }
      } else {
        tAlpha = 0;
        tSz = baseSize * 0.28;
        sk = 0.10;
      }
    }

    /* ── 13. 3D DEPTH STAGE (Wide non-clustered Z-depth stage) ── */
    else if (choreo === '3d_depth_stage') {
      if (dist >= -5 && dist <= 5) {
        const persp = 1 / (1 + absDist * 0.34);
        if (dist === 0) {
          tx = W * 0.5;
          ty = H * 0.49;
          tSz = baseSize * 0.94 * beatScale;
          tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; sk = 0.12;
        } else {
          // Spread words across all 4 quarters with perspective foreshortening so they never cluster
          tx = W * 0.5 + qSignX * W * (0.24 + absDist * 0.055 * persp);
          ty = H * 0.49 + qSignY * H * (0.16 + absDist * 0.045 * persp);
          tSz = baseSize * (0.58 * persp);
          tAlpha = Math.max(0.14, 0.78 * persp);
          tBlur = absDist > 2 ? Math.min(2.8, (absDist - 2) * 0.95) : 0;
          tGlow = dist < 0 ? 0.22 : 0.08;
          tRot = qSignX * absDist * 1.8;
          sk = 0.09;
        }
      }
    }

    /* ── 14. 3D SPHERE GLOBE (Full dense rotating 3D word globe) ─ */
    else if (choreo === 'sphere_globe_3d') {
      if (Math.abs(sDist) <= 19) {
        const R = Math.min(W, H) * 0.40;
        const latBase = (((this.idx % 9) - 4) / 4.2) * 1.02;
        const lat = latBase * Math.min(1, Math.abs(sDist) * 0.85);
        // Add subtle outward separation for adjacent words so they don't crowd the active center word
        const lon = sDist * 0.38 + (sDist === 0 ? 0 : Math.sign(sDist) * 0.10);
        const x3 = R * Math.cos(lat) * Math.sin(lon);
        const y3 = R * Math.sin(lat);
        const z3 = R * Math.cos(lat) * Math.cos(lon);
        const fov = R * 2.8;
        const persp = fov / Math.max(80, fov - z3);
        const front = (z3 + R) / (2 * R);
        const edgeFade = Math.max(0, 1 - Math.max(0, Math.abs(sDist) - 14) / 5);
        tx = W * 0.5 + x3 * persp * 1.22;
        ty = H * 0.49 + y3 * persp;
        tRotY = Math.max(-72, Math.min(72, (lon * 180 / Math.PI) * 0.65));
        if (dist === 0) {
          tSz = baseSize * 0.96 * beatScale;
          tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; tRotY = 0; sk = 0.09;
        } else {
          tSz = baseSize * (0.18 + front * 0.34) * persp;
          tAlpha = Math.pow(front, 1.35) * 0.82 * edgeFade;
          tBlur = front < 0.42 ? (0.42 - front) * 4.0 : 0;
          tGlow = front > 0.72 ? 0.25 : 0;
          tRot = 0;
          sk = 0.08;
        }
      }
    }

    /* ── 15. 3D HELIX SPIRAL (Smooth continuous 3D DNA ribbon) ─ */
    else if (choreo === 'helix_spiral_3d') {
      if (Math.abs(sDist) <= 13) {
        const ang = sDist * 0.55;
        const Rx = W * 0.28, Rz = 260;
        const x3 = Math.sin(ang) * Rx;
        const z3 = Math.cos(ang) * Rz;
        const persp = 720 / Math.max(140, 720 - z3);
        const front = (z3 + Rz) / (2 * Rz);
        const edgeFade = Math.max(0, 1 - Math.max(0, Math.abs(sDist) - 9) / 4);
        tx = W * 0.5 + x3 * persp;
        ty = H * 0.50 + sDist * H * 0.056;
        tRotY = Math.max(-68, Math.min(68, Math.sin(ang) * 46));
        if (dist === 0) {
          tSz = baseSize * 0.94 * beatScale;
          tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; tRotY = 0; sk = 0.09;
        } else {
          tSz = baseSize * (0.20 + front * 0.30) * persp;
          tAlpha = Math.pow(front, 1.3) * 0.78 * edgeFade;
          tBlur = front < 0.45 ? (0.45 - front) * 3.5 : 0;
          tGlow = front > 0.72 ? 0.22 : 0;
          tRot = 0;
          sk = 0.08;
        }
      }
    }

    /* ── 16. 3D CAROUSEL RING (Saturn Ring Lyrics: emerge from behind & vanish behind) ─ */
    else if (choreo === 'carousel_ring_3d') {
      if (Math.abs(sDist) <= 12) {
        const ang = sDist * 0.48;
        const satR = Math.min(W, H) * 0.145;
        const Rx = Math.min(W, H) * 0.44, Rz = 260;
        const x3 = Math.sin(ang) * Rx;
        const z3 = Math.cos(ang) * Rz;
        const persp = 740 / Math.max(140, 740 - z3);
        const front = (z3 + Rz) / (2 * Rz);
        const ringY = -z3 * 0.22 - x3 * 0.12;
        tx = W * 0.5 + x3 * persp;
        ty = H * 0.50 + ringY;
        tRotY = Math.max(-68, Math.min(68, Math.sin(ang) * 46));
        const behindSaturn = (z3 < 0) && (Math.hypot(tx - W * 0.5, ty - H * 0.50) < satR * 1.18);
        const edgeFade = Math.max(0, 1 - Math.max(0, Math.abs(sDist) - 8) / 4);
        if (dist === 0) {
          tSz = baseSize * 0.94 * beatScale;
          tAlpha = 1; tBlur = 0; tGlow = 1; tRot = 0; tRotY = 0; sk = 0.09;
        } else {
          tSz = baseSize * (0.22 + front * 0.30) * persp;
          tAlpha = behindSaturn ? 0.0 : (Math.pow(front, 1.35) * 0.82 * edgeFade);
          tBlur = front < 0.45 ? (0.45 - front) * 3.2 : 0;
          tGlow = front > 0.72 ? 0.24 : 0;
          tRot = -7;
          sk = 0.08;
        }
      }
    }

    /* ── 11. POETIC STACK (Left-aligned living book page) ─── */
    else if (choreo === 'typewriter_stack') {
      if (dist >= -5 && dist <= 2) {
        const col = this.idx % 4;
        const row = dist;
        tx = W * 0.26 + col * (W * 0.16);
        ty = H * 0.48 + row * (H * 0.075);
        if (dist === 0) {
          tSz = baseSize * 0.62;
          tAlpha = 1; tBlur = 0; tGlow = 0.95; tRot = 0; sk = 0.12;
        } else if (dist < 0) {
          tSz = baseSize * 0.44;
          tAlpha = Math.max(0.12, 0.65 + dist * 0.11);
          tBlur = 0; tGlow = 0.15; tRot = 0; sk = 0.10;
        } else {
          tSz = baseSize * 0.40;
          tAlpha = 0.22;
          tBlur = 0.8; tGlow = 0; tRot = 0; sk = 0.10;
        }
      }
    }

    /* ── 12. IG STORY POP (Responsive vertical book-style lines, zero overlap) ─ */
    else if (choreo === 'ig_story') {
      const rowDiff = (this.visualRow ?? 0) - activeVisualRow;
      const emSize = Math.max(18, Math.min(baseSize * 0.48, W * 0.075, H * 0.115));
      tx = W * 0.5 + (this.bookOffsetEm || 0) * emSize;
      ty = H * 0.54 + rowDiff * Math.max(46, emSize * 1.48);
      tRot = 0; tBlur = 0; sk = 0.085;

      if (dist > 0) {
        this.x = tx; this.y = ty; this.sz = emSize;
        tSz = emSize; tAlpha = 0; tGlow = 0;
      } else if (dist === 0) {
        tSz = emSize * 1.08;
        tAlpha = 1;
        tGlow = 0.92;
      } else if (rowDiff >= -3 && rowDiff <= 0) {
        tSz = emSize;
        tAlpha = rowDiff === 0 ? 0.92 : rowDiff === -1 ? 0.60 : rowDiff === -2 ? 0.32 : 0.14;
        tGlow = rowDiff === 0 ? 0.32 : 0.04;
      } else {
        tSz = emSize;
        tAlpha = 0;
        tGlow = 0;
      }
    }

    /* ── 17. 3D PLAIN SIGHT MATRIX (Handled by ThreeEngine 3D blocks) ─ */
    else if (choreo === 'plain_sight_3d') {
      tAlpha = 0;
    }

    // Same-line readability guarantee: keep all words in the current line
    // crisp, unblurred, and easy to read across every animation!
    const onScreen = tx > 24 && tx < W - 24;
    if (sameLine && dist !== 0 && onScreen && choreo !== 'ig_story' && choreo !== 'plain_sight_3d') {
      tBlur = 0;
      if (dist < 0) {
        tAlpha = Math.max(tAlpha, 0.80);
        tSz = Math.max(tSz, baseSize * 0.44);
        tGlow = Math.max(tGlow, 0.22);
      } else {
        tAlpha = Math.max(tAlpha, 0.46);
        tSz = Math.max(tSz, baseSize * 0.36);
      }
    }

    // Center safe-zone repulsion ONLY for far upcoming ambient words (dist >= 2)
    // so active/exiting words (dist <= 1) never jump abruptly after leaving center
    if (dist >= 2 && !sameLine && choreo !== 'ig_story' && choreo !== 'karaoke_sweep' && choreo !== 'wave_ribbon' && choreo !== 'horizon_glide' && choreo !== 'typewriter_stack' && choreo !== '3d_depth_stage' && choreo !== 'sphere_globe_3d' && choreo !== 'helix_spiral_3d' && choreo !== 'carousel_ring_3d') {
      const dxC = tx - W * 0.5;
      const dyC = ty - H * 0.5;
      if (Math.abs(dxC) < W * 0.22 && Math.abs(dyC) < H * 0.14) {
        ty = dyC >= 0 ? H * 0.5 + H * 0.16 : H * 0.5 - H * 0.16;
      }
    }

    this._z = dist === 0 ? 100 : (Math.abs(dist) === 1 ? 50 : Math.max(1, 30 - Math.abs(dist)));

    // Snap newly entering invisible words directly to their entry border/3D position so they never fly in from center
    if (this.alpha < 0.015 && tAlpha > 0.015) {
      this.x = tx;
      this.y = ty;
      if (tSz > 0) this.sz = tSz;
    }

    // Finished words (dist < 0) ALWAYS use smooth exponential easing so they glide out cleanly without bouncing/jumping
    const scaledSk = Math.min(0.28, sk * paceFactor);
    if (motion.smooth || dist < 0) {
      const ease = Math.min(0.13, scaledSk);
      this.x += (tx - this.x) * ease;
      this.y += (ty - this.y) * ease;
      this.vx = 0; this.vy = 0;
    } else {
      const damp = motion.damp || 0.80;
      const fx = (tx - this.x) * scaledSk, fy = (ty - this.y) * scaledSk;
      this.vx = (this.vx + fx) * damp;
      this.vy = (this.vy + fy) * damp;
      this.x += this.vx; this.y += this.vy;
    }

    const lp = dist === 0 ? Math.min(0.18, scaledSk * 1.1) : Math.min(0.13, 0.08 * paceFactor);
    const lpAlpha = choreo === 'ig_story' ? (dist === 0 ? 0.16 : 0.045) : lp;
    this.sz += (tSz - this.sz) * lp;
    this.alpha += (tAlpha - this.alpha) * lpAlpha;
    this.blur += (tBlur - this.blur) * Math.min(0.16, 0.10 * paceFactor);
    this.glow += (tGlow - this.glow) * lp;
    this.rot += (tRot - this.rot) * Math.min(0.15, 0.08 * paceFactor);
    this.rotY = (this.rotY || 0) + (tRotY - (this.rotY || 0)) * 0.10;
  }

  render(motion, choreo) {
    if (this.alpha < 0.012 || this.sz < 2) {
      if (this._vis) { this.el.style.display = 'none'; this._vis = false; }
      return;
    }
    if (!this._vis) { this.el.style.display = 'block'; this._vis = true; }

    const glow = document.documentElement.style.getPropertyValue('--lyric-glow').trim() || '#ffffff';
    const beat = FxEngine.getBeatEnergy ? FxEngine.getBeatEnergy() : 0;
    const effGlow = Math.min(1.4, this.glow + (this.glow > 0.5 ? beat * 0.45 : beat * 0.12));

    let shadow = 'none';
    if (choreo === 'typewriter_glitch' && this.glow > 0.5) {
      shadow = `-4px 0 #00ffea, 4px 0 #ff0055, 0 0 ${Math.round(30 + beat * 30)}px ${glow}`;
    } else if (effGlow > .05) {
      const g1 = Math.round(Math.min(1, effGlow) * 255).toString(16).padStart(2, '0');
      const g2 = Math.round(Math.min(1, effGlow) * 140).toString(16).padStart(2, '0');
      const g3 = Math.round(Math.min(1, effGlow) * 75).toString(16).padStart(2, '0');
      shadow = [
        `0 0 ${Math.round(18 * effGlow)}px ${glow}${g1}`,
        `0 0 ${Math.round(46 * effGlow)}px ${glow}${g2}`,
        `0 0 ${Math.round(95 * effGlow)}px ${glow}${g3}`
      ].join(',');
    }

    const upper = motion?.upper ? 'uppercase' : 'none';
    const spacing = motion?.spacing || '-0.03em';
    const fontOverride = document.documentElement.style.getPropertyValue('--lyric-font-override').trim();
    const fontFam = (fontOverride && fontOverride !== 'auto') ? fontOverride : (motion?.font || "'Inter', 'Space Grotesk', sans-serif");
    const fontWt = motion?.weight || 900;
    const fontSt = motion?.italic ? 'italic' : 'normal';

    const blurStr = (window.__LV_LOW_END || this.blur < 0.15) ? 'none' : `blur(${this.blur.toFixed(1)}px)`;

    const customColor = document.documentElement.style.getPropertyValue('--lyric-text-color').trim();
    const textCol = customColor && customColor !== 'auto'
      ? customColor
      : (this.glow > .55 ? '#ffffff' : 'rgba(255,255,255,' + (0.45 + this.glow * .55) + ')');

    this.el.style.cssText =
      `left:${this.x}px;top:${this.y}px;` +
      `z-index:${this._z || 10};` +
      `font-family:${fontFam};` +
      `font-weight:${fontWt};` +
      `font-style:${fontSt};` +
      `font-size:${this.sz}px;` +
      `letter-spacing:${spacing};` +
      `text-transform:${upper};` +
      `opacity:${Math.min(1, this.alpha)};` +
      `transform:translate(-50%,-50%) perspective(900px) rotateY(${(this.rotY || 0).toFixed(1)}deg) rotate(${this.rot}deg);` +
      `filter:${blurStr};` +
      `text-shadow:${shadow};` +
      `color:${textCol};` +
      `display:block;`;
  }
}

/* ─────────────────────────────────────────────────────
   ALBUM ART VIBE & COLOR EXTRACTOR
───────────────────────────────────────────────────── */
function _rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
}

function _rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [h * 360, s, l];
}

function extractVibeFromImage(imageUrl) {
  return new Promise((resolve) => {
    if (!imageUrl) return resolve({ vibe: 'dreamy', palette: null });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 24; c.height = 24;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;

        let bestSat = -1, domR = 29, domG = 185, domB = 84;
        let secR = 168, secG = 85, secB = 247;
        let avgL = 0, count = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const [, s, l] = _rgbToHsl(r, g, b);
          avgL += l; count++;
          const score = s * (1 - Math.abs(l - 0.55) * 1.4);
          if (score > bestSat && l > 0.15 && l < 0.85) {
            secR = domR; secG = domG; secB = domB;
            domR = r; domG = g; domB = b;
            bestSat = score;
          }
        }
        avgL /= Math.max(1, count);
        const [hue, sat, domL] = _rgbToHsl(domR, domG, domB);

        let vibe = 'dreamy';
        if (sat < 0.14 && avgL < 0.20) vibe = 'sad';
        else if (hue >= 340 || hue < 22) vibe = domL > 0.45 ? 'rap' : 'romantic';
        else if (hue >= 22 && hue < 65) vibe = 'happy';
        else if (hue >= 65 && hue < 165) vibe = 'happy';
        else if (hue >= 165 && hue < 245) vibe = 'chill';
        else if (hue >= 245 && hue < 310) vibe = sat > 0.52 ? 'energetic' : 'dreamy';
        else vibe = 'romantic';

        let accent = _rgbToHex(domR, domG, domB);
        let accent2 = _rgbToHex(secR, secG, secB);
        // Ensure extracted accent is never dark/muddy on dark-mode UI & 3D visuals
        if (sat < 0.14) {
          accent = '#93c5fd';
          accent2 = '#cbd5e1';
        } else if (domL < 0.56) {
          const boost = 0.58 / Math.max(0.18, domL);
          accent = _rgbToHex(Math.min(255, domR * boost), Math.min(255, domG * boost), Math.min(255, domB * boost));
        }
        const bg0 = _rgbToHex(domR * 0.09, domG * 0.09, domB * 0.09);
        const bg1 = _rgbToHex(secR * 0.12, secG * 0.12, secB * 0.12);

        resolve({
          vibe,
          palette: { bg: [bg0, bg1, '#04040a'], accent, accent2, glow: accent }
        });
      } catch (_) {
        resolve({ vibe: 'dreamy', palette: null });
      }
    };
    img.onerror = () => resolve({ vibe: 'dreamy', palette: null });
    img.src = imageUrl;
  });
}

/* ─────────────────────────────────────────────────────
   THREE.JS WEBGL 3D ENGINE — Realistic Rain, Lit Crystal,
   Shaded Terrain, Hyperspace Tunnel & Glass Monoliths
───────────────────────────────────────────────────── */
const ThreeEngine = (() => {
  let renderer, scene, camera, canvas;
  let _ready = false, _curMode = 'off';
  let _light1, _light2, _flashLight, _ambLight;
  let _groups = {};

  // Rain pools
  let _rainGeo, _rainPos, _rainVel, _rainStreetMat;
  const _rainRipples = [], _rainClouds = [];
  // Meadow pools
  let _meadowMoon, _meadowHalo, _meadowGrassMat, _meadowFireflies;
  const _meadowClouds = [];
  // Galaxy pools
  let _galaxySpiral, _galaxyPlanet, _galaxyRing, _galaxyMoon, _galaxyGlow;
  // Horizon pools
  let _horizonSkyMat, _horizonSun, _horizonSunHalo, _horizonOceanMat, _horizonBoat, _horizonLanternHalo;
  const _horizonClouds = [];
  // Crystal pools
  let _crystalOuter, _crystalWire, _crystalInner, _crystalRing;

  function _makeCanvasTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function _makeMoonTex() {
    return _makeCanvasTex(512, 256, (cx, w, h) => {
      cx.fillStyle = '#dde5f0';
      cx.fillRect(0, 0, w, h);
      // Dark lunar maria patches
      for (let i = 0; i < 32; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 24 + Math.random() * 72;
        const g = cx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(72,84,104,0.68)');
        g.addColorStop(1, 'rgba(72,84,104,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill();
      }
      // Crisp layered craters with bright sunlit rim & inner shadow
      for (let i = 0; i < 220; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 15;
        cx.fillStyle = 'rgba(255,255,255,0.42)';
        cx.beginPath(); cx.arc(x - r * 0.16, y - r * 0.16, r * 1.08, 0, Math.PI * 2); cx.fill();
        cx.fillStyle = 'rgba(38,46,60,0.56)';
        cx.beginPath(); cx.arc(x, y, r * 0.85, 0, Math.PI * 2); cx.fill();
      }
    });
  }

  function _makePlanetTex() {
    return _makeCanvasTex(512, 256, (cx, w, h) => {
      const g = cx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#1e293b');
      g.addColorStop(0.18, '#38bdf8');
      g.addColorStop(0.35, '#818cf8');
      g.addColorStop(0.50, '#e2e8f0');
      g.addColorStop(0.68, '#6366f1');
      g.addColorStop(0.84, '#0ea5e9');
      g.addColorStop(1.0, '#0f172a');
      cx.fillStyle = g; cx.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        cx.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.08})`;
        cx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 8);
      }
    });
  }

  function _makeRingTex() {
    return _makeCanvasTex(512, 64, (cx, w, h) => {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const cassini = (u > 0.56 && u < 0.62) ? 0.06 : 1.0;
        const edge = Math.sin(u * Math.PI);
        const band = 0.5 + 0.5 * Math.sin(u * 48);
        const a = Math.max(0, Math.min(0.85, edge * cassini * (0.35 + band * 0.45)));
        cx.fillStyle = `rgba(215, 228, 255, ${a})`;
        cx.fillRect(x, 0, 1, h);
      }
    });
  }

  function _makeCloudTex() {
    return _makeCanvasTex(256, 128, (cx, w, h) => {
      for (let i = 0; i < 22; i++) {
        const x = w * (0.2 + Math.random() * 0.6);
        const y = h * (0.28 + Math.random() * 0.44);
        const r = 24 + Math.random() * 38;
        const g = cx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(220,232,250,0.26)');
        g.addColorStop(0.6, 'rgba(180,200,235,0.10)');
        g.addColorStop(1, 'rgba(180,200,235,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill();
      }
    });
  }

  function _makeGlowTex() {
    return _makeCanvasTex(256, 256, (cx, w, h) => {
      const g = cx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.85)');
      g.addColorStop(0.3, 'rgba(200,225,255,0.35)');
      g.addColorStop(0.7, 'rgba(120,170,255,0.08)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    });
  }
  // Crystal pools
  let _crystalMat, _crystalCoreMat, _crystalRingMat, _crystalHalo1, _crystalHalo2;
  // Terrain pools
  let _terrainMat, _terrainSunMat, _terrainScroll = 0, _terrainKick = 0, _terrainSnare = 0;
  // Tunnel pools
  const _tunnelRings = [];
  let _tunnelStars, _tunnelStarMat, _tunnelTubeMat;
  // Monolith pools
  const _monoliths = [];
  let _ribbon1Mat, _ribbon2Mat;
  // Plain Sight 3D Matrix pools
  const _psTiles = [], _psCharTex = {};
  let _psDirLight, _psActive = false, _psLastLineIdx = -99, _psWordMap = new Map();
  const PS_COLS = 20, PS_ROWS = 11;
  const PS_FILLER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // Particle Love / The-Spirit (Edan Kwan, MIT) FBO Curl-Noise Simulator pools
  let _plMat, _plPoints, _plRt1, _plRt2, _plSimScene, _plSimCam, _plPosMat, _plCopyMat, _plQuad, _plPing = 0, _plInited = false;
  // Aurelia Jellyfish (holtsetio/aurelia, MIT) pools
  const _aureliaMedusae = [];
  let _aureliaPlanktonMat, _aureliaGodraysMat;

  function _hexToInt(hex) {
    if (!hex || typeof hex !== 'string') return 0x38bdf8;
    const clean = hex.replace('#', '').slice(0, 6);
    const n = parseInt(clean, 16);
    return Number.isNaN(n) ? 0x38bdf8 : n;
  }

  function _makeRainDropTex() {
    return _makeCanvasTex(32, 128, (cx, w, h) => {
      const g = cx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, 'rgba(220,235,255,0)');
      g.addColorStop(0.55, 'rgba(220,235,255,0.28)');
      g.addColorStop(0.88, 'rgba(255,255,255,0.75)');
      g.addColorStop(1.0, 'rgba(255,255,255,0)');
      cx.fillStyle = g;
      cx.beginPath();
      cx.ellipse(w / 2, h * 0.55, 3.2, h * 0.44, 0, 0, Math.PI * 2);
      cx.fill();
    });
  }

  function _makeStreetLamp(glowTex, side) {
    const lamp = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6, metalness: 0.5 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.2, 8), ironMat);
    post.position.y = 3.1;
    lamp.add(post);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 8), ironMat);
    arm.rotation.z = side * 1.18;
    arm.position.set(-side * 0.52, 6.05, 0);
    lamp.add(arm);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
    );
    bulb.position.set(-side * 1.05, 5.82, 0);
    lamp.add(bulb);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xf59e0b, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    halo.position.copy(bulb.position);
    halo.scale.set(4.8, 4.8, 1);
    lamp.add(halo);

    // Soft warm volumetric rain cone under lamp
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 5.8, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b, transparent: true, opacity: 0.055,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      })
    );
    cone.position.set(-side * 1.05, 2.9, 0);
    lamp.add(cone);
    return lamp;
  }

  function _buildRainGroup() {
    const g = new THREE.Group();
    const glowTex = _makeGlowTex();
    const cloudTex = _makeCloudTex();
    const dropTex = _makeRainDropTex();

    // GLSL Wet Asphalt Street & Puddle Reflection Shader
    const streetGeo = new THREE.PlaneGeometry(70, 70, 1, 1);
    streetGeo.rotateX(-Math.PI / 2);
    _rainStreetMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uAccent: { value: new THREE.Color(0x38bdf8) }
      },
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBeat;
        uniform vec3 uAccent;
        varying vec3 vWorld;
        void main() {
          vec2 p = vWorld.xz;
          // Procedural puddle & asphalt grain
          float puddle = smoothstep(-0.15, 0.45, sin(p.x * 0.45) * cos(p.y * 0.38) + sin(p.x * 0.9 - p.y * 0.7) * 0.45);
          // Animated raindrop ripple rings in puddles
          float rip = 0.0;
          for (int i = 0; i < 4; i++) {
            float fi = float(i);
            vec2 rc = vec2(sin(fi * 3.1) * 5.5, -4.0 - fi * 4.5);
            float d = length(p - rc);
            float phase = fract(uTime * 0.55 + fi * 0.27);
            float ring = exp(-abs(d - phase * 2.4) * 5.5) * (1.0 - phase);
            rip += ring;
          }

          vec3 asphalt = vec3(0.025, 0.032, 0.052) * (0.85 + 0.15 * sin(p.x * 12.0) * cos(p.y * 12.0));
          vec3 col = asphalt;

          // Elongated wet-street reflections from 6 warm amber street lamps (x = +-4.8, z = -2, -10, -18)
          for (int i = 0; i < 3; i++) {
            float lz = -2.0 - float(i) * 8.0;
            for (int s = -1; s <= 1; s += 2) {
              float lx = float(s) * 4.7;
              float dx = abs(p.x - lx) + rip * 0.15 * sin(p.y * 6.0);
              float dz = abs(p.y - lz);
              float streak = exp(-dx * 1.45) * exp(-dz * 0.22);
              col += vec3(1.0, 0.66, 0.22) * streak * (0.42 + puddle * 0.55 + uBeat * 0.18);
            }
          }

          // Distant cyan/accent cafe & city neon reflection down the center wet road
          float centerGlow = exp(-abs(p.x) * 0.22) * exp(-abs(p.y + 18.0) * 0.08);
          col += uAccent * centerGlow * (0.28 + puddle * 0.32);
          col += vec3(0.55, 0.78, 1.0) * rip * puddle * 0.35;

          float distFade = smoothstep(38.0, 6.0, length(p));
          gl_FragColor = vec4(col * distFade, 0.96);
        }
      `,
      transparent: true
    });
    const streetMesh = new THREE.Mesh(streetGeo, _rainStreetMat);
    streetMesh.position.y = -3.2;
    g.add(streetMesh);

    // 6 Cozy Street Lamps lining left & right sidewalks
    [-2, -10, -18].forEach(z => {
      const lLamp = _makeStreetLamp(glowTex, -1);
      lLamp.position.set(-5.8, -3.2, z);
      g.add(lLamp);
      const rLamp = _makeStreetLamp(glowTex, 1);
      rLamp.position.set(5.8, -3.2, z);
      g.add(rLamp);
    });

    // Distant cozy building silhouettes with warm lit windows
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bH = 6 + (i % 3) * 2.5;
      const bMesh = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, bH, 4.5),
        new THREE.MeshStandardMaterial({ color: 0x090d18, roughness: 0.9 })
      );
      bMesh.position.set(side * (9.5 + (i % 2) * 2.5), -3.2 + bH * 0.5, -10 - i * 3.5);
      g.add(bMesh);
      // Warm cafe/apartment window glow
      const wMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 0.8),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x38bdf8 : 0xfdba74, transparent: true, opacity: 0.55, fog: false })
      );
      wMesh.position.set(bMesh.position.x - side * 2.26, -1.2 + (i % 2) * 1.4, bMesh.position.z);
      wMesh.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(wMesh);
    }

    // Soft tapered 3D raindrop particles (instead of harsh wireframe lines)
    const count = 900;
    _rainPos = new Float32Array(count * 3);
    _rainVel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      _rainPos[i * 3]     = (Math.random() - 0.5) * 30;
      _rainPos[i * 3 + 1] = -3.2 + Math.random() * 19;
      _rainPos[i * 3 + 2] = -20 + Math.random() * 26;
      _rainVel[i] = 0.26 + Math.random() * 0.22;
    }
    _rainGeo = new THREE.BufferGeometry();
    _rainGeo.setAttribute('position', new THREE.BufferAttribute(_rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      map: dropTex, color: 0xdbeafe, size: 0.72,
      transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
    });
    g.add(new THREE.Points(_rainGeo, rainMat));

    // Overhead storm clouds
    for (let i = 0; i < 7; i++) {
      const cMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.34, depthWrite: false, color: 0x334155, fog: false });
      const cMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), cMat);
      cMesh.position.set(-16 + i * 5.2, 5.5 + (i % 3) * 1.1, -18 - (i % 2) * 4);
      g.add(cMesh);
      _rainClouds.push({ mesh: cMesh, speed: 0.010 + (i % 3) * 0.004 });
    }
    return g;
  }

  function _buildMeadowGroup() {
    const g = new THREE.Group();
    const moonTex = _makeMoonTex();
    const glowTex = _makeGlowTex();
    const cloudTex = _makeCloudTex();

    // Realistic bright cratered Moon (fog: false so it stays crisp & luminous)
    _meadowMoon = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 56, 56),
      new THREE.MeshStandardMaterial({
        map: moonTex, bumpMap: moonTex, bumpScale: 0.11,
        roughness: 0.78, metalness: 0.05, emissive: 0x94a3b8, emissiveIntensity: 0.68, fog: false
      })
    );
    _meadowMoon.position.set(-4.2, 4.4, -18);
    g.add(_meadowMoon);

    _meadowHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xe0f2fe, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    _meadowHalo.position.copy(_meadowMoon.position);
    _meadowHalo.scale.set(14, 14, 1);
    g.add(_meadowHalo);

    // Night sky starfield + Milky Way band
    const starN = 1400;
    const sPos = new Float32Array(starN * 3), sCol = new Float32Array(starN * 3);
    for (let i = 0; i < starN; i++) {
      const inBand = i < 750;
      const x = (Math.random() - 0.5) * 65;
      const y = inBand ? (2.5 + x * 0.18 + (Math.random() - 0.5) * 6.5) : (0.5 + Math.random() * 24);
      const z = -22 - Math.random() * 22;
      sPos[i * 3] = x; sPos[i * 3 + 1] = y; sPos[i * 3 + 2] = z;
      const b = 0.65 + Math.random() * 0.35;
      sCol[i * 3] = b * 0.9; sCol[i * 3 + 1] = b * 0.95; sCol[i * 3 + 2] = b;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    g.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0.85 })));

    // Drifting volumetric night clouds
    for (let i = 0; i < 7; i++) {
      const cMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.28, depthWrite: false, color: 0x94a3b8 });
      const cMesh = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), cMat);
      cMesh.position.set(-18 + i * 6.0, 3.2 + (i % 3) * 1.4, -15 - (i % 2) * 2);
      g.add(cMesh);
      _meadowClouds.push({ mesh: cMesh, speed: 0.008 + (i % 3) * 0.004 });
    }

    // Rolling dark meadow ground plane
    const hillGeo = new THREE.PlaneGeometry(54, 34, 40, 24);
    hillGeo.rotateX(-Math.PI / 2);
    const hPos = hillGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      const hx = hPos.getX(i), hz = hPos.getZ(i);
      hPos.setY(i, Math.sin(hx * 0.14) * Math.cos(hz * 0.16) * 0.65);
    }
    hillGeo.computeVertexNormals();
    const hillMesh = new THREE.Mesh(hillGeo, new THREE.MeshStandardMaterial({ color: 0x06120c, roughness: 0.95, metalness: 0.05 }));
    hillMesh.position.set(0, -3.2, -7);
    g.add(hillMesh);

    // GPU-animated 3,600 swaying 3D grass blades (InstancedBufferGeometry + ShaderMaterial)
    const bladeGeo = new THREE.PlaneGeometry(0.08, 1.15, 1, 4);
    bladeGeo.translate(0, 0.575, 0);
    const instCount = 3600;
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = bladeGeo.index;
    instGeo.attributes.position = bladeGeo.attributes.position;
    instGeo.attributes.uv = bladeGeo.attributes.uv;

    const offsets = new Float32Array(instCount * 3);
    const scales = new Float32Array(instCount);
    const phases = new Float32Array(instCount);
    for (let i = 0; i < instCount; i++) {
      const gx = (Math.random() - 0.5) * 32;
      const gz = -18 + Math.random() * 21;
      const gy = -3.2 + Math.sin(gx * 0.14) * Math.cos((gz + 7) * 0.16) * 0.65;
      offsets[i * 3] = gx; offsets[i * 3 + 1] = gy; offsets[i * 3 + 2] = gz;
      scales[i] = 0.65 + Math.random() * 0.75;
      phases[i] = Math.random() * Math.PI * 2;
    }
    instGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    instGeo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1));
    instGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));

    _meadowGrassMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uCol1: { value: new THREE.Color(0x38bdf8) },
        uCol2: { value: new THREE.Color(0x10b981) }
      },
      vertexShader: `
        attribute vec3 aOffset;
        attribute float aScale;
        attribute float aPhase;
        uniform float uTime;
        uniform float uBeat;
        varying float vH;
        void main() {
          vH = uv.y;
          vec3 pos = position;
          pos.x *= (1.0 - uv.y * 0.85);
          pos.y *= aScale;
          float gust = sin(uTime * 1.6 + aOffset.x * 0.35 + aOffset.z * 0.25 + aPhase) * (0.22 + uBeat * 0.22);
          pos.x += gust * uv.y * uv.y;
          pos.z += cos(uTime * 1.1 + aPhase) * 0.08 * uv.y * uv.y;
          pos += aOffset;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uCol1;
        uniform vec3 uCol2;
        varying float vH;
        void main() {
          vec3 base = mix(vec3(0.02, 0.06, 0.04), uCol2 * 0.45, vH);
          vec3 tip  = mix(base, uCol1 * 0.85, pow(vH, 2.2));
          gl_FragColor = vec4(tip, 0.88);
        }
      `,
      side: THREE.DoubleSide,
      transparent: true
    });
    g.add(new THREE.Mesh(instGeo, _meadowGrassMat));

    // Floating meadow fireflies
    const ffN = 120;
    const ffPos = new Float32Array(ffN * 3);
    for (let i = 0; i < ffN; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 24;
      ffPos[i * 3 + 1] = -2.6 + Math.random() * 3.2;
      ffPos[i * 3 + 2] = -12 + Math.random() * 14;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    _meadowFireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ map: glowTex, color: 0xfef08a, size: 0.24, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(_meadowFireflies);
    return g;
  }

  function _buildGalaxyGroup() {
    const g = new THREE.Group();
    const glowTex = _makeGlowTex();
    const moonTex = _makeMoonTex();
    const planetTex = _makePlanetTex();
    const ringTex = _makeRingTex();

    // 5,500-star 3D Logarithmic Spiral Milky Way
    const count = 5500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cCore = new THREE.Color(0xfef3c7), cArm1 = new THREE.Color(0x38bdf8), cArm2 = new THREE.Color(0xa855f7);
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.35) * 16;
      const arm = (i % 4) * (Math.PI * 0.5);
      const spin = r * 0.52;
      const scatter = (Math.random() - 0.5) * (0.45 + r * 0.14);
      const ang = arm + spin + scatter;
      pos[i * 3] = Math.cos(ang) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (1.2 / (1 + r * 0.25));
      pos[i * 3 + 2] = Math.sin(ang) * r;
      const mixC = r < 4 ? cCore.clone().lerp(cArm1, r / 4) : cArm1.clone().lerp(cArm2, (r - 4) / 12);
      col[i * 3] = mixC.r; col[i * 3 + 1] = mixC.g; col[i * 3 + 2] = mixC.b;
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    gGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    _galaxySpiral = new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false }));
    _galaxySpiral.rotation.x = 0.55;
    _galaxySpiral.position.set(0, 1.0, -14);
    g.add(_galaxySpiral);

    _galaxyGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfde68a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
    _galaxyGlow.position.set(0, 1.0, -14);
    _galaxyGlow.scale.set(12, 7, 1);
    g.add(_galaxyGlow);

    // Banded Gas Giant Planet + Cassini Rings
    _galaxyPlanet = new THREE.Mesh(
      new THREE.SphereGeometry(2.0, 56, 56),
      new THREE.MeshStandardMaterial({ map: planetTex, roughness: 0.65, metalness: 0.1 })
    );
    _galaxyPlanet.position.set(4.5, -0.4, -8);
    g.add(_galaxyPlanet);

    const rGeo = new THREE.RingGeometry(2.6, 4.7, 80);
    rGeo.rotateX(Math.PI / 2 - 0.35);
    _galaxyRing = new THREE.Mesh(rGeo, new THREE.MeshBasicMaterial({ map: ringTex, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }));
    _galaxyRing.position.copy(_galaxyPlanet.position);
    _galaxyRing.rotation.z = 0.28;
    g.add(_galaxyRing);

    // Orbiting Cratered Moon
    _galaxyMoon = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 32, 32),
      new THREE.MeshStandardMaterial({ map: moonTex, bumpMap: moonTex, bumpScale: 0.05, roughness: 0.85 })
    );
    g.add(_galaxyMoon);
    return g;
  }

  function _makeFishingBoat(glowTex) {
    const boat = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x241913, roughness: 0.78, metalness: 0.12 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.65, metalness: 0.15 });
    // Sculpted curved boat hull using LatheGeometry (smooth tapered bow & stern)
    const pts = [
      new THREE.Vector2(0.01, -1.35),
      new THREE.Vector2(0.22, -1.05),
      new THREE.Vector2(0.42, -0.35),
      new THREE.Vector2(0.44,  0.35),
      new THREE.Vector2(0.26,  1.05),
      new THREE.Vector2(0.01,  1.42)
    ];
    const hullGeo = new THREE.LatheGeometry(pts, 18, 0, Math.PI);
    hullGeo.rotateZ(Math.PI / 2);
    hullGeo.rotateX(Math.PI);
    hullGeo.scale(1.0, 0.72, 0.78);
    const hull = new THREE.Mesh(hullGeo, woodMat);
    hull.position.y = 0.18;
    boat.add(hull);

    // Cabin + warm glowing amber cabin window
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.46), trimMat);
    cabin.position.set(-0.24, 0.34, 0);
    boat.add(cabin);
    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, fog: false })
    );
    win.position.set(-0.24, 0.36, 0.235);
    boat.add(win);

    // Curved bow lantern pole + warm hanging lantern
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.85, 8), woodMat);
    pole.position.set(1.02, 0.50, 0);
    pole.rotation.z = -0.24;
    boat.add(pole);

    const lanternBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
    );
    lanternBulb.position.set(1.14, 0.86, 0);
    boat.add(lanternBulb);

    const lanternHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xf59e0b, transparent: true, opacity: 0.94,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    lanternHalo.position.copy(lanternBulb.position);
    lanternHalo.scale.set(2.4, 2.4, 1);
    boat.add(lanternHalo);
    return { boat, lanternHalo };
  }

  function _buildHorizonGroup() {
    const g = new THREE.Group();
    const glowTex = _makeGlowTex();
    const cloudTex = _makeCloudTex();
    const moonTex = _makeMoonTex();

    // Atmospheric Sky Dome Shader
    _horizonSkyMat = new THREE.ShaderMaterial({
      uniforms: {
        uTop: { value: new THREE.Color(0x030712) },
        uHoriz: { value: new THREE.Color(0x38bdf8) }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHoriz;
        varying vec2 vUv;
        void main() {
          float h = pow(max(0.0, 1.0 - abs(vUv.y - 0.45) * 2.2), 2.0);
          vec3 col = mix(uTop, uHoriz * 0.65, h);
          gl_FragColor = vec4(col, 0.85);
        }
      `,
      side: THREE.BackSide, transparent: true, depthWrite: false, fog: false
    });
    g.add(new THREE.Mesh(new THREE.SphereGeometry(48, 32, 20), _horizonSkyMat));

    // Bright Detailed Horizon Moon / Sun Orb (fog: false so never grayed out)
    _horizonSun = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 48, 48),
      new THREE.MeshBasicMaterial({ map: moonTex, color: 0xfef9c3, fog: false })
    );
    _horizonSun.position.set(0, 0.6, -28);
    g.add(_horizonSun);

    _horizonSunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    _horizonSunHalo.position.copy(_horizonSun.position);
    _horizonSunHalo.scale.set(20, 20, 1);
    g.add(_horizonSunHalo);

    // Custom GLSL Reflective Ocean Water Shader (Fresnel sky reflection + Moon/Sun glitter path)
    const oceanGeo = new THREE.PlaneGeometry(84, 62, 72, 56);
    oceanGeo.rotateX(-Math.PI / 2);
    _horizonOceanMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:  { value: 0 },
        uBeat:  { value: 0 },
        uDeep:  { value: new THREE.Color(0x041e3a) },
        uHoriz: { value: new THREE.Color(0x38bdf8) },
        uSun:   { value: new THREE.Color(0xfef9c3) },
        uLampPos: { value: new THREE.Vector3(5.6, -1.6, -10.5) }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uBeat;
        varying vec3 vWorld;
        varying vec3 vNorm;
        void main() {
          vec3 p = position;
          float amp = 0.14 + uBeat * 0.14;
          float w1 = sin(p.x * 0.42 + uTime * 1.9) * cos(p.z * 0.36 - uTime * 1.5) * amp;
          float w2 = sin(p.x * 0.85 - uTime * 2.4 + p.z * 0.5) * (amp * 0.45);
          p.y += w1 + w2;
          float dx = cos(p.x * 0.42 + uTime * 1.9) * 0.42 * cos(p.z * 0.36 - uTime * 1.5) * amp
                   + cos(p.x * 0.85 - uTime * 2.4 + p.z * 0.5) * 0.85 * (amp * 0.45);
          float dz = -sin(p.x * 0.42 + uTime * 1.9) * sin(p.z * 0.36 - uTime * 1.5) * 0.36 * amp
                   + cos(p.x * 0.85 - uTime * 2.4 + p.z * 0.5) * 0.5 * (amp * 0.45);
          vNorm = normalize(vec3(-dx, 1.0, -dz));
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uDeep;
        uniform vec3 uHoriz;
        uniform vec3 uSun;
        uniform vec3 uLampPos;
        varying vec3 vWorld;
        varying vec3 vNorm;
        void main() {
          vec3 N = normalize(vNorm);
          vec3 V = normalize(cameraPosition - vWorld);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
          vec3 water = mix(uDeep, uHoriz * 0.72, clamp(fresnel * 1.15, 0.0, 0.92));

          // Sun / Moon reflection path across the waves
          vec3 L = normalize(vec3(0.0, 3.2, -28.0) - vWorld);
          vec3 R = reflect(-L, N);
          float specTight = pow(max(dot(R, V), 0.0), 64.0);
          float specWide  = pow(max(dot(R, V), 0.0), 10.0);
          water += uSun * specTight * 1.45 + uHoriz * specWide * 0.38;

          // Warm fishing boat lantern reflection on nearby ripples
          vec3 Lp = uLampPos - vWorld;
          float dLamp = length(Lp);
          vec3 RL = reflect(-normalize(Lp), N);
          float lampSpec = pow(max(dot(RL, V), 0.0), 28.0) * exp(-dLamp * 0.28);
          water += vec3(1.0, 0.68, 0.22) * (lampSpec * 1.35 + exp(-dLamp * 0.45) * 0.16);

          // Subtle wave crest foam highlight
          float crest = smoothstep(0.10, 0.26, vWorld.y + 2.5);
          water += uHoriz * crest * 0.22;

          // Distance horizon blend
          float distFade = smoothstep(42.0, 10.0, length(vWorld.xz));
          gl_FragColor = vec4(mix(uHoriz * 0.45, water, distFade), 0.94);
        }
      `,
      transparent: true
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, _horizonOceanMat);
    oceanMesh.position.set(0, -2.5, -14);
    g.add(oceanMesh);

    // One serene anchored fishing boat with a warm glowing lantern
    const fb = _makeFishingBoat(glowTex);
    _horizonBoat = fb.boat;
    _horizonLanternHalo = fb.lanternHalo;
    _horizonBoat.position.set(4.8, -2.38, -10.5);
    _horizonBoat.rotation.y = -0.35;
    g.add(_horizonBoat);

    // Drifting Lit Clouds (fog: false)
    for (let i = 0; i < 8; i++) {
      const cMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.42, depthWrite: false, color: 0xfdba74, fog: false });
      const cMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), cMat);
      cMesh.position.set(-20 + i * 5.8, 3.8 + (i % 3) * 1.2, -20 - (i % 2) * 3);
      g.add(cMesh);
      _horizonClouds.push({ mesh: cMesh, mat: cMat, speed: 0.01 + (i % 3) * 0.004 });
    }
    return g;
  }

  function _buildCrystalGroup() {
    const g = new THREE.Group();
    // 1. Iridescent Fresnel Dispersion Crystal Shell
    const geo = new THREE.IcosahedronGeometry(2.35, 3);
    _crystalMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uColor1: { value: new THREE.Color(0x38bdf8) },
        uColor2: { value: new THREE.Color(0xa855f7) },
        uAlpha: { value: 0.72 }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uBeat;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          float ripple = sin(position.x * 2.4 + uTime * 1.4) * cos(position.y * 2.4 - uTime * 1.1) * sin(position.z * 2.4 + uTime * 0.9);
          vec3 p = position + normal * ripple * (0.08 + uBeat * 0.16);
          vLocal = p;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vViewPos = -mv.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBeat;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform float uAlpha;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - abs(dot(N, V)), 2.4);
          float spec = pow(max(0.0, dot(reflect(-V, N), normalize(vec3(0.4, 0.7, 0.6)))), 18.0);
          float irid = 0.5 + 0.5 * sin(dot(vLocal, vec3(1.5, 2.0, -1.2)) + uTime * 0.8);
          vec3 spectral = mix(uColor1, uColor2, irid);
          vec3 col = spectral * (0.28 + fresnel * 1.45) + vec3(0.85, 0.95, 1.0) * (spec * 0.9 + fresnel * 0.35);
          col *= (1.0 + uBeat * 0.5);
          gl_FragColor = vec4(col, clamp((0.18 + fresnel * 0.72 + spec * 0.4) * uAlpha, 0.0, 0.95));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    _crystalOuter = new THREE.Mesh(geo, _crystalMat);
    g.add(_crystalOuter);

    const edges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.38, 1));
    _crystalWire = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }));
    g.add(_crystalWire);

    // 2. Inner Gyroid Plasma Core (TjardoOrtan/audio-reactive-shaders gyroidPulse)
    _crystalCoreMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uColor1: { value: new THREE.Color(0x38bdf8) },
        uColor2: { value: new THREE.Color(0xa855f7) }
      },
      vertexShader: `
        varying vec3 vPos;
        varying vec3 vNorm;
        void main() {
          vPos = position;
          vNorm = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBeat;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        varying vec3 vPos;
        varying vec3 vNorm;
        void main() {
          vec3 p = vPos * 3.2 + vec3(uTime * 0.4, -uTime * 0.3, uTime * 0.25);
          float gyroid = dot(sin(p), cos(p.yzx));
          float band = smoothstep(-0.3, 0.5, gyroid);
          vec3 col = mix(uColor2 * 0.45, mix(uColor1, vec3(1.0), 0.35), band);
          col += uColor1 * pow(max(0.0, 1.0 - abs(gyroid)), 4.0) * (0.7 + uBeat * 0.9);
          gl_FragColor = vec4(col, 0.92);
        }
      `
    });
    _crystalInner = new THREE.Mesh(new THREE.SphereGeometry(1.08, 48, 48), _crystalCoreMat);
    g.add(_crystalInner);

    // 3. Tilted Energy Rings + Soft Stardust Halo
    _crystalHalo1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.018, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending })
    );
    _crystalHalo1.rotation.x = 1.15;
    _crystalHalo2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.014, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending })
    );
    _crystalHalo2.rotation.x = -0.95;
    _crystalHalo2.rotation.y = 0.6;
    g.add(_crystalHalo1, _crystalHalo2);

    const pCount = 480;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = (i / pCount) * Math.PI * 2;
      const r = 3.2 + (Math.random() - 0.5) * 1.4;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 0.45;
      pPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    _crystalRingMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0x38bdf8) },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uSize: { value: 22.0 }
      },
      vertexShader: `
        uniform float uPixelRatio;
        uniform float uSize;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(uSize / max(1.0, -mv.z) * uPixelRatio, 1.5 * uPixelRatio, 8.0 * uPixelRatio);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.0, r);
          gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.4), soft * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    _crystalRing = new THREE.Points(pGeo, _crystalRingMat);
    _crystalRing.rotation.x = 0.38;
    g.add(_crystalRing);
    return g;
  }

  function _buildTerrainGroup() {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(68, 68, 96, 96);
    geo.rotateX(-Math.PI / 2);
    _terrainMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uKick: { value: 0 },
        uSnare: { value: 0 },
        uColor1: { value: new THREE.Color(0x38bdf8) },
        uColor2: { value: new THREE.Color(0xa855f7) },
        uAlpha: { value: 0.92 }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uScroll;
        uniform float uKick;
        uniform float uSnare;
        varying float vH;
        varying vec2 vWorldXZ;
        varying float vDist;
        void main() {
          vec3 p = position;
          float valley = 0.25 + pow(min(1.0, abs(p.x) / 14.0), 1.45) * 1.65;
          float wz = p.z - uScroll;
          float h = (sin(p.x * 0.24 + uTime * 0.45) * cos(wz * 0.22) * (1.25 + uKick * 1.15)
                   + sin(p.x * 0.52 - wz * 0.19) * (0.48 + uSnare * 0.55)
                   + cos(p.x * 0.12 + wz * 0.11) * 0.7) * valley;
          p.y += h;
          vH = h;
          vWorldXZ = vec2(p.x, wz);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform float uKick;
        uniform float uAlpha;
        varying float vH;
        varying vec2 vWorldXZ;
        varying float vDist;
        void main() {
          vec2 grid = abs(fract(vWorldXZ * 0.65 - 0.5) - 0.5);
          float lineX = 1.0 - smoothstep(0.015, 0.065, grid.x);
          float lineZ = 1.0 - smoothstep(0.015, 0.065, grid.y);
          float gridMask = max(lineX, lineZ);
          float contour = 1.0 - smoothstep(0.02, 0.14, abs(fract(vH * 1.4) - 0.5));
          vec3 baseCol = mix(vec3(0.02, 0.03, 0.09), uColor2 * 0.22, clamp(vH * 0.25, 0.0, 1.0));
          vec3 lineCol = mix(uColor1, uColor2, clamp(vH * 0.35 + 0.2, 0.0, 1.0));
          vec3 col = baseCol + lineCol * (gridMask * (0.75 + uKick * 0.5) + contour * 0.28);
          float fog = smoothstep(56.0, 16.0, vDist);
          gl_FragColor = vec4(col * fog, clamp((0.35 + gridMask * 0.65) * fog * uAlpha, 0.0, 0.96));
        }
      `,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide
    });
    const terrainMesh = new THREE.Mesh(geo, _terrainMat);
    terrainMesh.position.set(0, -3.1, -18);
    g.add(terrainMesh);

    // Synthwave Sliced Horizon Sun
    _terrainSunMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor1: { value: new THREE.Color(0x38bdf8) },
        uColor2: { value: new THREE.Color(0xf97316) },
        uBeat: { value: 0 },
        uAlpha: { value: 0.85 }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform float uBeat;
        uniform float uAlpha;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv - 0.5;
          float d = length(uv);
          float disc = smoothstep(0.36, 0.345, d);
          float halo = exp(-d * d * 12.0) * (0.45 + uBeat * 0.25);
          float scan = step(0.18, fract(vUv.y * 16.0)) + smoothstep(0.52, 0.72, vUv.y);
          float sunMask = disc * clamp(scan, 0.0, 1.0);
          vec3 col = mix(uColor2, uColor1, smoothstep(0.25, 0.75, vUv.y));
          gl_FragColor = vec4(col * (sunMask + halo), clamp((sunMask + halo * 0.6) * uAlpha, 0.0, 0.95));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sunPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), _terrainSunMat);
    sunPlane.position.set(0, 1.4, -44);
    g.add(sunPlane);
    return g;
  }

  function _buildTunnelGroup() {
    const g = new THREE.Group();
    // 1. Continuous Volumetric Vortex Wall (TjardoOrtan/audioVortex)
    const tubeGeo = new THREE.CylinderGeometry(5.6, 5.6, 48, 48, 32, true);
    tubeGeo.rotateX(Math.PI / 2);
    _tunnelTubeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uColor1: { value: new THREE.Color(0x38bdf8) },
        uColor2: { value: new THREE.Color(0xa855f7) },
        uAlpha: { value: 0.72 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vZ;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vZ = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBeat;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform float uAlpha;
        varying vec2 vUv;
        varying float vZ;
        void main() {
          float a = vUv.x * 6.2831853;
          float z = vUv.y * 12.0 - uTime * (1.8 + uBeat * 1.4);
          float swirl = sin(a * 4.0 + z * 0.65) * cos(a * 3.0 - z * 0.45);
          float vein = pow(0.5 + 0.5 * sin(a * 6.0 + swirl * 2.2 + uTime), 5.0);
          float ring = pow(0.5 + 0.5 * sin(z * 2.5), 8.0);
          vec3 col = mix(uColor2 * 0.35, uColor1, vein) + mix(uColor1, vec3(1.0), 0.4) * ring * 0.55;
          float depthFade = smoothstep(46.0, 14.0, vZ) * smoothstep(1.5, 6.0, vZ);
          gl_FragColor = vec4(col * (0.7 + uBeat * 0.5), clamp((0.18 + vein * 0.45 + ring * 0.35) * depthFade * uAlpha, 0.0, 0.85));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });
    const tube = new THREE.Mesh(tubeGeo, _tunnelTubeMat);
    tube.position.z = -18;
    g.add(tube);

    _tunnelRings.length = 0;
    for (let i = 0; i < 16; i++) {
      const geo = new THREE.TorusGeometry(3.6, 0.028, 8, 64);
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = -36 + i * 2.4;
      g.add(mesh);
      _tunnelRings.push({ mesh, mat });
    }

    const sCount = 700;
    const sPos = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.8 + Math.random() * 6.5;
      sPos[i * 3] = Math.cos(a) * r;
      sPos[i * 3 + 1] = Math.sin(a) * r;
      sPos[i * 3 + 2] = -36 + Math.random() * 40;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    _tunnelStarMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xffffff) },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      },
      vertexShader: `
        uniform float uPixelRatio;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(44.0 / max(1.0, -mv.z) * uPixelRatio, 1.5 * uPixelRatio, 9.0 * uPixelRatio);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.0, r);
          gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.5), soft * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    _tunnelStars = new THREE.Points(sGeo, _tunnelStarMat);
    g.add(_tunnelStars);
    return g;
  }

  function _buildMonolithGroup() {
    const g = new THREE.Group();
    _monoliths.length = 0;
    for (let i = 0; i < 12; i++) {
      const geo = new THREE.BoxGeometry(0.85, 4.2, 0.85);
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBeat: { value: 0 },
          uColor: { value: new THREE.Color(0x38bdf8) },
          uAlpha: { value: 0.65 },
          uPhase: { value: i * 0.7 }
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            vNormalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uBeat;
          uniform vec3 uColor;
          uniform float uAlpha;
          uniform float uPhase;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            float fresnel = pow(1.0 - abs(dot(normalize(vNormalView), normalize(vViewPos))), 2.2);
            float scan = pow(0.5 + 0.5 * sin(vUv.y * 8.0 - uTime * 2.0 + uPhase), 6.0);
            vec3 col = uColor * (0.18 + fresnel * 1.1 + scan * (0.45 + uBeat * 0.65));
            gl_FragColor = vec4(col, clamp((0.15 + fresnel * 0.65 + scan * 0.3) * uAlpha, 0.0, 0.9));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((i % 2 === 0 ? -1 : 1) * (3.5 + (i % 4) * 1.4), ((i % 3) - 1) * 1.1, -24 + i * 2.1);
      g.add(mesh);
      _monoliths.push({ mesh, mat, baseX: mesh.position.x, phase: i * 0.8 });
    }

    // 2 Volumetric Aurora Curtain Ribbons (pbakaus/radiant aurora-curtain)
    const makeCurtainMat = (phaseOff) => new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uColor1: { value: new THREE.Color(0x22d3ee) },
        uColor2: { value: new THREE.Color(0xa855f7) },
        uAlpha: { value: 0.78 },
        uPhaseOff: { value: phaseOff }
      },
      vertexShader: `
        uniform float uTime;
        uniform float uBeat;
        uniform float uPhaseOff;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float wave = sin(p.x * 0.28 + uTime * 0.7 + uPhaseOff) * (1.4 + uBeat * 0.8)
                     + cos(p.x * 0.55 - uTime * 0.5 + uPhaseOff) * 0.65;
          p.z += wave;
          p.y += sin(p.x * 0.22 + uTime * 0.4) * 0.45;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBeat;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform float uAlpha;
        uniform float uPhaseOff;
        varying vec2 vUv;
        void main() {
          float curtain = pow(0.5 + 0.5 * sin(vUv.x * 38.0 + sin(vUv.x * 9.0 + uTime * 0.6) * 2.5 + uTime * 0.8 + uPhaseOff), 2.5);
          float yFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.2, vUv.y);
          float xFade = sin(vUv.x * 3.14159265);
          vec3 col = mix(uColor1, uColor2, vUv.y * 0.8 + 0.2 * sin(vUv.x * 6.0 + uTime * 0.4));
          float alpha = curtain * yFade * xFade * (0.55 + uBeat * 0.45) * uAlpha;
          gl_FragColor = vec4(col * (1.1 + uBeat * 0.5), clamp(alpha, 0.0, 0.85));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });

    _ribbon1Mat = makeCurtainMat(0.0);
    _ribbon2Mat = makeCurtainMat(2.4);
    const rGeo = new THREE.PlaneGeometry(32, 6.5, 96, 12);
    const r1 = new THREE.Mesh(rGeo, _ribbon1Mat);
    r1.position.set(0, 1.1, -11);
    const r2 = new THREE.Mesh(rGeo, _ribbon2Mat);
    r2.position.set(0, 1.8, -16);
    g.add(r1, r2);
    return g;
  }

  function _getCharTex(ch) {
    const key = (ch || ' ').toUpperCase();
    if (_psCharTex[key]) return _psCharTex[key];
    const tex = _makeCanvasTex(128, 128, (cx, w, h) => {
      cx.fillStyle = '#ffffff';
      cx.fillRect(0, 0, w, h);
      cx.fillStyle = '#181922';
      cx.font = '900 88px "Outfit", "Montserrat", "Arial Black", sans-serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(key, w / 2, h / 2 + 4);
    });
    _psCharTex[key] = tex;
    return tex;
  }

  // Adapted from edankwan/The-Spirit (MIT License, Copyright (c) 2015 Edan Kwan)
  function _buildParticleLoveGroup() {
    const g = new THREE.Group();
    const SIZE = 128; // 16,384 GPU-simulated curl-noise particles (edankwan/The-Spirit)
    const AMOUNT = SIZE * SIZE;

    const data = new Float32Array(AMOUNT * 4);
    for (let i = 0; i < AMOUNT; i++) {
      const r = (0.4 + Math.random() * 0.6) * 8.5;
      const phi = (Math.random() - 0.5) * Math.PI;
      const theta = Math.random() * Math.PI * 2;
      data[i * 4]     = r * Math.cos(theta) * Math.cos(phi);
      data[i * 4 + 1] = r * Math.sin(phi);
      data[i * 4 + 2] = r * Math.sin(theta) * Math.cos(phi);
      data[i * 4 + 3] = Math.random();
    }
    const defTex = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
    defTex.minFilter = THREE.NearestFilter;
    defTex.magFilter = THREE.NearestFilter;
    defTex.needsUpdate = true;

    const rtOpts = {
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
      depthBuffer: false,
      stencilBuffer: false
    };
    _plRt1 = new THREE.WebGLRenderTarget(SIZE, SIZE, rtOpts);
    _plRt2 = new THREE.WebGLRenderTarget(SIZE, SIZE, rtOpts);

    _plSimScene = new THREE.Scene();
    _plSimCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    _plCopyMat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: defTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D uTex; varying vec2 vUv; void main(){ gl_FragColor = texture2D(uTex, vUv); }`
    });

    const NOISE_GLSL = `
      vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
      float mod289(float x){return x-floor(x*(1.0/289.0))*289.0;}
      vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
      float permute(float x){return mod289(((x*34.0)+1.0)*x);}
      vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
      float taylorInvSqrt(float r){return 1.79284291400159-0.85373472095314*r;}
      vec4 grad4(float j, vec4 ip){
        const vec4 ones=vec4(1.0,1.0,1.0,-1.0);
        vec4 p,s;
        p.xyz=floor(fract(vec3(j)*ip.xyz)*7.0)*ip.z-1.0;
        p.w=1.5-dot(abs(p.xyz),ones.xyz);
        s=vec4(lessThan(p,vec4(0.0)));
        p.xyz=p.xyz+(s.xyz*2.0-1.0)*s.www;
        return p;
      }
      #define F4 0.309016994374947451
      vec4 snoise4(vec4 v){
        const vec4 C=vec4(0.138196601125011,0.276393202250021,0.414589803375032,-0.447213595499958);
        vec4 i=floor(v+dot(v,vec4(F4)));
        vec4 x0=v-i+dot(i,C.xxxx);
        vec4 i0;
        vec3 isX=step(x0.yzw,x0.xxx);
        vec3 isYZ=step(x0.zww,x0.yyz);
        i0.x=isX.x+isX.y+isX.z;
        i0.yzw=1.0-isX;
        i0.y+=isYZ.x+isYZ.y;
        i0.zw+=1.0-isYZ.xy;
        i0.z+=isYZ.z;
        i0.w+=1.0-isYZ.z;
        vec4 i3=clamp(i0,0.0,1.0);
        vec4 i2=clamp(i0-1.0,0.0,1.0);
        vec4 i1=clamp(i0-2.0,0.0,1.0);
        vec4 x1=x0-i1+C.xxxx;
        vec4 x2=x0-i2+C.yyyy;
        vec4 x3=x0-i3+C.zzzz;
        vec4 x4=x0+C.wwww;
        i=mod289(i);
        float j0=permute(permute(permute(permute(i.w)+i.z)+i.y)+i.x);
        vec4 j1=permute(permute(permute(permute(i.w+vec4(i1.w,i2.w,i3.w,1.0))+i.z+vec4(i1.z,i2.z,i3.z,1.0))+i.y+vec4(i1.y,i2.y,i3.y,1.0))+i.x+vec4(i1.x,i2.x,i3.x,1.0));
        vec4 ip=vec4(1.0/294.0,1.0/49.0,1.0/7.0,0.0);
        vec4 p0=grad4(j0,ip), p1=grad4(j1.x,ip), p2=grad4(j1.y,ip), p3=grad4(j1.z,ip), p4=grad4(j1.w,ip);
        vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
        p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w; p4*=taylorInvSqrt(dot(p4,p4));
        vec3 values0=vec3(dot(p0,x0),dot(p1,x1),dot(p2,x2));
        vec2 values1=vec2(dot(p3,x3),dot(p4,x4));
        vec3 m0=max(0.5-vec3(dot(x0,x0),dot(x1,x1),dot(x2,x2)),0.0);
        vec2 m1=max(0.5-vec2(dot(x3,x3),dot(x4,x4)),0.0);
        vec3 temp0=-6.0*m0*m0*values0;
        vec2 temp1=-6.0*m1*m1*values1;
        vec3 mmm0=m0*m0*m0;
        vec2 mmm1=m1*m1*m1;
        float dx=temp0[0]*x0.x+temp0[1]*x1.x+temp0[2]*x2.x+temp1[0]*x3.x+temp1[1]*x4.x+mmm0[0]*p0.x+mmm0[1]*p1.x+mmm0[2]*p2.x+mmm1[0]*p3.x+mmm1[1]*p4.x;
        float dy=temp0[0]*x0.y+temp0[1]*x1.y+temp0[2]*x2.y+temp1[0]*x3.y+temp1[1]*x4.y+mmm0[0]*p0.y+mmm0[1]*p1.y+mmm0[2]*p2.y+mmm1[0]*p3.y+mmm1[1]*p4.y;
        float dz=temp0[0]*x0.z+temp0[1]*x1.z+temp0[2]*x2.z+temp1[0]*x3.z+temp1[1]*x4.z+mmm0[0]*p0.z+mmm0[1]*p1.z+mmm0[2]*p2.z+mmm1[0]*p3.z+mmm1[1]*p4.z;
        float dw=temp0[0]*x0.w+temp0[1]*x1.w+temp0[2]*x2.w+temp1[0]*x3.w+temp1[1]*x4.w+mmm0[0]*p0.w+mmm0[1]*p1.w+mmm0[2]*p2.w+mmm1[0]*p3.w+mmm1[1]*p4.w;
        return vec4(dx,dy,dz,dw)*49.0;
      }
      vec3 curl(in vec3 p, in float noiseTime, in float persistence){
        vec4 xD=vec4(0.0), yD=vec4(0.0), zD=vec4(0.0);
        for(int i=0;i<3;++i){
          float twoPowI=pow(2.0,float(i));
          float scale=0.5*twoPowI*pow(persistence,float(i));
          xD+=snoise4(vec4(p*twoPowI,noiseTime))*scale;
          yD+=snoise4(vec4((p+vec3(123.4,129845.6,-1239.1))*twoPowI,noiseTime))*scale;
          zD+=snoise4(vec4((p+vec3(-9519.0,9051.0,-123.0))*twoPowI,noiseTime))*scale;
        }
        return vec3(zD[1]-yD[2], xD[2]-zD[0], yD[0]-xD[1]);
      }
    `;

    _plPosMat = new THREE.ShaderMaterial({
      uniforms: {
        resolution: { value: new THREE.Vector2(SIZE, SIZE) },
        texturePosition: { value: null },
        textureDefaultPosition: { value: defTex },
        time: { value: 0 },
        speed: { value: 0.018 },
        dieSpeed: { value: 0.003 },
        radius: { value: 1.0 },
        curlSize: { value: 0.08 },
        attraction: { value: 0.25 },
        followPos: { value: new THREE.Vector3(0, 0, 0) }
      },
      vertexShader: `void main(){ gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec2 resolution;
        uniform sampler2D texturePosition;
        uniform sampler2D textureDefaultPosition;
        uniform float time;
        uniform float speed;
        uniform float dieSpeed;
        uniform float radius;
        uniform float curlSize;
        uniform float attraction;
        uniform vec3 followPos;
        ${NOISE_GLSL}
        void main() {
          vec2 uv = gl_FragCoord.xy / resolution.xy;
          vec4 posInfo = texture2D(texturePosition, uv);
          vec3 pos = posInfo.xyz;
          float life = posInfo.a - dieSpeed;
          if (life < 0.0) {
            vec4 defInfo = texture2D(textureDefaultPosition, uv);
            pos = defInfo.xyz * (0.48 + 0.06 * sin(time * 1.2)) * radius + followPos;
            life = 0.7 + fract(defInfo.w * 21.4131 + time * 0.15);
          } else {
            vec3 delta = followPos - pos;
            pos += delta * (0.004 + life * 0.006) * attraction * speed;
            pos += curl(pos * curlSize, time * 0.12, 0.08 + (1.0 - life) * 0.06) * speed * 0.9;
          }
          gl_FragColor = vec4(pos, life);
        }
      `
    });

    _plQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), _plCopyMat);
    _plSimScene.add(_plQuad);

    const pPos = new Float32Array(AMOUNT * 3);
    for (let i = 0; i < AMOUNT; i++) {
      pPos[i * 3]     = (i % SIZE + 0.5) / SIZE;
      pPos[i * 3 + 1] = (Math.floor(i / SIZE) + 0.5) / SIZE;
      pPos[i * 3 + 2] = 0;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));

    _plMat = new THREE.ShaderMaterial({
      uniforms: {
        texturePosition: { value: null },
        color1: { value: new THREE.Color(0x38bdf8) },
        color2: { value: new THREE.Color(0xa855f7) },
        uAlpha: { value: 1.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uBeat: { value: 0 }
      },
      vertexShader: `
        uniform sampler2D texturePosition;
        uniform float uPixelRatio;
        uniform float uBeat;
        varying float vLife;
        void main() {
          vec4 posInfo = texture2D(texturePosition, position.xy);
          vec4 mv = modelViewMatrix * vec4(posInfo.xyz, 1.0);
          vLife = posInfo.w;
          float lifeScale = smoothstep(0.0, 0.3, posInfo.w) * (0.7 + 0.3 * sin(posInfo.w * 3.14159));
          float sz = (52.0 + uBeat * 14.0) / max(1.0, length(mv.xyz)) * uPixelRatio * lifeScale;
          gl_PointSize = clamp(sz, 1.6 * uPixelRatio, 7.5 * uPixelRatio);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
        uniform float uAlpha;
        uniform float uBeat;
        varying float vLife;
        void main() {
          vec2 d = gl_PointCoord - 0.5;
          float r = length(d);
          if (r > 0.5) discard;
          float halo = smoothstep(0.5, 0.05, r);
          vec3 col = mix(color2, color1, smoothstep(0.0, 0.8, vLife));
          col += vec3(0.15, 0.2, 0.3) * smoothstep(0.3, 0.0, r) * uBeat * 0.3;
          float alpha = halo * 0.55 * uAlpha * smoothstep(0.0, 0.25, vLife);
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.7));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    _plPoints = new THREE.Points(pGeo, _plMat);
    _plPoints.position.set(0, 0, -2.5);
    _plPoints.frustumCulled = false;
    g.add(_plPoints);
    return g;
  }

  function _buildAureliaGroup() {
    const g = new THREE.Group();

    // 1. Parametric Bell Geometry (holtsetio/aurelia medusaBellFormula + medusaBellPattern)
    const AZ_SEG = 64, ZEN_SEG = 32;
    const bellPos = [], bellUv = [], bellZen = [], bellAz = [], bellIdx = [];
    for (let z = 0; z <= ZEN_SEG; z++) {
      const zenith = z / ZEN_SEG;
      for (let a = 0; a <= AZ_SEG; a++) {
        const azimuth = (a / AZ_SEG) * Math.PI * 2;
        bellPos.push(0, 0, 0);
        bellUv.push(Math.sin(azimuth) * zenith, Math.cos(azimuth) * zenith);
        bellZen.push(zenith);
        bellAz.push(azimuth);
      }
    }
    for (let z = 0; z < ZEN_SEG; z++) {
      for (let a = 0; a < AZ_SEG; a++) {
        const i0 = z * (AZ_SEG + 1) + a;
        const i1 = i0 + 1;
        const i2 = i0 + (AZ_SEG + 1);
        const i3 = i2 + 1;
        bellIdx.push(i0, i2, i1, i1, i2, i3);
      }
    }
    const bellGeo = new THREE.BufferGeometry();
    bellGeo.setAttribute('position', new THREE.Float32BufferAttribute(bellPos, 3));
    bellGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bellUv, 2));
    bellGeo.setAttribute('aZenith', new THREE.Float32BufferAttribute(bellZen, 1));
    bellGeo.setAttribute('aAzimuth', new THREE.Float32BufferAttribute(bellAz, 1));
    bellGeo.setIndex(bellIdx);

    const BELL_POS_GLSL = `
      vec3 getBellPos(float phase, float zenith, float azimuth, float t) {
        float modZen = zenith * (0.92 + 0.05 * sin(azimuth * 3.0 + t * 0.7));
        float modPhase = phase - mix(0.0, modZen * 0.95, modZen) + 1.5707963;
        float riffles = mix(1.0, sin(azimuth * 16.0 + 1.5707963) * 0.025 + 1.0, smoothstep(0.5, 1.0, zenith));
        float xr = (sin(modPhase) * 0.3 + 1.3) * riffles;
        float polarAngle = (sin(modPhase + 3.0) * 0.15 + 0.5) * modZen * 3.14159265;
        float r = sin(polarAngle) * xr;
        float y = cos(polarAngle);
        return vec3(sin(azimuth) * r, y, cos(azimuth) * r);
      }
    `;

    // 2. 4 Ruffled Oral Arms Geometry (holtsetio/aurelia medusaOralArms)
    const ARMS_NUM = 4, ARM_LEN = 26, ARM_W = 5;
    const armPos = [], armUv = [], armMeta = [], armIdx = [];
    for (let i = 0; i < ARMS_NUM; i++) {
      const baseAz = (i / ARMS_NUM) * Math.PI * 2;
      const baseVert = armPos.length / 3;
      for (let y = 0; y < ARM_LEN; y++) {
        const ty = y / (ARM_LEN - 1);
        for (let x = 0; x < ARM_W; x++) {
          const tx = x / (ARM_W - 1);
          armPos.push(0, 0, 0);
          armUv.push(tx, ty);
          armMeta.push(baseAz, ty, tx - 0.5, i);
        }
      }
      for (let y = 0; y < ARM_LEN - 1; y++) {
        for (let x = 0; x < ARM_W - 1; x++) {
          const v0 = baseVert + y * ARM_W + x;
          const v1 = v0 + 1;
          const v2 = v0 + ARM_W;
          const v3 = v2 + 1;
          armIdx.push(v0, v2, v1, v1, v2, v3);
        }
      }
    }
    const armGeo = new THREE.BufferGeometry();
    armGeo.setAttribute('position', new THREE.Float32BufferAttribute(armPos, 3));
    armGeo.setAttribute('uv', new THREE.Float32BufferAttribute(armUv, 2));
    armGeo.setAttribute('aMeta', new THREE.Float32BufferAttribute(armMeta, 4));
    armGeo.setIndex(armIdx);

    // 3. 20 Trailing Tentacles Geometry (holtsetio/aurelia medusaTentacles)
    const TENT_NUM = 20, TENT_SEG = 22;
    const tentPos = [], tentMeta = [];
    for (let i = 0; i < TENT_NUM; i++) {
      const az = (i / TENT_NUM) * Math.PI * 2 + (Math.sin(i * 7.3) * 0.06);
      const lenScale = 0.85 + 0.35 * ((i * 37) % 10) / 10;
      for (let s = 0; s < TENT_SEG - 1; s++) {
        const t0 = s / (TENT_SEG - 1);
        const t1 = (s + 1) / (TENT_SEG - 1);
        tentPos.push(0, 0, 0, 0, 0, 0);
        tentMeta.push(az, t0, lenScale, i, az, t1, lenScale, i);
      }
    }
    const tentGeo = new THREE.BufferGeometry();
    tentGeo.setAttribute('position', new THREE.Float32BufferAttribute(tentPos, 3));
    tentGeo.setAttribute('aMeta', new THREE.Float32BufferAttribute(tentMeta, 4));

    const medusaConfigs = [
      { pos: [0.0,  0.1, -2.0], scale: 1.05, phaseOff: 0.0,  speed: 1.00, tilt: [0.22, 0.0, -0.14] },
      { pos: [-4.2, -1.2, -5.8], scale: 0.72, phaseOff: 1.8,  speed: 0.88, tilt: [0.35, 0.4, 0.25] },
      { pos: [4.5,  1.4, -6.5], scale: 0.65, phaseOff: 3.4,  speed: 1.12, tilt: [-0.25, -0.3, -0.32] },
      { pos: [-2.8, 2.3, -9.5], scale: 0.50, phaseOff: 5.1,  speed: 0.94, tilt: [0.18, 0.2, -0.28] },
      { pos: [3.2, -2.1, -9.0], scale: 0.54, phaseOff: 2.7,  speed: 1.05, tilt: [0.28, -0.4, 0.20] }
    ];

    _aureliaMedusae.length = 0;
    medusaConfigs.forEach((cfg, idx) => {
      const mGroup = new THREE.Group();
      mGroup.position.set(...cfg.pos);
      mGroup.scale.setScalar(cfg.scale);
      mGroup.rotation.set(...cfg.tilt);

      const bellMat = new THREE.ShaderMaterial({
        uniforms: {
          uPhase: { value: cfg.phaseOff },
          uTime: { value: 0 },
          uCharge: { value: 0 },
          uColor1: { value: new THREE.Color(0x38bdf8) },
          uColor2: { value: new THREE.Color(0xf97316) },
          uAlpha: { value: 0.88 }
        },
        vertexShader: `
          attribute float aZenith;
          attribute float aAzimuth;
          uniform float uPhase;
          uniform float uTime;
          varying vec2 vUv;
          varying float vZenith;
          varying float vAzimuth;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          varying vec3 vLocalPos;
          ${BELL_POS_GLSL}
          void main() {
            vUv = uv;
            vZenith = aZenith;
            vAzimuth = aAzimuth;
            vec3 p = getBellPos(uPhase, aZenith, aAzimuth, uTime);
            vec3 pZ = getBellPos(uPhase, min(1.0, aZenith + 0.01), aAzimuth, uTime);
            vec3 pA = getBellPos(uPhase, aZenith, aAzimuth + 0.01, uTime);
            vec3 n = normalize(cross(pZ - p, pA - p));
            vLocalPos = p;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vViewPos = -mv.xyz;
            vNormalView = normalize(normalMatrix * n);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uPhase;
          uniform float uTime;
          uniform float uCharge;
          uniform vec3 uColor1;
          uniform vec3 uColor2;
          uniform float uAlpha;
          varying vec2 vUv;
          varying float vZenith;
          varying float vAzimuth;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          varying vec3 vLocalPos;
          void main() {
            vec3 viewDir = normalize(vViewPos);
            float fresnel = pow(1.0 - abs(dot(normalize(vNormalView), viewDir)), 2.2);
            // 4-fold Aurelia gonad/canal pattern + margin glow
            float a = abs(mod((vAzimuth / 3.14159265) * 4.0, 0.5) - 0.25);
            float canalFade = smoothstep(0.18, 0.30, vZenith) * (1.0 - smoothstep(0.65, 0.92, vZenith));
            float canal = (1.0 - smoothstep(0.02, 0.08, a)) * canalFade;
            float innerRing = (1.0 - smoothstep(0.15, 0.26, abs(vZenith - 0.34))) * (0.55 + 0.45 * cos(vAzimuth * 4.0));
            float marginGlow = smoothstep(0.76, 1.0, vZenith);
            float pulseWave = pow(sin(uPhase + vLocalPos.y * 2.2) * 0.5 + 0.5, 6.0);
            vec3 coreCol = mix(vec3(0.75, 0.92, 1.0), uColor1, 0.55);
            vec3 bioCol = mix(vec3(1.0, 0.42, 0.18), uColor2, 0.5);
            vec3 col = mix(coreCol * 0.35, bioCol, clamp(canal * 0.9 + innerRing * 0.75, 0.0, 1.0));
            col += coreCol * (fresnel * 1.15 + marginGlow * 0.85);
            col += bioCol * pulseWave * (0.45 + uCharge * 1.1) * (0.4 + 0.6 * canal + marginGlow);
            float alpha = clamp((0.16 + fresnel * 0.58 + canal * 0.42 + innerRing * 0.35 + marginGlow * 0.45) * uAlpha, 0.0, 0.95);
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });

      const armMat = new THREE.ShaderMaterial({
        uniforms: {
          uPhase: { value: cfg.phaseOff },
          uTime: { value: 0 },
          uCharge: { value: 0 },
          uColor1: { value: new THREE.Color(0x38bdf8) },
          uColor2: { value: new THREE.Color(0xf97316) },
          uAlpha: { value: 0.72 }
        },
        vertexShader: `
          attribute vec4 aMeta; // baseAz, ty, txCentered, armIdx
          uniform float uPhase;
          uniform float uTime;
          varying vec2 vUv;
          varying float vTy;
          varying float vEdge;
          void main() {
            vUv = uv;
            vTy = aMeta.y;
            vEdge = abs(aMeta.z) * 2.0;
            float az = aMeta.x;
            float ty = aMeta.y;
            float lag = uPhase - ty * 2.6;
            float width = (0.28 * (1.0 - ty * 0.72)) * (1.0 + 0.25 * sin(ty * 18.0 - uTime * 2.5));
            float sway = sin(lag + aMeta.w * 1.57) * 0.32 * ty;
            float r = 0.22 + ty * 0.16 + sway * 0.35;
            vec3 center = vec3(sin(az) * r, 0.18 - ty * 2.75 - 0.12 * sin(lag), cos(az) * r);
            vec3 tangent = vec3(cos(az), 0.0, -sin(az));
            vec3 ruffle = normalize(vec3(sin(az), 0.0, cos(az))) * sin(ty * 24.0 - uTime * 3.0 + aMeta.w) * 0.09 * vEdge;
            vec3 p = center + tangent * (aMeta.z * width * 2.0) + ruffle;
            p.x += sin(uTime * 1.1 + ty * 4.0 + aMeta.w) * 0.16 * ty;
            p.z += cos(uTime * 0.9 + ty * 3.5 + aMeta.w) * 0.16 * ty;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uCharge;
          uniform vec3 uColor1;
          uniform vec3 uColor2;
          uniform float uAlpha;
          varying vec2 vUv;
          varying float vTy;
          varying float vEdge;
          void main() {
            float fade = (1.0 - smoothstep(0.65, 1.0, vTy)) * smoothstep(0.0, 0.08, vTy);
            float ruffleGlow = pow(vEdge, 1.6);
            vec3 col = mix(uColor2, vec3(0.88, 0.92, 1.0), 0.45 + 0.45 * ruffleGlow);
            col += uColor1 * (0.35 + uCharge * 0.65) * ruffleGlow;
            gl_FragColor = vec4(col, fade * (0.28 + 0.55 * ruffleGlow) * uAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });

      const tentMat = new THREE.ShaderMaterial({
        uniforms: {
          uPhase: { value: cfg.phaseOff },
          uTime: { value: 0 },
          uCharge: { value: 0 },
          uColor1: { value: new THREE.Color(0x38bdf8) },
          uAlpha: { value: 0.62 }
        },
        vertexShader: `
          attribute vec4 aMeta; // az, tSeg, lenScale, idx
          uniform float uPhase;
          uniform float uTime;
          varying float vT;
          ${BELL_POS_GLSL}
          void main() {
            vT = aMeta.y;
            float az = aMeta.x;
            float tSeg = aMeta.y;
            vec3 anchor = getBellPos(uPhase, 0.98, az, uTime);
            float lag = uPhase - tSeg * 3.2;
            float drift = sin(lag + aMeta.w * 0.7) * 0.35 * tSeg + sin(uTime * 0.85 + tSeg * 5.0 + aMeta.w) * 0.22 * tSeg;
            vec3 p = anchor;
            p.y -= tSeg * 3.4 * aMeta.z;
            p.x += sin(az) * drift + cos(uTime * 0.7 + aMeta.w) * 0.14 * tSeg;
            p.z += cos(az) * drift + sin(uTime * 0.6 + aMeta.w) * 0.14 * tSeg;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uCharge;
          uniform vec3 uColor1;
          uniform float uAlpha;
          varying float vT;
          void main() {
            float fade = (1.0 - smoothstep(0.3, 1.0, vT));
            vec3 col = mix(uColor1, vec3(0.85, 0.95, 1.0), 0.5 + 0.3 * (1.0 - vT));
            gl_FragColor = vec4(col * (1.0 + uCharge * 0.6), fade * uAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      const bellMesh = new THREE.Mesh(bellGeo, bellMat);
      bellMesh.frustumCulled = false;
      const armMesh = new THREE.Mesh(armGeo, armMat);
      armMesh.frustumCulled = false;
      const tentLines = new THREE.LineSegments(tentGeo, tentMat);
      tentLines.frustumCulled = false;

      mGroup.add(bellMesh, armMesh, tentLines);
      g.add(mGroup);
      _aureliaMedusae.push({
        group: mGroup,
        bellMat,
        armMat,
        tentMat,
        basePos: cfg.pos,
        baseScale: cfg.scale,
        baseTilt: cfg.tilt,
        phase: cfg.phaseOff,
        speed: cfg.speed,
        seed: idx * 1.91
      });
    });

    // 4. Bioluminescent Plankton (holtsetio/aurelia plankton.js)
    const PLANKTON_N = 1200;
    const plkPos = new Float32Array(PLANKTON_N * 3);
    const plkSeed = new Float32Array(PLANKTON_N);
    for (let i = 0; i < PLANKTON_N; i++) {
      plkPos[i * 3]     = (Math.random() - 0.5) * 24;
      plkPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      plkPos[i * 3 + 2] = -14 + Math.random() * 18;
      plkSeed[i] = Math.random() * 100;
    }
    const plkGeo = new THREE.BufferGeometry();
    plkGeo.setAttribute('position', new THREE.BufferAttribute(plkPos, 3));
    plkGeo.setAttribute('aSeed', new THREE.BufferAttribute(plkSeed, 1));
    _aureliaPlanktonMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x38bdf8) },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uBeat: { value: 0 }
      },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uBeat;
        varying float vFlicker;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.25 + aSeed) * 0.65;
          p.y += mod(uTime * 0.18 + aSeed, 16.0) - 8.0 - position.y * 0.3;
          p.z += cos(uTime * 0.22 + aSeed * 1.3) * 0.55;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vFlicker = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 2.2 + aSeed * 3.7));
          gl_PointSize = clamp((38.0 + uBeat * 18.0) / max(1.0, -mv.z) * uPixelRatio, 1.5 * uPixelRatio, 8.0 * uPixelRatio);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vFlicker;
        void main() {
          float r = length(gl_PointCoord - 0.5);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.0, r);
          gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.4), soft * vFlicker * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const plkPts = new THREE.Points(plkGeo, _aureliaPlanktonMat);
    plkPts.frustumCulled = false;
    g.add(plkPts);

    // 5. Underwater Volumetric Godrays (holtsetio/aurelia godrays.js)
    _aureliaGodraysMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x38bdf8) },
        uBeat: { value: 0 }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uBeat;
        varying vec2 vUv;
        void main() {
          float xFade = sin(vUv.x * 3.14159265);
          float yFade = pow(vUv.y, 1.4) * smoothstep(0.0, 0.25, vUv.y);
          float shimmer = 0.7 + 0.3 * sin(vUv.x * 12.0 + uTime * 0.8);
          float alpha = xFade * yFade * shimmer * (0.085 + uBeat * 0.045);
          gl_FragColor = vec4(mix(vec3(0.4, 0.85, 1.0), uColor, 0.45), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    for (let i = 0; i < 6; i++) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.8 + (i % 3) * 1.4, 22), _aureliaGodraysMat);
      ray.position.set(-7.5 + i * 3.0, 3.2, -6.5 - (i % 2) * 3.5);
      ray.rotation.z = -0.28 + (i % 3) * 0.04;
      g.add(ray);
    }

    return g;
  }

  function _buildPlainSightGroup() {
    const g = new THREE.Group();
    g.rotation.z = 0.085; // subtle architectural counter-clockwise tilt

    const base = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 30),
      new THREE.MeshStandardMaterial({ color: 0x24211e, roughness: 0.95, metalness: 0.04 })
    );
    base.rotation.x = -Math.PI / 2;
    base.position.y = -0.01;
    base.receiveShadow = true;
    g.add(base);

    _psDirLight = new THREE.DirectionalLight(0xfff7ed, 2.5);
    _psDirLight.position.set(-10, 16, 8);
    _psDirLight.castShadow = true;
    _psDirLight.shadow.mapSize.width = 1024;
    _psDirLight.shadow.mapSize.height = 1024;
    _psDirLight.shadow.camera.near = 2;
    _psDirLight.shadow.camera.far = 42;
    _psDirLight.shadow.camera.left = -13;
    _psDirLight.shadow.camera.right = 13;
    _psDirLight.shadow.camera.top = 10;
    _psDirLight.shadow.camera.bottom = -10;
    g.add(_psDirLight);

    const boxGeo = new THREE.BoxGeometry(0.90, 1.0, 0.90);
    const sideMatBase = new THREE.MeshStandardMaterial({ color: 0xb8b0a4, roughness: 0.82, metalness: 0.04 });
    for (let r = 0; r < PS_ROWS; r++) {
      for (let c = 0; c < PS_COLS; c++) {
        const ch = PS_FILLER[(r * 7 + c * 11 + r * c * 3) % PS_FILLER.length];
        const topMat = new THREE.MeshStandardMaterial({
          map: _getCharTex(ch),
          color: 0xe4ddd3, // warm bone-stone architectural matrix like Plain Sight
          roughness: 0.78,
          metalness: 0.04
        });
        const sideMat = sideMatBase.clone();
        const mesh = new THREE.Mesh(boxGeo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
        mesh.position.set((c - (PS_COLS - 1) * 0.5) * 0.95, 0.08, (r - (PS_ROWS - 1) * 0.5) * 0.95);
        mesh.scale.y = 0.16;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        g.add(mesh);
        _psTiles.push({
          mesh, topMat, sideMat,
          r, c,
          fillerCh: ch,
          curH: 0.16,
          wordIdx: -1
        });
      }
    }
    return g;
  }

  function setPlainSightState(active, lineIdx, lineWords, activeWordIdxInLine) {
    _psActive = !!active;
    if (!_psActive || !_psTiles.length) return;
    if (lineIdx !== _psLastLineIdx) {
      _psLastLineIdx = lineIdx;
      _psWordMap.clear();
      // Reset all tiles to varied uppercase filler letters (coprime hash, never repeats W-J-W-J)
      _psTiles.forEach((tile, idx) => {
        const ch = PS_FILLER[(tile.r * 7 + tile.c * 11 + idx * 17 + Math.max(0, lineIdx) * 5) % PS_FILLER.length];
        tile.wordIdx = -1;
        tile.topMat.map = _getCharTex(ch);
        tile.topMat.needsUpdate = true;
      });
      // Lay out current line's words across center rows (rows 2..6)
      const words = (lineWords || []).slice(0, 12);
      const rows = [];
      let curRow = [], curLen = 0;
      words.forEach((w, wIdx) => {
        const clean = String(w || '').toUpperCase().replace(/[^A-Z0-9']/g, '');
        if (!clean.length) return;
        const need = clean.length + (curRow.length ? 1 : 0);
        if (curRow.length && curLen + need > PS_COLS - 2) {
          rows.push(curRow);
          curRow = []; curLen = 0;
        }
        curRow.push({ text: clean.slice(0, PS_COLS - 2), wIdx });
        curLen += clean.length + (curRow.length > 1 ? 1 : 0);
      });
      if (curRow.length) rows.push(curRow);

      const startRow = Math.max(1, Math.floor((PS_ROWS - rows.length) * 0.5));
      rows.slice(0, PS_ROWS - 2).forEach((rowItems, rOff) => {
        const r = startRow + rOff;
        const totalChars = rowItems.reduce((acc, it) => acc + it.text.length, 0) + Math.max(0, rowItems.length - 1);
        let c = Math.max(1, Math.floor((PS_COLS - totalChars) * 0.5));
        rowItems.forEach((it) => {
          for (let k = 0; k < it.text.length && c < PS_COLS; k++) {
            const tile = _psTiles[r * PS_COLS + c];
            if (tile) {
              tile.wordIdx = it.wIdx;
              tile.topMat.map = _getCharTex(it.text[k]);
              tile.topMat.needsUpdate = true;
            }
            c++;
          }
          c++; // 1-cell space between words
        });
      });
    }
    _psWordMap.set('active', activeWordIdxInLine);
  }

  function init(c) {
    canvas = c;
    if (!canvas || !window.THREE) return false;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.setClearColor(0x000000, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x030612, 0.032);

      // Procedural PMREM Sky Environment Map so all PBR wet/metallic/glass surfaces reflect sky & moon
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x091326);
        const eLight1 = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 16), new THREE.MeshBasicMaterial({ color: 0xbae6fd }));
        eLight1.position.set(0, 8, -12);
        const eLight2 = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        eLight2.position.set(-10, 3, 6);
        envScene.add(eLight1, eLight2);
        scene.environment = pmrem.fromScene(envScene, 0.04).texture;
        pmrem.dispose();
      } catch (_) {}

      camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
      camera.position.set(0, 0.6, 8.5);

      _ambLight = new THREE.AmbientLight(0xffffff, 0.45);
      _light1 = new THREE.PointLight(0x38bdf8, 4.5, 45);
      _light1.position.set(-6, 4, 4);
      _light2 = new THREE.PointLight(0xa855f7, 4.0, 45);
      _light2.position.set(6, 3, -4);
      _flashLight = new THREE.PointLight(0xe2e8f0, 0, 70);
      _flashLight.position.set(0, 12, -10);
      scene.add(_ambLight, _light1, _light2, _flashLight);

      _groups.rain_storm_3d       = _buildRainGroup();
      _groups.moonlight_meadow_3d = _buildMeadowGroup();
      _groups.cosmic_galaxy_3d    = _buildGalaxyGroup();
      _groups.sunset_horizon_3d   = _buildHorizonGroup();
      _groups.kinetic_polyhedron  = _buildCrystalGroup();
      _groups.wireframe_terrain   = _buildTerrainGroup();
      _groups.star_tunnel         = _buildTunnelGroup();
      _groups.aurora_ribbons_3d   = _buildMonolithGroup();
      _groups.plain_sight_3d      = _buildPlainSightGroup();
      _groups.particle_love_3d    = _buildParticleLoveGroup();
      _groups.aurelia_3d          = _buildAureliaGroup();

      Object.values(_groups).forEach(gr => { gr.visible = false; scene.add(gr); });

      window.addEventListener('resize', () => {
        if (!renderer || !camera) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight, false);
      });
      _ready = true;
      return true;
    } catch (_) {
      _ready = false;
      return false;
    }
  }

  function render(st) {
    if (!_ready) return;
    const { t, mode, cols, sub, kick, snare, hat, noLyrics } = st;
    const activity = st.activity ?? 1;
    if (mode === 'off') {
      if (_curMode !== 'off') {
        renderer.clear();
        _curMode = 'off';
      }
      return;
    }
    _curMode = mode;
    if (mode === 'particle_love_3d') renderer.setClearColor(0x05050a, 1);
    else if (mode === 'aurelia_3d') renderer.setClearColor(0x020814, 1);
    else renderer.setClearColor(0x000000, 0);

    const c1 = _hexToInt(cols.c1), c2 = _hexToInt(cols.c2), c3 = _hexToInt(cols.c3);
    _light1.color.setHex(c1);
    _light2.color.setHex(c2);
    const lumScale = noLyrics ? 1.0 : 0.62;
    _light1.intensity = (3.2 + kick * 4.5) * lumScale;
    _light2.intensity = (2.8 + snare * 4.0) * lumScale;
    _flashLight.intensity *= 0.82;

    Object.entries(_groups).forEach(([k, gr]) => { gr.visible = (k === mode); });

    if (mode === 'rain_storm_3d') {
      camera.position.set(Math.sin(t * 0.22) * 0.35, 0.2, 8.2);
      camera.lookAt(0, -0.55, -8);
      if (kick > 0.80 && Math.random() < 0.12) _flashLight.intensity = 9.0 * lumScale;

      _rainStreetMat.uniforms.uTime.value = t;
      _rainStreetMat.uniforms.uBeat.value = kick * 0.6 + snare * 0.4;
      _rainStreetMat.uniforms.uAccent.value.setHex(c1);

      const windX = 0.025 + Math.sin(t * 0.4) * 0.012;
      const speedMult = 1 + kick * 0.38;
      for (let i = 0; i < _rainVel.length; i++) {
        const idx = i * 3;
        _rainPos[idx]     += windX;
        _rainPos[idx + 1] -= _rainVel[i] * speedMult;
        if (_rainPos[idx + 1] <= -3.2) {
          _rainPos[idx]     = (Math.random() - 0.5) * 30;
          _rainPos[idx + 1] = 15 + Math.random() * 3;
          _rainPos[idx + 2] = -20 + Math.random() * 26;
        }
      }
      _rainGeo.attributes.position.needsUpdate = true;
      _rainClouds.forEach(cl => {
        cl.mesh.position.x += cl.speed;
        if (cl.mesh.position.x > 20) cl.mesh.position.x = -20;
      });
    } else if (mode === 'moonlight_meadow_3d') {
      camera.position.set(Math.sin(t * 0.18) * 0.6, -0.35 + Math.sin(t * 0.3) * 0.12, 7.8);
      camera.lookAt(0, -0.2, -10);
      _meadowMoon.rotation.y = t * 0.03;
      _meadowHalo.material.color.setHex(c1);
      _meadowHalo.scale.setScalar(13.5 + kick * 2.2 + sub * 1.5);
      _meadowGrassMat.uniforms.uTime.value = t;
      _meadowGrassMat.uniforms.uBeat.value = kick * 0.7 + snare * 0.5;
      _meadowGrassMat.uniforms.uCol1.value.setHex(c1);
      _meadowGrassMat.uniforms.uCol2.value.setHex(c2);
      _meadowClouds.forEach(cl => {
        cl.mesh.position.x += cl.speed;
        if (cl.mesh.position.x > 22) cl.mesh.position.x = -22;
      });
      const ff = _meadowFireflies.geometry.attributes.position;
      for (let i = 0; i < ff.count; i++) {
        let fy = ff.getY(i) + 0.006 + hat * 0.014;
        if (fy > 1.2) fy = -2.8;
        ff.setY(i, fy);
        ff.setX(i, ff.getX(i) + Math.sin(t * 1.4 + i) * 0.008);
      }
      ff.needsUpdate = true;
      _meadowFireflies.material.opacity = (0.55 + hat * 0.45) * lumScale;
    } else if (mode === 'cosmic_galaxy_3d') {
      camera.position.set(Math.sin(t * 0.2) * 0.5, 0.4, 8.8);
      camera.lookAt(0, 0, -10);
      _galaxySpiral.rotation.y = t * 0.055;
      _galaxySpiral.scale.setScalar(1 + sub * 0.08 + kick * 0.06);
      _galaxyGlow.material.color.setHex(c1);
      _galaxyGlow.scale.set(12 + kick * 2.5, 7 + kick * 1.4, 1);
      _galaxyPlanet.rotation.y = t * 0.12;
      _galaxyRing.rotation.z = 0.28 + Math.sin(t * 0.3) * 0.04;
      const mAng = t * 0.45;
      _galaxyMoon.position.set(
        _galaxyPlanet.position.x + Math.cos(mAng) * 5.2,
        _galaxyPlanet.position.y + Math.sin(mAng * 0.8) * 1.1,
        _galaxyPlanet.position.z + Math.sin(mAng) * 3.8
      );
      _galaxyMoon.rotation.y = t * 0.2;
    } else if (mode === 'sunset_horizon_3d') {
      camera.position.set(Math.sin(t * 0.2) * 0.4, 0.15, 8.2);
      camera.lookAt(0, -0.4, -14);
      _horizonSkyMat.uniforms.uHoriz.value.setHex(c1);
      _horizonSun.material.color.setHex(c3);
      _horizonSun.rotation.y = t * 0.025;
      _horizonSunHalo.material.color.setHex(c1);
      _horizonSunHalo.scale.setScalar(19 + kick * 3.5 + sub * 2.0);
      _horizonOceanMat.uniforms.uTime.value = t;
      _horizonOceanMat.uniforms.uBeat.value = sub * 0.7 + kick * 0.5;
      _horizonOceanMat.uniforms.uHoriz.value.setHex(c1);
      _horizonOceanMat.uniforms.uSun.value.setHex(c3);
      if (_horizonBoat) {
        _horizonBoat.position.y = -2.38 + Math.sin(t * 1.4) * 0.08;
        _horizonBoat.rotation.z = Math.sin(t * 1.1) * 0.05;
        _horizonBoat.rotation.x = Math.cos(t * 0.9) * 0.03;
        const lampPulse = 2.0 + Math.sin(t * 3.2) * 0.15 + kick * 0.55;
        _horizonLanternHalo.scale.set(lampPulse, lampPulse, 1);
      }
      _horizonClouds.forEach(cl => {
        cl.mesh.position.x += cl.speed;
        if (cl.mesh.position.x > 24) cl.mesh.position.x = -24;
        cl.mat.color.setHex(c1);
      });
    } else if (mode === 'kinetic_polyhedron') {
      camera.position.set(0, 0.3, 8.6);
      camera.lookAt(0, 0, 0);
      const sc = 1 + sub * 0.14 + kick * 0.16;
      const beat = Math.min(1.0, kick * 0.7 + snare * 0.5);
      _crystalOuter.scale.setScalar(sc);
      _crystalWire.scale.setScalar(sc * 1.015);
      _crystalInner.scale.setScalar(0.88 + kick * 0.25);

      _crystalMat.uniforms.uTime.value = t;
      _crystalMat.uniforms.uBeat.value = beat;
      _crystalMat.uniforms.uColor1.value.setHex(c1);
      _crystalMat.uniforms.uColor2.value.setHex(c2);
      _crystalMat.uniforms.uAlpha.value = noLyrics ? 0.85 : 0.62;

      _crystalCoreMat.uniforms.uTime.value = t;
      _crystalCoreMat.uniforms.uBeat.value = beat;
      _crystalCoreMat.uniforms.uColor1.value.setHex(c1);
      _crystalCoreMat.uniforms.uColor2.value.setHex(c2);

      _crystalRingMat.uniforms.uColor.value.setHex(c3);
      _crystalRingMat.uniforms.uSize.value = 20.0 + hat * 14.0;
      _crystalHalo1.material.color.setHex(c1);
      _crystalHalo2.material.color.setHex(c2);
      _crystalHalo1.rotation.z += 0.004 + hat * 0.01;
      _crystalHalo2.rotation.z -= 0.005 + snare * 0.012;

      _crystalOuter.rotation.x += 0.004 + snare * 0.012;
      _crystalOuter.rotation.y += 0.007 + kick * 0.01;
      _crystalWire.rotation.copy(_crystalOuter.rotation);
      _crystalInner.rotation.y -= 0.01 + kick * 0.015;
      _crystalRing.rotation.y += 0.008 + hat * 0.014;
    } else if (mode === 'wireframe_terrain') {
      camera.position.set(0, 1.0, 9.2);
      camera.lookAt(0, -1.4, -12);
      _terrainKick  += (kick  - _terrainKick)  * 0.16;
      _terrainSnare += (snare - _terrainSnare) * 0.15;
      _terrainScroll = (_terrainScroll + 0.095 + _terrainSnare * 0.12) % ((Math.PI * 2) / 0.06);
      _terrainMat.uniforms.uTime.value = t;
      _terrainMat.uniforms.uScroll.value = _terrainScroll;
      _terrainMat.uniforms.uKick.value = _terrainKick;
      _terrainMat.uniforms.uSnare.value = _terrainSnare;
      _terrainMat.uniforms.uColor1.value.setHex(c1);
      _terrainMat.uniforms.uColor2.value.setHex(c2);
      _terrainMat.uniforms.uAlpha.value = lumScale;

      _terrainSunMat.uniforms.uColor1.value.setHex(c1);
      _terrainSunMat.uniforms.uColor2.value.setHex(c3);
      _terrainSunMat.uniforms.uBeat.value = _terrainKick;
      _terrainSunMat.uniforms.uAlpha.value = lumScale;
    } else if (mode === 'star_tunnel') {
      camera.position.set(Math.sin(t * 0.4) * 0.45 * (0.4 + sub), Math.cos(t * 0.3) * 0.35 * (0.4 + sub), 6.0);
      camera.lookAt(0, 0, -12);
      camera.rotation.z = Math.sin(t * 0.25) * 0.15 + snare * 0.08;
      const spd = 0.14 + kick * 0.28 + sub * 0.08;
      _tunnelTubeMat.uniforms.uTime.value = t;
      _tunnelTubeMat.uniforms.uBeat.value = Math.min(1.0, kick * 0.7 + snare * 0.4);
      _tunnelTubeMat.uniforms.uColor1.value.setHex(c1);
      _tunnelTubeMat.uniforms.uColor2.value.setHex(c2);
      _tunnelTubeMat.uniforms.uAlpha.value = lumScale * 0.8;

      _tunnelRings.forEach((rg, idx) => {
        rg.mesh.position.z += spd;
        if (rg.mesh.position.z > 6) rg.mesh.position.z -= 38.4;
        rg.mat.color.setHex(idx % 3 === 0 ? c1 : (idx % 3 === 1 ? c2 : c3));
        rg.mat.opacity = (0.32 + kick * 0.35) * lumScale;
        rg.mesh.scale.setScalar(1 + kick * 0.12);
      });
      const sPos = _tunnelStars.geometry.attributes.position;
      for (let i = 0; i < sPos.count; i++) {
        let z = sPos.getZ(i) + spd * 1.5;
        if (z > 6) z -= 40;
        sPos.setZ(i, z);
      }
      sPos.needsUpdate = true;
      _tunnelStarMat.uniforms.uColor.value.setHex(c3);
    } else if (mode === 'aurora_ribbons_3d') {
      camera.position.set(0, 0.2, 8.8);
      camera.lookAt(0, 0, -6);
      const beat = Math.min(1.0, kick * 0.65 + snare * 0.45);
      _monoliths.forEach((m, idx) => {
        m.mesh.position.z += 0.055 + snare * 0.10;
        if (m.mesh.position.z > 6) m.mesh.position.z -= 25.2;
        m.mesh.position.y = Math.sin(t * 0.9 + m.phase) * 0.65;
        m.mesh.scale.y = 1 + kick * 0.22;
        m.mat.uniforms.uTime.value = t;
        m.mat.uniforms.uBeat.value = beat;
        m.mat.uniforms.uColor.value.setHex(idx % 3 === 0 ? c1 : (idx % 3 === 1 ? c2 : c3));
        m.mat.uniforms.uAlpha.value = 0.72 * lumScale;
      });
      _ribbon1Mat.uniforms.uTime.value = t;
      _ribbon1Mat.uniforms.uBeat.value = beat;
      _ribbon1Mat.uniforms.uColor1.value.setHex(c1);
      _ribbon1Mat.uniforms.uColor2.value.setHex(c2);
      _ribbon1Mat.uniforms.uAlpha.value = 0.85 * lumScale;

      _ribbon2Mat.uniforms.uTime.value = t;
      _ribbon2Mat.uniforms.uBeat.value = beat;
      _ribbon2Mat.uniforms.uColor1.value.setHex(c2);
      _ribbon2Mat.uniforms.uColor2.value.setHex(c3);
      _ribbon2Mat.uniforms.uAlpha.value = 0.72 * lumScale;
    } else if (mode === 'plain_sight_3d') {
      camera.position.set(0.5, 9.6, 8.2);
      camera.lookAt(0, 0.2, 0.2);
      camera.rotation.z = 0;
      const activeW = _psWordMap.get('active') ?? -1;
      const colNeutralTop = new THREE.Color(0xe4ddd3);
      const colNeutralSide = new THREE.Color(0xb8b0a4);
      const colActive = new THREE.Color(c1);
      const colSung1 = new THREE.Color(c2);
      const colSung2 = new THREE.Color(c3);

      for (let i = 0; i < _psTiles.length; i++) {
        const tile = _psTiles[i];
        let tgtH = 0.16;
        let tgtTop = colNeutralTop;
        let tgtSide = colNeutralSide;
        if (tile.wordIdx >= 0) {
          if (tile.wordIdx === activeW) {
            tgtH = 2.05 + kick * 0.45;
            tgtTop = colActive;
            tgtSide = colActive.clone().multiplyScalar(0.58);
          } else if (tile.wordIdx < activeW) {
            tgtH = 1.32;
            const wc = (tile.wordIdx % 2 === 0) ? colSung1 : colSung2;
            tgtTop = wc;
            tgtSide = wc.clone().multiplyScalar(0.55);
          }
        }
        tile.curH += (tgtH - tile.curH) * 0.14;
        tile.mesh.scale.y = tile.curH;
        tile.mesh.position.y = tile.curH * 0.5;
        tile.topMat.color.lerp(tgtTop, 0.14);
        tile.sideMat.color.lerp(tgtSide, 0.14);
      }
    } else if (mode === 'particle_love_3d') {
      camera.position.set(0, 0.3, 8.5);
      camera.lookAt(0, 0, -2.5);
      camera.rotation.z = 0;

      if (!_plInited) {
        _plInited = true;
        _plQuad.material = _plCopyMat;
        renderer.setRenderTarget(_plRt1);
        renderer.render(_plSimScene, _plSimCam);
        renderer.setRenderTarget(_plRt2);
        renderer.render(_plSimScene, _plSimCam);
        renderer.setRenderTarget(null);
        _plQuad.material = _plPosMat;
      }

      const prevRT = _plPing === 0 ? _plRt1 : _plRt2;
      const nextRT = _plPing === 0 ? _plRt2 : _plRt1;
      _plPing = 1 - _plPing;

      _plPosMat.uniforms.texturePosition.value = prevRT.texture;
      _plPosMat.uniforms.time.value = t;
      _plPosMat.uniforms.speed.value = 0.003 + (0.015 + kick * 0.032 + snare * 0.018) * activity;
      _plPosMat.uniforms.radius.value = 0.9 + (sub * 0.22 + kick * 0.15) * activity;
      _plPosMat.uniforms.followPos.value.set(
        Math.sin(t * 0.1) * 4.5,
        Math.cos(t * 0.14) * 2.5,
        Math.sin(t * 0.08) * 3.0
      );
      renderer.setRenderTarget(nextRT);
      renderer.render(_plSimScene, _plSimCam);
      renderer.setRenderTarget(null);

      _plMat.uniforms.texturePosition.value = nextRT.texture;
      _plMat.uniforms.color1.value.setHex(c1);
      _plMat.uniforms.color2.value.setHex(c2);
      _plMat.uniforms.uAlpha.value = noLyrics ? 1.0 : 0.88;
      _plMat.uniforms.uBeat.value = Math.min(1.0, (kick * 0.72 + snare * 0.45) * activity);
      _plPoints.rotation.y = t * 0.018;
    } else if (mode === 'aurelia_3d') {
      camera.position.set(Math.sin(t * 0.18) * 0.45, 0.25 + Math.cos(t * 0.22) * 0.25, 7.6);
      camera.lookAt(0, -0.35, -3.2);
      camera.rotation.z = 0;

      const charge = Math.min(1.0, kick * 0.7 + snare * 0.65);
      const alphaScale = noLyrics ? 1.0 : 0.78;
      _aureliaMedusae.forEach((m) => {
        m.phase += (0.024 + kick * 0.022 + sub * 0.012) * m.speed;
        const bobY = Math.sin(m.phase) * 0.28 + Math.sin(t * 0.35 + m.seed) * 0.35;
        const driftX = Math.sin(t * 0.28 + m.seed) * 0.45;
        m.group.position.set(m.basePos[0] + driftX, m.basePos[1] + bobY, m.basePos[2]);
        m.group.rotation.set(
          m.baseTilt[0] + Math.sin(t * 0.4 + m.seed) * 0.08,
          m.baseTilt[1] + t * 0.12 * m.speed,
          m.baseTilt[2] + Math.cos(t * 0.35 + m.seed) * 0.08
        );
        m.group.scale.setScalar(m.baseScale * (1.0 + sub * 0.06));
        m.bellMat.uniforms.uPhase.value = m.phase;
        m.bellMat.uniforms.uTime.value = t;
        m.bellMat.uniforms.uCharge.value = charge;
        m.bellMat.uniforms.uColor1.value.setHex(c1);
        m.bellMat.uniforms.uColor2.value.setHex(c2);
        m.bellMat.uniforms.uAlpha.value = 0.88 * alphaScale;

        m.armMat.uniforms.uPhase.value = m.phase;
        m.armMat.uniforms.uTime.value = t;
        m.armMat.uniforms.uCharge.value = charge;
        m.armMat.uniforms.uColor1.value.setHex(c1);
        m.armMat.uniforms.uColor2.value.setHex(c2);
        m.armMat.uniforms.uAlpha.value = 0.72 * alphaScale;

        m.tentMat.uniforms.uPhase.value = m.phase;
        m.tentMat.uniforms.uTime.value = t;
        m.tentMat.uniforms.uCharge.value = charge;
        m.tentMat.uniforms.uColor1.value.setHex(c1);
        m.tentMat.uniforms.uAlpha.value = 0.62 * alphaScale;
      });
      _aureliaPlanktonMat.uniforms.uTime.value = t;
      _aureliaPlanktonMat.uniforms.uColor.value.setHex(c1);
      _aureliaPlanktonMat.uniforms.uBeat.value = charge;
      _aureliaGodraysMat.uniforms.uTime.value = t;
      _aureliaGodraysMat.uniforms.uColor.value.setHex(c1);
      _aureliaGodraysMat.uniforms.uBeat.value = charge;
    }

    renderer.render(scene, camera);
  }

  return { init, render, setPlainSightState, isPlainSightActive: () => _psActive, isReady: () => _ready };
})();

/* ─────────────────────────────────────────────────────
   MAIN VISUALIZER EXPORT
───────────────────────────────────────────────────── */
const Visualizer = {
  _raf: null,
  _inited: false,

  init() {
    if (this._inited) return;
    this._inited = true;

    BgEngine.init(document.getElementById('bg-canvas'));
    ThreeEngine.init(document.getElementById('three-canvas'));
    FxEngine.init(document.getElementById('fx-canvas'));
    CoronaEngine.init(document.getElementById('corona-canvas'));

    this.wordUniverse = new WordUniverse(document.getElementById('word-universe'));

    let lastFrame = performance.now();
    let slowFrames = 0;
    const loop = (now) => {
      this._raf = requestAnimationFrame(loop);
      const dt = now - lastFrame;
      lastFrame = now;
      if (this._perfMode === 'auto' && !window.__LV_LOW_END) {
        if (dt > 34) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 25) {
          this.setPerfMode('low');
        }
      }
      // On low-end PCs, skip every 2nd canvas draw to stay cool & smooth
      if (window.__LV_LOW_END && (this._frameSkip = !this._frameSkip)) return;
      BgEngine.draw();
      FxEngine.draw();
      CoronaEngine.draw();
    };
    requestAnimationFrame(loop);
  },

  _perfMode: 'auto',
  _frameSkip: false,
  setPerfMode(mode) {
    this._perfMode = mode || 'auto';
    const isLow = mode === 'low';
    window.__LV_LOW_END = isLow;
    document.body.classList.toggle('low-end', isLow);
  },

  _colorGradient: 'auto',
  _fontColorOverride: 'auto',
  _bgAnimOverride: 'auto',
  setBgAnim(anim) {
    this._bgAnimOverride = anim || 'auto';
    if (this._bgAnimOverride !== 'auto') BgEngine.setAnim(this._bgAnimOverride);
  },
  setNoLyricsStyle(style, seedStr = '') {
    FxEngine.setNoLyricsStyle(style, seedStr);
  },
  set3DScene(mode, seedStr = '') {
    FxEngine.set3DScene(mode, seedStr);
  },
  setEmojiFx(v) {
    FxEngine.setEmojiFx(v);
  },
  setColorGradient(grad, fontColor = 'auto') {
    this._colorGradient = grad || 'auto';
    this._fontColorOverride = fontColor || 'auto';
    FxEngine.setColorGradient(this._colorGradient, this._fontColorOverride);
  },

  applyVibe(vibeName, theme, customPalette = null, trackSeedStr = '', choreoOverride = 'auto', reactorOverride = 'auto') {
    const v = VIBES[vibeName] || VIBES.dreamy;
    const seed = hashSeed(trackSeedStr || vibeName);
    const choreoList = v.choreos || ['constellation'];
    const choreo = (choreoOverride && choreoOverride !== 'auto' && CHOREO_LABELS[choreoOverride])
      ? choreoOverride
      : choreoList[seed % choreoList.length];

    const rModes = FxEngine.REACTOR_MODES;
    const reactor = (reactorOverride && reactorOverride !== 'auto')
      ? reactorOverride
      : rModes[(seed >>> 3) % rModes.length];

    this._curVibeName = vibeName;
    this._curSeed = seed;
    this._curChoreoOverride = choreoOverride;

    let effectivePalette = customPalette;
    const cg = FxEngine.COLOR_GRADIENTS[this._colorGradient];
    if (cg) {
      effectivePalette = { bg: cg.sky, accent: cg.c1, accent2: cg.c2, glow: cg.c3 };
    } else if (this._fontColorOverride && this._fontColorOverride !== 'auto') {
      effectivePalette = { ...(customPalette || {}), accent: this._fontColorOverride, glow: this._fontColorOverride };
    }

    const bgAnim = (this._bgAnimOverride && this._bgAnimOverride !== 'auto') ? this._bgAnimOverride : v.anim;
    BgEngine.applyVibe(vibeName, effectivePalette);
    const finalBg = (this._bgAnimOverride && this._bgAnimOverride !== 'auto') ? this._bgAnimOverride : bgAnim;
    BgEngine.setAnim(finalBg);
    FxEngine.setMode(v.fx);
    FxEngine.setChoreo(choreo);
    FxEngine.setVibeName(vibeName);
    FxEngine.setReactorMode(reactor);
    document.documentElement.style.setProperty('--lyric-font', v.motion?.font || "'Space Grotesk', sans-serif");
    if (this.wordUniverse) {
      this.wordUniverse.setConfig({
        motion: v.motion,
        choreo,
        seed,
        autoEvolve: !choreoOverride || choreoOverride === 'auto'
      });
    }

    if (theme === 'auto') {
      document.body.className = document.body.className.replace(/theme-\w+/g, '').trim();
      if (v.theme !== 'dark') document.body.classList.add('theme-' + v.theme);
    }
    return `${v.label} · ${CHOREO_LABELS[choreo] || choreo}`;
  },

  evolveSection(energy) {
    const v = VIBES[this._curVibeName] || VIBES.dreamy;
    const seed = this._curSeed || 12345;
    const hasExplicitChoreo = this._curChoreoOverride && this._curChoreoOverride !== 'auto' && CHOREO_LABELS[this._curChoreoOverride];
    let choreo = hasExplicitChoreo ? this._curChoreoOverride : (this.wordUniverse?.choreo || v.choreos[0]);
    let bgAnim = v.anim;
    let fxMode = v.fx;

    if (energy === 'calm') {
      if (!hasExplicitChoreo) {
        const calmPool = ['constellation', 'horizon_glide', 'bloom_float', 'rain_drop'];
        choreo = calmPool[seed % calmPool.length];
      }
      bgAnim = (v.anim === 'fire' || v.anim === 'lightning') ? 'stars' : v.anim;
      fxMode = (v.fx === 'explosion' || v.fx === 'spark') ? 'stardust' : v.fx;
    } else if (energy === 'intense') {
      if (!hasExplicitChoreo) {
        const intensePool = (this._curVibeName === 'rap' || this._curVibeName === 'energetic')
          ? ['kinetic_slam', 'orbital_vortex', 'typewriter_glitch']
          : ['orbital_vortex', 'spotlight_stage', 'wave_ribbon'];
        choreo = intensePool[seed % intensePool.length];
      }
      bgAnim = (this._curVibeName === 'rap') ? 'fire' : (v.anim === 'rain' ? 'waves' : 'lightning');
      fxMode = (this._curVibeName === 'rap') ? 'explosion' : 'spark';
    } else {
      if (!hasExplicitChoreo) choreo = v.choreos[seed % v.choreos.length];
      bgAnim = v.anim;
      fxMode = v.fx;
    }

    const finalBg = (this._bgAnimOverride && this._bgAnimOverride !== 'auto') ? this._bgAnimOverride : bgAnim;
    BgEngine.setAnim(finalBg);
    FxEngine.setMode(fxMode);
    FxEngine.setChoreo(choreo);
    if (this.wordUniverse) {
      this.wordUniverse.setConfig({
        motion: v.motion,
        choreo,
        seed,
        autoEvolve: !hasExplicitChoreo
      });
    }
    return `${v.label} · ${CHOREO_LABELS[choreo] || choreo}`;
  },

  classifySongVibe,
  extractVibeFromImage,

  setNoLyricsMode(active, vibeName = 'dreamy') {
    const bpmMap = { rap: 96, energetic: 126, rock: 118, happy: 116, chill: 84, jazz: 90, sad: 74, romantic: 80, dreamy: 92, ig_story: 100 };
    FxEngine.setNoLyricsMode(active, bpmMap[vibeName] || 100);
  },
  setEnabled(v) {
    BgEngine.setEnabled(v);
    const thEl = document.getElementById('three-canvas');
    const fxEl = document.getElementById('fx-canvas');
    const coEl = document.getElementById('corona-canvas');
    if (thEl) thEl.style.opacity = v ? '1' : '0';
    if (fxEl) fxEl.style.opacity = v ? '1' : '0';
    if (coEl) coEl.style.opacity = v ? '1' : '0';
  },
  triggerBeat(i) { if (this.wordUniverse) this.wordUniverse.beat(i); },
  setPlayingState(p) { FxEngine.setPlayingState(p); },
  startPcAudio(src, onEnded) { return FxEngine.startPcAudio(src, onEnded); },
  stopPcAudio() { FxEngine.stopPcAudio(); },
  isPcAudioActive() { return FxEngine.isPcAudioActive(); },
  recordPcAudioWav(ms) { return FxEngine.recordPcAudioWav(ms); },
  startBeat() {},
  stopBeat() {}
};
