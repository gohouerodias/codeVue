import axios from "axios";
import { reactive } from "vue";
import {
  getAuthCookie,
  setAuthCookie,
  clearAuthCookie,
} from "@/utils/authCookie";

/** Корень сайта (как в EndpointsExample.http); API финала — отдельный префикс. */
export const SITE_ORIGIN = "https://webcomp.bsu.ru";

const api = axios.create({
  baseURL: `${SITE_ORIGIN}/api/2026/finals`,
});

/**
 * Получение Bearer-токена, как в примере:
 * POST {{baseUrl}}/sanctum/token
 * body: { email, password, device_name }
 */
export async function requestSanctumToken(
  email,
  password,
  deviceName = "AfroTeamProWeb"
) {
  const { data } = await axios.post(
    `${SITE_ORIGIN}/sanctum/token`,
    { email, password, device_name: deviceName },
    {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );

  const token =
    (typeof data === "string" && data.trim()) ||
    data?.token ||
    data?.plainTextToken ||
    data?.access_token;

  if (!token || typeof token !== "string") {
    const msg = data?.message || "Ответ без токена";
    throw new Error(msg);
  }
  return token.trim();
}

/** Токен из cookie → заголовок для bookroom, userreservations и т.д. */
api.interceptors.request.use((config) => {
  const token = getAuthCookie();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Ancien localStorage → cookie (une fois). */
if (typeof localStorage !== "undefined") {
  const legacy = localStorage.getItem("token");
  if (legacy?.trim() && !getAuthCookie()) {
    setAuthCookie(legacy.trim());
    localStorage.removeItem("token");
  }
}

export const authStore = reactive({
  token: getAuthCookie() || "",
  get isLoggedIn() {
    return !!this.token?.trim();
  },
  setToken(value) {
    const t = (value || "").trim();
    this.token = t;
    if (t) setAuthCookie(t);
    else clearAuthCookie();
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("token");
    }
  },
  logout() {
    this.setToken("");
  },
});

/** Réaligner le store sur le cookie (navigation / autre onglet). */
export function syncAuthFromCookie() {
  authStore.token = getAuthCookie() || "";
}

/**
 * URL картинки зала. API отдаёт имя файла: "1.jpg" → /uploads/finals26/1.jpg
 * (как в ТЗ финала). Уже полные URL и пути с «/» не трогаем.
 */
export function roomImageUrl(img) {
  if (!img) return "";
  const s = String(img).trim();
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/")) return `${SITE_ORIGIN}${s}`;
  return `${SITE_ORIGIN}/uploads/finals26/${s}`;
}

export const campusApi = {
  getRooms: () => api.get("/campus/getrooms"),
  getRoom: (id) => api.get(`/campus/getroom/${id}`),
  bookRoom: (payload) => api.post("/campus/bookroom", payload),
  getReservations: () => api.get("/campus/userreservations"),
  cancelReservation: (id) => api.get(`/campus/cancelreserve/${id}`),
};

export const scheduleApi = {
  // Get list of groups
  getGroups: () => api.get("/schedule/getgroups"),
  
  // Get schedule for group in date range
  // group (string): group name/id, startDate (YYYY-MM-DD), endDate (YYYY-MM-DD)
  getSchedule: (group, startDate, endDate) =>
    api.post("/schedule/schedule", {
      group,
      start_date: startDate,
      end_date: endDate,
    }),
  
  // Get full schedule for all groups
  getAllSchedule: () => api.get("/schedule/allschedule"),
  
  // Get list of teachers
  getTeachers: () => api.get("/schedule/getteachers"),
  
  // Get list of classrooms
  getRooms: () => api.get("/schedule/getrooms"),
  
  // Get all marks/ratings for all classes
  getAllMarks: () => api.get("/schedule/allmarks"),
  
  // Get user's marks/ratings (requires auth)
  getUserMarks: () => api.get("/schedule/usermarks"),
  
  // Add mark/rating for a class (requires auth)
  // scheduleItemId (int), mark (1-5)
  setMark: (scheduleItemId, mark) =>
    api.post("/schedule/setmark", {
      schedule_item_id: scheduleItemId,
      mark,
    }),
  
  // Delete mark/rating for a class (requires auth)
  deleteMark: (markId) => api.get(`/schedule/deletemark/${markId}`),
};
