import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const projects = [
  {
    id: "01",
    name: "Land Price Prediction",
    category: "Machine Learning & AI",
    tools: "Python, CatBoost, Scikit-Learn, MLflow, Docker, Streamlit",
    image: "/images/land_price.jpg",
    link: "https://github.com/Premanshu-Kumar/Land-Price-Prediction",
  },
  {
    id: "02",
    name: "Flipkart Analytics",
    category: "Business Intelligence & Data Analytics",
    tools: "Power BI, DAX, Data Visualization, E-Commerce Metrics",
    image: "/images/flipkart_powerbi.jpg",
    link: "https://github.com/Premanshu-Kumar/Flipkart-PowerBI-",
  },
  {
    id: "03",
    name: "Crypto Data Analytics",
    category: "Data Science & Finance",
    tools: "Python, Pandas, NumPy, Matplotlib, Financial Time-Series",
    image: "/images/crypto_analytics.jpg",
    link: "https://github.com/Premanshu-Kumar/Crypto-Project",
  },
  {
    id: "04",
    name: "Intelligent CPU Scheduler",
    category: "Web Simulation & Operating Systems",
    tools: "JavaScript, HTML5, CSS3, Process Scheduling Algorithms",
    image: "/images/cpu_scheduler.jpg",
    link: "https://github.com/Premanshu-Kumar/Intelligent-CPU-Scheduler---Web-Based-Simulation",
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
