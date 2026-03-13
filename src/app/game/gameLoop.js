/**
 * Game Loop Module.
 * Manages the main game loop using requestAnimationFrame for smooth 3D rendering,
 * while keeping the game logic (ticks) running at a fixed, controllable speed.
 */

export function createGameLoop(onTick, getScore) {
  let animationFrameId;
  let lastTime = 0;
  let timeAccumulator = 0;
  let isRunning = false;

  // ==========================================
  // ⚙️ SPEED CONFIGURATION
  // ==========================================
  
  // Base speed in milliseconds (How long to wait before the snake moves 1 grid space).
  // Increase this number (e.g., 200) to make the game slower and easier.
  // Decrease it (e.g., 100) to make it faster and harder.
  const BASE_SPEED_MS = 150; 
  
  // The absolute fastest the snake can go, no matter how high the score gets.
  const MIN_SPEED_MS = 70; 
  
  // How many milliseconds to subtract from the delay per point scored.
  // Example: At 2, eating 10 apples makes the delay 20ms faster (150 -> 130).
  const SPEED_DECREASE_PER_FOOD = 2; 

  /**
   * Calculates the current tick rate based on the player's score.
   */
  function getCurrentSpeed() {
    const score = getScore ? getScore() : 0;
    const currentSpeed = BASE_SPEED_MS - (score * SPEED_DECREASE_PER_FOOD);
    
    // Clamp the speed so it never goes faster than our minimum allowed time
    return Math.max(MIN_SPEED_MS, currentSpeed);
  }

  /**
   * The core loop driven by the browser's render cycle.
   */
  function loop(timestamp) {
    if (!isRunning) return;

    if (!lastTime) {
      lastTime = timestamp;
    }

    // Calculate how much time has passed since the last frame
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    timeAccumulator += deltaTime;

    const currentTickRate = getCurrentSpeed();

    // If enough time has accumulated, trigger the game logic (move the snake)
    while (timeAccumulator >= currentTickRate) {
      onTick();
      timeAccumulator -= currentTickRate;

      // Safety Catch: If the user switches browser tabs, requestAnimationFrame pauses.
      // When they return, a massive delta time could cause the loop to run hundreds
      // of times instantly. This prevents the "tab-switching death" bug.
      if (timeAccumulator > currentTickRate * 3) {
        timeAccumulator = 0;
      }
    }

    // Request the next frame
    animationFrameId = requestAnimationFrame(loop);
  }

  // Expose start and stop methods to the main React component
  return {
    start: () => {
      if (!isRunning) {
        isRunning = true;
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(loop);
      }
    },
    stop: () => {
      isRunning = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    },
  };
}