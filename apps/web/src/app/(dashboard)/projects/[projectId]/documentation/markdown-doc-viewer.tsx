'use client'

import React, { useMemo } from 'react'
import { CheckCircle2, Copy, Check } from 'lucide-react'

interface MarkdownDocViewerProps {
  content: string
}

function renderInline(text: string): React.ReactNode {
  if (!text) return null

  // Replace any long em-dashes "—" used for separating with clean middle dots or dividers
  const sanitized = text.replace(/\s*—\s*/g, ' · ')

  // Tokenize for inline elements: **bold**, `code`, ✓ checkmark
  const parts: React.ReactNode[] = []
  // Regex to split by bold (**...**) and inline code (`...`)
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|✓\s*[\w\d%]+)/g

  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(sanitized)) !== null) {
    if (match.index > lastIndex) {
      parts.push(sanitized.slice(lastIndex, match.index))
    }

    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2)
      parts.push(
        <strong key={match.index} className="font-semibold text-[var(--text-primary)]">
          {inner}
        </strong>
      )
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const inner = token.slice(1, -1)
      parts.push(
        <code
          key={match.index}
          className="rounded-[var(--radius-sm,4px)] bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)] border border-[var(--border-default)]"
        >
          {inner}
        </code>
      )
    } else if (token.startsWith('✓')) {
      parts.push(
        <span
          key={match.index}
          className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 text-[11px]"
        >
          <CheckCircle2 size={12} className="inline-block text-emerald-500" />
          <span>{token.replace('✓', '').trim()}</span>
        </span>
      )
    }

    lastIndex = match.index + token.length
  }

  if (lastIndex < sanitized.length) {
    parts.push(sanitized.slice(lastIndex))
  }

  return parts
}

interface TableBlock {
  type: 'table'
  headers: string[]
  rows: string[][]
}

interface CodeBlock {
  type: 'code'
  lang: string
  code: string
}

interface HeadingBlock {
  type: 'heading'
  level: number
  text: string
}

interface ListBlock {
  type: 'list'
  ordered: boolean
  items: string[]
}

interface ParagraphBlock {
  type: 'paragraph'
  text: string
}

type ParsedBlock =
  | TableBlock
  | CodeBlock
  | HeadingBlock
  | ListBlock
  | ParagraphBlock

