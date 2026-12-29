// All music and sounds are made here with Web Audio. No sound files.
var Sound = (() => {
const KEY = 'pumpkin-hollow-', get = k => { try { return localStorage.getItem(KEY + k) === '1'; } catch { return false; } }, set = (k, v) => { try { localStorage.setItem(KEY + k, v ? '1' : '0'); } catch {} };
let ac, out, music, fx, echo, noise, night = 0, noMusic = get('nomusic'), solo = get('solo'), mute = get('mute'), next = 0, beat = 0, bird = 0, shotAt = 0;
// 'ambient' mixes with Spotify or any other music on the phone. 'playback' would stop it, so that is only used when the player asks to hear the game on silent.
const session = () => { try { if (navigator.audioSession) navigator.audioSession.type = solo && !(noMusic && mute) ? 'playback' : 'ambient'; } catch {} }; session();
const wake = () => { if (mute && noMusic) return; try { if (!ac) { session(); ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
      music = ac.createGain(); music.gain.value = noMusic ? 0 : .5; fx = ac.createGain(); fx.gain.value = mute ? 0 : 1; echo = ac.createDelay(1); echo.delayTime.value = .33; const back = ac.createGain(); back.gain.value = .34; echo.connect(back).connect(echo); echo.connect(music); music.connect(out); fx.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; next = ac.currentTime + .3; }
    if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} };
for (const e of ['pointerdown', 'pointerup']) addEventListener(e, wake, true);
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {}); });
const env = (t, a, v, d) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
const osc = (to, hz, t, type, a, v, d, end) => { const o = ac.createOscillator(), g = env(t, a, v, d); o.type = type; o.frequency.setValueAtTime(hz, t); if (end) o.frequency.exponentialRampToValueAtTime(end, t + a + d); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + .05); return g; };
const hiss = (to, t, v, d, hz, q = 1, type = 'bandpass', end) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = env(t, .004, v, d); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (end) f.frequency.exponentialRampToValueAtTime(end, t + d); s.connect(f).connect(g).connect(to); s.start(t, Math.random() * .5); s.stop(t + d + .05); };
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
// one gentle tune by day, a darker one with drums at night
const DAY = [[48, 64, 67, 72], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]], NIGHT = [[45, 57, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64]], RUN = [1, 3, 2, 3, 1, 2, 3, 2];
const pluck = (n, t, v) => { osc(music, hz(n), t, 'triangle', .005, v, 1.1); const g = osc(music, hz(n + 12), t, 'sine', .004, v * .35, .6); g.connect(echo); };
const play = t => { const bar = Math.floor(beat / 8), st = beat % 8, c = (night ? NIGHT : DAY)[Math.floor(bar / 1) % 4]; if (st === 0) { osc(music, hz(c[0]), t, 'sine', .08, .2, 2.4); for (const n of c.slice(1)) osc(music, hz(n - 12), t, 'triangle', .5, .035, 2.4); }
  if (night) { if (st % 4 === 0) osc(music, 95, t, 'sine', .004, .4, .22, 48); if (st === 3 || st === 6) hiss(music, t, .07, .08, 1800); if (st % 2 === 0) pluck(c[RUN[st]], t, .1); }
  else if (Math.random() < .78) { pluck(c[RUN[st]] + (bar % 8 > 3 && st > 3 ? 12 : 0), t + Math.random() * .012, .12); } if (!night && bar % 2 && st === 4) pluck(c[2] + 12 + (Math.random() < .5 ? 2 : 0), t, .09); beat++; };
setInterval(() => { if (!ac || ac.state !== 'running') return; const t = ac.currentTime; if (next < t) next = t + .05; while (next < t + .35) { if (!noMusic) play(next); next += night ? .24 : .34; }
  if (!mute && t > bird) { if (night) { for (let i = 0; i < 4; i++) osc(fx, 4300, t + .05 + i * .055, 'sine', .008, .014, .03); bird = t + .7 + Math.random() * .9; } else { const b = 2300 + Math.random() * 1300, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) osc(fx, b * (1 + Math.random() * .12), t + .05 + i * .13, 'sine', .012, .022, .08, b * 1.35); bird = t + 3 + Math.random() * 6; } } }, 120);
