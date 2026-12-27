import { useEffect } from "react";
import { Copy } from "../config/translation";
import { useLanguage } from "../hooks/useLanguage";

/** Sets title and description. Child effects run first, so page views see the right title. */
const PageMeta = ({ page }: { page: keyof Copy["meta"] }) => {
  const { c } = useLanguage();
  const { title, description } = c.meta[page];

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

  return null;
};

export default PageMeta;
