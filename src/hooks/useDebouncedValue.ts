import { useEffect, useState } from 'react';

/**
 * Returns a copy of `value` that only updates after `delay` ms without changes.
 * Used to avoid firing the recipe search API on every keystroke.
 */
export const useDebouncedValue = <T>(value: T, delay = 400): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handle);
  }, [value, delay]);

  return debounced;
};
