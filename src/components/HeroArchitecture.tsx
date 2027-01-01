import { useEffect, useState } from 'react'
import {
  Activity,
  Bot,
  Cpu,
  Database,
  Play,
  Server,
  ShieldCheck,
  Zap,
} from 'lucide-react'

interface ArchNode {
  id: string
  label: string
  sublabel: string
  tag: string
  x: number
  y: number
  metric: string
  detail: string
  icon: 'gateway' | 'auth' | 'service' | 'kafka' | 'redis' | 'db' | 'ai'
}

const ARCH_NODES: ArchNode[] = [
  {
    id: 'gateway',
    label: 'REST API Gateway',
    sublabel: '20+ production APIs',
    tag: 'ENTRY',
    x: 112,
    y: 52,
    metric: '20+ REST APIs',
    detail: 'API contracts & inter-service communication across product & data teams.',
    icon: 'gateway',
  },
  {
    id: 'auth',
    label: 'Security / RBAC',
    sublabel: 'Spring Security · JWT',
    tag: 'AUTH',
    x: 348,
    y: 52,
    metric: '500+ concurrent',
    detail: 'Stateless JWT & department-level RBAC (Jyotsna HMS, AIIMS Recruitment).',
    icon: 'auth',
  },
  {
    id: 'service',
    label: 'Spring Boot Core',
    sublabel: 'Java 8+ services',
    tag: 'CORE',
    x: 230,
    y: 158,
    metric: '60% less downtime',
    detail: 'Monolith-to-SOA migration & reusable Spring Boot shared libraries.',
    icon: 'service',
  },
  {
    id: 'redis',
    label: 'Redis Cache',
    sublabel: 'Sessions & hot state',
    tag: 'CACHE',
    x: 78,
    y: 266,
    metric: '30% lower latency',
    detail: 'Caching strategies serving 5,000+ daily active sessions (MOHS10, Lync Organic).',
    icon: 'redis',
  },
  {
    id: 'kafka',
    label: 'Apache Kafka',
    sublabel: 'Event streaming bus',
    tag: 'STREAM',
    x: 230,
    y: 266,
    metric: 'Real-time events',
    detail: 'Decoupled telemetry ingestion for AI Weighbridge weight capture pipeline.',
    icon: 'kafka',
  },
  {
    id: 'ai',
    label: 'Spring AI / LLMs',
    sublabel: 'OpenAI · Gemini · MCP',
    tag: 'AI',
    x: 382,
    y: 266,
    metric: 'AI & MCP workflows',
    detail: 'Query enrichment, patient intake summaries, CV classification, & MCP-enabled AI tooling.',
    icon: 'ai',
  },
  {
    id: 'db',
    label: 'MySQL / PostgreSQL',
    sublabel: 'Indexed & tuned JPA',
    tag: 'DATA',
    x: 230,
    y: 362,
    metric: '35% faster queries',
    detail: 'Connection pool tuning, indexing, and Hibernate N+1 query elimination.',
    icon: 'db',
  },
]

const EDGES: [string, string][] = [
  ['gateway', 'auth'],
  ['gateway', 'service'],
  ['auth', 'service'],
  ['service', 'redis'],
  ['service', 'kafka'],
  ['service', 'ai'],
  ['redis', 'db'],
  ['kafka', 'db'],
  ['ai', 'db'],
]

const TRACE_SEQUENCE = ['gateway', 'auth', 'service', 'redis', 'kafka', 'ai', 'db']

function NodeIcon({ type, active }: { type: ArchNode['icon']; active: boolean }) {
  const cls = `w-3.5 h-3.5 shrink-0 ${active ? 'text-accent' : 'text-zinc-500 dark:text-zinc-400'}`
  switch (type) {
    case 'gateway':
      return <Server className={cls} />
    case 'auth':
      return <ShieldCheck className={cls} />
    case 'service':
      return <Cpu className={cls} />
    case 'redis':
      return <Zap className={cls} />
    case 'kafka':
      return <Activity className={cls} />
    case 'ai':
      return <Bot className={cls} />
    case 'db':
      return <Database className={cls} />
  }
}

