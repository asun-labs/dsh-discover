const repo = '[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+'
const change = '(-?\\d+|null)'

function rowsBetween(source, pattern, read) {
  const array = new RegExp('\\[\\s*(' + pattern.source + '(?:\\s*,\\s*' + pattern.source + ')*)\\s*\\]').exec(source)
  if (!array) throw new Error('Star History leaderboard format changed')
  return { items: Array.from(array[1].matchAll(pattern), read), index: array.index }
}

export function parseStarHistory(source) {
  const weekly = rowsBetween(source,
    new RegExp('\\{name:"(' + repo + ')",new_stars:(\\d+),stars_total:(\\d+),rank_change:' + change + '\\}', 'g'),
    ([, name, newStars, total, rank]) => ({
      name, new_stars: Number(newStars), stars_total: Number(total), rank_change: rank === 'null' ? null : Number(rank),
    }))
  const allTime = rowsBetween(source,
    new RegExp('\\{name:"(' + repo + ')",stars_total:(\\d+),rank_change:' + change + '\\}', 'g'),
    ([, name, total, rank]) => ({ name, stars_total: Number(total), rank_change: rank === 'null' ? null : Number(rank) }))
  const tiers = rowsBetween(source, /\{threshold:(\d+(?:e[+-]?\d+)?),label:"([\d.KM]+\+)",count:(\d+)\}/g,
    ([, threshold, label, count]) => ({ threshold: Number(threshold), label, count: Number(count) }))
  const raw = source.match(/JSON\.parse\('\[({\"name\":\"[\w./-]+\",\"stars_total\":\d+,\"rank\":\d+}(?:,{\"name\":\"[\w./-]+\",\"stars_total\":\d+,\"rank\":\d+})*)\]'\)/)?.[1]
  if (!raw) throw new Error('Star History random selection format changed')
  const dates = source.slice(Math.max(0, weekly.index - 125), weekly.index)
    .match(/[A-Z][a-z]{2} \d{1,2}, \d{4}/g)?.slice(-2)
  const [start, end] = dates?.map(date => Date.parse(date + ' UTC')) ?? []
  return {
    weekly: weekly.items, allTime: allTime.items, random: JSON.parse('[' + raw + ']'),
    pyramid: tiers.items.filter(item => item.threshold > 1),
    total: tiers.items.find(item => item.threshold === 1)?.count,
    period: Number.isFinite(start) && Number.isFinite(end) && start <= end ? [start, end] : undefined,
  }
}

export function parseSkills(html) {
  // The public leaderboard sends its initial rows in a serialized React payload.
  for (const [, script] of html.matchAll(/<script>self\.__next_f\.push\((\[1,"(?:[^"\\]|\\.)*"\])\)<\/script>/g)) {
    const payload = JSON.parse(script)[1]
    const match = payload.match(/"initialSkills":(\[.*?\]),"(?:totalSkills|allTimeTotal)"/s)
    if (!match) continue
    const items = JSON.parse(match[1])
    if (Array.isArray(items) && items.length) return items.filter(item => typeof item.name === 'string'
      && typeof item.skillId === 'string' && /^[\w.-]+(?:\/[\w.-]+)?$/.test(item.source))
  }
  throw new Error('Skills.sh leaderboard format changed')
}

export function parseGitHubDescription(html) {
  const about = html.match(/<p\b[^>]*\sitemprop=["']description["'][^>]*>([\s\S]*?)<\/p>/i)?.[1]
  return about ? decodeTitle(about.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')) : ''
}

export function parsePageDescription(html) {
  const headEnd = html.indexOf('</head>')
  const head = headEnd < 0 ? html : html.slice(0, headEnd)
  for (const [, json] of head.matchAll(/<script\b[^>]*\stype="application\/ld\+json"[^>]*>([^<]+)<\/script>/g)) {
    try {
      const data = JSON.parse(json)
      if (data?.['@type'] === 'SoftwareApplication' && typeof data.description === 'string' && data.description.trim()) {
        return data.description.trim()
      }
    } catch {
      // A malformed structured block can still have a usable meta description.
    }
  }
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    if (!/\s(?:name=["']description["']|property=["']og:description["'])/i.test(tag)) continue
    const content = tag.match(/\scontent=(?:"([^"]*)"|'([^']*)')/i)
    if (content) return decodeTitle(content[1] ?? content[2])
  }
  return ''
}

export function parseGlama(html) {
  const start = html.indexOf('aria-label="MCP servers matching the search criteria"')
  const end = html.indexOf('</section>', start)
  if (start < 0 || end < 0) throw new Error('Glama directory format changed')
  const listings = html.slice(start, end)
  const items = [...listings.matchAll(/<h2\b[^>]*>\s*<a\b[^>]*href="(\/mcp\/servers\/[\w.-]+\/[\w.-]+)"[^>]*>([^<]+)<\/a>/g)]
    .map(([, path, title]) => ({ path, title: decodeTitle(title) }))
  return items
}

export function parseCommunityIndex(html) {
  for (const [, script] of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
    const data = JSON.parse(script)
    if (data['@type'] === 'ItemList' && Array.isArray(data.itemListElement)) return data.itemListElement
  }
  throw new Error('Awesome DSH Plugin search index format changed')
}

export function parseCommunity(html) {
  const start = html.indexOf('id="dex" data-catalog=')
  const end = html.indexOf('</ol>', start)
  if (start < 0 || end < 0) throw new Error('Awesome DSH Plugin catalog format changed')
  const items = []
  for (const [, attributes, body] of html.slice(start, end).matchAll(/<li class="card"([^>]*)>([\s\S]*?)<\/li>/g)) {
    const path = body.match(/<h3>\s*<a href="(\/p\/[\w.-]+\/[\w.-]+\/)"/)?.[1]
    const name = attributes.match(/\bdata-name="([^"]+)"/)?.[1]
    const downloads = attributes.match(/\bdata-dl="(\d+)"/)?.[1]
    if (!path || !name || downloads === undefined || path.toLowerCase().startsWith('/p/deepseek-ai/')) continue
    const description = body.match(/class="desc-link"[^>]*><p>([^<]*)<\/p>/)?.[1]
    items.push({ path, name: decodeTitle(name), downloads: Number(downloads), description: decodeTitle(description ?? '') })
  }
  if (!items.length) throw new Error('Awesome DSH Plugin catalog returned no listings')
  return items.sort((a, b) => b.downloads - a.downloads)
}

function decodeTitle(text) {
  const characters = { amp: '&', quot: '"', apos: "'", '#x27': "'", '#39': "'", lt: '<', gt: '>' }
  return text.replace(/&(#x27|#39|amp|quot|apos|lt|gt);/g, (_, entity) => characters[entity]).trim()
}
