<div align="center">

<h1>✦ Super-Star</h1>
<p><strong>简体中文</strong> · <a href="README.en.md">English</a></p>
<p><strong>在 DSH 里发现 GitHub 项目、Agent Skills、MCP 服务和插件。</strong></p>
<p>五类榜单 · 分来源搜索 · 滚动加载 · GitHub Star 曲线对比 · 八种界面语言</p>
<p><a href="#安装">安装</a> · <a href="#界面语言">界面语言</a> · <a href="#榜单与数据来源">榜单与数据来源</a> · <a href="#开发与验证">开发与验证</a></p>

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

- **DSH Desktop** — 在 **插件 → 添加插件** 输入 `file:` 加上生成的 `dsh-super-star-0.4.0.tgz` 的绝对路径。安装完成后点 **立即启用**。
- **DSH Web** — 在插件目录运行以下命令。

```sh
dsh plugin --profile web add "file:./dsh-super-star-0.4.0.tgz"
dsh web
```

启用后，从 DSH 左栏打开 **Super-Star**。

升级时，先在当前 DSH profile 卸载旧版 Super-Star（旧包名为 `dsh-super-start`），再安装并启用新包。

## 界面语言

Super-Star 支持 **简体中文、英语、日语、西班牙语、法语、德语、俄语和巴西葡萄牙语**。在 DSH 的 **设置 → 通用 → 语言** 切换后，插件界面立即更新，并保留当前榜单和搜索词。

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

接近榜单或搜索结果底部时，面板会自动追加下一批，也可点 **加载更多**。在 GitHub Star 页输入仓库地址，或点榜单中的 `+`，即可对比最多 **5 个仓库**的 Star 曲线，按日期或仓库年龄查看。

各榜单沿用来源的计量口径。GitHub 匿名查询受 API 限流，公共榜单的范围取决于来源开放的数据。加载失败时，面板提供重试和来源入口。

## 开发与验证

Node.js `^22.19.0` 或 `>=24.0.0`。插件可直接从源码打包，安装无需构建或额外的运行时依赖。

```sh
npm test
npm pack --dry-run
```

在 **DSH Web 0.2.2-rc.5** 和 **Windows DSH NEXT 2.0.24** 中验证了安装、左栏入口和五个菜单的搜索。Web 实测还覆盖了滚动加载、空结果和清除搜索。

在 **Windows DSH NEXT 2.0.24** 中逐一切换了 v0.4.0 的八种界面语言，验证菜单、搜索框和周榜标题更新，且搜索词可以保留。
