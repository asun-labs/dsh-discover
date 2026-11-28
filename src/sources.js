import { parseSkills, parseStarHistory, parseGitHubDescription, parsePageDescription, parseGlama, parseCommunity, parseCommunityIndex } from './upstream.js'

const PAGE_SIZE = 12
const CACHE_AGE = 5 * 60_000
const MAX_BYTES = 5 * 1024 * 1024
const STAR_HISTORY = 'https://www.star-history.com'
const SKILLS = 'https://www.skills.sh'
const GLAMA = 'https://glama.ai'
const COMMUNITY = 'https://awesome-dsh-plugin.com'
const MCP_REGISTRY = 'https://registry.modelcontextprotocol.io/v0.1/servers'
const npm = 'https://www.npmjs.com/package/'
const repoPattern = /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i
const skillSourcePattern = /^[\w.-]+(?:\/[\w.-]+)?$/
const bundleStatus = {
  enabled: {
    en: 'Enabled', zh: '已启用', ja: '有効', es: 'Activado', fr: 'Activé', de: 'Aktiviert', ru: 'Включён', pt: 'Ativado',
  },
  available: {
    en: 'Available to enable', zh: '可启用', ja: '有効化できます', es: 'Disponible para activar',
    fr: 'Peut être activé', de: 'Kann aktiviert werden', ru: 'Можно включить', pt: 'Disponível para ativação',
  },
  onDemand: {
    en: 'Install on demand', zh: '可按需安装', ja: '必要に応じてインストール', es: 'Instalación bajo demanda',
    fr: 'Installation à la demande', de: 'Bei Bedarf installieren', ru: 'Установка по запросу', pt: 'Instalação sob demanda',
  },
}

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
  if (id && title && href) return { id, title: localized(title, id, 180), href, ...extra }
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

function matching(items, query) {
  if (!query) return items
  const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  return items.filter(item => {
    const text = [item.id, item.title, item.subtitle, item.description, item.status, item.detail]
      .flatMap(value => typeof value === 'object' && value ? Object.values(value) : [value])
      .join(' ').normalize('NFKC').toLowerCase()
    return words.every(word => text.includes(word))
  })
}

function skillRow(item) {
  const source = asText(item.source)
  const slug = asText(item.skillId)
  if (!skillSourcePattern.test(source) || source.split('/').some(part => part === '.' || part === '..')
    || !slug || slug === '.' || slug === '..') return undefined
  const id = source + '/' + encodeURIComponent(slug)
  return row(id, item.name, SKILLS + '/' + id, {
    subtitle: source, score: metric(item.installs), description: asText(item.description),
  })
}

function clawhubRow(item) {
  const owner = asText(item.ownerHandle)
  const slug = asText(item.slug)
  if (!/^[\w-]+$/.test(owner) || !/^[\w-]+$/.test(slug)) return undefined
  return row(owner + '/' + slug, item.displayName || slug, 'https://clawhub.ai/' + owner + '/skills/' + slug, {
    subtitle: owner, description: asText(item.summary), score: metric(item.downloads ?? item.stats?.downloads),
  })
}

function localized(value, fallback, limit) {
  if (!value || typeof value !== 'object') return asText(value, limit) || fallback
  const translations = Object.fromEntries(Object.entries(value)
    .map(([locale, text]) => [locale.toLowerCase(), asText(text, limit)])
    .filter(([, text]) => text))
  if (!translations.zh && translations['zh-cn']) translations.zh = translations['zh-cn']
  translations.en ||= asText(value.fallback, limit) || fallback
  return translations
}

