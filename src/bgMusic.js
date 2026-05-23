let bgAudio = null;

export function startBgMusic(level) {
  stopBgMusic();
  try {
    bgAudio = new Audio(`${process.env.PUBLIC_URL}/audio/level${level}.wav`);
    bgAudio.loop = true;
    bgAudio.volume = 0.3;
    bgAudio.play().catch(() => {});
  } catch (e) {}
}

export function stopBgMusic() {
  if (bgAudio) {
    bgAudio.pause();
    bgAudio.currentTime = 0;
    bgAudio = null;
  }
}
