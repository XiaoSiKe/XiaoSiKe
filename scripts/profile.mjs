import { renderRepositoryList, renderRepositoryPictures } from "./repositories.mjs";

const notice = "<!-- Generated automatically. Edit config/introduction.md to update the introduction. -->";

export function renderReadmes(introduction, { generatedAt, stats, repositories }) {
  const profile = `https://github.com/${encodeURIComponent(stats.username)}`;
  const all = `${profile}?tab=repositories`;
  const gallery = `${profile}/${encodeURIComponent(stats.username)}/blob/main/dist/README.md`;
  const year = generatedAt.slice(0, 4);

  // The profile must remain complete even when GitHub's image hosts are unavailable.
  const readme = `${notice}

<h1 align="center">🎮 零一玩家 · 01PLAYER</h1>

<p align="center"><a href="${all}">全部仓库</a> &nbsp;·&nbsp; <a href="${gallery}">查看图文版</a></p>

${introduction.trim()}

## GitHub 概览

**${stats.totalStars}**&nbsp;Stars　 **${stats.totalPRs}**&nbsp;PR　 **${stats.totalIssues}**&nbsp;Issues　 **${stats.totalCommits}**&nbsp;Commits&nbsp;(${year})　 估算等级&nbsp;**${stats.rank.level}**

## 最近更新的项目

${renderRepositoryList(repositories)}

[查看全部仓库 →](${all})
`;

  const illustrated = `${notice}

<p align="center"><img src="../assets/01player-banner.png" alt="零一玩家 01PLAYER" width="100%"></p>

<p align="center"><a href="${profile}">返回个人主页</a> &nbsp;·&nbsp; <a href="${all}">全部仓库</a></p>

${introduction.trim()}

<br>

<div align="center">
  <img src="../assets/github-stats.png" width="100%" alt="GitHub 统计 · ${stats.totalStars} Stars · ${year} 年 ${stats.totalCommits} 次提交 · ${stats.totalPRs} PR · ${stats.totalIssues} Issues · 近一年参与的外部仓库 ${stats.contributedTo} · 估算等级 ${stats.rank.level}">
</div>

### Repositories

${renderRepositoryPictures(repositories)}

[查看全部仓库 →](${all})
`;

  return { readme, illustrated };
}
