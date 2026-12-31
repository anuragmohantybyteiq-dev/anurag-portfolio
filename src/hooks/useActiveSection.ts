import { useEffect, useState } from 'react'

export function useActiveSection(sectionIds: readonly string[]) {
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    const updateActive = () => {
      const scrollY = window.scrollY
      if (scrollY < 180) {
        setActiveId('')
        return
      }

      // Activate Contact when near the bottom of the document
      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 80
      if (nearBottom && sectionIds.length > 0) {
        setActiveId(sectionIds[sectionIds.length - 1])
        return
      }

      // Trigger line roughly one-third down the viewport (works reliably for tall sections)
      const triggerY = scrollY + Math.max(160, window.innerHeight * 0.34)
      let current = ''

      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.offsetTop <= triggerY) {
          current = id
        }
      }

      setActiveId(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [sectionIds])

  return activeId
}
