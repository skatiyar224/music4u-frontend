import { API_BASE } from "./api";

export function toPublicUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const clean = String(path).replace(/^\/+/, ""); // e.g. uploads/music_files/xxx.mp3
  // Use Vite proxy during dev → no CORS
  return `/media/${clean}`;
}
