import { useEffect } from 'react';

const VantaBodyBackground = () => {
  useEffect(() => {
    // Make sure VANTA and THREE are loaded globally via CDN
    if (window.VANTA && window.VANTA.DOTS) {
      const effect = window.VANTA.DOTS({
        el: document.body, // Apply to <body>
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        scale: 1.00,
        scaleMobile: 1.00,
        color: 0xea1818,
  color2: 0xffffff,
  showLines: false
      });

      return () => {
        if (effect) effect.destroy();
      };
    }
  }, []);

  return null; // No visual component needed
};

export default VantaBodyBackground;
