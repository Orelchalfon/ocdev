import { MotionConfig } from "framer-motion";
import { Suspense, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  useOutboundClickTracking,
  usePageViewTracking,
  useScrollTracking,
  useSearchTracking,
} from "../hooks/useAnalytics";
import { useLanguage } from "../hooks/useLanguage";
import ErrorBoundary from "./ErrorBoundary";
import ActionBar from "./layout/ActionBar";
import Footer from "./layout/Footer";
import Header from "./layout/Header";

const Layout = () => {
  const { c } = useLanguage();
  const { pathname } = useLocation();

  usePageViewTracking();
  useScrollTracking();
  useOutboundClickTracking();
  useSearchTracking();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion='user'>
      <a className='skip' href='#main'>
        {c.nav.skip}
      </a>
      <Header />
      <main id='main' tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Suspense
            fallback={
              <div className='loading' role='status'>
                {c.loading}
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <ActionBar key={`bar${pathname}`} />
    </MotionConfig>
  );
};

export default Layout;
