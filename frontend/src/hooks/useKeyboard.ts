import { useEffect } from 'react';

export function useKeyboard(onKeyPress: (key: string, event: KeyboardEvent) => void, deps: any[] = []) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      onKeyPress(event.key, event);
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, deps);
}

export function useArrowKeys(
  onUp: () => void,
  onDown: () => void,
  onLeft: () => void,
  onRight: () => void,
  onEnter: () => void
) {
  useKeyboard((key) => {
    switch (key) {
      case 'ArrowUp':
        onUp();
        break;
      case 'ArrowDown':
        onDown();
        break;
      case 'ArrowLeft':
        onLeft();
        break;
      case 'ArrowRight':
        onRight();
        break;
      case 'Enter':
      case ' ':
        onEnter();
        break;
    }
  });
}
