import { useSyncExternalStore } from "react";

/** Matches the 1000px breakpoint in index.css. */
const query = window.matchMedia("(min-width: 1000px)");
const subscribe = (notify: () => void) => {
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

export const useWideScreen = () => useSyncExternalStore(subscribe, () => query.matches);
