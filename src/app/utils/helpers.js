/**
 * Utility helpers for the 3D Snake Game.
 * Contains pure functions for game logic calculations.
 */

// Grid configuration constants
export const GRID_SIZE = 20; // Total grid squares in each direction
export const CELL_SIZE = 1;  // Size of each grid cell in 3D units
export const HALF_GRID = GRID_SIZE / 2;

// Game speed configuration
export const BASE_SPEED = 180;       // Starting interval in ms (slower = easier)
export const MIN_SPEED = 70;         // Fastest possible interval
export const SPEED_DECREASE = 3;     // Ms to decrease per food eaten
export const MAX_SPEED_LEVEL = 10;   // Maximum speed level for UI indicator

/**
 * Direction vectors for snake movement on the XZ plane.
 * Y is always 0 since the snake moves on a flat grid.
 */
export const DIRECTIONS = {
  UP:    { x: 0, z: -1 },
  DOWN:  { x: 0, z: 1 },
  LEFT:  { x: -1, z: 0 },
  RIGHT: { x: 1, z: 0 },
};

/**
 * Map of opposite directions to prevent 180-degree turns.
 * Snake cannot reverse into itself.
 */
export const OPPOSITE = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

/**
 * Generates a random grid position within bounds.
 * Avoids positions occupied by the snake body.
 *
 * @param {Array<{x: number, z: number}>} snakeBody - Current snake positions
 * @returns {{x: number, z: number}} Random unoccupied grid position
 */
export function getRandomFoodPosition(snakeBody) {
  let position;
  let attempts = 0;
  const maxAttempts = GRID_SIZE * GRID_SIZE; // Prevent infinite loop

  do {
    position = {
      x: Math.floor(Math.random() * GRID_SIZE) - HALF_GRID,
      z: Math.floor(Math.random() * GRID_SIZE) - HALF_GRID,
    };
    attempts++;
  } while (
    attempts < maxAttempts &&
    snakeBody.some(seg => seg.x === position.x && seg.z === position.z)
  );

  return position;
}

/**
 * Checks if a position is outside the grid boundaries.
 *
 * @param {{x: number, z: number}} pos - Position to check
 * @returns {boolean} True if the position is out of bounds
 */
export function isOutOfBounds(pos) {
  return (
    pos.x < -HALF_GRID ||
    pos.x >= HALF_GRID ||
    pos.z < -HALF_GRID ||
    pos.z >= HALF_GRID
  );
}

/**
 * Checks if the snake head collides with any body segment.
 *
 * @param {{x: number, z: number}} head - Head position
 * @param {Array<{x: number, z: number}>} body - Full body array (including head)
 * @returns {boolean} True if head overlaps with body (excluding itself)
 */
export function checkSelfCollision(head, body) {
  // Start from index 1 to skip the head itself
  for (let i = 1; i < body.length; i++) {
    if (body[i].x === head.x && body[i].z === head.z) {
      return true;
    }
  }
  return false;
}

/**
 * Calculates the current game speed based on score.
 *
 * @param {number} score - Current game score
 * @returns {number} Interval in milliseconds
 */
export function calculateSpeed(score) {
  return Math.max(MIN_SPEED, BASE_SPEED - score * SPEED_DECREASE);
}

/**
 * Gets the speed level (1-10) for the UI indicator.
 *
 * @param {number} score - Current game score
 * @returns {number} Speed level from 1 to MAX_SPEED_LEVEL
 */
export function getSpeedLevel(score) {
  const speed = calculateSpeed(score);
  const range = BASE_SPEED - MIN_SPEED;
  const current = BASE_SPEED - speed;
  const level = Math.ceil((current / range) * MAX_SPEED_LEVEL);
  return Math.max(1, Math.min(MAX_SPEED_LEVEL, level));
}

/**
 * Linear interpolation helper.
 *
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} Interpolated value
 */
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

/**
 * Clamps a value between min and max.
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}