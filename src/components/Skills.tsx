import {
  SiUnity, SiGodotengine, SiUnrealengine, SiBlender, SiReact, SiJavascript,
  SiHtml5, SiPostgresql, SiTypescript, SiRust, SiBun, SiGithub,
} from 'react-icons/si'
import { DiVisualstudio } from 'react-icons/di'
import { BiLogoVisualStudio } from 'react-icons/bi'
import { TbBrandCSharp } from 'react-icons/tb'
import { ArrowUpRight } from 'lucide-react'
import { SOCIALS } from '../data/site'
import type { GitHubActivityResponse } from '../types/api'
import './skills.css'

const groups = [
  { name: 'Game development', tools: [
    ['Unity', SiUnity], ['C#', TbBrandCSharp], ['Godot', SiGodotengine], ['Unreal Engine', SiUnrealengine], ['Blender', SiBlender],
  ] },
  { name: 'Web & backend', tools: [
    ['React', SiReact], ['TypeScript', SiTypescript], ['JavaScript', SiJavascript], ['HTML/CSS', SiHtml5], ['Rust', SiRust], ['PostgreSQL', SiPostgresql],
  ] },
  { name: 'Developer tools', tools: [
    ['GitHub', SiGithub], ['VS Code', BiLogoVisualStudio], ['Visual Studio', DiVisualstudio], ['Bun', SiBun],
  ] },
] as const

export default function Skills({ activity }: { activity: GitHubActivityResponse | null }) {
  const recent = [...new Set(activity?.events.map(event => event.repo?.name).filter(Boolean))].slice(0,4)
  return <section id="skills" data-section="skills" className="wrap skills" aria-labelledby="skills-heading">
    <h2 id="skills-heading" data-reveal="">Skills &amp; tools</h2>
    {groups.map(group => <div className="skill-row" key={group.name} data-reveal="">
      <h3>{group.name}</h3>
      <ul>{group.tools.map(([name, Icon]) => <li key={name}><Icon size={23} aria-hidden="true" />{name}</li>)}</ul>
    </div>)}
    <div id="github" className="skill-row activity" data-reveal="">
      <h3><a className="text-link" href={SOCIALS[0].href} target="_blank" rel="noopener noreferrer">GitHub activity <ArrowUpRight size={20} /></a></h3>
      {activity && recent.length > 0 ? <div>
        <p>Recent repositories {activity.user.public_repos != null && ' · ' + activity.user.public_repos + ' public repos'}</p>
        <ul>{recent.map(repo => <li key={repo}><a href={'https://github.com/' + repo}>{repo}</a></li>)}</ul>
      </div> : <a className="text-link" href={SOCIALS[0].href + '?tab=repositories'}>Browse my repositories <ArrowUpRight size={17} /></a>}
    </div>
  </section>
}