export function createSources({ fetcher = fetch, signal, listBundles, random = Math.random } = {}) {
  const cache = new Map()
  const descriptionCache = new Map()

  function cached(key, load, storage = cache, limit = 96) {
    const entry = storage.get(key)
    if (entry && (entry.pending || entry.expires > Date.now())) return entry.value
    if (storage.size >= limit) {
      for (const [id, old] of storage) if (!old.pending && old.expires <= Date.now()) storage.delete(id)
      if (storage.size >= limit && !storage.has(key)) return load()
    }
    const next = { pending: true, expires: 0 }
    next.value = Promise.resolve().then(load).then(value => {
      next.pending = false
      next.expires = Date.now() + CACHE_AGE
      return value
    }, error => {
      if (storage.get(key) === next) storage.delete(key)
      throw error
    })
    storage.set(key, next)
    return next.value
  }

  async function text(url, accept = 'text/html,application/javascript', { timeoutMs = 12_000, headers } = {}) {
    const timeout = AbortSignal.timeout(timeoutMs)
    const response = await fetcher(url, {
      redirect: 'error',
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      headers: { Accept: accept, 'User-Agent': 'dsh-discover/0.7', ...headers },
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
      return data
    })
  }

  async function github(scope, page, query) {
    const words = query.match(/[\p{L}\p{N}_.-]+/gu)
    if (query && !words) return { items: [], more: false }
    const qualifiers = words?.map(word => '"' + word + '"').join(' ')
    const githubQuery = qualifiers ? scope + ' in:name,description ' + qualifiers : scope
    const perPage = 10
    const parameters = new URLSearchParams({ q: githubQuery, sort: 'stars', order: 'desc', per_page: String(perPage), page: String(page) })
    const value = await cached('github:' + parameters, () => json('https://api.github.com/search/repositories?' + parameters))
    return {
      items: repos(value.items),
      more: page * perPage < Math.min(value.total_count, 1000),
    }
  }

  async function addDescription(item, feed) {
    if (item.description) return item
    const url = new URL(item.href)
    const repo = url.pathname.slice(1).replace(/\/$/, '')
    const github = url.origin === 'https://github.com' && repoPattern.test(repo) && !/\/\.{1,2}$/.test(repo)
    if (!github && feed !== 'skills-sh' && feed !== 'glama'
      && !(feed === 'dsh-catalog' && url.origin === COMMUNITY)) return item
    const address = github ? 'https://github.com/' + repo.toLowerCase() + '/hovercard' : item.href
    try {
      const description = await cached(address, async () => {
        const body = await text(address, 'text/html', {
          timeoutMs: 3_500, headers: github ? { 'X-Requested-With': 'XMLHttpRequest' } : undefined,
        })
        return asText(github ? parseGitHubDescription(body) : parsePageDescription(body))
      }, descriptionCache, 512)
      return description ? { ...item, description } : item
    } catch {
      // An unavailable description does not fail the rankings page.
      return item
    }
  }

  function ranked(field) {
    return async (page, _cursor, query) => {
      const data = await starData()
      const repositories = field === 'random' && !query ? data.random.slice(0, 20) : data[field]
      const items = field === 'pyramid' ? data.pyramid.map(item => {
        return row(item.label, item.label, STAR_HISTORY + '/', {
          score: item.count, threshold: item.threshold, percent: data.total ? item.count / data.total : undefined,
        })
      }) : repos(repositories, field === 'weekly')
      return pageOf(matching(items.filter(Boolean), query), page, field === 'weekly' ? { period: data.period } : {})
    }
  }

  async function communityRows(includeIndex) {
    const html = await cached('community-page', () => text(COMMUNITY + '/'))
    return cached('community-rows:' + includeIndex, () => {
      const leaders = parseCommunity(html).map(item => row(item.path, item.name, COMMUNITY + item.path, {
        subtitle: item.path.slice(3, -1), description: asText(item.description), score: metric(item.downloads),
      })).filter(Boolean)
      if (!includeIndex) return leaders
      const seen = new Set(leaders.map(item => item.subtitle.toLowerCase()))
      const index = parseCommunityIndex(html).flatMap(item => {
        const id = asText(item.name)
        const href = link(item.url)
        if (!id || seen.has(id.toLowerCase()) || !href?.startsWith('https://github.com/')
          || href.toLowerCase().startsWith('https://github.com/deepseek-ai/')) return []
        seen.add(id.toLowerCase())
        return [row(id, id.split('/').at(-1), href, { subtitle: id, description: asText(item.description) })]
      })
      return [...leaders, ...index]
    })
  }

  const readers = new Map([
    ['weekly', ranked('weekly')],
    ['all-time', ranked('allTime')],
    ['random', ranked('random')],
    ['pyramid', ranked('pyramid')],
    ['ai', (page, _cursor, query) => github('topic:ai-agent stars:>50 archived:false fork:false', page, query)],
    ['skills-sh', async (page, _cursor, query) => {
      const items = await cached('skills-sh:' + query, async () => {
        const params = new URLSearchParams({ q: query, limit: '100' })
        const results = query ? (await json(SKILLS + '/api/search?' + params)).skills : parseSkills(await text(SKILLS + '/'))
        return results.map(skillRow).filter(Boolean)
      })
      return pageOf(items, page)
    }],
    ['clawhub', async (page, cursor, query) => {
      if (query) {
        const params = new URLSearchParams({ q: query, limit: '100', nonSuspiciousOnly: 'true' })
        const items = await cached('clawhub-search:' + query, async () => {
          const { results } = await json('https://clawhub.ai/api/v1/search?' + params)
          return results.filter(item => item.source === 'clawhub').map(clawhubRow).filter(Boolean)
        })
        return pageOf(items, page)
      }
      const parameters = new URLSearchParams({ sort: 'downloads', limit: String(PAGE_SIZE), nonSuspiciousOnly: 'true' })
      if (cursor) parameters.set('cursor', cursor)
      const value = await cached('clawhub:' + cursor, () => json('https://clawhub.ai/api/v1/skills?' + parameters))
      return {
        items: value.items.map(clawhubRow),
        ...next(value.nextCursor, cursor),
      }
    }],
    ['mcp-stars', (page, _cursor, query) => github('topic:mcp-server stars:>10 archived:false fork:false', page, query)],
    ['glama', async (page, _cursor, query) => {
      const suffix = query ? '?' + new URLSearchParams({ query }) : ''
      const items = await cached('glama:' + query, async () => {
        const listings = parseGlama(await text(GLAMA + '/mcp/servers' + suffix))
        if (!listings.length && !query) throw new Error('Glama directory returned no listings')
        return listings.map(item => row(item.path, item.title, GLAMA + item.path, {
          subtitle: item.path.slice('/mcp/servers/'.length),
        }))
      })
      return pageOf(items, page)
    }],
    ['mcp-registry', async (_page, cursor, query) => {
      const parameters = new URLSearchParams({ limit: String(PAGE_SIZE), version: 'latest' })
      if (query) parameters.set('search', query)
      if (cursor) parameters.set('cursor', cursor)
      const value = await cached('mcp-registry:' + parameters, () => json(MCP_REGISTRY + '?' + parameters))
      return {
        items: value.servers.map(({ server }) => row(server.name, server.title || server.name,
          link(server.websiteUrl) ?? link(server.repository?.url) ?? MCP_REGISTRY + '/' + encodeURIComponent(server.name) + '/versions/latest',
          { subtitle: asText(server.name), description: asText(server.description), detail: asText(server.version) })),
        ...next(value.metadata?.nextCursor, cursor),
      }
    }],
    ['dsh-official', async (page, _cursor, query) => {
      const bundles = await listBundles()
      // Desktop distributions can mark their own bundled integrations as official.
      const items = bundles.filter(item => item.official === true && item.name.startsWith('@deepseek-ai/')).map(item => {
        const status = item.enabled ? 'enabled' : item.availability === 'missing' ? 'onDemand' : 'available'
        return row(item.name, item.meta?.title || item.name, npm + item.name, {
          subtitle: asText(item.name), description: localized(item.meta?.description, asText(item.description)),
          status: bundleStatus[status], detail: asText(item.version),
        })
      }).filter(Boolean)
      return pageOf(matching(items, query), page)
    }],
    ['dsh-catalog', async (page, _cursor, query) => pageOf(matching(await communityRows(Boolean(query)), query), page)],
    ['dsh-community', (page, _cursor, query) => github('topic:dsh-plugin -org:deepseek-ai archived:false fork:false', page, query)],
  ])

  return {
    has: key => readers.has(key),
    async list(key, page, cursor, query = '') {
      const result = await readers.get(key)(page, cursor, query)
      const items = await Promise.all(result.items.filter(Boolean).map(item => addDescription(item, key)))
      return { ...result, items }
    },
  }
}

function next(value, cursor) {
  return typeof value === 'string' && value && value !== cursor && value.length <= 2048
    ? { more: true, cursor: value }
    : { more: false }
}
