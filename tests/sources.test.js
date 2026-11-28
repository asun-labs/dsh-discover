import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apply, createHandler, inject } from '../src/index.js'
import { createSources } from '../src/sources.js'
import { parseCommunity, parseGlama, parseSkills, parseStarHistory } from '../src/upstream.js'

const asset = 'https://www.star-history.com/assets/index-example.js'
const sample = Array.from({ length: 20 }, (_, i) => ({ name: 'sample/repo-' + i, rank: i + 1, stars_total: 400 - i }))
const weekly = sample.map((item, i) => '{name:"' + item.name + '",new_stars:' + (100 - i) + ',stars_total:' + item.stars_total + ',rank_change:null}')
const bundle = [
  'const all=[{name:"sample/top",stars_total:1000,rank_change:-2}]',
  'const start="Nov 19, 2026",end="Nov 25, 2026",weekly=[' + weekly.join(',') + ']',
  'const tiers=[{threshold:1e5,label:"100K+",count:10},{threshold:1,label:"1+",count:9000}]',
  "const records=JSON.parse('" + JSON.stringify(sample.map(({ name, stars_total, rank }) => ({ name, stars_total, rank }))) + "')",
].join('\n')
const response = value => new Response(typeof value === 'string' ? value : JSON.stringify(value))

test('the host registers one exact route on the DSH owner-authenticated shared channel', async () => {
  assert.deepEqual(inject, ['connection'])
  let route
  apply({
    effect(callback) { assert.equal(typeof callback(), 'function') },
    connection: { fetch: { register(value) { route = value } } },
    get: name => name === 'pluginManager' ? { listBundles: async () => [{ name: '@deepseek-ai/dsh-test', official: true }] } : undefined,
  })
  assert.equal(route.path, '/api/dsh-discover.list')
  assert.deepEqual(route.methods, ['GET'])
  const response = await route.fetch(new Request('http://127.0.0.1/api/dsh-discover.list?feed=dsh-official&q=DSH-TEST'))
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal((await response.json()).items[0].title, '@deepseek-ai/dsh-test')
  const missing = await route.fetch(new Request('http://127.0.0.1/api/dsh-discover.list?feed=dsh-official&q=missing'))
  assert.deepEqual((await missing.json()).items, [])
})

test('Star History parses the four views as data without executing the delivered module', () => {
  const result = parseStarHistory('throw Error("never executed")\n' + bundle)
  assert.equal(result.weekly[0].new_stars, 100)
  assert.equal(result.allTime[0].rank_change, -2)
  assert.equal(result.random.length, 20)
  assert.deepEqual(result.period, [Date.UTC(2026, 10, 19), Date.UTC(2026, 10, 25)])
  assert.deepEqual(result.pyramid, [{ threshold: 100_000, label: '100K+', count: 10 }])
  assert.equal(result.total, 9_000)
  assert.throws(() => parseStarHistory('[]'), /format changed/)
})

test('weekly, random and all-time reuse the deployment snapshot and paginate', async () => {
  const calls = []
  const descriptions = []
  const sources = createSources({ random: () => 0, fetcher: async (url, options) => {
    if (url.startsWith('https://github.com/')) {
      descriptions.push(url)
      assert.equal(options.headers['X-Requested-With'], 'XMLHttpRequest')
      return response('<p itemprop="description">Project &amp; notes.</p>')
    }
    calls.push(url)
    return response(url === asset ? bundle : '<script type="module" src="/assets/index-example.js"></script>')
  } })
  const [first, second, random] = await Promise.all([
    sources.list('weekly', 1, ''), sources.list('weekly', 2, ''), sources.list('random', 1, ''),
  ])
  assert.deepEqual(calls, ['https://www.star-history.com/', asset])
  assert.equal(first.items.length, 12)
  assert.equal(first.items[0].description, 'Project & notes.')
  assert.equal(first.more, true)
  assert.equal(second.items.length, 8)
  assert.equal(second.items[0].id, 'sample/repo-12')
  assert.equal(second.more, false)
  assert.equal(random.items.length, 12)
  assert.notEqual(random.items[0].id, first.items[0].id)
  assert.equal(descriptions.length, 20, 'overlapping pages reuse repository descriptions')
  assert.equal((await sources.list('all-time', 1, '')).items[0].score, 1000)
  assert.equal((await sources.list('pyramid', 1, '')).items[0].score, 10)
  const matches = await sources.list('weekly', 1, '', 'SAMPLE/REPO-19')
  assert.deepEqual(matches.items.map(item => item.id), ['sample/repo-19'])
  assert.equal(matches.more, false)
})

