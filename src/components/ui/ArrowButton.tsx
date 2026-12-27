import { MouseEventHandler, ReactNode } from "react";
import { Link } from "react-router-dom";
import Icon from "../Icon";

type ArrowButtonProps = { children: ReactNode; className?: string } & (
  | { to: string; onClick?: MouseEventHandler<HTMLAnchorElement> }
  | { type: "submit" }
);

/**
 * The main action. A round arrow grows to fill the button on hover or press.
 * The idea is from Hyperiux's Arrow Fill Button (vault.hyperiux.com); this is
 * our own version, for both reading directions and for links and forms.
 */
const ArrowButton = ({ children, className = "", ...target }: ArrowButtonProps) => {
  const look = `btn arrow-btn ${className}`.trim();
  const inside = (
    <>
      {children}
      <span className='arrow-fill' aria-hidden='true'>{children}</span>
      <span className='arrow-dot' aria-hidden='true'>
        <span><Icon name='arrow' flip /></span>
        <span><Icon name='arrow' flip /></span>
      </span>
    </>
  );
  return "to" in target ? (
    <Link className={look} to={target.to} onClick={target.onClick}>{inside}</Link>
  ) : (
    <button className={look} type={target.type}>{inside}</button>
  );
};

export default ArrowButton;
