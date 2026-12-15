'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react'
import { getImageUrl } from '../lib/assets'
import { slugifyTitle } from '../utils/slug'
import type { Project } from '../types/api'
import './projects.css'

const illustrations: Record<number, string> = {
  [-1]: 'museum', [-2]: 'lumina', [-3]: 'ditdev', [-4]: 'changli', [-5]: 'assistant',
}

type Summary = Pick<Project, 'id' | 'title' | 'thumbnail' | 'description' | 'tags'>

export function Cover({ project, priority = false }: { project: Summary, priority?: boolean }) {
  const [failed, setFailed] = useState(false)
  const source = !failed && getImageUrl(project.thumbnail)
  const art = '/covers/' + (illustrations[project.id] || 'ditdev') + '.svg'
  return <div className="cover">
    <img src={source || art} loading={priority ? 'eager' : 'lazy'} width="640" height="400" alt=""
      onError={source ? () => setFailed(true) : undefined} />
  </div>
}

export default function Projects({ projects }: { projects: Summary[] }) {
  const [list, setList] = useState(false)
  return <section id="projects" className="wrap projects" data-section="projects" aria-labelledby="projects-heading">
    <div className="project-head" data-reveal="">
      <h2 id="projects-heading">Selected projects</h2>
      <div role="group" aria-label="Project layout" className="layouts">
        <button type="button" onClick={() => setList(false)} aria-pressed={!list} aria-label="Grid view"><LayoutGrid size={20} /></button>
        <button type="button" onClick={() => setList(true)} aria-pressed={list} aria-label="List view"><List size={22} /></button>
      </div>
    </div>
    <ul className={'project-collection ' + (list ? 'project-list' : 'project-grid')}>
      {projects.map((project, i) => (
        <li data-reveal="" key={project.id}>
          <Link href={'/projects/' + slugifyTitle(project.title)} className="project-link" style={{ animationDelay: Math.min(i, 5) * 40 + 'ms' }}>
            <Cover project={project} />
            <div className="project-info">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <span className="project-tags">{project.tags?.slice(0,3).join('  /  ')}</span>
            </div>
            <span aria-hidden="true" className="launch"><ArrowUpRight /></span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
}
