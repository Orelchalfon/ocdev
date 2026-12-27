import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "../../hooks/useLanguage";
import { useTheme } from "../../hooks/useTheme";
import Icon from "../Icon";

const links = [
  { to: "/services", key: "services" },
  { to: "/portfolio", key: "portfolio" },
  { to: "/about", key: "about" },
  { to: "/contact", key: "contact" },
] as const;

const Header = () => {
  const { c, language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className='header'>
      <div className='header-bar'>
        <Link to='/' className='logo' aria-label={`OCD{ev}, ${c.nav.home}`}>
          <bdi dir='ltr'>OCD{"{ev}"}</bdi>
        </Link>
        <nav id='main-nav' className='nav' data-open={open} aria-label={c.nav.label}>
          {links.map(({ to, key }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              {c.nav[key]}
            </NavLink>
          ))}
          <button type='button' className='nav-theme' onClick={toggleTheme}>
            <Icon name={theme === "dark" ? "sun" : "moon"} />
            {theme === "dark" ? c.nav.toLight : c.nav.toDark}
          </button>
        </nav>
        <div className='header-tools'>
          <button type='button' className='tool tool-text' lang={language === "en" ? "he" : "en"} onClick={toggleLanguage}>
            {language === "en" ? "עברית" : "English"}
          </button>
          <button
            type='button'
            className='tool tool-theme'
            onClick={toggleTheme}
            aria-label={theme === "dark" ? c.nav.toLight : c.nav.toDark}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          <button
            ref={toggleRef}
            type='button'
            className='tool menu-toggle'
            aria-expanded={open}
            aria-controls='main-nav'
            aria-label={open ? c.nav.close : c.nav.open}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
