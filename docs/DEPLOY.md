# XiaoSiKe GitHub profile

GitHub renders this README as the profile because the public repository is named exactly `XiaoSiKe/XiaoSiKe`.

## How it updates

The **Refresh pixel profile** workflow runs once per day at 09:17 Asia/Shanghai (01:17 UTC), and remains available for manual dispatch. It generates two views from the same introduction and public data snapshot.

- `README.md` is the default GitHub profile. The heading, statistics and eight recently updated projects are ordinary text and links. The page remains readable when the raw image host returns errors. Keep it free of embedded images.
- `dist/README.md` is the optional illustrated view. It references the banner, the pixel-profile card and clickable repository SVGs under `../assets/`. The pictures adapt to light and dark themes and screen width. A return link is available above the introduction.
- The workflow validates both views before publishing a single commit. If generation or validation fails, visitors still get the last successful version.

The workflow only needs the repository-scoped `GITHUB_TOKEN` supplied by GitHub Actions. No personal token is stored as a repository secret.

## Data boundary

Repository totals and list entries are fetched through public GitHub endpoints. Only entries explicitly marked public are eligible for the list; configured exclusions apply before its limit. Private repository names and descriptions are never written to the README, generated assets, or snapshot. The snapshot records the displayed public repository metadata and the real weekly commit counts used in each chart.

If GitHub is preparing participation statistics or the optional endpoint is unavailable, the row displays “Activity unavailable” and refreshes on the next workflow run. A valid year with no commits is shown as a flat line.

Only metrics actually returned by those public endpoints are written to the snapshot. The displayed rank is a public-data estimate: unavailable private activity and review totals are not inferred.

## Local commands

```bash
npm ci
npm run generate
npm test
```

For layout changes, run `npm run generate -- --from-snapshot` and `npm test` to regenerate both views offline using the committed data and artwork. The regular generation command refreshes the data and artwork first.

Edit the shared text in `config/introduction.md`, the page templates in `scripts/profile.mjs`, and the repository rows in `scripts/repositories.mjs`. Limits, exclusions and card colors live in `config/profile.json`. The generated `assets/repositories/` directory is replaced on each live refresh.
