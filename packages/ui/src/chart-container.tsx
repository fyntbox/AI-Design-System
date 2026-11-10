import * as React from 'react'
import { BarChart3, TrendingUp, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from './utils'

export interface ChartContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  description?: string
  metric?: string
  trend?: string
  isLoading?: boolean
  isEmpty?: boolean
  children?: React.ReactNode
}

export const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  (
    {
      className,
      title = 'Data Visualization',
      description,
      metric,
      trend,
      isLoading = false,
      isEmpty = false,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role={props.role || 'region'}
        aria-label={props['aria-label'] || title || 'Data visualization'}
        className={cn(
          'flex flex-col w-full rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] p-5 shadow-2xs text-left',
          className
        )}
        {...props}
      >
        {/* Header */}
        {(title || description || metric) && (
          <div className="flex items-start justify-between pb-4">
            <div>
              {title && (
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                  {title}
                </h4>
              )}
              {description && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {description}
                </p>
              )}
            </div>
            {metric && (
              <div className="text-right">
                <div className="text-base font-bold text-[var(--text-primary)] font-mono">
                  {metric}
                </div>
                {trend && (
                  <div className="flex items-center justify-end gap-1 text-[11px] font-medium text-emerald-600">
                    <TrendingUp size={12} />
                    <span>{trend}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Content / Graphic Area */}
        <div className="relative flex min-h-[160px] flex-1 items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] bg-[var(--surface-primary)] p-4">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Loader2 className="size-5 animate-spin text-[var(--action-primary)]" />
              <span>Loading metrics...</span>
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
              <BarChart3 className="size-6 opacity-60" />
              <span>No telemetry data available</span>
            </div>
          ) : children ? (
            children
          ) : (
            /* Default Mock Clinical/Financial Sparkline SVG specimen */
            <div className="w-full h-full flex flex-col justify-end space-y-2">
              <div className="flex h-24 items-end justify-between gap-2 px-2">
                {[35, 55, 45, 75, 60, 85, 70, 95, 80, 100].map((h, i) => (
                  <div
                    key={i}
                    className="w-full rounded-t-[3px] bg-[var(--action-primary)] opacity-85 hover:opacity-100 transition-opacity"
                    style={{ height: `${h}%` }}
                    title={`Bucket ${i + 1}: ${h}%`}
                  />
                ))}
              </div>
              <div className="flex justify-between  pt-1 text-[10px] text-[var(--text-tertiary)] font-mono">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>24:00</span>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }
)
ChartContainer.displayName = 'ChartContainer'

