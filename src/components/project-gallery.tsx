"use client";

import { X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/content/portfolio";
import { Architecture } from "./architecture";
import { Reveal } from "./reveal";

function ProjectLinks({ project }: { project: Project }) {
  const { name, repositoryUrl, demoUrl, article } = project;
  if (!repositoryUrl && !demoUrl && !article) return null;

  return (
    <div className="project-links">
      {repositoryUrl && <a className="text-link" href={repositoryUrl}>Repository<span className="sr-only"> for {name}</span></a>}
      {demoUrl && <a className="text-link" href={demoUrl}>Live site<span className="sr-only"> for {name}</span></a>}
      {article && <a className="text-link" href={article.url}>{article.label}</a>}
    </div>
  );
}

function ProjectTechnologies({ technologies }: { technologies: Project["technologies"] }) {
  if (!technologies.length) return null;
  return <ul className="project-technologies" aria-label="Technologies">{technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>;
}

function ProjectPreview({ project }: { project: Project }) {
  const steps = project.technologies.slice(0, 3);

  return (
    <div className="project-preview" aria-hidden="true">
      <span className="project-preview-context">System / architecture</span>
      <div className="project-preview-flow">
        {steps.map((technology, index) => (
          <span className="project-preview-step" key={technology}>
            <span className="project-preview-number">0{index + 1}</span>
            {technology}
          </span>
        ))}
      </div>
      <span className="project-preview-caption">{project.architecture?.title ?? "Project overview"}</span>
    </div>
  );
}

export function ProjectGallery({ projects }: { projects: readonly Project[] }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const initialFocus = useRef(false);
  const active = projects[index];
  const next = (index + 1) % projects.length;

  useLayoutEffect(() => {
    if (initialFocus.current || !dialog.current?.open) return;
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  if (!active) return null;

  function show(projectIndex: number) {
    setIndex(projectIndex);
    const panel = dialog.current;
    if (!panel) return;
    initialFocus.current = !panel.open;
    if (initialFocus.current) panel.showModal();
    panel.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <>
      <ul className="project-list">
        {projects.map((project, projectIndex) => (
          <li key={project.id}>
            <Reveal>
              <article className="project">
                <ProjectPreview project={project} />
                <div className="project-content">
                  <p className="eyebrow project-context">{project.context}</p>
                  <h3>{project.name}</h3>
                  <p className="project-summary">{project.summary}</p>
                  <ProjectTechnologies technologies={project.technologies} />
                  <div className="project-actions">
                    <button className="button button-secondary" type="button" aria-haspopup="dialog" onClick={() => show(projectIndex)}>
                      Case study<span className="sr-only"> for {project.name}</span>
                    </button>
                    <ProjectLinks project={project} />
                  </div>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>

      <dialog className="project-dialog" ref={dialog} aria-labelledby="case-study-title" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className="case-study-surface">
          <div className="case-study-bar">
            <p className="eyebrow">{active.context}</p>
            <form method="dialog">
              <button className="case-study-close" type="submit" aria-label="Close case study"><X size={22} aria-hidden="true" /></button>
            </form>
          </div>
          <div className="case-study-main">
            <h2 id="case-study-title" ref={heading} tabIndex={-1}>{active.name}</h2>
            <p className="project-summary">{active.summary}</p>
            <ProjectTechnologies technologies={active.technologies} />
            <div className="project-body" key={active.id}>
              <dl>
                <div><dt>Problem</dt><dd>{active.problem}</dd></div>
                <div><dt>Implementation</dt><dd>{active.implementation}</dd></div>
                {!!active.decisions.length && (
                  <div><dt>Engineering decisions</dt><dd><ul>{active.decisions.map((decision) => <li key={decision}>{decision}</li>)}</ul></dd></div>
                )}
              </dl>
              {active.architecture && <Architecture diagram={active.architecture} />}
            </div>
            <div className="case-study-footer">
              <ProjectLinks project={active} />
              {projects.length > 1 && <button className="button button-primary" type="button" onClick={() => show(next)}>
                Next case study<span className="sr-only">, {projects[next].name}</span>
              </button>}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
