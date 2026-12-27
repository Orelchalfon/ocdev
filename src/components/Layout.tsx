import { MotionConfig } from "framer-motion";
import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  useOutboundClickTracking,
  usePageViewTracking,
  useScrollTracking,
  useSearchTracking,
} from "../hooks/useAnalytics";
import { useLanguage } from "../hooks/useLanguage";
import { usePageArrival } from "../hooks/usePageArrival";
import ErrorBoundary from "./ErrorBoundary";
import ActionBar from "./layout/ActionBar";
import Footer from "./layout/Footer";
import Header from "./layout/Header";
import ToTop from "./layout/ToTop";

const Layout = () => {
  const { c } = useLanguage();
  const { pathname } = useLocation();

  usePageViewTracking();
  useScrollTracking();
  useOutboundClickTracking();
  useSearchTracking();

  usePageArrival();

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
      <ToTop />
    </MotionConfig>
  );
};

export default Layout;
