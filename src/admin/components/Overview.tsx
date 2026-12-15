import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Asterisk, Award, Check, ChevronRight, FolderOpen, Plus } from 'lucide-react'
import type { Certificate, Project, Stat, TimelineEntry } from '../../types/api'
import type { SectionKey } from '../pages/Dashboard'
import { getContentActivity } from '../contentActivity'
import { getImageUrl } from '../services/api'
import ProjectModal from './ProjectModal'

interface OverviewProps {
  projects: Project[]
  certificates: Certificate[]
  stats: Stat[]
  timeline: TimelineEntry[]
  timelineError: string | null
  onNavigate: (key: SectionKey) => void
  onUpdate: () => void
}

export default function Overview({ projects, certificates, stats, timeline, timelineError, onNavigate, onUpdate }: OverviewProps) {
  const [period, setPeriod] = useState(12)
  const [activityType, setActivityType] = useState<'all' | 'projects' | 'certificates'>('all')
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const activity = getContentActivity(projects, certificates, period)
  const chartValue = (entry: typeof activity[number]) => activityType === 'all'
    ? entry.projects + entry.certificates
    : entry[activityType]
  const activityTotal = activity.reduce((total, entry) => total + chartValue(entry), 0)
  const chartMax = Math.max(1, ...activity.flatMap(entry => [entry.projects, entry.certificates]))
  const thisMonth = activity[activity.length - 1]
  const total = projects.length + certificates.length + stats.length + timeline.length
  const sections = [
    { key: 'projects' as const, label: 'Projects', count: projects.length },
    { key: 'certificates' as const, label: 'Certificates', count: certificates.length },
    { key: 'journey' as const, label: 'Education', count: timeline.filter(entry => entry.category === 'education').length },
    { key: 'work' as const, label: 'Work experience', count: timeline.filter(entry => entry.category === 'work').length },
    { key: 'stats' as const, label: 'About stats', count: stats.length },
  ]
  const completed = sections.filter(section => section.count > 0).length
  const recent = [...projects].sort((a, b) => b.id - a.id).slice(0, 3)
  const addProject = () => { setEditingProject(null); setShowProjectModal(true) }

  return (
    <>
      <div className="admin-overview-head">
        <div className="admin-overview-title">
          <h1><span>Portfolio</span>Dashboard</h1>
          <div className="admin-title-mark" aria-hidden="true">
            <Asterisk size={35} strokeWidth={2} />
            <span><ArrowDownRight size={12} /></span>
          </div>
        </div>
        <div className="admin-overview-controls">
          <span className="admin-overview-note">A little progress, every day.</span>
          <button className="admin-btn admin-btn--dark" onClick={addProject}>
            New project <span className="admin-button-arrow"><Plus size={15} /></span>
          </button>
        </div>
      </div>

      <div className="admin-overview-grid">
        <section className="admin-dashboard-card admin-summary-card" aria-labelledby="summary-title">
          <div className="admin-card-heading">
            <h2 className="admin-card-label" id="summary-title">Your portfolio</h2>
            <span className="admin-live-label"><span />Live</span>
          </div>
          <div className="admin-summary-total admin-num">{total.toLocaleString('en-GB')}<span>records</span></div>
          <p className="admin-summary-description">Your work, achievements,<br />and everything in between.</p>
          <div className="admin-summary-metrics">
            <button onClick={() => onNavigate('projects')}>
              <span className="admin-num">{projects.length}</span>
              <span>Projects <ArrowUpRight size={13} /></span>
            </button>
            <button onClick={() => onNavigate('certificates')}>
              <span className="admin-num">{certificates.length}</span>
              <span>Certificates <ArrowUpRight size={13} /></span>
            </button>
          </div>
          <button className="admin-summary-footer" onClick={() => onNavigate('stats')}>
            <TrendingMark />
            <span>{stats.length} stats in your About section</span>
            <ChevronRight size={13} />
          </button>
        </section>

        <section className="admin-dashboard-card admin-activity-card" aria-labelledby="activity-title">
          <div className="admin-card-heading">
            <h2 className="admin-card-label" id="activity-title">Content activity</h2>
            <select className="admin-period-select" aria-label="Activity period" value={period} onChange={event => setPeriod(Number(event.target.value))}>
              <option value={12}>12 months</option>
              <option value={6}>6 months</option>
            </select>
          </div>
          <div className="admin-activity-metrics">
            <div><span>This month</span><strong className="admin-num">{chartValue(thisMonth)}<small>added</small></strong></div>
            <div><span>Selected period</span><strong className="admin-num">{activityTotal}<small>records</small></strong></div>
            <span className="admin-activity-symbol" aria-hidden="true"><Asterisk size={24} strokeWidth={1.3} /></span>
          </div>
          <figure className="admin-activity-chart" aria-label={`Content created over the last ${period} months`}>
            <div className="admin-chart-scale" aria-hidden="true"><span>{chartMax}</span><span>{Math.floor(chartMax / 2)}</span><span>0</span></div>
            <div className="admin-chart-plot" aria-hidden="true">
              {activity.map((entry, index) => (
                <div className="admin-chart-column" key={entry.fullLabel} title={`${entry.fullLabel}: ${entry.projects} projects, ${entry.certificates} certificates`}>
                  <div className="admin-chart-bars">
                    {activityType !== 'certificates' && <span className={`admin-chart-bar${entry.projects === 0 ? ' is-zero' : ''}`} style={{ height: `${entry.projects / chartMax * 100}%` }} />}
                    {activityType !== 'projects' && <span className={`admin-chart-bar admin-chart-bar--lime${entry.certificates === 0 ? ' is-zero' : ''}`} style={{ height: `${entry.certificates / chartMax * 100}%` }} />}
                  </div>
                  <span className="admin-chart-month">{period === 6 || index % 2 === 0 || index === activity.length - 1 ? entry.label : ''}</span>
                </div>
              ))}
              {activityTotal === 0 && <p className="admin-chart-empty">No activity in this period</p>}
            </div>
            <div className="admin-sr-only">
              <table>
                <caption>Projects and certificates created each month</caption>
                <thead><tr><th scope="col">Month</th><th scope="col">Projects</th><th scope="col">Certificates</th></tr></thead>
                <tbody>{activity.map(entry => <tr key={entry.fullLabel}><th scope="row">{entry.fullLabel}</th><td>{entry.projects}</td><td>{entry.certificates}</td></tr>)}</tbody>
              </table>
            </div>
          </figure>
          <div className="admin-chart-footer">
            <div className="admin-segmented" role="group" aria-label="Content activity filter">
              {([{ key: 'all', label: 'All content' }, { key: 'projects', label: 'Projects' }, { key: 'certificates', label: 'Certificates' }] as const).map(item => (
                <button key={item.key} className={activityType === item.key ? 'is-active' : ''} aria-pressed={activityType === item.key} onClick={() => setActivityType(item.key)}>{item.label}</button>
              ))}
            </div>
            <div className="admin-chart-legend"><span>Projects</span><span>Certificates</span></div>
          </div>
        </section>

        <section className="admin-dashboard-card admin-progress-card" aria-labelledby="progress-title">
          <div className="admin-card-heading">
            <h2 className="admin-card-label" id="progress-title">Portfolio setup</h2>
            <span className="admin-small-note">{completed}/{sections.length}</span>
          </div>
          <div className="admin-progress-overview">
            <div className="admin-progress-ring" role="img" aria-label={`${completed} of ${sections.length} sections have content`} style={{ background: `conic-gradient(var(--a-accent) ${completed / sections.length * 360}deg, var(--a-border) 0deg)` }}><span><Asterisk size={29} strokeWidth={1.6} /></span></div>
            <div><strong className="admin-num">{Math.round(completed / sections.length * 100)}<small>%</small></strong><span>of your story is set up</span></div>
          </div>
          <div className="admin-setup-list">
            {sections.map(section => (
              <button key={section.key} onClick={() => onNavigate(section.key)}>
                <span className={`admin-setup-check${section.count > 0 ? ' is-complete' : ''}`}>{section.count > 0 ? <Check size={11} strokeWidth={2.5} /> : <Plus size={11} />}</span>
                <span>{section.label}</span>
                <span className="admin-setup-count admin-num">{section.count}</span>
                <ArrowUpRight size={12} />
              </button>
            ))}
          </div>
          {timelineError && <button className="admin-setup-error" onClick={() => onNavigate('journey')}>Timeline unavailable. View details.</button>}
        </section>

        <section className="admin-dashboard-card admin-feature-card" aria-labelledby="feature-title">
          <div className="admin-feature-art" aria-hidden="true"><span /><span /><span /><Asterisk size={69} strokeWidth={1.4} /></div>
          <h2 id="feature-title">Make room<br />for your next<br />great idea.</h2>
          <p>A new project. A new chapter.<br />Keep your portfolio growing.</p>
          <button className="admin-btn admin-btn--dark admin-btn--sm" onClick={addProject}>Add a project <ArrowUpRight size={13} /></button>
        </section>

        <section className="admin-dashboard-card admin-recent-card" aria-labelledby="recent-title">
          <div className="admin-card-heading">
            <h2 className="admin-card-label" id="recent-title">Recent projects</h2>
            <button className="admin-text-link" onClick={() => onNavigate('projects')}>View all <ArrowUpRight size={13} /></button>
          </div>
          {recent.length === 0 ? (
            <div className="admin-recent-empty">
              <div><FolderOpen size={28} strokeWidth={1.3} /></div>
              <h3>Your work belongs here.</h3>
              <p>Add your first project to start your collection.</p>
              <button className="admin-text-link" onClick={addProject}>Create a project <Plus size={13} /></button>
            </div>
          ) : (
            <div className="admin-recent-list">
              {recent.map(project => (
                <button className="admin-recent-project" key={project.id} onClick={() => { setEditingProject(project); setShowProjectModal(true) }}>
                  <span className="admin-recent-thumb">{project.thumbnail ? <img src={getImageUrl(project.thumbnail) || undefined} alt="" /> : <FolderOpen size={20} strokeWidth={1.4} />}</span>
                  <span className="admin-recent-copy"><strong>{project.title}</strong><span>{project.description || 'Add a description to tell its story.'}</span></span>
                  {project.tags?.[0] && <span className="admin-recent-tag">{project.tags[0]}</span>}
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </div>
          )}
          <div className="admin-recent-footer"><FolderOpen size={12} />{projects.length} projects in your collection</div>
        </section>

        <section className="admin-insights-card" aria-labelledby="insights-title">
          <div className="admin-card-heading">
            <h2 className="admin-card-label" id="insights-title">At a glance</h2>
            <button className="admin-text-link" aria-label="Manage stats" onClick={() => onNavigate('stats')}><ArrowUpRight size={15} /></button>
          </div>
          {stats.length > 0 ? (
            <div className="admin-insight-metrics">
              {stats.slice(0, 2).map(stat => (
                <button key={stat.key} className="admin-insight-metric" onClick={() => onNavigate('stats')}>
                  <span>{stat.label}</span>
                  <strong className="admin-num">{stat.value === null ? '—' : stat.value.toLocaleString('en-GB')}<small>+</small></strong>
                  <span className="admin-insight-caption">{stat.start_date ? 'Updates automatically' : 'On your portfolio'}</span>
                </button>
              ))}
            </div>
          ) : (
            <button className="admin-insight-empty" onClick={() => onNavigate('stats')}><Award size={25} strokeWidth={1.4} /><span>A few numbers.<br />A bigger picture.</span><span className="admin-text-link">Add your stats <Plus size={13} /></span></button>
          )}
          <button className="admin-knowledge-link" onClick={() => onNavigate('rag')}><span>Chatbot knowledge</span><ArrowUpRight size={14} /></button>
        </section>
      </div>

      <footer className="admin-overview-footer"><span>Made for your next chapter.</span><a href="/" target="_blank" rel="noopener noreferrer">Visit your portfolio <ArrowUpRight size={12} /></a></footer>

      {showProjectModal && <ProjectModal project={editingProject} onClose={() => setShowProjectModal(false)} onSuccess={() => { setShowProjectModal(false); onUpdate() }} />}
    </>
  )
}

function TrendingMark() {
  return <svg width="17" height="13" viewBox="0 0 17 13" fill="none" aria-hidden="true"><path d="M1 10L6 5L10 8L16 1M11 1H16V6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
