import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { renderReadmes } from "./profile.mjs";
import { renderRepositoryList, renderRepositorySvg, selectRepositories } from "./repositories.mjs";

const root = process.cwd();
const config = JSON.parse(await readFile(path.join(root, "config", "profile.json"), "utf8"));
const introduction = await readFile(path.join(root, "config", "introduction.md"), "utf8");
const readme = await readFile(path.join(root, "README.md"), "utf8");
const distReadme = await readFile(path.join(root, "dist", "README.md"), "utf8");
const card = await readFile(path.join(root, "assets", "github-stats.png"));
const banner = await readFile(path.join(root, "assets", "01player-banner.png"));
const snapshot = JSON.parse(await readFile(path.join(root, "dist", "snapshot.json"), "utf8"));
const workflow = await readFile(path.join(root, ".github", "workflows", "update-profile.yml"), "utf8");
const deployGuide = await readFile(path.join(root, "docs", "DEPLOY.md"), "utf8");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
assert(card.subarray(0, 8).equals(pngSignature), "The generated stats card is not a valid PNG.");
assert(card.readUInt32BE(16) === 1226, "The pixel-profile card must be 1226 px wide.");
assert(card.readUInt32BE(20) === 430, "The pixel-profile card must be 430 px high.");
assert(card.length > 50_000, "The generated stats card is unexpectedly small.");

assert(banner.subarray(0, 8).equals(pngSignature), "The 01PLAYER banner is not a valid PNG.");

assert(snapshot.stats.username === config.username, "Snapshot does not match this profile.");
const generated = renderReadmes(introduction, snapshot);
assert(readme === generated.readme && distReadme === generated.illustrated, "Regenerate both views from the same snapshot.");
for (const page of [readme, distReadme]) {
  assert(page.includes(introduction.trim()), "Both views must include the complete introduction.");
  assert(!/查看图文版|全部仓库|\?tab=repositories|\/blob\/main\/dist\/README\.md/.test(page), "Do not add profile navigation buttons.");
}
const bannerMarkdown = "![零一玩家 01PLAYER 横幅](./assets/01player-banner.png)";
const profileContent = readme.slice(readme.indexOf("-->") + 3).trimStart();
assert(profileContent.startsWith(`${bannerMarkdown}\n\n${introduction.trim()}`), "Only the original banner should precede the introduction.");
assert(!/<(?:img|picture|source|iframe|object|video|embed)\b|!\[|raw\.githubusercontent\.com/i.test(profileContent.slice(bannerMarkdown.length)),
  "Keep the introduction, statistics and repository links independent of image requests.");
const overview = readme.indexOf("## GitHub 概览");
const projects = readme.indexOf("## 最近更新的项目");
assert(overview > readme.indexOf(introduction.trim()) && projects > overview, "Unexpected profile section order.");
for (const metric of ["totalStars", "totalCommits", "totalPRs", "totalIssues"]) {
  const value = snapshot.stats[metric];
  assert(Number.isInteger(value) && value >= 0 && readme.slice(overview, projects).includes(`**${value}**`), `Missing native statistic: ${metric}`);
}
const bannerPosition = distReadme.indexOf('src="../assets/01player-banner.png"');
const cardPosition = distReadme.indexOf('src="../assets/github-stats.png"');
const introPosition = distReadme.indexOf(introduction.trim());
assert(bannerPosition >= 0 && bannerPosition < introPosition && introPosition < cardPosition && cardPosition < distReadme.indexOf("### Repositories"),
  "The illustrated view must keep the banner, introduction, card and repositories in order.");
assert(!readme.includes("01-ai-club.png"), "README still references the removed club poster.");
assert(!readme.includes("这句话加粗") && !readme.includes("&#x20;"), "Editing instructions and pasted whitespace entities must not appear in the profile.");
assert(!readme.includes("这场 AI 革命"), "README still contains the removed manifesto line.");
assert(!readme.includes("AI 独立开发｜零一 AI 日新社 社长"), "README still contains the removed role line.");
assert(!readme.includes("以 AI 为引擎"), "README still contains the old motto.");
assert(Number.isInteger(config.repositoryLimit) && config.repositoryLimit > 0, "Repository limit must be a positive integer.");
assert(snapshot.repositories.length > 0 && snapshot.repositories.length <= config.repositoryLimit, "Generated repository count is invalid.");
for (const [index, repository] of snapshot.repositories.entries()) {
  assert(!config.excludeRepositories.includes(repository.name), "An excluded repository appears in the list.");
  assert(repository.url === `https://github.com/${config.username}/${repository.name}`, "Repository link is invalid.");
  const link = `href="${repository.url}"`;
  assert(readme.indexOf(link) > projects && readme.includes(`${link}>${repository.name}</a>`), "Missing text link to repository.");
  assert(distReadme.includes(link), "Missing illustrated repository link.");
  const row = renderRepositoryList([repository]);
  assert(readme.includes(row) && row.includes(`★ ${repository.stars}`) && row.includes(repository.updatedAt.slice(0, 10)), "Missing native repository details.");
  assert(repository.weeklyCommits === null || repository.weeklyCommits.every((count) => Number.isFinite(count) && count >= 0), "Commit activity contains invalid values.");
  for (const theme of ["dark", "light"]) {
    for (const suffix of ["", "-mobile"]) {
      const asset = `../assets/repositories/${index + 1}-${theme}${suffix}.svg`;
      const svg = await readFile(path.join(root, "dist", asset), "utf8");
      assert(distReadme.includes(asset), `Illustrated view must display the generated repository source: ${asset}`);
      assert(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), `Invalid SVG: ${asset}`);
      assert(svg.includes('aria-labelledby="title description"'), `SVG is missing accessible labels: ${asset}`);
    }
  }
}

