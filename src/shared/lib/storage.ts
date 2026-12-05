export const load = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const save = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore write failures in private mode or when storage is full.
  }
};

/** @knipignore Kept as part of the standard load/save/remove storage wrapper API. */
export const remove = (key: string): void => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore removal failures when storage is unavailable.
  }
};
