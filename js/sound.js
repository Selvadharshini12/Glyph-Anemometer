const EFFECTS = {
  button: { cooldown: 0.07, notes: [{ frequency: 420, duration: 0.045, volume: 0.09 }] },
  rotor: { cooldown: 0.055, notes: [{ frequency: 285, endFrequency: 355, duration: 0.055, volume: 0.12 }] },
  target: {
    cooldown: 0.35,
    notes: [
      { frequency: 590, duration: 0.09, volume: 0.14 },
      { frequency: 790, delay: 0.08, duration: 0.12, volume: 0.14 },
    ],
  },
  warning: {
    cooldown: 2.5,
    notes: [
      { frequency: 360, duration: 0.13, volume: 0.15 },
      { frequency: 285, delay: 0.16, duration: 0.17, volume: 0.15 },
    ],
  },
  victory: {
    cooldown: 4,
    notes: [
      { frequency: 520, duration: 0.13, volume: 0.15 },
      { frequency: 660, delay: 0.12, duration: 0.15, volume: 0.15 },
      { frequency: 790, delay: 0.26, duration: 0.28, volume: 0.17 },
    ],
  },
  gameover: {
    cooldown: 4,
    notes: [
      { frequency: 410, duration: 0.17, volume: 0.14 },
      { frequency: 310, delay: 0.15, duration: 0.2, volume: 0.14 },
      { frequency: 225, delay: 0.33, duration: 0.28, volume: 0.14 },
    ],
  },
};

export class SoundEffects {
  constructor(documentRef) {
    this.windowRef = documentRef.defaultView;
    this.toggleButton = documentRef.getElementById('sound-toggle');
    this.AudioContext = this.windowRef.AudioContext || this.windowRef.webkitAudioContext;
    this.enabled = Boolean(this.AudioContext);
    this.context = null;
    this.masterGain = null;
    this.lastPlayed = new Map();
    this.activeVoices = 0;
    this.updateToggle();
  }

  unlock() {
    if (!this.enabled || !this.AudioContext) return;
    if (!this.context) {
      this.context = new this.AudioContext();
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') {
      this.context.resume().catch(() => {
        this.setEnabled(false);
      });
    }
  }

  toggle() {
    if (!this.AudioContext) return;
    this.setEnabled(!this.enabled);
  }

  play(name) {
    const effect = EFFECTS[name];
    if (!this.enabled || !this.context || !effect) return;

    const now = this.context.currentTime;
    const previous = this.lastPlayed.get(name) || -Infinity;
    if (now - previous < effect.cooldown) return;
    this.lastPlayed.set(name, now);

    for (const note of effect.notes) {
      if (this.activeVoices >= 6) break;
      this.playTone(note, now + (note.delay || 0));
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.masterGain && this.context) {
      const now = this.context.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(enabled ? 0.28 : 0, now, 0.012);
    }
    this.updateToggle();
  }

  updateToggle() {
    if (!this.toggleButton) return;
    this.toggleButton.disabled = !this.AudioContext;
    this.toggleButton.textContent = this.enabled ? 'SFX ON' : 'SFX OFF';
    this.toggleButton.setAttribute('aria-pressed', String(this.enabled));
    this.toggleButton.setAttribute(
      'aria-label',
      this.AudioContext
        ? `Sound effects ${this.enabled ? 'on' : 'off'}. Click to ${this.enabled ? 'mute' : 'enable'}.`
        : 'Sound effects are not supported in this browser.',
    );
    this.toggleButton.title = this.AudioContext
      ? `Sound effects ${this.enabled ? 'on' : 'off'}`
      : 'Web Audio is not supported in this browser';
  }

  playTone(note, startTime) {
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    const endTime = startTime + note.duration;
    const peak = note.volume;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(note.frequency, startTime);
    if (note.endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(note.endFrequency, endTime);
    }
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.linearRampToValueAtTime(peak, startTime + 0.012);
    envelope.gain.setValueAtTime(peak, Math.max(startTime + 0.013, endTime - 0.025));
    envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
    oscillator.connect(envelope);
    envelope.connect(this.masterGain);

    this.activeVoices += 1;
    oscillator.addEventListener('ended', () => {
      this.activeVoices -= 1;
      oscillator.disconnect();
      envelope.disconnect();
    }, { once: true });
    oscillator.start(startTime);
    oscillator.stop(endTime + 0.01);
  }
}
