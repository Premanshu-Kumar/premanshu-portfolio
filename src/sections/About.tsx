export function About() {
  return (
    <section className="about" id="about" tabIndex={-1} aria-labelledby="about-title">
      <div className="wrap about-grid">
        <h2 id="about-title">About me</h2>
        <div className="prose">
          <p>I’m studying computer science at Lovely Professional University, and I’m drawn to the part of the field where data turns into decisions: analytics, machine learning, AI and business intelligence.</p>
          <p>I work mostly in Python and SQL, with Power BI when the answer needs to reach people who don’t write code. Alongside the projects, I’m strengthening my foundation in statistics, algorithms and databases.</p>
          <p>My goal is to work as a data scientist or data analyst on problems where a good model changes what someone does next.</p>
        </div>
        <dl>
          <div><dt>B.Tech in Computer Science Engineering</dt><dd>Lovely Professional University, 2024 to present</dd></div>
          <div><dt>Focus</dt><dd>Data analytics, machine learning, AI, statistics and database management</dd></div>
          <div><dt>Location</dt><dd>India, open to remote work and relocation</dd></div>
        </dl>
      </div>
    </section>
  );
}
