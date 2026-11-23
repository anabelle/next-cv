import type { ReactNode } from 'react';
import Head from 'next/head';
import cv from '../data/cv.json';

const { profile } = cv;
const nav = [
  { label: 'Experience', href: '#experience' },
  { label: 'Work', href: '#work' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

type SectionProps = {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

const Section = ({ id, title, intro, children }: SectionProps) => (
  <section id={id} className="section" aria-labelledby={`${id}-title`}>
    <div className="section__header">
      <h2 id={`${id}-title`}>{title}</h2>
      {intro && <p className="section__intro">{intro}</p>}
    </div>
    <div className="section__body">{children}</div>
  </section>
);

type PageProps = { pdfHref: string };

export const getStaticProps = async () => {
  const { createHash } = await import('node:crypto');
  const revision = createHash('sha256')
    .update(JSON.stringify(cv))
    .digest('hex')
    .slice(0, 12);
  return { props: { pdfHref: `${profile.pdfPath}?v=${revision}` } };
};

const IndexPage = ({ pdfHref }: PageProps) => (
  <>
    <Head>
      <title>
        {profile.name} · {profile.title}
      </title>
      <meta
        name="description"
        content="Software architect specializing in front-end platforms, accessibility, and agentic engineering. At Razorfish; previously founder of 8manos. Work, experience, and downloadable CV."
      />
      <meta name="author" content={profile.name} />
      <link rel="canonical" href={`${profile.website}/`} />
      <meta
        property="og:title"
        content={`${profile.name} · ${profile.title}`}
      />
      <meta property="og:description" content={profile.specialization} />
      <meta property="og:url" content={`${profile.website}/`} />
      <meta property="og:type" content="profile" />
      <meta
        name="theme-color"
        content="#f5f3ee"
        media="(prefers-color-scheme: light)"
      />
      <meta
        name="theme-color"
        content="#111110"
        media="(prefers-color-scheme: dark)"
      />
    </Head>

    <a className="skip-link" href="#content">
      Skip to content
    </a>
    <nav className="topbar" aria-label="Primary">
      <div className="topbar__inner">
        <a className="topbar__name" href="#top">
          {profile.name}
        </a>
        <ul>
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
        <a className="topbar__resume" href={pdfHref}>
          CV <span aria-hidden="true">↓</span>
          <span className="sr-only"> (PDF, two pages)</span>
        </a>
      </div>
    </nav>

    <div className="page cv-page" id="top">
      <header className="hero">
        <ul className="eyebrow" aria-label="Professional profile">
          <li>{profile.title}</li>
          <li>{profile.location}</li>
        </ul>
        <h1 className="title">
          Anabelle Handdoek
        </h1>
        <p className="hero__specialization">{profile.specialization}</p>
        <div className="hero__grid">
          <div className="hero__intro">
            <p className="lead">{profile.summary}</p>
            <p className="hero__focus">{profile.currentFocus}</p>
            <div className="hero__actions">
              <a className="button" href={pdfHref} download>
                Download CV{' '}
                <span className="button__detail">PDF, 2 pages</span>
                <span aria-hidden="true">↓</span>
              </a>
              <a
                className="button button--ghost"
                href={`mailto:${profile.email}`}
              >
                Email me <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <aside className="hero__aside" aria-label="Profile details">
            <dl className="facts">
              <div>
                <dt>Currently</dt>
                <dd>
                  Experience Technology Architect
                  <br />
                  Publicis Groupe · Razorfish
                </dd>
              </div>
              <div>
                <dt>Previously</dt>
                <dd>
                  Founder & Technical Director
                  <br />
                  8manos
                </dd>
              </div>
              <div>
                <dt>Languages</dt>
                <dd>
                  <ul>
                    {profile.languages.map((language) => (
                      <li key={language}>{language}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  <br />
                  <ul className="inline-list">
                    <li><a href={profile.github}>GitHub</a></li>
                    <li><a href={profile.linkedin}>LinkedIn</a></li>
                  </ul>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </header>

      <main id="content" className="content">
        <Section
          id="experience"
          title="Experience"
          intro="My architecture and delivery work spans an independent studio and global teams."
        >
          <ol className="timeline">
            {cv.experience.map((item) => (
              <li key={item.id} className="role">
                <span className="role__period">{item.period}</span>
                <div className="role__body">
                  <h3>{item.role}</h3>
                  <p className="role__company">{item.company}</p>
                  <p className="role__note">{item.note}</p>
                  <ul>
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          id="expertise"
          title="Technical focus"
          intro="These are the tools and practices I use in my work."
        >
          <dl className="skill-groups">
            {cv.skills.map((group) => (
              <div key={group.label}>
                <dt>{group.label}</dt>
                <dd>
                  <ul className="inline-list">
                    {group.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="work"
          title="Selected work"
          intro="My selected work includes cultural archives, journalism, and public-facing platforms."
        >
          <ul className="rows work-list">
            {cv.selectedWork.map((item, index) => (
              <li key={item.href}>
                <a className="row" href={item.href}>
                  <span className="row__title">{item.title}</span>
                  <span className="row__desc">
                    {item.description}
                    {index < 2 && (
                      <span className="work__contribution">
                        {item.contribution}
                      </span>
                    )}
                  </span>
                  <span className="row__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="projects"
          title="Independent engineering"
          intro="In these public projects, I explore agent workflows and decentralized systems."
        >
          <div className="engineering-projects">
            {cv.projects.map((project) => (
              <article key={project.title} className="engineering-project">
                <h3>
                  <a href={project.href}>
                    {project.title}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                </h3>
                <p>{project.description}</p>
                <dl className="project__reasoning">
                  <div>
                    <dt>Engineering focus</dt>
                    <dd>{project.decision}</dd>
                  </div>
                  <div>
                    <dt>Explore</dt>
                    <dd>
                      {project.evidence}{' '}
                      <a href={project.repo}>
                        Read the source
                        <span className="sr-only">
                          {' '}
                          for {project.title}
                        </span>{' '}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </dd>
                  </div>
                </dl>
                <ul
                  className="tag-list"
                  aria-label={`${project.title} technologies`}
                >
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="experiments">
            <h3>Smaller experiments</h3>
            <ul>
              {cv.experiments.map((project) => (
                <li key={project.title}>
                  <a href={project.href}>
                    {project.title} <span aria-hidden="true">↗</span>
                  </a>
                  <p>
                    {project.description}{' '}
                    <span className="experiment__tech">
                      {project.tags.join(' / ')}
                    </span>
                  </p>
                  <a className="experiment__source" href={project.repo}>
                    Source<span className="sr-only"> for {project.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section
          id="recognition"
          title="Project recognition"
          intro="These projects received recognition for the work of the teams involved."
        >
          <ul className="recognition-list">
            {cv.recognition.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <a className="recognition__source" href={item.source}>
                  Project credits <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <section
          id="contact"
          className="contact"
          aria-labelledby="contact-title"
        >
          <h2 id="contact-title" className="contact__title">
            Let&apos;s build
            <br />
            something solid.
          </h2>
          <p className="contact__intro">
            Web architecture, accessible interfaces, and engineering workflows
            with agents.
          </p>
          <a className="contact__email" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <ul className="links">
            <li>
              <a href={pdfHref} download>
                Download CV (PDF) <span aria-hidden="true">↓</span>
              </a>
            </li>
            {cv.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>
                  {link.label}
                  <span aria-hidden="true"> ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="footer">
        <div>
          <span className="footer__name">{profile.name}</span>
          <span>{profile.title}</span>
        </div>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </div>
  </>
);

export default IndexPage;
