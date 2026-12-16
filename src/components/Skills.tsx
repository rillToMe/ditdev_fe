import {
  SiUnity, SiUnrealengine, SiBlender, SiReact, SiPostgresql,
  SiTypescript, SiRust, SiBun, SiGithub, SiZedindustries, SiYoast,
  SiSemrush, SiGoogle, SiDotnet, SiWordpress
} from 'react-icons/si'
import { RiNextjsFill } from 'react-icons/ri'
import { BiLogoVisualStudio } from 'react-icons/bi'
import { TbBrandCSharp } from 'react-icons/tb'
import { ArrowUpRight } from 'lucide-react'
import type { GitHubActivityResponse } from '../types/api'
import './skills.css'

const groups = [
  {
    name: 'Game Development',
    tools: [
      ['Unity', SiUnity],
      ['C#', TbBrandCSharp],
      ['Unreal Engine', SiUnrealengine],
      ['Blender', SiBlender],
    ],
  },
  {
    name: 'Web & Backend',
    tools: [
      ['React', SiReact],
      ['TypeScript', SiTypescript],
      ['Next.js', RiNextjsFill],
      ['.NET', SiDotnet],
      ['Rust', SiRust],
      ['PostgreSQL', SiPostgresql],
    ],
  },
  {
    name: 'Developer Tools',
    tools: [
      ['GitHub', SiGithub],
      ['VS Code', BiLogoVisualStudio],
      ['Zed', SiZedindustries],
      ['Bun', SiBun],
    ],
  },
  {
    name: 'SEO & Digital Marketing',
    tools: [
      ['Google Suggestions', SiGoogle],
      ['Yoast', SiYoast],
      ['Semrush', SiSemrush],
      ['WordPress', SiWordpress],
    ],
  },
] as const

export default function Skills({
  activity,
  githubUrl,
}: {
  activity: GitHubActivityResponse | null
  githubUrl: string
}) {
  const recent = [
    ...new Set(
      activity?.events
        .map(event => event.repo?.name)
        .filter(Boolean)
    ),
  ].slice(0, 4)

  return (
    <section
      id="skills"
      data-section="skills"
      className="wrap skills"
      aria-labelledby="skills-heading"
    >
      <h2 id="skills-heading" data-reveal="">
        Skills &amp; tools
      </h2>

      {groups.map(group => (
        <div className="skill-row" key={group.name} data-reveal="">
          <h3>{group.name}</h3>
          <ul>
            {group.tools.map(([name, Icon]) => (
              <li key={name}>
                <Icon size={23} aria-hidden="true" />
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div id="github" className="skill-row activity" data-reveal="">
        <h3>
          <a
            className="text-link"
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub activity <ArrowUpRight size={20} />
          </a>
        </h3>

        {activity && recent.length > 0 ? (
          <div>
            <p>
              Recent repositories
              {activity.user.public_repos != null &&
                ' · ' + activity.user.public_repos + ' public repos'}
            </p>
            <ul>
              {recent.map(repo => (
                <li key={repo}>
                  <a href={'https://github.com/' + repo}>{repo}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <a
            className="text-link"
            href={githubUrl + '?tab=repositories'}
          >
            Browse my repositories <ArrowUpRight size={17} />
          </a>
        )}
      </div>
    </section>
  )
}
