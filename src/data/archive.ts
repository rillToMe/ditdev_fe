import type { Certificate, Project, TimelineEntry } from '../types/api'

// Negative IDs keep these snapshots distinct from the API's serial IDs.
// Dates are repository creation and last push times from the public GitHub feed.
export const archiveProjects: Project[] = [
  {
    id: -1,
    title: 'Museum PDRI',
    description: 'A Unity VR museum prototype that gives visitors time to get their bearings before they start exploring.',
    content: `## The first visit

How do you welcome someone into a virtual space while they’re still getting used to the headset? I start with a stationary view. A welcome panel lets the visitor decide when to move. Unity saves that choice so returning visitors can go straight in.

## Finding the menu

The controller opens a menu in front of the visitor, wherever they happen to be looking. The panel faces the headset so the visitor can read it without turning back toward a fixed point in the room.`,
    tags: ['Unity', 'C#', 'XR Interaction Toolkit', 'URP'],
    links: [{ type: 'github', url: 'https://github.com/rillToMe/Museum-PDRI' }],
    thumbnail: null,
    created_at: '2026-08-08T03:27:50Z',
    updated_at: '2026-08-08T05:08:55Z',
  },
  {
    id: -2,
    title: 'Lumina',
    description: 'A Python framework for building 2D games with GPU rendering and menus styled in CSS.',
    content: `## One scene tree

I wanted the same tools for arranging a game world and its interface. Lumina represents sprites, tiles, effects and UI elements as nodes in a tree. GLFW handles the window and input, and ModernGL draws the scene.

## Styling a game menu

A stylesheet controls the look of buttons and layout rows. The framework parses the rules with tinycss2, so changing the style of a menu leaves the Python code for its actions alone.`,
    tags: ['Python', 'ModernGL', 'GLFW', 'CSS'],
    links: [{ type: 'github', url: 'https://github.com/rillToMe/Lumina' }],
    thumbnail: null,
    created_at: '2025-10-25T13:31:30Z',
    updated_at: '2026-08-14T14:07:47Z',
  },
  {
    id: -3,
    title: 'DitDev',
    description: 'My personal portfolio, from the interface you’re reading to the Rust API behind its project archive.',
    content: `## Publishing a project

I built a dashboard for writing project notes, attaching screenshots and adding links. A Rust API stores the project records in PostgreSQL and keeps the media in Cloudflare R2. I can publish new work without changing the frontend.

## Reading it back

Next.js loads the portfolio on the server. When a service is unavailable, local copies of selected work and my timeline keep the site useful. Live activity and statistics come directly from the backend.`,
    tags: ['Next.js', 'TypeScript', 'Rust', 'PostgreSQL'],
    links: [
      { type: 'github', url: 'https://github.com/rillToMe/ditdev_fe' },
      { type: 'Backend', url: 'https://github.com/rillToMe/ditdev_be' },
    ],
    thumbnail: null,
    created_at: '2026-02-02T07:59:44Z',
    updated_at: '2026-11-30T16:09:56Z',
  },
  {
    id: -4,
    title: 'CHANGLI-AI',
    description: 'A conversational guide that searches my project notes, skills and timeline to answer questions about my work.',
    content: `## From a question to a project

Someone asking about my experience with game engines might never mention Unity by name. My Python service searches the portfolio by meaning, then sends the relevant excerpts to the chat model as context for its answer.

## Keeping answers current

I store the search index in ChromaDB. When I edit an entry in the dashboard, the Rust backend tells the service which record changed so it can update that part of the index.`,
    tags: ['Python', 'FastAPI', 'ChromaDB', 'Cloudflare Workers AI'],
    links: [{ type: 'github', url: 'https://github.com/rillToMe/ditdev_rag' }],
    thumbnail: null,
    created_at: '2026-03-20T17:43:09Z',
    updated_at: '2026-11-30T16:10:08Z',
  },
  {
    id: -5,
    title: 'Local AI Assistant',
    description: 'An offline desktop chat app with local models, saved conversations and a customizable assistant.',
    content: `## Chat on a single machine

The desktop interface lists the models installed in Ollama. Pick one, set up a profile and start a conversation. The app includes the last eight messages as context so follow-up questions can refer to what you just discussed.

## Inside the app

I built the window and theme controls with PySide6. A local Flask service handles chat history and passes messages to Ollama. I stopped developing this version after recurring compatibility issues with Ollama updates.`,
    tags: ['Python', 'Flask', 'PySide6', 'Ollama'],
    links: [{ type: 'github', url: 'https://github.com/rillToMe/local-ai-assistant' }],
    thumbnail: null,
    created_at: '2025-08-17T18:46:27Z',
    updated_at: '2025-09-10T05:03:16Z',
  },
]

// Public journey snapshot, also seeded in 004_timeline_entries.sql.
export const archiveTimeline: TimelineEntry[] = [
  {
    id: 3,
    category: 'work',
    title: 'SEO / Digital Marketing',
    institution: 'PT Punca Media Digitala',
    period: '30 Nov 2026 – 16 Apr 2027 (planned)',
    location: '',
    description: 'School internship (PKL) program.',
    employment_type: 'Internship / PKL',
    tags: [],
    status: 'ongoing',
    color: '#4f8cff',
    icon: 'flag',
    sort_order: 0,
    created_at: '2026-11-30T14:55:03.886158Z',
    updated_at: '2026-11-30T15:52:19.909771Z',
  },
  {
    id: 1,
    category: 'education',
    title: 'Vocational School',
    institution: 'SMK Negeri 4 Payakumbuh',
    period: '2024 – Present',
    location: 'Payakumbuh, Sumatera Barat',
    description: 'I study software engineering, game development and web technologies, and take part in the school tech community.',
    employment_type: '',
    tags: ['Game Development', 'Software Engineering', 'Web Dev'],
    status: 'ongoing',
    color: '#4f8cff',
    icon: 'flag',
    sort_order: 0,
    created_at: '2026-11-30T14:55:03.886158Z',
    updated_at: '2026-12-01T06:33:44.581833Z',
  },
  {
    id: 2,
    category: 'education',
    title: 'First Descent',
    institution: 'MTs Negeri 3 Kab. Lima Puluh Kota',
    period: '2021 – 2024',
    location: 'Guguak VIII Koto, Sumatera Barat',
    description: 'I started teaching myself to code and built my first HTML project.',
    employment_type: '',
    tags: ['Self Learning', 'HTML', 'CSS', 'Web Dev'],
    status: 'completed',
    color: '#00d4ff',
    icon: 'star',
    sort_order: 1,
    created_at: '2026-11-30T14:55:03.886158Z',
    updated_at: '2026-11-30T14:55:03.886158Z',
  },
]

// Metadata transcribed from the issued document in public/archive.
export const pythonCertificate: Certificate = {
  id: 23,
  title: 'Python Fundamental',
  provider: 'Aguna Course',
  issue_date: '2024-10-13',
  thumbnail: '/archive/python-fundamental.jpg',
  pdf_file: '/archive/python-fundamental.pdf',
  credential_url: null,
  created_at: '2026-12-07T20:07:02.942216+07:00',
}
