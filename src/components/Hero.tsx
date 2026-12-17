import MotionControl from './MotionControl'
import IslandScene from './IslandScene'
import { ArrowDown, Download, MapPin } from 'lucide-react'
import { SiGithub, SiInstagram, SiTiktok } from 'react-icons/si'
import { SITE, type PublicProfile } from '../data/site'
import './sky.css'

const socialIcons = { github: SiGithub, tiktok: SiTiktok, instagram: SiInstagram }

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
      <IslandScene />
    </div>
    <MotionControl />
    <a className="explore" href="#projects" aria-label="Scroll to projects"><span /><span /></a>
  </section>
}
