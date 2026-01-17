import { useState } from 'react';
import { getItem, setItem } from '@/services/storage';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    return getItem(key, initialValue);
  });

  const setValue = (value: T) => {
    setStoredValue(value);
    setItem(key, value);
  };

  return [storedValue, setValue];
}
