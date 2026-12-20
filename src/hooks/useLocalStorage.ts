import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

const useLocalStorage = <T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => boolean
): [T, Dispatch<SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        const value: unknown = JSON.parse(item);
        if (isValid(value)) return value as T;
      }
    } catch {
      // Storage may be unavailable or contain malformed JSON.
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      if (storedValue === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(storedValue));
      }
    } catch {
      // Keep the session usable when storage is unavailable or full.
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

export { useLocalStorage };
