import { createSources } from './sources.js'

export const name = 'dsh-super-star'
export const inject = ['connection']

export function createHandler(options = {}) {
  const sources = createSources(options)
  return async (input, signal) => {
    if (!input || typeof input !== 'object') return { ok: false, message: '榜单请求无效。' }
    const { feed, page = 1, cursor = '', query = '' } = input
    if (!sources.has(feed) || !Number.isSafeInteger(page) || page < 1 || page > 100
      || typeof cursor !== 'string' || cursor.length > 2048 || typeof query !== 'string' || query.length > 100) {
      return { ok: false, message: '榜单搜索或分页参数无效。' }
    }
    try {
      signal?.throwIfAborted()
      const result = await sources.list(feed, page, cursor, query.trim())
      signal?.throwIfAborted()
      return { ok: true, ...result }
    } catch (error) {
      if (signal?.aborted) throw error
      options.onError?.(error)
      return { ok: false, message: '数据源暂时不可用。可以重试，或打开来源页面查看。' }
    }
  }
}

export function apply(ctx) {
  const controller = new AbortController()
  ctx.effect(() => () => controller.abort(), 'Super-Star requests')
  const list = createHandler({
    signal: controller.signal,
    listBundles: () => {
      const manager = ctx.get('pluginManager')
      if (!manager) throw new Error('pluginManager is unavailable for this profile')
      return manager.listBundles()
    },
    onError: error => ctx.logger.warn('Super-Star: %s', error.message),
  })
  ctx.connection.fetch.register({
    path: '/api/dsh-super-star.list',
    methods: ['GET'],
    requestBody: 'buffered',
    async fetch(request) {
      const query = new URL(request.url).searchParams
      const result = await list({
        feed: query.get('feed'),
        page: Number(query.get('page') ?? '1'),
        cursor: query.get('cursor') ?? '',
        query: query.get('q') ?? '',
      }, request.signal)
      return Response.json(result, { headers: { 'cache-control': 'no-store' } })
    },
  })
}
