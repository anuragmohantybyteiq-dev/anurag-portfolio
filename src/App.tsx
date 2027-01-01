import { useState } from 'react'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { Expertise } from './components/Expertise'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ProjectModal } from './components/ProjectModal'
import { Projects } from './components/Projects'
import { SignalField } from './components/SignalField'
import { NAV_LINKS, type ProjectItem } from './data/portfolio'
import { useAccentTheme } from './hooks/useAccentTheme'
import { useActiveSection } from './hooks/useActiveSection'
import { useReveal } from './hooks/useReveal'
import { useTheme } from './hooks/useTheme'

const SECTION_IDS = NAV_LINKS.map((link) => link.id)

export function App() {
  const { dark, toggleTheme } = useTheme()
  const { accent, setAccent } = useAccentTheme()
  const activeSection = useActiveSection(SECTION_IDS)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)

  useReveal()

  return (
    <div className="relative min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <SignalField />

      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-accent focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <div className="relative z-10">
        <Header
          activeSection={activeSection}
          dark={dark}
          onToggleTheme={toggleTheme}
          accent={accent}
          onSelectAccent={setAccent}
        />

        <main>
          <Hero />
          <Expertise />
          <Projects onSelectProject={setSelectedProject} />
          <Experience />
          <About />
          <Contact />
        </main>

        <Footer />
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  )
}

export default App
