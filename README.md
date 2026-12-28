<div align="center">

<h1>✦ DSH Discover</h1>
<p><strong>简体中文</strong> · <a href="README.en.md">English</a></p>
<p><strong>在 DSH 里发现 GitHub 项目、Agent Skills、MCP 服务和插件。</strong></p>
<p>五类榜单 · 分来源搜索 · 滚动加载 · 从仓库发起会话 · 八种界面语言</p>
<p><a href="#安装">安装</a> · <a href="#界面语言">界面语言</a> · <a href="#榜单与数据来源">榜单与数据来源</a> · <a href="#开发与验证">开发与验证</a></p>

</div>

<p align="center">
  <img src="docs/images/readme/dsh-discover-desktop.png" width="960" alt="从 DSH 左栏打开 DSH Discover，顶部是五个菜单和搜索框，周榜在每行中间显示 GitHub 仓库简介">
</p>

<p align="center"><sub>DSH Discover v0.7.1 · Windows DSH NEXT 2.0.24</sub></p>

## 安装

适用于 DSH Desktop 和 DSH Web，最低 DSH 版本为 `0.2.2-rc.3`。[直接下载 dsh-discover-0.7.1.tgz](https://github.com/asun-labs/dsh-discover/releases/download/v0.7.1/dsh-discover-0.7.1.tgz)

- **DSH Desktop** — 打开 **插件 → 添加插件**，输入 `file:` 加上下载文件的绝对路径，如 `file:C:/Users/你的用户名/Downloads/dsh-discover-0.7.1.tgz`。安装完成后点 **立即启用**。
- **DSH Web** — 在保存安装包的目录运行以下命令。

```sh
dsh plugin --profile web add "file:./dsh-discover-0.7.1.tgz"
dsh web
```

启用后，从 DSH 左栏打开 **DSH Discover**。

从旧版迁移时，在当前 DSH profile 安装并启用 `dsh-discover`，再卸载旧包 `dsh-super-star` 或 `dsh-super-start`。

## 界面语言

DSH Discover 支持 **简体中文、英语、日语、西班牙语、法语、德语、俄语和巴西葡萄牙语**。在 DSH 的 **设置 → 通用 → 语言** 切换后，榜单界面会立即更新，并保留当前榜单和搜索词。

未手动选择语言时，DSH Desktop 跟随系统语言偏好，DSH Web 跟随浏览器语言偏好。日期和数字按当前语言格式显示，缺少的界面译文回退到英语。官方插件条目使用其提供的译文，外部榜单保留来源发布的内容。

## 榜单与数据来源

| 菜单 | 可以看到什么 | 来源 |
| --- | --- | --- |
| **GitHub Star** | 周榜、总榜、随机仓库、Star 金字塔与 AI / Agent 分类 | [Star History](https://www.star-history.com/) · [GitHub AI Agent](https://github.com/topics/ai-agent) |
| **Skill 排行** | 累计安装量与下载量 | [Skills.sh](https://www.skills.sh/) · [ClawHub](https://clawhub.ai/skills?sort=downloads) |
| **MCP 排行** | 项目 Star 榜、热门服务和官方注册目录 | [GitHub MCP Server](https://github.com/topics/mcp-server) · [Glama](https://glama.ai/mcp/servers) · [MCP Registry](https://registry.modelcontextprotocol.io/) |
| **DSH 的官方插件** | 当前 Host 标记为官方的 DeepSeek 插件及启用状态 | [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) |
| **DSH 第三方插件** | 社区目录近 30 天下载榜与累计 Star 榜 | [Awesome DSH Plugin](https://awesome-dsh-plugin.com/) · [GitHub DSH Plugin](https://github.com/topics/dsh-plugin) |

每个菜单都能在顶部搜索当前榜单或数据源。切换数据源会沿用当前菜单的关键词，清除搜索即可返回榜单。搜索第三方插件的下载榜时，也能找到社区目录中没有公开下载量的条目。

接近榜单或搜索结果底部时，面板会自动追加下一批，也可点 **加载更多**。每个菜单在榜单中显示条目的来源简介。来源没有可用简介时显示「暂无简介」。GitHub Star 金字塔的每行会说明这一档的 Star 门槛。

在任一榜单点条目右侧的 `+`，即可打开 DSH 新会话，在输入框预填来源链接和「帮我了解下这个功能。」。你可以先编辑草稿，再决定是否发送。

各榜单沿用来源的计量口径。GitHub 匿名查询受 API 限流，公共榜单的范围取决于来源开放的数据。加载失败时，面板提供重试和来源入口。

## 开发与验证

Node.js `^22.19.0` 或 `>=24.0.0`。插件可直接从源码打包，安装无需构建或额外的运行时依赖。

```sh
npm test
npm pack --dry-run
```

设置环境变量 `DSH_HOST_ROOT` 指向安装了 DSH 依赖的宿主项目根目录后运行 `npm test`，可验证路由注册、访问权限及卸载。已验证 DSH 0.3.0-rc.4。

在 **DSH Web 0.2.2-rc.5** 和 **Windows DSH NEXT 2.0.24** 中验证了安装、左栏入口和五个菜单的搜索。Web 实测还覆盖了滚动加载、空结果和清除搜索。

在 **Windows DSH NEXT 2.0.24** 中逐一切换了 v0.4.0 的八种界面语言，验证菜单、搜索框和周榜标题更新，且搜索词可以保留。

在同一 Windows 桌面版和 **DSH Web 0.2.2-rc.5** 上实测了 v0.5.0 的 GitHub 仓库简介，以及点 `+` 后预填会话草稿。

在 **Windows DSH NEXT 2.0.24** 中验证了 v0.7.0 的安装、八种语言的左栏入口、榜单搜索和旧包迁移。
