export type CapabilityId = 'ai' | 'frontend' | 'backend' | 'data' | 'tools'

export interface Capability {
  id: CapabilityId
  title: string
  summary: string
  items: readonly string[]
}

export const CAPABILITIES: readonly Capability[] = [
  { id: 'ai',       title: 'AI',       summary: 'LLM features, retrieval and agent loops wired into real products.', items: ['Anthropic', 'OpenAI', 'Gemini', 'RAG', 'Agents'] },
  { id: 'frontend', title: 'Frontend', summary: 'Fast, accessible interfaces in React and Next.js.',                   items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vue.js'] },
  { id: 'backend',  title: 'Backend',  summary: 'Typed APIs with auth and clear contracts.',                           items: ['FastAPI', 'Django REST', 'Node.js', 'Express', 'JWT / Auth', 'OpenAPI'] },
  { id: 'data',     title: 'Data',     summary: 'Schemas and queries that hold up in production.',                     items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Mongoose', 'PL/SQL'] },
  { id: 'tools',    title: 'Tools',    summary: 'Version control, Linux and design handoff.',                          items: ['Git', 'GitHub', 'Linux', 'Figma'] },
]
