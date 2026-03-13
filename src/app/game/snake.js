/**
 * Snake Game Logic Module.
 * Manages snake state: positions, direction, growth, and movement.
 */
import {
  DIRECTIONS,
  OPPOSITE,
  isOutOfBounds,
  checkSelfCollision,
  getRandomFoodPosition,
} from '../utils/helpers';

/**
 * Creates a new snake state object.
 * The snake starts at the center of the grid, 3 segments long.
 *
 * @returns {Object} Initial snake state
 */
export function createSnake() {
  return {
    // Body segments: index 0 is the head
    body: [
      { x: 0, z: 0 },
      { x: -1, z: 0 },
      { x: -2, z: 0 },
    ],
    // Current movement direction key
    direction: 'RIGHT',
    // Buffer array to hold rapid inputs (prevents 180-degree death bug)
    directionQueue: [],
    // Whether the snake should grow on next move
    growing: false,
  };
}

/**
 * Attempts to change the snake's direction.
 * Uses a queue system so rapid sequential keypresses are stored
 * and executed perfectly in order.
 *
 * @param {Object} snake - Snake state object
 * @param {string} newDirection - Requested direction ('UP', 'DOWN', 'LEFT', 'RIGHT')
 */
export function changeDirection(snake, newDirection) {
  // Determine the last direction we need to check against.
  // If there are queued moves, check against the last one added.
  // Otherwise, check against the snake's actual current direction.
  const lastDirection = snake.directionQueue.length > 0
    ? snake.directionQueue[snake.directionQueue.length - 1]
    : snake.direction;

  // Don't allow reversing into yourself
  if (OPPOSITE[newDirection] === lastDirection) {
    return;
  }

  // Don't allow duplicate consecutive directions in the queue
  if (newDirection === lastDirection) {
    return;
  }

  // Cap the queue at 3 moves to prevent massive buffers if a user mashes keys
  if (snake.directionQueue.length < 3) {
    snake.directionQueue.push(newDirection);
  }
}

/**
 * Moves the snake one step in the current direction.
 * Handles growth, wall collision, and self collision.
 *
 * @param {Object} snake - Snake state object
 * @param {{x: number, z: number}} foodPos - Current food position
 * @returns {{ ate: boolean, died: boolean, newFoodPos: {x:number, z:number}|null }}
 */
export function moveSnake(snake, foodPos) {
  // Pull the next valid move from our input queue, if any exist
  if (snake.directionQueue.length > 0) {
    snake.direction = snake.directionQueue.shift();
  }

  const dir = DIRECTIONS[snake.direction];
  const head = snake.body[0];

  // Calculate new head position
  const newHead = {
    x: head.x + dir.x,
    z: head.z + dir.z,
  };

  // Check wall collision
  if (isOutOfBounds(newHead)) {
    return { ate: false, died: true, newFoodPos: null };
  }

  // Add new head to front of body
  snake.body.unshift(newHead);

  // Check self collision (after adding new head)
  if (checkSelfCollision(newHead, snake.body)) {
    return { ate: false, died: true, newFoodPos: null };
  }

  // Check if food was eaten
  let ate = false;
  let newFoodPos = null;

  if (newHead.x === foodPos.x && newHead.z === foodPos.z) {
    ate = true;
    // Generate new food position avoiding the snake body
    newFoodPos = getRandomFoodPosition(snake.body);
  } else {
    // Remove tail if not growing
    snake.body.pop();
  }

  return { ate, died: false, newFoodPos };
}

/**
 * Gets the head position of the snake.
 *
 * @param {Object} snake - Snake state object
 * @returns {{x: number, z: number}}
 */
export function getHead(snake) {
  return snake.body[0];
}