import React, { useState, useEffect } from 'react';
import './CubeTransition.css';

interface CubeTransitionProps {
  children: React.ReactNode;
  direction?: 'forward' | 'backward';
  onTransitionEnd?: () => void;
}

export const CubeTransition: React.FC<CubeTransitionProps> = ({
  children,
  direction = 'forward',
  onTransitionEnd,
}) => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [rotationY, setRotationY] = useState(0);

  useEffect(() => {
    setIsTransitioning(true);
    const angle = direction === 'forward' ? 90 : -90;
    setRotationY(prev => prev + angle);

    const timer = setTimeout(() => {
      setIsTransitioning(false);
      onTransitionEnd?.();
    }, 600);

    return () => clearTimeout(timer);
  }, [children, direction, onTransitionEnd]);

  return (
    <div className="cube-container">
      <div
        className="cube"
        style={{
          transform: `rotateY(${rotationY}deg)`,
          transition: isTransitioning ? 'transform 0.6s ease-in-out' : 'none',
        }}
      >
        <div className="cube-face cube-face-front">
          {children}
        </div>
        <div className="cube-face cube-face-back">
          {children}
        </div>
        <div className="cube-face cube-face-right">
          {children}
        </div>
        <div className="cube-face cube-face-left">
          {children}
        </div>
      </div>
    </div>
  );
};
