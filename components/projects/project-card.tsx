import type { ReactNode } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { DetailDialog } from "@/components/ui/detail-dialog";
import type { Project } from "./projects";

export function ProjectCard({
  project,
  icon,
}: {
  project: Omit<Project, "icon">;
  icon: ReactNode;
}) {
  return (
    <DetailDialog
      title={project.name}
      className="project-card focus-ring border-foreground/10 bg-background flex h-full w-full cursor-pointer flex-col gap-4 rounded-3xl border p-3 text-left"
      trigger={
        <>
          <span
            className={`project-card__image relative block aspect-video w-full overflow-hidden rounded-2xl bg-linear-to-br ${project.palette}`}
            aria-hidden
          >
            {project.video ? (
              <video
                src={project.video}
                autoPlay
                loop
                muted
                playsInline
                className="size-full object-cover"
              />
            ) : (
              <span className="project-card__image-inner grid place-items-center">
                <span className="grid aspect-square w-2/5 place-items-center rounded-full border border-white/60 bg-white/20 shadow-[0_0_0_24px_#ffffff25,0_0_0_48px_#ffffff20]">
                  <span className="grid size-3/4 place-items-center rounded-[30%] border border-white/80 bg-white/75 shadow-xl">
                    <span className="size-1/2">{icon}</span>
                  </span>
                </span>
              </span>
            )}
          </span>
          <span className="flex w-full items-center justify-between gap-3 px-1 pb-2">
            <span>
              <span className="block text-lg leading-tight font-medium tracking-tight">
                {project.name}
              </span>
              <span className="text-foreground/65 mt-1 block text-sm">
                {project.meta}
              </span>
            </span>
            <span className="border-border grid size-9 shrink-0 place-items-center rounded-full border">
              <Plus size={16} aria-hidden />
            </span>
          </span>
        </>
      }
    >
      <div className="space-y-5">
        {[
          ["Problem", project.problem],
          ["My contribution", project.description + " " + project.detail],
          ["Outcome", project.outcome],
        ].map(([label, body]) => (
          <section key={label}>
            <h3 className="font-semibold">{label}</h3>
            <p className="text-foreground/75 mt-1">{body}</p>
          </section>
        ))}
        <table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-base font-semibold">
            Technology stack
          </caption>
          <thead className="bg-foreground/5">
            <tr>
              <th scope="col" className="rounded-l-lg p-3">
                Area
              </th>
              <th scope="col" className="rounded-r-lg p-3">
                Tools and methods
              </th>
            </tr>
          </thead>
          <tbody>
            {project.stack.map(([area, tools]) => (
              <tr className="border-border border-b" key={area}>
                <th className="p-3 align-top font-medium" scope="row">
                  {area}
                </th>
                <td className="text-foreground/75 p-3">{tools}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {project.link && (
          <a
            href={project.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring bg-foreground text-background inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
          >
            {project.link.label}
            <ArrowUpRight size={16} aria-hidden />
          </a>
        )}
      </div>
    </DetailDialog>
  );
}
