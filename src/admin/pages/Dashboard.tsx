import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FolderOpen, Award, TrendingUp, Database, User,
  RefreshCw, LogOut, Menu, Asterisk, ArrowUpRight, CalendarDays, Sun, Moon, BookOpen, BriefcaseBusiness, X,
} from 'lucide-react'
import api from '../services/api'
import type { Admin, Certificate, Project, Stat, TimelineEntry } from '../../types/api'
import type { LucideIcon } from 'lucide-react'
import type { Theme } from '../theme'
import ProjectsManager from '../components/ProjectsManager'
import ProfileManager from '../components/ProfileManager'
import CertificatesManager from '../components/CertificatesManager'
import StatsManager from '../components/StatsManager'
import RagManager from '../components/RagManager'
import TimelineManager from '../components/TimelineManager'
import Overview from '../components/Overview'

export type SectionKey = 'overview' | 'profile' | 'projects' | 'certificates' | 'journey' | 'work' | 'stats' | 'rag'

interface NavItem {
  key: SectionKey
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'projects', label: 'Projects', icon: FolderOpen },
  { key: 'certificates', label: 'Certificates', icon: Award },
  { key: 'journey', label: 'Education', icon: BookOpen },
  { key: 'work', label: 'Work Experience', icon: BriefcaseBusiness },
  { key: 'stats', label: 'Stats', icon: TrendingUp },
  { key: 'rag', label: 'RAG Index', icon: Database },
]

const PAGE_META: Record<SectionKey, { title: string; sub: string }> = {
  overview: { title: 'Overview', sub: 'A snapshot of your portfolio content' },
  profile: { title: 'Profile', sub: 'Public contact details and availability' },
  projects: { title: 'Projects', sub: 'Create, edit and remove portfolio projects' },
  certificates: { title: 'Certificates', sub: 'Manage your achievements and credentials' },
  journey: { title: 'Education', sub: 'Schools and academic programs' },
  work: { title: 'Work Experience', sub: 'Jobs and internships' },
  stats: { title: 'Stats', sub: 'Numbers shown in the About section' },
  rag: { title: 'RAG Index', sub: 'Knowledge the chatbot answers from' },
}

interface DashboardProps {
  admin: Admin
  onLogout: () => void
  theme: Theme
  onToggleTheme: () => void
}

