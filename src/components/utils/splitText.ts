import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function splitTextIntoSpans(element: HTMLElement, mode: "chars" | "words" = "chars"): HTMLElement[] {
  if (!element || element.dataset.splitDone === "true") {
    return Array.from(element.querySelectorAll(".split-span"));
  }
  
  const originalText = (element.textContent || "").replace(/\s+/g, " ").trim();
  element.innerHTML = "";
  element.dataset.splitDone = "true";

  const spans: HTMLElement[] = [];

  if (mode === "chars") {
    for (let char of originalText) {
      const span = document.createElement("span");
      span.className = "split-span inline-block";
      span.style.display = "inline-block";
      if (char === " ") {
        span.textContent = "\u00A0";
      } else {
        span.textContent = char;
      }
      element.appendChild(span);
      spans.push(span);
    }
  } else {
    const words = originalText.split(" ");
    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "split-span inline-block";
      span.style.display = "inline-block";
      span.textContent = word + (index < words.length - 1 ? "\u00A0" : "");
      element.appendChild(span);
      spans.push(span);
    });
  }

  return spans;
}

export default function setSplitText() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.innerWidth < 900) return;

  const paras = document.querySelectorAll<HTMLElement>(".para");
  const titles = document.querySelectorAll<HTMLElement>(".title");

  const TriggerStart = window.innerWidth <= 1024 ? "top 60%" : "20% 60%";
  const ToggleAction = "play pause resume reverse";

  paras.forEach((para) => {
    para.classList.add("visible");
    const words = splitTextIntoSpans(para, "words");

    gsap.fromTo(
      words,
      { autoAlpha: 0, y: 40 },
      {
        autoAlpha: 1,
        scrollTrigger: {
          trigger: para.parentElement?.parentElement || para,
          toggleActions: ToggleAction,
          start: TriggerStart,
        },
        duration: 1,
        ease: "power3.out",
        y: 0,
        stagger: 0.02,
      }
    );
  });

  titles.forEach((title) => {
    const chars = splitTextIntoSpans(title, "chars");
    gsap.fromTo(
      chars,
      { autoAlpha: 0, y: 60, rotate: 8 },
      {
        autoAlpha: 1,
        scrollTrigger: {
          trigger: title.parentElement?.parentElement || title,
          toggleActions: ToggleAction,
          start: TriggerStart,
        },
        duration: 0.8,
        ease: "power2.inOut",
        y: 0,
        rotate: 0,
        stagger: 0.03,
      }
    );
  });
}