let bed = null; // rain, wind and water under everything
const S = {
  step: hard => { const t = ac.currentTime; hiss(fx, t, hard ? .16 : .07 + Math.random() * .03, .05, hard ? 420 : 700 + Math.random() * 500, 1.2); }, swing: () => { const t = ac.currentTime; hiss(fx, t, .16, .16, 900, 1.4, 'bandpass', 3400); },
  star: () => { const t = ac.currentTime; hiss(fx, t, .3, .5, 700, .6, 'lowpass', 80); [1568, 2093, 2637, 3136].forEach((h, i) => osc(fx, h, t + .08 + i * .07, 'sine', .004, .07, .9)); },
  thunder: () => { const t = ac.currentTime; hiss(fx, t, .5, .12, 2600, .5, 'lowpass', 600); hiss(fx, t + .08, .75, 2.6, 260, .4, 'lowpass', 45); osc(fx, 60, t + .1, 'sine', .05, .3, 1.8, 28); },
  tap: () => osc(fx, 520, ac.currentTime, 'sine', .003, .1, .07), no: () => osc(fx, 170, ac.currentTime, 'sine', .004, .2, .16, 120),
  dig: () => { const t = ac.currentTime; hiss(fx, t, .3, .06, 2600, 3); osc(fx, 900 + Math.random() * 500, t, 'triangle', .002, .11, .16); },
  chop: () => { const t = ac.currentTime; hiss(fx, t, .35, .07, 700, 2); osc(fx, 210, t, 'triangle', .002, .25, .09, 120); },
  build: () => { const t = ac.currentTime; for (const d of [0, .13, .26]) { hiss(fx, t + d, .28, .05, 1100, 2); osc(fx, 260 + d * 300, t + d, 'triangle', .002, .22, .1, 150); } osc(fx, 784, t + .4, 'sine', .005, .1, .35); },
  road: () => { const t = ac.currentTime; hiss(fx, t, .22, .12, 500, 1); osc(fx, 150, t, 'sine', .003, .2, .09, 90); },
  coin: () => { const t = ac.currentTime; osc(fx, 988, t, 'square', .002, .05, .07); osc(fx, 1319, t + .07, 'square', .002, .05, .28); },
  good: () => { const t = ac.currentTime; [523, 659, 784, 1047].forEach((h, i) => osc(fx, h, t + i * .09, 'triangle', .004, .14, .4)); },
  horn: () => { const t = ac.currentTime; for (const [h, d] of [[147, 0], [196, .45]]) for (const m of [1, 1.5]) osc(fx, h * m, t + d, 'sawtooth', .06, .05, .75); for (const d of [0, .22, .44, .66, .88]) osc(fx, 110, t + d, 'sine', .004, .5, .25, 45); },
  shot: () => { const t = ac.currentTime; if (t - shotAt < .09) return; shotAt = t; hiss(fx, t, .1, .13, 3200, 1.5, 'bandpass', 900); }, hit: () => { const t = ac.currentTime; osc(fx, 240, t, 'square', .002, .07, .08, 90); },
  boom: () => { const t = ac.currentTime; if (t - shotAt < .12) return; shotAt = t; hiss(fx, t, .5, .5, 900, .6, 'lowpass', 70); osc(fx, 120, t, 'sine', .004, .45, .4, 32); },
  lost: () => { const t = ac.currentTime; [330, 294, 247, 196].forEach((h, i) => osc(fx, h, t + i * .2, 'triangle', .01, .16, .4)); }, cart: () => { const t = ac.currentTime; for (const d of [0, .11]) hiss(fx, t + d, .045, .05, 420, 3); }
};
const api = { state: () => `${ac ? ac.state : 'not started'}, music ${noMusic ? 'off' : 'on'}, sounds ${mute ? 'off' : 'on'}, silent-mode helper ${navigator.audioSession ? navigator.audioSession.type : 'missing'}`,
  air: (rain, wind, wet) => { if (!ac || ac.state !== 'running') return; if (!bed) { const mk = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(fx); s.start(); return [g, b]; }; bed = { rain: mk('highpass', 2400, .3), wind: mk('bandpass', 320, .8), wet: mk('bandpass', 620, .5) }; } const t = ac.currentTime, w = .5 + .5 * Math.sin(t * .31) * Math.sin(t * .83); bed.rain[0].gain.setTargetAtTime(rain * .055, t, .8); bed.wind[0].gain.setTargetAtTime((.006 + wind * .03) * (.4 + w), t, .6); bed.wind[1].frequency.setTargetAtTime(240 + 260 * w, t, .6); bed.wet[0].gain.setTargetAtTime(wet * .02 * (.7 + .3 * w), t, .6); },
  night: n => { night = n; bird = 0; beat = 0; }, isMuted: () => mute, noMusic: () => noMusic, isSolo: () => solo, toggleSolo: () => { solo = !solo; set('solo', solo); session(); wake(); },
  toggleFx: () => { mute = !mute; set('mute', mute); session(); if (fx) fx.gain.value = mute ? 0 : 1; wake(); }, toggleMusic: () => { noMusic = !noMusic; set('nomusic', noMusic); session(); if (music) music.gain.value = noMusic ? 0 : .5; wake(); } };
for (const k in S) api[k] = () => { if (mute || !ac || ac.state === 'suspended') return; try { S[k](); } catch {} };
return api; })();
