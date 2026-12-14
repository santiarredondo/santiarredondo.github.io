# Catalog

Each folder here is one downloadable item on the site's catalog page: a script, policy, agent,
query or template.

```text
catalog/
  intune-stale-devices-report/
    metadata.json      required: what it is, what it needs, which files it has
    README.md          optional: shown on the item's page
    Get-StaleDevices.ps1
```

Rules, checked by `npm run validate:catalog` in CI:

- The folder name is lowercase with dashes, and is the item's URL.
- `metadata.json` matches the schema in `src/content.config.ts`. Every file it lists exists,
  and every file in the folder is listed (apart from `metadata.json` and `README.md`).
- Only text files with these extensions: `.ps1 .psm1 .kql .json .yaml .yml .md .bicep .csv .txt`.
  No binaries, archives or installers. Each file is 256 KB or less.
- Nothing that looks like a secret, tenant ID or tenant domain.
- Scripts don't download and run other code (`Invoke-Expression`, `DownloadString`,
  encoded commands).
- Set `tested` only after you've run the item yourself in a test tenant.
