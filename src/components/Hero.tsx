import MotionControl from './MotionControl'
import { ArrowDown, Download, MapPin } from 'lucide-react'
import { SiGithub, SiInstagram, SiTiktok } from 'react-icons/si'
import { SITE, type PublicProfile } from '../data/site'
import './sky.css'

const socialIcons = { github: SiGithub, tiktok: SiTiktok, instagram: SiInstagram }

function Island() {
  return <div className="island" role="img" aria-label="Adit working on his laptop with a cat on a floating island">
    <div className="float" aria-hidden="true">
      <img src="/island.svg" fetchPriority="high" alt="" width="576" height="528" />
      <svg className="speech" viewBox="0 0 38 29" shapeRendering="crispEdges">
        <path fill="currentColor" d="M4 0h30v2h2v2h2v16h-2v2h-2v2H13v2h-3v2H4v-2h2v-2H4v-2H2v-2H0V4h2V2h2z" />
        <path fill="white" d="M4 2h30v2h2v16h-2v2H11v2H9v1H8v-3H4v-2H2V4h2z" />
        <path fill="currentColor" d="M10 8h3v2h-2v2H9v1h2v2h2v2h-3v-2H8v-2H6v-2h2V10h2zM25 8h3v2h2v1h2v2h-2v2h-2v2h-3v-2h2v-2h2v-1h-2v-2h-2zM20 6h3v3h-2v4h-2v4h-1v2h-3v-3h2v-4h2V8h1z" />
      </svg>
    </div>
    <i className="twinkle t1" /><i className="twinkle t2" /><i className="twinkle t3" /><i className="twinkle t4" />
  </div>
}

export default function Hero({ profile }: { profile: PublicProfile }) {
  return <section id="home" className="sky" data-section="home" aria-labelledby="name">
    <div className="scenery" aria-hidden="true">
      <i /><i /><i /><i /><i />
      <div className="ridges" /><div className="horizon" />
    </div>
    <div className="wrap sky-content">
      <div className="hero-copy">
        {profile.available !== null && <p className="status enter" data-available={profile.available}>
          {profile.available ? 'Available for work' : 'Not available for work'}
        </p>}
        <h1 id="name"><span>{SITE.firstName}</span>{' '}<span>{SITE.lastName}<b>.</b></span></h1>
        <div className="intro enter">
          <p>Game &amp; Web Developer</p>
          <p className="place"><MapPin size={18} aria-hidden="true" /> {profile.location}</p>
        </div>
        <div className="actions enter">
          <a className="btn" href="#projects">View projects <ArrowDown size={18} /></a>
          <a className="btn btn-light" href="/cv.pdf" download="Rahmat-Aditya-CV.pdf">Download CV <Download size={18} /></a>
        </div>
        <div className="social-row enter">
          {profile.socials.map(({ id, label, href }) => {
            const Icon = socialIcons[id]
            return <a href={href} key={id} aria-label={label} target="_blank" rel="noopener noreferrer"><Icon size={21} /></a>
          })}
        </div>
      </div>
      <Island />
    </div>
    <MotionControl />
    <a className="explore" href="#projects" aria-label="Scroll to projects"><span /><span /></a>
  </section>
}
