import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio'
import { SpotlightCard } from './reactbits'

interface ProjectsProps {
  onSelectProject: (project: ProjectItem) => void
}

function ProjectTag({ label, primary }: { label: string; primary?: boolean }) {
  return (
    <span
      className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
        primary
          ? 'bg-orange-50 dark:bg-accent/15 text-accent border-orange-200 dark:border-accent/30'
          : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
      }`}
    >
      {label}
    </span>
  )
}

export function Projects({ onSelectProject }: ProjectsProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All')

  const filtered =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === selectedCategory)

  const showAsymmetricLayout = selectedCategory === 'All' && filtered.length === 5

  return (
    <section id="work" className="relative py-24 bg-white dark:bg-zinc-950">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 reveal">
          <div>
            <p className="text-xs font-medium text-accent uppercase tracking-widest mb-3">
              Portfolio
            </p>
            <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight tracking-tight text-zinc-900 dark:text-white">
              Selected work
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap gap-2"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  id={`filter-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`text-xs font-medium px-3.5 py-2 rounded-full border transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white'
                      : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-accent hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        {showAsymmetricLayout ? (
          <div className="space-y-6">
            {/* Top asymmetric row mirroring the reference folio-tailwind grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Featured tall left card */}
              <SpotlightCard
                as="article"
                id={`project-card-${filtered[0].id}`}
                onClick={() => onSelectProject(filtered[0])}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectProject(filtered[0])
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${filtered[0].title}`}
                spotlightColor="#FF6B2B"
                intensity={0.07}
                borderGlow={0.35}
                spotlightSize={280}
                softness={0.75}
                proximity={48}
                className="card-h group md:row-span-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/80 hover:border-accent rounded-2xl flex flex-col cursor-pointer"
              >
                <div className="relative h-64 md:h-80 lg:h-96 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                  <img
                    src={filtered[0].image}
                    alt={filtered[0].imageAlt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] dark:brightness-[0.82] dark:contrast-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden dark:block bg-zinc-950/10"
                  />
                </div>
                <div className="p-7 flex flex-col flex-1">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {filtered[0].tags.map((tag, i) => (
                      <ProjectTag key={tag} label={tag} primary={i === 0} />
                    ))}
                  </div>
                  <h3 className="font-display font-bold text-2xl text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                    {filtered[0].title}
                  </h3>
                  {filtered[0].context && (
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">
                      {filtered[0].context}
                    </p>
                  )}
                  <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {filtered[0].summary}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-zinc-600 dark:text-zinc-400 flex-1">
                    {filtered[0].details.slice(0, 3).map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 pt-5 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                    <span className="nl text-sm font-medium text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                      View architecture details
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </SpotlightCard>

              {/* Right two stacked cards */}
              {filtered.slice(1, 3).map((project) => (
                <SpotlightCard
                  key={project.id}
                  as="article"
                  id={`project-card-${project.id}`}
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectProject(project)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${project.title}`}
                  spotlightColor="#FF6B2B"
                  intensity={0.07}
                  borderGlow={0.35}
                  spotlightSize={280}
                  softness={0.75}
                  proximity={48}
                  className="card-h group bg-zinc-100 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/80 hover:border-accent rounded-2xl flex flex-col cursor-pointer"
                >
                  <div className="relative h-48 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] dark:brightness-[0.82] dark:contrast-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 hidden dark:block bg-zinc-950/10"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex flex-wrap gap-2 mb-3">
                      {project.tags.map((tag, i) => (
                        <ProjectTag key={tag} label={tag} primary={i === 0} />
                      ))}
                    </div>
                    <h3 className="font-display font-bold text-xl text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 flex-1">
                      {project.summary}
                    </p>
                    <div className="mt-5">
                      <span className="nl text-sm font-medium text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                        View details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </div>

            {/* Bottom balanced 2-column row for remaining verified projects */}
            <div className="grid md:grid-cols-2 gap-6">
              {filtered.slice(3, 5).map((project) => (
                <SpotlightCard
                  key={project.id}
                  as="article"
                  id={`project-card-${project.id}`}
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelectProject(project)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${project.title}`}
                  spotlightColor="#FF6B2B"
                  intensity={0.07}
                  borderGlow={0.35}
                  spotlightSize={280}
                  softness={0.75}
                  proximity={48}
                  className="card-h group bg-zinc-100 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/80 hover:border-accent rounded-2xl flex flex-col cursor-pointer"
                >
                  <div className="relative h-48 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] dark:brightness-[0.82] dark:contrast-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 hidden dark:block bg-zinc-950/10"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag, i) => (
                          <ProjectTag key={tag} label={tag} primary={i === 0} />
                        ))}
                      </div>
                      {project.metric && (
                        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {project.metric}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-xl text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 flex-1">
                      {project.summary}
                    </p>
                    <div className="mt-5">
                      <span className="nl text-sm font-medium text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                        View details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filtered.map((project) => (
              <SpotlightCard
                key={project.id}
                as="article"
                id={`project-card-${project.id}`}
                onClick={() => onSelectProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectProject(project)
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${project.title}`}
                spotlightColor="#FF6B2B"
                intensity={0.07}
                borderGlow={0.35}
                spotlightSize={280}
                softness={0.75}
                proximity={48}
                className="card-h group bg-zinc-100 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-700/80 hover:border-accent rounded-2xl flex flex-col cursor-pointer"
              >
                <div className="relative h-52 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] dark:brightness-[0.82] dark:contrast-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden dark:block bg-zinc-950/10"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {project.tags.map((tag, i) => (
                      <ProjectTag key={tag} label={tag} primary={i === 0} />
                    ))}
                  </div>
                  <h3 className="font-display font-bold text-xl text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 flex-1">
                    {project.summary}
                  </p>
                  <div className="mt-5">
                    <span className="nl text-sm font-medium text-zinc-900 dark:text-white group-hover:text-accent transition-colors">
                      View details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
