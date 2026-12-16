import { ArrowUpRight } from 'lucide-react'
import { AskAdit } from './Contact'
import type { PublicProfile } from '../data/site'
import type { Stat } from '../types/api'
import './about.css'

export default function About({ stats, profile }: { stats: Stat[], profile: PublicProfile }) {
  const values = stats.filter(stat => stat.value != null)
  return <section id="about" className="about" data-section="about" aria-labelledby="about-heading">
    <div className="wrap about-grid">
      <div className="about-art" data-reveal="">
        <img src="/studio.svg" alt="A pixel art game development desk overlooking blue mountains" loading="lazy" width="600" height="480" />
      </div>
      <div className="about-copy" data-reveal="">
        <h2 id="about-heading">Call me Adit.</h2>
        <p className="lede">I’m a game and web developer with Kyuzen Studio in {profile.location}.</p>
        <p>I like figuring out how people find their way around a new space. Sometimes that means making a menu follow your gaze in VR. Other times it’s making a website feel easy to explore with one thumb.</p>
        <p>When I step away from the editor, I explore music on <a href={profile.socials[1].href}>TikTok</a>, write lyrics on <a href={profile.socials[2].href}>Instagram</a> and play games to see how their mechanics work.</p>
        {values.length > 0 && <dl className="facts">
          {values.map(stat => <div key={stat.id}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}
        </dl>}
        <div className="about-actions">
          <a className="text-link" href="#contact">{profile.available ? 'Work with me' : 'Get in touch'} <ArrowUpRight size={18} /></a>
          <AskAdit className="ask-about" />
        </div>
      </div>
    </div>
  </section>
}
