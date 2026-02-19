export const ADMIN_AUTH_KEY = "musicapp_admin";

export const adminSignIn = (user) => {
  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(user));
};

export const adminSignOut = () => {
  localStorage.removeItem(ADMIN_AUTH_KEY);
};

export const getAdminUser = () => {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const isAdminAuthed = () => !!getAdminUser();
