import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const projects = [
  {
    id: "01",
    name: "ASTRA",
    category: "Astrophysics ML & Web Platform",
    tools: "Python, PyTorch, Hybrid CNN + Transformer, ONNX, Next.js 16, Three.js, TESS",
    image: "/images/astra.jpg",
    link: "https://github.com/Premanshu-Kumar/ASTRA",
  },
  {
    id: "02",
    name: "Airlytics",
    category: "Predictive Analytics & Explainable AI",
    tools: "Python, Scikit-Learn, XGBoost, SHAP, Plotly, Streamlit",
    image: "/images/airlytics.jpg",
    link: "https://github.com/Premanshu-Kumar/Airlytics",
  },
  {
    id: "03",
    name: "Arbiter",
    category: "Multi-Agent AI Data Analyst",
    tools: "Python, LangGraph, Ollama, DuckDB, Pandas, Plotly, Streamlit",
    image: "/images/arbiter.jpg",
    link: "https://github.com/Premanshu-Kumar/Arbiter",
  },
  {
    id: "04",
    name: "Revenue-Recovery",
    category: "Autonomous AI Revenue Recovery (RecoverAI)",
    tools: "Python, FastAPI, React, Vite, Scikit-Learn, Policy Engine, Docker",
    image: "/images/revenue_recovery.jpg",
    link: "https://github.com/Premanshu-Kumar/Revenue-Recovery",
  },
  {
    id: "05",
    name: "Cognexa",
    category: "Domain-Specific RAG & Agentic AI",
    tools: "Python, Flask, React, RAG, Embeddings, JEV Orchestration",
    image: "/images/cognexa.jpg",
    link: "https://github.com/Premanshu-Kumar/Cognexa",
  },
  {
    id: "06",
    name: "Oncopath",
    category: "Medical Imaging AI & Explainable XAI",
    tools: "Python, TensorFlow, ResNet50, Grad-CAM++, FastAPI, Docker",
    image: "/images/oncopath.jpg",
    link: "https://github.com/Premanshu-Kumar/Oncopath",
  },
];

const Work = () => {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 1025px)", () => {
      const container = document.querySelector<HTMLElement>(".work-container")!;
      const boxes = container.querySelectorAll<HTMLElement>(".work-box");
      if (!boxes.length) return;

      // Measured on every refresh so the scroll distance survives a resize.
      const getDistance = () => {
        const { left, width } = container.getBoundingClientRect();
        const padding = parseInt(getComputedStyle(boxes[0]).padding) / 2 || 0;
        return boxes[0].offsetWidth * boxes.length - (left + width) + padding;
      };

      gsap.to(".work-flex", {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: ".work-section",
          start: "top top",
          end: () => `+=${Math.max(getDistance(), 500)}`,
          scrub: true,
          pin: true,
          invalidateOnRefresh: true,
          id: "work",
        },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project) => (
            <div className="work-box" key={project.id}>
              <div className="work-info">
                <div className="work-title">
                  <h3>{project.id}</h3>
                  <div>
                    <h4>{project.name}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
              </div>
              <WorkImage image={project.image} alt={project.name} link={project.link} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
