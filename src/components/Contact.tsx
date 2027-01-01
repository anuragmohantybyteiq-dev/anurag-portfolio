import { type FormEvent, useState } from 'react'
import { Check, Copy, Mail, Phone, Send } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import { Magnet, SpotlightCard } from './reactbits'

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  )
}

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedDraft, setCopiedDraft] = useState(false)
  const [status, setStatus] = useState<'idle' | 'prepared'>('idle')

  const buildDraftText = () => {
    const mailSubject = subject.trim() || `Portfolio Inquiry from ${name.trim()}`
    return [
      `To: ${PROFILE.email}`,
      `Subject: ${mailSubject}`,
      '',
      'Hi Anurag,',
      '',
      message.trim(),
      '',
      'Best regards,',
      name.trim(),
      email.trim(),
    ].join('\n')
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(buildDraftText())
      setCopiedDraft(true)
      window.setTimeout(() => setCopiedDraft(false), 2200)
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const mailSubject = subject.trim() || `Portfolio Inquiry from ${name.trim()}`
    const mailBody = [
      'Hi Anurag,',
      '',
      message.trim(),
      '',
      'Best regards,',
      name.trim(),
      email.trim(),
    ].join('\n')

    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      mailSubject
    )}&body=${encodeURIComponent(mailBody)}`

    setStatus('prepared')
    window.location.href = mailtoUrl
  }

  return (
    <section id="contact" className="relative py-24 bg-zinc-50/55 dark:bg-zinc-950/52">
      <div className="max-w-6xl mx-auto px-6">
        <SpotlightCard
          spotlightColor="var(--color-accent)"
          intensity={0.11}
          borderGlow={0.42}
          spotlightSize={360}
          softness={0.8}
          proximity={64}
          className="overflow-hidden bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-10 md:p-16 reveal"
        >
          {/* Signature ambient accent glows inside dark container */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-accent/20 blur-3xl animate-drift-slow"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-accent/12 blur-2xl animate-drift-reverse"
          />

          <div className="relative z-10 grid md:grid-cols-2 gap-10 md:gap-12 items-start">
            <div className="min-w-0">
              <p className="font-mono text-xs font-medium text-accent uppercase tracking-widest mb-3">
                Get In Touch
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight text-white">
                Let&apos;s talk engineering
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-300 max-w-md">
                Reach out regarding Senior Product Engineer or backend architecture roles,
                system design discussions, or technical collaborations.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-2 group min-w-0">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors min-w-0 flex-1"
                  >
                    <span className="w-9 h-9 rounded-lg bg-zinc-800 group-hover:bg-accent/20 flex items-center justify-center shrink-0 transition-colors">
                      <Mail className="w-4 h-4 text-accent-light" />
                    </span>
                    <span className="truncate">{PROFILE.email}</span>
                  </a>
                  <button
                    id="copy-email-btn"
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedEmail ? (
                      <Check className="w-3.5 h-3.5 text-accent-light" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <a
                  href={PROFILE.phoneHref}
                  className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors group min-w-0"
                >
                  <span className="w-9 h-9 rounded-lg bg-zinc-800 group-hover:bg-accent/20 flex items-center justify-center shrink-0 transition-colors">
                    <Phone className="w-4 h-4 text-accent-light" />
                  </span>
                  <span className="truncate">{PROFILE.phone}</span>
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors group min-w-0"
                >
                  <span className="w-9 h-9 rounded-lg bg-zinc-800 group-hover:bg-accent/20 flex items-center justify-center shrink-0 transition-colors">
                    <LinkedinIcon className="w-4 h-4 text-accent-light" />
                  </span>
                  <span className="truncate">{PROFILE.linkedinDisplay}</span>
                </a>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-zinc-300 hover:text-white transition-colors group min-w-0"
                >
                  <span className="w-9 h-9 rounded-lg bg-zinc-800 group-hover:bg-accent/20 flex items-center justify-center shrink-0 transition-colors">
                    <GithubIcon className="w-4 h-4 text-accent-light" />
                  </span>
                  <span className="truncate">{PROFILE.githubDisplay}</span>
                </a>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 min-w-0 w-full">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label htmlFor="contact-name" className="block text-xs text-zinc-300 mb-1.5">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full min-w-0 bg-zinc-800/90 border border-zinc-700 text-white text-sm rounded-xl px-4 py-3 placeholder-zinc-400 focus:border-accent focus:outline-none transition-colors"
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="contact-email" className="block text-xs text-zinc-300 mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full min-w-0 bg-zinc-800/90 border border-zinc-700 text-white text-sm rounded-xl px-4 py-3 placeholder-zinc-400 focus:border-accent focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="contact-subject" className="block text-xs text-zinc-300 mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Senior Product Engineer role"
                  className="w-full min-w-0 bg-zinc-800/90 border border-zinc-700 text-white text-sm rounded-xl px-4 py-3 placeholder-zinc-400 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="contact-message" className="block text-xs text-zinc-300 mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share role details, timeline, or what you'd like to discuss..."
                  className="w-full min-w-0 bg-zinc-800/90 border border-zinc-700 text-white text-sm rounded-xl px-4 py-3 placeholder-zinc-400 focus:border-accent focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="flex w-full min-w-0">
                <Magnet
                  wrapperClassName="w-full min-w-0"
                  innerClassName="w-full min-w-0"
                  padding={28}
                  magnetStrength={3.5}
                  maxOffset={5}
                  tilt={0}
                  scale={1.005}
                >
                  <button
                    id="contact-submit"
                    type="submit"
                    className="shimmer w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-light text-white font-display font-bold text-sm py-3.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Open email draft
                    <Send className="w-4 h-4" />
                  </button>
                </Magnet>
              </div>

              {status === 'prepared' && (
                <div
                  role="status"
                  className="rounded-xl bg-zinc-800/80 border border-zinc-700 p-3.5 text-xs text-zinc-300 leading-relaxed space-y-2"
                >
                  <p>
                    Opened your default email client with this draft. Using webmail (Gmail /
                    Outlook)? Copy the formatted message below and send it to{' '}
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-accent-light underline underline-offset-2"
                    >
                      {PROFILE.email}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="inline-flex items-center gap-1.5 font-medium text-white hover:text-accent-light transition-colors cursor-pointer"
                  >
                    {copiedDraft ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-accent-light" />
                        Copied message draft
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy formatted message
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>
        </SpotlightCard>
      </div>
    </section>
  )
}
