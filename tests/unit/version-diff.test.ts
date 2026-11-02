import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  incrementSemver,
  calculateVersionDiff,
  generateChangeSummary,
  type DesignSystemSpecification,
} from '../../packages/design-core/src/index'
import {
  getProjectVersions,
  getProjectVersion,
  publishProjectVersion,
  rollbackProjectVersion,
  addSyncLog,
  getProjectSyncLogs,
  projectVersionsStore,
  projectSyncLogsStore,
} from '../../apps/web/src/lib/version-store'
import {
  saveProjectDesignSystemSpec,
  getProjectDesignSystemSpec,
} from '../../apps/web/src/lib/job-store'

function createSampleSpec(overrides?: Partial<DesignSystemSpecification>): DesignSystemSpecification {
  return {
    name: 'Test Design System',
    version: '1.0.0',
    description: 'Design system for testing diff and version engine',
    framework: 'react',
    platform: 'web',
    mode: ['light', 'dark'],
    foundations: {
      colors: {
        brand: {
          primary: {
            '500': '#0055ff',
          },
        },
      } as any,
      typography: {} as any,
      spacing: {
        scale: {
          '4': '16px',
        },
        radius: {
          md: '8px',
        },
      } as any,
      grid: {} as any,
    },
    themes: {
      light: {
        background: {
          primary: '#ffffff',
        },
      } as any,
      dark: {
        background: {
          primary: '#121212',
        },
      } as any,
    },
    components: [
      {
        name: 'Button',
        category: 'actions',
        variants: ['primary', 'secondary'],
        sizes: ['sm', 'md'],
        states: ['default', 'hover'],
        props: [
          {
            name: 'disabled',
            type: 'boolean',
            required: false,
            default: false,
          },
        ],
        accessibility: {
          ariaRole: 'button',
          keyboardNav: ['Space', 'Enter'],
          focusIndicator: '2px solid brand-500',
        },
      } as any,
    ],
    tokens: {
      color: {
        brand: {
          '500': {
            id: 'col-brand-500',
            name: 'brand-500',
            value: '#0055ff',
            type: 'color',
          },
        },
      },
    },
    ...overrides,
  } as DesignSystemSpecification
}

describe('Semver Increment Engine', () => {
  it('increments patch version correctly', () => {
    assert.equal(incrementSemver('1.0.0', 'patch'), '1.0.1')
    assert.equal(incrementSemver('1.2.9', 'patch'), '1.2.10')
    assert.equal(incrementSemver('v2.4.1', 'patch'), '2.4.2')
  })

  it('increments minor version correctly and resets patch', () => {
    assert.equal(incrementSemver('1.0.5', 'minor'), '1.1.0')
    assert.equal(incrementSemver('2.9.14', 'minor'), '2.10.0')
    assert.equal(incrementSemver('v0.4.2', 'minor'), '0.5.0')
  })

  it('increments major version correctly and resets minor and patch', () => {
    assert.equal(incrementSemver('1.4.9', 'major'), '2.0.0')
    assert.equal(incrementSemver('0.9.1', 'major'), '1.0.0')
    assert.equal(incrementSemver('v3.12.8', 'major'), '4.0.0')
  })

  it('handles invalid or non-semver strings safely', () => {
    assert.equal(incrementSemver('beta-1', 'patch'), '0.0.1')
    assert.equal(incrementSemver('invalid', 'minor'), '0.1.0')
    assert.equal(incrementSemver('unknown', 'major'), '1.0.0')
  })
})

