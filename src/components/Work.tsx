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
    if (window.innerWidth <= 1024) return;
    const box = document.getElementsByClassName("work-box");
    if (!box.length) return;

    const rectLeft = document
      .querySelector(".work-container")!
      .getBoundingClientRect().left;
    const rect = box[0].getBoundingClientRect();
    const parentWidth = box[0].parentElement!.getBoundingClientRect().width;
    let padding: number = parseInt(window.getComputedStyle(box[0]).padding) / 2 || 0;
    const translateX = rect.width * box.length - (rectLeft + parentWidth) + padding;

    let timeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".work-section",
        start: "top top",
        end: `+=${Math.max(translateX, 500)}`,
        scrub: true,
        pin: true,
        id: "work",
      },
    });

    timeline.to(".work-flex", {
      x: -translateX,
      ease: "none",
    });

    return () => {
      timeline.kill();
      ScrollTrigger.getById("work")?.kill();
    };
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
