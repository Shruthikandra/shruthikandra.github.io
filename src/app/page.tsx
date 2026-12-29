import { Zoom } from '@/components/Zoom';
import { email, github, jobs, linkedin, papers, projects, resume, studies, tools } from '@/content';

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to my work
      </a>
      <Zoom />
      <main>
        <section className="wrap" id="work">
          <h2>What I’ve built</h2>
          {projects.map((project) => (
            <article key={project.title}>
              <div>
                <h3>{project.title}</h3>
                <p className="quiet">{project.when}</p>
              </div>
              <div>
                {project.text.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                <p className="quiet">{project.built}</p>
                {project.link && (
                  <p>
                    <a href={project.link.href}>{project.link.label}</a>
                  </p>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="wrap" id="experience">
          <h2>Where I’ve worked and studied</h2>
          <div className="pair">
            {jobs.map((job) => (
              <div key={job.place}>
                <h3>{job.place}</h3>
                <p className="quiet">{job.role}</p>
                <p>{job.text}</p>
              </div>
            ))}
            {studies.map((study) => (
              <div key={study.place}>
                <h3>{study.place}</h3>
                <p>{study.what}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap last">
          <div>
            <h2>Published</h2>
            <ul>
              {papers.map((paper) => (
                <li key={paper.title}>
                  <a href={paper.href}>{paper.title}</a>
                  <span className="quiet">{paper.where}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>What I use</h2>
            <dl>
              {tools.map((tool) => (
                <div key={tool.kind}>
                  <dt>{tool.kind}</dt>
                  <dd>{tool.list}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer id="contact">
        <div className="wrap">
          <h2>Give me something hard to find.</h2>
          <p>I’m looking for data, machine learning and software jobs in the UK.</p>
          <a className="mail" href={`mailto:${email}`}>
            {email}
          </a>
          <p className="links">
            <a href={resume}>Resume (PDF)</a>
            <a href={linkedin}>LinkedIn</a>
            <a href={github}>GitHub</a>
          </p>
        </div>
      </footer>
    </>
  );
}
