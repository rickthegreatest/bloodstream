// The page around Bloodstream: a canvas, the mouse, the keys and a place to keep a run. The game, its
// picture and its sound are written in Blood (see src/) and run in workers (see work.js).
'use strict';
(() => {
  const VERSION = '1.1.1';
  const canvas = document.getElementById('screen');
  const wait = document.getElementById('wait');
  const note = document.getElementById('note');
  const screen = canvas.getContext('2d', { alpha: false });
  let head = null, hands = [], stopped = false;

  const kept = {
    get(name) { try { return localStorage.getItem('bloodstream.' + name) || ''; } catch { return ''; } },
    set(name, text) { try { localStorage.setItem('bloodstream.' + name, text); } catch { /* a private window */ } },
  };
  const today = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };

  function sorry(why) {
    console.error('Bloodstream:', why);
    if (stopped) return;
    stopped = true;
    note.innerHTML = shown
      ? 'Something broke, sorry. <a href="">Start again</a>: your last run was kept.'
      : 'Bloodstream does not run in this browser. It needs a recent Chrome, Edge, Safari or Firefox on a computer. There is also <a href="https://github.com/rickthegreatest/bloodstream/releases/latest">an app for the Mac</a>.';
    note.hidden = false;
    canvas.classList.remove('on');
    wait.remove();
    audio?.suspend();
  }

  // ---- what the player does ----------------------------------------------------------------------

  const hand = { x: 0, y: 0, inside: 0, down: 0, pressed: 0, released: 0, other: 0, keys: [] };
  // Behind another window the game waits. A click or a key proves that someone is here, also in a browser
  // that never says so.
  let here = document.hasFocus();
  addEventListener('focus', () => { here = true; });
  addEventListener('blur', () => { here = false; });
  // The keys by the numbers they have on a Mac: letters by what is on them, the others by their place.
  const LETTERS = { m: 46, f: 3, b: 11, p: 35, u: 32, i: 34, o: 31, t: 17, x: 7 };
  const PLACES = {
    Enter: 36, NumpadEnter: 76, ArrowRight: 124, ArrowLeft: 123, Tab: 48, Escape: 53, Space: 49,
    Digit1: 18, Digit2: 19, Digit3: 20, Digit4: 21, Digit5: 23, Digit6: 22, Digit7: 26, Digit8: 28,
    Numpad1: 18, Numpad2: 19, Numpad3: 20, Numpad4: 21, Numpad5: 23, Numpad6: 22, Numpad7: 26, Numpad8: 28,
  };
  addEventListener('keydown', event => {
    if (stopped || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = PLACES[event.code] ?? LETTERS[event.key.toLowerCase()];
    if (key === undefined) return;
    event.preventDefault();
    here = true;
    if (!event.repeat && hand.keys.length < 16) hand.keys.push(key);
    listen();
  });
  function point(event) {
    const r = canvas.getBoundingClientRect();
    hand.x = (event.clientX - r.left) / r.width * 1280;
    hand.y = (event.clientY - r.top) / r.height * 720;
    hand.inside = hand.x >= 0 && hand.x < 1280 && hand.y >= 0 && hand.y < 720 ? 1 : 0;
  }
  addEventListener('pointermove', point);
  addEventListener('pointerdown', event => {
    point(event);
    here = true;
    if (event.button === 0) hand.down = hand.pressed = 1;
    if (event.button === 2) hand.other = 1;
    listen();
  });
  addEventListener('pointerup', event => {
    point(event);
    if (event.button === 0) { hand.down = 0; hand.released = 1; }
    listen();
  });
  addEventListener('pointercancel', () => { hand.down = 0; });
  document.documentElement.addEventListener('pointerleave', () => { hand.inside = 0; });
  addEventListener('contextmenu', event => { if (!stopped) event.preventDefault(); });

  // ---- sound, which a browser allows only after the first click or key ---------------------------

  let audio = null, heard = false;
  function listen() {
    if (!head) return;
    if (audio) { if (audio.state !== 'running') audio.resume(); return; }
    audio = new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' });
    audio.audioWorklet.addModule('sound.js?v=' + VERSION).then(() => {
      const speaker = new AudioWorkletNode(audio, 'speaker', { numberOfInputs: 0, outputChannelCount: [2] });
      const { port1, port2 } = new MessageChannel();
      speaker.port.postMessage(port1, [port1]);
      head.postMessage({ ear: port2 }, [port2]);
      speaker.connect(audio.destination);
      heard = true;
    }).catch(why => console.warn('Bloodstream: no sound,', why));
  }
  // Out of sight the game waits, and what was played is kept.
  let away = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { away = true; head?.postMessage({ leave: today() }); audio?.suspend(); } else if (!stopped) audio?.resume();
  });

  // ---- the workers ---------------------------------------------------------------------------------

  const SIZES = [[768, 432], [1024, 576], [1280, 720], [1536, 864], [1920, 1080]];
  const cores = navigator.hardwareConcurrency || 4;
  let size = SIZES.findIndex(s => s[0] === Number(kept.get('width')));
  if (size < 0) size = cores >= 8 ? 2 : 1;

  async function begin() {
    // Each hand keeps a picture of the level of its own, so a computer with little memory gets fewer.
    const most = Math.min(6, navigator.deviceMemory || 6, cores - (cores > 4 ? 2 : 1));
    const count = Number(new URLSearchParams(location.search).get('hands')) || Math.max(1, Math.floor(most));
    const answer = await fetch('bloodstream.wasm?v=' + VERSION);
    if (!answer.ok) throw new Error('the game did not arrive: ' + answer.status);
    const module = await WebAssembly.compile(await answer.arrayBuffer());
    const [w, h] = SIZES[size], ports = [], ready = [];
    const worker = (start, ports) => {
      const one = new Worker('work.js?v=' + VERSION);
      ready.push(new Promise((yes, no) => {
        one.onmessage = ({ data }) => data.ready ? yes() : no(data.failed);
        one.onerror = event => no(event.message);
      }));
      one.postMessage({ module, w, h, ...start }, ports);
      return one;
    };
    for (let i = 0; i < count; i++) {
      const { port1, port2 } = new MessageChannel();
      ports.push(port1);
      hands.push(worker({ start: 'hand', port: port2 }, [port2]));
    }
    const salt = crypto.getRandomValues(new Uint32Array(1))[0];
    const first = worker({ start: 'head', ports, body: kept.get('body'), run: kept.get('run'), today: today(), salt }, ports);
    await Promise.all(ready);
    head = first;
    for (const one of [head, ...hands]) one.onerror = event => sorry(event.message);
    head.onmessage = ({ data }) => {
      if (data.frame) told(data);
      else if (data.keep) kept.set(data.keep, data.text);
      else if (data.gaps) gaps = data.gaps;
      else if (data.failed) sorry(data.failed);
    };
    for (const one of hands) one.onmessage = ({ data }) => data.failed ? sorry(data.failed) : band(one, data);
    setInterval(() => { if (!stopped) head.postMessage({ leave: today() }); }, 2000);
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // ---- frame after frame -----------------------------------------------------------------------------

  const CURSORS = ['default', 'crosshair', 'pointer'];
  const pictures = new Map(); // those being made, by number
  const ready = []; // those that are finished, oldest first
  let shown = 0, flying = 0, sent = [], last = 0, freed = 0, shape = -1, opening = true, gaps = 0;
  let beat = 0, before = 0, rhythm = 16.7, every = 1; // the rhythm of the screen, in milliseconds

  function frame(now) {
    if (stopped) return;
    requestAnimationFrame(frame);
    // A very quick screen gets a new picture every second or third beat: steady, and easier on the battery.
    const beats = now - before;
    before = now;
    if (beats > 3 && beats < 40) rhythm += (Math.min(beats, rhythm * 1.5) - rhythm) * 0.05;
    if (beat % 120 === 0) every = Math.max(1, Math.round(1000 / rhythm / 72));
    if (++beat % every) return;
    // While the game waits, a third of the pictures will do.
    const front = here && !document.hidden && !away ? 1 : 0;
    if (!front && beat % (every * 3)) return;
    judge(now, show());
    if (flying > 1) return;
    away = false;
    const input = new Float32Array([hand.x, hand.y, hand.inside, hand.down, hand.pressed, hand.released, hand.other, 0, front, heard ? 1 : 0, ...hand.keys]);
    hand.pressed = hand.released = hand.other = 0;
    hand.keys.length = 0;
    flying++;
    sent.push(performance.now());
    head.postMessage({ input, real: (now - last) / 1000 });
    last = now;
  }
  /** The head has begun a picture, of so many bands. */
  function told(m) {
    const p = picture(m.frame);
    p.wants = m.bands;
    p.sent = sent.shift();
    opening = m.opening;
    if (m.pointer !== shape) canvas.style.cursor = CURSORS[shape = m.pointer];
    if (m.full) fill();
    finish(p);
  }
  /** A hand has finished one band of it. */
  function band(worker, m) {
    const p = picture(m.id);
    p.bands.push({ worker, ...m });
    finish(p);
  }
  function picture(id) {
    if (!pictures.has(id)) pictures.set(id, { id, bands: [], wants: 0 });
    return pictures.get(id);
  }
  function finish(p) {
    if (!p.wants || p.bands.length < p.wants) return;
    const now = performance.now();
    if (watch) watch.work += now - Math.max(p.sent, freed);
    freed = now;
    pictures.delete(p.id);
    ready.push(p);
    flying--;
  }
  /**
   * Puts the next finished picture on the screen, all bands at once. Once a picture came too late, one
   * is kept in hand, so that the next late one is not seen; after a second of ease it is let go again.
   */
  let ease = 0;
  function show() {
    ease = ready.length > 1 ? ease + 1 : 0;
    while (ready.length > 2 || ready.length > 1 && ease > 60) { give(ready.shift()); ease = 0; }
    const p = ready.shift();
    if (!p) return false;
    for (const b of p.bands) {
      if (canvas.width !== b.w) { canvas.width = b.w; canvas.height = b.h; }
      const rows = (b.last - b.first) * 24; // the buffer may be larger
      screen.putImageData(new ImageData(new Uint8ClampedArray(b.pixels, 0, b.w * rows * 4), b.w), 0, b.first * 24);
    }
    give(p);
    if (!shown++) { canvas.classList.add('on'); wait.remove(); }
    return true;
  }
  /** Hands the bands back, to be painted again. */
  function give(p) { for (const b of p.bands) b.worker.postMessage({ back: b.pixels }, [b.pixels]); }
  function fill() {
    const root = document.documentElement;
    const going = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.();
    going?.catch(() => {});
  }

  // ---- how sharp ---------------------------------------------------------------------------------------

  // Learns how fast this computer is: a smaller picture when it cannot keep up, a sharper one when it
  // is easy. That changes when a level opens, or between two waves when it is badly needed.
  let watch = null, speed = {}, most = SIZES.length - 1, since = 0;
  function judge(now, fresh) {
    // A browser needs a moment to get up to speed, and only the size on the screen can be judged.
    if (opening || canvas.width !== SIZES[size][0]) { watch = null; since = now; return; }
    if (now - since < 1000) return;
    watch ||= { from: now, beats: 0, shown: 0, work: 0 };
    watch.beats++;
    if (fresh) watch.shown++;
    const time = (now - watch.from) / 1000;
    if (time < 2.5) return;
    speed = { pictures: watch.shown / time, each: watch.work / watch.shown };
    const share = watch.shown / watch.beats, room = rhythm * every;
    watch = null;
    const cost = to => speed.each * (SIZES[to][0] / SIZES[size][0]) ** 2;
    let to = size;
    if (share < 0.9) {
      while (to > 0 && (to === size || cost(to) > room * 0.85)) to--;
      most = to;
    } else while (to < most && SIZES[to][0] * 1.1 < canvas.clientWidth * devicePixelRatio && cost(to + 1) < room * 0.8) to++;
    if (to === size) return;
    size = to;
    kept.set('width', SIZES[size][0]);
    head.postMessage({ wish: { size: SIZES[size], soon: share < 0.7 } });
  }

  // For measuring, from the console.
  window.bloodstream = { get state() { return { shown, size: [canvas.width, canvas.height], wants: SIZES[size][0], hands: hands.length, opening, gaps, beats: 1000 / rhythm / every, ...speed }; } };
  const phone = document.getElementById('phone');
  if (matchMedia('(any-pointer: fine)').matches || Math.min(innerWidth, innerHeight) > 700) begin().catch(sorry);
  else {
    wait.hidden = true;
    phone.hidden = false;
    document.getElementById('anyway').onclick = () => { phone.remove(); wait.hidden = false; begin().catch(sorry); };
  }
})();
