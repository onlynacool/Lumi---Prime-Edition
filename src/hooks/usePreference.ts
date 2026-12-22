import { useCallback, useState } from 'react';

// Only small display preferences belong here. Playback and library data use the app store.
export function usePreference<T extends string>(key: string, options: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    return options.find(option => option === saved) ?? options[0];
  });
  const change = useCallback((next: T) => {
    setValue(next);
    localStorage.setItem(key, next);
  }, [key]);
  return [value, change] as const;
}
