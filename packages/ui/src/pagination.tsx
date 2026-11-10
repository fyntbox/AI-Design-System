'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { cn } from './utils'

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  currentPage: number
  totalPages: number
  onPageChange?: (page: number) => void
  siblingCount?: number
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      currentPage,
      totalPages,
      onPageChange,
      siblingCount = 1,
      className,
      ...props
    },
    ref
  ) => {
    // Generate page numbers with ellipses
    const range = (start: number, end: number) => {
      const length = end - start + 1
      return Array.from({ length }, (_, idx) => idx + start)
    }

    const pages = React.useMemo(() => {
      const totalPageNumbers = siblingCount + 5 // siblings + first + last + current + 2*dots

      if (totalPages <= totalPageNumbers) {
        return range(1, totalPages)
      }

      const leftSiblingIndex = Math.max(currentPage - siblingCount, 1)
      const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages)

      const shouldShowLeftDots = leftSiblingIndex > 2
      const shouldShowRightDots = rightSiblingIndex < totalPages - 2

      const firstPageIndex = 1
      const lastPageIndex = totalPages

      if (!shouldShowLeftDots && shouldShowRightDots) {
        const leftItemCount = 3 + 2 * siblingCount
        const leftRange = range(1, leftItemCount)
        return [...leftRange, 'dots-right', totalPages]
      }

      if (shouldShowLeftDots && !shouldShowRightDots) {
        const rightItemCount = 3 + 2 * siblingCount
        const rightRange = range(totalPages - rightItemCount + 1, totalPages)
        return [firstPageIndex, 'dots-left', ...rightRange]
      }

      const middleRange = range(leftSiblingIndex, rightSiblingIndex)
      return [firstPageIndex, 'dots-left', ...middleRange, 'dots-right', lastPageIndex]
    }, [totalPages, siblingCount, currentPage])

    return (
      <nav
        ref={ref}
        role="navigation"
        aria-label="Pagination"
        className={cn('flex items-center justify-center gap-1', className)}
        {...props}
      >
        {/* Previous Page Button */}
        <button
          type="button"
          onClick={() => onPageChange?.(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Go to previous page"
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Page items */}
        {pages.map((p, idx) => {
          if (p === 'dots-left' || p === 'dots-right') {
            return (
              <span
                key={`${p}-${idx}`}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[36px] text-xs text-[var(--text-tertiary)]"
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            )
          }

          const pageNum = Number(p)
          const isCurrent = pageNum === currentPage

          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange?.(pageNum)}
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={`Page ${pageNum}`}
              className={cn(
                'inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-md,8px)] border text-xs font-semibold transition-all cursor-pointer',
                isCurrent
                  ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] border-[var(--action-primary)] shadow-2xs'
                  : 'bg-[var(--surface-primary)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              )}
            >
              {pageNum}
            </button>
          )
        })}

        {/* Next Page Button */}
        <button
          type="button"
          onClick={() => onPageChange?.(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Go to next page"
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    )
  }
)

Pagination.displayName = 'Pagination'

