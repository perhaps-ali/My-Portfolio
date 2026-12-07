import { describe, expect, it } from 'vitest'
import { MAX_INPUT_LENGTH, normalizeInput, runCommand, type TerminalContext } from './commands'

const context: TerminalContext = {
  projects: [{ title: 'ClauseLens', slug: 'clauselens', year: '2026' }],
  stack: [{ title: 'Frontend', items: ['React', 'Next.js'] }],
  contacts: [{ label: 'email', value: 'me@example.com', href: 'mailto:me@example.com' }],
}

describe('normalizeInput', () => {
  it('trims, collapses whitespace and lowercases', () => {
    expect(normalizeInput('   HeLP   me  ')).toBe('help me')
  })
})

describe('runCommand', () => {
  it('returns nothing for empty or whitespace-only input', () => {
    expect(runCommand('', context)).toEqual({ lines: [] })
    expect(runCommand('    ', context)).toEqual({ lines: [] })
  })

  it('lists every command in help', () => {
    const text = runCommand('help', context).lines.map((l) => l.text).join('\n')
    for (const name of ['whoami', 'stack', 'projects', 'contact', 'message', 'clear']) {
      expect(text).toContain(name)
    }
  })

  it('is case- and whitespace-insensitive', () => {
    expect(runCommand('  WHOAMI ', context)).toEqual(runCommand('whoami', context))
  })

  it('renders the stack from context', () => {
    expect(runCommand('stack', context).lines[0].text).toContain('React · Next.js')
  })

  it('links each project to its case study', () => {
    const [first] = runCommand('projects', context).lines
    expect(first).toMatchObject({ href: '/work/clauselens' })
    expect(first.text).toContain('ClauseLens')
  })

  it('links each contact channel', () => {
    expect(runCommand('contact', context).lines[0]).toMatchObject({ href: 'mailto:me@example.com' })
  })

  it('returns actions instead of performing side effects', () => {
    expect(runCommand('clear', context)).toEqual({ lines: [], action: 'clear' })
    expect(runCommand('message', context).action).toBe('open-contact')
  })

  it('ignores arguments after the command name', () => {
    expect(runCommand('help please', context)).toEqual(runCommand('help', context))
  })

  it('explains unknown commands', () => {
    const { lines } = runCommand('rm -rf /', context)
    expect(lines[0]).toMatchObject({ text: 'command not found: rm', tone: 'error' })
  })

  it('does not treat object prototype keys as commands', () => {
    expect(runCommand('constructor', context).lines[0].tone).toBe('error')
    expect(runCommand('__proto__', context).lines[0].tone).toBe('error')
  })

  it('rejects input over the length limit', () => {
    const { lines } = runCommand('a'.repeat(MAX_INPUT_LENGTH + 1), context)
    expect(lines[0].tone).toBe('error')
    expect(runCommand('a'.repeat(MAX_INPUT_LENGTH), context).lines[0].text).toContain('command not found')
  })
})
