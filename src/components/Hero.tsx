import { ArrowDown, Download } from 'lucide-react'
import { HERO_STATS, PROFILE } from '../data/portfolio'
import { HeroArchitecture } from './HeroArchitecture'
import { BlurText, CountUp, Magnet, ShinyText } from './reactbits'

function parseMetricValue(raw: string): {
  to: number
  suffix: string
  separator?: string
} {
  const match = raw.match(/^(\d[\d,]*)(.*)$/)
  if (!match) {
    return { to: 0, suffix: raw }
  }
  const hasComma = match[1].includes(',')
  return {
    to: Number(match[1].replace(/,/g, '')),
    suffix: match[2],
    separator: hasComma ? ',' : undefined,
  }
}

export function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden bg-white/40 dark:bg-zinc-950/48"
    >
      {/* Subtle drifting ambient glows reactive to the active theme accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-12 w-96 h-96 rounded-full bg-accent/12 blur-3xl animate-drift-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 -left-10 w-72 h-72 rounded-full bg-zinc-200/45 dark:bg-zinc-800/35 blur-3xl animate-drift-reverse"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 w-full grid lg:grid-cols-[1.02fr_0.98fr] gap-12 lg:gap-10 items-center">
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium uppercase tracking-widest mb-4">
            <ShinyText
              text={PROFILE.heroEyebrow}
              color="var(--rb-shiny-base, #C2410C)"
              shineColor="var(--rb-shiny-shine, #7C2D12)"
              speed={4}
              delay={4.5}
              shineWidth={25}
              softness={0.8}
              trigger="loop"
            />
          </p>

          <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-[3.1rem] xl:text-[3.35rem] leading-[1.06] tracking-tight text-zinc-900 dark:text-white text-balance">
            <BlurText
              as="span"
              text="Backend systems that"
              trigger="load"
              animateBy="words"
              direction="bottom"
              effect="blur"
              delay={45}
              stepDuration={0.28}
              blur={5}
              distance={12}
              className="block"
            />{' '}
            <BlurText
              as="span"
              text="don't flinch under load."
              trigger="load"
              animateBy="words"
              direction="bottom"
              effect="blur"
              delay={55}
              stepDuration={0.3}
              blur={5}
              distance={12}
              className="block text-[var(--rb-shiny-base)]"
            />
          </h1>

          <p className="mt-6 text-base sm:text-lg font-light leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-xl">
            <strong className="font-medium text-zinc-900 dark:text-white">
              Anurag Mohanty
            </strong>{' '}
            — Senior Product Engineer architecting scalable Java &amp; Spring Boot
            microservices, Apache Kafka event streams, and Redis caching—paired
            with modern AI tools &amp; MCP to stay current and ship at today&apos;s pace.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Magnet
              padding={36}
              magnetStrength={2.5}
              maxOffset={8}
              tilt={0}
              scale={1.01}
            >
              <a
                id="hero-cta-work"
                href="#work"
                className="shimmer inline-flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-display font-bold text-sm px-6 py-3 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors"
              >
                Explore architectures
                <ArrowDown className="w-4 h-4" />
              </a>
            </Magnet>

            <a
              id="hero-cta-resume"
              href={PROFILE.resumeUrl}
              download="Anurag_Mohanty_Senior_Product_Engineer_Resume.pdf"
              className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 font-display font-bold text-sm px-6 py-3 rounded-full hover:border-accent hover:text-accent dark:hover:border-accent dark:hover:text-accent transition-colors"
            >
              <Download className="w-4 h-4" />
              Download resume
            </a>
          </div>

          <div className="mt-12 md:mt-14 pt-8 border-t border-zinc-100 dark:border-zinc-800 grid grid-cols-3 gap-4 sm:gap-6">
            {HERO_STATS.map((stat) => {
              const parsed = parseMetricValue(stat.value)
              return (
                <div key={stat.label} className="min-w-0">
                  <p className="font-display font-bold text-2xl sm:text-3xl text-zinc-900 dark:text-white tracking-tight tabular-nums">
                    <CountUp
                      to={parsed.to}
                      suffix={parsed.suffix}
                      separator={parsed.separator}
                      duration={1.1}
                      easing="easeOut"
                      trigger="load"
                    />
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <HeroArchitecture />
        </div>
      </div>
    </section>
  )
}
