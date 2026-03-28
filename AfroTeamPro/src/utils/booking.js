/** Формат API: YYYY-mm-dd hh:mm:ss (локальное время браузера) */
export function formatReserveTimeForApi(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
    d.getHours()
  )}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** Доп. 2.2.1: блок ±30 мин от существующей брони того же зала */
export function hasConflictWithin30Min(selectedMs, reservations, roomId) {
  const rid = Number(roomId);
  return reservations.some((r) => {
    if (Number(r.room_id) !== rid) return false;
    const t = new Date(r.reservation_date).getTime();
    if (Number.isNaN(t)) return false;
    return Math.abs(selectedMs - t) / 60000 <= 30;
  });
}

export function normalizeListPayload(data) {
  if (Array.isArray(data)) return data;
  if (data?.data && Array.isArray(data.data)) return data.data;
  if (data?.rooms && Array.isArray(data.rooms)) return data.rooms;
  if (data?.reservations && Array.isArray(data.reservations)) {
    return data.reservations;
  }
  return [];
}

/**
 * Один объект из API (зал по id и т.п.): ответ вида { "data": { id, title, ... } } или сам объект.
 */
export function unwrapApiRecord(body) {
  if (body == null) return null;
  if (
    typeof body === "object" &&
    !Array.isArray(body) &&
    body.data != null &&
    typeof body.data === "object" &&
    !Array.isArray(body.data)
  ) {
    return body.data;
  }
  return body;
}
