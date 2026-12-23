import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const createSpan = (text: string) => {
  const span = document.createElement("span");
  span.className = "split-span inline-block";
  span.style.display = "inline-block";
  span.textContent = text;
  return span;
};

// Splits every text node in place, so nested markup (and its styling) survives.
export function splitTextIntoSpans(
  element: HTMLElement,
  mode: "chars" | "words" = "chars"
): HTMLElement[] {
  if (element.dataset.splitDone === "true") {
    return Array.from(element.querySelectorAll<HTMLElement>(".split-span"));
  }
  element.dataset.splitDone = "true";

  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  const spans: HTMLElement[] = [];
  textNodes.forEach((node) => {
    const text = node.data.replace(/\s+/g, " ");
    const fragment = document.createDocumentFragment();

    if (mode === "chars") {
      for (const char of text) {
        const span = createSpan(char === " " ? "\u00A0" : char);
        fragment.appendChild(span);
        spans.push(span);
      }
    } else {
      text.split(/( )/).forEach((part) => {
        if (!part) return;
        if (part === " ") {
          fragment.appendChild(document.createTextNode(" "));
          return;
        }
        const span = createSpan(part);
        fragment.appendChild(span);
        spans.push(span);
      });
    }
    node.replaceWith(fragment);
  });

  return spans;
}

// Returns a cleanup that removes the animations and restores the text.
export default function setSplitText(): () => void {
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.innerWidth < 900) return () => {};

  const TriggerStart = window.innerWidth <= 1024 ? "top 60%" : "20% 60%";
  const ToggleAction = "play pause resume reverse";

  const context = gsap.context(() => {
    document.querySelectorAll<HTMLElement>(".para").forEach((para) => {
      para.classList.add("visible");
      gsap.fromTo(
        splitTextIntoSpans(para, "words"),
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

    document.querySelectorAll<HTMLElement>(".title").forEach((title) => {
      gsap.fromTo(
        splitTextIntoSpans(title, "chars"),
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
  });

  return () => context.revert();
}
