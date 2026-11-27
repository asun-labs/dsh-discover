window.__ModuleLoader__.load({
  id: 'dsh-super-star',
  factory(require) {
    const { createElement: h, useEffect, useRef, useState } = require('react')
    const home = 'https://www.star-history.com/'
    const number = new Intl.NumberFormat('zh-CN')
    const tabs = [
      { id: 'github', label: 'GitHub Star', feeds: [
        { id: 'weekly', label: '周榜', title: '本周 Star 增长', source: 'Star History', url: home, unit: '新增 Star' },
        { id: 'all-time', label: '总榜', title: '历史 Star 总榜', source: 'Star History', url: home, unit: 'Star' },
        { id: 'random', label: '随机', title: '随机发现开源仓库', source: 'Star History', url: home, unit: 'Star' },
        { id: 'pyramid', label: '金字塔', title: 'GitHub Star 金字塔', source: 'Star History', url: home, unit: '仓库', note: '按累计 Star 门槛统计 GitHub 仓库。' },
        { id: 'ai', label: 'AI / Agent', title: 'AI / Agent 开源项目', source: 'GitHub', url: 'https://github.com/topics/ai-agent', unit: 'Star', note: '按 GitHub AI Agent 主题的累计 Star 排序。' },
      ] },
      { id: 'skills', label: 'Skill 排行', feeds: [
        { id: 'skills-sh', label: 'Skills.sh', title: 'Skills.sh 安装榜', source: 'Skills.sh', url: 'https://www.skills.sh/', unit: '安装', note: '按 Skills.sh 的累计安装量排列，展示其公开榜单可读取的条目。' },
        { id: 'clawhub', label: 'ClawHub', title: 'ClawHub 下载榜', source: 'ClawHub', url: 'https://clawhub.ai/skills?sort=downloads', unit: '下载' },
      ] },
      { id: 'mcp', label: 'MCP 排行', feeds: [
        { id: 'mcp-stars', label: 'GitHub Stars', title: 'MCP 项目 Star 榜', source: 'GitHub', url: 'https://github.com/topics/mcp-server', unit: 'Star' },
        { id: 'glama', label: 'Glama', title: 'Glama 热门 MCP', source: 'Glama', url: 'https://glama.ai/mcp/servers', note: '按 Glama 热门列表的公开顺序展示。' },
        { id: 'mcp-registry', label: '官方注册表', title: 'MCP 官方注册表', source: 'MCP Registry', url: 'https://registry.modelcontextprotocol.io/', note: '官方注册表目录，按来源顺序显示。' },
      ] },
      { id: 'official', label: 'DSH 的官方插件', feeds: [
        { id: 'dsh-official', label: '官方插件', title: 'DSH 的官方插件', source: 'DeepSeek Harness', url: 'https://github.com/deepseek-ai/deepseek-harness', note: '从当前 DSH 的官方插件清单读取。' },
      ] },
      { id: 'community', label: 'DSH 第三方插件', feeds: [
        { id: 'dsh-catalog', label: '下载排行', title: 'DSH 第三方插件', source: 'Awesome DSH Plugin', url: 'https://awesome-dsh-plugin.com/', unit: '近 30 天下载', note: '按社区目录公开条目的近 30 天下载量排序。' },
        { id: 'dsh-community', label: 'GitHub Stars', title: 'DSH 插件 Star 榜', source: 'GitHub', url: 'https://github.com/topics/dsh-plugin', unit: 'Star', note: '按 GitHub dsh-plugin 主题的累计 Star 排序。' },
      ] },
    ]

    function external(href, text, props = {}) {
      return h('a', { href, target: '_blank', rel: 'noopener noreferrer', ...props }, text)
    }

    function icon({ size = 20 } = {}) {
      return h('span', { style: { fontSize: size, lineHeight: 1 }, 'aria-hidden': true }, '✦')
    }

    function repository(input) {
      const value = input.trim().replace(/^https:\/\/github\.com\//i, '').replace(/\/$/, '').replace(/\.git$/i, '')
      if (/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i.test(value) && !/\/\.{1,2}$/.test(value)) return value
    }

    function Comparison({ entries, add, remove }) {
      const [query, setQuery] = useState('')
      const [mode, setMode] = useState('date')
      const [error, setError] = useState('')
      const [failed, setFailed] = useState('')
      const chart = entries.length ? 'https://api.star-history.com/svg?' + new URLSearchParams({
        repos: entries.join(','), type: mode,
      }) : ''
      const fullView = home + '#' + entries.join('&') + '&' + (mode === 'date' ? 'Date' : 'Timeline')
      function submit(event) {
        event.preventDefault()
        const value = repository(query)
        if (!value) {
          setError('请输入 owner/repo 或完整的 GitHub 仓库地址。')
          return
        }
        if (!add(value)) {
          setError('最多比较 5 个 GitHub 仓库。')
          return
        }
        setError('')
        setQuery('')
      }
      return h('section', { className: 'sstar-compare', 'aria-label': 'GitHub Star 历史' },
        h('h2', null, 'GitHub Star 历史'),
        h('form', { onSubmit: submit, className: 'sstar-form' },
          h('input', { type: 'search', value: query, onChange: event => setQuery(event.target.value),
            'aria-label': 'GitHub 仓库', placeholder: 'owner/repo 或 GitHub 仓库 URL', maxLength: 190 }),
          h('button', { type: 'submit', className: 'sstar-primary' }, '查看曲线'),
        ),
        error && h('p', { role: 'alert', className: 'sstar-error' }, error),
        entries.length > 0 && h('div', { className: 'sstar-comparison' },
          h('div', { className: 'sstar-repos' }, entries.map(value =>
            h('button', { key: value, type: 'button', onClick: () => remove(value), 'aria-label': '移除 ' + value }, value + ' ×'))),
          h('div', { className: 'sstar-chart-controls' },
            h('button', { type: 'button', 'aria-pressed': mode === 'date', onClick: () => setMode('date') }, '按日期'),
            h('button', { type: 'button', 'aria-pressed': mode === 'timeline', onClick: () => setMode('timeline') }, '按仓库年龄'),
            external(fullView, '在 Star History 打开 ↗'),
          ),
          chart === failed
            ? h('p', { role: 'status', className: 'sstar-error' }, '曲线暂时不可用，可在 Star History 打开。 ',
              h('button', { type: 'button', onClick: () => setFailed('') }, '重试曲线'))
            : h('img', { key: chart, src: chart, alt: entries.join('、') + ' 的 GitHub Star 历史曲线',
              loading: 'lazy', referrerPolicy: 'no-referrer', onError: () => setFailed(chart) }),
        ),
      )
    }

    function RankRow({ item, rank, feed, toggleRepo, compared, disabled }) {
      const delta = item.rankChange
      return h('li', { className: 'sstar-row' + (item.percent === undefined ? '' : ' sstar-tier') },
        h('span', { className: 'sstar-index', 'aria-hidden': true }, String(rank).padStart(2, '0')),
        h('div', { className: 'sstar-item' },
          external(item.href, item.title, { className: 'sstar-item-title' }),
          item.subtitle && h('div', { className: 'sstar-subtitle' }, item.subtitle),
          item.description && h('p', null, item.description),
          item.percent !== undefined && h('div', { className: 'sstar-band', role: 'meter', 'aria-label': '占样本比例',
            'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': item.percent * 100 },
            h('span', { style: { width: Math.min(100, Math.sqrt(item.percent) * 100) + '%' } })),
        ),
        h('div', { className: 'sstar-numbers' },
          item.score !== undefined && h('strong', null, (feed.id === 'weekly' ? '+' : '') + number.format(item.score)),
          item.score !== undefined && h('small', null, feed.unit),
          item.detail && h('small', null, item.detail),
          delta && (feed.id === 'weekly' || feed.id === 'all-time')
            ? h('small', { className: delta > 0 ? 'sstar-up' : 'sstar-down' },
              (delta > 0 ? '↑' : '↓') + Math.abs(delta)) : null,
        ),
        toggleRepo && item.repo && h('button', { type: 'button', className: 'sstar-compact',
          'aria-pressed': compared, 'aria-label': (compared ? '移除比较 ' : '加入比较 ') + item.repo,
          title: disabled ? '最多比较 5 个 GitHub 仓库' : undefined,
          disabled, onClick: () => toggleRepo(item.repo) }, compared ? '✓' : '+'),
      )
    }

    function Ranking({ feed, query, scroll, load, entries, toggleRepo }) {
      const [state, setState] = useState({ items: [], loading: true, more: true, error: '' })
      const next = useRef({ page: 1, cursor: '' })
      const active = useRef()
      const sentinel = useRef(null)

      async function request() {
        if (active.current || !next.current) return
        const controller = new AbortController()
        active.current = controller
        setState(value => ({ ...value, loading: true, error: '' }))
        try {
          const { page, cursor } = next.current
          const data = await load({ feed: feed.id, page, cursor, query }, controller.signal)
          if (controller.signal.aborted) return
          if (!data.ok) throw new Error(data.message)
          next.current = data.more && page < 100 ? { page: page + 1, cursor: data.cursor ?? '' } : undefined
          setState(value => {
            const ids = new Set(value.items.map(item => item.id))
            const unique = data.items.filter(item => {
              if (ids.has(item.id)) return false
              ids.add(item.id)
              return true
            })
            return { items: [...value.items, ...unique], loading: false, error: '', more: !!next.current, period: data.period ?? value.period }
          })
        } catch (error) {
          if (!controller.signal.aborted) setState(value => ({ ...value, loading: false, error: error.message || '榜单加载失败。' }))
        } finally {
          if (active.current === controller) active.current = undefined
        }
      }

      useEffect(() => {
        request()
        return () => {
          active.current?.abort()
          active.current = undefined
        }
      }, [])

      useEffect(() => {
        if (state.loading || state.error || !state.more || !sentinel.current || typeof IntersectionObserver === 'undefined') return
        const observer = new IntersectionObserver(changes => {
          if (changes.some(change => change.isIntersecting)) request()
        }, { root: scroll.current, rootMargin: '0px 0px 140px 0px' })
        observer.observe(sentinel.current)
        return () => observer.disconnect()
      }, [state])

      return h('section', { className: 'sstar-ranking', 'aria-labelledby': 'sstar-feed-title', 'aria-busy': state.loading },
        h('div', { className: 'sstar-section-head' },
          h('div', null, h('h2', { id: 'sstar-feed-title' }, feed.title),
            (state.period || feed.note) && h('p', null, state.period || feed.note)),
          external(feed.url, feed.source + ' ↗', { className: 'sstar-source' }),
        ),
        state.items.length > 0 && h('ol', { className: 'sstar-list' }, state.items.map((item, i) => {
          const compared = entries.some(value => value.toLowerCase() === item.repo?.toLowerCase())
          return h(RankRow, { key: item.id, item, rank: i + 1, feed, toggleRepo, compared, disabled: entries.length >= 5 && !compared })
        })),
        !state.loading && !state.error && !state.items.length && h('p', { className: 'sstar-message', role: 'status' },
          query ? '没有找到匹配的条目。' : '这个来源暂无条目。'),
        state.loading && h('p', { className: 'sstar-message', role: 'status' }, query ? '正在搜索…' : '正在加载榜单…'),
        state.error && h('div', { className: 'sstar-message' }, h('p', { role: 'alert' }, state.error),
          h('button', { type: 'button', onClick: request }, '重试')),
        !state.loading && !state.error && state.more && h('div', { ref: sentinel, className: 'sstar-message' },
          h('button', { type: 'button', onClick: request }, '加载更多')),
      )
    }

    function Panel({ load }) {
      const [tab, setTab] = useState(tabs[0])
      const [feeds, setFeeds] = useState({})
      const [searches, setSearches] = useState({})
      const [entries, setEntries] = useState([])
      const scroll = useRef(null)
      const feed = tab.feeds.find(value => feeds[tab.id] === value.id) ?? tab.feeds[0]
      const { draft = '', query = '' } = searches[tab.id] ?? {}
      function updateSearch(value, apply = false) {
        setSearches(current => ({
          ...current,
          [tab.id]: { ...current[tab.id], draft: value, ...(apply ? { query: value.trim() } : {}) },
        }))
        if (apply && scroll.current) scroll.current.scrollTop = 0
      }
      useEffect(() => {
        if (draft.trim() === query) return
        const timer = setTimeout(() => updateSearch(draft, true), 350)
        return () => clearTimeout(timer)
      }, [tab.id, draft, query])
      function changeTab(value) {
        setTab(value)
        if (scroll.current) scroll.current.scrollTop = 0
      }
      function add(value) {
        if (entries.some(item => item.toLowerCase() === value.toLowerCase())) return true
        if (entries.length >= 5) return false
        setEntries([...entries, value])
        return true
      }
      function remove(value) {
        setEntries(items => items.filter(item => item.toLowerCase() !== value.toLowerCase()))
      }
      function toggle(value) {
        if (entries.some(item => item.toLowerCase() === value.toLowerCase())) remove(value)
        else add(value)
      }
      function onTabs(event) {
        const at = tabs.indexOf(tab)
        let next
        if (event.key === 'ArrowRight') next = (at + 1) % tabs.length
        if (event.key === 'ArrowLeft') next = (at + tabs.length - 1) % tabs.length
        if (event.key === 'Home') next = 0
        if (event.key === 'End') next = tabs.length - 1
        if (next === undefined) return
        event.preventDefault()
        changeTab(tabs[next])
        event.currentTarget.querySelectorAll('[role="tab"]')[next].focus()
      }

      return h('div', { className: 'super-star' },
        h('header', { className: 'sstar-header' },
          h('h1', null, h('span', { 'aria-hidden': true }, '✦'), 'Super-Star'),
          h('div', { className: 'sstar-tabs', role: 'tablist', 'aria-label': '榜单类型', onKeyDown: onTabs },
            tabs.map(value => h('button', { key: value.id, id: 'sstar-tab-' + value.id, type: 'button', role: 'tab',
              tabIndex: value === tab ? 0 : -1, 'aria-selected': value === tab, 'aria-controls': 'sstar-results',
              onClick: () => changeTab(value) }, value.label))),
          h('form', { className: 'sstar-search', role: 'search', 'aria-label': '搜索' + tab.label,
            onSubmit: event => { event.preventDefault(); if (draft.trim() !== query) updateSearch(draft, true) } },
            h('input', { type: 'search', value: draft, maxLength: 100, onChange: event => updateSearch(event.target.value),
              'aria-label': '搜索当前榜单', placeholder: '搜索' + feed.label + '…' }),
            h('button', { type: 'submit' }, '搜索'),
            draft && h('button', { type: 'button', onClick: () => updateSearch('', true) }, '清除'),
          ),
        ),
        h('div', { ref: scroll, className: 'sstar-scroll', id: 'sstar-results', role: 'tabpanel',
          'aria-labelledby': 'sstar-tab-' + tab.id, tabIndex: 0 },
          h('div', { className: 'sstar-body' + (tab.feeds.length === 1 ? ' sstar-single' : '') },
            tab.feeds.length > 1 && h('nav', { className: 'sstar-rail', 'aria-label': tab.id === 'github' ? 'GitHub 分类' : '榜单数据源' },
              tab.feeds.map(value => h('button', { key: value.id, type: 'button', 'aria-pressed': value === feed,
                onClick: () => {
                  setFeeds({ ...feeds, [tab.id]: value.id })
                  if (scroll.current) scroll.current.scrollTop = 0
                } }, value.label))),
            h('div', { className: 'sstar-main' },
              tab.id === 'github' && h(Comparison, { entries, add, remove }),
              h(Ranking, { key: feed.id + ':' + query, feed, query, scroll, load, entries, toggleRepo: tab.id === 'github' ? toggle : undefined }),
            ),
          ),
        ),
      )
    }

    function apply(ctx) {
      async function load({ feed, page, cursor, query: keyword }, signal) {
        const query = new URLSearchParams({ feed, page: String(page), cursor })
        if (keyword) query.set('q', keyword)
        const response = await fetch('api/dsh-super-star.list?' + query, { signal })
        if (!response.ok) return { ok: false, message: '无法连接榜单服务。可以重试，或打开来源页面查看。' }
        return response.json()
      }
      function SuperStar() {
        return h(Panel, { load })
      }
      ctx.effect(() => {
        const style = document.createElement('style')
        style.dataset.plugin = 'dsh-super-star'
        style.textContent = styles
        document.head.append(style)
        return () => style.remove()
      }, 'Super-Star styles')
      ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'dsh-super-star' }, SuperStar))
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist', id: 'dsh-super-star', label: 'Super-Star', order: 116,
      }, icon))
    }

    const styles = `
.super-star {
  --ss-bg: var(--dsw-alias-bg-layer-1, #fff);
  --ss-surface: var(--dsw-alias-bg-layer-2, #f7f8fc);
  --ss-text: var(--dsw-alias-label-primary, #171a2b);
  --ss-muted: var(--dsw-alias-label-secondary, #59637a);
  --ss-border: var(--dsw-alias-border-l1, #e0e5ee);
  --ss-accent: light-dark(#314fbc, #a9b9ff);
  --ss-highlight: color-mix(in srgb, var(--ss-accent) 10%, var(--ss-bg));
  background: var(--ss-bg);
  color: var(--ss-text);
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  container-type: inline-size;
  flex-direction: column;
  overflow: hidden;
  font: 14px/1.55 system-ui, sans-serif;
}
.super-star *, .super-star *::before, .super-star *::after { box-sizing: border-box; }
.super-star :is(h1,h2,p,ol) { margin: 0; }
.super-star button, .super-star input { font: inherit; color: inherit; }
.super-star button {
  cursor: pointer; border: 1px solid var(--ss-border);
  border-radius: 8px; padding: 6px 11px; background: var(--ss-bg);
}
.super-star button:hover { background: var(--ss-surface); }
.super-star button:disabled { cursor: default; opacity: .5; }
.super-star :is(a,button,input,[tabindex]):focus-visible { outline: 2px solid var(--ss-accent); outline-offset: 2px; }
.super-star a { color: var(--ss-accent); text-decoration: none; }
.super-star a:hover { text-decoration: underline; }
.super-star .sstar-header {
  flex: none; border-bottom: 1px solid var(--ss-border); padding: 20px clamp(14px, 3vw, 36px) 0;
}
.super-star h1 { display: flex; align-items: center; gap: 12px; font-size: clamp(23px, 3vw, 30px); line-height: 1.2; letter-spacing: -.035em; }
.super-star h1 span { background: var(--ss-highlight); border-radius: 10px; color: var(--ss-accent); display: grid; height: 38px; place-items: center; width: 38px; font-size: 22px; }
.super-star .sstar-tabs { display: flex; gap: 18px; overflow-x: auto; margin-top: 12px; scrollbar-width: thin; }
.super-star .sstar-tabs button {
  background: none; border: 0; border-radius: 0; border-bottom: 2px solid transparent;
  color: var(--ss-muted); flex: none; padding: 10px 2px 11px; white-space: nowrap;
}
.super-star .sstar-tabs button[aria-selected="true"] { border-color: var(--ss-accent); color: var(--ss-accent); font-weight: 680; }
.super-star .sstar-tabs button:focus-visible { outline-offset: -2px; }
.super-star .sstar-search { display: flex; align-items: center; gap: 8px; padding: 11px 0 12px; }
.super-star .sstar-search input {
  flex: 0 1 420px; min-width: 0; border: 1px solid var(--ss-border); border-radius: 8px;
  padding: 6px 10px; background: var(--ss-surface);
}
.super-star .sstar-search input::placeholder { color: var(--ss-muted); opacity: 1; }
.super-star .sstar-search button { flex: none; }
.super-star .sstar-scroll { min-height: 0; flex: 1; overflow: auto; }
.super-star .sstar-body {
  display: grid; align-items: start; grid-template-columns: 146px minmax(0, 1fr); gap: 28px;
  max-width: 1130px; margin: 0 auto; padding: 24px clamp(14px, 3vw, 36px) 38px;
}
.super-star .sstar-single { display: block; max-width: 960px; }
.super-star .sstar-rail {
  display: flex; flex-direction: column; gap: 4px; position: sticky; top: 16px;
  background: var(--ss-surface); border: 1px solid var(--ss-border); border-radius: 12px; padding: 7px;
}
.super-star .sstar-rail button { border-color: transparent; background: transparent; text-align: left; }
.super-star .sstar-rail button:hover { border-color: var(--ss-border); }
.super-star button[aria-pressed="true"] { background: var(--ss-highlight); color: var(--ss-accent); font-weight: 650; }
.super-star .sstar-main { min-width: 0; }
.super-star .sstar-compare, .super-star .sstar-ranking {
  border: 1px solid var(--ss-border); border-radius: 13px; min-width: 0;
}
.super-star .sstar-compare { margin-bottom: 20px; padding: 17px 20px; background: var(--ss-surface); }
.super-star h2 { font-size: 18px; font-weight: 690; line-height: 1.3; }
.super-star .sstar-form { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.super-star .sstar-form input {
  flex: 1 1 16ch; min-width: 0; border: 1px solid var(--ss-border); border-radius: 8px;
  padding: 8px 11px; background: var(--ss-bg);
}
.super-star .sstar-primary { background: #3351b8; border-color: #3351b8; color: #fff; }
.super-star .sstar-primary:hover { background: #29459f; }
.super-star .sstar-comparison { margin-top: 12px; }
.super-star .sstar-repos, .super-star .sstar-chart-controls { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
.super-star .sstar-chart-controls a { margin-left: 6px; }
.super-star .sstar-comparison img { display: block; width: min(100%, 720px); aspect-ratio: 3 / 2; margin: 10px auto 0; border-radius: 8px; background: #fff; }
.super-star .sstar-section-head { display: flex; flex-wrap: wrap; gap: 7px 14px; align-items: flex-start; justify-content: space-between; padding: 18px 20px 15px; }
.super-star .sstar-section-head p, .super-star .sstar-source, .super-star .sstar-subtitle { font-size: 12px; }
.super-star .sstar-section-head p { margin-top: 4px; color: var(--ss-muted); }
.super-star .sstar-source { white-space: nowrap; font-weight: 650; }
.super-star .sstar-list { list-style: none; padding: 0; }
.super-star .sstar-row {
  display: flex; align-items: center; gap: 13px;
  min-height: 62px; border-top: 1px solid var(--ss-border); padding: 10px 20px;
}
.super-star .sstar-row:hover { background: var(--ss-surface); }
.super-star .sstar-index, .super-star .sstar-numbers { font-variant-numeric: tabular-nums; }
.super-star .sstar-index { color: var(--ss-muted); width: 28px; flex: none; font-size: 12px; }
.super-star .sstar-item { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.super-star .sstar-item-title { font-weight: 660; color: var(--ss-text); }
.super-star .sstar-item p { font-size: 12px; color: var(--ss-muted); margin-top: 4px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.super-star .sstar-subtitle { color: var(--ss-muted); }
.super-star .sstar-numbers { text-align: end; flex: none; max-width: 30%; overflow-wrap: anywhere; }
.super-star .sstar-numbers small { display: block; color: var(--ss-muted); }
.super-star .sstar-numbers .sstar-up { color: light-dark(#237152, #8ae0b3); }
.super-star .sstar-numbers .sstar-down { color: light-dark(#a23d49, #ff9aa4); }
.super-star .sstar-compact { flex: none; width: 31px; padding: 3px; }
.super-star .sstar-band { height: 6px; max-width: 360px; background: var(--ss-surface); border-radius: 99px; margin-top: 5px; }
.super-star .sstar-band span { display: block; height: 100%; min-width: 3px; border-radius: inherit; background: var(--ss-accent); }
.super-star .sstar-message { padding: 12px 20px; color: var(--ss-muted); text-align: center; border-top: 1px solid var(--ss-border); }
.super-star .sstar-message p { margin-bottom: 6px; }
.super-star .sstar-error { margin-top: 8px; color: light-dark(#a23d49, #ff9aa4); }
@container (max-width: 700px) {
  .super-star .sstar-body { display: block; padding-top: 14px; }
  .super-star .sstar-rail { position: static; flex-direction: row; flex-wrap: wrap; margin-bottom: 13px; }
  .super-star .sstar-row { padding-inline: 11px; gap: 8px; }
  .super-star .sstar-index { width: 20px; }
  .super-star .sstar-compare, .super-star .sstar-section-head { padding-inline: 12px; }
}
`
    return { name: 'dsh-super-star', inject: ['slots', 'layout'], apply }
  },
})
