/**
 * Food Management Module.
 * Handles food positioning logic (visual rendering is in the 3D scene).
 */
import { getRandomFoodPosition } from '../utils/helpers';

/**
 * Creates the initial food state.
 *
 * @param {Array<{x: number, z: number}>} snakeBody - Initial snake positions to avoid
 * @returns {{x: number, z: number}} Initial food position
 */
export function createFood(snakeBody) {
  return getRandomFoodPosition(snakeBody);
}

/**
 * Generates a new food position.
 *
 * @param {Array<{x: number, z: number}>} snakeBody - Current snake body to avoid
 * @returns {{x: number, z: number}} New food position
 */
export function respawnFood(snakeBody) {
  return getRandomFoodPosition(snakeBody);
}