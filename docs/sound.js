// Plays what the head sends, in the order it comes, and says how far it is.
class Speaker extends AudioWorkletProcessor {
  constructor() {
    super();
    this.queue = [];
    this.at = 0;
    this.heard = 0;
    this.gaps = 0; // how often there was nothing to play
    this.blocks = 0;
    this.port.onmessage = ({ data }) => { this.head = data; this.head.onmessage = m => this.queue.push(new Float32Array(m.data)); };
  }
  process(_, [[left, right = left]]) {
    for (let i = 0; i < left.length; i++) {
      const mix = this.queue[0];
      if (!mix) { if (this.heard) this.gaps++; break; }
      left[i] = mix[this.at];
      right[i] = mix[this.at + 1];
      this.heard++;
      if ((this.at += 2) >= mix.length) { this.queue.shift(); this.at = 0; }
    }
    if (++this.blocks % 4 === 0) this.head?.postMessage([this.heard, this.gaps]);
    return true;
  }
}
registerProcessor('speaker', Speaker);