test('GitHub descriptions are requested for the current page and are optional', async () => {
  const requested = []
  const sources = createSources({ fetcher: async url => {
    if (url === asset) return response(bundle)
    if (url.startsWith('https://www.star-history.com/')) return response('<script type="module" src="/assets/index-example.js"></script>')
    requested.push(url)
    if (url.endsWith('/repo-2/hovercard')) return new Response('', { status: 403 })
    return response(url.endsWith('/repo-1/hovercard') ? '<div data-hovercard>Repository without a description</div>'
      : '<p itemprop="description">  An <strong>open-source</strong> project.  </p>')
  } })
  const first = await sources.list('weekly', 1, '')
  assert.equal(requested.length, 12)
  assert(!requested.some(url => url.endsWith('/repo-12/hovercard')))
  assert.equal(first.items[0].description, 'An open-source project.')
  assert.equal(first.items[1].description, '')
  assert.equal(first.items[2].description, '')
  const second = await sources.list('weekly', 2, '')
  assert.equal(second.items[0].description, 'An open-source project.')
  assert.equal(requested.length, 20)
})

test('GitHub uses full_name, correctly scopes each topic and paginates via the public API', async () => {
  const calls = []
  const handler = createHandler({ fetcher: async value => {
    const url = new URL(value)
    calls.push(url)
    return response({
      total_count: 11,
      items: [{ name: 'repo', full_name: 'sample/repo', stargazers_count: 120, language: 'TypeScript', description: 'Public repository.' },
        { full_name: '../../X', name: 'bad' }],
    })
  } })
  for (const [feed, topic] of [['ai', 'ai-agent'], ['mcp-stars', 'mcp-server'], ['dsh-community', 'dsh-plugin']]) {
    const result = await handler({ feed, page: 2, query: 'git topic:override' })
    assert.equal(result.ok, true)
    assert.equal(result.more, false)
    assert.deepEqual(result.items.map(item => [item.title, item.href, item.score]), [['repo', 'https://github.com/sample/repo', 120]])
    assert.match(calls.at(-1).searchParams.get('q'), new RegExp('topic:' + topic))
    assert.match(calls.at(-1).searchParams.get('q'), /in:name,description "git" "topic" "override"$/)
    assert.equal(calls.at(-1).searchParams.get('page'), '2')
    assert.equal(calls.at(-1).searchParams.get('sort'), 'stars')
  }
  assert.match(calls.at(-1).searchParams.get('q'), /-org:deepseek-ai/)
})

test('invalid feed requests and malformed cursors never call a source', async () => {
  const handler = createHandler({ fetcher: () => assert.fail('Unexpected source request') })
  assert.deepEqual(await handler(), { ok: false, code: 'invalidRequest' })
  assert.equal((await handler({ feed: '__proto__' })).ok, false)
  assert.deepEqual(await handler({ feed: 'weekly', page: 0 }), { ok: false, code: 'invalidSearch' })
  assert.equal((await handler({ feed: 'clawhub', cursor: 'a'.repeat(2049) })).ok, false)
  assert.equal((await handler({ feed: 'weekly', query: [] })).ok, false)
  assert.equal((await handler({ feed: 'weekly', query: 'a'.repeat(101) })).ok, false)
})

test('each cursor stays scoped to a fixed endpoint and repeated cursors terminate pagination', async () => {
  const calls = []
  const sources = createSources({ fetcher: async value => {
    const url = new URL(value)
    calls.push(url)
    if (url.hostname === 'clawhub.ai') return response({
      items: [{ ownerHandle: 'owner', slug: 'skill', displayName: 'Example skill', stats: { downloads: 400 } }],
      nextCursor: 'a+&=b',
    })
    return response({
      servers: [{ server: { name: 'io.example/my-mcp', version: '1.1', websiteUrl: 'javascript:doBadThings()' } }],
      metadata: { nextCursor: 'next' },
    })
  } })
  const clawhub = await sources.list('clawhub', 1, '')
  assert.equal(clawhub.items[0].score, 400)
  assert.equal(clawhub.more, true)
  assert.equal((await sources.list('clawhub', 2, clawhub.cursor)).more, false)
  assert.equal(calls[1].searchParams.get('cursor'), 'a+&=b')
  const registry = await sources.list('mcp-registry', 1, '')
  assert.equal(registry.items[0].href, 'https://registry.modelcontextprotocol.io/v0.1/servers/io.example%2Fmy-mcp/versions/latest')
  assert.equal((await sources.list('mcp-registry', 2, registry.cursor)).more, false)
  assert.equal(calls[3].searchParams.get('cursor'), 'next')
})

