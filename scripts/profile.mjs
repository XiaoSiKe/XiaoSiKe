import { renderRepositoryList, renderRepositoryPictures } from "./repositories.mjs";

const notice = "<!-- Generated automatically. Edit config/introduction.md to update the introduction. -->";

export function renderReadmes(introduction, { generatedAt, stats, repositories }) {
  const year = generatedAt.slice(0, 4);

  const readme = `${notice}

${introduction.trim()}

## GitHub 概览

**${stats.totalStars}**&nbsp;Stars　 **${stats.totalPRs}**&nbsp;PR　 **${stats.totalIssues}**&nbsp;Issues　 **${stats.totalCommits}**&nbsp;Commits&nbsp;(${year})　 估算等级&nbsp;**${stats.rank.level}**

## 最近更新的项目

${renderRepositoryList(repositories)}
`;

  const illustrated = `${notice}

${introduction.trim()}

<br>

<div align="center">
  <img src="../assets/github-stats.png" width="100%" alt="GitHub 统计 · ${stats.totalStars} Stars · ${year} 年 ${stats.totalCommits} 次提交 · ${stats.totalPRs} PR · ${stats.totalIssues} Issues · 近一年参与的外部仓库 ${stats.contributedTo} · 估算等级 ${stats.rank.level}">
</div>

### Repositories

${renderRepositoryPictures(repositories)}
`;

  return { readme, illustrated };
}
