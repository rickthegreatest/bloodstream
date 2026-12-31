// One worker of Bloodstream in a web page: the head, or one of the hands. The game, its picture and
// its sound are written in Blood (see src/); this script only carries buffers from one to the other.
'use strict';
const MOST = 9000; // shapes in one picture
const ROWS = 24; // rows of pixels in one strip
let e, handle;
const memory = () => e.memory.buffer;

/** A copy of the program of its own, with nothing in it yet. */
function start(module) {
  e = new WebAssembly.Instance(module, {}).exports;
  e.__wasm_call_ctors?.();
  rooms = {};
}

// Room inside the program, by name, for what goes in and comes out.
let rooms = {};
function room(name, bytes) {
  let r = rooms[name];
  if (!r || r.bytes < bytes) {
    if (r) e.blood_free(r.at, r.bytes);
    r = rooms[name] = { at: e.blood_alloc(bytes, 16) >>> 0, bytes };
    if (!r.at) throw new Error('out of memory');
    // Blood refuses records with nonsense in them, so nothing old may be left here.
    new Uint8Array(memory(), r.at, bytes).fill(0);
  }
  return r.at;
}

// Buffers travel back and forth between the workers, instead of new ones for every picture.
const pool = [];
function take(bytes) {
  let best = -1;
  for (let i = 0; i < pool.length; i++) {
    if (pool[i].byteLength >= bytes && (best < 0 || pool[i].byteLength < pool[best].byteLength)) best = i;
  }
  return best < 0 ? new ArrayBuffer(Math.ceil(bytes * 1.2 / 4096) * 4096) : pool.splice(best, 1)[0];
}
function keep(...buffers) { for (const b of buffers) if (b.byteLength && pool.length < 32) pool.push(b); }
/** Copies `bytes` from the program into a buffer to send away. */
function out(at, bytes) {
  const buffer = take(bytes);
  new Uint8Array(buffer).set(new Uint8Array(memory(), at, bytes));
  return buffer;
}
/** Copies `bytes` of a buffer into the program, and returns where they are. */
function put(name, buffer, bytes) {
  const at = room(name, bytes || 16);
  new Uint8Array(memory(), at, bytes).set(new Uint8Array(buffer, 0, bytes));
  return at;
}
/** Tells the page when something breaks, and where. */
const safe = work => event => { try { work(event); } catch (error) { self.postMessage({ failed: error.stack || String(error) }); } };

self.onmessage = safe(({ data: m }) => {
  if (!m.start) return;
  start(m.module);
  m.start === 'head' ? head(m) : hand(m);
});

// ---- a hand: paints the strips it is asked for ---------------------------------------------------

function hand({ module, w, h, port }) {
  handle = e.bs_hand(w, h);
  const work = {
    // A picture comes in two halves: first the shapes, and how brightly they shine...
    paint({ id, first, last, order, shapes, parts, counts, back }) {
      const begun = performance.now(), most = w * h / 2;
      keep(...back);
      e.bs_paint(handle, put('order', order, e.bs_bytes(0)), 1, put('shapes', shapes, counts[0] * e.bs_bytes(1)), counts[0], put('parts', parts, counts[1] * e.bs_bytes(2)), counts[1]);
      const at = room('light', most * 4), n = e.bs_shine(handle, first, last, at, most), glow = out(at, n * 4);
      port.postMessage({ do: 'shine', id, first, last, glow, n, took: performance.now() - begun, back: [order, shapes, parts] }, [glow, order, shapes, parts]);
    },
    // ...then the glow of all together, and the pixels for the page.
    finish({ id, first, last, glow, n }) {
      const size = (last - first) * ROWS * w, at = room('pixels', size * 4);
      e.bs_finish(handle, first, last, put('light', glow, n * 4), n, at, size);
      keep(glow);
      const pixels = out(at, size * 4);
      self.postMessage({ id, first, last, w, h, pixels }, [pixels]);
    },
    // A level: some strips of it, and the pictures of the heart. What one hand made goes round all others.
    site(m) {
      // A program cannot give memory back, and the beating heart takes a lot: so every level gets a new one.
      [w, h] = m.size;
      pool.length = 0;
      start(module);
      handle = e.bs_hand(w, h);
      e.bs_site(handle, m.map);
    },
    strips({ first, last }) {
      e.bs_strips(handle, first, last);
      const most = (last - first) * ROWS * w * 9, at = room('ground', most * 4), n = e.bs_ground(handle, first, last, at, most), data = out(at, n * 4);
      port.postMessage({ do: 'pass', what: 'ground', first, last, data, n }, [data]);
    },
    ground(m) {
      e.bs_ground_in(handle, m.first, m.last, put('ground', m.data, m.n * 4), m.n);
      port.postMessage({ ...m, do: 'pass' }, [m.data]);
    },
    settle() { port.postMessage({ do: 'settled', arts: e.bs_settle(handle) }); },
    forge({ first }) {
      const n = e.bs_forge(handle, first), at = room('ground', n * 4);
      e.bs_art(handle, first, at, n);
      const data = out(at, n * 4);
      port.postMessage({ do: 'pass', what: 'art', first, data, n }, [data]);
    },
    art(m) {
      e.bs_art_in(handle, m.first, put('ground', m.data, m.n * 4), m.n);
      port.postMessage({ ...m, do: 'pass' }, [m.data]);
    },
  };
  port.onmessage = safe(({ data }) => work[data.do](data));
  self.onmessage = ({ data }) => { if (data.back) keep(data.back); };
  self.postMessage({ ready: true });
}

