/** Cookie utilisé pour le Bearer (émis par POST /sanctum/token ou collé manuellement). */
const NAME = "campus_bearer_token";
/** 14 jours */
const MAX_AGE = 60 * 60 * 24 * 14;

export function getAuthCookie() {
  if (typeof document === "undefined") return "";
  const parts = `; ${document.cookie}`.split(`; ${NAME}=`);
  if (parts.length < 2) return "";
  const raw = parts.pop().split(";").shift() || "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function setAuthCookie(token) {
  if (typeof document === "undefined") return;
  const t = (token || "").trim();
  if (!t) {
    clearAuthCookie();
    return;
  }
  document.cookie = `${NAME}=${encodeURIComponent(t)}; path=/; max-age=${MAX_AGE}; SameSite=Lax`;
}

export function clearAuthCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${NAME}=; path=/; max-age=0; SameSite=Lax`;
}
