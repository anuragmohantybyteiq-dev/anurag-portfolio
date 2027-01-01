import { PROFILE } from '../data/portfolio'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-zinc-100/90 dark:border-zinc-900 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          © {CURRENT_YEAR} {PROFILE.name} · {PROFILE.location}
        </p>

        <div className="flex items-center gap-6 text-xs text-zinc-500 dark:text-zinc-400">
          <a
            href={PROFILE.resumeUrl}
            download="Anurag_Mohanty_Senior_Product_Engineer_Resume.pdf"
            className="hover:text-accent transition-colors"
          >
            Resume
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent transition-colors"
          >
            LinkedIn
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
