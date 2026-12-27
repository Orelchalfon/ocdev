import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../../hooks/useLanguage";
import { isOnScreen } from "../../utils/isOnScreen";
import Icon from "../Icon";

/** Back to the top, once half a screen has gone by. On phones it keeps off the form. */
const ToTop = () => {
  const { c } = useLanguage();
  const still = useReducedMotion() ?? false;
  const { pathname } = useLocation();
  const [shown, setShown] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const check = () => {
      const typing = document.activeElement?.matches("input, textarea") ?? false;
      const form = document.querySelector(".form");
      const inTheWay = window.innerWidth < 1000 && form !== null && isOnScreen(form);
      // The first panel holds still while the bus drives; the button waits until it moves on.
      const hero = document.querySelector(".hero")?.getBoundingClientRect().bottom ?? 0;
      setShown(window.scrollY > window.innerHeight / 2 && hero < window.innerHeight * 0.75 && !typing && !inTheWay);
      // At the end of the page it rests on the footer instead of covering it.
      const footer = document.querySelector(".footer")?.getBoundingClientRect().top ?? window.innerHeight;
      const lift = `${Math.max(0, Math.round(window.innerHeight - footer))}px`;
      const style = button.current?.style;
      if (style && style.getPropertyValue("--lift") !== lift) style.setProperty("--lift", lift);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    document.addEventListener("focusin", check);
    document.addEventListener("focusout", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      document.removeEventListener("focusin", check);
      document.removeEventListener("focusout", check);
    };
  }, [pathname]);

  const goUp = () => {
    document.getElementById("main")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
  };

  return (
    <button ref={button} type='button' className='to-top' data-shown={shown} data-side={pathname === "/services" ? "end" : "start"} aria-label={c.nav.toTop} onClick={goUp}>
      <span><Icon name='up' /></span>
      <span aria-hidden='true'><Icon name='up' /></span>
    </button>
  );
};

export default ToTop;
