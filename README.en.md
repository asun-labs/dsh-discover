# DSH Discover

English · [简体中文](README.md)

Discover GitHub projects, agent skills, MCP servers, and plugins from one dashboard in DeepSeek Harness (DSH). Search each source, browse rankings, and start a conversation about a GitHub project.

<p align="center">
  <img src="docs/images/readme/dsh-discover-desktop.png" width="960" alt="DSH Discover on DSH Desktop showing discovery tabs, search, and repository descriptions in the weekly GitHub rankings">
</p>

## Install

Requires DSH `0.2.2-rc.3` or later. [Download dsh-discover-0.7.1.tgz](https://github.com/asun-labs/dsh-discover/releases/download/v0.7.1/dsh-discover-0.7.1.tgz).

- **DSH Desktop** — In **Plugins → Add plugin**, enter the absolute path of the downloaded file with a `file:` prefix, such as `file:C:/Users/YourName/Downloads/dsh-discover-0.7.1.tgz`. Then choose **Enable now**.
- **DSH Web** — Run the following commands from the folder where you saved the download.

```sh
dsh plugin --profile web add "file:./dsh-discover-0.7.1.tgz"
dsh web
```

Open **DSH Discover** from the sidebar. To migrate, install and enable `dsh-discover`, then uninstall `dsh-super-star` or `dsh-super-start` from the same profile.

## Explore the dashboard

| Tab | What it shows |
| --- | --- |
| GitHub Star | Weekly and all-time rankings, repository discovery, and descriptions from GitHub |
| Agent Skills | Install and download rankings from Skills.sh and ClawHub |
| MCP | Projects and servers from GitHub, Glama, and the official MCP Registry |
| Official DSH plugins | Plugins marked official by the current host and their enabled status |
| Community DSH plugins | Recent download rankings and all-time GitHub star rankings |

Each tab supports search and loads more results as you scroll. Entries display descriptions from their sources when available. The GitHub Star Pyramid explains the star threshold for each tier.

Click **+** next to any entry to open a new DSH session with its source link and a short prompt in the composer. The draft is ready to edit and send.

The panel controls support English, Simplified Chinese, Japanese, Spanish, French, German, Russian, and Brazilian Portuguese. Change the language under **Settings → General → Language**.

## Develop

Use Node.js `^22.19.0` or `>=24.0.0`.

```sh
npm test
npm pack --dry-run
```

Set `DSH_HOST_ROOT` to a host project directory with DSH dependencies installed to include the shared route, access control and unloading test. Verified with DSH 0.3.0-rc.4.

See the [Chinese README](README.md) for source links and tested DSH versions.
