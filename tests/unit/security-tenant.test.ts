import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  verifyOrganizationAccess,
  authorizeTenantRequest,
  verifyProjectAccess,
  TenantAccessDeniedError,
  encryptSecret,
  decryptSecret,
  generateDeterministicSecretHash,
  RateLimiter,
  AuditLogger,
  redactSensitiveObject,
} from '@dso/security'
import { TenantScopedRepository, TenantAccessViolationError } from '@ds-os/database'

describe('Phase 9 — Security Hardening & Tenant Isolation', () => {
  describe('Tenant Boundary & Authorization Guards', () => {
    test('verifyOrganizationAccess allows authorized organization context', () => {
      const context = {
        organizationId: 'org_enterprise_1',
        userId: 'user_admin',
        role: 'ADMIN' as const,
      }

      assert.doesNotThrow(() => {
        verifyOrganizationAccess(context, 'org_enterprise_1')
      })
    })

    test('verifyOrganizationAccess blocks cross-tenant access with 403 TenantAccessDeniedError', () => {
      const context = {
        organizationId: 'org_tenant_a',
        userId: 'user_attacker',
        role: 'ADMIN' as const,
      }

      assert.throws(
        () => {
          verifyOrganizationAccess(context, 'org_tenant_b')
        },
        (err: any) => {
          assert.strictEqual(err.name, 'TenantAccessDeniedError')
          assert.strictEqual(err.statusCode, 403)
          assert.ok(err.message.includes('org_tenant_a'))
          return true
        }
      )
    })

    test('authorizeTenantRequest validates role hierarchy permissions', () => {
      const memberContext = {
        organizationId: 'org_1',
        userId: 'user_m',
        role: 'MEMBER' as const,
      }

      assert.strictEqual(authorizeTenantRequest(memberContext, 'org_1', 'VIEWER'), true)
      assert.strictEqual(authorizeTenantRequest(memberContext, 'org_1', 'MEMBER'), true)
      assert.strictEqual(authorizeTenantRequest(memberContext, 'org_1', 'ADMIN'), false)
      assert.strictEqual(authorizeTenantRequest(memberContext, 'org_cross', 'MEMBER'), false)
    })

    test('verifyProjectAccess enforces scoped project access control', () => {
      const scopedContext = {
        organizationId: 'org_1',
        userId: 'user_p',
        role: 'MEMBER' as const,
        accessibleProjectIds: ['proj_alpha', 'proj_beta'],
      }

      assert.doesNotThrow(() => {
        verifyProjectAccess(scopedContext, 'proj_alpha')
      })

      assert.throws(() => {
        verifyProjectAccess(scopedContext, 'proj_gamma')
      }, TenantAccessDeniedError)
    })
  })

  describe('Field-Level AES-256-GCM Encryption', () => {
    const key = '0123456789abcdef0123456789abcdef' // 32 bytes

    test('encryptSecret and decryptSecret provide lossless authenticated round-trip', () => {
      const secret = 'sk-prod-super-secret-api-key-999'
      const encrypted = encryptSecret(secret, key)

      assert.ok(encrypted)
      assert.notStrictEqual(encrypted, secret)
      assert.match(encrypted, /^[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/)

      const decrypted = decryptSecret(encrypted, key)
      assert.strictEqual(decrypted, secret)
    })

    test('decryptSecret rejects tampered ciphertext or modified authentication tag', () => {
      const secret = 'sk-important-token'
      const encrypted = encryptSecret(secret, key)
      const parts = encrypted.split(':')
      const corrupted = `${parts[0]}:${parts[1]}:bad${parts[2]?.slice(3)}`

      assert.throws(() => {
        decryptSecret(corrupted, key)
      })
    })

    test('generateDeterministicSecretHash creates consistent SHA-256 hash', () => {
      const secret = 'consistent-lookup-secret'
      const hash1 = generateDeterministicSecretHash(secret)
      const hash2 = generateDeterministicSecretHash(secret)

      assert.strictEqual(hash1, hash2)
      assert.strictEqual(hash1.length, 64)
    })
  })

  describe('In-Memory Sliding-Window Rate Limiter', () => {
    test('enforces request limit per window and blocks excess requests', () => {
      const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 3 })
      const key = 'tenant_req_test'

      const r1 = limiter.check(key)
      assert.strictEqual(r1.allowed, true)
      assert.strictEqual(r1.remaining, 2)

      const r2 = limiter.check(key)
      assert.strictEqual(r2.allowed, true)
      assert.strictEqual(r2.remaining, 1)

      const r3 = limiter.check(key)
      assert.strictEqual(r3.allowed, true)
      assert.strictEqual(r3.remaining, 0)

      // 4th request exceeds maxRequests
      const r4 = limiter.check(key)
      assert.strictEqual(r4.allowed, false)
      assert.strictEqual(r4.remaining, 0)
    })
  })

  describe('Security Audit Logger & PII Redaction', () => {
    test('records and queries structured security audit events', () => {
      const logger = new AuditLogger()
      logger.log({
        action: 'AUTH_LOGIN',
        organizationId: 'org_1',
        userId: 'user_1',
        status: 'SUCCESS',
      })
      logger.log({
        action: 'TENANT_ACCESS_DENIED',
        organizationId: 'org_2',
        status: 'DENIED',
        details: { target: 'org_3' },
      })

      const org1Events = logger.getEvents({ organizationId: 'org_1' })
      assert.strictEqual(org1Events.length, 1)
      assert.strictEqual(org1Events[0]?.action, 'AUTH_LOGIN')

      const deniedEvents = logger.getEvents({ status: 'DENIED' })
      assert.strictEqual(deniedEvents.length, 1)
      assert.strictEqual(deniedEvents[0]?.organizationId, 'org_2')
    })

    test('redactSensitiveObject scrubs sensitive tokens, passwords, and API keys', () => {
      const payload = {
        projectName: 'Acme',
        apiKey: 'sk-secret-12345',
        auth: {
          accessToken: 'bearer-xyz',
          publicId: 'pub_999',
        },
      }

      const redacted = redactSensitiveObject(payload)
      assert.strictEqual(redacted.projectName, 'Acme')
      assert.strictEqual(redacted.apiKey, '[REDACTED_SECRET]')
      assert.strictEqual(redacted.auth.accessToken, '[REDACTED_SECRET]')
      assert.strictEqual(redacted.auth.publicId, 'pub_999')
    })
  })

  describe('TenantScopedRepository Isolation', () => {
    test('instantiates with valid workspaceId and provides query interface', () => {
      const repo = new TenantScopedRepository('ws_tenant_primary')
      assert.ok(repo)
      assert.strictEqual(typeof repo.getProject, 'function')
      assert.strictEqual(typeof repo.assertProjectAccess, 'function')
      assert.strictEqual(typeof repo.listProjects, 'function')
      assert.strictEqual(typeof repo.getDesignSystem, 'function')
      assert.strictEqual(typeof repo.listGenerationJobs, 'function')
    })

    test('rejects construction with missing workspaceId', () => {
      assert.throws(() => {
        new TenantScopedRepository('')
      })
    })
  })
})

