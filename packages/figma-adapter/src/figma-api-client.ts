/**
 * Resilient Figma REST API Client
 * Supports OAuth token exchange, file metadata retrieval, user inspection, and rate limiting resilience.
 */

export interface FigmaOAuthTokenResponse {
  access_token: string
  refresh_token?: string
  expires_in?: number
  user_id?: string
}

export interface FigmaUser {
  id: string
  email: string
  handle: string
  img_url?: string
}

export interface FigmaFileMetadata {
  name: string
  lastModified: string
  thumbnailUrl: string
  version: string
  role?: string
}

export interface FigmaApiClientConfig {
  baseUrl?: string
  timeoutMs?: number
  maxRetries?: number
}

export class FigmaApiClient {
  private baseUrl: string
  private timeoutMs: number
  private maxRetries: number

  constructor(config?: FigmaApiClientConfig) {
    this.baseUrl = config?.baseUrl || 'https://api.figma.com'
    this.timeoutMs = config?.timeoutMs || 10000
    this.maxRetries = config?.maxRetries || 3
  }

  /**
   * Performs resilient HTTP request with rate-limit backoff and timeout handling.
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retries = 0
  ): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      })
      clearTimeout(timer)

      // Handle HTTP 429 Rate Limit with exponential backoff
      if (response.status === 429 && retries < this.maxRetries) {
        const retryAfterHeader = response.headers.get('Retry-After')
        const waitMs = retryAfterHeader
          ? parseInt(retryAfterHeader, 10) * 1000
          : Math.pow(2, retries) * 1000
        await new Promise((res) => setTimeout(res, waitMs))
        return this.request<T>(endpoint, options, retries + 1)
      }

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '')
        throw new Error(
          `Figma API Error [${response.status}]: ${response.statusText} — ${errorBody}`
        )
      }

      return (await response.json()) as T
    } catch (err: any) {
      clearTimeout(timer)
      if (err.name === 'AbortError') {
        throw new Error(`Figma API request timed out after ${this.timeoutMs}ms`)
      }
      throw err
    }
  }

  /**
   * Exchanges an OAuth authorization code for an access token and refresh token.
   */
  async exchangeOAuthCode(
    code: string,
    redirectUri: string,
    clientId?: string,
    clientSecret?: string
  ): Promise<FigmaOAuthTokenResponse> {
    const cid = clientId || process.env.FIGMA_CLIENT_ID || ''
    const sec = clientSecret || process.env.FIGMA_CLIENT_SECRET || ''

    if (!cid || !sec) {
      throw new Error('FIGMA_CLIENT_ID and FIGMA_CLIENT_SECRET must be configured')
    }

    const body = new URLSearchParams({
      client_id: cid,
      client_secret: sec,
      redirect_uri: redirectUri,
      code,
      grant_type: 'authorization_code',
    })

    return this.request<FigmaOAuthTokenResponse>('/v1/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    })
  }

  /**
   * Refreshes an expired access token using the refresh token.
   */
  async refreshOAuthToken(
    refreshToken: string,
    clientId?: string,
    clientSecret?: string
  ): Promise<FigmaOAuthTokenResponse> {
    const cid = clientId || process.env.FIGMA_CLIENT_ID || ''
    const sec = clientSecret || process.env.FIGMA_CLIENT_SECRET || ''

    const body = new URLSearchParams({
      client_id: cid,
      client_secret: sec,
      refresh_token: refreshToken,
    })

    return this.request<FigmaOAuthTokenResponse>('/v1/oauth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    })
  }

  /**
   * Retrieves profile details for the authenticated user.
   */
  async getCurrentUser(accessToken: string): Promise<FigmaUser> {
    return this.request<FigmaUser>('/v1/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }

  /**
   * Retrieves file details and metadata.
   */
  async getFile(
    fileKey: string,
    accessToken: string,
    params?: { depth?: number; ids?: string[] }
  ): Promise<any> {
    const query = new URLSearchParams()
    if (params?.depth) query.set('depth', String(params.depth))
    if (params?.ids?.length) query.set('ids', params.ids.join(','))
    const qStr = query.toString() ? `?${query.toString()}` : ''

    return this.request<any>(`/v1/files/${fileKey}${qStr}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }

  /**
   * Retrieves published components in a Figma file.
   */
  async getFileComponents(fileKey: string, accessToken: string): Promise<any> {
    return this.request<any>(`/v1/files/${fileKey}/components`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }

  /**
   * Retrieves projects within a team.
   */
  async getTeamProjects(teamId: string, accessToken: string): Promise<any> {
    return this.request<any>(`/v1/teams/${teamId}/projects`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }

  /**
   * Retrieves files within a project.
   */
  async getProjectFiles(projectId: string, accessToken: string): Promise<any> {
    return this.request<any>(`/v1/projects/${projectId}/files`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  }

  /**
   * Posts a comment to a Figma file or frame.
   */
  async postComment(
    fileKey: string,
    message: string,
    accessToken: string,
    clientMeta?: { x: number; y: number }
  ): Promise<any> {
    return this.request<any>(`/v1/files/${fileKey}/comments`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        client_meta: clientMeta,
      }),
    })
  }
}

export const figmaApiClient = new FigmaApiClient()

