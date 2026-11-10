'use client'

import * as React from 'react'
import { Bot, User, Sparkles } from 'lucide-react'
import { cn } from './utils'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: string
}

export interface ChatInterfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  messages: ChatMessage[]
  composerSlot?: React.ReactNode
  isGenerating?: boolean
}

export function ChatInterface({
  messages,
  composerSlot,
  isGenerating = false,
  className,
  ...props
}: ChatInterfaceProps) {
  const bottomRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isGenerating])

  return (
    <div
      className={cn(
        'flex flex-col h-full w-full rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden',
        className
      )}
      {...props}
    >
      {/* Message History Viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user'

          return (
            <div
              key={msg.id}
              className={cn(
                'flex items-start gap-3 text-sm leading-relaxed',
                isUser ? 'flex-row-reverse text-right' : 'flex-row text-left'
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  isUser
                    ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
                    : 'bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border-default)]'
                )}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div className="max-w-[80%] space-y-1">
                <div
                  className={cn(
                    'p-3.5 rounded-[var(--radius-lg,10px)] text-xs',
                    isUser
                      ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] rounded-tr-none'
                      : 'bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-tl-none'
                  )}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.timestamp && (
                  <span className="block text-[10px] text-[var(--text-tertiary)] font-mono">
                    {msg.timestamp}
                  </span>
                )}
              </div>
            </div>
          )
        })}

        {isGenerating && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] pl-10">
            <Sparkles className="h-3.5 w-3.5 animate-spin text-[var(--action-primary)]" />
            <span>AI is generating response...</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer Slot Container */}
      {composerSlot && (
        <div className="p-3 border-t border-[var(--border-default)] bg-[var(--surface-secondary)]/50">
          {composerSlot}
        </div>
      )}
    </div>
  )
}