export function MarkdownDocViewer({ content }: MarkdownDocViewerProps) {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null)

  const handleCopy = (code: string, idx: number) => {
    navigator.clipboard.writeText(code)
    setCopiedIndex(idx)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const blocks: ParsedBlock[] = useMemo(() => {
    if (!content) return []
    const rawLines = content.split('\n')
    const result: ParsedBlock[] = []

    let i = 0
    while (i < rawLines.length) {
      const line = rawLines[i]?.trimEnd() ?? ''

      // 1. Check for Code Block: ```lang ... ```
      if (line.trim().startsWith('```')) {
        const lang = line.trim().slice(3).trim()
        const codeLines: string[] = []
        i++
        while (i < rawLines.length && !(rawLines[i]?.trim().startsWith('```'))) {
          codeLines.push(rawLines[i] ?? '')
          i++
        }
        i++ // consume closing ```
        result.push({
          type: 'code',
          lang: lang || 'typescript',
          code: codeLines.join('\n'),
        })
        continue
      }

      // 2. Check for Markdown Table: starts with | and next line has |---|
      if (
        line.trim().startsWith('|') &&
        line.trim().endsWith('|') &&
        i + 1 < rawLines.length &&
        (rawLines[i + 1]?.trim().startsWith('|')) &&
        (rawLines[i + 1]?.includes('---'))
      ) {
        const parseRow = (r: string) =>
          r
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim())

        const headers = parseRow(line)
        i += 2 // skip header and separator row

        const rows: string[][] = []
        while (
          i < rawLines.length &&
          (rawLines[i]?.trim().startsWith('|')) &&
          (rawLines[i]?.trim().endsWith('|'))
        ) {
          rows.push(parseRow(rawLines[i] ?? ''))
          i++
        }

        result.push({
          type: 'table',
          headers,
          rows,
        })
        continue
      }

      // 3. Check for Headings: #, ##, ###
      if (line.startsWith('#')) {
        const match = line.match(/^(#{1,6})\s+(.*)$/)
        if (match && match[1] && match[2] !== undefined) {
          result.push({
            type: 'heading',
            level: match[1].length,
            text: match[2].trim(),
          })
          i++
          continue
        }
      }

      // 4. Check for List Items: - or 1.
      if (/^(\s*[-*]|\s*\d+\.)\s+/.test(line)) {
        const ordered = /^\s*\d+\./.test(line)
        const items: string[] = []
        while (
          i < rawLines.length &&
          rawLines[i] &&
          /^(\s*[-*]|\s*\d+\.)\s+/.test(rawLines[i] ?? '')
        ) {
          const cur = rawLines[i] ?? ''
          const itemText = cur.replace(/^(\s*[-*]|\s*\d+\.)\s+/, '').trim()
          items.push(itemText)
          i++
        }
        result.push({
          type: 'list',
          ordered,
          items,
        })
        continue
      }

      // 5. Blank line: skip
      if (!line.trim()) {
        i++
        continue
      }

      // 6. Otherwise: Paragraph
      const paraLines: string[] = [line]
      i++
      while (
        i < rawLines.length &&
        rawLines[i] &&
        rawLines[i]?.trim() &&
        !rawLines[i]?.trim().startsWith('#') &&
        !rawLines[i]?.trim().startsWith('```') &&
        !rawLines[i]?.trim().startsWith('|') &&
        !/^(\s*[-*]|\s*\d+\.)\s+/.test(rawLines[i] ?? '')
      ) {
        paraLines.push(rawLines[i] ?? '')
        i++
      }

      result.push({
        type: 'paragraph',
        text: paraLines.join(' '),
      })
    }

    return result
  }, [content])

  return (
    <div className="space-y-4 text-xs leading-relaxed">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h1
                  key={idx}
                  className="text-xl font-bold tracking-tight text-[var(--text-primary)] mt-4 mb-2 pb-1"
                >
                  {renderInline(block.text)}
                </h1>
              )
            }
            if (block.level === 2) {
              return (
                <h2
                  key={idx}
                  className="text-sm font-bold tracking-tight text-[var(--text-primary)] mt-5 mb-2 pb-1"
                >
                  {renderInline(block.text)}
                </h2>
              )
            }
            return (
              <h3
                key={idx}
                className="text-xs font-semibold text-[var(--text-primary)] mt-3.5 mb-1.5"
              >
                {renderInline(block.text)}
              </h3>
            )
          }

          case 'paragraph': {
            return (
              <p key={idx} className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {renderInline(block.text)}
              </p>
            )
          }

          case 'table': {
            return (
              <div
                key={idx}
                className="my-4 overflow-hidden rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] shadow-2xs"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[var(--surface-tertiary)]/70 text-[var(--text-secondary)] text-[10px] uppercase font-semibold ">
                      <tr>
                        {block.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-4 py-2.5 font-semibold text-[var(--text-primary)] tracking-wider"
                          >
                            {renderInline(h)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-default)] bg-[var(--surface-primary)]">
                      {block.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="hover:bg-[var(--surface-secondary)]/60 transition-colors"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-4 py-2.5 text-[var(--text-primary)] align-middle font-mono text-[11px]"
                            >
                              {renderInline(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          }

          case 'list': {
            if (block.ordered) {
              return (
                <ol key={idx} className="space-y-1.5 pl-4 list-decimal text-xs text-[var(--text-secondary)] my-2">
                  {block.items.map((it, itemIdx) => (
                    <li key={itemIdx} className="leading-relaxed">
                      {renderInline(it)}
                    </li>
                  ))}
                </ol>
              )
            }
            return (
              <ul key={idx} className="space-y-1.5 my-2">
                {block.items.map((it, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-tertiary)] shrink-0 mt-1.5" />
                    <span>{renderInline(it)}</span>
                  </li>
                ))}
              </ul>
            )
          }

          case 'code': {
            const isCopied = copiedIndex === idx
            return (
              <div
                key={idx}
                className="my-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden shadow-2xs"
              >
                <div className="flex items-center justify-between px-3.5 py-1.5 bg-[var(--surface-secondary)]  text-[10px] font-mono text-[var(--text-tertiary)] uppercase">
                  <span>{block.lang}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(block.code, idx)}
                    className="flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    {isCopied ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-4 overflow-x-auto text-[11px] font-mono leading-relaxed text-[var(--text-primary)] bg-transparent">
                  <code>{block.code}</code>
                </pre>
              </div>
            )
          }
        }
      })}
    </div>
  )
}
