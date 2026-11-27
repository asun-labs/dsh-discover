import { parseSkills, parseStarHistory, parseGlama, parseCommunity } from './upstream.js'

const PAGE_SIZE = 12
const CACHE_AGE = 5 * 60_000
const MAX_BYTES = 5 * 1024 * 1024
const STAR_HISTORY = 'https://www.star-history.com'
const SKILLS = 'https://www.skills.sh'
const GLAMA = 'https://glama.ai'
const COMMUNITY = 'https://awesome-dsh-plugin.com'
const npm = 'https://www.npmjs.com/package/'
const repoPattern = /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i

const asText = (value, limit = 340) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
const metric = value => Number.isSafeInteger(value) && value >= 0 ? value : undefined

function link(value) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {
    // Upstream records need a usable link to be shown.
  }
}

function row(id, title, href, extra = {}) {
  if (id && title && href) return { id, title: asText(title, 180), href, ...extra }
}

function repos(rows, weekly = false) {
  return rows.map(item => {
    const repo = asText(item.full_name ?? item.name)
    if (!repoPattern.test(repo) || /\/\.{1,2}$/.test(repo)) return undefined
    return row(repo, repo.split('/')[1], 'https://github.com/' + repo, {
      subtitle: repo, repo, score: metric(weekly ? item.new_stars : item.stars_total ?? item.stargazers_count),
      description: asText(item.description), detail: asText(item.language),
      rankChange: Number.isSafeInteger(item.rank_change) ? item.rank_change : undefined,
    })
  })
}

function pageOf(items, page, extra = {}) {
  return {
    items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    more: page * PAGE_SIZE < items.length,
    ...extra,
  }
}

function localized(value) {
  if (typeof value === 'string') return asText(value)
  if (!value || typeof value !== 'object') return ''
  return asText(value.zh ?? value['zh-CN'] ?? value.en ?? value.fallback)
}

