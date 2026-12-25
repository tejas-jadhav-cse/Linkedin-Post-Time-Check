import { Check, Copy, X } from 'lucide-react'
import { useCopy } from '../hooks/useCopy'

interface CopyButtonProps {
  text: string
  /** What is being copied. Shown on the full button, read aloud on the icon one. */
  label: string
  variant?: 'primary' | 'secondary' | 'icon'
  disabled?: boolean
}

const ICONS = { idle: Copy, copied: Check, failed: X }

export function CopyButton({ text, label, variant = 'icon', disabled }: CopyButtonProps) {
  const { status, copy } = useCopy()
  const Icon = ICONS[status]
  const message = { idle: '', copied: 'Copied', failed: 'Couldn’t copy' }[status]
  const isIcon = variant === 'icon'

  return (
    <>
      <button
        type="button"
        className={`${isIcon ? 'btn-icon' : `btn btn-${variant}`} disabled:pointer-events-none disabled:opacity-50`}
        onClick={() => copy(text)}
        disabled={disabled}
        aria-label={isIcon ? label : undefined}
        title={isIcon ? message || label : undefined}
      >
        <Icon size={18} aria-hidden />
        {!isIcon && (message || label)}
      </button>
      <span role="status" className="sr-only">{message}</span>
    </>
  )
}
