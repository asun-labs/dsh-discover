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
        return { createElement: (type, props) => ({ type, props }) }
      })
    } } },
    document: {
      createElement: () => style,
      head: { append: value => styles.push(value) },
    },
  })
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'layout'])
  plugin.apply({
    effect: callback => effects.push(callback()),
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
  const payload = { feed: 'weekly', page: 2, cursor: 'a&b', query: '终端 git' }
  const signal = new AbortController().signal
  const result = await records[0].component().props.load(payload, signal)
  assert.equal(result.ok, true)
  assert.deepEqual(calls, [['api/dsh-super-star.list?feed=weekly&page=2&cursor=a%26b&q=%E7%BB%88%E7%AB%AF+git', signal]])
  for (const dispose of effects.reverse()) dispose()
  assert.equal(records.length, 0)
  assert.equal(styles.length, 0)
})
