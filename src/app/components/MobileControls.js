'use client';

/**
 * MobileControls Component
 * On-screen D-pad for touch devices.
 * Only visible on screens <= 768px or devices with coarse pointer.
 */
import { useCallback } from 'react';

export default function MobileControls({ onDirection, visible }) {
  /**
   * Handles touch/click on a direction button.
   * Prevents default to avoid text selection and scroll.
   */
  const handlePress = useCallback((direction, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDirection) {
      onDirection(direction);
    }
  }, [onDirection]);

  if (!visible) return null;

  return (
    <div className="mobile-controls">
      <div className="dpad-container">
        {/* Up button */}
        <button
          className="dpad-btn up"
          onTouchStart={(e) => handlePress('UP', e)}
          onMouseDown={(e) => handlePress('UP', e)}
          aria-label="Move Up"
        >
          ▲
        </button>

        {/* Left button */}
        <button
          className="dpad-btn left"
          onTouchStart={(e) => handlePress('LEFT', e)}
          onMouseDown={(e) => handlePress('LEFT', e)}
          aria-label="Move Left"
        >
          ◀
        </button>

        {/* Center decorative dot */}
        <div className="dpad-center" />

        {/* Right button */}
        <button
          className="dpad-btn right"
          onTouchStart={(e) => handlePress('RIGHT', e)}
          onMouseDown={(e) => handlePress('RIGHT', e)}
          aria-label="Move Right"
        >
          ▶
        </button>

        {/* Down button */}
        <button
          className="dpad-btn down"
          onTouchStart={(e) => handlePress('DOWN', e)}
          onMouseDown={(e) => handlePress('DOWN', e)}
          aria-label="Move Down"
        >
          ▼
        </button>
      </div>
    </div>
  );
}