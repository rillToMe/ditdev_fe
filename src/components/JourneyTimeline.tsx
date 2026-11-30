import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import ZoneHeader from './systems/ZoneHeader'
import PixelIcon from './systems/PixelIcon'
import PixelButton from './systems/PixelButton'
import { slideIn, stagger, DUR, EASE } from '../lib/motion'
import { journeyAPI } from '../services/api'
import type { TimelineCategory, TimelineEntry } from '../types/api'

const SECTIONS = {
  education: {
    index: '06', tag: 'JOURNEY', title: 'Journey', accent: 'Map',
    subtitle: 'Waypoints cleared on the road to mastery.',
    empty: 'No education waypoints yet.', marker: 'JOURNEY CONTINUES…',
  },
  work: {
    index: '07', tag: 'WORK EXPERIENCE', title: 'Career', accent: 'Quest',
    subtitle: 'Internships and professional experience, logged along the way.',
    empty: 'No career quests yet.', marker: 'THE NEXT QUEST AWAITS…',
  },
} as const

/* Small status flag used in the dossier header. */
function StatusPill({ item }: { item: TimelineEntry }) {
  const ongoing = item.status === 'ongoing'
  const c = item.color
  return (
    <span
      className="shrink-0 inline-flex items-center gap-1.5 font-pixel text-[8px] tracking-widest px-2 py-1 border"
      style={{ borderColor: `${c}55`, color: c, background: `${c}12` }}
    >
      {ongoing ? (
        <span className="w-1.5 h-1.5 animate-pulse" style={{ background: c }} />
      ) : (
        <PixelIcon name="check" size={9} style={{ color: c }} />
      )}
      {ongoing ? 'IN PROGRESS' : 'CLEARED'}
    </span>
  )
}

