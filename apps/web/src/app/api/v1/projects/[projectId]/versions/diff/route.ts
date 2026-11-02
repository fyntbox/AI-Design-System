import { NextResponse } from 'next/server'
import {
  calculateVersionDiff,
  type DesignSystemSpecification,
} from '@ds-os/design-core'
import { getProjectVersion, getProjectVersions } from '@/lib/version-store'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await request.json().catch(() => ({}))

    const versions = getProjectVersions(projectId)
    const latestPublished = versions[versions.length - 1]!

    let specA: DesignSystemSpecification = latestPublished.snapshot
    let specB: DesignSystemSpecification = getProjectDesignSystemSpec(projectId)

    let versionA = latestPublished.version
    let versionB = 'Draft'

    if (body.fromVersion && body.fromVersion !== 'latest') {
      const foundA = getProjectVersion(projectId, body.fromVersion)
      if (foundA) {
        specA = foundA.snapshot
        versionA = foundA.version
      }
    }

    if (body.toVersion && body.toVersion !== 'draft') {
      const foundB = getProjectVersion(projectId, body.toVersion)
      if (foundB) {
        specB = foundB.snapshot
        versionB = foundB.version
      }
    }

    const diff = calculateVersionDiff(specA, specB, versionA, versionB)

    return NextResponse.json({
      projectId,
      diff,
    })
  } catch (error: any) {
    console.error('[Version Diff API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to calculate version diff' },
      { status: 500 }
    )
  }
}

