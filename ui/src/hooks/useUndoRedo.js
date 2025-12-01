import { useState, useCallback, useEffect } from 'react';

/**
 * Hook для Undo/Redo функциональности
 * Ctrl+Z - Undo
 * Ctrl+Shift+Z / Ctrl+Y - Redo
 */
export function useUndoRedo(initialState) {
  const [history, setHistory] = useState([initialState]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentState = history[currentIndex];

  // Добавление нового состояния в историю
  const pushState = useCallback((newState) => {
    // Валидация: не добавляем null/undefined
    if (!newState) {
      console.warn('useUndoRedo: Attempted to push invalid state');
      return;
    }

    setHistory(prev => {
      // Удаляем всё что после текущего индекса (если делали undo)
      const newHistory = prev.slice(0, currentIndex + 1);
      
      // Проверяем что новое состояние отличается от текущего
      const currentState = prev[currentIndex];
      if (JSON.stringify(currentState) === JSON.stringify(newState)) {
        return prev; // Не добавляем дубликаты
      }
      
      // Добавляем новое состояние
      newHistory.push(newState);
      
      // Ограничиваем историю (макс 50 шагов)
      if (newHistory.length > 50) {
        newHistory.shift();
        return newHistory;
      }
      
      return newHistory;
    });
    
    setCurrentIndex(prev => Math.min(prev + 1, 49));
  }, [currentIndex]);

  // Undo
  const undo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  // Redo
  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, history.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Игнорируем если фокус на input/textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      // Ctrl+Z - Undo
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      
      // Ctrl+Shift+Z или Ctrl+Y - Redo
      if ((e.ctrlKey && e.shiftKey && e.key === 'z') || (e.ctrlKey && e.key === 'y')) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  return {
    state: currentState,
    pushState,
    undo,
    redo,
    canUndo,
    canRedo
  };
}

export default useUndoRedo;