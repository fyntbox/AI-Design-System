import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { exportDocumentationBundle, generateMasterDocs } from '@dso/documentation-engine'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const url = new URL(req.url)
  const format = url.searchParams.get('format') || 'zip'

  try {
    const spec = getProjectDesignSystemSpec(projectId)

    if (format === 'pdf') {
      const masterMarkdown = generateMasterDocs(spec as any)

      // Render a clean print-optimized HTML stylesheet document
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${spec.name} — Design System Master Documentation (v${spec.version || '1.0.0'})</title>
  <style>
    @page {
      size: A4;
      margin: 20mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.6;
      color: #111827;
      max-width: 850px;
      margin: 0 auto;
      padding: 24px;
    }
    h1, h2, h3 {
      color: #0f172a;
      font-weight: 700;
    }
    h1 {
      font-size: 28px;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 12px;
      margin-top: 36px;
    }
    h2 {
      font-size: 20px;
      margin-top: 28px;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 6px;
    }
    h3 {
      font-size: 16px;
      margin-top: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 13px;
    }
    th, td {
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      text-align: left;
    }
    th {
      background-color: #f8fafc;
      font-weight: 600;
    }
    pre, code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
    }
    code {
      background: #f1f5f9;
      padding: 2px 5px;
      border-radius: 4px;
    }
    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 14px;
      border-radius: 6px;
      overflow-x: auto;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      background: #e0f2fe;
      color: #0369a1;
    }
    @media print {
      body {
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
      h1, h2 {
        page-break-after: avoid;
      }
      table, pre {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 24px; padding: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; display: flex; align-items: center; justify-content: space-between;">
    <span style="color: #166534; font-size: 13px; font-weight: 500;">✓ Print preview ready for PDF generation. Press Ctrl+P or Cmd+P to Save as PDF.</span>
    <button onclick="window.print()" style="padding: 6px 14px; background: #166534; color: white; border: none; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;">Print / Save as PDF</button>
  </div>
  <article>
    <pre style="display: none;">${masterMarkdown}</pre>
    <div id="rendered-content">
      ${masterMarkdown
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/`([^`]+)`/gim, '<code>$1</code>')
        .replace(/\n\n/gim, '<p></p>')
        .replace(/\| (.+) \|/gim, '<tr><td>$1</td></tr>')}
    </div>
  </article>
</body>
</html>`

      return new Response(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })
    }

    // Default: ZIP Bundle Archive
    const bundle = await exportDocumentationBundle(spec as any)
    const sanitizedName = spec.name.toLowerCase().replace(/[^a-z0-9]/g, '-')
    const filename = `${sanitizedName}-v${spec.version || '1.0.0'}-documentation.zip`

    return new Response(bundle.zipBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': bundle.zipBuffer.byteLength.toString(),
      },
    })
  } catch (err: any) {
    console.error('[API Documentation Export] Failed:', err)
    return new Response(
      JSON.stringify({ error: 'Failed to export documentation', details: err.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}

