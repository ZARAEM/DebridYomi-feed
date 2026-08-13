# Security policy

## Credential model

DebridYomi runs entirely inside Mangayomi. Provider credentials are entered into
Mangayomi source preferences and are never sent to AniList, Kitsu, Torrentio, or
the DebridYomi build pipeline. There is no DebridYomi proxy or account service.

Mangayomi currently displays EditText preference values without masking them and
may include source preferences in backups. Treat a backup containing extension
settings as a secret. Do not share it, store it unencrypted, or attach it to an
issue. If a backup or generated playback URL is exposed, revoke the affected
provider credential immediately.

Resolved Real-Debrid, TorBox, and Premiumize URLs are bearer capabilities. The
extension generates them just in time and must not log or persist them. TorBox's
download request also carries the account token in its URL; diagnostic reports
must redact the complete URL, not only the query value.

## Supported versions

Security fixes are provided for the newest version in `anime_index.json` only.
An older immutable artifact remains downloadable for reproducibility, but is not
considered supported after a newer feed version is published.

## Reporting a vulnerability

Do not open a public issue containing a token, generated stream URL, response
body, or private source excerpt. Use GitHub's private vulnerability reporting at
<https://github.com/ZARAEM/DebridYomi-feed/security/advisories/new>. If that form
is unavailable, contact the repository owner through their GitHub profile and
ask for a private reporting channel before sharing technical details.

Include the extension version, Mangayomi version and platform, affected provider,
and minimal reproduction steps. Replace every credential, authorization header,
magnet hash, and generated link with a clear redaction marker.

## Maintainer controls

- Runtime credentials must never be added to source, fixtures, snapshots, Actions
  variables, or Actions secrets.
- Paid-account smoke tests run only on a maintainer workstation with an ignored
  `.env` file. They are never enabled in CI.
- `FEED_DEPLOY_KEY` is the only release secret. It must be an SSH deploy key with
  write access to `ZARAEM/DebridYomi-feed` and no access to other repositories.
- Release assets are immutable. A compromised or faulty release is replaced by a
  new, higher version; published files are never overwritten.
