import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import ScrollUI from "./ScrollUI";
import { useReveal, useSpotlight, useRipple } from "../../hooks/useEffects";
import { useTilt } from "../../hooks/useTilt";

// Header + footer around the public website pages.
export default function PublicLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useReveal(pathname);
  useSpotlight();
  useRipple();
  useTilt(".how,.fac,.ann,.off", 7);

  return (
    <div className="site">
      <Header />
      <div key={pathname} className="page-in"><Outlet /></div>
      <Footer />
      <ScrollUI />
    </div>
  );
}