function WaypointRow({
  item,
  index,
  total,
  isLast,
}: {
  item: TimelineEntry
  index: number
  total: number
  isLast: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const fromLeft = index % 2 === 0
  const code = String(total - index).padStart(2, '0')

  return (
    <motion.div
      ref={ref}
      variants={slideIn(fromLeft ? 'left' : 'right', 28)}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      className="relative flex gap-5 sm:gap-7 pb-14 last:pb-0"
    >
      {/* Trail — dashed, fades toward the next waypoint */}
      {!isLast && (
        <div
          className="absolute left-[21px] top-14 bottom-0 w-px"
          style={{ backgroundImage: `repeating-linear-gradient(to bottom, ${item.color}66 0 4px, transparent 4px 9px)` }}
        />
      )}

      {/* Waypoint crest */}
      <div className="relative shrink-0 flex flex-col items-center" style={{ width: 44 }}>
        <motion.div
          initial={{ scale: 0 }}
          animate={inView ? { scale: 1 } : {}}
          transition={{ duration: 0.4, delay: index * 0.15 + 0.1, type: 'spring', bounce: 0.35 }}
          className="relative w-11 h-11 flex items-center justify-center"
        >
          <div
            className="w-9 h-9 flex items-center justify-center bg-bg-primary border"
            style={{
              borderColor: `${item.color}66`,
              background: `radial-gradient(circle at 50% 40%, ${item.color}26, #0a0e1a 75%)`,
              clipPath: 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)',
            }}
          >
            <PixelIcon name={item.icon} size={16} style={{ color: item.color }} />
          </div>
          {item.status === 'ongoing' && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 animate-pulse" style={{ background: item.color }} />
          )}
          {item.status === 'completed' && (
            <span
              className="absolute -bottom-0.5 -right-0.5 w-4 h-4 flex items-center justify-center bg-bg-primary border"
              style={{ borderColor: `${item.color}55`, color: item.color }}
            >
              <PixelIcon name="check" size={9} />
            </span>
          )}
        </motion.div>
      </div>

      {/* Dossier card */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: DUR.base, ease: EASE.snap }}
        className="group flex-1 min-w-0 relative"
      >
        <div
          className="relative overflow-hidden border bg-bg-card/40 transition-colors duration-300"
          style={{
            borderColor: `${item.color}40`,
            clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)',
          }}
        >
          {/* Faint grid + color spine */}
          <div className="absolute inset-0 grid-faint opacity-30 pointer-events-none" />
          <div
            className="absolute left-0 top-0 bottom-0 w-[2px]"
            style={{ background: `linear-gradient(to bottom, ${item.color}, ${item.color}22)` }}
          />

        {/* Header bar */}
        <div className="relative flex items-center gap-2.5 px-5 py-2.5 border-b bg-black/20" style={{ borderColor: `${item.color}26` }}>
          <span className="w-1.5 h-1.5 shrink-0" style={{ background: item.color }} />
          <span className="font-mono text-[10px] tracking-widest" style={{ color: `${item.color}cc` }}>
            WAYPOINT {code}/{String(total).padStart(2, '0')}
          </span>
          <span className="hidden sm:inline font-mono text-[10px] text-pixel-gray/35">· {item.period}</span>
          <span className="flex-1 h-px" style={{ background: `${item.color}33` }} />
          <StatusPill item={item} />
        </div>

        {/* Body */}
        <div className="relative p-5">
          <p className="sm:hidden font-mono text-[10px] tracking-widest text-pixel-gray/40 mb-1.5">{item.period}</p>
          <h3 className="font-pixel text-xs sm:text-sm text-pixel-white mb-2.5 leading-relaxed relative">
            {item.title}
          </h3>

          <div className="space-y-1.5 mb-4 relative">
            <p className="flex items-center gap-2 font-mono text-xs text-pixel-white/80">
              <PixelIcon name="shield" size={11} style={{ color: item.color }} />
              {item.institution}
            </p>
            {item.employment_type && (
              <p className="font-mono text-[11px] text-pixel-white/70">{item.employment_type}</p>
            )}
            {item.location && (
              <p className="flex items-center gap-2 font-mono text-[11px] text-pixel-gray/50">
                <PixelIcon name="pin" size={10} className="text-pixel-gray/40" />
                {item.location}
              </p>
            )}
          </div>

          {item.description && (
            <div className="relative pl-3 mb-4 border-l" style={{ borderColor: `${item.color}44` }}>
              <p className="font-mono text-xs text-pixel-gray/70 leading-relaxed">{item.description}</p>
            </div>
          )}

          {item.tags.length > 0 && <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="flex items-center gap-1.5 font-pixel text-[8px] tracking-widest" style={{ color: `${item.color}99` }}>
              <PixelIcon name="sparkle" size={10} style={{ color: item.color }} />
              SKILLS
            </span>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(tag => (
                <span
                  key={tag}
                  className="font-mono text-[10px] px-2 py-0.5 border"
                  style={{
                    color: `${item.color}dd`,
                    borderColor: `${item.color}40`,
                    background: `${item.color}0f`,
                    clipPath: 'polygon(4px 0, 100% 0, calc(100% - 4px) 100%, 0 100%)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function JourneyTimeline({ category }: { category: TimelineCategory }) {
  const [entries, setEntries] = useState<TimelineEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const section = SECTIONS[category]

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const loadEntries = async () => {
      setLoading(true)
      setError(false)
      try {
        const response = await journeyAPI.getAll(category, controller.signal)
        if (!response.data.success || !Array.isArray(response.data.data)) {
          throw new Error('Invalid timeline response')
        }
        if (active) setEntries(response.data.data)
      } catch {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadEntries()
    return () => { active = false; controller.abort() }
  }, [category, attempt])

  return (
    <section id={category} aria-label={`${section.title} ${section.accent}`} aria-busy={loading} className="relative pt-28 pb-14 overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-pixel-blue/20 to-transparent" />
      <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-pixel-blue/20 to-transparent" />

      <div className="max-w-6xl mx-auto px-6">
        <ZoneHeader
          variant="side-tag"
          index={section.index}
          tag={section.tag}
          title={section.title}
          accent={section.accent}
          icon={category === 'work' ? 'flag' : 'map'}
          subtitle={section.subtitle}
        />

        {loading ? (
          <p role="status" className="font-mono text-sm text-pixel-gray py-12">Loading {section.title.toLowerCase()}…</p>
        ) : error ? (
          <div role="alert" className="space-y-4 py-12">
            <p className="font-mono text-sm text-pixel-gray">Unable to load {section.title.toLowerCase()}. Please try again.</p>
            <PixelButton onClick={() => setAttempt(value => value + 1)}>Try again</PixelButton>
          </div>
        ) : entries.length === 0 ? (
          <p className="font-mono text-sm text-pixel-gray py-12">{section.empty}</p>
        ) : <motion.div variants={stagger(0.14)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
          {entries.map((item, index) => (
            <WaypointRow
              key={item.id}
              item={item}
              index={index}
              total={entries.length}
              isLast={index === entries.length - 1}
            />
          ))}
        </motion.div>}

        {/* Destination marker */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: DUR.slow, ease: EASE.snap, delay: 0.2 }}
          className="mt-2 flex items-center gap-3 pl-0 sm:pl-1"
        >
          <span className="w-2 h-2 bg-pixel-cyan" />
          <span className="font-pixel text-[9px] text-pixel-cyan tracking-widest">
            {section.marker}
          </span>
        </motion.div>
      </div>
    </section>
  )
}
