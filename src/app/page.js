/**
 * Main page component.
 * Renders the SnakeGame as a client-side component since it
 * relies on Three.js and browser APIs (canvas, requestAnimationFrame).
 */
import SnakeGame from './components/SnakeGame';

export default function Home() {
  return <SnakeGame />;
}