describe('Version Diff Engine', () => {
  it('returns zero differences and NONE severity for identical specs', () => {
    const specA = createSampleSpec()
    const specB = createSampleSpec()

    const diff = calculateVersionDiff(specA, specB, '1.0.0', '1.0.1')

    assert.equal(diff.totalChanges, 0)
    assert.equal(diff.addedCount, 0)
    assert.equal(diff.modifiedCount, 0)
    assert.equal(diff.removedCount, 0)
    assert.equal(diff.severity, 'NONE')
    assert.equal(diff.suggestedSemverBump, 'patch')
    assert.ok(diff.summary.includes('No design token or component differences'))
  })

  it('detects added tokens with MINOR severity', () => {
    const specA = createSampleSpec()
    const specB = createSampleSpec()

    // Add a new color token
    ;(specB as any).tokens.color['neutral'] = {
      '900': {
        id: 'col-neutral-900',
        name: 'neutral-900',
        value: '#121212',
        type: 'color',
      },
    }

    const diff = calculateVersionDiff(specA, specB, '1.0.0', '1.1.0')

    assert.equal(diff.totalChanges, 1)
    assert.equal(diff.addedCount, 1)
    assert.equal(diff.modifiedCount, 0)
    assert.equal(diff.removedCount, 0)
    assert.equal(diff.severity, 'MINOR')
    assert.equal(diff.suggestedSemverBump, 'minor')

    const addedItem = diff.items.find((i) => i.path === 'color.neutral.900')
    assert.ok(addedItem)
    assert.equal(addedItem.changeType, 'ADDED')
    assert.equal(addedItem.category, 'color')
  })

  it('detects modified tokens with PATCH severity', () => {
    const specA = createSampleSpec()
    const specB = createSampleSpec()

    // Modify token value
    ;(specB as any).tokens.color['brand']['500'].value = '#0066ff'

    const diff = calculateVersionDiff(specA, specB, '1.0.0', '1.0.1')

    assert.equal(diff.totalChanges, 1)
    assert.equal(diff.modifiedCount, 1)
    assert.equal(diff.addedCount, 0)
    assert.equal(diff.removedCount, 0)
    assert.equal(diff.severity, 'PATCH')
    assert.equal(diff.suggestedSemverBump, 'patch')

    const modItem = diff.items.find((i) => i.path === 'color.brand.500')
    assert.ok(modItem)
    assert.equal(modItem.changeType, 'MODIFIED')
    assert.equal(modItem.oldValue, '#0055ff')
    assert.equal(modItem.newValue, '#0066ff')
  })

  it('detects removed tokens with MAJOR severity', () => {
    const specA = createSampleSpec()
    const specB = createSampleSpec()

    // Remove token
    delete (specB as any).tokens.color['brand']['500']

    const diff = calculateVersionDiff(specA, specB, '1.0.0', '2.0.0')

    assert.equal(diff.totalChanges, 1)
    assert.equal(diff.removedCount, 1)
    assert.equal(diff.severity, 'MAJOR')
    assert.equal(diff.suggestedSemverBump, 'major')

    const removedItem = diff.items.find((i) => i.path === 'color.brand.500')
    assert.ok(removedItem)
    assert.equal(removedItem.changeType, 'REMOVED')
  })

  it('detects component modifications, variant additions, and prop changes', () => {
    const specA = createSampleSpec()
    const specB = createSampleSpec()

    // Add variant to existing component
    specB.components[0]!.variants.push('tertiary')

    // Add prop
    ;(specB.components[0] as any).props.push({
      name: 'size',
      type: 'string',
      required: false,
      default: 'md',
    })

    const diff = calculateVersionDiff(specA, specB, '1.0.0', '1.1.0')

    assert.ok(diff.totalChanges >= 2)
    const varDiff = diff.items.find((i) => i.path.includes('variants'))
    const propDiff = diff.items.find((i) => i.path.includes('props'))
    assert.ok(varDiff)
    assert.equal(varDiff.changeType, 'MODIFIED')
    assert.ok(propDiff)
    assert.equal(propDiff.changeType, 'MODIFIED')
  })

  it('detects component removal with MAJOR severity', () => {
    const specA = createSampleSpec()
    const specB = createSampleSpec({ components: [] })

    const diff = calculateVersionDiff(specA, specB, '1.0.0', '2.0.0')

    assert.equal(diff.removedCount, 1)
    assert.equal(diff.severity, 'MAJOR')
    assert.equal(diff.suggestedSemverBump, 'major')

    const compRemoval = diff.items.find((i) => i.category === 'component')
    assert.ok(compRemoval)
    assert.equal(compRemoval.changeType, 'REMOVED')
    assert.equal(compRemoval.path, 'component.Button')
  })

  it('generates descriptive summary text', () => {
    const summary = generateChangeSummary({
      fromVersion: '1.0.0',
      toVersion: '2.0.0',
      totalChanges: 4,
      addedCount: 1,
      modifiedCount: 2,
      removedCount: 1,
      severity: 'MAJOR',
      suggestedSemverBump: 'major',
      items: [],
    })

    assert.ok(summary.includes('1 breaking removal'))
    assert.ok(summary.includes('1 addition'))
    assert.ok(summary.includes('2 modifications'))
    assert.ok(summary.includes('Breaking release'))
  })
})

