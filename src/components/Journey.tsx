import { ArrowUpRight, GraduationCap, MapPin, BriefcaseBusiness } from 'lucide-react'
import { getImageUrl } from '../lib/assets'
import type { Certificate, TimelineEntry } from '../types/api'
import './journey.css'

function Credential({ certificate }: { certificate: Certificate }) {
  const { title, provider, issue_date, pdf_file, credential_url } = certificate
  const date = new Date(issue_date ?? '')
  const image = getImageUrl(certificate.thumbnail)
  const pdf = getImageUrl(pdf_file)
  return <li className="credential" data-reveal="">
    {image && <img src={image} width="132" loading="lazy" alt="" />}
    <div>
      <h4>{title}</h4>
      <p>{provider} {Number.isFinite(date.getTime()) && ' · ' + date.toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })}</p>
    </div>
    {(pdf || credential_url) && <div className="credential-actions">
      {pdf && <a className="text-link" href={pdf} target="_blank" rel="noopener noreferrer">View PDF <ArrowUpRight size={18} /></a>}
      {credential_url && <a className="text-link" href={credential_url} target="_blank" rel="noopener noreferrer">Verify <ArrowUpRight size={18} /></a>}
    </div>}
  </li>
}

function Timeline({ entries, title, id }: { entries: TimelineEntry[], title: string, id: string }) {
  return <section id={id} className="journey-group">
    <h3 data-reveal="">{title}</h3>
    <div className="timeline">
      {entries.length === 0 && <p>No timeline entries published yet.</p>}
      {entries.map(entry => {
        const work = entry.category === 'work'
        const Icon = work ? BriefcaseBusiness : GraduationCap
        return <article className="timeline-item" data-reveal="" key={entry.id}>
          <div className="timeline-dot"><Icon size={17} /></div>
          <div className="timeline-meta">
            <strong>{entry.period}</strong>
            <span>{work ? (entry.employment_type || 'Work') : 'Education'}</span>
          </div>
          <div className="timeline-card">
            <h4>{entry.title}</h4>
            <strong>{entry.institution}</strong>
            {entry.location && <p className="timeline-location"><MapPin size={14} />{entry.location}</p>}
            <p>{entry.description}</p>
            {!!entry.tags?.length && <ul>{entry.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
          </div>
        </article>
      })}
    </div>
  </section>
}

export default function Journey({ education, work, certificates }: { education: TimelineEntry[], work: TimelineEntry[], certificates: Certificate[] }) {
  return <section id="journey" className="journey wrap" data-section="journey" aria-labelledby="journey-heading">
    <h2 id="journey-heading" data-reveal="">My journey</h2>
    <Timeline id="education" title="Education" entries={education} />
    <Timeline id="work" title="Work Experience" entries={work} />
    <div className="certificates" id="certificates">
      <h3 data-reveal="">Certificates</h3>
      {certificates.length > 0 ? <ul>{certificates.map(c => <Credential key={c.id} certificate={c} />)}</ul>
        : <p>No certificates published yet.</p>}
    </div>
  </section>
}
