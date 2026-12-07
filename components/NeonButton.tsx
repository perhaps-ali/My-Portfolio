import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

type ButtonVariant = 'primary' | 'ghost'

interface CommonProps {
  children: ReactNode
  variant?: ButtonVariant
  /** Show the round arrow badge, as in the hero "explore" control. */
  withArrow?: boolean
  className?: string
}

type NeonButtonProps =
  | (CommonProps & { href: string; onClick?: never })
  | (CommonProps & { onClick: () => void; href?: never })

const BASE =
  'group inline-flex items-center gap-3 font-mono text-11 tracking-[0.14em] uppercase cursor-pointer transition duration-200 active:scale-[0.97]'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'text-ink hover:text-accent',
  ghost:   'text-ink-mute hover:text-accent-2-bright',
}

function ArrowBadge({ variant }: { variant: ButtonVariant }) {
  const ring = variant === 'primary' ? 'border-accent group-hover:bg-accent group-hover:text-bg' : 'border-line-strong group-hover:border-accent-2-bright'
  return (
    <span
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition duration-200 ${ring}`}
      style={variant === 'primary' ? { boxShadow: '0 0 18px rgb(var(--accent-rgb) / 0.35)' } : undefined}
    >
      <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-[2px]" />
    </span>
  )
}

export default function NeonButton({ children, variant = 'primary', withArrow = true, className = '', ...action }: NeonButtonProps) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`
  const content = (
    <>
      {withArrow && <ArrowBadge variant={variant} />}
      <span>{children}</span>
    </>
  )

  if (action.href !== undefined) {
    return <Link href={action.href} className={classes}>{content}</Link>
  }
  return (
    <button type="button" onClick={action.onClick} className={`${classes} bg-transparent border-0 p-0`}>
      {content}
    </button>
  )
}