export default function Dashboard({ admin, onLogout, theme, onToggleTheme }: DashboardProps) {
  const [active, setActive] = useState<SectionKey>('overview')
  const [projects, setProjects] = useState<Project[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [stats, setStats] = useState<Stat[]>([])
  const [timeline, setTimeline] = useState<TimelineEntry[]>([])
  const [timelineError, setTimelineError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Sidebar UI state (collapsed on desktop, drawer on mobile)
  const [collapsed, setCollapsed] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const sidebarRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!drawerOpen) return
    const previousOverflow = document.body.style.overflow
    const menuButton = menuRef.current
    document.body.style.overflow = 'hidden'
    sidebarRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
      if (event.key !== 'Tab') return
      const buttons = sidebarRef.current?.querySelectorAll<HTMLButtonElement>('button')
      if (!buttons?.length) return
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      menuButton?.focus()
    }
  }, [drawerOpen])

  const loadTimeline = useCallback(async () => {
    try {
      const response = await api.getTimeline()
      if (!response.success || !Array.isArray(response.data)) throw new Error('Invalid timeline response')
      setTimeline(response.data)
      setTimelineError(null)
    } catch (err) {
      setTimelineError(err instanceof Error ? err.message : 'Unable to load timeline entries. Please try again.')
    }
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [p, c, s] = await Promise.all([api.getProjects(), api.getCertificates(), api.getStats(), loadTimeline()])
      setProjects(p.data || [])
      setCertificates(c.data || [])
      setStats(s.data || [])
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }, [loadTimeline])

  useEffect(() => { loadData() }, [loadData])

  const handleRefresh = async () => {
    if (active === 'profile') return loadData()
    setRefreshing(true)
    try {
      const [p, c, s] = await Promise.all([
        api.getProjects(), api.getCertificates(), api.getStats(),
        loadTimeline(),
        new Promise(r => setTimeout(r, 400)),
      ])
      setProjects(p.data || [])
      setCertificates(c.data || [])
      setStats(s.data || [])
    } catch (err) {
      alert('Failed to refresh: ' + (err instanceof Error ? err.message : err))
    } finally {
      setRefreshing(false)
    }
  }

  const selectSection = (key: SectionKey) => {
    setActive(key)
    setDrawerOpen(false)
  }

  const date = new Date()

  const counts: Record<SectionKey, number | null> = {
    overview: null,
    profile: null,
    projects: projects.length,
    certificates: certificates.length,
    journey: timeline.filter(entry => entry.category === 'education').length,
    work: timeline.filter(entry => entry.category === 'work').length,
    stats: stats.length,
    rag: null,
  }

  return (
    <div className="admin-shell">
      {/* Mobile drawer scrim */}
      {drawerOpen && (
        <button className="admin-drawer-scrim" aria-label="Close menu" onClick={() => setDrawerOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        id="admin-navigation"
        aria-label="Main navigation"
        className={`admin-sidebar${collapsed ? ' is-collapsed' : ''}${drawerOpen ? ' is-open' : ''}`}
      >
        {/* Brand */}
        <div className="admin-brand">
          <div className="admin-brand-mark"><Asterisk size={33} strokeWidth={2.5} /><span>dit.</span></div>
          <div className="admin-brand-text">
            <div className="admin-brand-title">dit. workspace</div>
            <div className="admin-brand-sub">Portfolio manager</div>
          </div>
          <button className="admin-iconbtn admin-drawer-close" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
            <X size={17} />
          </button>
        </div>

        {/* Nav */}
        <nav className="admin-nav" aria-label="Portfolio sections">
          <div className="admin-nav-label">Workspace</div>
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const isActive = active === key
            const count = counts[key]
            return (
              <button
                key={key}
                onClick={() => selectSection(key)}
                className={`admin-nav-item${isActive ? ' is-active' : ''}`}
                title={label}
                aria-label={count === null ? label : `${label}, ${count} entries`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="admin-nav-icon" size={18} />
                <span className="admin-nav-text">{label}</span>
                {count !== null && <span className="admin-nav-badge admin-num">{count}</span>}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="admin-sidebar-footer">
          <div className="admin-user">
            <div className="admin-avatar">
              {admin.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="admin-user-info">
              <div className="admin-user-name">{admin.username}</div>
              <div className="admin-user-role">Administrator</div>
            </div>
          </div>
          <button onClick={onLogout} className="admin-logout" aria-label="Log out" title="Log out">
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className={`admin-main${collapsed ? ' is-collapsed' : ''}`}>
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="admin-toolbar">
            <button
              ref={menuRef}
              className="admin-iconbtn"
              onClick={() => {
                if (window.matchMedia('(max-width: 1023px)').matches) setDrawerOpen(v => !v)
                else setCollapsed(v => !v)
              }}
              aria-label="Toggle sidebar"
              aria-controls="admin-navigation"
              aria-expanded={drawerOpen || !collapsed}
              title="Toggle sidebar"
            >
              <Menu size={18} />
            </button>
            <button
              className="admin-iconbtn"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh data"
              aria-label="Refresh data"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-iconbtn" aria-label="Open portfolio" title="Open portfolio">
              <ArrowUpRight size={18} />
            </a>
          </div>

          <div className="admin-profile-pill">
            <div className="admin-avatar">{admin.username.slice(0, 2).toUpperCase()}</div>
            <div>
              <div className="admin-profile-name">{admin.username}</div>
              <div className="admin-profile-role">Portfolio manager</div>
            </div>
            <span className="admin-profile-status" title="Signed in" aria-label="Signed in" />
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-greeting">
              <Asterisk size={29} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <p>Hi {admin.username},</p>
                <span>Welcome to your workspace.</span>
              </div>
            </div>
            <time className="admin-date-pill" dateTime={date.toISOString().slice(0, 10)}>
              <CalendarDays size={14} />
              {date.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })}
            </time>
            <button
              className="admin-iconbtn"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">
          {active !== 'overview' && <p className="admin-workspace-path">Workspace <span>/</span> {PAGE_META[active].title}</p>}
          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner" />
              <p>Loading data…</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {active === 'overview' && (
                  <Overview
                    projects={projects}
                    certificates={certificates}
                    stats={stats}
                    timeline={timeline}
                    timelineError={timelineError}
                    onNavigate={selectSection}
                    onUpdate={loadData}
                  />
                )}
                {active === 'profile' && <ProfileManager />}
                {active === 'projects' && <ProjectsManager projects={projects} onUpdate={loadData} />}
                {active === 'certificates' && <CertificatesManager certificates={certificates} onUpdate={loadData} />}
                {active === 'journey' && <TimelineManager category="education" entries={timeline.filter(entry => entry.category === 'education')} error={timelineError} onUpdate={loadTimeline} />}
                {active === 'work' && <TimelineManager category="work" entries={timeline.filter(entry => entry.category === 'work')} error={timelineError} onUpdate={loadTimeline} />}
                {active === 'stats' && <StatsManager stats={stats} onUpdate={loadData} />}
                {active === 'rag' && <RagManager />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  )
}
