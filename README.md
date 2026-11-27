<div align="center">

<h1>✦ Super-Star</h1>
<p><strong>在 DSH 里发现 GitHub 项目、Agent Skills、MCP 服务和插件。</strong></p>
<p>五类榜单 · 分来源搜索 · 滚动加载 · GitHub Star 曲线对比</p>
<p><a href="#安装">安装</a> · <a href="#榜单与数据来源">榜单与数据来源</a> · <a href="#开发与验证">开发与验证</a></p>

</div>

<p align="center">
  <img src="docs/images/readme/super-star-desktop.png" width="960" alt="Super-Star 在 DSH NEXT Windows 桌面版中打开，左侧为插件入口，顶部为五个横向菜单和搜索框，中间显示 GitHub Star 历史查询和周榜">
</p>

<p align="center"><sub>Windows DSH NEXT 2.0.24 实测截图</sub></p>

## 安装

适用于 DSH Web 和 DSH Desktop。最低 DSH 版本为 `0.2.2-rc.3`。

```sh
git clone https://github.com/asun-labs/dsh-super-star.git
cd dsh-super-star
npm pack
```

- **DSH Desktop** — 在 **插件 → 添加插件** 输入 `file:` 加上生成的 `dsh-super-star-0.2.0.tgz` 的绝对路径。安装完成后点 **立即启用**。
- **DSH Web** — 在插件目录运行以下命令。

```sh
dsh plugin --profile web add "file:./dsh-super-star-0.2.0.tgz"
dsh web
```

启用后，从 DSH 左栏打开 **Super-Star**。

从旧包名 `dsh-super-start` 升级时，在当前 profile 卸载旧插件，再安装并启用新包。

## 榜单与数据来源

| 菜单 | 可以看到什么 | 来源 |
| --- | --- | --- |
| **GitHub Star** | 周榜、总榜、随机仓库、Star 金字塔与 AI / Agent 分类 | [Star History](https://www.star-history.com/) · [GitHub AI Agent](https://github.com/topics/ai-agent) |
| **Skill 排行** | 累计安装量与下载量 | [Skills.sh](https://www.skills.sh/) · [ClawHub](https://clawhub.ai/skills?sort=downloads) |
| **MCP 排行** | 项目 Star 榜、热门服务和官方注册目录 | [GitHub MCP Server](https://github.com/topics/mcp-server) · [Glama](https://glama.ai/mcp/servers) · [MCP Registry](https://registry.modelcontextprotocol.io/) |
| **DSH 的官方插件** | 当前 Host 标记为官方的 DeepSeek 插件及启用状态 | [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) |
| **DSH 第三方插件** | 社区目录近 30 天下载榜与累计 Star 榜 | [Awesome DSH Plugin](https://awesome-dsh-plugin.com/) · [GitHub DSH Plugin](https://github.com/topics/dsh-plugin) |

每个菜单都能在顶部搜索当前榜单或数据源。切换数据源会沿用当前菜单的关键词，清除搜索即可返回榜单。搜索第三方插件的下载榜时，也能找到社区目录中没有公开下载量的条目。

接近榜单或搜索结果底部时，面板会自动追加下一批，也可点 **加载更多**。在 GitHub Star 页输入仓库地址，或点榜单中的 `+`，即可对比最多 **5 个仓库**的 Star 曲线，按日期或仓库年龄查看。

各榜单沿用来源的计量口径。GitHub 匿名查询受 API 限流，公共榜单的范围取决于来源开放的数据。加载失败时，面板提供重试和来源入口。

## 开发与验证

Node.js `^22.19.0` 或 `>=24.0.0`。插件可直接从源码打包，安装无需构建或额外的运行时依赖。

```sh
npm test
npm pack --dry-run
```

在 **DSH Web 0.2.2-rc.5** 和 **Windows DSH NEXT 2.0.24** 中实测了新包安装、左栏入口和五个菜单的搜索。Web 实测还覆盖了搜索结果的滚动加载、空结果和清除搜索。
