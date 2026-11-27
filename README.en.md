# Super-Star

English · [简体中文](README.md)

Discover GitHub projects, agent skills, MCP servers, and plugins from one dashboard in DeepSeek Harness (DSH). Search each source, browse rankings, and compare GitHub star history.

<p align="center">
  <img src="docs/images/readme/super-star-desktop.png" width="960" alt="Super-Star on DSH Desktop showing discovery tabs, search, and GitHub star history">
</p>

## Install

Requires DSH `0.2.2-rc.3` or later. Clone and pack the plugin:

```sh
git clone https://github.com/asun-labs/dsh-super-star.git
cd dsh-super-star
npm pack
```

- **DSH Desktop:** In **Plugins → Add plugin**, enter the absolute path of the generated tarball with a `file:` prefix. Enable it after installation.
- **DSH Web:** Run the following commands from the plugin directory. Use the filename printed by `npm pack` if it differs.

```sh
dsh plugin --profile web add "file:./dsh-super-star-0.4.0.tgz"
dsh web
```

Open **Super-Star** from the DSH sidebar. When upgrading from the old `dsh-super-start` package, uninstall that package from the current profile before enabling the new one.

## Explore the dashboard

| Tab | What it shows |
| --- | --- |
| GitHub Stars | Weekly and all-time rankings, repository discovery, and star-history comparisons for up to five repositories |
| Agent Skills | Install and download rankings from Skills.sh and ClawHub |
| MCP | Projects and servers from GitHub, Glama, and the official MCP Registry |
| Official DSH plugins | Plugins marked official by the current host and their enabled status |
| Community DSH plugins | Recent download rankings and all-time GitHub star rankings |

Each tab supports search and loads more results as you scroll. Rankings follow the metrics and availability of their sources. The interface supports English, Simplified Chinese, Japanese, Spanish, French, German, Russian, and Brazilian Portuguese. Change the language under **Settings → General → Language**.

## Develop

Use Node.js `^22.19.0` or `>=24.0.0`.

```sh
npm test
npm pack --dry-run
```

See the [Chinese README](README.md) for source links and tested DSH versions.
