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
  let snapshot = { active: 'en' }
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
          useState: initial => [initial],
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
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'layout', 'locale'])
  assert(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  plugin.apply({
    effect: callback => effects.push(callback()),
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
    },
    slots: {
      inject: (_name, callback) => effects.push(callback()),
      register(options, component) {
        records.push({ options, component })
        return () => records.pop()
      },
    },
  })
  assert.equal(records[0].options.key, 'dsh-super-star')
  assert.equal(records[0].options.name, 'main')
  assert.equal(records[1].options.name, 'sidebar.panellist')
  assert.equal(records[1].options.label, 'Super-Star')
  assert.equal(style.dataset.plugin, manifest.name)
  const locales = ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']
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
    assert.equal(meta.title, 'Super-Star')
    assert(meta.description.trim(), locale)
  }
  const payload = { feed: 'weekly', page: 2, cursor: 'a&b', query: '终端 git' }
  const signal = new AbortController().signal
  const { component } = records[0]
  const result = await component().props.load(payload, signal)
  assert.equal(result.ok, true)
  assert.deepEqual(calls, [['api/dsh-super-star.list?feed=weekly&page=2&cursor=a%26b&q=%E7%BB%88%E7%AB%AF+git', signal]])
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
  for (const dispose of effects.reverse()) dispose()
  assert.equal(records.length, 0)
  assert.equal(styles.length, 0)
  assert.deepEqual(translations, {})
})
