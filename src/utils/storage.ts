/** Browsers that block site data throw on any access, so the choice is then kept for this visit only. */
export const readSaved = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to do: the page works without it.
  }
};
