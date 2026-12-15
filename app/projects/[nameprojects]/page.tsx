import type { Metadata } from 'next'
import { cache } from 'react'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, ArrowRight } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Navigation from '../../../src/components/Navigation'
import { Cover } from '../../../src/components/Projects'
import { Gallery, ModelPreview } from '../../../src/components/Media'
import { getProjects, getProjectById, archiveProjects } from '../../../src/lib/portfolio'
import { getImageUrl } from '../../../src/lib/assets'
import { slugifyTitle } from '../../../src/utils/slug'
import { SITE } from '../../../src/data/site'
import './detail.css'

type Props = { params: Promise<{ nameprojects: string }> }
export const revalidate = 60

export async function generateStaticParams() {
  return (await getProjects()).map(p => ({ nameprojects: slugifyTitle(p.title) }))
}

const resolveProject = cache(async (segment: string) => {
  const projects = await getProjects()
  const numeric = /^\d+$/.test(segment)
  let project = projects.find(p => slugifyTitle(p.title) === segment)
  if (!project && numeric) {
    project = projects.find(p => p.id === Number(segment)) ?? await getProjectById(Number(segment)) ?? undefined
    if (project) permanentRedirect('/projects/' + slugifyTitle(project.title))
  }
  project ??= archiveProjects.find(p => slugifyTitle(p.title) === segment)
  if (!project) notFound()
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return { project, next: next?.id !== project.id ? next : undefined }
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await resolveProject((await params).nameprojects)
  const url = '/projects/' + slugifyTitle(project.title)
  const images = [getImageUrl(project.thumbnail) || '/og-image.png']
  const meta = { title: project.title, description: project.description }
  return { ...meta, alternates: { canonical: url }, openGraph: { ...meta, type: 'article', url, images },
    twitter: { ...meta, card: 'summary_large_image', images } }
}

export default async function ProjectPage({ params }: Props) {
  const { project, next } = await resolveProject((await params).nameprojects)
  const { id, title, tags, thumbnail, description, content, links } = project
  const screenshots = project.screenshots?.map(getImageUrl).filter((s): s is string => !!s)
  const model = getImageUrl(project.model_3d)
  const schema = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, description,
    url: SITE.url + '/projects/' + slugifyTitle(title), author: { '@type': 'Person', name: SITE.name },
  }
  return <div className="folio detail">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\u003c') }} />
    <Navigation detail />
    <main className="wrap page-enter" id="main" key={id}>
      <Link href="/#projects" className="back"><ArrowLeft size={18} /> All projects</Link>
      <div className="detail-top">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
          <ul className="tools">{tags?.map(tag => <li key={tag}>{tag}</li>)}</ul>
          <div className="outbound">
            {links?.map(({ type, url }, i) => <a className={i ? 'btn btn-light' : 'btn'} key={url} href={url} target="_blank" rel="noopener noreferrer">
              {type.toLowerCase() === 'github' ? 'View on GitHub' : type || 'Visit project'} <ArrowUpRight size={18} />
            </a>)}
          </div>
        </div>
        <Cover priority project={{ id, title, tags, thumbnail, description }} />
      </div>
      {content?.trim() && <article className="brief" data-reveal=""><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></article>}
      {!!screenshots?.length && <Gallery images={screenshots} title={title} />}
      {model && <ModelPreview url={model} />}
      <div className="detail-end">
        <Link href="/#projects" className="back"><ArrowLeft size={18} /> All projects</Link>
        {next && <Link href={'/projects/' + slugifyTitle(next.title)} className="next-work">
          <small>Next project</small><span>{next.title} <ArrowRight size={24} /></span>
        </Link>}
      </div>
    </main>
  </div>
}
