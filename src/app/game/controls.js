/**
 * Input Controls Module.
 * Handles keyboard and mouse input for desktop and exposes
 * direction change interface for mobile buttons.
 */

/**
 * Sets up event listeners for keyboard and mouse input.
 * Returns a cleanup function to remove listeners.
 *
 * @param {function} onDirectionChange - Callback receiving direction string
 * @returns {function} Cleanup function to remove event listeners
 */
export function setupKeyboardControls(onDirectionChange) {
  // --- KEYBOARD CONTROLS ---
  const keyMap = {
    ArrowUp: 'UP',
    ArrowDown: 'DOWN',
    ArrowLeft: 'LEFT',
    ArrowRight: 'RIGHT',
    // WASD support
    KeyW: 'UP',
    KeyS: 'DOWN',
    KeyA: 'LEFT',
    KeyD: 'RIGHT',
    // Vim keys for fun
    KeyK: 'UP',
    KeyJ: 'DOWN',
    KeyH: 'LEFT',
    KeyL: 'RIGHT',
  };

  function handleKeyDown(event) {
    const direction = keyMap[event.code];
    if (direction) {
      event.preventDefault();
      onDirectionChange(direction);
    }
  }

  // --- MOUSE CONTROLS ---
  function handleMouseDown(event) {
    // Prevent default to avoid highlighting text/elements accidentally
    event.preventDefault();

    // Get the center of the window
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    // Calculate distance from center to the click
    const deltaX = event.clientX - centerX;
    const deltaY = event.clientY - centerY;

    let newDirection;

    // Determine if the click is more horizontal or vertical
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal click
      newDirection = deltaX > 0 ? 'RIGHT' : 'LEFT';
    } else {
      // Vertical click (Note: browser Y coordinates increase downwards)
      newDirection = deltaY > 0 ? 'DOWN' : 'UP';
    }

    onDirectionChange(newDirection);
  }

  // Attach listeners
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('mousedown', handleMouseDown);

  // Return cleanup function
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('mousedown', handleMouseDown);
  };
}

/**
 * Provides a touch direction handler for mobile controls.
 * Simply wraps the callback for consistent interface.
 *
 * @param {function} onDirectionChange - Direction change callback
 * @returns {function} Handler that accepts a direction string
 */
export function createTouchHandler(onDirectionChange) {
  return (direction) => {
    onDirectionChange(direction);
  };
}