import { education, experience, profile, rightNow, ticker } from "@/data/portfolio";
import { PixelScene } from "./PixelScene";
import { CopyEmail } from "./Chrome";
import { Icon } from "./Icon";

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <PixelScene
        scene="bostonDay"
        label="pixel art of boston on an autumn morning: towers behind a row of brownstones, trees along the charles river, sailboats on the water"
      />
      <div className="hero-content wrap">
        <h1 id="hero-title" className="h1">
          hey, i&apos;m {profile.name}.
        </h1>
        <p className="hero-tagline">{profile.tagline}</p>
        <p className="hero-sub">{profile.sub}</p>
        <div className="hero-actions">
          <a href="#projects" className="btn btn--solid frame notch-2">
            <span className="frame-in notch-2">
              see the projects <Icon name="down" />
            </span>
          </a>
          <a href={profile.github} className="btn frame notch-2" target="_blank" rel="noreferrer">
            <span className="frame-in notch-2">
              <Icon name="github" /> github
            </span>
          </a>
          {profile.resume ? (
            <a href={profile.resume} className="btn frame notch-2">
              <span className="frame-in notch-2">
                <Icon name="file" /> resume
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function Ticker() {
  const list = (hidden: boolean) => (
    <ul className="ticker-list" aria-hidden={hidden || undefined}>
      {ticker.map((t) => (
        <li className="ticker-item" key={t.n + t.label}>
          <span className="num">{t.n}</span>
          <span>{t.label}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ticker" aria-label="results">
      <div className="ticker-track">
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title">
      <div className="exp-scene">
        <PixelScene
          scene="surat"
          label="pixel art of surat at golden hour: kites over the tapi river, a long bridge, apartment blocks with water tanks, palm trees and an autorickshaw"
        />
        <div className="exp-scene-content wrap">
          <h2 id="exp-title" className="h2">
            experience.
          </h2>
          <p className="lede">both internships were back home in surat, india.</p>
        </div>
      </div>
      <div className="exp-body wrap">
        <div className="jobs">
          {experience.map((job) => (
            <article className="job frame notch-2" key={job.company}>
              <div className="frame-in notch-2">
                <div className="job-top">
                  <h3 className="job-company">{job.company}</h3>
                  <p className="job-dates">{job.dates}</p>
                </div>
                <p className="job-role">
                  {job.role}, {job.place}
                </p>
                <p className="job-summary">{job.summary}</p>
                <ul className="job-points">
                  {job.points.map((pt) => (
                    <li key={pt.s}>
                      <span className="num">{pt.n}</span>
                      <span>{pt.s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="exp-more">
          <div>
            <h3 className="h3">right now</h3>
            <dl className="kv">
              {rightNow.map((r) => (
                <div key={r.k}>
                  <dt>{r.k}</dt>
                  <dd>{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="h3">school</h3>
            <ul className="edu">
              {education.map((e) => (
                <li key={e.school}>
                  <strong>{e.school}</strong>
                  <span>
                    {e.what}, {e.place}
                  </span>
                  <span className="mono" style={{ fontSize: 14 }}>
                    {e.dates}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <PixelScene
        scene="bostonNight"
        label="the same pixel boston at night: lit windows in the towers and brownstones, stars, a moon, lamps reflected in the river"
      />
      <div className="contact-edge" aria-hidden="true" />
      <div className="contact-content wrap">
        <h2 id="contact-title" className="h1">
          building something with llms?
          <span className="contact-hi">say hi.</span>
        </h2>
        <p className="contact-text">
          email is fastest. i&apos;m in boston and looking for gen ai and applied ai engineer roles.
        </p>
        <div className="contact-actions">
          <a href={`mailto:${profile.email}`} className="btn btn--night btn--solid frame notch-2">
            <span className="frame-in notch-2">
              <Icon name="mail" /> email me
            </span>
          </a>
          <CopyEmail email={profile.email} />
          <a href={profile.linkedin} className="btn btn--night frame notch-2" target="_blank" rel="noreferrer">
            <span className="frame-in notch-2">
              <Icon name="linkedin" /> linkedin
            </span>
          </a>
          <a href={profile.github} className="btn btn--night frame notch-2" target="_blank" rel="noreferrer">
            <span className="frame-in notch-2">
              <Icon name="github" /> github
            </span>
          </a>
        </div>
        <p>
          <a className="contact-email" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in wrap">
        <p>made in boston, 2026</p>
        <div className="footer-links">
          <a className="textlink" href={profile.github} target="_blank" rel="noreferrer">
            github <Icon name="upRight" />
          </a>
          <a className="textlink" href={profile.linkedin} target="_blank" rel="noreferrer">
            linkedin <Icon name="upRight" />
          </a>
          <a className="textlink" href="#top">
            back to top <Icon name="up" />
          </a>
        </div>
      </div>
    </footer>
  );
}
