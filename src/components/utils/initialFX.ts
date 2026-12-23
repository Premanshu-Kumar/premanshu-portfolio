import gsap from "gsap";
import { splitTextIntoSpans } from "./splitText";

export function initialFX() {
  document.body.style.overflowY = "auto";
  const mainElem = document.getElementsByTagName("main")[0];
  if (mainElem) {
    mainElem.classList.add("main-active");
  }

  gsap.to("body", {
    backgroundColor: "#0b080c",
    duration: 0.5,
    delay: 0.5,
  });

  const landingInfoH3 = document.querySelector<HTMLElement>(".landing-info h3");
  const landingIntroH2 = document.querySelector<HTMLElement>(".landing-intro h2");
  const landingIntroH1 = document.querySelector<HTMLElement>(".landing-intro h1");

  const chars: HTMLElement[] = [];
  if (landingInfoH3) chars.push(...splitTextIntoSpans(landingInfoH3, "chars"));
  if (landingIntroH2) chars.push(...splitTextIntoSpans(landingIntroH2, "chars"));
  if (landingIntroH1) chars.push(...splitTextIntoSpans(landingIntroH1, "chars"));

  if (chars.length > 0) {
    gsap.fromTo(
      chars,
      { opacity: 0, y: 80, filter: "blur(5px)" },
      {
        opacity: 1,
        duration: 1.2,
        filter: "blur(0px)",
        ease: "power3.inOut",
        y: 0,
        stagger: 0.025,
        delay: 0.3,
      }
    );
  }

  gsap.fromTo(
    [".header", ".icons-section", ".nav-fade"],
    { opacity: 0 },
    {
      opacity: 1,
      duration: 1.2,
      ease: "power1.inOut",
      delay: 0.1,
    }
  );
}
