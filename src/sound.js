/* Plays the custom bird sound from /bird.mp3.
   Browsers only allow sound after the visitor interacts with the page,
   so sound is switched on with the Sound button in the navigation. */
let audio = null;
let enabled = false;
let stopTimer = null;

function getAudio() {
  if (!audio) {
    audio = new Audio('/bird.mp3');
    audio.preload = 'auto';
  }
  return audio;
}

export function setSound(on) {
  enabled = on;
  const el = getAudio();
  if (on) {
    el.load();
  } else {
    clearTimeout(stopTimer);
    el.pause();
    el.currentTime = 0;
  }
}

export function isSoundOn() {
  return enabled;
}

export function flutter(duration = 1.2) {
  if (!enabled) return;
  const el = getAudio();
  clearTimeout(stopTimer);
  el.currentTime = 0;
  el.volume = 1;
  el.play().catch(() => {});

  // Stop the clip when the flight ends (with a brief fade out)
  const ms = Math.max(300, duration * 1000);
  stopTimer = setTimeout(() => {
    const fadeStart = el.volume;
    const steps = 8;
    let i = 0;
    const fade = setInterval(() => {
      i += 1;
      el.volume = Math.max(0, fadeStart * (1 - i / steps));
      if (i >= steps) {
        clearInterval(fade);
        el.pause();
        el.currentTime = 0;
        el.volume = 1;
      }
    }, 30);
  }, ms);
}
