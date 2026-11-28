import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

test('client entry registers DSH slots, reads the shared API route and disposes styles', async () => {
  let plugin
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)))
  const source = readFileSync(new URL(manifest.exports['./client'], new URL('../', import.meta.url)), 'utf8')
  const style = { dataset: {}, remove() { styles.pop() } }
  const styles = [], effects = [], records = [], calls = []
  const drafts = []
  let snapshot = { active: 'en' }
  let rankingItems = []
  let selectedTab
  const translations = {}
  runInNewContext(source, {
    URLSearchParams,
    async fetch(path, { signal }) {
      calls.push([path, signal])
      return Response.json({ ok: true, items: [], more: false })
    },
    window: { __ModuleLoader__: { load({ id, factory }) {
      assert.equal(id, manifest.name)
      plugin = factory(id => {
        assert.equal(id, 'react')
        return {
          createElement: (type, props, ...children) => ({ type, props, children }),
          useMemo: callback => callback(),
          useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
          useState(initial) {
            if (initial?.feeds) return [selectedTab ?? initial, value => { selectedTab = value }]
            if (Array.isArray(initial?.items)) return [{ ...initial, items: rankingItems, loading: false, more: false }]
            return [initial]
          },
          useRef: () => ({}),
          useEffect: () => {},
        }
      })
    } } },
    document: {
      createElement: () => style,
      head: { append: value => styles.push(value) },
    },
  })
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'layout', 'locale', 'uiWorkspace'])
  assert(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  assert(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-workspace'))
  plugin.apply({
    effect: callback => effects.push(callback()),
    uiWorkspace: {
      startSession(workspace, { prompt, whenDraftExists }) {
        drafts.push({ workspace, prompt, whenDraftExists })
      },
    },
    locale: {
      register(namespace, locale, dictionary) {
        assert.equal(namespace, manifest.name)
        translations[locale] = dictionary
        return () => { delete translations[locale] }
      },
      bind(namespace) {
        assert.equal(namespace, manifest.name)
        return (key, params = {}) => (translations[snapshot.active]?.[key] ?? translations.en[key])
          .replace(/\{(\w+)\}/g, (_, name) => params[name])
      },
      subscribe() {},
      getSnapshot: () => snapshot,
      resolveText: value => typeof value === 'string' ? value : value[snapshot.active] ?? value.en,
    },
    slots: {
      inject: (_name, callback) => effects.push(callback()),
      register(options, component) {
        records.push({ options, component })
        return () => records.pop()
      },
    },
  })
  assert.equal(records[0].options.key, 'dsh-discover')
  assert.equal(records[0].options.name, 'main')
  assert.equal(records[1].options.name, 'sidebar.panellist')
  assert.equal(records[1].options.id, 'dsh-discover')
  assert.equal(style.dataset.plugin, manifest.name)
  const locales = ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']
  const sidebarLabels = {
    de: 'Entdecken', en: 'Discover', es: 'Descubrir', fr: 'Découvrir',
    ja: 'ランキング探索', pt: 'Descobrir', ru: 'Обзор', zh: '发现榜单',
  }
  assert.deepEqual(Object.keys(translations).sort(), locales)
  const placeholders = text => (text.match(/\{\w+\}/g) ?? []).sort()
  for (const locale of locales) {
    const dictionary = translations[locale]
    assert.deepEqual(Object.keys(dictionary).sort(), Object.keys(translations.en).sort(), locale)
    for (const [key, original] of Object.entries(translations.en)) {
      assert(dictionary[key].trim(), locale + ':' + key)
      assert.deepEqual(placeholders(dictionary[key]), placeholders(original), locale + ':' + key)
    }
    const { meta } = JSON.parse(readFileSync(new URL('../locale/' + locale + '.json', import.meta.url)))
    assert.equal(meta.title, 'DSH Discover')
    assert(meta.description.trim(), locale)
    snapshot = { active: locale }
    assert.equal(records[1].options.label(), sidebarLabels[locale])
  }
  const payload = { feed: 'weekly', page: 2, cursor: 'a&b', query: '终端 git' }
  const signal = new AbortController().signal
  const { component } = records[0]
  const result = await component().props.load(payload, signal)
  assert.equal(result.ok, true)
  assert.deepEqual(calls, [['api/dsh-discover.list?feed=weekly&page=2&cursor=a%26b&q=%E7%BB%88%E7%AB%AF+git', signal]])
  const weeklySearch = {
    de: 'In „Woche“ suchen…',
    en: 'Search Weekly…',
    es: 'Buscar en Semanal…',
    fr: 'Rechercher dans Hebdomadaire…',
    ja: '週間を検索…',
    pt: 'Buscar em Semanal…',
    ru: 'Поиск по списку «За неделю»…',
    zh: '搜索周榜…',
    it: 'Search Weekly…',
  }
  for (const [active, placeholder] of Object.entries(weeklySearch)) {
    snapshot = { active }
    const panel = component()
    const search = panel.type(panel.props).children[0].children[2]
    assert.equal(search.children[0].props.placeholder, placeholder)
    if (active === 'pt') assert.equal(panel.props.i18n.number.resolvedOptions().locale, 'pt-BR')
  }
  snapshot = { active: 'zh' }
  const panel = component()
  assert.equal(panel.type(panel.props).children[0].children[0].children[1], 'DSH Discover')
  const tabButtons = panel.type(panel.props).children[0].children[1].children[0]
  const entries = [
    { title: 'project', repo: 'example/project', href: 'https://github.com/example/project', description: 'A public project.' },
    { title: 'Example skill', href: 'https://www.skills.sh/example/skills/example', description: 'A skill.' },
    { title: 'Example MCP', href: 'https://glama.ai/mcp/servers/example/mcp', description: 'An MCP server.' },
    { title: { en: 'Official plugin', zh: '官方插件示例' }, href: 'https://www.npmjs.com/package/@deepseek-ai/dsh-example',
      description: { en: 'Official description.', zh: '官方插件简介。' } },
    { title: 'Community plugin', href: 'https://awesome-dsh-plugin.com/p/example/plugin/' },
  ]
  for (const [index, entry] of entries.entries()) {
    tabButtons[index].props.onClick()
    rankingItems = [{ ...entry, id: entry.href }]
    const main = panel.type(panel.props).children[1].children[0].children[1]
    assert.equal(main.children.length, 1)
    const ranking = main.children[0]
    const row = ranking.type(ranking.props).children[1].children[0][0]
    const [, item, , button] = row.type(row.props).children
    assert.equal(item.children[1].children[0], entry.description?.zh ?? entry.description ?? '暂无简介')
    assert.equal(button.children[0], '+')
    assert.equal(button.props.title, '在新会话中了解 ' + (entry.repo ?? entry.title.zh ?? entry.title))
    button.props.onClick()
  }
  assert.deepEqual(drafts, entries.map(entry => ({
    workspace: undefined, prompt: entry.href + '\n\n帮我了解下这个功能。', whenDraftExists: 'append',
  })))
  for (const dispose of effects.reverse()) dispose()
  assert.equal(records.length, 0)
  assert.equal(styles.length, 0)
  assert.deepEqual(translations, {})
})
