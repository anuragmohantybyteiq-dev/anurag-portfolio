import { ArrowRight } from 'lucide-react'
import type { ProjectItem } from '../data/portfolio'

interface ProjectDiagramProps {
  project: ProjectItem
  variant?: 'card' | 'featured' | 'modal'
}

interface DiagramNode {
  layer: string
  label: string
  sub?: string
  accent?: boolean
}

const PROJECT_DIAGRAMS: Record<string, { badge: string; nodes: DiagramNode[]; footer: string }> = {
  'aiims-recruitment': {
    badge: 'SYSTEM · ENTERPRISE BACKEND',
    nodes: [
      { layer: 'CONFIG', label: 'Dynamic Form Engine', sub: 'Multi-tier schemas' },
      { layer: 'CORE', label: 'Spring Boot + RBAC', sub: 'Evaluation workflows', accent: true },
      { layer: 'QUERY', label: 'Search & Docs API', sub: 'High-throughput filter' },
    ],
    footer: 'ByteIQ Analytics · Java / Spring Boot / RBAC / Document Pipelines',
  },
  'ai-weighbridge': {
    badge: 'PIPELINE · EVENT-DRIVEN',
    nodes: [
      { layer: 'INGEST', label: 'Weight Telemetry', sub: 'Live capture' },
      { layer: 'STREAM', label: 'Apache Kafka', sub: 'Event bus', accent: true },
      { layer: 'AI API', label: 'CV Classification', sub: 'Plate recognition' },
    ],
    footer: 'Java Microservices · Kafka Streaming · Computer Vision APIs',
  },
  'healthcare-platforms': {
    badge: 'CLINICAL · HIPAA-ALIGNED',
    nodes: [
      { layer: 'API', label: 'Spring Boot REST', sub: 'Scheduling & EHR' },
      { layer: 'GUARD', label: 'HIPAA Workflows', sub: 'Patient records', accent: true },
      { layer: 'LLM', label: 'Intake Summaries', sub: 'Automated notes' },
    ],
    footer: 'NDKS · MAMATVA · Secure Clinical APIs + LLM Integration',
  },
  'lync-organic': {
    badge: 'COMMERCE · MICROSERVICES',
    nodes: [
      { layer: 'DOMAIN', label: 'Catalog & Cart', sub: 'Order service' },
      { layer: 'CACHE', label: 'Redis State', sub: 'Session store', accent: true },
      { layer: 'UPTIME', label: 'High Availability', sub: 'Modular services' },
    ],
    footer: 'Lync Organic · Spring Boot Microservices · Redis Caching',
  },
  'jyotsna-hms': {
    badge: 'SECURITY · ACCESS CONTROL',
    nodes: [
      { layer: 'SCALE', label: '500+ Users', sub: 'Cross-department' },
      { layer: 'AUTH', label: 'Spring Security', sub: 'Stateless JWT', accent: true },
      { layer: 'POLICY', label: 'RBAC Matrix', sub: 'Strict boundaries' },
    ],
    footer: 'Jyotsna HMS · JWT Authentication · Role-Based Access Control',
  },
}

export function ProjectDiagram({ project, variant = 'card' }: ProjectDiagramProps) {
  const diagram = PROJECT_DIAGRAMS[project.id] ?? {
    badge: 'SYSTEM ARCHITECTURE',
    nodes: project.architectureFlow.map((label, idx) => ({
      layer: `0${idx + 1}`,
      label,
      accent: idx === 1,
    })),
    footer: project.stack.slice(0, 4).join(' · '),
  }

  const isFeatured = variant === 'featured'
  const isModal = variant === 'modal'

  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between overflow-hidden select-none bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200/80 dark:border-zinc-800 ${
        isFeatured ? 'p-6 sm:p-7' : isModal ? 'p-6 sm:p-8' : 'p-5'
      }`}
    >
      {/* Blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(161,161,170,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(161,161,170,0.16) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Header bar */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 ${
          isModal ? 'pr-12' : ''
        }`}
      >
        <span className="font-mono text-[10px] font-medium tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
          {diagram.badge}
        </span>
        <span className="font-mono text-[10px] text-accent font-medium shrink-0">
          ● LIVE SPEC
        </span>
      </div>

      {/* Node schematic */}
      <div
        className={`relative z-10 my-5 grid gap-2 ${
          isFeatured
            ? 'grid-cols-1 gap-3 my-8'
            : 'grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch'
        }`}
      >
        {diagram.nodes.map((node, index) => (
          <div
            key={node.label}
            className={isFeatured ? 'flex flex-col items-center gap-2' : 'contents'}
          >
            <div
              className={`rounded-xl border px-3.5 py-3 flex flex-col justify-center transition-transform duration-300 group-hover:translate-y-[-1px] ${
                isFeatured ? 'w-full' : 'h-full'
              } ${
                node.accent
                  ? 'bg-zinc-900 dark:bg-zinc-900 border-accent text-white shadow-sm'
                  : 'bg-white/95 dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100'
              }`}
            >
              <span
                className={`font-mono text-[9px] uppercase tracking-wider mb-1 ${
                  node.accent ? 'text-accent-light' : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {node.layer}
              </span>
              <span className="font-display font-bold text-xs sm:text-[13px] leading-snug">
                {node.label}
              </span>
              {node.sub && (
                <span
                  className={`text-[10px] mt-0.5 leading-tight ${
                    node.accent ? 'text-zinc-300' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {node.sub}
                </span>
              )}
            </div>

            {index < diagram.nodes.length - 1 && (
              <ArrowRight
                aria-hidden="true"
                className={`w-3.5 h-3.5 text-accent/80 self-center justify-self-center shrink-0 ${
                  isFeatured ? 'rotate-90' : 'rotate-90 sm:rotate-0'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Footer spec line */}
      <div className="relative z-10 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/80">
        <p className="font-mono text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          {diagram.footer}
        </p>
      </div>
    </div>
  )
}
