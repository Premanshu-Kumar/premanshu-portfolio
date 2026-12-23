import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My education <span>&</span>
          <br /> learning journey
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.Tech in Computer Science Engineering</h4>
                <h5>Lovely Professional University</h5>
              </div>
              <h3>2024 – Present</h3>
            </div>
            <p>
              Pursuing B.Tech in Computer Science Engineering with a focus on Data Analytics, Machine Learning, Artificial Intelligence, Statistics, and Database Management.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Building My Data Science Foundation</h4>
                <h5>Academic & Personal Projects</h5>
              </div>
              <h3>2024 – Present</h3>
            </div>
            <p>
              Developing practical skills in Python, SQL, Pandas, NumPy, Power BI, Machine Learning, and Data Visualization through projects and hands-on learning.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Exploring AI & Machine Learning</h4>
                <h5>Aspirations & Skill Growth</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Currently strengthening my knowledge of Machine Learning, Data Analytics, DSA, DBMS, and AI, while working toward becoming a skilled Data Scientist.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
