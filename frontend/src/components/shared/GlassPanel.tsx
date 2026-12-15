import type { HTMLAttributes, PropsWithChildren } from 'react'

interface GlassPanelProps extends PropsWithChildren, HTMLAttributes<HTMLElement> {
  as?: 'section' | 'div'
}

export function GlassPanel({ as: Tag = 'section', className = '', children, ...props }: GlassPanelProps) {
  return <Tag className={`glass-panel ${className}`} {...props}>{children}</Tag>
}
