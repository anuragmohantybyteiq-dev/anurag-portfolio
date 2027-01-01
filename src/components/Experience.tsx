import { MapPin } from 'lucide-react'
import { EXPERIENCE } from '../data/portfolio'
import { CountUp } from './reactbits'

function parseMetricValue(raw: string): {
  prefix: string
  to: number
  suffix: string
  separator: string
} | null {
  const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/)
  if (!match) return null
  const [, prefix, numStr, suffix] = match
  const separator = numStr.includes(',') ? ',' : ''
  const to = Number(numStr.replace(/,/g, ''))
  if (!Number.isFinite(to)) return null
  return { prefix, to, suffix, separator }
}

export function Experience() {
  return (
    <section id="experience" className="relative py-24 bg-zinc-50/55 dark:bg-zinc-900/30">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14 reveal">
          <p className="font-mono text-xs font-medium text-[var(--rb-shiny-base)] uppercase tracking-widest mb-3">
            Career Timeline
          </p>
          <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight tracking-tight text-zinc-900 dark:text-white">
            Experience
          </h2>
        </div>

        <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
          {EXPERIENCE.map((item, idx) => (
            <article
              key={item.id}
              className={`reveal d${Math.min(idx + 1, 3)} py-10 first:pt-2 last:pb-2 grid md:grid-cols-[240px_1fr] gap-6 md:gap-12`}
            >
              <div>
                <p className="font-display font-bold text-sm text-zinc-900 dark:text-white">
                  {item.period}
                </p>
                <p className="mt-1 text-sm font-medium text-accent">{item.company}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <MapPin className="w-3.5 h-3.5" />
                  {item.location}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <h3 className="font-display font-bold text-2xl text-zinc-900 dark:text-white">
                    {item.role}
                  </h3>
                  {item.isCurrent && (
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[var(--theme-accent-soft)] dark:bg-accent/15 text-accent border-[var(--theme-accent-border)] dark:border-accent/30 border">
                      Current
                    </span>
                  )}
                </div>

                <ul className="space-y-3 text-sm sm:text-[0.95rem] leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {item.highlights.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {item.metrics.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-6 pt-5 border-t border-zinc-200/70 dark:border-zinc-800/80">
                    {item.metrics.map((metric, mIdx) => {
                      const parsed = parseMetricValue(metric.value)
                      return (
                        <div key={metric.label}>
                          <p className="font-display font-bold text-xl text-zinc-900 dark:text-white tabular-nums">
                            {parsed ? (
                              <CountUp
                                to={parsed.to}
                                prefix={parsed.prefix}
                                suffix={parsed.suffix}
                                separator={parsed.separator}
                                duration={1.0}
                                delay={mIdx * 0.06}
                                easing="easeOut"
                                trigger="view"
                              />
                            ) : (
                              metric.value
                            )}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {metric.label}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
