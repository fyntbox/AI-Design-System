'use client'

import * as React from 'react'
import { UploadCloud, File, X, CheckCircle2 } from 'lucide-react'
import { cn } from './utils'

export interface UploadedFileItem {
  id: string
  name: string
  size: number
  status?: 'uploading' | 'completed' | 'error'
  progress?: number
}

export interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  accept?: string
  maxSize?: number // bytes
  multiple?: boolean
  disabled?: boolean
  files?: UploadedFileItem[]
  onFilesSelected?: (files: File[]) => void
  onFileRemoved?: (id: string) => void
  label?: string
  description?: string
}

export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      accept,
      maxSize,
      multiple = false,
      disabled = false,
      files = [],
      onFilesSelected,
      onFileRemoved,
      label = 'Click to upload or drag and drop',
      description = 'SVG, PNG, JPG or GIF (max. 10MB)',
      className,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement | null>(null)
    const [isDragOver, setIsDragOver] = React.useState(false)

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault()
      if (disabled) return
      setIsDragOver(true)
    }

    const handleDragLeave = () => {
      setIsDragOver(false)
    }

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      if (disabled) return
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onFilesSelected?.(Array.from(e.dataTransfer.files))
      }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        onFilesSelected?.(Array.from(e.target.files))
      }
    }

    const formatBytes = (bytes: number) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
    }

    return (
      <div ref={ref} className={cn('w-full space-y-3', className)} {...props}>
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              !disabled && inputRef.current?.click()
            }
          }}
          tabIndex={disabled ? -1 : 0}
          role="button"
          aria-label={label}
          aria-disabled={disabled || undefined}
          className={cn(
            'flex flex-col items-center justify-center p-6 rounded-[var(--radius-lg,10px)] border-2 border-dashed transition-all cursor-pointer select-none text-center',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2',
            isDragOver
              ? 'border-[var(--action-primary)] bg-[var(--action-primary)]/5'
              : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-secondary)]/50',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={handleInputChange}
            className="hidden"
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-primary)] border border-[var(--border-default)] mb-2 text-[var(--text-secondary)]">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
          <p className="text-xs text-[var(--text-tertiary)] mt-1">{description}</p>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-2.5 rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <File className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
                  <div className="truncate">
                    <p className="font-medium text-[var(--text-primary)] truncate">{file.name}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">{formatBytes(file.size)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {file.status === 'completed' && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  )}
                  {onFileRemoved && (
                    <button
                      type="button"
                      onClick={() => onFileRemoved(file.id)}
                      aria-label={`Remove ${file.name}`}
                      className="flex items-center justify-center min-h-[44px] min-w-[44px] -m-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }
)

FileUpload.displayName = 'FileUpload'

