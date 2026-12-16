import type { Metadata } from 'next'
import { ArrowUp } from 'lucide-react'
import Navigation from '../src/components/Navigation'
import Hero from '../src/components/Hero'
import Projects from '../src/components/Projects'
import About from '../src/components/About'
import Journey from '../src/components/Journey'
import Skills from '../src/components/Skills'
import { getProjects, getTimeline, getCertificates, getStats, getActivity, getProfile } from '../src/lib/portfolio'
import Contact from '../src/components/Contact'
import { SITE } from '../src/data/site'

export const revalidate = 60
export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function Home() {
  const [projects, education, work, certificates, stats, activity, profile] = await Promise.all([
    getProjects(), getTimeline('education'), getTimeline('work'), getCertificates(), getStats(), getActivity(), getProfile(),
  ])
  const summaries = projects.map(({ id, title, description, thumbnail, tags }) => ({ id, title, description, thumbnail, tags }))
  const visibleStats = stats.filter(stat => stat.key !== 'total_projects' || projects[0]?.id > 0)
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: SITE.name,
    url: SITE.url, jobTitle: SITE.role, sameAs: profile.socials.map(social => social.href),
    address: profile.location,
  }
  return <div className="folio">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
    <Navigation />
    <main id="main">
      <Hero profile={profile} />
      <Projects projects={summaries} />
      <About stats={visibleStats} profile={profile} />
      <Skills activity={activity} githubUrl={profile.socials[0].href} />
      <Journey education={education} work={work} certificates={certificates} />
      <Contact profile={profile} />
    </main>
    <footer className="end">
      <div className="wrap">
        <img src="/icon.svg" alt="" width="26" height="21" />
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <a href="#home">Back to top <ArrowUp size={16} /></a>
      </div>
    </footer>
  </div>
}
