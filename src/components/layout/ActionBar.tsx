import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";
import { goToForm } from "../contact/goToForm";

const isOnScreen = (element: Element) => {
  const { top, bottom, height } = element.getBoundingClientRect();
  return height > 0 && bottom > 0 && top < window.innerHeight;
};

/**
 * Phone-only contact bar. It steps aside whenever the page already shows its
 * own way to make contact, and while someone is typing.
 */
const ActionBar = () => {
  const { c } = useLanguage();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const check = () => {
      const typing = document.activeElement?.matches("input, textarea") ?? false;
      const offered = [...document.querySelectorAll(".start, .form, .closing .btn")].some(isOnScreen);
      setShown(window.scrollY > 240 && !typing && !offered);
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
  }, []);

  return (
    <div className='action-bar' data-shown={shown}>
      <Link
        className='btn'
        to='/contact'
        onClick={(event) => {
          if (goToForm("message")) event.preventDefault();
        }}
      >
        {c.hero.cta}
      </Link>
      <a className='btn btn-quiet' href={site.phoneHref}>
        {c.contact.call}
      </a>
    </div>
  );
};

export default ActionBar;
