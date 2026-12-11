import Head from 'next/head';
import cv from '../data/cv.json';
import { media } from '../data/media';

const { profile } = cv;
const nav = [
  { label: 'Experience', href: '#experience' },
  { label: 'Work', href: '#work' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const toYear = (stamp: string, now: number) => {
  if (stamp === 'Present') return now;
  const [month, year] = stamp.split(' ');
  return Number(year) + MONTHS.indexOf(month) / 12;
};

type Segment = { id: string; from: number; to: number; role: string };

// The career strip groups roles by employer so concurrent work
// (8manos alongside La Gente del Común) reads as overlap, not as a gap.
const buildCareer = (now: number) => {
  const rows = new Map<string, Segment[]>();
  for (const role of cv.experience) {
    const name = role.company
      .replace(/^.*· /, '')
      .replace(/ (S\.A\.S|Ltda\.)$/, '');
    const [start, end] = role.period.split(' – ');
    rows.set(name, [
      ...(rows.get(name) ?? []),
      { id: role.id, from: toYear(start, now), to: toYear(end, now), role: role.role },
    ]);
  }
  return Array.from(rows.entries())
    .map(([name, segments]) => ({
      name,
      segments: segments.sort((a, b) => a.from - b.from),
      from: Math.min(...segments.map((s) => s.from)),
      to: Math.max(...segments.map((s) => s.to)),
    }))
    .sort((a, b) => a.from - b.from);
};

type PageProps = { pdfHref: string; now: number };

export const getStaticProps = async () => {
  const { createHash } = await import('node:crypto');
  const revision = createHash('sha256')
    .update(JSON.stringify(cv))
    .digest('hex')
    .slice(0, 12);
  const date = new Date();
  const now = date.getUTCFullYear() + date.getUTCMonth() / 12;
  return { props: { pdfHref: `${profile.pdfPath}?v=${revision}`, now } };
};

const Shot = ({ href, sizes }: { href: string; sizes: string }) => {
  const shot = media[href];
  if (!shot) return null;
  return (
    // Static export without an image service: plain, pre-sized WebP files.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="shot"
      src={shot.src}
      alt={shot.alt}
      width={1200}
      height={750}
      sizes={sizes}
      loading="lazy"
      decoding="async"
    />
  );
};

const Career = ({ now }: { now: number }) => {
  const rows = buildCareer(now);
  const first = Math.floor(rows[0].from);
  const last = Math.ceil(now);
  const pos = (year: number) => ((year - first) / (last - first)) * 100;
  const ticks: number[] = [];
  for (let year = first; year < last; year += 5) ticks.push(year);
  return (
    <figure className="career" aria-labelledby="career-caption">
      <figcaption id="career-caption" className="career__caption">
        {first}–today
      </figcaption>
      <ol
        className="career__rows"
        style={{ ['--years' as string]: last - first }}
      >
        {rows.map((row) => (
          <li key={row.name} className="career__row">
            <span className="career__label">
              <span className="career__name">{row.name}</span>
              <span className="career__years">
                {Math.floor(row.from)}–
                {row.to >= now ? 'now' : Math.floor(row.to)}
              </span>
            </span>
            <span className="career__track">
              {row.segments.map((segment) => (
                <a
                  key={segment.id}
                  className="career__bar"
                  href={`#${segment.id}`}
                  style={{
                    left: `${pos(segment.from)}%`,
                    width: `${pos(segment.to) - pos(segment.from)}%`,
                  }}
                >
                  <span className="sr-only">{segment.role}</span>
                </a>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <div className="career__axis" aria-hidden="true">
        {ticks.map((year) => (
          <span key={year} style={{ left: `${pos(year)}%` }}>
            {year}
          </span>
        ))}
      </div>
    </figure>
  );
};

const IndexPage = ({ pdfHref, now }: PageProps) => (
  <>
    <Head>
      <title>{`${profile.name}, ${profile.title}`}</title>
      <meta
        name="description"
        content="Software architect specializing in front-end platforms, accessibility, and agentic engineering. At Razorfish; previously founder of 8manos. Work, experience, and downloadable CV."
      />
      <meta name="author" content={profile.name} />
      <link rel="canonical" href={`${profile.website}/`} />
      <meta property="og:title" content={`${profile.name}, ${profile.title}`} />
      <meta property="og:description" content={profile.specialization} />
      <meta property="og:url" content={`${profile.website}/`} />
      <meta property="og:type" content="profile" />
      <meta name="theme-color" content="#fbfbf8" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#121311" media="(prefers-color-scheme: dark)" />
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
        <a className="topbar__resume" href={pdfHref} download>
          CV (PDF)
        </a>
      </div>
    </nav>

    <div className="page cv-page" id="top">
      <header className="hero">
        <h1 className="title">{profile.name}</h1>
        <p className="hero__role">
          {profile.title} in {profile.location.replace(', Colombia', '')}:{' '}
          {profile.specialization.replace('&', 'and').toLowerCase()}.
        </p>
        <div className="hero__text">
          <p className="lead">{profile.summary}</p>
          <p>{profile.currentFocus}</p>
        </div>
        <ul className="hero__links">
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={pdfHref} download>
              Download the CV (PDF)
            </a>
          </li>
          <li>
            <a href={profile.github}>GitHub</a>
          </li>
          <li>
            <a href={profile.linkedin}>LinkedIn</a>
          </li>
        </ul>
        <Career now={now} />
      </header>

      <main id="content" className="content">
        <section id="experience" className="section" aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          <ol className="timeline">
            {cv.experience.map((item) => (
              <li key={item.id} id={item.id} className="role">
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
        </section>

        <section id="expertise" className="section" aria-labelledby="expertise-title">
          <h2 id="expertise-title">Tools and practice</h2>
          <dl className="skill-groups">
            {cv.skills.map((group) => (
              <div key={group.label}>
                <dt>{group.label}</dt>
                <dd>{group.items.join(', ')}</dd>
              </div>
            ))}
            <div>
              <dt>Languages</dt>
              <dd>{profile.languages.join(', ')}</dd>
            </div>
          </dl>
        </section>

        <section id="work" className="section" aria-labelledby="work-title">
          <h2 id="work-title">Selected work</h2>
          <ul className="work-grid">
            {cv.selectedWork.map((item) => (
              <li key={item.href} className={media[item.href] ? 'work' : 'work work--text'}>
                {(() => {
                  const cover = media[item.href] ? (
                    <Shot href={item.href} sizes="(max-width: 700px) 100vw, 520px" />
                  ) : (
                    <span className="work__cover" aria-hidden="true">
                      {item.description}
                    </span>
                  );
                  // Unlinked: the live site has an expired TLS certificate.
                  return 'linked' in item && item.linked === false ? (
                    <div className="work__link work__link--static">
                      {cover}
                      <h3>{item.title}</h3>
                    </div>
                  ) : (
                    <a href={item.href} className="work__link">
                      {cover}
                      <h3>{item.title}</h3>
                    </a>
                  );
                })()}
                {media[item.href] && <p>{item.description}</p>}
                {!item.contribution.startsWith('Selected') && (
                  <p className="work__contribution">{item.contribution}</p>
                )}
                {'press' in item && item.press && (
                  <p className="work__press">
                    <a href={item.press.href}>{item.press.label}</a>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="projects" className="section" aria-labelledby="projects-title">
          <h2 id="projects-title">Independent engineering</h2>
          <div className="projects">
            {cv.projects.map((project) => (
              <article key={project.title} className="project">
                <a href={project.href} className="project__shot" tabIndex={-1} aria-hidden="true">
                  <Shot href={project.href} sizes="(max-width: 700px) 100vw, 600px" />
                </a>
                <div className="project__text">
                  <h3>
                    <a href={project.href}>{project.title}</a>
                  </h3>
                  <p>{project.description}</p>
                  <p className="project__decision">{project.decision}</p>
                  <p className="project__tags">{project.tags.join(', ')}</p>
                  <a className="project__source" href={project.repo}>
                    Source code<span className="sr-only"> for {project.title}</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
          <h3 className="experiments__title">Smaller experiments</h3>
          <ul className="experiments">
            {cv.experiments.map((project) => (
              <li key={project.title}>
                <a href={project.href} className="work__link">
                  <Shot href={project.href} sizes="(max-width: 700px) 50vw, 520px" />
                  <span className="experiment__name">{project.title}</span>
                </a>
                <p>
                  {project.description} {project.tags.join(', ')}.
                </p>
                <a className="project__source" href={project.repo}>
                  Source code<span className="sr-only"> for {project.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="recognition" className="section" aria-labelledby="recognition-title">
          <h2 id="recognition-title">Recognition</h2>
          <ul className="recognition-list">
            {cv.recognition.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>
                  {item.detail} <a href={item.source}>Project credits</a>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Contact</h2>
          <div>
            <a className="contact__email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <ul className="links">
              <li>
                <a href={pdfHref} download>
                  CV (PDF)
                </a>
              </li>
              {cv.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <footer className="footer">
        <p>
          Set in Atkinson Hyperlegible, a typeface the Braille Institute designed
          for low-vision readers.
        </p>
      </footer>
    </div>
  </>
);

export default IndexPage;
