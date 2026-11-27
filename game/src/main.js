// Turkey Escape — the game loop, sounds and page wiring.
// One job: run the world, draw it every frame, and keep the page's HUD,
// buttons and sounds in step. All rules live in world.js, all pixels in
// render.js.
'use strict';

function makeTurkeySound() {
  let audio = null;
  let enabled = true;

  function context() {
    if (!audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audio = new AudioContext();
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  function beep(freq, duration, type, volume) {
    if (!enabled) return;
    const ac = context();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume || 0.08, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + duration);
    } catch (error) {
      enabled = false;
    }
  }

  return {
    jump() { beep(520, 0.12, 'triangle', 0.07); },
    corn() { beep(880, 0.09, 'sine', 0.06); beep(1320, 0.08, 'sine', 0.04); },
    hurt() { beep(160, 0.25, 'sawtooth', 0.09); },
    escape() { beep(523, 0.15, 'triangle', 0.08); beep(659, 0.15, 'triangle', 0.08); beep(784, 0.3, 'triangle', 0.09); },
    toggle() { enabled = !enabled; return enabled; },
  };
}

function startTurkeyGame() {
  const canvas = document.getElementById('game-canvas');
  const api = makeTurkeyWorld(seedFromUrl());
  const world = api.world;
  const renderer = makeTurkeyRenderer(canvas);
  const sound = makeTurkeySound();
  const statusEl = document.getElementById('game-status');
  const startBtn = document.getElementById('btn-start');
  const soundBtn = document.getElementById('btn-sound');
  let lastHearts = world.hearts;
  let lastCorns = 0;
  let lastState = world.state;
  let lastTime = performance.now();

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function startRun() {
    if (world.state === 'playing') return;
    api.resetRun();
    lastHearts = world.hearts;
    lastCorns = 0;
    lastState = 'playing';
    setStatus('Running! Dodge everything, grab the corn.');
    if (startBtn) startBtn.textContent = '↻ Restart run';
  }

  const input = makeTurkeyInput({
    moveUp: () => api.moveTurkeyUp(),
    moveDown: () => api.moveTurkeyDown(),
    jump: () => { api.jumpTurkey(); sound.jump(); },
    dash: () => api.dashTurkey(),
    brake: () => { world.speed = Math.max(120, world.speed - 60); },
    start: () => startRun(),
    tap: () => {
      if (world.state !== 'playing') startRun();
      else { api.jumpTurkey(); sound.jump(); }
    },
    pause: () => {
      if (world.state === 'playing') {
        world.state = 'paused';
        setStatus('Paused — press P to keep running.');
      } else if (world.state === 'paused') {
        world.state = 'playing';
        setStatus('Running!');
      }
    },
  });
  input.attach();

  if (startBtn) startBtn.addEventListener('click', (event) => { event.preventDefault(); startRun(); });
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const on = sound.toggle();
      soundBtn.textContent = on ? '🔊 Sound on' : '🔇 Sound off';
    });
  }

  const shot = shotFromUrl();
  const staged = shot !== null;
  if (shot) {
    stageTurkeyShot(api, shot, seedFromUrl());
    lastHearts = world.hearts;
    lastState = world.state;
    setStatus('Screenshot scene: ' + shot + '. Open without ?shot= to play.');
  } else {
    setStatus('Press ENTER or tap START — the farmer is already sharpening his knife.');
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    // A staged screenshot scene (?shot=) is a frozen frame of the game's
    // own render: it must not keep simulating, or the turkey would run
    // into the staged oven before the screenshot lands.
    if (world.state === 'playing' && !staged) api.update(dt);
    if (world.state === 'playing' && world.hearts < lastHearts) sound.hurt();
    if (world.state === 'playing' && world.cornsEaten > lastCorns) sound.corn();
    if (world.state === 'escaped' && lastState !== 'escaped') sound.escape();
    if (world.state === 'caught' && lastState !== 'caught') sound.hurt();
    lastHearts = world.hearts;
    lastCorns = world.cornsEaten;
    lastState = world.state;
    renderer.render(world);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  // A small handle for play-testing and screenshots: the game itself.
  window.TURKEY_ESCAPE = {
    world,
    startRun,
    moveUp: () => api.moveTurkeyUp(),
    moveDown: () => api.moveTurkeyDown(),
    jump: () => api.jumpTurkey(),
  };
  return window.TURKEY_ESCAPE;
}

document.addEventListener('DOMContentLoaded', startTurkeyGame);