// ---- the head: plays the game, divides the picture, spreads the light, makes the sound -----------

function head({ w, h, ports, body, run, today, salt }) {
  const bytes = [0, 1, 2].map(i => e.bs_bytes(i));
  const speed = ports.map(() => 1); // strips a millisecond
  const owed = ports.map(() => []); // buffers to give back to each hand
  let strips = h / ROWS, wish = null;
  let id = 0, busy = [], waiting = 0, next = null; // the picture being made, and the frame after it
  let level = 0, opening = null; // the level, and how far its painting is

  handle = e.bs_head(w, h);
  const text = s => new TextEncoder().encode(s || ' ');
  const one = text(body), two = text(run);
  e.bs_wake(handle, put('body', one.buffer, one.length), one.length, put('run', two.buffer, two.length), two.length, today, salt);

  function write(what) {
    const most = 1 << 17, at = room('text', most), n = e.bs_text(handle, what === 'run' ? 1 : 0, at, most);
    self.postMessage({ keep: what, text: new TextDecoder().decode(memory().slice(at, at + n)) });
  }

  /** Who paints which strips: each hand as many as it is quick. */
  function divide() {
    if (opening) return [[0, 0, strips]];
    const all = speed.reduce((a, b) => a + b), out = [];
    let sum = 0, from = 0;
    speed.forEach((v, i) => {
      sum += v;
      const left = speed.length - 1 - i;
      const to = left ? Math.max(from + 1, Math.min(strips - left, Math.round(strips * sum / all))) : strips;
      out.push([i, from, to]);
      from = to;
    });
    return out;
  }

  /** One frame of the game, and the picture of it. */
  function play(m) {
    if (waiting) { next = m; return; }
    const n = m.input.length, input = room('input', n * 4);
    new Float32Array(memory(), input, n).set(m.input);
    const asks = e.bs_play(handle, input, n, m.real);
    if (asks & 64) write('body');
    if (asks & 128) write('run');
    if (asks & 8) open(asks >> 4 & 3); else if (wish?.soon && asks & 256) open(level);
    e.bs_list(handle);
    id++;
    busy = divide();
    waiting = busy.length;
    self.postMessage({ frame: id, bands: busy.length, pointer: asks & 3, full: !!(asks & 4), opening: !!opening });
    const o = room('order', bytes[0]), s = room('shapes', MOST * bytes[1]), p = room('parts', MOST * bytes[2]);
    for (const [i, first, last] of busy) {
      e.bs_order(handle, first, last, o, 1, s, MOST, p, MOST);
      const counts = [...new Uint32Array(memory(), o + 24, 2)]; // shapes and parts, behind six other numbers
      const order = out(o, bytes[0]), shapes = out(s, counts[0] * bytes[1]), parts = out(p, counts[1] * bytes[2]), back = owed[i].splice(0);
      ports[i].postMessage({ do: 'paint', id, first, last, order, shapes, parts, counts, back }, [order, shapes, parts, ...back]);
    }
    listen();
  }
  function shine(i, m) {
    e.bs_gather(handle, m.first, m.last, put('light', m.glow, m.n * 4), m.n);
    keep(...m.back);
    owed[i].push(m.glow);
    if (!opening) speed[i] += ((m.last - m.first) / Math.max(m.took, 0.05) - speed[i]) * 0.12;
    if (--waiting) return;
    e.bs_spread(handle);
    const most = w * h / 2, at = room('light', most * 4);
    for (const [j, first, last] of busy) {
      const n = e.bs_light(handle, first, last, at, most), glow = out(at, n * 4);
      ports[j].postMessage({ do: 'finish', id, first, last, glow, n }, [glow]);
    }
    if (next) { const m = next; next = null; play(m); }
  }

  // A level is painted by all hands but the first, which keeps the screen alive meanwhile. It is dark
  // until all is there, so this is also the moment for another size of picture.
  function open(map) {
    level = map;
    if (wish) {
      [w, h] = wish.size;
      wish = null;
      strips = h / ROWS;
      e.bs_resize(handle, w, h);
    }
    const jobs = [];
    for (let first = 0; first < strips; first += 3) jobs.push({ do: 'strips', first, last: Math.min(first + 3, strips) });
    opening = { jobs, crew: ports.length > 1 ? ports.slice(1) : ports, grounds: jobs.length, arts: 0, made: 0, settled: 0 };
    for (const p of ports) p.postMessage({ do: 'site', map, size: [w, h] });
    for (const p of opening.crew) give(p);
  }
  function give(port) { const job = opening.jobs.shift(); if (job) port.postMessage(job); }
  /** What a hand made or took over goes on to the next; after the last one it is done. */
  function pass(i, m) {
    const fresh = !m.to;
    const to = m.to || ports.map((_, j) => j).filter(j => j !== i);
    if (fresh && opening.crew.includes(ports[i])) give(ports[i]);
    if (to.length) { ports[to[0]].postMessage({ ...m, do: m.what, to: to.slice(1) }, [m.data]); return; }
    if (m.what === 'ground') { if (--opening.grounds === 0) for (const p of ports) p.postMessage({ do: 'settle' }); } else opening.made++;
    progress();
  }
  function settled(i, m) {
    if (!opening.settled++) for (opening.arts = m.arts; opening.jobs.length < m.arts;) opening.jobs.push({ do: 'forge', first: opening.jobs.length });
    if (opening.crew.includes(ports[i])) give(ports[i]);
    progress();
  }
  function progress() {
    const { grounds, settled, arts, made } = opening, all = Math.ceil(strips / 3);
    const done = settled === ports.length && made === arts;
    e.bs_ready(handle, done ? 1 : Math.min(0.99, 0.25 * (1 - grounds / all) + (arts ? 0.75 * made / arts : 0)));
    if (done) opening = null;
  }

  ports.forEach((port, i) => port.onmessage = safe(({ data: m }) => {
    if (m.do === 'shine') shine(i, m); else if (m.do === 'pass') pass(i, m); else settled(i, m);
  }));

  // Sound is made a little ahead of what is heard, and more of it while a level opens.
  const CHUNK = 256;
  let ear = null, made = 0, heard = 0, gaps = 0;
  function listen() {
    if (!ear) return;
    const at = room('sound', CHUNK * 8);
    for (const ahead = opening ? 9600 : 2048; made < heard + ahead; made += CHUNK) {
      e.bs_sound(handle, at, CHUNK * 2);
      const mix = memory().slice(at, at + CHUNK * 8);
      ear.postMessage(mix, [mix]);
    }
  }
  function hear({ data: [far, none] }) {
    heard = far;
    if (none !== gaps) self.postMessage({ gaps: gaps = none });
    listen();
  }

  self.onmessage = safe(({ data: m }) => {
    if (m.input) play(m);
    else if (m.wish) wish = m.wish;
    else if (m.ear) { ear = m.ear; ear.onmessage = safe(hear); listen(); }
    else if (m.leave) { if (e.bs_leave(handle, m.leave)) write('run'); }
  });
  self.postMessage({ ready: true });
}
