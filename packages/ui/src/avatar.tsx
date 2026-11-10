'use client'

import * as React from 'react'
import { User } from 'lucide-react'
import { cn } from './utils'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  initials?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  variant?: 'circle' | 'rounded'
  status?: 'online' | 'busy' | 'away' | 'offline'
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      src,
      alt = 'Avatar',
      initials,
      size = 'md',
      variant = 'circle',
      status,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = React.useState(false)

    const sizeClasses = {
      xs: 'size-6 text-[10px]',
      sm: 'size-8 text-xs',
      md: 'size-10 text-sm font-medium',
      lg: 'size-12 text-base font-semibold',
    }

    const iconSizes = {
      xs: 12,
      sm: 16,
      md: 18,
      lg: 22,
    }

    const statusSizes = {
      xs: 'size-1.5 ring-1',
      sm: 'size-2 ring-1.5',
      md: 'size-2.5 ring-2',
      lg: 'size-3 ring-2',
    }

    const statusColors = {
      online: 'bg-emerald-500',
      busy: 'bg-red-500',
      away: 'bg-amber-500',
      offline: 'bg-neutral-400',
    }

    const isImage = src && !imageError

    return (
      <div
        ref={ref}
        role={isImage ? undefined : 'img'}
        aria-label={isImage ? undefined : alt}
        className={cn(
          'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] shadow-2xs',
          variant === 'circle' ? 'rounded-full' : 'rounded-[var(--radius-md)]',
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {src && !imageError ? (
          <img
            src={src}
            alt={alt}
            onError={() => setImageError(true)}
            className="size-full object-cover"
          />
        ) : initials ? (
          <span className="uppercase tracking-wider text-[var(--text-primary)]">
            {initials.slice(0, 2)}
          </span>
        ) : (
          <User size={iconSizes[size]} className="opacity-80" aria-hidden="true" />
        )}

        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 rounded-full ring-[var(--surface-primary)]',
              statusSizes[size],
              statusColors[status]
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    )
  }
)
Avatar.displayName = 'Avatar'