export function HeroArchitecture() {
  const [selectedId, setSelectedId] = useState<string>('service')
  const [tracing, setTracing] = useState(false)
  const [traceStep, setTraceStep] = useState<number>(-1)

  const activeNode = ARCH_NODES.find((n) => n.id === selectedId) ?? ARCH_NODES[2]

  useEffect(() => {
    if (!tracing) return

    const timer = window.setInterval(() => {
      setTraceStep((prev) => {
        const next = prev + 1
        if (next >= TRACE_SEQUENCE.length) {
          setTracing(false)
          return -1
        }
        setSelectedId(TRACE_SEQUENCE[next])
        return next
      })
    }, 520)

    return () => window.clearInterval(timer)
  }, [tracing])

  const startTrace = () => {
    if (tracing) return
    setTraceStep(0)
    setSelectedId(TRACE_SEQUENCE[0])
    setTracing(true)
  }

  const handleSelectNode = (id: string) => {
    setTracing(false)
    setTraceStep(-1)
    setSelectedId(id)
  }

  const nodeMap = new Map(ARCH_NODES.map((n) => [n.id, n]))

  return (
    <div className="relative w-full max-w-[500px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-900/80 backdrop-blur-sm overflow-hidden shadow-sm">
      {/* Subtle architectural blueprint dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          color: '#a1a1aa',
        }}
      />

      {/* Top console bar */}
      <div className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/70">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" />
          <span className="font-mono text-[11px] font-medium text-zinc-700 dark:text-zinc-300 truncate">
            architecture.topology
          </span>
        </div>

        <button
          id="simulate-trace-btn"
          type="button"
          onClick={startTrace}
          disabled={tracing}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:border-accent hover:text-accent dark:hover:border-accent dark:hover:text-accent disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          <Play className="w-3 h-3 fill-current" />
          {tracing ? 'Tracing...' : 'Run trace'}
        </button>
      </div>

      {/* Desktop / tablet (sm+): Interactive SVG edges + spaced positioned nodes */}
      <div className="hidden sm:block relative z-10 w-full aspect-[460/412]">
        <svg
          viewBox="0 0 460 412"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {EDGES.map(([fromId, toId]) => {
            const from = nodeMap.get(fromId)
            const to = nodeMap.get(toId)
            if (!from || !to) return null

            const isHighlighted =
              selectedId === fromId ||
              selectedId === toId ||
              (tracing &&
                TRACE_SEQUENCE[traceStep] === toId &&
                TRACE_SEQUENCE[Math.max(0, traceStep - 1)] === fromId)

            return (
              <g key={`${fromId}-${toId}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  strokeWidth={isHighlighted ? 2 : 1.25}
                  strokeDasharray={isHighlighted ? undefined : '4 4'}
                  className={`transition-all duration-300 ${
                    isHighlighted
                      ? 'stroke-accent'
                      : 'stroke-zinc-300 dark:stroke-zinc-700'
                  }`}
                />
                {isHighlighted && (
                  <circle r="3" className="fill-accent">
                    <animateMotion
                      dur="1.4s"
                      repeatCount="indefinite"
                      path={`M ${from.x} ${from.y} L ${to.x} ${to.y}`}
                    />
                  </circle>
                )}
              </g>
            )
          })}
        </svg>

        {ARCH_NODES.map((node) => {
          const isSelected = selectedId === node.id
          const leftPct = (node.x / 460) * 100
          const topPct = (node.y / 412) * 100

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleSelectNode(node.id)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-left rounded-xl px-2.5 py-2 border transition-all duration-200 cursor-pointer w-[134px] ${
                isSelected
                  ? 'bg-zinc-900 dark:bg-zinc-950 border-accent text-white shadow-lg shadow-accent/15 scale-[1.02] z-20'
                  : 'bg-white/95 dark:bg-zinc-900/95 border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100 hover:border-accent/70 z-10'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-0.5">
                <NodeIcon type={node.icon} active={isSelected} />
                <span
                  className={`font-mono text-[9px] tracking-wider uppercase ${
                    isSelected ? 'text-accent-light' : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {node.tag}
                </span>
              </div>
              <p className="font-display font-bold text-[11px] leading-tight whitespace-nowrap truncate">
                {node.label}
              </p>
              <p
                className={`text-[10px] leading-tight whitespace-nowrap truncate mt-0.5 ${
                  isSelected ? 'text-zinc-300' : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {node.sublabel}
              </p>
            </button>
          )
        })}
      </div>

      {/* Mobile (< sm): Zero-overlap structured topology layout */}
      <div className="sm:hidden relative z-10 p-3.5 space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          {ARCH_NODES.slice(0, 2).map((node) => {
            const isSelected = selectedId === node.id
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectNode(node.id)}
                className={`text-left rounded-xl px-3 py-2.5 border transition-colors cursor-pointer min-w-0 ${
                  isSelected
                    ? 'bg-zinc-900 dark:bg-zinc-950 border-accent text-white shadow-sm'
                    : 'bg-white/95 dark:bg-zinc-900/95 border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <NodeIcon type={node.icon} active={isSelected} />
                  <span
                    className={`font-mono text-[9px] tracking-wider uppercase ${
                      isSelected ? 'text-accent-light' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {node.tag}
                  </span>
                </div>
                <p className="font-display font-bold text-xs leading-snug">{node.label}</p>
                <p
                  className={`text-[10px] leading-snug mt-0.5 ${
                    isSelected ? 'text-zinc-300' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {node.sublabel}
                </p>
              </button>
            )
          })}
        </div>

        {/* Connector line */}
        <div aria-hidden="true" className="flex justify-center">
          <span className="w-px h-2.5 bg-zinc-300 dark:bg-zinc-700" />
        </div>

        {/* Spring Boot Core */}
        {[ARCH_NODES[2]].map((node) => {
          const isSelected = selectedId === node.id
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleSelectNode(node.id)}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-zinc-900 dark:bg-zinc-950 border-accent text-white shadow-sm'
                  : 'bg-white/95 dark:bg-zinc-900/95 border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <NodeIcon type={node.icon} active={isSelected} />
                  <p className="font-display font-bold text-xs leading-snug">{node.label}</p>
                  <span
                    className={`text-[10px] leading-snug ${
                      isSelected ? 'text-zinc-300' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    · {node.sublabel}
                  </span>
                </div>
                <span
                  className={`font-mono text-[9px] tracking-wider uppercase shrink-0 ${
                    isSelected ? 'text-accent-light' : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {node.tag}
                </span>
              </div>
            </button>
          )
        })}

        <div aria-hidden="true" className="flex justify-center">
          <span className="w-px h-2.5 bg-zinc-300 dark:bg-zinc-700" />
        </div>

        {/* Redis, Kafka, AI stacked cleanly with full-width readability */}
        <div className="grid grid-cols-1 gap-2">
          {ARCH_NODES.slice(3, 6).map((node) => {
            const isSelected = selectedId === node.id
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectNode(node.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 dark:bg-zinc-950 border-accent text-white shadow-sm'
                    : 'bg-white/95 dark:bg-zinc-900/95 border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <NodeIcon type={node.icon} active={isSelected} />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-xs leading-snug">{node.label}</p>
                      <p
                        className={`text-[10px] leading-snug ${
                          isSelected ? 'text-zinc-300' : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {node.sublabel}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[9px] tracking-wider uppercase shrink-0 ${
                      isSelected ? 'text-accent-light' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {node.tag}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <div aria-hidden="true" className="flex justify-center">
          <span className="w-px h-2.5 bg-zinc-300 dark:bg-zinc-700" />
        </div>

        {/* MySQL / PostgreSQL */}
        {[ARCH_NODES[6]].map((node) => {
          const isSelected = selectedId === node.id
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleSelectNode(node.id)}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-zinc-900 dark:bg-zinc-950 border-accent text-white shadow-sm'
                  : 'bg-white/95 dark:bg-zinc-900/95 border-zinc-200 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <NodeIcon type={node.icon} active={isSelected} />
                  <p className="font-display font-bold text-xs leading-snug">{node.label}</p>
                  <span
                    className={`text-[10px] leading-snug ${
                      isSelected ? 'text-zinc-300' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    · {node.sublabel}
                  </span>
                </div>
                <span
                  className={`font-mono text-[9px] tracking-wider uppercase shrink-0 ${
                    isSelected ? 'text-accent-light' : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {node.tag}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Bottom verified inspector panel */}
      <div className="relative z-10 px-4 py-3.5 border-t border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/90">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-mono text-[11px] font-medium text-accent truncate">
            {activeNode.tag} · {activeNode.label}
          </p>
          <span className="font-mono text-[11px] font-semibold text-zinc-900 dark:text-white shrink-0">
            {activeNode.metric}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {activeNode.detail}
        </p>
      </div>
    </div>
  )
}
