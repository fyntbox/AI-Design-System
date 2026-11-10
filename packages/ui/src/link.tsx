import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ExternalLink } from 'lucide-react'
import { cn } from './utils'

export const linkVariants = cva(
  'inline-flex items-center gap-1 font-medium transition-colors focus:outline-none focus-visible:outline-none focus-visible:border-[var(--action-primary)] cursor-pointer select-none',
  {
    variants: {
      variant: {
        default:
          'text-[var(--text-link,var(--action-primary))] hover:text-[var(--action-primary-hover,var(--interactive-primary-hover))] hover:underline underline-offset-4',
        subtle:
          'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4',
        underline:
          'text-[var(--text-primary)] underline underline-offset-4 decoration-1 hover:decoration-2 hover:text-[var(--action-primary)]',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

export interface LinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof linkVariants> {
  showExternalIcon?: boolean
  children?: React.ReactNode
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, variant, size, showExternalIcon, target, children, ...props }, ref) => {
    const isExternal = target === '_blank' || showExternalIcon

    return (
      <a
        ref={ref}
        target={target}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className={cn(linkVariants({ variant, size }), className)}
        {...props}
      >
        <span>{children}</span>
        {isExternal && (
          <ExternalLink
            size={size === 'sm' ? 11 : size === 'lg' ? 14 : 12}
            className="shrink-0 opacity-70"
            aria-hidden="true"
          />
        )}
      </a>
    )
  }
)
Link.displayName = 'Link'

