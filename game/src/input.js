// Turkey Escape — keyboard, mouse and touch input.
// One job: turn every device's controls into the same four verbs the game
// understands: up, down, jump, start.
'use strict';

function makeTurkeyInput(callbacks) {
  const held = { up: false, down: false, jump: false };
  let touchLane = 0;

  function fire(name) {
    if (typeof callbacks[name] === 'function') callbacks[name]();
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') {
      held.up = true;
      fire('moveUp');
      event.preventDefault();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      held.down = true;
      fire('moveDown');
      event.preventDefault();
    } else if (key === ' ') {
      held.jump = true;
      fire('jump');
      event.preventDefault();
    } else if (key === 'Enter') {
      fire('start');
      event.preventDefault();
    } else if (key === 'p' || key === 'P') {
      fire('pause');
    }
  }

  function onKeyUp(event) {
    const key = event.key;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') held.up = false;
    if (key === 'ArrowDown' || key === 's' || key === 'S') held.down = false;
    if (key === ' ') held.jump = false;
  }

  function bindButton(element, name) {
    if (!element) return;
    const handler = (event) => {
      event.preventDefault();
      fire(name);
    };
    element.addEventListener('pointerdown', handler);
    element.addEventListener('click', (event) => event.preventDefault());
  }

  function bindSwipe(element) {
    if (!element || !('PointerEvent' in window)) return;
    let startX = 0;
    let startY = 0;
    element.addEventListener('pointerdown', (event) => {
      startX = event.clientX;
      startY = event.clientY;
    });
    element.addEventListener('pointerup', (event) => {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(dx)) {
        fire(dy < 0 ? 'moveUp' : 'moveDown');
      } else if (Math.abs(dx) > 28) {
        fire(dx > 0 ? 'dash' : 'brake');
      } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        fire('tap');
      }
    });
  }

  function attach() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    bindButton(document.getElementById('btn-up'), 'moveUp');
    bindButton(document.getElementById('btn-down'), 'moveDown');
    bindButton(document.getElementById('btn-jump'), 'jump');
    bindButton(document.getElementById('btn-start'), 'start');
    bindSwipe(document.getElementById('game-canvas'));
  }

  return { attach, held, get touchLane() { return touchLane; } };
}
