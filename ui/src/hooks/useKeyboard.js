import { useEffect } from 'react';

export function useKeyboard({ onSpaceBar, onArrowLeft, onArrowRight }) {
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Игнорируем если фокус на input/textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (onSpaceBar) onSpaceBar();
          break;
        
        case 'ArrowLeft':
          e.preventDefault();
          if (onArrowLeft) onArrowLeft();
          break;
        
        case 'ArrowRight':
          e.preventDefault();
          if (onArrowRight) onArrowRight();
          break;
        
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [onSpaceBar, onArrowLeft, onArrowRight]);
}

export default useKeyboard;