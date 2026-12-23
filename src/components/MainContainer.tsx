import { lazy, PropsWithChildren, Suspense, useEffect, useState } from "react";
import About from "./About";
import Career from "./Career";
import Contact from "./Contact";
import ErrorBoundary from "./ErrorBoundary";
import Cursor from "./Cursor";
import Landing from "./Landing";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import setSplitText from "./utils/splitText";

const TechStack = lazy(() => import("./TechStack"));

const MainContainer = ({ children }: PropsWithChildren) => {
  const [isDesktopView, setIsDesktopView] = useState<boolean>(
    window.innerWidth > 1024
  );

  // Rebuild the text animations only when the layout breakpoint changes.
  useEffect(() => setSplitText(), [isDesktopView]);

  useEffect(() => {
    const resizeHandler = () => setIsDesktopView(window.innerWidth > 1024);
    window.addEventListener("resize", resizeHandler);
    return () => {
      window.removeEventListener("resize", resizeHandler);
    };
  }, []);

  return (
    <div className="container-main">
      <Cursor />
      <Navbar />
      <SocialIcons />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className="container-main">
            <Landing>{children}</Landing>
            <About />
            <WhatIDo />
            <Career />
            <Work />
            <ErrorBoundary>
            <Suspense fallback={<div style={{ textAlign: "center", padding: "40px 0", color: "var(--accentColor)" }}>Loading Tech Stack...</div>}>
              <TechStack />
            </Suspense>
            </ErrorBoundary>
            <Contact />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContainer;
