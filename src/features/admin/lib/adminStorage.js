const SONGS_KEY = "admin_songs";
const ALBUMS_KEY = "admin_albums";

/* ------------ SONGS ------------ */
export const getAdminSongs = () => {
  try {
    return JSON.parse(localStorage.getItem(SONGS_KEY) || "[]");
  } catch {
    return [];
  }
};
export const saveAdminSongs = (arr) =>
  localStorage.setItem(SONGS_KEY, JSON.stringify(arr));

export const addAdminSong = (song) => {
  const id = `s-${Date.now()}`;
  const next = [{ id, ...song }, ...getAdminSongs()];
  saveAdminSongs(next);
  return id;
};
export const updateAdminSong = (id, patch) => {
  const next = getAdminSongs().map((s) =>
    s.id === id ? { ...s, ...patch } : s
  );
  saveAdminSongs(next);
};
export const deleteAdminSong = (id) => {
  const next = getAdminSongs().filter((s) => s.id !== id);
  saveAdminSongs(next);
};

/* ------------ ALBUMS ------------ */
export const getAdminAlbums = () => {
  try {
    return JSON.parse(localStorage.getItem(ALBUMS_KEY) || "[]");
  } catch {
    return [];
  }
};
export const saveAdminAlbums = (arr) =>
  localStorage.setItem(ALBUMS_KEY, JSON.stringify(arr));

export const addAdminAlbum = (album) => {
  const id = `a-${Date.now()}`;
  const next = [{ id, songIds: [], ...album }, ...getAdminAlbums()];
  saveAdminAlbums(next);
  return id;
};
export const updateAdminAlbum = (id, patch) => {
  const next = getAdminAlbums().map((a) =>
    a.id === id ? { ...a, ...patch } : a
  );
  saveAdminAlbums(next);
};
export const deleteAdminAlbum = (id) => {
  const next = getAdminAlbums().filter((a) => a.id !== id);
  saveAdminAlbums(next);
};

/* ------------ UTIL ------------ */
export const readAsDataURL = (file) =>
  new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
