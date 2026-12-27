import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * A new page opens at its top, with focus on the content. Back and Forward
 * return to where the visitor was. The first load is left to the browser.
 */
export const usePageArrival = () => {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const current = useRef({ key, pathname });

  useEffect(() => {
    // The browser restores before the page is drawn, so it only handles reloads.
    const manual = () => { history.scrollRestoration = "manual"; };
    const auto = () => { history.scrollRestoration = "auto"; };
    const remember = () => positions.current.set(current.current.key, window.scrollY);
    manual();
    window.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("pageshow", manual);
    window.addEventListener("pagehide", auto);
    return () => {
      auto();
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pageshow", manual);
      window.removeEventListener("pagehide", auto);
    };
  }, []);

  useLayoutEffect(() => {
    const previous = current.current;
    current.current = { key, pathname };
    if (previous.key === key) return;
    if (type === "POP") {
      window.scrollTo({ top: positions.current.get(key) ?? 0, behavior: "instant" });
    } else if (previous.pathname !== pathname) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    if (previous.pathname !== pathname) document.getElementById("main")?.focus({ preventScroll: true });
  }, [key, pathname, type]);
};
