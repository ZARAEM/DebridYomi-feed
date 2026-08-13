# DebridYomi

DebridYomi is an anime-only Mangayomi extension that discovers torrent metadata
through keyless Torrentio endpoints and resolves explicitly cached files through
Real-Debrid, TorBox, and Premiumize. It returns HTTPS playback URLs only; it does
not provide a P2P fallback or start an uncached transfer.

The TypeScript source and release automation live in the private
`ZARAEM/DebridYomi` repository. Installable, generated artifacts are published to
the public `ZARAEM/DebridYomi-feed` repository because Mangayomi cannot
authenticate when it fetches an extension index or source script.

## Install

In Mangayomi, open **Settings → Browse → Anime repositories**, add this exact URL,
refresh the repository, and install **DebridYomi**:

```text
https://raw.githubusercontent.com/ZARAEM/DebridYomi-feed/main/anime_index.json
```

Version 1 targets Mangayomi 0.8.4 on Android and Windows. The published source
is classified as an anime JavaScript `single` source so Mangayomi plays the
resolved HTTPS URL directly rather than routing it through its torrent server.

## Configure accounts

Open DebridYomi's source preferences before playing an episode:

1. Read and enable the credential-storage acknowledgement.
2. Enable the providers you use and select their priority order.
3. Paste the corresponding Real-Debrid token, TorBox API key, and/or Premiumize
   API key.
4. Adjust Torrentio, quality, language, size, codec, and result-limit preferences
   if desired.

Credentials are sent only to their matching provider API. AniList supplies the
catalog, `anime-kitsu.strem.fun` maps episodes, and keyless Torrentio endpoints
supply info hashes and file metadata. None of those discovery services receives
a debrid credential.

> [!WARNING]
> Mangayomi currently displays these preference values without masking them and
> may include source preferences in backups. Anyone who can read the screen or a
> settings backup may be able to use your paid account. Do not share or upload
> such backups. Revoke a credential immediately if it or a generated playback
> URL is exposed.

## Cached-only behavior

- **Real-Debrid** uses the service's currently undocumented instant-availability
  response as a positive-only preflight. A disabled, missing, ambiguous, or
  negative response produces no Real-Debrid result and never adds the magnet.
  For a positive season-pack variant, DebridYomi selects the complete cached
  variant—as required for instant downloading—but matches and returns only the
  requested episode's link. This makes Real-Debrid cached-only behavior
  best-effort rather than a supported API guarantee.
- **TorBox** requires an explicit `/checkcached` hit and always creates with
  `add_only_if_cached=true` before requesting the selected file's short-lived
  direct URL.
- **Premiumize** requires an explicit `/api/cache/check` hit before invoking
  `/api/transfer/directdl` for the selected file.

Enabled providers are queried independently. One outage does not suppress valid
results from another provider. Playback choices are labeled `[RD]`, `[TB]`, or
`[PM]` and follow the configured provider priority. Multi-file torrents are
matched fail-closed; DebridYomi returns no result when it cannot identify the
requested episode unambiguously.

Use DebridYomi only with media you are legally entitled to access. The project is
not affiliated with Mangayomi, Torrentio, AniList, Kitsu, Real-Debrid, TorBox, or
Premiumize.

## Develop and verify

Requirements are Node.js 24 and npm. The runtime bundle has no npm dependencies:
all HTTP requests use Mangayomi's `Client` bridge and account preferences use its
`SharedPreferences` bridge.

```bash
npm ci
npm run check
```

`npm run build` creates these ignored, reproducible outputs:

- `dist/debridyomi.js` — one ES2020 IIFE with global `mangayomiSources` and
  `DefaultExtension` bindings and no source map;
- `assets/icon.png` — a deterministic 512×512 PNG generated with `pngjs`;
- `feed-out/` — the public repository layout, including immutable versioned
  assets, metadata, legal notices, and SHA-256 checksums.

The validator evaluates the bundle in a mocked Mangayomi environment, verifies
the public globals, rejects unsupported runtime loaders, validates the icon and
feed schema, and confirms every immutable checksum.

### Paid-account smoke tests

Provider tests with real accounts are opt-in and must run only on a maintainer
workstation. Copy `.env.example` to the ignored `.env`, use short-lived or
dedicated credentials where the provider supports them, and never enable these
tests in CI. For every provider, verify:

- a cached single-file torrent resolves and seeks successfully;
- a cached season pack resolves the requested episode, not the largest file;
- an uncached or ambiguous candidate creates no transfer and returns no result;
- an expired generated link is regenerated on the next video-list request;
- authentication, quota, and rate-limit errors contain no token, response body,
  info hash, magnet, or generated URL.

Inspect each provider account after the run. Cached Real-Debrid or TorBox entries
may remain because Mangayomi's JavaScript bridge does not expose a safe DELETE
request for cleanup.

Before promoting a release, install the raw feed on Mangayomi 0.8.4 on both
Android and Windows and complete the same playback, seeking, link-regeneration,
and account-side-effect checks. Record that manual sign-off outside the public
artifact repository; never include a credential or generated URL in the record.

## Release feed

The public feed repository must exist before the first release. Give the private
source workflow a dedicated write-enabled SSH deploy key scoped only to the feed:

```bash
ssh-keygen -t ed25519 -C "debridyomi-feed" -f debridyomi-feed-key
gh repo deploy-key add debridyomi-feed-key.pub --allow-write --repo ZARAEM/DebridYomi-feed
gh secret set FEED_DEPLOY_KEY --repo ZARAEM/DebridYomi < debridyomi-feed-key
```

Store the private key securely, then remove both local key files after confirming
the secret and deploy key are installed. Do not reuse a personal SSH key.

To publish, update `package.json` and the source descriptor to the same version,
run `npm run check`, commit, and create a matching tag such as `v1.0.100`. The
release workflow builds from that tag, refuses to overwrite an existing version
directory, and performs two pushes:

1. publish `releases/vX.Y.Z/` immutable assets;
2. atomically point `anime_index.json` and the root metadata at those assets.

Mangayomi's current comparator pads version components to two characters. Keep
version component widths stable and monotonically increase the patch number.

### Rollback

Never modify or delete a published version directory and never lower the version
in `anime_index.json`. Revert the faulty source change, choose a new higher
version, rebuild and validate it, and publish a new tag. The new feed entry is the
rollback. Older assets remain available for auditability, but only the newest
feed version is supported.

## Attribution and license

DebridYomi is licensed under Apache-2.0. Its catalog and discovery design is
adapted from the historical Aniyomi Torrentio Anime extension pinned at commit
`ad842e164582c7ba4fa267c8678ee0c95c029bfc`. See [NOTICE](NOTICE) for attribution.
