import { ArrowDown, Download } from 'lucide-react'
import { HERO_STATS, PROFILE } from '../data/portfolio'
import { BlurText, CountUp, GlareHover, Magnet, ShinyText } from './reactbits'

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

export function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden bg-white dark:bg-zinc-950"
    >
      {/* Subtle ambient glows matching the reference visual atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-12 w-96 h-96 rounded-full bg-accent/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 -left-10 w-64 h-64 rounded-full bg-zinc-200/50 dark:bg-zinc-800/40 blur-3xl"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 w-full grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium uppercase tracking-widest mb-4 [--rb-shiny-base:#C2410C] [--rb-shiny-shine:#7C2D12] dark:[--rb-shiny-base:#FF6B2B] dark:[--rb-shiny-shine:#FFD6C2]">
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

          <h1 className="font-display font-bold text-5xl md:text-6xl lg:text-[4.25rem] leading-[1.05] tracking-tight text-zinc-900 dark:text-white">
            <span className="block">
              <BlurText
                as="span"
                text={PROFILE.heroHeadlinePrefix}
                trigger="load"
                animateBy="words"
                direction="bottom"
                effect="blur"
                delay={45}
                stepDuration={0.3}
                blur={6}
                distance={12}
              />
            </span>{' '}
            <span className="block">
              <BlurText
                as="span"
                text={PROFILE.heroHeadlineName}
                trigger="load"
                animateBy="words"
                direction="bottom"
                effect="blur"
                delay={75}
                stepDuration={0.36}
                blur={6}
                distance={14}
              />
            </span>
          </h1>

          <p className="mt-6 text-lg md:text-xl font-light leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-lg">
            {PROFILE.heroLead}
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
                View selected work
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
            {HERO_STATS.map((stat, idx) => {
              const parsed = parseMetricValue(stat.value)
              return (
                <div key={stat.label} className="min-w-0">
                  <p className="font-display font-bold text-2xl sm:text-3xl text-zinc-900 dark:text-white tracking-tight tabular-nums">
                    {parsed ? (
                      <CountUp
                        to={parsed.to}
                        prefix={parsed.prefix}
                        suffix={parsed.suffix}
                        separator={parsed.separator}
                        duration={1.1}
                        delay={idx * 0.08}
                        easing="easeOut"
                        trigger="load"
                      />
                    ) : (
                      stat.value
                    )}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96">
            <GlareHover
              className="w-full h-full rounded-3xl border border-zinc-200/70 dark:border-zinc-700/80 shadow-sm"
              glareColor="#ffffff"
              glareOpacity={0.14}
              glareAngle={-35}
              glareSize={35}
              variant="sheen"
              softness={0.8}
              rimGlint={true}
              mode="hover"
              transitionDuration={650}
            >
              <img
                src={PROFILE.heroImage}
                alt={PROFILE.heroImageAlt}
                className="w-full h-full object-cover dark:brightness-[0.82] dark:contrast-[1.06]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden dark:block bg-zinc-950/10"
              />
            </GlareHover>
            <div className="absolute -bottom-4 -left-4 z-20 bg-accent text-white font-display font-bold text-sm px-4 py-2.5 rounded-2xl shadow-lg shadow-accent/20">
              {PROFILE.heroBadge}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
