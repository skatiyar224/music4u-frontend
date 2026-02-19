export const API_BASE = import.meta.env.VITE_API_BASE_URL; // http://localhost/spotify_clone/backend

export async function getJSON(url) {
  const res = await fetch(url);
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || `Request failed: ${res.status}`);
  }
  return data;
}
