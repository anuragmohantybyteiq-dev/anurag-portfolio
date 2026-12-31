import { Fragment, useEffect } from 'react'
import { ArrowRight, X } from 'lucide-react'
import type { ProjectItem } from '../data/portfolio'

interface ProjectModalProps {
  project: ProjectItem | null
  onClose: () => void
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      id="project-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/65 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <button
          id="project-modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-accent hover:text-accent transition-colors cursor-pointer backdrop-blur"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative overflow-y-auto flex-1">
          <div className="relative h-52 sm:h-60 overflow-hidden bg-zinc-100 dark:bg-zinc-800">
            <img
              src={project.image}
              alt={project.imageAlt}
              className="w-full h-full object-cover dark:brightness-[0.82] dark:contrast-[1.06]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden dark:block bg-zinc-950/10"
            />
          </div>

          <div className="p-6 sm:p-9 pb-10">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-orange-50 dark:bg-accent/15 text-accent border border-orange-200 dark:border-accent/30">
                {project.category}
              </span>
              {project.context && (
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {project.context}
                </span>
              )}
              {project.metric && (
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
                  {project.metric}
                </span>
              )}
            </div>

            <h3
              id="project-modal-title"
              className="font-display font-bold text-2xl sm:text-3xl text-zinc-900 dark:text-white leading-tight"
            >
              {project.title}
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
              {project.subtitle}
            </p>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {project.summary}
            </p>

            {/* Verified 3-stage system flow */}
            <div className="mt-7 pt-6 border-t border-zinc-100 dark:border-zinc-800">
              <h4 className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3.5">
                System Flow
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-2 sm:gap-2.5">
                {project.architectureFlow.map((node, index) => (
                  <Fragment key={node}>
                    <div className="w-full h-full flex flex-col justify-center px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700 text-center">
                      <span className="block text-[10px] font-medium uppercase tracking-wider text-accent mb-0.5">
                        0{index + 1}
                      </span>
                      <span className="block text-xs font-medium text-zinc-800 dark:text-zinc-200 leading-snug">
                        {node}
                      </span>
                    </div>
                    {index < project.architectureFlow.length - 1 && (
                      <ArrowRight
                        aria-hidden="true"
                        className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0 rotate-90 sm:rotate-0 self-center justify-self-center"
                      />
                    )}
                  </Fragment>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-zinc-100 dark:border-zinc-800">
              <h4 className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3.5">
                Key Contributions &amp; Capabilities
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                {project.details.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 pt-6 border-t border-zinc-100 dark:border-zinc-800">
              <h4 className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3">
                Technologies &amp; Patterns
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Subtle bottom scroll fade affordance */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white dark:from-zinc-900 to-transparent"
        />
      </div>
    </div>
  )
}