test('public Skills.sh and attributed Glama documents provide rows in their original order', () => {
  const skill = { source: 'test/owner', skillId: 'example', name: 'Example', installs: 12, weeklyInstalls: [1, 2] }
  const payload = '5:["$","$local",null,{"initialSkills":[' + JSON.stringify(skill) + '],"totalSkills":1}]'
  const html = '<script>self.__next_f.push(' + JSON.stringify([1, payload]) + ')</script>'
  assert.deepEqual(parseSkills(html), [skill])
  assert.deepEqual(parseGlama('<section aria-label="MCP servers matching the search criteria">' +
    '<h2><a href="/mcp/servers/sample/example">Test &amp; example</a></h2></section>' +
    '<h2><a href="/mcp/servers/sample/elsewhere">Outside list</a></h2>'),
  [{ path: '/mcp/servers/sample/example', title: 'Test & example' }])
})

test('the official DSH view reads localized official catalog metadata from the current Host only', async () => {
  const handler = createHandler({
    fetcher: () => assert.fail('The official catalog is local'),
    listBundles: async () => [
      { name: '@deepseek-ai/dsh-test', official: true, enabled: true, version: '1.2.3', meta: {
        title: { 'zh-CN': '官方标题', en: 'Official' }, description: { zh: '示例插件', en: 'Example plugin' },
      } },
      { name: '@agents-anywhere/dsh-bridge-next', official: true, optional: true },
      { name: '@deepseek-ai/dsh-unlisted', optional: true },
      { name: 'community-plugin', official: false },
    ],
  })
  const result = await handler({ feed: 'dsh-official' })
  assert.equal(result.ok, true)
  assert.equal(result.items.length, 1)
  assert.deepEqual(result.items[0].title, { 'zh-cn': '官方标题', zh: '官方标题', en: 'Official' })
  assert.deepEqual(result.items[0].description, { zh: '示例插件', en: 'Example plugin' })
  assert.deepEqual(result.items[0].status, {
    en: 'Enabled', zh: '已启用', ja: '有効', es: 'Activado', fr: 'Activé', de: 'Aktiviert', ru: 'Включён', pt: 'Ativado',
  })
  assert.equal(result.items[0].detail, '1.2.3')
  assert.equal((await handler({ feed: 'dsh-official', query: '官方 ＤＳＨ－ＴＥＳＴ' })).items.length, 1)
  assert.equal((await handler({ feed: 'dsh-official', query: 'Enabled Example' })).items.length, 1)
  assert.equal((await handler({ feed: 'dsh-official', query: 'Aktiviert' })).items.length, 1)
  assert.deepEqual((await handler({ feed: 'dsh-official', query: 'agents-anywhere' })).items, [])
})

test('third-party catalog ranks public records by 30-day downloads and filters official entries', async () => {
  const card = (owner, name, downloads) => '<li class="card" data-dl="' + downloads + '" data-name="' + name + '">' +
    '<h3><a href="/p/' + owner + '/' + name + '/">Plugin</a></h3>' +
    '<a class="desc-link"><p>Plugin &amp; source</p></a></li>'
  const html = '<ol id="dex" data-catalog="/catalog.json">' +
    card('example', 'second', 100) + card('example', 'first', 500) + card('deepseek-ai', 'official', 900) + '</ol>'
  assert.deepEqual(parseCommunity(html).map(item => item.name), ['first', 'second'])
  const sources = createSources({ fetcher: async () => response(html) })
  const { items } = await sources.list('dsh-catalog', 1, '')
  assert.deepEqual(items.map(item => [item.title, item.score]), [['first', 500], ['second', 100]])
  assert.equal(items[0].description, 'Plugin & source')
})

test('Skills.sh and ClawHub search their catalogs and paginate one result set per keyword', async () => {
  const calls = []
  const skills = Array.from({ length: 15 }, (_, i) => ({
    source: 'example/collection', skillId: 'skill-' + i, name: 'Skill ' + i, installs: i, description: 'An agent skill.',
  }))
  const clawhub = {
    source: 'clawhub', ownerHandle: 'owner', slug: 'sample', displayName: 'Sample', downloads: 42, summary: 'A ClawHub skill.',
  }
  const sources = createSources({ fetcher: async value => {
    const url = new URL(value)
    calls.push(url)
    const query = url.searchParams.get('q')
    if (url.hostname === 'www.skills.sh') return response({ skills: query === 'docs' ? skills : [] })
    return response({ results: [clawhub, { ...clawhub, slug: 'different-site', source: 'skills-sh' }] })
  } })
  assert.equal((await sources.list('skills-sh', 1, '', 'docs')).items.length, 12)
  assert.equal((await sources.list('skills-sh', 2, '', 'docs')).items[0].title, 'Skill 12')
  assert.deepEqual((await sources.list('skills-sh', 1, '', 'other')).items, [])
  assert.equal(calls.length, 2)
  assert.equal(calls[0].pathname, '/api/search')
  const matched = await sources.list('clawhub', 1, '', 'sample')
  assert.deepEqual(matched.items.map(({ href, score }) => [href, score]), [['https://clawhub.ai/owner/skills/sample', 42]])
  assert.equal(matched.items[0].description, 'A ClawHub skill.')
  assert.equal(calls[2].pathname, '/api/v1/search')
  assert.equal(calls[2].searchParams.get('nonSuspiciousOnly'), 'true')
})

