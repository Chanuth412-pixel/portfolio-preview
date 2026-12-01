import { ChevronDown, GitMerge, GitPullRequest, GitPullRequestClosed } from "lucide-react";
import { portfolio, type PullRequest } from "@/content/portfolio";
import { ProjectGallery } from "./project-gallery";

const statuses = {
  merged: { label: "Merged", icon: GitMerge },
  open: { label: "Open", icon: GitPullRequest },
  closed: { label: "Closed", icon: GitPullRequestClosed },
} satisfies Record<PullRequest["status"], { label: string; icon: typeof GitMerge }>;

export function Contributions() {
  const { contributions } = portfolio;
  return (
    <section className="section contributions-section" id="open-source" aria-labelledby="open-source-title" tabIndex={-1}>
      <div className="shell work-split">
        <div className="section-intro">
          <p className="eyebrow section-label">Open Source</p>
          <h2 id="open-source-title">Working<br /><em>in the open.</em></h2>
          <p>Pull requests with the context behind each change and the discussion on GitHub.</p>
        </div>
        <div className="contribution-list">
          {contributions.length ? contributions.map((pr) => {
            const { label, icon: Icon } = statuses[pr.status];
            return (
              <details className="contribution" key={`${pr.repository}#${pr.number}`}>
                <summary>
                  <span className="contribution-title">
                    <span className="contribution-meta">{pr.repository} · #{pr.number} · {pr.type}</span>
                    <strong>{pr.title}</strong>
                  </span>
                  <span className="pr-status" data-status={pr.status}><Icon size={16} aria-hidden="true" />{label}</span>
                  <ChevronDown size={18} className="contribution-chevron" aria-hidden="true" />
                </summary>
                <div className="contribution-body">
                  <dl><div><dt>Problem</dt><dd>{pr.problem}</dd></div><div><dt>Solution</dt><dd>{pr.solution}</dd></div></dl>
                  <div className="contribution-footer">
                    <a className="text-link" href={pr.url}>View pull request #{pr.number} on GitHub</a>
                    <span>Verified <time dateTime={pr.verifiedOn}>{pr.verifiedOn}</time></span>
                  </div>
                </div>
              </details>
            );
          }) : (
            <div className="section-empty"><GitPullRequest size={25} strokeWidth={1.5} aria-hidden="true" /><p>Verified pull requests are pending.</p></div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Projects() {
  const { projects } = portfolio;
  return (
    <section className="section projects-section" id="projects" aria-labelledby="projects-title" tabIndex={-1}>
      <div className="shell">
        <div className="section-intro">
          <p className="eyebrow section-label">Projects</p>
          <h2 id="projects-title">Engineering <em>projects.</em></h2>
        </div>
        {projects.length ? <ProjectGallery projects={projects} /> : <p className="project-empty">Project write-ups are pending.</p>}
      </div>
    </section>
  );
}
