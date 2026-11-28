// All sound is synthesised with WebAudio: no audio files, no network.
// Gobbles, jumps, coins, thuds, dashes and a little win tune.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, duration, type, volume, when = 0, slideTo = null) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function noise(duration, volume, when = 0, lowpass = 1200) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(start);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.16, 0, 620);
    },
    dash() {
      noise(0.22, 0.14, 0, 2400);
      tone(180, 0.2, 'sawtooth', 0.05, 0, 420);
    },
    corn(golden) {
      tone(golden ? 1320 : 880, 0.1, 'triangle', 0.16, 0, golden ? 1760 : 1320);
      if (golden) tone(1760, 0.14, 'triangle', 0.12, 0.08, 2200);
    },
    power() {
      tone(520, 0.12, 'triangle', 0.16, 0, 780);
      tone(780, 0.16, 'triangle', 0.14, 0.1, 1170);
    },
    stumble() {
      noise(0.18, 0.2, 0, 900);
      tone(140, 0.22, 'sawtooth', 0.12, 0, 70);
    },
    grab() {
      tone(220, 0.3, 'sawtooth', 0.18, 0, 55);
      noise(0.3, 0.16, 0, 700);
    },
    gobble() {
      // Two clucks and a warble: the turkey's own voice.
      tone(420, 0.09, 'square', 0.07, 0, 300);
      tone(420, 0.09, 'square', 0.07, 0.12, 300);
      tone(520, 0.16, 'square', 0.06, 0.24, 700);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.14, 0, 370);
      tone(311, 0.22, 'sawtooth', 0.14, 0.2, 294);
      tone(233, 0.5, 'sawtooth', 0.14, 0.4, 220);
    },
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.16, i * 0.13));
      tone(1319, 0.4, 'triangle', 0.14, 0.55);
    },
    click() {
      tone(660, 0.06, 'triangle', 0.1);
    },
  };
}
