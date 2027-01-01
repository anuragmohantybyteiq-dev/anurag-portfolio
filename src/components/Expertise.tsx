import { Gauge, Layers, ShieldCheck } from 'lucide-react'
import { EXPERTISE, type ExpertiseItem } from '../data/portfolio'
import { SpotlightCard } from './reactbits'

function ExpertiseIcon({ name, featured }: { name: ExpertiseItem['iconName']; featured?: boolean }) {
  const iconClass = `w-5 h-5 ${featured ? 'text-accent-light' : 'text-accent'}`
  if (name === 'gauge') return <Gauge className={iconClass} />
  if (name === 'shield') return <ShieldCheck className={iconClass} />
  return <Layers className={iconClass} />
}

export function Expertise() {
  return (
    <section id="expertise" className="relative py-24 bg-zinc-50/55 dark:bg-zinc-900/30">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-14 reveal">
          <p className="font-mono text-xs font-medium text-[var(--rb-shiny-base)] uppercase tracking-widest mb-3">
            Core Expertise
          </p>
          <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight tracking-tight text-zinc-900 dark:text-white">
            What I build
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {EXPERTISE.map((item, idx) => {
            const isFeatured = Boolean(item.featured)
            return (
              <SpotlightCard
                key={item.id}
                as="article"
                spotlightColor={isFeatured ? 'var(--color-accent-light)' : 'var(--color-accent)'}
                intensity={isFeatured ? 0.16 : 0.08}
                borderGlow={isFeatured ? 0.65 : 0.45}
                spotlightSize={isFeatured ? 280 : 260}
                softness={0.75}
                proximity={isFeatured ? 64 : 56}
                className={`card-h reveal d${idx + 1} p-8 rounded-2xl border flex flex-col ${
                  isFeatured
                    ? 'bg-zinc-900 dark:bg-zinc-800/95 border-zinc-800 dark:border-accent/40 hover:border-accent dark:hover:border-accent text-white dark:ring-1 dark:ring-accent/20'
                    : 'bg-white/95 dark:bg-zinc-900/90 border-zinc-100 dark:border-zinc-800 hover:border-accent text-zinc-900 dark:text-white'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${
                    isFeatured
                      ? 'bg-zinc-800 dark:bg-accent/15'
                      : 'bg-[var(--theme-accent-soft)] dark:bg-zinc-800'
                  }`}
                >
                  <ExpertiseIcon name={item.iconName} featured={isFeatured} />
                </div>

                <h3 className="font-display font-bold text-xl leading-snug mb-3">
                  {item.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed mb-6 flex-1 ${
                    isFeatured ? 'text-zinc-300' : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {item.description}
                </p>

                <ul
                  className={`pt-5 border-t flex flex-wrap gap-x-4 gap-y-1.5 text-xs ${
                    isFeatured
                      ? 'border-zinc-800 dark:border-zinc-700 text-zinc-300'
                      : 'border-zinc-100 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {item.highlights.map((h) => (
                    <li key={h} className="font-medium">
                      {h}
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}
