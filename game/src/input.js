// input.js — keyboard and mouse for the keeper. WASD/arrows move,
// Shift runs, Space jumps (or interacts when a prompt shows), E mounts
// vehicles, F lights lanterns and talks, M opens the map, wheel zooms,
// clicking the ground sets a walk-to marker.

export function createInput(canvas, hooks) {
  const keys = new Set();
  const input = {
    x: 0, y: 0, run: false, jump: false, interact: false,
    zoom: 1, mouseX: 0, mouseY: 0,
  };
  let jumpQueued = false;
  let interactQueued = false;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return [
      (event.clientX - rect.left) / rect.width * canvas.width,
      (event.clientY - rect.top) / rect.height * canvas.height,
    ];
  }

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) event.preventDefault();
    if (event.repeat) return;
    keys.add(code);
    hooks.onFirstGesture();
    if (code === 'Space') jumpQueued = true;
    if (code === 'KeyF' || code === 'KeyE') interactQueued = true;
    if (code === 'KeyM') hooks.onMapToggle();
    if (code === 'Escape') hooks.onEscape();
    if (code === 'Enter') hooks.onEnter();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousemove', (event) => {
    const [x, y] = toCanvas(event);
    input.mouseX = x;
    input.mouseY = y;
  });
  canvas.addEventListener('mousedown', (event) => {
    hooks.onFirstGesture();
    const [x, y] = toCanvas(event);
    hooks.onClick(x, y);
  });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    input.zoom = Math.max(0.55, Math.min(1.35, input.zoom - Math.sign(event.deltaY) * 0.09));
  }, { passive: false });

  input.poll = function poll() {
    let x = 0, y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    input.x = x;
    input.y = y;
    input.run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    input.jump = jumpQueued;
    input.interact = interactQueued;
    jumpQueued = false;
    interactQueued = false;
    return input;
  };
  return input;
}