const fixture = (name, privateValue, updatedAt) => ({ name, private: privateValue, updated_at: updatedAt });
const selected = selectRepositories([
  fixture("private-fixture", true, "2026-10-20"),
  fixture("excluded-fixture", false, "2026-10-19"),
  fixture("old-public", false, "2026-10-01"),
  fixture("latest-public", false, "2026-10-18"),
  fixture("middle-public", false, "2026-10-10")
], { excludeRepositories: ["excluded-fixture"], repositoryLimit: 2 });
assert(selected.map((repository) => repository.name).join(",") === "latest-public,middle-public", "Repository selection must exclude private repositories, respect exclusions, sort by update, and apply the limit.");
const svgFixture = { ...snapshot.repositories[0], name: 'long-repository-name-'.repeat(4), description: '<script>alert("test")</script> & 中文简介'.repeat(8), weeklyCommits: null };
const nativeFixture = renderRepositoryList([{
  ...svgFixture, description: '中文简介 <img src="x"> & "test"\n\n下一段', language: null, license: null
}]);
assert(!nativeFixture.includes("<img") && nativeFixture.includes("&lt;img") && nativeFixture.includes("&amp;") &&
  nativeFixture.includes("下一段") && !nativeFixture.includes("\n\n"), "Descriptions must stay literal inside one text row.");
const emptyFixture = renderRepositoryList([{ ...svgFixture, description: "", language: null }]);
assert(!emptyFixture.includes("<code>") && !emptyFixture.includes("null"), "Do not print missing metadata.");
const mobileSvg = renderRepositorySvg(svgFixture, { compact: true });
assert(!mobileSvg.includes("<script>"), "Repository content must be XML-escaped.");
assert(mobileSvg.includes("&lt;script&gt;"), "Escaped descriptions must remain readable.");
assert(mobileSvg.includes("Activity unavailable"), "Missing activity must not become a fabricated sparkline.");
assert(!mobileSvg.includes("<polyline"), "Missing activity must not draw a sparkline.");
const zeroActivity = renderRepositorySvg({ ...svgFixture, weeklyCommits: Array(52).fill(0) });
assert(zeroActivity.includes("<polyline") && !zeroActivity.includes("NaN"), "Zero commits must render a valid flat sparkline.");
for (const key of [
  "totalPRsMerged",
  "mergedPRsPercentage",
  "totalReviews",
  "totalDiscussionsStarted",
  "totalDiscussionsAnswered"
]) {
  assert(!(key in snapshot.stats), `Snapshot contains unsupported metric: ${key}`);
}
for (const key of ["brand", "featuredRepositories", "refreshTimezone"]) {
  assert(!(key in config), `Config contains unused field: ${key}`);
}
assert(!readme.includes("PROJECTS / 代表项目"), "README still contains the removed projects section.");
assert(!readme.includes("<table>"), "README still contains the removed project table.");
assert(!readme.includes("BUILD IN PUBLIC"), "README still contains the removed English footer.");
assert(!readme.includes("自动更新于"), "README still contains the removed update timestamp.");
assert(!readme.includes("LuciNyan/pixel-profile"), "README still contains the removed pixel-profile attribution.");
assert(workflow.includes('cron: "17 1 * * *"'), "Workflow must run daily at 01:17 UTC.");
assert(
  deployGuide.includes("once per day at 09:17 Asia/Shanghai (01:17 UTC)"),
  "Deployment guide does not match the daily workflow schedule."
);
assert(deployGuide.includes("public-data estimate"), "Deployment guide must explain the rank data boundary.");

console.log("All profile checks passed.");