test('Skills.sh and Glama fill missing descriptions from their own detail pages', async () => {
  const details = []
  const sources = createSources({ fetcher: async value => {
    const url = new URL(value)
    if (url.pathname === '/api/search') return response({ skills: Array.from({ length: 13 }, (_, i) => ({
      source: 'example/collection', skillId: 'skill-' + i, name: 'Skill ' + i,
    })) })
    if (url.pathname === '/mcp/servers') return response('<section aria-label="MCP servers matching the search criteria">' +
      '<h2><a href="/mcp/servers/sample/example">Example MCP</a></h2></section>')
    details.push(value)
    if (url.hostname === 'glama.ai') return response('<meta content="MCP &amp; tools" name="description">')
    return response('<meta name="description" content="Short SEO copy">' +
      '<script type="application/ld+json">{"@type":"SoftwareApplication","description":"Source skill description."}</script>')
  } })
  assert.equal((await sources.list('skills-sh', 1, '', 'skills')).items[0].description, 'Source skill description.')
  assert.equal(details.length, 12)
  assert(!details.some(url => url.endsWith('/skill-12')))
  assert.equal((await sources.list('skills-sh', 1, '', 'skills')).items[0].description, 'Source skill description.')
  assert.equal(details.length, 12)
  assert.equal((await sources.list('glama', 1, '')).items[0].description, 'MCP & tools')
  assert.equal(details.at(-1), 'https://glama.ai/mcp/servers/sample/example')
})

test('Glama and MCP Registry forward search and keep the registry cursor tied to its keyword', async () => {
  const calls = []
  const sources = createSources({ fetcher: async value => {
    const url = new URL(value)
    calls.push(url)
    if (url.hostname === 'glama.ai') {
      return response('<section aria-label="MCP servers matching the search criteria"><p>No results</p></section>')
    }
    return response({
      servers: [{ server: { name: 'example/playwright', title: 'Playwright' } }],
      metadata: { nextCursor: 'cursor-2' },
    })
  } })
  assert.deepEqual((await sources.list('glama', 1, '', 'not-found')).items, [])
  assert.equal(calls[0].searchParams.get('query'), 'not-found')
  const first = await sources.list('mcp-registry', 1, '', 'playwright')
  await sources.list('mcp-registry', 2, first.cursor, 'playwright')
  await sources.list('mcp-registry', 1, '', 'other')
  assert.deepEqual(calls.slice(1).map(url => [url.searchParams.get('search'), url.searchParams.get('cursor')]),
    [['playwright', null], ['playwright', 'cursor-2'], ['other', null]])
})

test('third-party search finds entries beyond the download leaderboard without fabricating metrics', async () => {
  const html = '<script type="application/ld+json">' + JSON.stringify({
    '@type': 'ItemList',
    itemListElement: [
      { name: 'example/leader', url: 'https://github.com/example/leader' },
      { name: 'example/deep-plugin', url: 'https://github.com/example/deep-plugin' },
      { name: 'deepseek-ai/deep-plugin', url: 'https://github.com/deepseek-ai/deep-plugin' },
    ],
  }) + '</script><ol id="dex" data-catalog="/catalog.json">' +
    '<li class="card" data-name="leader" data-dl="100"><h3><a href="/p/example/leader/">Leader</a></h3></li></ol>'
  const sources = createSources({ fetcher: async url => url === 'https://github.com/example/deep-plugin/hovercard'
    ? response('<p itemprop="description">A community plugin.</p>') : response(html) })
  assert.equal((await sources.list('dsh-catalog', 1, '')).items.length, 1)
  const matches = await sources.list('dsh-catalog', 1, '', 'deep-plugin')
  assert.deepEqual(matches.items.map(({ href, score }) => [href, score]), [['https://github.com/example/deep-plugin', undefined]])
  assert.equal(matches.items[0].description, 'A community plugin.')
  assert.equal((await sources.list('dsh-catalog', 1, '', 'leader')).items.length, 1)
})

test('a failed source response can be retried independently', async () => {
  let attempts = 0
  const handler = createHandler({ fetcher: async () => {
    if (++attempts === 1) return new Response('unavailable', { status: 503 })
    return response({ items: [], total_count: 0 })
  } })
  assert.equal((await handler({ feed: 'ai' })).ok, false)
  assert.equal((await handler({ feed: 'ai' })).ok, true)
  assert.equal(attempts, 2)
})
