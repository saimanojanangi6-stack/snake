'use client';

/**
 * GameUI Component
 * Displays the score counter and speed indicator with a neon glassmorphism aesthetic.
 */
import { useState, useEffect, useRef } from 'react';
// Make sure to import or define MAX_SPEED_LEVEL / getSpeedLevel based on your setup
import { getSpeedLevel, MAX_SPEED_LEVEL } from '../utils/helpers'; 

export default function GameUI({ score, gameStarted }) {
  const [bump, setBump] = useState(false);
  const prevScore = useRef(0);

  // Trigger bump animation when score changes
  useEffect(() => {
    if (score > prevScore.current) {
      setBump(true);
      const timer = setTimeout(() => setBump(false), 150);
      prevScore.current = score;
      return () => clearTimeout(timer);
    }
    prevScore.current = score;
  }, [score]);

  if (!gameStarted) return null;

  // Fallbacks just in case the helpers import fails
  const safeMaxSpeed = typeof MAX_SPEED_LEVEL !== 'undefined' ? MAX_SPEED_LEVEL : 5;
  const speedLevel = typeof getSpeedLevel === 'function' ? getSpeedLevel(score) : Math.min(Math.floor(score / 5) + 1, safeMaxSpeed);

  return (
    <>
      {/* Top Left: Score Display */}
      <div style={styles.scoreContainer}>
        <div style={styles.glassPanel}>
          <span style={styles.label}>SCORE</span>
          <span style={{
            ...styles.scoreValue,
            transform: bump ? 'scale(1.3)' : 'scale(1)',
            color: bump ? '#ffffff' : '#00e5ff',
            textShadow: bump ? '0 0 20px #ffffff' : '0 0 10px #00e5ff'
          }}>
            {score.toString().padStart(3, '0')}
          </span>
        </div>
      </div>

      {/* Top Right: Speed Indicator */}
      <div style={styles.speedContainer}>
        <div style={{...styles.glassPanel, flexDirection: 'row', gap: '8px'}}>
          <span style={styles.label}>SPD</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {Array.from({ length: safeMaxSpeed }, (_, i) => (
              <div
                key={i}
                style={{
                  ...styles.speedDot,
                  backgroundColor: i < speedLevel ? '#ff006e' : '#1a1a3a',
                  boxShadow: i < speedLevel ? '0 0 8px #ff006e' : 'none',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// Premium UI Styles
const styles = {
  scoreContainer: {
    position: 'absolute',
    top: '20px',
    left: '20px',
    zIndex: 10,
  },
  speedContainer: {
    position: 'absolute',
    top: '20px',
    right: '20px',
    zIndex: 10,
  },
  glassPanel: {
    backgroundColor: 'rgba(10, 10, 42, 0.6)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)', // For Safari
    border: '1px solid rgba(0, 229, 255, 0.2)',
    borderRadius: '12px',
    padding: '12px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
  },
  label: {
    color: '#8e9eab',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    letterSpacing: '2px',
    marginBottom: '4px',
    fontFamily: 'sans-serif',
  },
  scoreValue: {
    fontSize: '2.5rem',
    fontWeight: '900',
    lineHeight: '1',
    fontFamily: 'monospace',
    transition: 'all 0.15s ease-out',
  },
  speedDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    transition: 'all 0.3s ease',
  }
};