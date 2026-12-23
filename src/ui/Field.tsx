import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }

export function Field({ label, hint, className = '', ...input }: Props) {
  return (
    <label className="field">
      <span>
        {label} {hint && <small>{hint}</small>}
      </span>
      <input className={`input ${className}`} type="text" autoComplete="off" spellCheck={false} {...input} />
    </label>
  )
}
