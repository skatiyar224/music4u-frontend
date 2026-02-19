export const API_BASE = import.meta.env.VITE_API_BASE_URL; // e.g. http://localhost/backend
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const baseHeaders = ADMIN_KEY ? { "X-ADMIN-AUTH": ADMIN_KEY } : {};

export async function getJSON(url, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: { ...baseHeaders, ...(init.headers || {}) },
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || `Request failed: ${res.status}`);
  }
  return data;
}

/* ---- Public list loaders (reusing existing admin routes which are open in your router) ---- */

export async function listSongs(q = "") {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.songs.list");
  if (q) url.searchParams.set("qtext", q);
  const data = await getJSON(url.toString());
  return Array.isArray(data.songs) ? data.songs : [];
}

export async function listAlbums(q = "") {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.albums.list");
  if (q) url.searchParams.set("qtext", q);
  const data = await getJSON(url.toString());
  return Array.isArray(data.albums) ? data.albums : [];
}

export async function listAlbumSongs(albumId) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.album.getSongs");
  url.searchParams.set("album_id", String(albumId));

  const data = await getJSON(url.toString());

  // Case A: server already returns full songs (has name/file_path)
  if (
    Array.isArray(data.songs) &&
    data.songs.length &&
    (data.songs[0].name || data.songs[0].file_path)
  ) {
    // Filter active + position sort if present
    const arr = data.songs.filter((s) => Number(s.is_active ?? 1) === 1);
    arr.sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));
    return arr;
  }

  // Case B: server returns mapping rows (song_id, position) OR data.rows
  const rows = Array.isArray(data.songs)
    ? data.songs
    : Array.isArray(data.rows)
    ? data.rows
    : [];
  const mapById = new Map(
    rows.map((r) => [Number(r.song_id), Number(r.position ?? 0)])
  );
  const ids = Array.from(mapById.keys());
  if (!ids.length) return [];

  // Fetch all songs and join locally
  const allSongs = await listSongs("");
  const joined = allSongs
    .filter((s) => ids.includes(Number(s.id)))
    .map((s) => ({ ...s, position: mapById.get(Number(s.id)) ?? 0 }))
    .filter((s) => Number(s.is_active ?? 1) === 1);

  joined.sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));
  return joined;
}

export async function listAlbumSongIds(albumId) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.album.getSongs");
  url.searchParams.set("album_id", String(albumId));
  const data = await getJSON(url.toString());

  if (Array.isArray(data?.song_ids)) return data.song_ids.map(Number);

  // safety: kabhi songs[] ya rows[] aaye to usse nikaal lo
  const rows = Array.isArray(data?.songs)
    ? data.songs
    : Array.isArray(data?.rows)
    ? data.rows
    : [];
  return rows.map((r) => Number(r.song_id || r.id)).filter(Boolean);
}

// --- Recently Played + Resume ---
export async function recentSongs(userId, limit = 12) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "user.recent.list");
  url.searchParams.set("user_id", String(userId));
  url.searchParams.set("limit", String(limit));
  return getJSON(url.toString()); // { success, recent: [...] }
}

export async function saveProgress({ userId, songId, position }) {
  const res = await fetch(`${API_BASE}/index.php?q=user.play.progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      song_id: songId,
      position_seconds: Math.max(0, Math.floor(position || 0)),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false)
    throw new Error(data?.message || "progress failed");
  return true;
}

export async function getResume(userId) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "user.resume.get");
  url.searchParams.set("user_id", String(userId));
  return getJSON(url.toString()); // { success, resume: null|{...song fields..., last_position_seconds} }
}

export async function getSongById(id) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "user.song.get");
  url.searchParams.set("id", String(id));
  return getJSON(url.toString()); // { success, song: {...} }
}

/* ---- USER PLAYLISTS ---- */
export async function listUserPlaylists(userId) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "user.playlists.list");
  url.searchParams.set("user_id", String(userId));
  const data = await getJSON(url.toString());
  return Array.isArray(data.playlists) ? data.playlists : [];
}

export async function createUserPlaylist({
  userId,
  name,
  description = "",
  is_public = 0,
}) {
  const res = await fetch(`${API_BASE}/index.php?q=user.playlist.create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, name, description, is_public }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || "Failed to create playlist");
  }
  return data.playlist; // { id, user_id, name, ... }
}

