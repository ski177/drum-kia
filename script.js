const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function createNoiseBuffer() {
  const bufferSize = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

const noiseBuffer = createNoiseBuffer();

function playNoise(duration, filterFreq, gainVal, type) {
  const source = audioCtx.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = type || 'highpass';
  filter.frequency.value = filterFreq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  source.start();
  source.stop(audioCtx.currentTime + duration);
}

function playTone(freq, duration, type, freqEnd) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (freqEnd) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + duration);
  }
  gain.gain.setValueAtTime(1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const sounds = {
  65: () => { // clap
    for (let i = 0; i < 3; i++) {
      setTimeout(() => playNoise(0.15, 1500, 0.4, 'bandpass'), i * 15);
    }
  },
  83: () => playNoise(0.05, 8000, 0.5),        // hihat
  68: () => playTone(150, 0.5, 'sine', 0.01),   // kick
  70: () => playNoise(0.3, 6000, 0.4),          // openhat
  71: () => playTone(50, 0.8, 'sine', 0.01),    // boom
  72: () => {                                    // ride
    playNoise(0.6, 3000, 0.3, 'bandpass');
    playTone(400, 0.6, 'square', 800);
  },
  74: () => {                                    // snare
    playNoise(0.2, 2000, 0.5);
    playTone(200, 0.15, 'triangle');
  },
  75: () => playTone(100, 0.4, 'sine', 50),     // tom
  76: () => playTone(800, 0.1, 'sine')           // tink
};

function removeTransition(e) {
  if (e.propertyName !== 'transform') return;
  e.target.classList.remove('playing');
}

function playSoundByKeyCode(keyCode) {
  const key = document.querySelector(`.key[data-key="${keyCode}"]`);
  if (!key) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  key.classList.add('playing');
  const sound = sounds[keyCode];
  if (sound) sound();
}

function playSoundOnKeydown(e) {
  playSoundByKeyCode(e.keyCode);
}

function playSoundOnPointer(e) {
  e.preventDefault();
  const keyCode = this.getAttribute('data-key');
  playSoundByKeyCode(keyCode);
}

const keys = Array.from(document.querySelectorAll('.key'));
window.addEventListener('keydown', playSoundOnKeydown);
keys.forEach(key => {
  key.addEventListener('transitionend', removeTransition);
  key.addEventListener('click', playSoundOnPointer);
  key.addEventListener('touchstart', playSoundOnPointer, { passive: false });
});