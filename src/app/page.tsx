import { Award, Download } from "lucide-react";
import { CopyEmail } from "@/components/contact";
import { Hero } from "@/components/hero";
import { Navigation } from "@/components/navigation";
import { PullCord } from "@/components/pull-cord";
import { Reveal } from "@/components/reveal";
import { Toolkit } from "@/components/toolkit";
import { Projects } from "@/components/work";
import { getPortfolioMedia } from "@/content/media";
import { portfolio } from "@/content/portfolio";

const { identity, hero, about, focus, timeline, achievements, contact, technologyGroups } = portfolio;
const aboutMetrics = [
  { value: portfolio.projects.length, label: "Project case studies" },
  { value: portfolio.contributions.length, label: "Public pull requests" },
  { value: timeline.filter(({ kind }) => kind === "Experience").length, label: "Experience areas" },
  { value: achievements.length, label: "Hackathon recognitions" },
];

export default function Home() {
  const { character, orbitPortrait, resume } = getPortfolioMedia();
  const journey = timeline.filter(({ kind }) => kind !== "Certification");
  const certifications = timeline.filter(({ kind }) => kind === "Certification");

  return (
    <>
      <Navigation mark={identity.mark} name={identity.name} email={contact.email} />
      <PullCord />
      <main id="main" tabIndex={-1}>
        <Hero
          name={identity.name}
          roles={[identity.role, ...focus.map(({ name }) => name)]}
          subtitle={`${hero.title} ${hero.accent}`}
          description={hero.description}
          institution={timeline.find(({ kind }) => kind === "Education")?.organization}
          character={character}
          resume={resume}
        />

        <section className="section about-section" id="about" aria-labelledby="about-title" tabIndex={-1}>
          <div className="shell">
            <div className="about-heading">
              <p className="eyebrow section-label">About</p>
              <h2 className="sr-only" id="about-title">About me</h2>
            </div>
            <p className="about-statement">{about.description}</p>
            <dl className="about-metrics">
              {aboutMetrics.map(({ value, label }) => (
                <Reveal key={label}>
                  <div>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>

        <section className="section toolkit-section" id="toolkit" aria-labelledby="toolkit-title" tabIndex={-1}>
          <div className="shell toolkit-layout-section">
            <div className="section-intro">
              <p className="eyebrow section-label">Expertise</p>
              <h2 id="toolkit-title">The toolkit behind<br /><em>the work.</em></h2>
              <p>Technologies from my projects and infrastructure work. Select a skill to see where I have used it.</p>
            </div>
            <Toolkit focus={focus} technologyGroups={technologyGroups} still={orbitPortrait} />
          </div>
        </section>

        <Projects />

        <section className="section journey-section" id="journey" aria-labelledby="journey-title" tabIndex={-1}>
          <div className="shell">
            <div className="section-intro">
              <p className="eyebrow section-label">Experience</p>
              <h2 id="journey-title">The path,<br /><em>so far.</em></h2>
            </div>
            <div className="journey-grid">
              {journey.length > 0 && <ol className="timeline">{journey.map((entry) => (
                  <li key={entry.id}>
                    <Reveal>
                      <p className="eyebrow timeline-kind">{entry.kind}</p>
                      <h3>{entry.title}</h3>
                      <p className="timeline-organization">{entry.organization}{entry.period && <span> · {entry.period}</span>}</p>
                      {entry.description && <p>{entry.description}</p>}
                      {entry.evidence && <a className="text-link timeline-evidence" href={entry.evidence}>Supporting document<span className="sr-only"> for {entry.title}</span></a>}
                    </Reveal>
                  </li>
                ))}</ol>}
              {achievements.length > 0 && <div className="achievements">
                  <h3 className="eyebrow">Recognition</h3>
                  <dl>{achievements.map(({ name, result }) => <div key={name}><dt>{name}</dt><dd>{result}</dd></div>)}</dl>
                </div>}
            </div>
            {certifications.length > 0 && <div className="certifications">
              <h3 className="eyebrow">Certifications</h3>
              <ul>{certifications.map((entry) => (
                <li key={entry.id}>
                  <Reveal>
                    <span className="certificate-icon"><Award size={22} aria-hidden="true" /></span>
                    <p>{entry.organization}{entry.period && <> · {entry.period}</>}</p>
                    <h4>{entry.evidence ? <a className="text-link" href={entry.evidence}>{entry.title}</a> : entry.title}</h4>
                    {entry.description && <p>{entry.description}</p>}
                  </Reveal>
                </li>
              ))}</ul>
            </div>}
          </div>
        </section>

        <section className="section contact-section" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
          <div className="shell">
            <p className="eyebrow section-label">Contact</p>
            <h2 id="contact-title">Have an idea?<br /><em>Let’s make it happen.</em></h2>
            <div className="contact-layout">
              <div>
                {contact.email && <div className="contact-email">
                  <a className="contact-address" href={`mailto:${contact.email}`}>{contact.email}</a>
                  <div className="contact-actions">
                    <CopyEmail email={contact.email} />
                    {resume && <a className="button button-primary" href={resume} download>Download résumé <Download size={15} aria-hidden="true" /></a>}
                  </div>
                </div>}
              </div>
              {contact.links.length > 0 && <ul className="contact-links">{contact.links.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}</ul>}
            </div>
            {!contact.email && contact.links.length === 0 && <p className="contact-empty">Contact details are pending.</p>}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell">
          <span>{identity.name ?? "Engineering Portfolio"}</span>
          <a href="#home">Back to top</a>
        </div>
      </footer>
    </>
  );
}
