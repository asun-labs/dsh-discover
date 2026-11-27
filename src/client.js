window.__ModuleLoader__.load({
  id: 'dsh-super-star',
  factory(require) {
    const { createElement: h, useEffect, useMemo, useRef, useState, useSyncExternalStore } = require('react')
    const namespace = 'dsh-super-star'
    const home = 'https://www.star-history.com/'
    const messages = {
      zh: {
        github: 'GitHub Star',
        skills: 'Skill 排行',
        mcp: 'MCP 排行',
        official: 'DSH 的官方插件',
        community: 'DSH 第三方插件',
        weekly: '周榜',
        weeklyTitle: '本周 Star 增长',
        allTime: '总榜',
        allTimeTitle: '历史 Star 总榜',
        random: '随机',
        randomTitle: '随机发现开源仓库',
        pyramid: '金字塔',
        pyramidTitle: 'GitHub Star 金字塔',
        pyramidNote: '按累计 Star 门槛统计 GitHub 仓库。',
        ai: 'AI / Agent',
        aiTitle: 'AI / Agent 开源项目',
        aiNote: '按 GitHub AI Agent 主题的累计 Star 排序。',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Skills.sh 安装榜',
        skillsShNote: '按 Skills.sh 的累计安装量排列，展示其公开榜单可读取的条目。',
        clawHub: 'ClawHub',
        clawHubTitle: 'ClawHub 下载榜',
        githubStars: 'GitHub Stars',
        mcpStarsTitle: 'MCP 项目 Star 榜',
        glama: 'Glama',
        glamaTitle: 'Glama 热门 MCP',
        glamaNote: '按 Glama 热门列表的公开顺序展示。',
        registry: '官方注册表',
        registryTitle: 'MCP 官方注册表',
        registryNote: '官方注册表目录，按来源顺序显示。',
        officialPlugins: '官方插件',
        officialNote: '从当前 DSH 的官方插件清单读取。',
        catalog: '下载排行',
        catalogNote: '按社区目录公开条目的近 30 天下载量排序。',
        communityStarsTitle: 'DSH 插件 Star 榜',
        communityStarsNote: '按 GitHub dsh-plugin 主题的累计 Star 排序。',
        stars: 'Star',
        newStars: '新增 Star',
        repositories: '仓库',
        installs: '安装',
        downloads: '下载',
        recentDownloads: '近 30 天下载',
        comparison: 'GitHub Star 历史',
        repository: 'GitHub 仓库',
        repositoryPlaceholder: 'owner/repo 或 GitHub 仓库 URL',
        invalidRepository: '请输入 owner/repo 或完整的 GitHub 仓库地址。',
        comparisonLimit: '最多比较 5 个 GitHub 仓库。',
        viewChart: '查看曲线',
        remove: '移除 {repo}',
        byDate: '按日期',
        byAge: '按仓库年龄',
        openChart: '在 Star History 打开 ↗',
        chartFailed: '曲线暂时不可用，可在 Star History 打开。',
        retryChart: '重试曲线',
        chartAlt: '{repos} 的 GitHub Star 历史曲线',
        sampleShare: '占样本比例',
        removeComparison: '移除比较 {repo}',
        addComparison: '加入比较 {repo}',
        noMatches: '没有找到匹配的条目。',
        empty: '这个来源暂无条目。',
        searching: '正在搜索…',
        loading: '正在加载榜单…',
        retry: '重试',
        loadMore: '加载更多',
        invalidRequest: '榜单请求无效。',
        invalidSearch: '榜单搜索或分页参数无效。',
        sourceUnavailable: '数据源暂时不可用。可以重试，或打开来源页面查看。',
        serviceUnavailable: '无法连接榜单服务。可以重试，或打开来源页面查看。',
        loadFailed: '榜单加载失败。',
        rankingTypes: '榜单类型',
        searchGroup: '搜索{tab}',
        searchCurrentRanking: '搜索当前榜单',
        searchFeed: '搜索{feed}…',
        search: '搜索',
        clear: '清除',
        categories: 'GitHub 分类',
        sources: '榜单数据源',
      },
      en: {
        github: 'GitHub Star',
        skills: 'Skill Rankings',
        mcp: 'MCP Rankings',
        official: 'Official DSH Plugins',
        community: 'Community DSH Plugins',
        weekly: 'Weekly',
        weeklyTitle: 'Star Growth This Week',
        allTime: 'All time',
        allTimeTitle: 'All-Time Star Rankings',
        random: 'Random',
        randomTitle: 'Discover Open-Source Repositories',
        pyramid: 'Pyramid',
        pyramidTitle: 'GitHub Star Pyramid',
        pyramidNote: 'GitHub repositories grouped by their total star counts.',
        ai: 'AI / Agent',
        aiTitle: 'Open-Source AI and Agent Projects',
        aiNote: 'Repositories in the GitHub AI Agent topic, sorted by total stars.',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Skills.sh Install Rankings',
        skillsShNote: 'Public Skills.sh leaderboard entries, sorted by total installs.',
        clawHub: 'ClawHub',
        clawHubTitle: 'ClawHub Download Rankings',
        githubStars: 'GitHub Stars',
        mcpStarsTitle: 'MCP Projects by GitHub Stars',
        glama: 'Glama',
        glamaTitle: 'Trending MCP Servers on Glama',
        glamaNote: 'Shown in the order Glama publishes.',
        registry: 'Official Registry',
        registryTitle: 'Official MCP Registry',
        registryNote: 'Shown in the order published by the official registry.',
        officialPlugins: 'Official Plugins',
        officialNote: 'From the official plugin list in this DSH installation.',
        catalog: 'Download Rankings',
        catalogNote: 'Public community catalog entries, sorted by downloads in the last 30 days.',
        communityStarsTitle: 'DSH Plugins by GitHub Stars',
        communityStarsNote: 'Repositories in the GitHub dsh-plugin topic, sorted by total stars.',
        stars: 'stars',
        newStars: 'new stars',
        repositories: 'repos',
        installs: 'installs',
        downloads: 'downloads',
        recentDownloads: '30-day downloads',
        comparison: 'GitHub Star History',
        repository: 'GitHub repository',
        repositoryPlaceholder: 'owner/repo or GitHub repository URL',
        invalidRepository: 'Enter owner/repo or a full GitHub repository URL.',
        comparisonLimit: 'You can compare up to 5 GitHub repositories.',
        viewChart: 'View chart',
        remove: 'Remove {repo}',
        byDate: 'By date',
        byAge: 'By repository age',
        openChart: 'Open in Star History ↗',
        chartFailed: 'The chart is temporarily unavailable. You can open it in Star History.',
        retryChart: 'Retry chart',
        chartAlt: 'GitHub star history for {repos}',
        sampleShare: 'Share of sampled repositories',
        removeComparison: 'Remove {repo} from comparison',
        addComparison: 'Add {repo} to comparison',
        noMatches: 'No matching results.',
        empty: 'This source has no entries yet.',
        searching: 'Searching…',
        loading: 'Loading rankings…',
        retry: 'Retry',
        loadMore: 'Load more',
        invalidRequest: 'Invalid ranking request.',
        invalidSearch: 'Invalid search or pagination parameters.',
        sourceUnavailable: 'The data source is temporarily unavailable. Try again or open the source page.',
        serviceUnavailable: 'Could not reach the rankings service. Try again or open the source page.',
        loadFailed: 'Could not load the rankings.',
        rankingTypes: 'Ranking categories',
        searchGroup: 'Search {tab}',
        searchCurrentRanking: 'Search current rankings',
        searchFeed: 'Search {feed}…',
        search: 'Search',
        clear: 'Clear',
        categories: 'GitHub categories',
        sources: 'Ranking sources',
      },
      ja: {
        github: 'GitHub Star',
        skills: 'スキルランキング',
        mcp: 'MCP ランキング',
        official: 'DSH 公式プラグイン',
        community: 'DSH コミュニティプラグイン',
        weekly: '週間',
        weeklyTitle: '今週の Star 増加数',
        allTime: '全期間',
        allTimeTitle: '全期間の Star ランキング',
        random: 'ランダム',
        randomTitle: 'オープンソースリポジトリを探す',
        pyramid: 'ピラミッド',
        pyramidTitle: 'GitHub Star ピラミッド',
        pyramidNote: 'GitHub リポジトリを累計 Star 数で分類しています。',
        ai: 'AI / エージェント',
        aiTitle: 'オープンソースの AI・エージェントプロジェクト',
        aiNote: 'GitHub の AI Agent トピックを累計 Star 数順に表示しています。',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Skills.sh インストールランキング',
        skillsShNote: 'Skills.sh の公開ランキングを累計インストール数順に表示しています。',
        clawHub: 'ClawHub',
        clawHubTitle: 'ClawHub ダウンロードランキング',
        githubStars: 'GitHub Stars',
        mcpStarsTitle: 'GitHub Star 数で見る MCP プロジェクト',
        glama: 'Glama',
        glamaTitle: 'Glama の人気 MCP サーバー',
        glamaNote: 'Glama の公開順に表示しています。',
        registry: '公式レジストリ',
        registryTitle: 'MCP 公式レジストリ',
        registryNote: '公式レジストリの公開順に表示しています。',
        officialPlugins: '公式プラグイン',
        officialNote: 'この DSH に登録された公式プラグインの一覧です。',
        catalog: 'ダウンロードランキング',
        catalogNote: '公開コミュニティカタログの項目を過去 30 日間のダウンロード数順に表示しています。',
        communityStarsTitle: 'GitHub Star 数で見る DSH プラグイン',
        communityStarsNote: 'GitHub の dsh-plugin トピックを累計 Star 数順に表示しています。',
        stars: 'Star',
        newStars: '増加 Star',
        repositories: 'リポジトリ',
        installs: 'インストール',
        downloads: 'ダウンロード',
        recentDownloads: '過去 30 日間のダウンロード',
        comparison: 'GitHub Star の履歴',
        repository: 'GitHub リポジトリ',
        repositoryPlaceholder: 'owner/repo または GitHub リポジトリの URL',
        invalidRepository: 'owner/repo または完全な GitHub リポジトリの URL を入力してください。',
        comparisonLimit: '比較できる GitHub リポジトリは 5 件までです。',
        viewChart: 'グラフを表示',
        remove: '{repo} を削除',
        byDate: '日付順',
        byAge: '作成からの経過時間',
        openChart: 'Star History で開く ↗',
        chartFailed: 'グラフを表示できません。Star History で開けます。',
        retryChart: 'グラフを再読み込み',
        chartAlt: '{repos} の GitHub Star 履歴',
        sampleShare: 'サンプル内での割合',
        removeComparison: '{repo} を比較から外す',
        addComparison: '{repo} を比較に追加',
        noMatches: '一致する項目がありません。',
        empty: 'このソースにはまだ項目がありません。',
        searching: '検索中…',
        loading: 'ランキングを読み込み中…',
        retry: '再試行',
        loadMore: 'さらに読み込む',
        invalidRequest: 'ランキングのリクエストが無効です。',
        invalidSearch: '検索またはページ送りのパラメーターが無効です。',
        sourceUnavailable: 'データソースを一時的に利用できません。再試行するか、ソースのページを開いてください。',
        serviceUnavailable: 'ランキングサービスに接続できません。再試行するか、ソースのページを開いてください。',
        loadFailed: 'ランキングを読み込めませんでした。',
        rankingTypes: 'ランキングのカテゴリ',
        searchGroup: '{tab}を検索',
        searchCurrentRanking: '現在のランキングを検索',
        searchFeed: '{feed}を検索…',
        search: '検索',
        clear: 'クリア',
        categories: 'GitHub カテゴリ',
        sources: 'ランキングのソース',
      },
      es: {
        github: 'GitHub Star',
        skills: 'Clasificación de skills',
        mcp: 'Clasificación de MCP',
        official: 'Plugins oficiales de DSH',
        community: 'Plugins comunitarios de DSH',
        weekly: 'Semanal',
        weeklyTitle: 'Aumento de estrellas esta semana',
        allTime: 'Histórico',
        allTimeTitle: 'Clasificación histórica por estrellas',
        random: 'Aleatorio',
        randomTitle: 'Descubre repositorios de código abierto',
        pyramid: 'Pirámide',
        pyramidTitle: 'Pirámide de estrellas de GitHub',
        pyramidNote: 'Los repositorios de GitHub se agrupan por su número total de estrellas.',
        ai: 'IA / Agentes',
        aiTitle: 'Proyectos de código abierto de IA y agentes',
        aiNote: 'Repositorios del tema AI Agent de GitHub, ordenados por el total de estrellas.',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Clasificación de Skills.sh por instalaciones',
        skillsShNote: 'Entradas públicas de Skills.sh, ordenadas por el total de instalaciones.',
        clawHub: 'ClawHub',
        clawHubTitle: 'Clasificación de ClawHub por descargas',
        githubStars: 'Estrellas de GitHub',
        mcpStarsTitle: 'Proyectos MCP por estrellas de GitHub',
        glama: 'Glama',
        glamaTitle: 'Servidores MCP populares en Glama',
        glamaNote: 'Se muestran en el orden publicado por Glama.',
        registry: 'Registro oficial',
        registryTitle: 'Registro oficial de MCP',
        registryNote: 'Se muestran en el orden del registro oficial.',
        officialPlugins: 'Plugins oficiales',
        officialNote: 'Lista de plugins oficiales de esta instalación de DSH.',
        catalog: 'Clasificación por descargas',
        catalogNote: 'Entradas públicas del catálogo comunitario, ordenadas por las descargas de los últimos 30 días.',
        communityStarsTitle: 'Plugins de DSH por estrellas de GitHub',
        communityStarsNote: 'Repositorios del tema dsh-plugin de GitHub, ordenados por el total de estrellas.',
        stars: 'estrellas',
        newStars: 'estrellas nuevas',
        repositories: 'repositorios',
        installs: 'instalaciones',
        downloads: 'descargas',
        recentDownloads: 'descargas en 30 días',
        comparison: 'Historial de estrellas de GitHub',
        repository: 'Repositorio de GitHub',
        repositoryPlaceholder: 'owner/repo o URL del repositorio de GitHub',
        invalidRepository: 'Escribe owner/repo o la URL completa del repositorio de GitHub.',
        comparisonLimit: 'Puedes comparar hasta 5 repositorios de GitHub.',
        viewChart: 'Ver gráfico',
        remove: 'Quitar {repo}',
        byDate: 'Por fecha',
        byAge: 'Por antigüedad del repositorio',
        openChart: 'Abrir en Star History ↗',
        chartFailed: 'El gráfico no está disponible temporalmente. Puedes abrirlo en Star History.',
        retryChart: 'Volver a cargar el gráfico',
        chartAlt: 'Historial de estrellas de GitHub de {repos}',
        sampleShare: 'Proporción de repositorios de la muestra',
        removeComparison: 'Quitar {repo} de la comparación',
        addComparison: 'Añadir {repo} a la comparación',
        noMatches: 'No se encontraron resultados.',
        empty: 'Esta fuente aún no tiene entradas.',
        searching: 'Buscando…',
        loading: 'Cargando la clasificación…',
        retry: 'Reintentar',
        loadMore: 'Cargar más',
        invalidRequest: 'La solicitud de clasificación no es válida.',
        invalidSearch: 'Los parámetros de búsqueda o paginación no son válidos.',
        sourceUnavailable: 'La fuente de datos no está disponible temporalmente. Vuelve a intentarlo o abre su página.',
        serviceUnavailable: 'No se pudo conectar con el servicio de clasificaciones. Vuelve a intentarlo o abre la página de la fuente.',
        loadFailed: 'No se pudo cargar la clasificación.',
        rankingTypes: 'Categorías de clasificación',
        searchGroup: 'Buscar en {tab}',
        searchCurrentRanking: 'Buscar en la clasificación actual',
        searchFeed: 'Buscar en {feed}…',
        search: 'Buscar',
        clear: 'Borrar',
        categories: 'Categorías de GitHub',
        sources: 'Fuentes de la clasificación',
      },
      fr: {
        github: 'GitHub Star',
        skills: 'Classement des skills',
        mcp: 'Classement MCP',
        official: 'Plugins DSH officiels',
        community: 'Plugins DSH communautaires',
        weekly: 'Hebdomadaire',
        weeklyTitle: 'Progression des étoiles cette semaine',
        allTime: 'Depuis le début',
        allTimeTitle: 'Classement historique par étoiles',
        random: 'Au hasard',
        randomTitle: 'Découvrez des dépôts open source',
        pyramid: 'Pyramide',
        pyramidTitle: 'Pyramide des étoiles GitHub',
        pyramidNote: 'Les dépôts GitHub sont regroupés selon leur nombre total d’étoiles.',
        ai: 'IA / Agents',
        aiTitle: 'Projets open source d’IA et d’agents',
        aiNote: 'Dépôts du thème AI Agent sur GitHub, triés par nombre total d’étoiles.',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Classement Skills.sh par installations',
        skillsShNote: 'Entrées publiques de Skills.sh, triées par nombre total d’installations.',
        clawHub: 'ClawHub',
        clawHubTitle: 'Classement ClawHub par téléchargements',
        githubStars: 'Étoiles GitHub',
        mcpStarsTitle: 'Projets MCP par étoiles GitHub',
        glama: 'Glama',
        glamaTitle: 'Serveurs MCP populaires sur Glama',
        glamaNote: 'Les entrées suivent l’ordre de publication de Glama.',
        registry: 'Registre officiel',
        registryTitle: 'Registre MCP officiel',
        registryNote: 'Les entrées suivent l’ordre du registre officiel.',
        officialPlugins: 'Plugins officiels',
        officialNote: 'Liste des plugins officiels de cette installation de DSH.',
        catalog: 'Classement par téléchargements',
        catalogNote: 'Entrées publiques du catalogue communautaire, triées par téléchargements sur les 30 derniers jours.',
        communityStarsTitle: 'Plugins DSH par étoiles GitHub',
        communityStarsNote: 'Dépôts du thème dsh-plugin sur GitHub, triés par nombre total d’étoiles.',
        stars: 'étoiles',
        newStars: 'nouvelles étoiles',
        repositories: 'dépôts',
        installs: 'installations',
        downloads: 'téléchargements',
        recentDownloads: 'téléchargements sur 30 jours',
        comparison: 'Historique des étoiles GitHub',
        repository: 'Dépôt GitHub',
        repositoryPlaceholder: 'owner/repo ou URL du dépôt GitHub',
        invalidRepository: 'Saisissez owner/repo ou l’URL complète du dépôt GitHub.',
        comparisonLimit: 'Vous pouvez comparer jusqu’à 5 dépôts GitHub.',
        viewChart: 'Voir le graphique',
        remove: 'Retirer {repo}',
        byDate: 'Par date',
        byAge: 'Par âge du dépôt',
        openChart: 'Ouvrir dans Star History ↗',
        chartFailed: 'Le graphique est temporairement indisponible. Vous pouvez l’ouvrir dans Star History.',
        retryChart: 'Recharger le graphique',
        chartAlt: 'Historique des étoiles GitHub pour {repos}',
        sampleShare: 'Part des dépôts de l’échantillon',
        removeComparison: 'Retirer {repo} de la comparaison',
        addComparison: 'Ajouter {repo} à la comparaison',
        noMatches: 'Aucun résultat correspondant.',
        empty: 'Cette source ne contient encore aucune entrée.',
        searching: 'Recherche en cours…',
        loading: 'Chargement du classement…',
        retry: 'Réessayer',
        loadMore: 'Afficher plus',
        invalidRequest: 'La demande de classement est invalide.',
        invalidSearch: 'Les paramètres de recherche ou de pagination sont invalides.',
        sourceUnavailable: 'La source est temporairement indisponible. Réessayez ou ouvrez sa page.',
        serviceUnavailable: 'Le service de classement est inaccessible. Réessayez ou ouvrez la page de la source.',
        loadFailed: 'Impossible de charger le classement.',
        rankingTypes: 'Catégories de classement',
        searchGroup: 'Rechercher dans {tab}',
        searchCurrentRanking: 'Rechercher dans le classement actuel',
        searchFeed: 'Rechercher dans {feed}…',
        search: 'Rechercher',
        clear: 'Effacer',
        categories: 'Catégories GitHub',
        sources: 'Sources du classement',
      },
      de: {
        github: 'GitHub Star',
        skills: 'Skill-Rangliste',
        mcp: 'MCP-Rangliste',
        official: 'Offizielle DSH-Plugins',
        community: 'DSH-Community-Plugins',
        weekly: 'Woche',
        weeklyTitle: 'Neue Sterne in dieser Woche',
        allTime: 'Seit Beginn',
        allTimeTitle: 'Historische Rangliste nach Sternen',
        random: 'Zufällig',
        randomTitle: 'Open-Source-Repositorys entdecken',
        pyramid: 'Pyramide',
        pyramidTitle: 'GitHub-Sternepyramide',
        pyramidNote: 'GitHub-Repositorys sind nach ihrer Gesamtzahl an Sternen gruppiert.',
        ai: 'KI / Agenten',
        aiTitle: 'Open-Source-Projekte für KI und Agenten',
        aiNote: 'Repositorys aus dem GitHub-Thema AI Agent, sortiert nach Gesamtzahl der Sterne.',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Skills.sh-Rangliste nach Installationen',
        skillsShNote: 'Öffentliche Skills.sh-Einträge, sortiert nach Gesamtzahl der Installationen.',
        clawHub: 'ClawHub',
        clawHubTitle: 'ClawHub-Rangliste nach Downloads',
        githubStars: 'GitHub-Sterne',
        mcpStarsTitle: 'MCP-Projekte nach GitHub-Sternen',
        glama: 'Glama',
        glamaTitle: 'Beliebte MCP-Server auf Glama',
        glamaNote: 'Die Einträge folgen der von Glama veröffentlichten Reihenfolge.',
        registry: 'Offizielles Register',
        registryTitle: 'Offizielles MCP-Register',
        registryNote: 'Die Einträge folgen der Reihenfolge im offiziellen Register.',
        officialPlugins: 'Offizielle Plugins',
        officialNote: 'Liste der offiziellen Plugins dieser DSH-Installation.',
        catalog: 'Download-Rangliste',
        catalogNote: 'Öffentliche Einträge im Community-Katalog, sortiert nach Downloads der letzten 30 Tage.',
        communityStarsTitle: 'DSH-Plugins nach GitHub-Sternen',
        communityStarsNote: 'Repositorys aus dem GitHub-Thema dsh-plugin, sortiert nach Gesamtzahl der Sterne.',
        stars: 'Sterne',
        newStars: 'neue Sterne',
        repositories: 'Repositorys',
        installs: 'Installationen',
        downloads: 'Downloads',
        recentDownloads: 'Downloads in 30 Tagen',
        comparison: 'GitHub-Sterneverlauf',
        repository: 'GitHub-Repository',
        repositoryPlaceholder: 'owner/repo oder URL des GitHub-Repositorys',
        invalidRepository: 'Gib owner/repo oder die vollständige URL des GitHub-Repositorys ein.',
        comparisonLimit: 'Du kannst bis zu 5 GitHub-Repositorys vergleichen.',
        viewChart: 'Diagramm anzeigen',
        remove: '{repo} entfernen',
        byDate: 'Nach Datum',
        byAge: 'Nach Alter des Repositorys',
        openChart: 'In Star History öffnen ↗',
        chartFailed: 'Das Diagramm ist vorübergehend nicht verfügbar. Du kannst es in Star History öffnen.',
        retryChart: 'Diagramm erneut laden',
        chartAlt: 'GitHub-Sterneverlauf für {repos}',
        sampleShare: 'Anteil der Repositorys in der Stichprobe',
        removeComparison: '{repo} aus dem Vergleich entfernen',
        addComparison: '{repo} zum Vergleich hinzufügen',
        noMatches: 'Keine passenden Ergebnisse.',
        empty: 'Diese Quelle enthält noch keine Einträge.',
        searching: 'Suche läuft…',
        loading: 'Rangliste wird geladen…',
        retry: 'Erneut versuchen',
        loadMore: 'Mehr laden',
        invalidRequest: 'Die Ranglistenanfrage ist ungültig.',
        invalidSearch: 'Die Such- oder Seitenparameter sind ungültig.',
        sourceUnavailable: 'Die Datenquelle ist vorübergehend nicht verfügbar. Versuche es erneut oder öffne die Quellseite.',
        serviceUnavailable: 'Der Ranglistendienst ist nicht erreichbar. Versuche es erneut oder öffne die Quellseite.',
        loadFailed: 'Die Rangliste konnte nicht geladen werden.',
        rankingTypes: 'Ranglistenkategorien',
        searchGroup: 'In „{tab}“ suchen',
        searchCurrentRanking: 'Aktuelle Rangliste durchsuchen',
        searchFeed: 'In „{feed}“ suchen…',
        search: 'Suchen',
        clear: 'Leeren',
        categories: 'GitHub-Kategorien',
        sources: 'Ranglistenquellen',
      },
      ru: {
        github: 'GitHub Star',
        skills: 'Рейтинг навыков',
        mcp: 'Рейтинг MCP',
        official: 'Официальные плагины DSH',
        community: 'Плагины сообщества DSH',
        weekly: 'За неделю',
        weeklyTitle: 'Прирост звёзд за неделю',
        allTime: 'За всё время',
        allTimeTitle: 'Рейтинг по звёздам за всё время',
        random: 'Случайно',
        randomTitle: 'Найдите репозитории с открытым кодом',
        pyramid: 'Пирамида',
        pyramidTitle: 'Пирамида звёзд GitHub',
        pyramidNote: 'Репозитории GitHub сгруппированы по общему числу звёзд.',
        ai: 'ИИ / Агенты',
        aiTitle: 'Проекты ИИ и агентов с открытым кодом',
        aiNote: 'Репозитории из темы AI Agent на GitHub по общему числу звёзд.',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Рейтинг Skills.sh по установкам',
        skillsShNote: 'Открытые позиции рейтинга Skills.sh по общему числу установок.',
        clawHub: 'ClawHub',
        clawHubTitle: 'Рейтинг ClawHub по скачиваниям',
        githubStars: 'Звёзды GitHub',
        mcpStarsTitle: 'Проекты MCP по звёздам GitHub',
        glama: 'Glama',
        glamaTitle: 'Популярные MCP-серверы на Glama',
        glamaNote: 'Порядок соответствует списку Glama.',
        registry: 'Официальный реестр',
        registryTitle: 'Официальный реестр MCP',
        registryNote: 'Порядок соответствует официальному реестру.',
        officialPlugins: 'Официальные плагины',
        officialNote: 'Список официальных плагинов этой установки DSH.',
        catalog: 'Рейтинг по скачиваниям',
        catalogNote: 'Открытые позиции каталога сообщества по скачиваниям за последние 30 дней.',
        communityStarsTitle: 'Плагины DSH по звёздам GitHub',
        communityStarsNote: 'Репозитории из темы dsh-plugin на GitHub по общему числу звёзд.',
        stars: 'звёзд',
        newStars: 'новых звёзд',
        repositories: 'репозиториев',
        installs: 'установок',
        downloads: 'скачиваний',
        recentDownloads: 'скачиваний за 30 дней',
        comparison: 'История звёзд GitHub',
        repository: 'Репозиторий GitHub',
        repositoryPlaceholder: 'owner/repo или URL репозитория GitHub',
        invalidRepository: 'Введите owner/repo или полный URL репозитория GitHub.',
        comparisonLimit: 'Можно сравнить не более 5 репозиториев GitHub.',
        viewChart: 'Показать график',
        remove: 'Удалить {repo}',
        byDate: 'По дате',
        byAge: 'По возрасту репозитория',
        openChart: 'Открыть в Star History ↗',
        chartFailed: 'График временно недоступен. Его можно открыть в Star History.',
        retryChart: 'Перезагрузить график',
        chartAlt: 'История звёзд GitHub для {repos}',
        sampleShare: 'Доля репозиториев в выборке',
        removeComparison: 'Убрать {repo} из сравнения',
        addComparison: 'Добавить {repo} к сравнению',
        noMatches: 'Ничего не найдено.',
        empty: 'В этом источнике пока нет записей.',
        searching: 'Поиск…',
        loading: 'Загрузка рейтинга…',
        retry: 'Повторить',
        loadMore: 'Загрузить ещё',
        invalidRequest: 'Некорректный запрос рейтинга.',
        invalidSearch: 'Некорректные параметры поиска или номера страницы.',
        sourceUnavailable: 'Источник данных временно недоступен. Повторите попытку или откройте страницу источника.',
        serviceUnavailable: 'Не удалось связаться со службой рейтингов. Повторите попытку или откройте страницу источника.',
        loadFailed: 'Не удалось загрузить рейтинг.',
        rankingTypes: 'Категории рейтинга',
        searchGroup: 'Поиск по разделу «{tab}»',
        searchCurrentRanking: 'Поиск по текущему рейтингу',
        searchFeed: 'Поиск по списку «{feed}»…',
        search: 'Найти',
        clear: 'Очистить',
        categories: 'Категории GitHub',
        sources: 'Источники рейтинга',
      },
      pt: {
        github: 'GitHub Star',
        skills: 'Ranking de skills',
        mcp: 'Ranking de MCP',
        official: 'Plugins oficiais do DSH',
        community: 'Plugins da comunidade DSH',
        weekly: 'Semanal',
        weeklyTitle: 'Crescimento de estrelas nesta semana',
        allTime: 'Histórico',
        allTimeTitle: 'Ranking histórico por estrelas',
        random: 'Aleatório',
        randomTitle: 'Descubra repositórios de código aberto',
        pyramid: 'Pirâmide',
        pyramidTitle: 'Pirâmide de estrelas do GitHub',
        pyramidNote: 'Os repositórios do GitHub são agrupados pelo total de estrelas.',
        ai: 'IA / Agentes',
        aiTitle: 'Projetos de IA e agentes de código aberto',
        aiNote: 'Repositórios do tópico AI Agent no GitHub, ordenados pelo total de estrelas.',
        skillsSh: 'Skills.sh',
        skillsShTitle: 'Ranking do Skills.sh por instalações',
        skillsShNote: 'Itens públicos do Skills.sh, ordenados pelo total de instalações.',
        clawHub: 'ClawHub',
        clawHubTitle: 'Ranking do ClawHub por downloads',
        githubStars: 'Estrelas do GitHub',
        mcpStarsTitle: 'Projetos MCP por estrelas do GitHub',
        glama: 'Glama',
        glamaTitle: 'Servidores MCP em alta no Glama',
        glamaNote: 'Os itens seguem a ordem publicada pelo Glama.',
        registry: 'Registro oficial',
        registryTitle: 'Registro oficial de MCP',
        registryNote: 'Os itens seguem a ordem do registro oficial.',
        officialPlugins: 'Plugins oficiais',
        officialNote: 'Lista de plugins oficiais desta instalação do DSH.',
        catalog: 'Ranking por downloads',
        catalogNote: 'Itens públicos do catálogo da comunidade, ordenados por downloads nos últimos 30 dias.',
        communityStarsTitle: 'Plugins do DSH por estrelas do GitHub',
        communityStarsNote: 'Repositórios do tópico dsh-plugin no GitHub, ordenados pelo total de estrelas.',
        stars: 'estrelas',
        newStars: 'novas estrelas',
        repositories: 'repositórios',
        installs: 'instalações',
        downloads: 'downloads',
        recentDownloads: 'downloads em 30 dias',
        comparison: 'Histórico de estrelas do GitHub',
        repository: 'Repositório do GitHub',
        repositoryPlaceholder: 'owner/repo ou URL do repositório no GitHub',
        invalidRepository: 'Digite owner/repo ou a URL completa do repositório no GitHub.',
        comparisonLimit: 'Você pode comparar até 5 repositórios do GitHub.',
        viewChart: 'Ver gráfico',
        remove: 'Remover {repo}',
        byDate: 'Por data',
        byAge: 'Por idade do repositório',
        openChart: 'Abrir no Star History ↗',
        chartFailed: 'O gráfico está temporariamente indisponível. Você pode abri-lo no Star History.',
        retryChart: 'Recarregar gráfico',
        chartAlt: 'Histórico de estrelas no GitHub para {repos}',
        sampleShare: 'Parcela dos repositórios da amostra',
        removeComparison: 'Remover {repo} da comparação',
        addComparison: 'Adicionar {repo} à comparação',
        noMatches: 'Nenhum resultado encontrado.',
        empty: 'Esta fonte ainda não tem itens.',
        searching: 'Buscando…',
        loading: 'Carregando ranking…',
        retry: 'Tentar novamente',
        loadMore: 'Carregar mais',
        invalidRequest: 'A solicitação do ranking é inválida.',
        invalidSearch: 'Os parâmetros de busca ou paginação são inválidos.',
        sourceUnavailable: 'A fonte de dados está temporariamente indisponível. Tente novamente ou abra a página da fonte.',
        serviceUnavailable: 'Não foi possível acessar o serviço de rankings. Tente novamente ou abra a página da fonte.',
        loadFailed: 'Não foi possível carregar o ranking.',
        rankingTypes: 'Categorias de ranking',
        searchGroup: 'Buscar em {tab}',
        searchCurrentRanking: 'Buscar no ranking atual',
        searchFeed: 'Buscar em {feed}…',
        search: 'Buscar',
        clear: 'Limpar',
        categories: 'Categorias do GitHub',
        sources: 'Fontes do ranking',
      },
    }
    const tabs = [
      { id: 'github', feeds: [
        { id: 'weekly', label: 'weekly', title: 'weeklyTitle', source: 'Star History', url: home, unit: 'newStars' },
        { id: 'all-time', label: 'allTime', title: 'allTimeTitle', source: 'Star History', url: home, unit: 'stars' },
        { id: 'random', label: 'random', title: 'randomTitle', source: 'Star History', url: home, unit: 'stars' },
        { id: 'pyramid', label: 'pyramid', title: 'pyramidTitle', source: 'Star History', url: home, unit: 'repositories', note: 'pyramidNote' },
        { id: 'ai', label: 'ai', title: 'aiTitle', source: 'GitHub', url: 'https://github.com/topics/ai-agent', unit: 'stars', note: 'aiNote' },
      ] },
      { id: 'skills', feeds: [
        { id: 'skills-sh', label: 'skillsSh', title: 'skillsShTitle', source: 'Skills.sh', url: 'https://www.skills.sh/', unit: 'installs', note: 'skillsShNote' },
        { id: 'clawhub', label: 'clawHub', title: 'clawHubTitle', source: 'ClawHub', url: 'https://clawhub.ai/skills?sort=downloads', unit: 'downloads' },
      ] },
      { id: 'mcp', feeds: [
        { id: 'mcp-stars', label: 'githubStars', title: 'mcpStarsTitle', source: 'GitHub', url: 'https://github.com/topics/mcp-server', unit: 'stars' },
        { id: 'glama', label: 'glama', title: 'glamaTitle', source: 'Glama', url: 'https://glama.ai/mcp/servers', note: 'glamaNote' },
        { id: 'mcp-registry', label: 'registry', title: 'registryTitle', source: 'MCP Registry', url: 'https://registry.modelcontextprotocol.io/', note: 'registryNote' },
      ] },
      { id: 'official', feeds: [
        { id: 'dsh-official', label: 'officialPlugins', title: 'official', source: 'DeepSeek Harness', url: 'https://github.com/deepseek-ai/deepseek-harness', note: 'officialNote' },
      ] },
      { id: 'community', feeds: [
        { id: 'dsh-catalog', label: 'catalog', title: 'community', source: 'Awesome DSH Plugin', url: 'https://awesome-dsh-plugin.com/', unit: 'recentDownloads', note: 'catalogNote' },
        { id: 'dsh-community', label: 'githubStars', title: 'communityStarsTitle', source: 'GitHub', url: 'https://github.com/topics/dsh-plugin', unit: 'stars', note: 'communityStarsNote' },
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

    function Comparison({ entries, add, remove, i18n: { t, list } }) {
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
          setError('invalidRepository')
          return
        }
        if (!add(value)) {
          setError('comparisonLimit')
          return
        }
        setError('')
        setQuery('')
      }
      return h('section', { className: 'sstar-compare', 'aria-label': t('comparison') },
        h('h2', null, t('comparison')),
        h('form', { onSubmit: submit, className: 'sstar-form' },
          h('input', { type: 'search', value: query, onChange: event => setQuery(event.target.value),
            'aria-label': t('repository'), placeholder: t('repositoryPlaceholder'), maxLength: 190 }),
          h('button', { type: 'submit', className: 'sstar-primary' }, t('viewChart')),
        ),
        error && h('p', { role: 'alert', className: 'sstar-error' }, t(error)),
        entries.length > 0 && h('div', { className: 'sstar-comparison' },
          h('div', { className: 'sstar-repos' }, entries.map(value =>
            h('button', { key: value, type: 'button', onClick: () => remove(value), 'aria-label': t('remove', { repo: value }) }, value + ' ×'))),
          h('div', { className: 'sstar-chart-controls' },
            h('button', { type: 'button', 'aria-pressed': mode === 'date', onClick: () => setMode('date') }, t('byDate')),
            h('button', { type: 'button', 'aria-pressed': mode === 'timeline', onClick: () => setMode('timeline') }, t('byAge')),
            external(fullView, t('openChart')),
          ),
          chart === failed
            ? h('p', { role: 'status', className: 'sstar-error' }, t('chartFailed'), ' ',
              h('button', { type: 'button', onClick: () => setFailed('') }, t('retryChart')))
            : h('img', { key: chart, src: chart, alt: t('chartAlt', { repos: list.format(entries) }),
              loading: 'lazy', referrerPolicy: 'no-referrer', onError: () => setFailed(chart) }),
        ),
      )
    }

    function RankRow({ item, rank, feed, toggleRepo, compared, disabled, i18n: { t, number, resolveText } }) {
      const delta = item.rankChange
      const detail = [item.status && resolveText(item.status), item.detail].filter(Boolean).join(' · ')
      return h('li', { className: 'sstar-row' + (item.percent === undefined ? '' : ' sstar-tier') },
        h('span', { className: 'sstar-index', 'aria-hidden': true }, String(rank).padStart(2, '0')),
        h('div', { className: 'sstar-item' },
          external(item.href, resolveText(item.title), { className: 'sstar-item-title' }),
          item.subtitle && h('div', { className: 'sstar-subtitle' }, item.subtitle),
          item.description && h('p', null, resolveText(item.description)),
          item.percent !== undefined && h('div', { className: 'sstar-band', role: 'meter', 'aria-label': t('sampleShare'),
            'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': item.percent * 100 },
            h('span', { style: { width: Math.min(100, Math.sqrt(item.percent) * 100) + '%' } })),
        ),
        h('div', { className: 'sstar-numbers' },
          item.score !== undefined && h('strong', null, (feed.id === 'weekly' ? '+' : '') + number.format(item.score)),
          item.score !== undefined && feed.unit && h('small', null, t(feed.unit)),
          detail && h('small', null, detail),
          delta && (feed.id === 'weekly' || feed.id === 'all-time')
            ? h('small', { className: delta > 0 ? 'sstar-up' : 'sstar-down' },
              (delta > 0 ? '↑' : '↓') + number.format(Math.abs(delta))) : null,
        ),
        toggleRepo && item.repo && h('button', { type: 'button', className: 'sstar-compact',
          'aria-pressed': compared, 'aria-label': t(compared ? 'removeComparison' : 'addComparison', { repo: item.repo }),
          title: disabled ? t('comparisonLimit') : undefined,
          disabled, onClick: () => toggleRepo(item.repo) }, compared ? '✓' : '+'),
      )
    }

    function Ranking({ feed, query, scroll, load, entries, toggleRepo, i18n }) {
      const { t, date } = i18n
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
          if (!data.ok) {
            setState(value => ({ ...value, loading: false, error: data.code ?? 'loadFailed' }))
            return
          }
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
        } catch {
          if (!controller.signal.aborted) setState(value => ({ ...value, loading: false, error: 'loadFailed' }))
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

      const subtitle = state.period ? date.formatRange(...state.period) : feed.note && t(feed.note)
      return h('section', { className: 'sstar-ranking', 'aria-labelledby': 'sstar-feed-title', 'aria-busy': state.loading },
        h('div', { className: 'sstar-section-head' },
          h('div', null, h('h2', { id: 'sstar-feed-title' }, t(feed.title)), subtitle && h('p', null, subtitle)),
          external(feed.url, feed.source + ' ↗', { className: 'sstar-source' }),
        ),
        state.items.length > 0 && h('ol', { className: 'sstar-list' }, state.items.map((item, i) => {
          const compared = entries.some(value => value.toLowerCase() === item.repo?.toLowerCase())
          return h(RankRow, { key: item.id, item, rank: i + 1, feed, toggleRepo, compared, disabled: entries.length >= 5 && !compared, i18n })
        })),
        !state.loading && !state.error && !state.items.length && h('p', { className: 'sstar-message', role: 'status' },
          t(query ? 'noMatches' : 'empty')),
        state.loading && h('p', { className: 'sstar-message', role: 'status' }, t(query ? 'searching' : 'loading')),
        state.error && h('div', { className: 'sstar-message' }, h('p', { role: 'alert' }, t(state.error)),
          h('button', { type: 'button', onClick: request }, t('retry'))),
        !state.loading && !state.error && state.more && h('div', { ref: sentinel, className: 'sstar-message' },
          h('button', { type: 'button', onClick: request }, t('loadMore'))),
      )
    }

    function Panel({ load, i18n }) {
      const { t } = i18n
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
          h('div', { className: 'sstar-tabs', role: 'tablist', 'aria-label': t('rankingTypes'), onKeyDown: onTabs },
            tabs.map(value => h('button', { key: value.id, id: 'sstar-tab-' + value.id, type: 'button', role: 'tab',
              tabIndex: value === tab ? 0 : -1, 'aria-selected': value === tab, 'aria-controls': 'sstar-results',
              onClick: () => changeTab(value) }, t(value.id)))),
          h('form', { className: 'sstar-search', role: 'search', 'aria-label': t('searchGroup', { tab: t(tab.id) }),
            onSubmit: event => { event.preventDefault(); if (draft.trim() !== query) updateSearch(draft, true) } },
            h('input', { type: 'search', value: draft, maxLength: 100, onChange: event => updateSearch(event.target.value),
              'aria-label': t('searchCurrentRanking'), placeholder: t('searchFeed', { feed: t(feed.label) }) }),
            h('button', { type: 'submit' }, t('search')),
            draft && h('button', { type: 'button', onClick: () => updateSearch('', true) }, t('clear')),
          ),
        ),
        h('div', { ref: scroll, className: 'sstar-scroll', id: 'sstar-results', role: 'tabpanel',
          'aria-labelledby': 'sstar-tab-' + tab.id, tabIndex: 0 },
          h('div', { className: 'sstar-body' + (tab.feeds.length === 1 ? ' sstar-single' : '') },
            tab.feeds.length > 1 && h('nav', { className: 'sstar-rail', 'aria-label': t(tab.id === 'github' ? 'categories' : 'sources') },
              tab.feeds.map(value => h('button', { key: value.id, type: 'button', 'aria-pressed': value === feed,
                onClick: () => {
                  setFeeds({ ...feeds, [tab.id]: value.id })
                  if (scroll.current) scroll.current.scrollTop = 0
                } }, t(value.label)))),
            h('div', { className: 'sstar-main' },
              tab.id === 'github' && h(Comparison, { entries, add, remove, i18n }),
              h(Ranking, { key: feed.id + ':' + query, feed, query, scroll, load, entries, i18n, toggleRepo: tab.id === 'github' ? toggle : undefined }),
            ),
          ),
        ),
      )
    }

    function apply(ctx) {
      for (const [locale, dictionary] of Object.entries(messages)) {
        ctx.effect(() => ctx.locale.register(namespace, locale, dictionary), 'Super-Star translations (' + locale + ')')
      }
      const t = ctx.locale.bind(namespace)
      const resolveText = text => ctx.locale.resolveText(text)
      const subscribe = listener => ctx.locale.subscribe(listener)
      const getSnapshot = () => ctx.locale.getSnapshot()
      async function load({ feed, page, cursor, query: keyword }, signal) {
        const query = new URLSearchParams({ feed, page: String(page), cursor })
        if (keyword) query.set('q', keyword)
        const response = await fetch('api/dsh-super-star.list?' + query, { signal })
        if (!response.ok) return { ok: false, code: 'serviceUnavailable' }
        return response.json()
      }
      function SuperStar() {
        const { active } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
        const i18n = useMemo(() => {
          let locale = 'en'
          try {
            const regionalLocale = { zh: 'zh-CN', pt: 'pt-BR' }[active] ?? active
            locale = Intl.NumberFormat.supportedLocalesOf(regionalLocale)[0] ?? locale
          } catch (error) {
            if (!(error instanceof RangeError)) throw error
          }
          return {
            t, resolveText,
            number: new Intl.NumberFormat(locale),
            date: new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }),
            list: new Intl.ListFormat(locale),
          }
        }, [active])
        return h(Panel, { load, i18n })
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
    return { name: namespace, inject: ['slots', 'layout', 'locale'], apply }
  },
})
