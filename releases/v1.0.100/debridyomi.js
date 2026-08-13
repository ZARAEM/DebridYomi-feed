"use strict";
var __DebridYomiBundle = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    DefaultExtension: () => DefaultExtension,
    mangayomiSources: () => mangayomiSources
  });

  // src/constants.ts
  var EXTENSION_VERSION = "1.0.100";
  var SOURCE_ID = 2026081301;
  var ENDPOINTS = {
    anilist: "https://graphql.anilist.co",
    kitsu: "https://anime-kitsu.strem.fun",
    torrentio: "https://torrentio.strem.fun",
    realDebrid: "https://api.real-debrid.com/rest/1.0",
    torbox: "https://api.torbox.app/v1/api",
    premiumize: "https://www.premiumize.me/api"
  };
  var PROVIDER_LABELS = {
    real_debrid: "RD",
    torbox: "TB",
    premiumize: "PM"
  };
  var SOURCE_DESCRIPTOR = {
    id: SOURCE_ID,
    name: "DebridYomi",
    lang: "all",
    baseUrl: "https://anilist.co",
    apiUrl: ENDPOINTS.anilist,
    iconUrl: "https://raw.githubusercontent.com/ZARAEM/DebridYomi-feed/main/releases/v1.0.100/icon.png",
    sourceCodeUrl: "https://raw.githubusercontent.com/ZARAEM/DebridYomi-feed/main/releases/v1.0.100/debridyomi.js",
    typeSource: "single",
    itemType: 1,
    sourceCodeLanguage: 1,
    version: EXTENSION_VERSION,
    appMinVerReq: "",
    pkgPath: "",
    notes: "Cached debrid streaming for personal use. Credentials are visible in source settings and may be included in backups."
  };

  // src/catalog/anilist.ts
  var MEDIA_FIELDS = `
  id
  isAdult
  title { romaji english native }
  synonyms
  coverImage { extraLarge large medium }
  bannerImage
  description(asHtml: false)
  status
  format
  genres
  studios(isMain: true) { nodes { name } }
`;
  var POPULAR_QUERY = `
  query DebridYomiPopular($page: Int!) {
    Page(page: $page, perPage: 30) {
      pageInfo { hasNextPage }
      media(type: ANIME, isAdult: false, sort: TRENDING_DESC) { ${MEDIA_FIELDS} }
    }
  }
`;
  var LATEST_QUERY = `
  query DebridYomiLatest($page: Int!) {
    Page(page: $page, perPage: 30) {
      pageInfo { hasNextPage }
      airingSchedules(sort: TIME_DESC, notYetAired: false) {
        media { ${MEDIA_FIELDS} }
      }
    }
  }
`;
  var SEARCH_QUERY = `
  query DebridYomiSearch($page: Int!, $search: String!) {
    Page(page: $page, perPage: 30) {
      pageInfo { hasNextPage }
      media(type: ANIME, isAdult: false, search: $search, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
    }
  }
`;
  var DETAIL_QUERY = `
  query DebridYomiDetail($id: Int!) {
    Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} }
  }
`;
  function text(value2) {
    const result = value2?.trim();
    return result ? result : void 0;
  }
  function decodeEntities(value2) {
    const named = {
      amp: "&",
      apos: "'",
      gt: ">",
      hellip: "…",
      lt: "<",
      nbsp: " ",
      quot: '"'
    };
    return value2.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (entity[0] === "#") {
        const hexadecimal = entity[1]?.toLowerCase() === "x";
        const codePoint = Number.parseInt(entity.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
        if (Number.isFinite(codePoint) && codePoint > 0 && codePoint <= 1114111) {
          try {
            return String.fromCodePoint(codePoint);
          } catch {
            return match;
          }
        }
        return match;
      }
      return named[entity.toLowerCase()] ?? match;
    });
  }
  function cleanDescription(value2) {
    const cleaned = value2?.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p\s*>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
    return cleaned ? decodeEntities(cleaned) : void 0;
  }
  function titleFor(media, preferred) {
    const title = media.title ?? {};
    const ordered = [title[preferred], title.romaji, title.english, title.native, ...media.synonyms ?? []];
    for (const candidate of ordered) {
      const result = text(candidate);
      if (result) return result;
    }
    return `Anime ${media.id ?? "unknown"}`;
  }
  function statusFor(status) {
    switch (status) {
      case "RELEASING":
        return 0;
      case "FINISHED":
        return 1;
      case "HIATUS":
        return 2;
      case "CANCELLED":
        return 3;
      default:
        return 5;
    }
  }
  function toCard(media, preferred) {
    if (!Number.isInteger(media.id) || (media.id ?? 0) <= 0 || media.isAdult === true) return void 0;
    const id = media.id;
    const studios = (media.studios?.nodes ?? []).map((studio) => text(studio?.name)).filter((name) => Boolean(name));
    const genres = (media.genres ?? []).map((genre) => text(genre)).filter((genre) => Boolean(genre));
    const imageUrl = text(media.coverImage?.extraLarge) ?? text(media.coverImage?.large) ?? text(media.coverImage?.medium) ?? text(media.bannerImage);
    const description = cleanDescription(media.description);
    const author = studios.length ? studios.join(", ") : void 0;
    const card = {
      name: titleFor(media, preferred),
      link: `https://anilist.co/anime/${id}`,
      status: statusFor(media.status),
      genre: genres
    };
    if (imageUrl) card.imageUrl = imageUrl;
    if (description) card.description = description;
    if (author) {
      card.author = author;
      card.artist = author;
    }
    return card;
  }
  function extractAniListId(url) {
    const trimmed = url.trim();
    const match = trimmed.match(/(?:^|\/)anime\/(\d+)(?:\/|$)/i) ?? trimmed.match(/^(\d+)$/);
    const id = Number(match?.[1]);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("AniList detail URL is invalid.");
    return id;
  }
  function normalizePage(page) {
    return Number.isSafeInteger(page) && page > 0 ? page : 1;
  }
  var AniListClient = class {
    constructor(transport) {
      this.transport = transport;
    }
    async popular(page, preferredTitle) {
      const data = await this.query(POPULAR_QUERY, { page: normalizePage(page) });
      return this.mediaPage(data.Page?.media, data.Page?.pageInfo, preferredTitle);
    }
    async latest(page, preferredTitle) {
      const data = await this.query(LATEST_QUERY, { page: normalizePage(page) });
      const media = (data.Page?.airingSchedules ?? []).map((schedule) => schedule?.media ?? null);
      return this.mediaPage(media, data.Page?.pageInfo, preferredTitle);
    }
    async search(query, page, preferredTitle) {
      const search = query.trim();
      if (!search) return { list: [], hasNextPage: false };
      const data = await this.query(SEARCH_QUERY, { page: normalizePage(page), search });
      return this.mediaPage(data.Page?.media, data.Page?.pageInfo, preferredTitle);
    }
    async detail(url, preferredTitle) {
      const id = extractAniListId(url);
      const data = await this.query(DETAIL_QUERY, { id });
      const media = data.Media;
      if (!media || media.isAdult === true) throw new Error("AniList title is unavailable.");
      const card = toCard(media, preferredTitle);
      if (!card) throw new Error("AniList title is unavailable.");
      const result = { ...card, anilistId: id };
      const format = text(media.format);
      if (format) result.format = format;
      return result;
    }
    async query(query, variables) {
      const response = await this.transport.postJson(
        ENDPOINTS.anilist,
        { accept: "application/json" },
        { query, variables }
      );
      if (response.status !== 200 || !response.data || response.data.errors?.length || !response.data.data) {
        throw new Error("AniList request failed.");
      }
      return response.data.data;
    }
    mediaPage(media, pageInfo, preferredTitle) {
      const seen = /* @__PURE__ */ new Set();
      const list = [];
      for (const item of media ?? []) {
        if (!item || item.isAdult === true || !item.id || seen.has(item.id)) continue;
        const card = toCard(item, preferredTitle);
        if (!card) continue;
        seen.add(item.id);
        list.push(card);
      }
      return { list, hasNextPage: pageInfo?.hasNextPage === true };
    }
  };

  // src/catalog/kitsu.ts
  var REFERENCE_PREFIX = "debridyomi:episode:";
  var VALID_KITSU_ID = /^kitsu:\d+(?::\d+)?$/;
  function clean(value2) {
    const result = value2?.trim();
    return result ? result : void 0;
  }
  function normalizeType(value2) {
    return value2?.toLowerCase() === "movie" ? "movie" : "series";
  }
  function validId(id) {
    const normalized = id.trim().toLowerCase();
    if (!VALID_KITSU_ID.test(normalized)) throw new Error("Kitsu episode identifier is invalid.");
    return normalized;
  }
  function encodeEpisodeReference(reference) {
    const type = reference.type === "movie" ? "movie" : "series";
    return `${REFERENCE_PREFIX}${type}:${encodeURIComponent(validId(reference.id))}`;
  }
  function decodeEpisodeReference(value2) {
    const match = value2.trim().match(/^debridyomi:episode:(movie|series):(.+)$/);
    if (!match?.[1] || !match[2]) throw new Error("DebridYomi episode reference is invalid.");
    let id;
    try {
      id = decodeURIComponent(match[2]);
    } catch {
      throw new Error("DebridYomi episode reference is invalid.");
    }
    return { type: match[1], id: validId(id) };
  }
  function compareVideos(left, right) {
    const season = (left.season ?? 1) - (right.season ?? 1);
    if (season) return season;
    const episode = (left.episode ?? Number.MAX_SAFE_INTEGER) - (right.episode ?? Number.MAX_SAFE_INTEGER);
    if (episode) return episode;
    return (left.released ?? "").localeCompare(right.released ?? "") || (left.id ?? "").localeCompare(right.id ?? "");
  }
  function validReleaseTime(released) {
    if (!released) return void 0;
    const timestamp = Date.parse(released);
    return Number.isFinite(timestamp) ? timestamp : void 0;
  }
  function episodeName(video, type, fallbackName) {
    const title = clean(video.title);
    if (type === "movie") return fallbackName ?? title ?? "Movie";
    const number = Number.isFinite(video.episode) && (video.episode ?? 0) > 0 ? String(video.episode) : "?";
    if (!title || title.toLowerCase() === `episode ${number}`.toLowerCase()) return `Episode ${number}`;
    return `Episode ${number} - ${title}`;
  }
  var KitsuClient = class {
    constructor(transport, now = Date.now) {
      this.transport = transport;
      this.now = now;
    }
    async episodes(anilistId, includeUpcoming) {
      if (!Number.isSafeInteger(anilistId) || anilistId <= 0) throw new Error("AniList identifier is invalid.");
      const externalId = encodeURIComponent(`anilist:${anilistId}`);
      const response = await this.transport.getJson(`${ENDPOINTS.kitsu}/meta/series/${externalId}.json`, {
        accept: "application/json"
      });
      if (response.status !== 200 || !response.data?.meta) throw new Error("Kitsu episode metadata is unavailable.");
      const meta = response.data.meta;
      const type = normalizeType(meta.type ?? meta.animeType);
      const metaId = meta.id ? validId(meta.id) : void 0;
      const now = this.now();
      const seen = /* @__PURE__ */ new Set();
      const videos = (meta.videos ?? []).filter((video) => Boolean(video)).sort(compareVideos);
      const episodes = [];
      let validVideoCount = 0;
      for (const video of videos) {
        const id = clean(video.id);
        if (!id || !VALID_KITSU_ID.test(id.toLowerCase())) continue;
        const normalizedId = validId(id);
        validVideoCount += 1;
        if (seen.has(normalizedId)) continue;
        const releasedAt = validReleaseTime(video.released);
        if (!includeUpcoming && releasedAt !== void 0 && releasedAt > now) continue;
        seen.add(normalizedId);
        const item = {
          name: episodeName(video, type, clean(meta.name)),
          url: encodeEpisodeReference({ type, id: normalizedId })
        };
        const released = clean(video.released);
        const thumbnail = clean(video.thumbnail);
        const overview = clean(video.overview);
        const duration = clean(meta.runtime);
        if (released) item.dateUpload = released;
        if (thumbnail) item.thumbnailUrl = thumbnail;
        if (overview) item.description = overview;
        if (duration) item.duration = duration;
        episodes.push(item);
      }
      if (type === "movie" && episodes.length === 0 && validVideoCount === 0 && metaId) {
        const item = {
          name: clean(meta.name) ?? "Movie",
          url: encodeEpisodeReference({ type: "movie", id: metaId })
        };
        const duration = clean(meta.runtime);
        if (duration) item.duration = duration;
        episodes.push(item);
      }
      if (episodes.length === 0 && validVideoCount > 0) return [];
      if (episodes.length === 0) throw new Error("Kitsu returned no eligible episodes.");
      return episodes;
    }
  };

  // src/discovery/torrentio.ts
  var HASH_PATTERN = /^[a-f0-9]{40}$/i;
  var SIZE_PATTERN = /(?:💾\s*)?(\d+(?:\.\d+)?)\s*(B|KB|KiB|MB|MiB|GB|GiB|TB|TiB)\b/i;
  var DUB_PATTERN = /\b(dub(?:bed)?|dual[ ._-]*audio|multi[ ._-]*audio)\b/i;
  var EFFICIENT_CODEC_PATTERN = /\b(?:x265|h\.?265|hevc|av1)\b/i;
  var RESOLUTION_PATTERN = /\b(2160p|4k|1080p|720p|480p)\b/i;
  var LANGUAGE_TERMS = {
    english: ["english", "eng", "🇬🇧", "🇺🇸"],
    japanese: ["japanese", "jpn", "ja", "🇯🇵"],
    russian: ["russian", "rus", "🇷🇺"],
    italian: ["italian", "ita", "🇮🇹"],
    portuguese: ["portuguese", "por", "🇵🇹", "🇧🇷"],
    spanish: ["spanish", "spa", "🇪🇸"],
    latino: ["latino", "latin american", "latam", "🇲🇽"],
    korean: ["korean", "kor", "🇰🇷"],
    chinese: ["chinese", "chi", "zho", "🇨🇳"],
    taiwanese: ["taiwanese", "🇹🇼"],
    french: ["french", "fre", "fra", "🇫🇷"],
    german: ["german", "ger", "deu", "🇩🇪"],
    dutch: ["dutch", "nld", "🇳🇱"],
    hindi: ["hindi", "hin", "🇮🇳"],
    polish: ["polish", "pol", "🇵🇱"],
    ukrainian: ["ukrainian", "ukr", "🇺🇦"],
    turkish: ["turkish", "tur", "🇹🇷"],
    arabic: ["arabic", "ara", "🇸🇦"],
    persian: ["persian", "fas", "per", "🇮🇷"],
    hebrew: ["hebrew", "heb", "🇮🇱"],
    vietnamese: ["vietnamese", "vie", "🇻🇳"],
    indonesian: ["indonesian", "ind", "🇮🇩"],
    malay: ["malay", "msa", "may", "🇲🇾"],
    thai: ["thai", "tha", "🇹🇭"]
  };
  function clean2(value2) {
    const result = value2?.replace(/\r/g, "").trim();
    return result ? result : void 0;
  }
  function safeConfigValues(values) {
    return values.map((value2) => value2.trim().toLowerCase()).filter((value2) => /^[a-z0-9_-]+$/.test(value2));
  }
  function configPath(preferences) {
    const values = [];
    const providers = safeConfigValues(preferences.torrentProviders);
    const languages2 = safeConfigValues(preferences.languagePriority);
    const qualities = safeConfigValues(preferences.excludedQualities);
    if (providers.length) values.push(["providers", providers.join(",")]);
    if (preferences.sort !== "quality") values.push(["sort", preferences.sort]);
    if (languages2.length) values.push(["language", languages2.join(",")]);
    if (qualities.length) values.push(["qualityfilter", qualities.join(",")]);
    values.push(["limit", String(Math.min(10, Math.max(1, preferences.candidateLimit || 10)))]);
    if (preferences.maxSizeGb && Number.isFinite(preferences.maxSizeGb) && preferences.maxSizeGb > 0) {
      values.push(["sizefilter", `${preferences.maxSizeGb}GB`]);
    }
    return values.map(([key, value2]) => `${key}=${value2}`).join("|");
  }
  function bytesFromSize(value2) {
    if (typeof value2 === "number") return Number.isFinite(value2) && value2 > 0 ? Math.round(value2) : void 0;
    if (!value2) return void 0;
    const match = value2.match(SIZE_PATTERN);
    if (!match?.[1] || !match[2]) return void 0;
    const amount = Number(match[1]);
    if (!Number.isFinite(amount) || amount <= 0) return void 0;
    const unit = match[2].toLowerCase();
    const prefix = unit[0] ?? "b";
    const exponent = ["b", "k", "m", "g", "t"].indexOf(prefix);
    if (exponent < 0) return void 0;
    return Math.round(amount * 1024 ** exponent);
  }
  function sizeFromStream(stream, title) {
    return bytesFromSize(stream.behaviorHints?.videoSize) ?? bytesFromSize(title);
  }
  function qualityFromStream(stream, title) {
    const nameLines = clean2(stream.name)?.split("\n").map((line) => line.trim()).filter(Boolean) ?? [];
    const labelled = nameLines.length > 1 ? nameLines.slice(1).join(" ") : void 0;
    return labelled ?? title.match(RESOLUTION_PATTERN)?.[1] ?? "Unknown";
  }
  function filePathFromStream(stream, title) {
    const lines = title.split("\n").map((line) => line.trim()).filter(Boolean);
    const statisticsIndex = lines.findIndex((line) => /(?:👤|💾|⚙️)/u.test(line));
    if (statisticsIndex > 1) return clean2(lines[statisticsIndex - 1]);
    if (lines.length > 1 && !SIZE_PATTERN.test(lines[1] ?? "")) return clean2(lines[1]);
    return clean2(stream.behaviorHints?.filename);
  }
  function releaseTitle(title, filename) {
    const firstLine = clean2(title.split("\n")[0]);
    return firstLine ?? filename.replace(/\\/g, "/").split("/").pop() ?? filename;
  }
  function excludedByQuality(quality, title, filters) {
    const selected = new Set(safeConfigValues(filters));
    if (selected.size === 0) return false;
    const base = quality.match(RESOLUTION_PATTERN)?.[1]?.toLowerCase();
    const haystack = `${quality} ${title}`;
    if (selected.has("brremux") && /\b(?:blu-?ray\s*)?remux\b/i.test(haystack)) return true;
    if (selected.has("hdrall") && /\b(?:hdr(?:10\+?)?|dolby[ ._-]*vision|dv)\b/i.test(haystack)) return true;
    if (selected.has("dolbyvision") && /\b(?:dolby[ ._-]*vision|dv)\b/i.test(haystack)) return true;
    if (selected.has("dolbyvisionwithhdr") && /\b(?:dolby[ ._-]*vision|dv)\b/i.test(haystack) && /\bhdr\b/i.test(haystack)) return true;
    if (selected.has("threed") && /\b3d\b/i.test(haystack)) return true;
    if (selected.has("nonthreed") && !/\b3d\b/i.test(haystack)) return true;
    if (selected.has("4k") && (base === "4k" || base === "2160p")) return true;
    if (base && selected.has(base)) return true;
    if (selected.has("scr") && /\b(?:scr|screener)\b/i.test(haystack)) return true;
    if (selected.has("cam") && /\b(?:cam|telesync|telecine)\b/i.test(haystack)) return true;
    if (selected.has("unknown") && !base) return true;
    if (selected.has("other") && base === void 0 && !/\b(?:scr|screener|cam|telesync|telecine)\b/i.test(haystack)) return true;
    return false;
  }
  function buildMagnet(hash, filename, sources) {
    const parts = [`xt=urn:btih:${hash}`, `dn=${encodeURIComponent(filename)}`];
    const trackers = /* @__PURE__ */ new Set();
    for (const source of sources ?? []) {
      if (!source?.startsWith("tracker:")) continue;
      const tracker = source.slice("tracker:".length).trim();
      if (!/^https?:\/\/|^udp:\/\//i.test(tracker) || trackers.has(tracker)) continue;
      trackers.add(tracker);
      parts.push(`tr=${encodeURIComponent(tracker)}`);
    }
    return `magnet:?${parts.join("&")}`;
  }
  function parseCandidate(stream, sourceRank) {
    const hash = clean2(stream.infoHash)?.toLowerCase();
    const rawFileIdx = stream.fileIdx;
    let fileIdx = Number.NaN;
    if (typeof rawFileIdx === "number") fileIdx = rawFileIdx;
    else if (typeof rawFileIdx === "string" && /^\d+$/.test(rawFileIdx.trim())) fileIdx = Number(rawFileIdx);
    const title = clean2(stream.title) ?? "";
    const filename = filePathFromStream(stream, title);
    if (!hash || !HASH_PATTERN.test(hash) || !Number.isSafeInteger(fileIdx) || fileIdx < 0 || !filename) return void 0;
    const quality = qualityFromStream(stream, title);
    const release = releaseTitle(title, filename);
    const size = sizeFromStream(stream, title);
    const candidate = {
      infoHash: hash,
      fileIdx,
      filename,
      quality,
      title: release,
      magnet: buildMagnet(hash, filename, stream.sources),
      rank: sourceRank,
      sourceRank,
      searchText: `${release}
${filename}
${title}
${quality}`.toLowerCase()
    };
    if (size) candidate.size = size;
    return candidate;
  }
  function languageRank(candidate, priorities) {
    const normalized = safeConfigValues(priorities);
    for (let index = 0; index < normalized.length; index += 1) {
      const terms = LANGUAGE_TERMS[normalized[index] ?? ""] ?? [normalized[index] ?? ""];
      if (terms.some((term) => term.length > 1 && candidate.searchText.includes(term.toLowerCase()))) return index;
    }
    return normalized.length;
  }
  function prioritizedSort(candidates, preferences) {
    return candidates.sort((left, right) => {
      if (preferences.prioritizeDubbed) {
        const dubbed = Number(DUB_PATTERN.test(right.searchText)) - Number(DUB_PATTERN.test(left.searchText));
        if (dubbed) return dubbed;
      }
      if (preferences.prioritizeEfficientCodecs) {
        const efficient = Number(EFFICIENT_CODEC_PATTERN.test(right.searchText)) - Number(EFFICIENT_CODEC_PATTERN.test(left.searchText));
        if (efficient) return efficient;
      }
      if (preferences.languagePriority.length) {
        const language = languageRank(left, preferences.languagePriority) - languageRank(right, preferences.languagePriority);
        if (language) return language;
      }
      return left.sourceRank - right.sourceRank;
    });
  }
  function withinSize(candidate, preferences) {
    if (candidate.size === void 0) return preferences.minSizeGb === void 0 && preferences.maxSizeGb === void 0;
    const sizeGb = candidate.size / 1024 ** 3;
    if (preferences.minSizeGb !== void 0 && sizeGb < preferences.minSizeGb) return false;
    if (preferences.maxSizeGb !== void 0 && sizeGb > preferences.maxSizeGb) return false;
    return true;
  }
  var TorrentioClient = class {
    constructor(transport) {
      this.transport = transport;
    }
    async discover(episodeUrl, preferences) {
      const reference = decodeEpisodeReference(episodeUrl);
      const baseUrl = preferences.torrentioBaseUrl.trim().replace(/\/+$/, "");
      if (!/^https:\/\//i.test(baseUrl)) throw new Error("Torrentio base URL must use HTTPS.");
      const configuration = configPath(preferences);
      const url = `${baseUrl}/${configuration ? `${configuration}/` : ""}stream/${reference.type}/${reference.id}.json`;
      const response = await this.transport.getJson(url, { accept: "application/json" });
      if (response.status !== 200 || !response.data || !Array.isArray(response.data.streams)) {
        throw new Error("Torrentio discovery request failed.");
      }
      const seen = /* @__PURE__ */ new Set();
      const candidates = [];
      for (let index = 0; index < response.data.streams.length; index += 1) {
        const stream = response.data.streams[index];
        if (!stream) continue;
        const candidate = parseCandidate(stream, index);
        if (!candidate || excludedByQuality(candidate.quality, candidate.searchText, preferences.excludedQualities)) continue;
        if (!withinSize(candidate, preferences)) continue;
        const identity = `${candidate.infoHash}:${candidate.fileIdx}`;
        if (seen.has(identity)) continue;
        seen.add(identity);
        candidates.push(candidate);
      }
      const limit = Math.min(10, Math.max(1, preferences.candidateLimit || 10));
      return prioritizedSort(candidates, preferences).slice(0, limit).map((candidate, rank) => {
        const result = {
          infoHash: candidate.infoHash,
          fileIdx: candidate.fileIdx,
          filename: candidate.filename,
          quality: candidate.quality,
          title: candidate.title,
          magnet: candidate.magnet,
          rank
        };
        if (candidate.size !== void 0) result.size = candidate.size;
        return result;
      });
    }
  };

  // src/types.ts
  var ProviderFailure = class extends Error {
    constructor(provider, category, retryable = false) {
      super(`${provider}:${category}`);
      this.name = "ProviderFailure";
      this.provider = provider;
      this.category = category;
      this.retryable = retryable;
    }
  };

  // src/debrid/common.ts
  function asRecord(value2) {
    return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : void 0;
  }
  function asArray(value2) {
    return Array.isArray(value2) ? value2 : [];
  }
  function asString(value2) {
    return typeof value2 === "string" && value2.length > 0 ? value2 : void 0;
  }
  function asNumber(value2) {
    const result = typeof value2 === "number" ? value2 : Number(value2);
    return Number.isFinite(result) ? result : void 0;
  }
  function normalizeHash(value2) {
    return value2.trim().toLowerCase();
  }
  function decodePath(value2) {
    try {
      return decodeURIComponent(value2);
    } catch {
      return value2;
    }
  }
  function normalizePath(value2) {
    return decodePath(value2).normalize("NFKC").replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/^\.\//, "").replace(/^\/+|\/+$/g, "").trim().toLowerCase();
  }
  function basename(value2) {
    const path = normalizePath(value2);
    return path.slice(path.lastIndexOf("/") + 1);
  }
  function uniqueFile(files) {
    if (files.length !== 1) return void 0;
    return files[0];
  }
  function matchProviderFile(candidate, files, canonicalIndex = false) {
    const candidatePath = normalizePath(candidate.filename);
    if (!candidatePath) return void 0;
    const pathMatches = files.filter((file) => normalizePath(file.path) === candidatePath);
    const pathMatch = uniqueFile(pathMatches);
    if (pathMatch) return pathMatch;
    if (pathMatches.length > 1) return void 0;
    if (candidate.size !== void 0) {
      const name = basename(candidate.filename);
      const basenameAndSize = files.filter(
        (file) => basename(file.path) === name && file.size !== void 0 && file.size === candidate.size
      );
      const sizeMatch = uniqueFile(basenameAndSize);
      if (sizeMatch) return sizeMatch;
      if (basenameAndSize.length > 1) return void 0;
    }
    if (canonicalIndex) {
      return uniqueFile(files.filter((file) => file.index === candidate.fileIdx));
    }
    return void 0;
  }
  function isHttpsUrl(value2) {
    return /^https:\/\/[^\s/?#]+(?:[/?#]|$)/i.test(value2);
  }
  function statusFailure(provider, status) {
    if (status === 401 || status === 403) return new ProviderFailure(provider, "authentication");
    if (status === 429) return new ProviderFailure(provider, "rate_limit", true);
    if (status >= 500) return new ProviderFailure(provider, "temporary", true);
    return new ProviderFailure(provider, "invalid_response");
  }
  function safeFailure(provider, error, fallback = "invalid_response") {
    const failure = error instanceof ProviderFailure ? error : new ProviderFailure(provider, fallback);
    return { provider: failure.provider, category: failure.category, retryable: failure.retryable };
  }
  function chunk(values, size) {
    const chunks = [];
    for (let index = 0; index < values.length; index += size) chunks.push(values.slice(index, index + size));
    return chunks;
  }
  async function mapBounded(values, concurrency, mapper) {
    if (values.length === 0) return [];
    const results = new Array(values.length);
    let cursor = 0;
    const workerCount = Math.min(values.length, Math.max(1, Math.floor(concurrency)));
    const workers = Array.from({ length: workerCount }, async () => {
      while (cursor < values.length) {
        const index = cursor++;
        const value2 = values[index];
        if (value2 !== void 0) results[index] = await mapper(value2, index);
      }
    });
    await Promise.all(workers);
    return results;
  }
  async function pause(milliseconds) {
    const timer = globalThis.setTimeout;
    if (typeof timer === "function") await new Promise((resolve) => timer(resolve, milliseconds));
  }

  // src/http.ts
  function parseBody(body) {
    if (!body.trim()) return void 0;
    try {
      return JSON.parse(body);
    } catch {
      throw new Error("invalid_json");
    }
  }
  function encodeForm(fields) {
    return fields.map(([key, value2]) => `${encodeURIComponent(key)}=${encodeURIComponent(value2)}`).join("&");
  }
  function multipartBody(fields, boundary) {
    return fields.map(([key, value2]) => `--${boundary}\r
Content-Disposition: form-data; name="${key.replace(/["\r\n]/g, "")}"\r
\r
${value2}\r
`).join("") + `--${boundary}--\r
`;
  }
  var BridgeHttpTransport = class {
    constructor(client = new Client({ useDartHttpClient: true })) {
      this.client = client;
    }
    async getJson(url, headers = {}) {
      return this.convert(await this.client.get(url, headers));
    }
    async postJson(url, headers, body) {
      return this.convert(await this.client.post(url, { ...headers, "content-type": "application/json" }, body));
    }
    async postForm(url, headers, fields) {
      return this.convert(
        await this.client.post(url, { ...headers, "content-type": "application/x-www-form-urlencoded" }, encodeForm(fields))
      );
    }
    async postMultipart(url, headers, fields) {
      const boundary = `----DebridYomi${Date.now().toString(16)}`;
      return this.convert(
        await this.client.post(url, { ...headers, "content-type": `multipart/form-data; boundary=${boundary}` }, multipartBody(fields, boundary))
      );
    }
    convert(response) {
      return { status: response.statusCode, headers: response.headers ?? {}, data: parseBody(response.body) };
    }
  };
  function bearer(token) {
    return { authorization: `Bearer ${token}`, accept: "application/json" };
  }
  function appendQuery(baseUrl, values) {
    const parts = Object.entries(values).filter((entry) => entry[1] !== void 0).map(([key, value2]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value2))}`);
    if (parts.length === 0) return baseUrl;
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}${parts.join("&")}`;
  }

  // src/debrid/premiumize.ts
  function premiumizeData(response) {
    if (response.status < 200 || response.status >= 300) throw statusFailure("premiumize", response.status);
    const body = asRecord(response.data);
    if (body?.status === "success") return response.data;
    const code = String(body?.code ?? "").toLowerCase();
    if (["authentication_failed", "permission_denied", "401", "403"].includes(code)) {
      throw new ProviderFailure("premiumize", "authentication");
    }
    if (code === "rate_limit_reached") throw new ProviderFailure("premiumize", "rate_limit", true);
    if (["service_limit_reached", "account_limit_reached"].includes(code)) {
      throw new ProviderFailure("premiumize", "quota");
    }
    if (["link_generation_failed", "transient_error", "service_down", "semi_permanent_error", "unknown_error"].includes(code)) {
      throw new ProviderFailure("premiumize", "temporary", true);
    }
    throw new ProviderFailure("premiumize", "invalid_response");
  }
  function premiumizeFiles(value2) {
    return asArray(value2).flatMap((raw, index) => {
      const file = asRecord(raw);
      const path = asString(file?.path);
      if (!path) return [];
      const size = asNumber(file?.size);
      const link = asString(file?.link);
      return [{ id: index, index, path, ...size === void 0 ? {} : { size }, ...link ? { link } : {} }];
    });
  }
  var PremiumizeAdapter = class {
    constructor(token, transport) {
      this.token = token;
      this.transport = transport;
      this.id = "premiumize";
      this.label = "PM";
    }
    async checkCached(candidates) {
      const response = await this.transport.postForm(
        `${ENDPOINTS.premiumize}/cache/check`,
        bearer(this.token),
        candidates.map((candidate) => ["items[]", candidate.magnet])
      );
      const data = premiumizeData(response);
      if (!Array.isArray(data.response) || data.response.length !== candidates.length) {
        throw new ProviderFailure(this.id, "invalid_response");
      }
      return candidates.flatMap((candidate, index) => {
        if (data.response?.[index] !== true) return [];
        const file = {
          id: candidate.fileIdx,
          index: candidate.fileIdx,
          path: candidate.filename,
          ...candidate.size === void 0 ? {} : { size: candidate.size }
        };
        return [{ provider: this.id, candidate, file }];
      });
    }
    async resolve(hit) {
      if (hit.provider !== this.id) throw new ProviderFailure(this.id, "invalid_response");
      const response = await this.transport.postForm(
        `${ENDPOINTS.premiumize}/transfer/directdl`,
        bearer(this.token),
        [["src", hit.candidate.magnet]]
      );
      const data = premiumizeData(response);
      const file = matchProviderFile(hit.candidate, premiumizeFiles(data.content));
      if (!file?.link || !isHttpsUrl(file.link)) throw new ProviderFailure(this.id, "invalid_response");
      return { provider: this.id, candidate: hit.candidate, url: file.link, file };
    }
  };

  // src/debrid/real-debrid.ts
  var MAX_INFO_POLLS = 12;
  function rdFailure(response, fallback = "invalid_response") {
    if (response.status < 200 || response.status >= 300) throw statusFailure("real_debrid", response.status);
    const body = asRecord(response.data);
    if (!body?.error && body?.error_code === void 0) return;
    const code = asNumber(body.error_code);
    if (code === 8 || code === 9) throw new ProviderFailure("real_debrid", "authentication");
    if ([21, 23, 26, 36].includes(code ?? -1)) throw new ProviderFailure("real_debrid", "quota");
    if (code === 37) throw new ProviderFailure("real_debrid", "cache");
    throw new ProviderFailure("real_debrid", fallback);
  }
  function availabilityFiles(value2) {
    const variant = asRecord(value2);
    if (!variant) return [];
    return Object.entries(variant).flatMap(([id, raw]) => {
      const file = asRecord(raw);
      const path = asString(file?.filename);
      const numericId = asNumber(id);
      if (!path || numericId === void 0) return [];
      const size = asNumber(file?.filesize);
      return [{ id, path, index: numericId - 1, ...size === void 0 ? {} : { size } }];
    });
  }
  function availabilitySelection(candidate, value2) {
    const variant = asRecord(value2);
    if (!variant) return void 0;
    const entries2 = Object.entries(variant);
    const files = availabilityFiles(variant);
    if (entries2.length === 0 || files.length !== entries2.length) return void 0;
    const target = matchProviderFile(candidate, files, true);
    if (!target) return void 0;
    const selectionIds = files.map((file) => String(file.id));
    if (new Set(selectionIds).size !== selectionIds.length) return void 0;
    return { target, selectionIds };
  }
  function infoFiles(value2) {
    return asArray(value2).flatMap((raw) => {
      const file = asRecord(raw);
      const id = typeof file?.id === "string" || typeof file?.id === "number" ? file.id : void 0;
      const path = asString(file?.path);
      if (id === void 0 || !path) return [];
      const numericId = asNumber(id);
      const size = asNumber(file?.bytes);
      return [{ id, path, ...numericId === void 0 ? {} : { index: numericId - 1 }, ...size === void 0 ? {} : { size } }];
    });
  }
  function selectedFileIds(value2) {
    return new Set(
      asArray(value2).flatMap((raw) => {
        const file = asRecord(raw);
        return file?.selected === 1 || file?.selected === true ? [String(file.id)] : [];
      })
    );
  }
  function selectedInfoFiles(value2) {
    return asArray(value2).flatMap((raw) => {
      const file = asRecord(raw);
      if (file?.selected !== 1 && file?.selected !== true) return [];
      return infoFiles([raw]);
    });
  }
  function selectionIdsFromHit(hit) {
    const ids = asArray(hit.providerData?.selectionIds).flatMap((value2) => {
      if (typeof value2 !== "string" && typeof value2 !== "number") return [];
      const id = String(value2).trim();
      return id ? [id] : [];
    });
    if (ids.length === 0 || new Set(ids).size !== ids.length || !ids.includes(String(hit.file.id))) {
      throw new ProviderFailure("real_debrid", "invalid_response");
    }
    return ids;
  }
  var RealDebridAdapter = class {
    constructor(token, transport) {
      this.token = token;
      this.transport = transport;
      this.id = "real_debrid";
      this.label = "RD";
    }
    async checkCached(candidates) {
      const byHash = /* @__PURE__ */ new Map();
      for (const candidate of candidates) {
        const hash = normalizeHash(candidate.infoHash);
        byHash.set(hash, [...byHash.get(hash) ?? [], candidate]);
      }
      const hits = [];
      for (const hashes of chunk([...byHash.keys()], 20)) {
        const url = `${ENDPOINTS.realDebrid}/torrents/instantAvailability/${hashes.map(encodeURIComponent).join("/")}`;
        const response = await this.transport.getJson(url, bearer(this.token));
        rdFailure(response, "cache");
        const body = asRecord(response.data);
        if (!body) throw new ProviderFailure(this.id, "invalid_response");
        for (const hash of hashes) {
          const entry = Object.entries(body).find(([key]) => normalizeHash(key) === hash)?.[1];
          if (entry === void 0) continue;
          const variants = asArray(asRecord(entry)?.rd);
          for (const candidate of byHash.get(hash) ?? []) {
            const selections = variants.flatMap((variant) => {
              const selection = availabilitySelection(candidate, variant);
              return selection ? [selection] : [];
            });
            const unique = new Map(selections.map((selection) => {
              const ids = [...selection.selectionIds].sort((left, right) => left.localeCompare(right));
              return [`${selection.target.id}:${ids.join(",")}`, selection];
            }));
            if (unique.size === 1) {
              const selection = [...unique.values()][0];
              if (selection) {
                hits.push({
                  provider: this.id,
                  candidate,
                  file: selection.target,
                  providerData: { selectionIds: selection.selectionIds }
                });
              }
            }
          }
        }
      }
      return hits;
    }
    async resolve(hit) {
      if (hit.provider !== this.id) throw new ProviderFailure(this.id, "invalid_response");
      const selectionIds = selectionIdsFromHit(hit);
      const added = await this.transport.postForm(
        `${ENDPOINTS.realDebrid}/torrents/addMagnet`,
        bearer(this.token),
        [["magnet", hit.candidate.magnet]]
      );
      rdFailure(added);
      const torrentId = asString(asRecord(added.data)?.id) ?? String(asNumber(asRecord(added.data)?.id) ?? "");
      if (!torrentId) throw new ProviderFailure(this.id, "invalid_response");
      let info = await this.pollInfo(torrentId, /* @__PURE__ */ new Set(["waiting_files_selection", "downloaded"]));
      this.targetInfoFile(hit, info);
      const status = asString(info.status);
      if (status === "waiting_files_selection") {
        this.requireVariantFiles(selectionIds, info);
        const selected = await this.transport.postForm(
          `${ENDPOINTS.realDebrid}/torrents/selectFiles/${encodeURIComponent(torrentId)}`,
          bearer(this.token),
          [["files", selectionIds.join(",")]]
        );
        rdFailure(selected);
        info = await this.pollInfo(torrentId, /* @__PURE__ */ new Set(["downloaded"]));
      }
      if (asString(info.status) !== "downloaded") throw new ProviderFailure(this.id, "cache", true);
      const finalTarget = this.targetInfoFile(hit, info);
      const selectedIds = selectedFileIds(info.files);
      if (selectedIds.size !== selectionIds.length || selectionIds.some((id) => !selectedIds.has(id))) {
        throw new ProviderFailure(this.id, "invalid_response");
      }
      const selectedFiles = selectedInfoFiles(info.files);
      if (selectedFiles.length !== selectionIds.length) throw new ProviderFailure(this.id, "invalid_response");
      const targetLinkIndex = selectedFiles.findIndex((file) => String(file.id) === String(finalTarget.id));
      if (targetLinkIndex < 0) throw new ProviderFailure(this.id, "invalid_response");
      const links = asArray(info.links).filter((value2) => typeof value2 === "string" && value2.length > 0);
      if (links.length !== selectedFiles.length) throw new ProviderFailure(this.id, "invalid_response");
      const targetLink = links[targetLinkIndex];
      if (!targetLink) throw new ProviderFailure(this.id, "invalid_response");
      const unrestricted = await this.transport.postForm(
        `${ENDPOINTS.realDebrid}/unrestrict/link`,
        bearer(this.token),
        [["link", targetLink]]
      );
      rdFailure(unrestricted);
      const url = asString(asRecord(unrestricted.data)?.download);
      if (!url || !isHttpsUrl(url)) throw new ProviderFailure(this.id, "invalid_response");
      return { provider: this.id, candidate: hit.candidate, url, file: finalTarget };
    }
    async pollInfo(torrentId, accepted) {
      let latest;
      for (let attempt = 0; attempt < MAX_INFO_POLLS; attempt += 1) {
        const response = await this.transport.getJson(
          `${ENDPOINTS.realDebrid}/torrents/info/${encodeURIComponent(torrentId)}`,
          bearer(this.token)
        );
        rdFailure(response);
        latest = asRecord(response.data);
        const status = asString(latest?.status);
        if (status && accepted.has(status)) return latest;
        if (["error", "magnet_error", "virus", "dead"].includes(status ?? "")) {
          throw new ProviderFailure(this.id, "cache");
        }
        if (attempt + 1 < MAX_INFO_POLLS) await pause(500);
      }
      if (!latest) throw new ProviderFailure(this.id, "invalid_response");
      return latest;
    }
    targetInfoFile(hit, info) {
      const files = infoFiles(info.files);
      const expected = files.filter((file) => String(file.id) === String(hit.file.id));
      const target = matchProviderFile(hit.candidate, expected, true);
      if (!target) throw new ProviderFailure(this.id, "invalid_response");
      return target;
    }
    requireVariantFiles(selectionIds, info) {
      const files = infoFiles(info.files);
      for (const id of selectionIds) {
        if (files.filter((file) => String(file.id) === id).length !== 1) {
          throw new ProviderFailure(this.id, "invalid_response");
        }
      }
    }
  };

  // src/debrid/torbox.ts
  function torBoxData(response) {
    if (response.status < 200 || response.status >= 300) throw statusFailure("torbox", response.status);
    const body = asRecord(response.data);
    if (body?.success === true) return body.data;
    const error = asString(body?.error);
    if (["NO_AUTH", "BAD_TOKEN", "AUTH_ERROR", "PLAN_RESTRICTED_FEATURE"].includes(error ?? "")) {
      throw new ProviderFailure("torbox", "authentication");
    }
    if (["MONTHLY_LIMIT", "COOLDOWN_LIMIT", "ACTIVE_LIMIT", "DOWNLOAD_TOO_LARGE"].includes(error ?? "")) {
      throw new ProviderFailure("torbox", "quota");
    }
    if (error?.endsWith("_ERROR")) throw new ProviderFailure("torbox", "temporary", true);
    throw new ProviderFailure("torbox", "invalid_response");
  }
  function torBoxFiles(value2, allowSyntheticId = false) {
    return asArray(value2).flatMap((raw, index) => {
      const file = asRecord(raw);
      let id;
      if (typeof file?.id === "string" || typeof file?.id === "number") id = file.id;
      else if (allowSyntheticId) id = index;
      const path = asString(file?.name) ?? asString(file?.short_name);
      if (id === void 0 || !path) return [];
      const size = asNumber(file?.size);
      return [{ id, path, ...size === void 0 ? {} : { size } }];
    });
  }
  function entries(value2) {
    if (Array.isArray(value2)) return value2.flatMap(recordEntry);
    const record = asRecord(value2);
    if (!record) return [];
    if (record.hash || record.id) return [record];
    return Object.values(record).flatMap(recordEntry);
  }
  function recordEntry(value2) {
    const record = asRecord(value2);
    return record ? [record] : [];
  }
  var TorBoxAdapter = class {
    constructor(token, transport) {
      this.token = token;
      this.transport = transport;
      this.id = "torbox";
      this.label = "TB";
    }
    async checkCached(candidates) {
      const hashes = [...new Set(candidates.map((candidate) => normalizeHash(candidate.infoHash)))];
      const response = await this.transport.postJson(
        appendQuery(`${ENDPOINTS.torbox}/torrents/checkcached`, { format: "list", list_files: true }),
        bearer(this.token),
        { hashes }
      );
      const cached = entries(torBoxData(response));
      const hits = [];
      for (const candidate of candidates) {
        const entry = cached.find((item) => normalizeHash(asString(item.hash) ?? "") === normalizeHash(candidate.infoHash));
        if (!entry) continue;
        const file = matchProviderFile(candidate, torBoxFiles(entry.files, true));
        if (file) hits.push({ provider: this.id, candidate, file });
      }
      return hits;
    }
    async resolve(hit) {
      if (hit.provider !== this.id) throw new ProviderFailure(this.id, "invalid_response");
      const created = await this.transport.postMultipart(
        `${ENDPOINTS.torbox}/torrents/createtorrent`,
        bearer(this.token),
        [
          ["magnet", hit.candidate.magnet],
          ["allow_zip", "false"],
          ["add_only_if_cached", "true"]
        ]
      );
      const createdData = asRecord(torBoxData(created));
      const torrentId = typeof createdData?.torrent_id === "number" || typeof createdData?.torrent_id === "string" ? createdData.torrent_id : void 0;
      if (torrentId === void 0) throw new ProviderFailure(this.id, "invalid_response");
      const listed = await this.transport.getJson(
        appendQuery(`${ENDPOINTS.torbox}/torrents/mylist`, { id: torrentId, bypass_cache: true }),
        bearer(this.token)
      );
      const torrent = entries(torBoxData(listed)).find((entry) => String(entry.id) === String(torrentId));
      if (!torrent || torrent.download_present !== true) throw new ProviderFailure(this.id, "cache", true);
      const file = matchProviderFile(hit.candidate, torBoxFiles(torrent.files));
      if (!file) throw new ProviderFailure(this.id, "invalid_response");
      const url = appendQuery(`${ENDPOINTS.torbox}/torrents/requestdl`, {
        token: this.token,
        torrent_id: torrentId,
        file_id: file.id,
        redirect: true
      });
      if (!isHttpsUrl(url)) throw new ProviderFailure(this.id, "invalid_response");
      return { provider: this.id, candidate: hit.candidate, url, file };
    }
  };

  // src/debrid/aggregate.ts
  var DEFAULT_CONCURRENCY = 3;
  function createAdapters(preferences, transport) {
    if (!preferences.acknowledgeCredentialStorage) return [];
    const enabled = new Set(preferences.enabledProviders);
    const adapters = [];
    if (enabled.has("real_debrid") && preferences.credentials.real_debrid) {
      adapters.push(new RealDebridAdapter(preferences.credentials.real_debrid, transport));
    }
    if (enabled.has("torbox") && preferences.credentials.torbox) {
      adapters.push(new TorBoxAdapter(preferences.credentials.torbox, transport));
    }
    if (enabled.has("premiumize") && preferences.credentials.premiumize) {
      adapters.push(new PremiumizeAdapter(preferences.credentials.premiumize, transport));
    }
    return adapters;
  }
  function uniqueCandidates(candidates) {
    const sorted = [...candidates].sort((left, right) => left.rank - right.rank);
    const seen = /* @__PURE__ */ new Set();
    return sorted.filter((candidate) => {
      const key = `${candidate.infoHash.toLowerCase()}:${candidate.fileIdx}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function priorityIndex(priority, provider) {
    const index = priority.indexOf(provider);
    return index < 0 ? priority.length : index;
  }
  function uniqueFailures(failures) {
    const seen = /* @__PURE__ */ new Set();
    return failures.filter((failure) => {
      const key = `${failure.provider}:${failure.category}:${failure.retryable}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  async function resolveDebridStreams(adapters, candidates, providerPriority, concurrency = DEFAULT_CONCURRENCY) {
    const eligible = uniqueCandidates(candidates);
    const failures = [];
    const checked = await mapBounded(adapters, Math.min(DEFAULT_CONCURRENCY, concurrency), async (adapter) => {
      try {
        return { adapter, hits: await adapter.checkCached(eligible) };
      } catch (error) {
        failures.push(safeFailure(adapter.id, error, "cache"));
        return { adapter, hits: [] };
      }
    });
    const jobs = checked.flatMap(({ adapter, hits }) => hits.map((hit) => ({ adapter, hit }))).sort((left, right) => {
      const providerOrder2 = priorityIndex(providerPriority, left.adapter.id) - priorityIndex(providerPriority, right.adapter.id);
      return providerOrder2 || left.hit.candidate.rank - right.hit.candidate.rank;
    });
    const resolved = await mapBounded(jobs, concurrency, async ({ adapter, hit }) => {
      try {
        const stream = await adapter.resolve(hit);
        if (!isHttpsUrl(stream.url)) return void 0;
        return stream;
      } catch (error) {
        failures.push(safeFailure(adapter.id, error));
        return void 0;
      }
    });
    const seen = /* @__PURE__ */ new Set();
    const streams = resolved.filter((stream) => {
      if (!stream) return false;
      const key = `${stream.provider}:${stream.candidate.infoHash.toLowerCase()}:${stream.candidate.fileIdx}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { streams, failures: uniqueFailures(failures) };
  }

  // src/preferences.ts
  var PROVIDERS = ["real_debrid", "torbox", "premiumize"];
  var DEFAULT_EXCLUDED = ["720p", "480p", "other", "scr", "cam", "unknown"];
  function value(prefs, key, fallback) {
    try {
      const result = prefs.get(key);
      return result === null || result === void 0 ? fallback : result;
    } catch {
      return fallback;
    }
  }
  function positiveNumber(raw) {
    const parsed = Number(String(raw ?? "").trim());
    return Number.isFinite(parsed) && parsed > 0 ? parsed : void 0;
  }
  function providerOrder(raw) {
    const selected = raw.split(",").filter((id) => PROVIDERS.includes(id));
    return [.../* @__PURE__ */ new Set([...selected, ...PROVIDERS])];
  }
  function readPreferences(prefs = new SharedPreferences()) {
    const minSizeGb = positiveNumber(value(prefs, "min_size_gb", ""));
    const maxSizeGb = positiveNumber(value(prefs, "max_size_gb", ""));
    return {
      acknowledgeCredentialStorage: value(prefs, "credential_warning_ack", false),
      credentials: {
        real_debrid: String(value(prefs, "real_debrid_token", "")).trim(),
        torbox: String(value(prefs, "torbox_api_key", "")).trim(),
        premiumize: String(value(prefs, "premiumize_api_key", "")).trim()
      },
      enabledProviders: value(prefs, "enabled_debrid_providers", PROVIDERS).filter(
        (id) => PROVIDERS.includes(id)
      ),
      providerPriority: providerOrder(String(value(prefs, "provider_priority", PROVIDERS.join(",")))),
      preferredTitle: value(prefs, "preferred_title", "romaji"),
      includeUpcoming: value(prefs, "include_upcoming", false),
      torrentioBaseUrl: String(value(prefs, "torrentio_base_url", ENDPOINTS.torrentio)).replace(/\/+$/, ""),
      torrentProviders: value(prefs, "torrent_providers", []),
      excludedQualities: value(prefs, "excluded_qualities", DEFAULT_EXCLUDED),
      languagePriority: value(prefs, "language_priority", []),
      sort: value(prefs, "torrent_sort", "quality"),
      ...minSizeGb !== void 0 ? { minSizeGb } : {},
      ...maxSizeGb !== void 0 ? { maxSizeGb } : {},
      candidateLimit: Math.min(10, Math.max(1, Number(value(prefs, "candidate_limit", "10")) || 10)),
      prioritizeDubbed: value(prefs, "prioritize_dubbed", false),
      prioritizeEfficientCodecs: value(prefs, "prioritize_efficient_codecs", false)
    };
  }
  var torrentProviders = [
    ["YTS", "yts"],
    ["EZTV", "eztv"],
    ["RARBG", "rarbg"],
    ["1337x", "1337x"],
    ["ThePirateBay", "thepiratebay"],
    ["KickassTorrents", "kickasstorrents"],
    ["TorrentGalaxy", "torrentgalaxy"],
    ["MagnetDL", "magnetdl"],
    ["HorribleSubs", "horriblesubs"],
    ["NyaaSi", "nyaasi"],
    ["TokyoTosho", "tokyotosho"],
    ["AniDex", "anidex"],
    ["nekoBT", "nekobt"],
    ["Rutor", "rutor"],
    ["Rutracker", "rutracker"]
  ];
  var languages = [
    "english",
    "japanese",
    "russian",
    "italian",
    "portuguese",
    "spanish",
    "latino",
    "korean",
    "chinese",
    "taiwanese",
    "french",
    "german",
    "dutch",
    "hindi",
    "polish",
    "ukrainian",
    "turkish",
    "arabic",
    "persian",
    "hebrew",
    "vietnamese",
    "indonesian",
    "malay",
    "thai"
  ];
  function sourcePreferences() {
    return [
      { key: "credential_warning_ack", switchPreferenceCompat: { title: "I understand credential storage", summary: "Tokens are visible in source settings and may be included in Mangayomi backups.", value: false } },
      { key: "real_debrid_token", editTextPreference: { title: "Real-Debrid API token", summary: "Personal-use token. Never share a backup containing this value.", value: "", dialogTitle: "Real-Debrid token" } },
      { key: "torbox_api_key", editTextPreference: { title: "TorBox API key", summary: "Stored unmasked by Mangayomi.", value: "", dialogTitle: "TorBox API key" } },
      { key: "premiumize_api_key", editTextPreference: { title: "Premiumize API key", summary: "Stored unmasked by Mangayomi.", value: "", dialogTitle: "Premiumize API key" } },
      { key: "enabled_debrid_providers", multiSelectListPreference: { title: "Enabled debrid providers", summary: "Missing credentials are skipped.", entries: ["Real-Debrid", "TorBox", "Premiumize"], entryValues: PROVIDERS, values: PROVIDERS } },
      { key: "provider_priority", listPreference: { title: "Provider priority", summary: "Controls result ordering.", valueIndex: 0, entries: ["RD → TB → PM", "RD → PM → TB", "TB → RD → PM", "TB → PM → RD", "PM → RD → TB", "PM → TB → RD"], entryValues: ["real_debrid,torbox,premiumize", "real_debrid,premiumize,torbox", "torbox,real_debrid,premiumize", "torbox,premiumize,real_debrid", "premiumize,real_debrid,torbox", "premiumize,torbox,real_debrid"] } },
      { key: "preferred_title", listPreference: { title: "AniList title", summary: "Preferred catalog title with fallback.", valueIndex: 0, entries: ["Romaji", "English", "Native"], entryValues: ["romaji", "english", "native"] } },
      { key: "include_upcoming", switchPreferenceCompat: { title: "Include upcoming episodes", summary: "Show Kitsu entries that have not aired yet.", value: false } },
      { key: "torrentio_base_url", editTextPreference: { title: "Torrentio base URL", summary: "Keyless discovery endpoint; no debrid credentials are sent.", value: ENDPOINTS.torrentio, dialogTitle: "Torrentio base URL" } },
      { key: "torrent_providers", multiSelectListPreference: { title: "Torrent providers", summary: "Leave empty to use Torrentio defaults.", entries: torrentProviders.map(([label]) => label), entryValues: torrentProviders.map(([, id]) => id), values: [] } },
      { key: "excluded_qualities", multiSelectListPreference: { title: "Excluded qualities", summary: "Torrentio will omit these qualities.", entries: ["BluRay REMUX", "HDR / Dolby Vision", "3D", "4K", "1080p", "720p", "480p", "Other", "Screener", "Cam", "Unknown"], entryValues: ["brremux", "hdrall", "threed", "4k", "1080p", "720p", "480p", "other", "scr", "cam", "unknown"], values: DEFAULT_EXCLUDED } },
      { key: "language_priority", multiSelectListPreference: { title: "Foreign-language priority", summary: "Selected languages are sorted ahead of others.", entries: languages.map((language) => language[0].toUpperCase() + language.slice(1)), entryValues: languages, values: [] } },
      { key: "torrent_sort", listPreference: { title: "Torrent sort", summary: "Initial ordering from Torrentio.", valueIndex: 0, entries: ["Quality then seeders", "Quality then size", "Seeders", "Size"], entryValues: ["quality", "qualitysize", "seeders", "size"] } },
      { key: "min_size_gb", editTextPreference: { title: "Minimum size (GB)", summary: "Optional local filter.", value: "", dialogTitle: "Minimum size" } },
      { key: "max_size_gb", editTextPreference: { title: "Maximum size (GB)", summary: "Optional Torrentio/local filter.", value: "", dialogTitle: "Maximum size" } },
      { key: "candidate_limit", listPreference: { title: "Torrent candidates", summary: "Each candidate can produce one result per provider.", valueIndex: 1, entries: ["5", "10"], entryValues: ["5", "10"] } },
      { key: "prioritize_dubbed", switchPreferenceCompat: { title: "Prioritize dubbed releases", summary: "Sort dubbed and dual-audio titles first.", value: false } },
      { key: "prioritize_efficient_codecs", switchPreferenceCompat: { title: "Prioritize efficient codecs", summary: "Sort HEVC, x265, and AV1 titles first.", value: false } }
    ];
  }

  // src/extension.ts
  function formatSize(bytes) {
    if (!bytes || !Number.isFinite(bytes)) return "size unknown";
    const gib = bytes / 1024 ** 3;
    return gib >= 1 ? `${gib.toFixed(gib >= 10 ? 1 : 2)} GB` : `${Math.round(bytes / 1024 ** 2)} MB`;
  }
  function safeFilename(path) {
    const name = path.replace(/\\/g, "/").split("/").pop()?.trim() || "video";
    return name.length > 90 ? `${name.slice(0, 87)}…` : name;
  }
  function toVideo(stream, sequence) {
    const provider = PROVIDER_LABELS[stream.provider];
    const hash = stream.candidate.infoHash.slice(0, 6).toUpperCase();
    const filename = safeFilename(stream.file.path || stream.candidate.filename);
    const size = stream.file.size ?? stream.candidate.size;
    const quality = `[${provider}] ${stream.candidate.quality} • ${filename} • ${formatSize(size)} • ${hash}-${sequence + 1}`;
    return {
      url: stream.url,
      quality,
      originalUrl: stream.url,
      headers: {},
      subtitles: [],
      audios: []
    };
  }
  function configuredProviders(preferences) {
    return preferences.enabledProviders.filter((provider) => preferences.credentials[provider].length > 0).length;
  }
  var DefaultExtension = class extends MProvider {
    constructor(transport = new BridgeHttpTransport(), preferenceReader = readPreferences) {
      super();
      this.transport = transport;
      this.preferenceReader = preferenceReader;
    }
    get supportsLatest() {
      return true;
    }
    getHeaders(_url) {
      return { accept: "application/json", "user-agent": "DebridYomi/1.0" };
    }
    async getPopular(page) {
      const preferences = this.preferenceReader();
      return new AniListClient(this.transport).popular(page, preferences.preferredTitle);
    }
    async getLatestUpdates(page) {
      const preferences = this.preferenceReader();
      return new AniListClient(this.transport).latest(page, preferences.preferredTitle);
    }
    async search(query, page, _filters) {
      const preferences = this.preferenceReader();
      return new AniListClient(this.transport).search(query, page, preferences.preferredTitle);
    }
    async getDetail(url) {
      const preferences = this.preferenceReader();
      const catalog = new AniListClient(this.transport);
      const metadata = await catalog.detail(url, preferences.preferredTitle);
      const episodes = await new KitsuClient(this.transport).episodes(metadata.anilistId, preferences.includeUpcoming);
      return {
        name: metadata.name,
        link: metadata.link,
        imageUrl: metadata.imageUrl,
        description: metadata.description,
        author: metadata.author,
        artist: metadata.artist,
        status: metadata.status,
        genre: metadata.genre,
        episodes
      };
    }
    async getVideoList(url) {
      const preferences = this.preferenceReader();
      if (configuredProviders(preferences) === 0) {
        throw new Error("DebridYomi setup: enable a provider and enter its credential.");
      }
      if (!preferences.acknowledgeCredentialStorage) {
        throw new Error("DebridYomi setup: acknowledge the plaintext credential and backup warning in source settings.");
      }
      const candidates = await new TorrentioClient(this.transport).discover(url, preferences);
      if (candidates.length === 0) {
        throw new Error("DebridYomi: Torrentio returned no eligible torrent candidates.");
      }
      const adapters = createAdapters(preferences, this.transport);
      const result = await resolveDebridStreams(adapters, candidates, preferences.providerPriority);
      if (result.streams.length === 0) {
        const categories = [...new Set(result.failures.map((failure) => failure.category))];
        const summary = categories.length ? categories.join(", ") : "no cached file";
        throw new Error(`DebridYomi: no playable cached result (${summary}).`);
      }
      return result.streams.map(toVideo);
    }
    async getPageList(_url) {
      return [];
    }
    async getHtmlContent(_name, _url) {
      return "";
    }
    async cleanHtmlContent(html) {
      return html;
    }
    getFilterList() {
      return [];
    }
    getSourcePreferences() {
      return sourcePreferences();
    }
  };

  // src/index.ts
  var mangayomiSources = [SOURCE_DESCRIPTOR];
  return __toCommonJS(index_exports);
})();
var mangayomiSources = __DebridYomiBundle.mangayomiSources;
var DefaultExtension = __DebridYomiBundle.DefaultExtension;