export async function deleteUserPlaylist({ userId, playlistId }) {
  const res = await fetch(`${API_BASE}/index.php?q=user.playlist.delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, playlist_id: playlistId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || "Failed to delete playlist");
  }
  return true;
}

export async function addSongToUserPlaylist({ userId, playlistId, songId }) {
  const res = await fetch(`${API_BASE}/index.php?q=user.playlist.addSong`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      playlist_id: playlistId,
      song_id: songId,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false)
    throw new Error(data?.message || "Add failed");
  return true;
}

export async function removeSongFromUserPlaylist({
  userId,
  playlistId,
  songId,
}) {
  const res = await fetch(`${API_BASE}/index.php?q=user.playlist.removeSong`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      playlist_id: playlistId,
      song_id: songId,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false)
    throw new Error(data?.message || "Remove failed");
  return true;
}

export async function getUserPlaylist({ userId, playlistId }) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "user.playlist.get");
  url.searchParams.set("playlist_id", String(playlistId));
  url.searchParams.set("user_id", String(userId));

  // 🔥 RETURN FULL RESPONSE
  return getJSON(url.toString());
}

// ---- GENRES ----
export async function listGenres() {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.genres.list");
  const data = await getJSON(url.toString());
  const arr = Array.isArray(data?.genres) ? data.genres : [];
  return arr.filter((g) => Number(g.is_active ?? 1) === 1);
}

export async function listGenreSongs(genreId) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.genre.getSongs");
  url.searchParams.set("genre_id", String(genreId));
  const data = await getJSON(url.toString());

  // Case A: server already returns full songs (with name/file_path)
  if (
    Array.isArray(data?.songs) &&
    data.songs.length &&
    (data.songs[0].name || data.songs[0].file_path)
  ) {
    const arr = data.songs.filter((s) => Number(s.is_active ?? 1) === 1);
    // If backend includes "position", keep the explicit order
    if ("position" in (arr[0] || {})) {
      arr.sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));
    }
    return arr;
  }

  // Case B: backend returned only ids or mapping rows
  const rows = Array.isArray(data?.songs)
    ? data.songs
    : Array.isArray(data?.rows)
    ? data.rows
    : Array.isArray(data?.song_ids)
    ? data.song_ids.map((id) => ({ song_id: id }))
    : [];

  const ids = rows.map((r) => Number(r.song_id || r.id)).filter(Boolean);
  if (!ids.length) return [];

  // Join locally using public song list
  const allSongs = await listSongs("");
  return allSongs.filter(
    (s) => ids.includes(Number(s.id)) && Number(s.is_active ?? 1) === 1
  );
}

export async function listExplorePlaylists({ userId = 0, limit = 24 } = {}) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "playlists.explore");
  if (userId) url.searchParams.set("user_id", String(userId));
  if (limit) url.searchParams.set("limit", String(limit));

  const data = await getJSON(url.toString());
  return Array.isArray(data.playlists) ? data.playlists : [];
}

export async function listYoutubeSongs(q = "") {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "admin.yt_songs.list"); // backend route
  if (q) url.searchParams.set("qtext", q);
  const data = await getJSON(url.toString());
  return Array.isArray(data.songs) ? data.songs : [];
}

export async function listAlbumYtVideoIds(albumId) {
  const res = await fetch(
    `${API_BASE}/index.php?q=admin.album.getYtVideos&album_id=${Number(
      albumId
    )}`
  );
  try {
    const data = await res.json();
    if (res.ok && data?.success)
      return Array.isArray(data.yt_song_ids)
        ? data.yt_song_ids.map(Number)
        : [];
  } catch {}
  return [];
}

export async function listGenreYtVideoIds(genreId) {
  const res = await fetch(
    `${API_BASE}/index.php?q=admin.genre.getYtVideos&genre_id=${Number(
      genreId
    )}`
  );
  try {
    const data = await res.json();
    if (res.ok && data?.success) {
      return Array.isArray(data.yt_song_ids)
        ? data.yt_song_ids.map(Number)
        : [];
    }
  } catch {}
  return [];
}

export async function addYoutubeToPlaylist(playlistId, ytVideoId, userId) {
  const res = await fetch(`${API_BASE}/index.php?q=user.playlist.addYtVideo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      playlist_id: playlistId,
      yt_video_id: ytVideoId,
      user_id: userId,
    }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
}

export async function removeYoutubeFromPlaylist({
  userId,
  playlistId,
  ytVideoId,
}) {
  const res = await fetch(
    `${API_BASE}/index.php?q=user.playlist.removeYtVideo`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        playlist_id: playlistId,
        yt_video_id: ytVideoId,
      }),
    }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || "Remove YT video failed");
  }
  return true;
}

export async function listBlogs() {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "public.blogs.list");
  const data = await getJSON(url.toString());
  return Array.isArray(data.blogs) ? data.blogs : [];
}

export async function getBlogBySlug(slug) {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "public.blog.get");
  url.searchParams.set("slug", slug);
  const data = await getJSON(url.toString());
  return data.blog;
}

export async function listHomeSections() {
  const url = new URL(`${API_BASE}/index.php`);
  url.searchParams.set("q", "music.home.sections");
  const data = await getJSON(url.toString());
  return data.sections || [];
}
