import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import manifest from '../package.json' with { type: 'json' }

const root = process.env.DSH_HOST_ROOT

test('DSH shared Fetch channel grants the owner access and unregisters on disposal', { skip: !root }, async t => {
  const host = createRequire(resolve(root, 'package.json'))
  const load = name => import(pathToFileURL(host.resolve('@deepseek-ai/' + name)).href)
  const boot = await load('dsh-app-boot')
  assert.equal(boot.evaluatePluginCompatibility(manifest), undefined)
  t.diagnostic('DSH ' + boot.getDshRuntimeVersion())
  const { Context } = await load('cordis')
  const ctx = new Context()
  t.after(() => ctx.fiber.dispose())
  await ctx.plugin(await load('dsh-client-connection')).await()
  ctx.provide('pluginManager', { listBundles: async () => [{ name: '@deepseek-ai/dsh-test', official: true }] })
  const plugin = ctx.plugin(await import('../src/index.js'))
  await plugin.await()
  const channel = ctx.connection.createSharedFetchHandler('/api')
  const request = new Request('http://localhost/api/dsh-discover.list?feed=dsh-official')
  const query = kind => channel.fetch(request, { principal: { kind } })
  assert.equal((await query('guest')).status, 403)
  const response = await query('owner')
  assert.equal(response.status, 200)
  assert.equal((await response.json()).items[0].title, '@deepseek-ai/dsh-test')
  await plugin.dispose()
  assert.equal((await query('owner')).status, 404)
})
