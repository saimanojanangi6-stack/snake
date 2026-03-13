'use client';

/**
 * SnakeGame Component
 * The main game component that orchestrates all game systems:
 * - Three.js 3D rendering via @react-three/fiber
 * - Game state management
 * - Input handling
 * - UI overlays
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

import { sounds } from '../utils/soundEngine';
import GameUI from './GameUI';
import MobileControls from './MobileControls';

import { createSnake, changeDirection, moveSnake } from '../game/snake';
import { createFood } from '../game/food';
import { setupKeyboardControls } from '../game/controls';
import { createGameLoop } from '../game/gameLoop';
import { COLORS, CAMERA_CONFIG, getSnakeSegmentColor } from '../game/scene';
import { GRID_SIZE, HALF_GRID, lerp } from '../utils/helpers';

// ============================================
// 3D SCENE COMPONENTS
// ============================================

/**
 * GridFloor - Renders the game grid as a flat plane with grid lines.
 */
function GridFloor() {
  return (
    <group>
      {/* Base floor plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
        <meshStandardMaterial
          color="#080812"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Grid lines helper */}
      <gridHelper
        args={[GRID_SIZE, GRID_SIZE, '#1a3050', '#0d1a2a']}
        position={[0, 0.01, 0]}
      />

      {/* Subtle border glow */}
      <lineSegments position={[0, 0.05, 0]}>
        <edgesGeometry
          args={[new THREE.PlaneGeometry(GRID_SIZE, GRID_SIZE)]}
        />
        <lineBasicMaterial color="#00e5ff" transparent opacity={0.3} />
      </lineSegments>

      {/* Corner markers */}
      {[
        [-HALF_GRID, -HALF_GRID],
        [HALF_GRID, -HALF_GRID],
        [-HALF_GRID, HALF_GRID],
        [HALF_GRID, HALF_GRID],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.02, z]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * WallBorders - Visual borders around the grid.
 */
function WallBorders() {
  const wallHeight = 0.3;
  const wallThickness = 0.08;
  const wallOpacity = 0.2;

  const walls = [
    { pos: [0, wallHeight / 2, -HALF_GRID], scale: [GRID_SIZE + wallThickness, wallHeight, wallThickness] },
    { pos: [0, wallHeight / 2, HALF_GRID], scale: [GRID_SIZE + wallThickness, wallHeight, wallThickness] },
    { pos: [-HALF_GRID, wallHeight / 2, 0], scale: [wallThickness, wallHeight, GRID_SIZE + wallThickness] },
    { pos: [HALF_GRID, wallHeight / 2, 0], scale: [wallThickness, wallHeight, GRID_SIZE + wallThickness] },
  ];

  return (
    <group>
      {walls.map((wall, i) => (
        <mesh key={i} position={wall.pos}>
          <boxGeometry args={wall.scale} />
          <meshStandardMaterial
            color="#00e5ff"
            transparent
            opacity={wallOpacity}
            emissive="#00e5ff"
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * SnakeBody - Renders organic snake segments.
 */
function SnakeBody({ segments, ateFood, direction }) {
  return (
    <group>
      {segments.map((seg, index) => {
        const color = getSnakeSegmentColor(index, segments.length);
        const isHead = index === 0;
        // Taper the tail
        const tailShrink = Math.max(0.4, 1 - (index / segments.length) * 0.6);
        const y = 0.35; 

        return (
          <SnakeSegment
            key={`${index}-${seg.x}-${seg.z}`}
            position={[seg.x + 0.5, y, seg.z + 0.5]}
            color={color}
            isHead={isHead}
            index={index}
            scaleMultiplier={tailShrink}
            ateFood={ateFood && isHead}
            direction={direction}
          />
        );
      })}
    </group>
  );
}

/**
 * Individual snake segment with organic sphere geometry and eyes.
 */
function SnakeSegment({ position, color, isHead, index, scaleMultiplier, ateFood, direction }) {
  const meshRef = useRef();
  const scaleRef = useRef(1);
  const targetScale = useRef(1);

  useEffect(() => {
    if (ateFood) {
      targetScale.current = 1.4;
      setTimeout(() => {
        targetScale.current = 1;
      }, 150);
    }
  }, [ateFood]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      scaleRef.current = lerp(scaleRef.current, targetScale.current, 8 * delta);
      const s = scaleRef.current * scaleMultiplier;
      // Squish the sphere slightly to look more like a flat snake body
      meshRef.current.scale.set(s, s * 0.8, s);
    }
  });

  const size = isHead ? 0.45 : 0.4;
  
  // Calculate rotation for the head so eyes face movement direction
  let headRotation = 0;
  if (isHead) {
    if (direction === 'UP') headRotation = Math.PI;
    if (direction === 'DOWN') headRotation = 0;
    if (direction === 'LEFT') headRotation = -Math.PI / 2;
    if (direction === 'RIGHT') headRotation = Math.PI / 2;
  }

  return (
    <group position={position} rotation={[0, headRotation, 0]}>
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isHead ? 0.4 : 0.1}
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>

      {/* Render Eyes if this is the head segment */}
      {isHead && (
        <group position={[0, 0.15, 0.25]}>
          <mesh position={[-0.15, 0, 0.1]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#ffffff" />
            <mesh position={[0, 0, 0.07]}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color="#000000" />
            </mesh>
          </mesh>
          <mesh position={[0.15, 0, 0.1]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#ffffff" />
            <mesh position={[0, 0, 0.07]}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color="#000000" />
            </mesh>
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * FoodSphere - Renders the food as a glowing, pulsing sphere.
 */
function FoodSphere({ position }) {
  const meshRef = useRef();
  const glowRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime;
      meshRef.current.position.y = 0.5 + Math.sin(t * 3) * 0.1;
      meshRef.current.rotation.y = t * 2;
      meshRef.current.rotation.x = Math.sin(t * 1.5) * 0.2;
      const pulse = 1 + Math.sin(t * 4) * 0.08;
      meshRef.current.scale.setScalar(pulse);
    }

    if (glowRef.current) {
      const t = state.clock.elapsedTime;
      const glowPulse = 1.2 + Math.sin(t * 3) * 0.3;
      glowRef.current.scale.setScalar(glowPulse);
      glowRef.current.material.opacity = 0.1 + Math.sin(t * 4) * 0.05;
    }
  });

  return (
    <group position={[position.x + 0.5, 0, position.z + 0.5]}>
      <mesh ref={meshRef} castShadow>
        <dodecahedronGeometry args={[0.35, 1]} />
        <meshStandardMaterial
          color="#ff006e"
          emissive="#ff006e"
          emissiveIntensity={1.2}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshBasicMaterial color="#ff006e" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
      <pointLight color="#ff006e" intensity={2} distance={5} position={[0, 0.5, 0]} />
    </group>
  );
}

/**
 * Particles - Burst effect when food is eaten.
 */
function Particles({ position, active }) {
  const particleData = useRef([]);
  const timeRef = useRef(0);

  useEffect(() => {
    if (active && position) {
      const particles = [];
      for (let i = 0; i < 20; i++) {
        particles.push({
          x: position.x + 0.5, y: 0.5, z: position.z + 0.5,
          vx: (Math.random() - 0.5) * 8, vy: Math.random() * 6 + 2, vz: (Math.random() - 0.5) * 8,
          life: 1.0, size: Math.random() * 0.15 + 0.05,
        });
      }
      particleData.current = particles;
      timeRef.current = 0;
    }
  }, [active, position?.x, position?.z]);

  useFrame((_, delta) => {
    if (particleData.current.length === 0) return;
    timeRef.current += delta;
    particleData.current.forEach((p) => {
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.z += p.vz * delta;
      p.vy -= 15 * delta; 
      p.life -= delta * 2;
    });
    particleData.current = particleData.current.filter((p) => p.life > 0);
  });

  if (particleData.current.length === 0) return null;

  return (
    <group>
      {particleData.current.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[p.size, 6, 6]} />
          <meshBasicMaterial color="#00ff88" transparent opacity={p.life} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * CameraController - Smooth camera follow and tilt.
 */
function CameraController({ target, direction }) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(...CAMERA_CONFIG.position));
  const currentTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const headX = target ? target.x + 0.5 : 0;
    const headZ = target ? target.z + 0.5 : 0;

    let offsetX = 0;
    let offsetZ = 0;
    if (direction === 'UP') offsetZ = 3;
    else if (direction === 'DOWN') offsetZ = -3;
    else if (direction === 'LEFT') offsetX = 3;
    else if (direction === 'RIGHT') offsetX = -3;

    const desiredPos = new THREE.Vector3(
      headX * 0.3 + offsetX,
      22,
      headZ * 0.3 + 18 + offsetZ * 0.5
    );

    const followSpeed = 2.5 * delta;
    currentPos.current.lerp(desiredPos, followSpeed);
    camera.position.copy(currentPos.current);

    const desiredTarget = new THREE.Vector3(headX * 0.5, 0, headZ * 0.5);
    currentTarget.current.lerp(desiredTarget, followSpeed);
    camera.lookAt(currentTarget.current);
  });

  return null;
}

/**
 * SceneLighting - Lighting for 3D scene.
 */
function SceneLighting() {
  return (
    <>
      <ambientLight color="#1a1a3a" intensity={0.6} />
      <directionalLight
        color="#ffffff" intensity={0.8} position={[10, 20, 10]}
        castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-far={50} shadow-camera-left={-15} shadow-camera-right={15}
        shadow-camera-top={15} shadow-camera-bottom={-15}
      />
      <directionalLight color="#00e5ff" intensity={0.2} position={[-10, 15, -10]} />
      <hemisphereLight skyColor="#0a0a2a" groundColor="#000000" intensity={0.3} />
    </>
  );
}

function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom intensity={0.8} luminanceThreshold={0.3} luminanceSmoothing={0.9} radius={0.8} />
    </EffectComposer>
  );
}

/**
 * GameScene3D - Contains all 3D elements.
 */
function GameScene3D({ snakeBody, foodPosition, direction, ateFood, particlePos }) {
  const headPos = snakeBody.length > 0 ? snakeBody[0] : { x: 0, z: 0 };

  return (
    <>
      <CameraController target={headPos} direction={direction} />
      <SceneLighting />
      <GridFloor />
      <WallBorders />
      {/* Notice we are passing direction down here now! */}
      <SnakeBody segments={snakeBody} ateFood={ateFood} direction={direction} />
      {foodPosition && <FoodSphere position={foodPosition} />}
      <Particles position={particlePos} active={ateFood} />
      <PostProcessing />
      <fog attach="fog" args={['#050510', 25, 50]} />
    </>
  );
}

// ============================================
// INLINE UI COMPONENT
// ============================================

function GameOver({ score, onRestart, visible }) {
  if (!visible) return null;

  return (
    <div className="game-over-overlay" style={styles.overlay}>
      <div className="game-over-panel" style={styles.panel}>
        <h2 style={styles.title}>Game Over</h2>
        <p style={styles.score}>Final Score: {score}</p>
        <button onClick={onRestart} style={styles.button}>
          Play Again
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: 'rgba(5, 5, 16, 0.85)',
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100
  },
  panel: {
    backgroundColor: '#0a0a2a', border: '2px solid #ff006e',
    padding: '2rem 4rem', borderRadius: '12px',
    textAlign: 'center', boxShadow: '0 0 20px rgba(255, 0, 110, 0.4)'
  },
  title: { color: '#ff006e', margin: '0 0 1rem 0', fontSize: '2.5rem', textTransform: 'uppercase' },
  score: { color: '#00e5ff', fontSize: '1.5rem', marginBottom: '2rem' },
  button: {
    backgroundColor: '#00e5ff', color: '#050510', border: 'none',
    padding: '10px 24px', fontSize: '1.2rem', borderRadius: '6px',
    cursor: 'pointer', fontWeight: 'bold', textTransform: 'uppercase'
  }
};

// ============================================
// MAIN GAME COMPONENT
// ============================================

export default function SnakeGame() {
  // Changed initial state to 'splash'
  const [gameState, setGameState] = useState('splash'); 
  const [score, setScore] = useState(0);
  const [snakeBody, setSnakeBody] = useState([]);
  const [foodPosition, setFoodPosition] = useState(null);
  const [direction, setDirection] = useState('RIGHT');
  const [ateFood, setAteFood] = useState(false);
  const [particlePos, setParticlePos] = useState(null);
  const [ateFoodTrigger, setAteFoodTrigger] = useState(0); 

  const snakeRef = useRef(null);
  const foodRef = useRef(null);
  const scoreRef = useRef(0);
  const gameLoopRef = useRef(null);
  const gameStateRef = useRef('splash');

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // NEW: Splash Screen Timer
  // Automatically transitions from 'splash' to 'start' after 2.5 seconds
  useEffect(() => {
    if (gameState === 'splash') {
      const timer = setTimeout(() => {
        setGameState('start');
      }, 2500); 
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  const initGame = useCallback(() => {
    const snake = createSnake();
    const food = createFood(snake.body);

    snakeRef.current = snake;
    foodRef.current = food;
    scoreRef.current = 0;

    setSnakeBody([...snake.body]);
    setFoodPosition({ ...food });
    setScore(0);
    setDirection('RIGHT');
    setAteFood(false);
    setAteFoodTrigger(0);
  }, []);

  const gameTick = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;

    const snake = snakeRef.current;
    const food = foodRef.current;
    if (!snake || !food) return;

    const result = moveSnake(snake, food);

    // PLAY MOVE SOUND
    sounds.move(); 

    if (result.died) {
      // PLAY DEATH SOUND
      sounds.die(); 
      setGameState('over');
      if (gameLoopRef.current) gameLoopRef.current.stop();
      return;
    }

    if (result.ate) {
      // PLAY EAT SOUND
      sounds.eat(); 
      scoreRef.current += 1;
      foodRef.current = result.newFoodPos;
      setScore(scoreRef.current);
      setFoodPosition({ ...result.newFoodPos });
      setParticlePos({ x: food.x, z: food.z });
      setAteFoodTrigger((prev) => prev + 1);
    }

    setSnakeBody([...snake.body]);
    setDirection(snake.direction);
  }, []);

  const handleDirectionChange = useCallback((dir) => {
    if (gameStateRef.current !== 'playing') return;
    if (snakeRef.current) {
      changeDirection(snakeRef.current, dir);
    }
  }, []);

  const startGame = useCallback(() => {
    initGame();
    setGameState('playing');

    const loop = createGameLoop(gameTick, () => scoreRef.current);
    gameLoopRef.current = loop;

    requestAnimationFrame(() => {
      loop.start();
    });
  }, [initGame, gameTick]);

  const restartGame = useCallback(() => {
    if (gameLoopRef.current) {
      gameLoopRef.current.stop();
    }
    startGame();
  }, [startGame]);

  useEffect(() => {
    const cleanup = setupKeyboardControls(handleDirectionChange);
    return cleanup;
  }, [handleDirectionChange]);

  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        gameLoopRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (ateFoodTrigger > 0) {
      setAteFood(true);
      const timer = setTimeout(() => setAteFood(false), 200);
      return () => clearTimeout(timer);
    }
  }, [ateFoodTrigger]);

  return (
    <>
      <div className="game-canvas-container" style={{ position: 'relative', width: '100%', height: '100vh' }}>
        <Canvas
          shadows
          camera={{
            fov: CAMERA_CONFIG.fov,
            near: CAMERA_CONFIG.near,
            far: CAMERA_CONFIG.far,
            position: CAMERA_CONFIG.position,
          }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#050510']} />
          <GameScene3D
            snakeBody={snakeBody}
            foodPosition={foodPosition}
            direction={direction}
            ateFood={ateFood}
            particlePos={particlePos}
          />
        </Canvas>

        {/* NEW: Splash Screen Overlay */}
        {gameState === 'splash' && (
          <div className="splash-overlay" style={{...styles.overlay, backgroundColor: '#050510', zIndex: 200}}>
            <div style={{ textAlign: 'center' }}>
              <h1 style={{ ...styles.title, fontSize: '4rem', textShadow: '0 0 40px #ff006e', letterSpacing: '4px' }}>
                SNAKE 3D
              </h1>
              <div style={{
                width: '100%', height: '4px', backgroundColor: '#1a1a3a', borderRadius: '2px', marginTop: '2rem', overflow: 'hidden'
              }}>
                {/* Simple CSS loading bar */}
                <div style={{
                  width: '50%', height: '100%', backgroundColor: '#00e5ff', boxShadow: '0 0 10px #00e5ff',
                  animation: 'loadBar 2.5s ease-in-out forwards'
                }} />
              </div>
              <p style={{ color: '#00e5ff', marginTop: '1rem', letterSpacing: '6px', fontSize: '0.9rem' }}>INITIALIZING SYSTEM...</p>
            </div>
          </div>
        )}

        {/* Start Screen */}
        {gameState === 'start' && (
          <div className="start-overlay" style={styles.overlay}>
            <div className="start-panel" style={styles.panel}>
              <h1 className="start-title" style={styles.title}>Snake 3D</h1>
              <p className="start-subtitle" style={styles.score}>Neon Edition</p>
              <button className="start-button" style={styles.button} onClick={startGame}>
                Start Game
              </button>
              <p className="controls-hint" style={{ color: 'white', marginTop: '1rem', fontSize: '0.9rem' }}>
                Arrow Keys / WASD / Touch / Click Controls
              </p>
            </div>
          </div>
        )}

        <GameUI score={score} gameStarted={gameState === 'playing'} />

        <MobileControls
          onDirection={handleDirectionChange}
          visible={gameState === 'playing'}
        />

        <GameOver score={score} onRestart={restartGame} visible={gameState === 'over'} />
      </div>

      {/* Injecting keyframes for the loading bar animation directly into the document */}
      <style>{`
        @keyframes loadBar {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </>
  );
}