describe('Version Store & Rollback Lifecycle', () => {
  const testProjectId = 'test-proj-lifecycle'

  beforeEach(() => {
    projectVersionsStore.delete(testProjectId)
    projectSyncLogsStore.delete(testProjectId)
    saveProjectDesignSystemSpec(testProjectId, createSampleSpec({ version: '1.0.0' }))
    // Initialize baseline snapshot immediately
    getProjectVersions(testProjectId)
  })

  it('initializes baseline version snapshot when empty', () => {
    const versions = getProjectVersions(testProjectId)
    assert.equal(versions.length, 1)
    assert.equal(versions[0]!.version, '1.0.0')
    assert.equal(versions[0]!.isDraft, false)
  })

  it('publishes new release, updates working draft version, and logs audit', () => {
    // 1. Mutate draft spec
    const currentDraft = getProjectDesignSystemSpec(testProjectId)
    ;(currentDraft as any).tokens.color['brand']['500'].value = '#1177ff'
    saveProjectDesignSystemSpec(testProjectId, currentDraft)

    // 2. Publish minor release
    const { publishedRecord, diff } = publishProjectVersion(
      testProjectId,
      'minor',
      'Updated brand primary color',
      'Jane Architect'
    )

    assert.equal(publishedRecord.version, '1.1.0')
    assert.equal(publishedRecord.createdBy, 'Jane Architect')
    assert.equal(diff.modifiedCount, 1)

    // 3. Verify version list has 2 releases
    const versions = getProjectVersions(testProjectId)
    assert.equal(versions.length, 2)
    assert.equal(versions[1]!.version, '1.1.0')

    // 4. Verify working spec version is updated
    const updatedDraft = getProjectDesignSystemSpec(testProjectId)
    assert.equal(updatedDraft.version, '1.1.0')

    // 5. Verify sync audit log recorded
    const logs = getProjectSyncLogs(testProjectId)
    const releaseLog = logs.find((l) => l.action === 'RELEASE_PUBLISHED')
    assert.ok(releaseLog)
    assert.equal(releaseLog.target, 'PLATFORM')
  })

  it('executes safe rollback to previous snapshot without losing history', () => {
    // Baseline is initialized as 1.0.0 with '#0055ff'

    // Mutate draft and publish 1.1.0 with '#1177ff'
    const draft1 = getProjectDesignSystemSpec(testProjectId)
    ;(draft1 as any).tokens.color['brand']['500'].value = '#1177ff'
    saveProjectDesignSystemSpec(testProjectId, draft1)
    publishProjectVersion(testProjectId, 'minor', 'Release 1.1.0')

    // Further mutate draft with experimental color '#ff0000'
    const draft2 = getProjectDesignSystemSpec(testProjectId)
    ;(draft2 as any).tokens.color['brand']['500'].value = '#ff0000'
    saveProjectDesignSystemSpec(testProjectId, draft2)

    assert.equal((getProjectDesignSystemSpec(testProjectId) as any).tokens.color['brand']['500'].value, '#ff0000')

    // Execute rollback to 1.0.0 (baseline)
    const { restoredSpec, restoredRecord } = rollbackProjectVersion(
      testProjectId,
      '1.0.0',
      'Ops Lead'
    )

    assert.equal(restoredRecord.version, '1.0.0')
    assert.equal((restoredSpec as any).tokens.color['brand']['500'].value, '#0055ff')

    // Verify current working draft spec is reverted to 1.0.0
    const activeDraft = getProjectDesignSystemSpec(testProjectId)
    assert.equal((activeDraft as any).tokens.color['brand']['500'].value, '#0055ff')

    // Verify history retains all releases (immutable audit trail)
    const versions = getProjectVersions(testProjectId)
    assert.equal(versions.length, 2)

    // Verify audit log has ROLLBACK_EXECUTED
    const logs = getProjectSyncLogs(testProjectId)
    const rollbackLog = logs.find((l) => l.action === 'ROLLBACK_EXECUTED')
    assert.ok(rollbackLog)
    assert.ok(rollbackLog.details.includes('v1.0.0'))
  })

  it('records and returns sync audit logs for multi-channel operations', () => {
    addSyncLog(testProjectId, 'FIGMA', 'VARIABLES_PULLED', 'Imported 12 color variables', 'Figma Agent')
    addSyncLog(testProjectId, 'MCP', 'TOKEN_MUTATED', 'Agent updated spacing scale', 'Claude Desktop')

    const logs = getProjectSyncLogs(testProjectId)
    assert.ok(logs.some((l) => l.target === 'FIGMA' && l.action === 'VARIABLES_PULLED'))
    assert.ok(logs.some((l) => l.target === 'MCP' && l.action === 'TOKEN_MUTATED'))
  })
})
