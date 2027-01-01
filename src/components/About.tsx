import { Download, GraduationCap } from 'lucide-react'
import { EDUCATION, PROFILE, SKILL_GROUPS } from '../data/portfolio'

export function About() {
  return (
    <section id="about" className="relative py-24 bg-white/50 dark:bg-zinc-950/52">
      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-12 gap-14 lg:gap-16 items-start">
        <div className="lg:col-span-5 reveal">
          <p className="font-mono text-xs font-medium text-[var(--rb-shiny-base)] uppercase tracking-widest mb-3">
            About Me
          </p>
          <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight tracking-tight text-zinc-900 dark:text-white mb-6">
            Engineering for scale &amp; reliability
          </h2>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
            {PROFILE.summaryParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-zinc-100 dark:border-zinc-800">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-accent" />
              Education
            </p>
            <div className="space-y-4">
              {EDUCATION.map((edu) => (
                <div key={edu.degree} className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-base text-zinc-900 dark:text-white">
                      {edu.degree}
                    </p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {edu.institution}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 shrink-0">
                    {edu.year}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <a
              id="about-cta-resume"
              href={PROFILE.resumeUrl}
              download="Anurag_Mohanty_Senior_Product_Engineer_Resume.pdf"
              className="nl text-sm font-medium text-zinc-900 dark:text-white hover:text-accent transition-colors"
            >
              <Download className="w-4 h-4 text-accent" />
              Download full resume (PDF)
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 reveal d1">
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-6">
            Stack &amp; Technical Skills
          </p>

          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-8">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category}>
                <h3 className="font-display font-bold text-sm text-zinc-900 dark:text-white mb-3">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-3 py-1.5 rounded-full bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:border-accent dark:hover:border-accent transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