export function createSources({ fetcher = fetch, signal, listBundles, random = Math.random } = {}) {
  const cache = new Map()

  function cached(key, load) {
    const entry = cache.get(key)
    if (entry && (entry.pending || entry.expires > Date.now())) return entry.value
    if (cache.size >= 96) {
      for (const [id, old] of cache) if (!old.pending && old.expires <= Date.now()) cache.delete(id)
      if (cache.size >= 96 && !cache.has(key)) return load()
    }
    const next = { pending: true, expires: 0 }
    next.value = Promise.resolve().then(load).then(value => {
      next.pending = false
      next.expires = Date.now() + CACHE_AGE
      return value
    }, error => {
      if (cache.get(key) === next) cache.delete(key)
      throw error
    })
    cache.set(key, next)
    return next.value
  }

  async function text(url, accept = 'text/html,application/javascript') {
    const timeout = AbortSignal.timeout(12_000)
    const response = await fetcher(url, {
      redirect: 'error',
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      headers: { Accept: accept, 'User-Agent': 'dsh-super-start/0.1' },
    })
    if (!response.ok || !response.body || Number(response.headers.get('content-length')) > MAX_BYTES) {
      await response.body?.cancel()
      throw new Error(new URL(url).hostname + ' returned HTTP ' + response.status + ' or an oversized response')
    }
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let result = '', bytes = 0
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) return result + decoder.decode()
        bytes += value.byteLength
        if (bytes > MAX_BYTES) throw new Error(new URL(url).hostname + ' response exceeds size limit')
        result += decoder.decode(value, { stream: true })
      }
    } finally {
      await reader.cancel().catch(() => {})
    }
  }

  const json = async url => JSON.parse(await text(url, 'application/json,application/vnd.github+json'))

  async function starData() {
    return cached('star-data', async () => {
      const homepage = await text(STAR_HISTORY + '/')
      const asset = homepage.match(/<script\b(?=[^>]*\btype="module")[^>]*\bsrc="(\/assets\/index-[\w-]+\.js)"/)?.[1]
      if (!asset) throw new Error('Star History module asset was not found')
      const data = parseStarHistory(await text(STAR_HISTORY + asset))
      // Generate one sample per snapshot so all pages of the same sample are stable.
      for (let i = data.random.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        const row = data.random[i]
        data.random[i] = data.random[j]
        data.random[j] = row
      }
      data.random = data.random.slice(0, 20)
      return data
    })
  }

  async function github(query, page) {
    const perPage = 10
    const parameters = new URLSearchParams({ q: query, sort: 'stars', order: 'desc', per_page: String(perPage), page: String(page) })
    const value = await cached('github:' + parameters, () => json('https://api.github.com/search/repositories?' + parameters))
    return {
      items: repos(value.items),
      more: page * perPage < Math.min(value.total_count, 1000),
    }
  }

  function ranked(field) {
    return async page => {
      const data = await starData()
      const items = field === 'pyramid' ? data.pyramid.map(item => {
        return row(item.label, item.label, STAR_HISTORY + '/', {
          score: item.count, percent: data.total ? item.count / data.total : undefined,
        })
      }) : repos(data[field], field === 'weekly')
      return pageOf(items.filter(Boolean), page, field === 'weekly' ? { period: data.period } : {})
    }
  }

  const readers = new Map([
    ['weekly', ranked('weekly')],
    ['all-time', ranked('allTime')],
    ['random', ranked('random')],
    ['pyramid', ranked('pyramid')],
    ['ai', page => github('topic:ai-agent stars:>50 archived:false fork:false', page)],
    ['skills-sh', async page => {
      const items = await cached('skills-sh', async () => parseSkills(await text(SKILLS + '/')).map(item => {
        return row(item.source + '/' + item.skillId, item.name, link(SKILLS + '/' + item.source + '/' + encodeURIComponent(item.skillId)), {
          subtitle: asText(item.source), score: metric(item.installs),
        })
      }).filter(Boolean))
      return pageOf(items, page)
    }],
    ['clawhub', async (_page, cursor) => {
      const parameters = new URLSearchParams({ sort: 'downloads', limit: String(PAGE_SIZE), nonSuspiciousOnly: 'true' })
      if (cursor) parameters.set('cursor', cursor)
      const value = await cached('clawhub:' + cursor, () => json('https://clawhub.ai/api/v1/skills?' + parameters))
      return {
        items: value.items.map(item => {
          const owner = asText(item.ownerHandle)
          const slug = asText(item.slug)
          if (!/^[\w-]+$/.test(owner) || !/^[\w-]+$/.test(slug)) return undefined
          const id = owner + '/' + slug
          return row(id, item.displayName || item.slug, 'https://clawhub.ai/' + id, {
            subtitle: asText(item.ownerHandle), description: asText(item.summary), score: metric(item.stats?.downloads),
          })
        }),
        ...next(value.nextCursor, cursor),
      }
    }],
    ['mcp-stars', page => github('topic:mcp-server stars:>10 archived:false fork:false', page)],
    ['glama', async page => {
      const items = await cached('glama', async () => parseGlama(await text(GLAMA + '/mcp/servers')).map(item => {
        return row(item.path, item.title, GLAMA + item.path, { subtitle: item.path.slice('/mcp/servers/'.length) })
      }))
      return pageOf(items, page)
    }],
    ['mcp-registry', async (_page, cursor) => {
      const parameters = new URLSearchParams({ limit: String(PAGE_SIZE), version: 'latest' })
      if (cursor) parameters.set('cursor', cursor)
      const value = await cached('mcp-registry:' + cursor, () => json('https://registry.modelcontextprotocol.io/v0.1/servers?' + parameters))
      return {
        items: value.servers.map(({ server }) => row(server.name, server.title || server.name,
          link(server.websiteUrl) ?? link(server.repository?.url) ?? 'https://registry.modelcontextprotocol.io/',
          { subtitle: asText(server.name), description: asText(server.description), detail: asText(server.version) })),
        ...next(value.metadata?.nextCursor, cursor),
      }
    }],
    ['dsh-official', async page => {
      const bundles = await listBundles()
      // Desktop distributions can mark their own bundled integrations as official.
      return pageOf(bundles.filter(item => item.official === true && item.name.startsWith('@deepseek-ai/')).map(item => {
        const status = item.enabled ? '已启用' : item.availability === 'missing' ? '可按需安装' : '可启用'
        return row(item.name, localized(item.meta?.title) || item.name, npm + item.name, {
          subtitle: asText(item.name), description: localized(item.meta?.description) || asText(item.description),
          detail: [status, item.version].filter(Boolean).join(' · '),
        })
      }).filter(Boolean), page)
    }],
    ['dsh-catalog', async page => {
      const items = await cached('dsh-catalog', async () => parseCommunity(await text(COMMUNITY + '/')).map(item => {
        return row(item.path, item.name, COMMUNITY + item.path, {
          subtitle: item.path.slice(3, -1), description: asText(item.description), score: metric(item.downloads),
        })
      }).filter(Boolean))
      return pageOf(items, page)
    }],
    ['dsh-community', page => github('topic:dsh-plugin -org:deepseek-ai archived:false fork:false', page)],
  ])

  return {
    has: key => readers.has(key),
    async list(key, page, cursor) {
      const result = await readers.get(key)(page, cursor)
      return { ...result, items: result.items.filter(Boolean) }
    },
  }
}

function next(value, cursor) {
  return typeof value === 'string' && value && value !== cursor && value.length <= 2048
    ? { more: true, cursor: value }
    : { more: false }
}
