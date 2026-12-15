import { ArrowUpRight } from 'lucide-react'
import { AskAdit } from './Contact'
import { SOCIALS } from '../data/site'
import type { Stat } from '../types/api'
import './about.css'

export default function About({ stats, xp }: { stats: Stat[], xp: number | null }) {
  const values = stats.filter(stat => stat.value != null)
  return <section id="about" className="about" data-section="about" aria-labelledby="about-heading">
    <div className="wrap about-grid">
      <div className="about-art" data-reveal="">
        <img src="/studio.svg" alt="A pixel art game development desk overlooking blue mountains" loading="lazy" width="600" height="480" />
      </div>
      <div className="about-copy" data-reveal="">
        <h2 id="about-heading">Call me Adit.</h2>
        <p className="lede">I’m a game and web developer with Kyuzen Studio in Sumatera Barat, Indonesia.</p>
        <p>I like figuring out how people find their way around a new space. Sometimes that means making a menu follow your gaze in VR. Other times it’s making a website feel easy to explore with one thumb.</p>
        <p>When I step away from the editor, I explore music on <a href={SOCIALS[1].href}>TikTok</a>, write lyrics on <a href={SOCIALS[2].href}>Instagram</a> and play games to see how their mechanics work.</p>
        {(values.length > 0 || xp != null) && <dl className="facts">
          {values.map(stat => <div key={stat.id}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}
          {xp != null && <div><dt>Portfolio XP</dt><dd>{xp.toLocaleString('en-US')}</dd></div>}
        </dl>}
        <div className="about-actions">
          <a className="text-link" href="#contact">Work with me <ArrowUpRight size={18} /></a>
          <AskAdit className="ask-about" />
        </div>
      </div>
    </div>
  </section>
}
