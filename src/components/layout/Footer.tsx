import { Link } from "react-router-dom";
import { site } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";

const Footer = () => {
  const { c } = useLanguage();
  return (
    <footer className='footer'>
      <div className='footer-line' aria-hidden='true' />
      <div className='shell footer-row'>
        <p>
          <strong dir='ltr'>OCD{"{ev}"}</strong>
          <span>{c.footer.line}</span>
        </p>
        <ul>
          <li><Link to='/services'>{c.nav.services}</Link></li>
          <li><Link to='/portfolio'>{c.nav.portfolio}</Link></li>
          <li><Link to='/about'>{c.nav.about}</Link></li>
          <li><Link to='/contact'>{c.nav.contact}</Link></li>
          <li><a href={site.github} target='_blank' rel='noopener noreferrer'>GitHub</a></li>
          <li><a href={site.linkedin} target='_blank' rel='noopener noreferrer'>LinkedIn</a></li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
