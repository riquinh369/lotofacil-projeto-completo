import React, { useState, useEffect } from 'react';
import './PageTransition.css';

interface PageTransitionProps {
  children: React.ReactNode;
  direction?: 'forward' | 'backward';
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  direction = 'forward',
}) => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [children]);

  return (
    <div className={`page-transition ${isTransitioning ? 'transitioning' : ''}`}>
      {children}
    </div>
  );
};
