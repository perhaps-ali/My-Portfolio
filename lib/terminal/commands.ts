export const MAX_INPUT_LENGTH = 64

export type LineTone = 'ink' | 'muted' | 'accent' | 'cool' | 'error'

export interface TerminalLine {
  text: string
  tone?: LineTone
  /** Renders the line as a link. Internal paths start with `/`. */
  href?: string
}

export type CommandAction = 'clear' | 'open-contact'

export interface CommandResult {
  lines: TerminalLine[]
  action?: CommandAction
}

export interface TerminalContext {
  projects: ReadonlyArray<{ title: string; slug: string; year: string }>
  stack: ReadonlyArray<{ title: string; items: readonly string[] }>
  contacts: ReadonlyArray<{ label: string; value: string; href: string }>
}

const LABEL_WIDTH = 10

const HELP: ReadonlyArray<readonly [string, string]> = [
  ['whoami', 'who you are talking to'],
  ['stack', 'tools I build with'],
  ['projects', 'selected work, with links'],
  ['contact', 'ways to reach me'],
  ['message', 'open the contact form'],
  ['clear', 'clear the screen'],
]

function row(label: string, text: string): string {
  return `${label.padEnd(LABEL_WIDTH)}${text}`
}

const COMMANDS: Record<string, (context: TerminalContext) => CommandResult> = {
  help: () => ({
    lines: [
      { text: 'available commands:', tone: 'muted' },
      ...HELP.map(([name, description]) => ({ text: row(name, description), tone: 'cool' as const })),
    ],
  }),
  whoami: () => ({
    lines: [
      { text: 'Muhammad Ali, software engineer · Lahore, PK (GMT+5)', tone: 'ink' },
      { text: '2–3 years shipping production interfaces for finance, automotive and data.', tone: 'muted' },
      { text: 'status: available for full-time and freelance work', tone: 'accent' },
    ],
  }),
  stack: ({ stack }) => ({
    lines: stack.map(({ title, items }) => ({ text: row(title.toLowerCase(), items.join(' · ')), tone: 'cool' as const })),
  }),
  projects: ({ projects }) => ({
    lines: [
      ...projects.map(({ title, slug, year }) => ({ text: row(year, title), tone: 'ink' as const, href: `/work/${slug}` })),
      { text: 'click a project to open its case study', tone: 'muted' },
    ],
  }),
  contact: ({ contacts }) => ({
    lines: [
      ...contacts.map(({ label, value, href }) => ({ text: row(label, value), tone: 'cool' as const, href })),
      { text: "type 'message' to write to me here", tone: 'muted' },
    ],
  }),
  message: () => ({ lines: [{ text: 'opening the contact form…', tone: 'accent' }], action: 'open-contact' }),
  clear: () => ({ lines: [], action: 'clear' }),
  sudo: () => ({ lines: [{ text: 'permission denied: nice try.', tone: 'error' }] }),
}

/** Normalises raw input: trims, collapses whitespace and lowercases. */
export function normalizeInput(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase()
}

/** Runs one terminal command. Pure: side effects are returned as `action` for the caller to perform. */
export function runCommand(raw: string, context: TerminalContext): CommandResult {
  if (raw.length > MAX_INPUT_LENGTH) {
    return { lines: [{ text: `input too long (max ${MAX_INPUT_LENGTH} characters)`, tone: 'error' }] }
  }

  const input = normalizeInput(raw)
  if (input === '') return { lines: [] }

  const [name] = input.split(' ')
  const command = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : undefined
  if (!command) {
    return {
      lines: [
        { text: `command not found: ${name}`, tone: 'error' },
        { text: "type 'help' to see what I can do", tone: 'muted' },
      ],
    }
  }
  return command(context)
}
