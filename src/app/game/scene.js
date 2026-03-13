/**
 * Three.js Scene Configuration Module.
 * Defines scene setup parameters and 3D object creation helpers.
 * The actual rendering is handled by @react-three/fiber.
 */
import * as THREE from 'three';
import { GRID_SIZE, CELL_SIZE, HALF_GRID } from '../utils/helpers';

/**
 * Color palette for the 3D scene elements.
 */
export const COLORS = {
  // Snake colors (gradient from head to tail)
  snakeHead: new THREE.Color('#00ff88'),
  snakeMid: new THREE.Color('#00e5ff'),
  snakeTail: new THREE.Color('#0088ff'),

  // Food
  food: new THREE.Color('#ff006e'),
  foodEmissive: new THREE.Color('#ff006e'),

  // Grid
  gridLines: new THREE.Color('#1a3a4a'),
  gridBase: new THREE.Color('#0a0a15'),

  // Walls
  wallColor: new THREE.Color('#00e5ff'),

  // Particles
  particleColor: new THREE.Color('#00ff88'),

  // Lighting
  ambientColor: new THREE.Color('#1a1a3a'),
  directionalColor: new THREE.Color('#ffffff'),
};

/**
 * Camera configuration.
 */
export const CAMERA_CONFIG = {
  fov: 50,
  near: 0.1,
  far: 200,
  // Default position (looking down at an angle)
  position: [0, 22, 18],
  // Look-at target
  target: [0, 0, 0],
};

/**
 * Grid helper configuration.
 */
export const GRID_CONFIG = {
  size: GRID_SIZE,
  cellSize: CELL_SIZE,
  halfGrid: HALF_GRID,
};

/**
 * Calculates a gradient color for a snake segment based on its
 * position in the body array.
 *
 * @param {number} index - Segment index (0 = head)
 * @param {number} totalLength - Total number of segments
 * @returns {THREE.Color} Interpolated color
 */
export function getSnakeSegmentColor(index, totalLength) {
  if (totalLength <= 1) return COLORS.snakeHead.clone();

  const t = index / (totalLength - 1);
  const color = new THREE.Color();

  if (t < 0.5) {
    // Head to mid
    color.lerpColors(COLORS.snakeHead, COLORS.snakeMid, t * 2);
  } else {
    // Mid to tail
    color.lerpColors(COLORS.snakeMid, COLORS.snakeTail, (t - 0.5) * 2);
  }

  return color;
}

/**
 * Creates a grid of positions for the floor plane.
 *
 * @returns {Array<{x: number, z: number}>} Array of grid cell center positions
 */
export function getGridPositions() {
  const positions = [];
  for (let x = -HALF_GRID; x < HALF_GRID; x++) {
    for (let z = -HALF_GRID; z < HALF_GRID; z++) {
      positions.push({ x: x + 0.5, z: z + 0.5 });
    }
  }
  return positions;
}