let audio: AudioContext | undefined;

/**
 * Safari plays sound only from an audio context that a tap has started, so call this from the
 * tap that starts the timer.
 */
export function prepareSound() {
  if (typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  void audio.resume();
}

/** The end of rest: vibration where the browser has it (not on iPhone) and three short beeps. */
export function playSignal() {
  if ('vibrate' in navigator) navigator.vibrate([300, 150, 300]);
  if (!audio) return;

  const start = audio.currentTime;
  for (const offset of [0, 0.3, 0.6]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.0001, start + offset);
    volume.gain.exponentialRampToValueAtTime(0.5, start + offset + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.2);
    tone.connect(volume).connect(audio.destination);
    tone.start(start + offset);
    tone.stop(start + offset + 0.22);
  }
}
