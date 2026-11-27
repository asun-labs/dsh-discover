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
  assert.equal(route.path, '/api/dsh-super-start.list')
  assert.deepEqual(route.methods, ['GET'])
  const response = await route.fetch(new Request('http://127.0.0.1/api/dsh-super-start.list?feed=dsh-official'))
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal((await response.json()).items[0].title, '@deepseek-ai/dsh-test')
})

test('Star History parses the four views as data without executing the delivered module', () => {
  const result = parseStarHistory('throw Error("never executed")\n' + bundle)
  assert.equal(result.weekly[0].new_stars, 100)
  assert.equal(result.allTime[0].rank_change, -2)
  assert.equal(result.random.length, 20)
  assert.equal(result.period, 'Nov 19, 2026 – Nov 25, 2026')
  assert.deepEqual(result.pyramid, [{ threshold: 100_000, label: '100K+', count: 10 }])
  assert.equal(result.total, 9_000)
  assert.throws(() => parseStarHistory('[]'), /format changed/)
})

test('weekly, random and all-time reuse the deployment snapshot and paginate', async () => {
  const calls = []
  const sources = createSources({ random: () => 0, fetcher: async url => {
    calls.push(url)
    return response(url === asset ? bundle : '<script type="module" src="/assets/index-example.js"></script>')
  } })
  const [first, second, random] = await Promise.all([
    sources.list('weekly', 1, ''), sources.list('weekly', 2, ''), sources.list('random', 1, ''),
  ])
  assert.deepEqual(calls, ['https://www.star-history.com/', asset])
  assert.equal(first.items.length, 12)
  assert.equal(first.more, true)
  assert.equal(second.items.length, 8)
  assert.equal(second.items[0].id, 'sample/repo-12')
  assert.equal(second.more, false)
  assert.equal(random.items.length, 12)
  assert.notEqual(random.items[0].id, first.items[0].id)
  assert.equal((await sources.list('all-time', 1, '')).items[0].score, 1000)
  assert.equal((await sources.list('pyramid', 1, '')).items[0].score, 10)
})

test('GitHub uses full_name, correctly scopes each topic and paginates via the public API', async () => {
  const calls = []
  const handler = createHandler({ fetcher: async value => {
    const url = new URL(value)
    calls.push(url)
    return response({
      total_count: 11,
      items: [{ name: 'repo', full_name: 'sample/repo', stargazers_count: 120, language: 'TypeScript' },
        { full_name: '../../X', name: 'bad' }],
    })
  } })
  for (const [feed, topic] of [['ai', 'ai-agent'], ['mcp-stars', 'mcp-server'], ['dsh-community', 'dsh-plugin']]) {
    const result = await handler({ feed, page: 2 })
    assert.equal(result.ok, true)
    assert.equal(result.more, false)
    assert.deepEqual(result.items.map(item => [item.title, item.href, item.score]), [['repo', 'https://github.com/sample/repo', 120]])
    assert.match(calls.at(-1).searchParams.get('q'), new RegExp('topic:' + topic))
    assert.equal(calls.at(-1).searchParams.get('page'), '2')
    assert.equal(calls.at(-1).searchParams.get('sort'), 'stars')
  }
  assert.match(calls.at(-1).searchParams.get('q'), /-org:deepseek-ai/)
})

test('invalid feed requests and malformed cursors never call a source', async () => {
  const handler = createHandler({ fetcher: () => assert.fail('Unexpected source request') })
  assert.equal((await handler()).ok, false)
  assert.equal((await handler({ feed: '__proto__' })).ok, false)
  assert.equal((await handler({ feed: 'weekly', page: 0 })).ok, false)
  assert.equal((await handler({ feed: 'clawhub', cursor: 'a'.repeat(2049) })).ok, false)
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
  assert.equal(registry.items[0].href, 'https://registry.modelcontextprotocol.io/')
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
      { name: '@deepseek-ai/dsh-test', official: true, enabled: true, version: '1.2.3', meta: { title: { zh: '官方标题', en: 'Official' } } },
      { name: '@agents-anywhere/dsh-bridge-next', official: true, optional: true },
      { name: '@deepseek-ai/dsh-unlisted', optional: true },
      { name: 'community-plugin', official: false },
    ],
  })
  const result = await handler({ feed: 'dsh-official' })
  assert.equal(result.ok, true)
  assert.equal(result.items.length, 1)
  assert.equal(result.items[0].title, '官方标题')
  assert.equal(result.items[0].detail, '已启用 · 1.2.3')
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
