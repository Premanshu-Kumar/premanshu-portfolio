import { useEffect, useRef } from "react";
import "./styles/Cursor.css";
import gsap from "gsap";

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let hover = false;
    let frame = 0;
    const cursor = cursorRef.current!;
    const mousePos = { x: 0, y: 0 };
    const cursorPos = { x: 0, y: 0 };
    const listeners = new AbortController();
    const { signal } = listeners;

    document.addEventListener(
      "mousemove",
      (e) => {
        mousePos.x = e.clientX;
        mousePos.y = e.clientY;
      },
      { signal }
    );
    const loop = () => {
      if (!hover) {
        const delay = 6;
        cursorPos.x += (mousePos.x - cursorPos.x) / delay;
        cursorPos.y += (mousePos.y - cursorPos.y) / delay;
        gsap.to(cursor, { x: cursorPos.x, y: cursorPos.y, duration: 0.1 });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    document.querySelectorAll<HTMLElement>("[data-cursor]").forEach((element) => {
      element.addEventListener(
        "mouseover",
        () => {
          const rect = element.getBoundingClientRect();

          if (element.dataset.cursor === "icons") {
            cursor.classList.add("cursor-icons");
            gsap.to(cursor, { x: rect.left, y: rect.top, duration: 0.1 });
            cursor.style.setProperty("--cursorH", `${rect.height}px`);
            hover = true;
          }
          if (element.dataset.cursor === "disable") {
            cursor.classList.add("cursor-disable");
          }
        },
        { signal }
      );
      element.addEventListener(
        "mouseout",
        () => {
          cursor.classList.remove("cursor-disable", "cursor-icons");
          hover = false;
        },
        { signal }
      );
    });

    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      gsap.killTweensOf(cursor);
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef}></div>;
};

export default Cursor;
