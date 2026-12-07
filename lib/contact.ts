export interface ContactChannel {
  label: string
  value: string
  href: string
}

export const CONTACT_CHANNELS: readonly ContactChannel[] = [
  { label: 'email',    value: 'muhammaddali908@gmail.com',       href: 'mailto:muhammaddali908@gmail.com' },
  { label: 'phone',    value: '(+92) 3238890511',                href: 'tel:+923238890511' },
  { label: 'linkedin', value: 'linkedin.com/in/muhammad-ali908', href: 'https://linkedin.com/in/muhammad-ali908' },
  { label: 'github',   value: 'github.com/perhaps-ali',          href: 'https://github.com/perhaps-ali' },
]

export function isExternalHref(href: string): boolean {
  return href.startsWith('http')
}
