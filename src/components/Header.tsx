import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react'
import { NAV_LINKS, PROFILE } from '../data/portfolio'
import { ACCENT_THEMES, type AccentTheme } from '../hooks/useAccentTheme'
import { Magnet } from './reactbits'

interface HeaderProps {
  activeSection: string
  dark: boolean
  onToggleTheme: () => void
  accent: AccentTheme
  onSelectAccent: (accent: AccentTheme) => void
}

export function Header({
  activeSection,
  dark,
  onToggleTheme,
  accent,
  onSelectAccent,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const paletteRef = useRef<HTMLDivElement | null>(null)

  const currentAccent = ACCENT_THEMES.find((t) => t.id === accent) ?? ACCENT_THEMES[0]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setPaletteOpen(false)
      }
    }
    const onClickOutside = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        setPaletteOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md shadow-sm shadow-black/5 border-b border-zinc-100/80 dark:border-zinc-900/80'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <a
          href="#hero"
          id="nav-brand"
          className="font-display font-bold text-xl tracking-tight text-zinc-900 dark:text-white"
        >
          {PROFILE.shortName}
          <span className="text-accent">.</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id
            return (
              <a
                key={link.id}
                id={`nav-link-${link.id}`}
                href={`#${link.id}`}
                className={`nl transition-colors duration-200 ${
                  isActive
                    ? 'on font-medium text-zinc-900 dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Accent palette switcher */}
          <div ref={paletteRef} className="relative">
            <button
              id="accent-toggle"
              type="button"
              onClick={() => setPaletteOpen((prev) => !prev)}
              aria-label={`Change accent theme (current: ${currentAccent.label})`}
              aria-expanded={paletteOpen}
              aria-haspopup="menu"
              className="w-9 h-9 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center hover:border-accent dark:hover:border-accent transition-colors cursor-pointer bg-white/80 dark:bg-zinc-950/80"
            >
              <span
                className="w-3.5 h-3.5 rounded-full transition-colors"
                style={{ backgroundColor: currentAccent.swatch }}
              />
            </button>

            {paletteOpen && (
              <div
                id="accent-popover"
                role="menu"
                aria-label="Accent color themes"
                className="absolute right-0 mt-2 w-44 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md shadow-xl p-2 z-50"
              >
                <p className="px-2.5 pt-1 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Theme Accent
                </p>
                {ACCENT_THEMES.map((option) => {
                  const selected = option.id === accent
                  return (
                    <button
                      key={option.id}
                      id={`accent-option-${option.id}`}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onSelectAccent(option.id)
                        setPaletteOpen(false)
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                          : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: option.swatch }}
                        />
                        {option.label}
                      </span>
                      {selected && (
                        <span className="font-mono text-[10px] text-accent">ON</span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <button
            id="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:border-accent hover:text-accent dark:hover:border-accent dark:hover:text-accent transition-colors cursor-pointer bg-white/80 dark:bg-zinc-950/80"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden md:inline-flex">
            <Magnet
              padding={24}
              magnetStrength={3.5}
              maxOffset={5}
              tilt={0}
              scale={1.01}
            >
              <a
                id="nav-cta-contact"
                href="#contact"
                className="inline-flex items-center gap-1.5 shimmer bg-accent hover:bg-accent-light text-white font-display font-bold text-sm px-5 py-2 rounded-full transition-colors"
              >
                Get in touch
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </Magnet>
          </div>

          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden w-9 h-9 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-accent transition-colors cursor-pointer bg-white/80 dark:bg-zinc-950/80"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer backdrop */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="md:hidden fixed inset-x-0 top-16 bottom-0 h-screen bg-zinc-950/35 backdrop-blur-[2px] z-40"
        />
      )}

      {/* Mobile navigation drawer */}
      <div
        id="mobile-nav-drawer"
        className={`relative z-50 md:hidden overflow-hidden transition-all duration-200 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-900 ${
          menuOpen ? 'max-h-[460px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none border-t-0'
        }`}
      >
        <nav aria-label="Mobile navigation" className="max-w-6xl mx-auto px-6 py-5 flex flex-col gap-4">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setMenuOpen(false)}
                className={`text-sm py-1 transition-colors ${
                  isActive
                    ? 'font-medium text-accent'
                    : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            )
          })}
          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-2.5">
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="shimmer inline-flex items-center justify-center gap-1.5 bg-accent hover:bg-accent-light text-white font-display font-bold text-sm px-5 py-2.5 rounded-full transition-colors"
            >
              Get in touch
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={PROFILE.resumeUrl}
              download="Anurag_Mohanty_Senior_Product_Engineer_Resume.pdf"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center text-sm font-medium text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 px-5 py-2.5 rounded-full hover:border-accent transition-colors"
            >
              Download Resume
            </a>
          </div>
        </nav>
      </div>
    </header>
  )
}
