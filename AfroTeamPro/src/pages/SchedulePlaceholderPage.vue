<template>
  <div class="schedule-page">
    <div class="schedule-container">

      <!-- ── Nav pills ── -->
      <div class="schedule-nav">
        <router-link to="/schedule/rating" class="nav-pill">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
          </svg>
          Рейтинг
        </router-link>
        <router-link to="/schedule/search" class="nav-pill">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          Поиск
        </router-link>
      </div>

      <!-- ── Loading ── -->
      <div v-if="loading" class="state-center">
        <div class="pulse-loader">
          <span></span><span></span><span></span>
        </div>
        <p class="state-label">Загрузка расписания…</p>
      </div>

      <!-- ── Error ── -->
      <div v-else-if="error" class="state-center">
        <div class="state-icon state-icon--error">✕</div>
        <p class="state-label">{{ error }}</p>
      </div>

      <!-- ── Main grid ── -->
      <div v-else class="schedule-grid">

        <!-- Groups sidebar -->
        <aside class="groups-panel">
          <div class="groups-panel__header">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
            </svg>
            Группы
            <span class="groups-count">{{ groups.length }}</span>
          </div>

          <!-- Mobile: dropdown -->
          <select
            v-if="isMobile"
            class="groups-select"
            @change="selectGroupById($event.target.value)"
          >
            <option
              v-for="group in groups"
              :key="group.id ?? group.title"
              :value="group.id ?? group.title"
              :selected="isSelectedGroup(group)"
            >
              {{ group.title || group.id }}
            </option>
          </select>

          <!-- Desktop: list -->
          <ul v-else class="groups-list">
            <li
              v-for="(group, idx) in groups"
              :key="group.id ?? group.title"
              :class="{ active: isSelectedGroup(group) }"
              :style="{ animationDelay: `${idx * 30}ms` }"
              class="groups-list__item"
              @click="selectGroup(group)"
            >
              <span class="groups-list__dot"></span>
              {{ group.title || group.id }}
            </li>
          </ul>
        </aside>

        <!-- Calendar panel -->
        <section class="calendar-panel">

          <!-- Week navigator -->
          <div class="cal-header">
            <button class="cal-nav-btn" @click="moveWeek(-1)" aria-label="Предыдущая неделя">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>

            <div class="cal-header__week">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <span>{{ weekRangeLabel }}</span>
            </div>

            <button class="cal-nav-btn" @click="moveWeek(1)" aria-label="Следующая неделя">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>

          <!-- No group selected -->
          <div v-if="!selectedGroup" class="cal-hint">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#8aacbf" stroke-width="1.5">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <p>Выберите группу, чтобы увидеть расписание</p>
          </div>

          <!-- Calendar table -->
          <transition name="cal-fade" mode="out-in">
            <div v-if="selectedGroup" :key="calendarKey" class="cal-table-wrap">
              <table class="cal-table">
                <thead>
                  <tr>
                    <th class="cal-table__time-head">Время</th>
                    <th
                      v-for="day in weekDays"
                      :key="day"
                      :class="{ 'cal-table__today': isToday(day) }"
                    >
                      <div class="cal-table__day-head">
                        <span class="cal-table__day-name">{{ dayName(day) }}</span>
                        <span class="cal-table__day-num" :class="{ 'cal-table__day-num--today': isToday(day) }">
                          {{ dayNum(day) }}
                        </span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <template v-if="sortedTimeSlots.length">
                    <tr v-for="(time, tIdx) in sortedTimeSlots" :key="time">
                      <td class="cal-table__time">{{ time }}</td>
                      <td
                        v-for="day in weekDays"
                        :key="day"
                        class="cal-table__cell"
                        :class="{ 'cal-table__cell--today': isToday(day) }"
                      >
                        <transition name="card-pop">
                          <div
                            v-if="calendarMap[day]?.[time]"
                            class="class-card"
                            :class="typeClass(calendarMap[day][time].type)"
                            :style="{ animationDelay: `${tIdx * 40}ms` }"
                          >
                            <span class="class-card__type-dot"></span>
                            <strong class="class-card__discipline">
                              {{ calendarMap[day][time].discipline || calendarMap[day][time].title || '–' }}
                            </strong>
                            <span class="class-card__meta">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                              </svg>
                              {{ calendarMap[day][time].teacher }}
                            </span>
                            <span class="class-card__meta">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                              </svg>
                              {{ calendarMap[day][time].room }}
                            </span>
                            <span v-if="calendarMap[day][time].type" class="class-card__badge">
                              {{ calendarMap[day][time].type }}
                            </span>
                          </div>
                          <div v-else class="empty-slot">–</div>
                        </transition>
                      </td>
                    </tr>
                  </template>
                  <tr v-else>
                    <td colspan="8" class="cal-empty-week">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8aacbf" stroke-width="1.5">
                        <circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/>
                      </svg>
                      Нет занятий на эту неделю
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </transition>

        </section>
      </div>
    </div>
  </div>
</template>

<script>
import { scheduleApi } from "@/services/api";

const TYPE_CLASSES = {
  "лекция":   "class-card--lecture",
  "практика": "class-card--practice",
  "лаб":      "class-card--lab",
};

export default {
  name: "SchedulesPage",

  data() {
    return {
      groups:        [],
      selectedGroup: null,
      allSchedule:   [],
      loading:       true,
      error:         null,
      startOfWeek:   this.getMonday(new Date()),
      isMobile:      window.innerWidth < 768,
    };
  },

  computed: {
    // Unique key triggers cal-fade transition on group/week change
    calendarKey() {
      return `${this.selectedGroup?.title}-${this.startOfWeek.toISOString()}`;
    },

    weekDays() {
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(this.startOfWeek);
        d.setDate(d.getDate() + i);
        return d.toISOString().split("T")[0];
      });
    },

    weekRangeLabel() {
      const end = new Date(this.startOfWeek);
      end.setDate(end.getDate() + 6);
      return `${this.fmt(this.startOfWeek)} — ${this.fmt(end)}`;
    },

    selectedWeekSchedule() {
      if (!this.selectedGroup || !this.allSchedule.length) return [];
      const groupTitle = this.selectedGroup.title;
      const daysSet    = new Set(this.weekDays);
      return this.allSchedule.filter((item) =>
        String(item.group) === String(groupTitle) &&
        daysSet.has((item.date || "").split("T")[0])
      );
    },

    sortedTimeSlots() {
      const times = new Set(this.selectedWeekSchedule.map((i) => i.time).filter(Boolean));
      return [...times].sort();
    },

    calendarMap() {
      const map = {};
      this.selectedWeekSchedule.forEach((item) => {
        const day  = (item.date || "").split("T")[0];
        const time = item.time;
        if (!map[day]) map[day] = {};
        map[day][time] = item;
      });
      return map;
    },
  },

  mounted() {
    this.fetchData();
    window.addEventListener("resize", this.onResize);
  },

  beforeUnmount() {
    window.removeEventListener("resize", this.onResize);
  },

  methods: {
    onResize() {
      this.isMobile = window.innerWidth < 768;
    },

    normalizeData(payload) {
      if (!payload)                        return [];
      if (Array.isArray(payload))          return payload;
      if (Array.isArray(payload.data))     return payload.data;
      if (Array.isArray(payload.groups))   return payload.groups;
      if (Array.isArray(payload.schedule)) return payload.schedule;
      if (Array.isArray(payload.items))    return payload.items;
      return [];
    },

    async fetchData() {
      this.loading = true;
      this.error   = null;
      try {
        const [groupsResp, scheduleResp] = await Promise.all([
          scheduleApi.getGroups(),
          scheduleApi.getAllSchedule(),
        ]);
        this.groups      = this.normalizeData(groupsResp?.data  ?? groupsResp);
        this.allSchedule = this.normalizeData(scheduleResp?.data ?? scheduleResp);
        if (this.groups.length) this.selectedGroup = this.groups[0];
      } catch (err) {
        this.error = err.message || "Ошибка при загрузке данных расписания";
      } finally {
        this.loading = false;
      }
    },

    selectGroup(group) { this.selectedGroup = group; },

    selectGroupById(val) {
      this.selectedGroup =
        this.groups.find((g) => String(g.id ?? g.title) === String(val)) || null;
    },

    isSelectedGroup(group) {
      return this.selectedGroup &&
        (group.id === this.selectedGroup.id || group.title === this.selectedGroup.title);
    },

    getMonday(date) {
      const d   = new Date(date);
      const day = d.getDay();
      d.setDate(d.getDate() - day + (day === 0 ? -6 : 1));
      d.setHours(0, 0, 0, 0);
      return d;
    },

    moveWeek(dir) {
      const d = new Date(this.startOfWeek);
      d.setDate(d.getDate() + dir * 7);
      this.startOfWeek = d;
    },

    isToday(dateStr) {
      return dateStr === new Date().toISOString().split("T")[0];
    },

    dayName(dateStr) {
      return new Date(dateStr).toLocaleString("ru-RU", { weekday: "short" });
    },

    dayNum(dateStr) {
      return new Date(dateStr).toLocaleString("ru-RU", { day: "numeric", month: "short" });
    },

    fmt(date) {
      return new Date(date).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
    },

    typeClass(type = "") {
      const key = type.toLowerCase();
      return TYPE_CLASSES[key] || "";
    },
  },
};
</script>

<style scoped>
/* ══════════════════════════════════════
   VARIABLES
══════════════════════════════════════ */
.schedule-page {
  --c-primary:  #0d4f73;
  --c-accent:   #f0c040;
  --c-bg:       #f0f4f8;
  --c-white:    #ffffff;
  --c-border:   #dde8f0;
  --c-text:     #1a2e3b;
  --c-muted:    #6b8394;
  --radius:     12px;

  background: var(--c-bg);
  min-height: 80vh;
  padding: 32px 0 64px;
}

.schedule-container {
  max-width: 1380px;
  margin: 0 auto;
  padding: 0 20px;
}

/* ══════════════════════════════════════
   NAV PILLS
══════════════════════════════════════ */
.schedule-nav {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 28px;
}

.nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 20px;
  border: 2px solid var(--c-primary);
  border-radius: 30px;
  text-decoration: none;
  color: var(--c-primary);
  font-weight: 600;
  font-size: 14px;
  background: var(--c-white);
  transition: background 0.2s, color 0.2s, transform 0.2s;
}

.nav-pill:hover,
.nav-pill.router-link-active {
  background: var(--c-primary);
  color: var(--c-white);
  transform: translateY(-2px);
}

/* ══════════════════════════════════════
   STATES (loading / error)
══════════════════════════════════════ */
.state-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 80px 0;
}

.state-label { color: var(--c-muted); font-size: 15px; margin: 0; }

/* Pulse loader */
.pulse-loader {
  display: flex;
  gap: 8px;
}

.pulse-loader span {
  width: 12px;
  height: 12px;
  background: var(--c-primary);
  border-radius: 50%;
  animation: pulse 1.2s ease-in-out infinite;
}

.pulse-loader span:nth-child(2) { animation-delay: 0.2s; }
.pulse-loader span:nth-child(3) { animation-delay: 0.4s; }

@keyframes pulse {
  0%, 100% { transform: scale(0.6); opacity: 0.4; }
  50%       { transform: scale(1);   opacity: 1; }
}

.state-icon--error {
  width: 48px; height: 48px;
  background: #fee2e2; color: #c0392b;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; font-weight: 700;
}

/* ══════════════════════════════════════
   MAIN GRID
══════════════════════════════════════ */
.schedule-grid {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr); /* minmax(0,1fr) prevents blowout */
  gap: 20px;
  align-items: start;
}

/* ══════════════════════════════════════
   GROUPS PANEL
══════════════════════════════════════ */
.groups-panel {
  background: var(--c-white);
  border-radius: var(--radius);
  padding: 20px 16px;
  box-shadow: 0 2px 16px rgba(13,46,59,0.07);
  position: sticky;
  top: 90px;
}

.groups-panel__header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--c-primary);
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--c-border);
}

.groups-count {
  margin-left: auto;
  background: var(--c-primary);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 20px;
}

.groups-list {
  list-style: none;
  margin: 0; padding: 0;
  max-height: 62vh;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--c-border) transparent;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.groups-list__item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  color: var(--c-text);
  border: 2px solid transparent;
  transition: background 0.18s, border-color 0.18s, transform 0.18s;
  animation: slideIn 0.3s ease both;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateX(-8px); }
  to   { opacity: 1; transform: translateX(0); }
}

.groups-list__item:hover { background: #eef4f9; border-color: var(--c-border); }
.groups-list__item.active {
  background: rgba(13,79,115,0.07);
  border-color: var(--c-primary);
  color: var(--c-primary);
  font-weight: 600;
}

.groups-list__dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--c-border);
  flex-shrink: 0;
  transition: background 0.18s;
}

.groups-list__item.active .groups-list__dot { background: var(--c-primary); }

/* Mobile dropdown */
.groups-select {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 2px solid var(--c-border);
  border-radius: 8px;
  font-size: 14px;
  color: var(--c-text);
  background: #f8fafc;
  cursor: pointer;
}

/* ══════════════════════════════════════
   CALENDAR PANEL
══════════════════════════════════════ */
.calendar-panel {
  background: var(--c-white);
  border-radius: var(--radius);
  box-shadow: 0 2px 16px rgba(13,46,59,0.07);
  overflow: hidden;
  min-width: 0; /* critical: prevents grid blowout */
  width: 100%;
}

/* Header */
.cal-header {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 14px 20px;
  border-bottom: 1px solid var(--c-border);
  background: linear-gradient(135deg, var(--c-primary) 0%, #0a3d5a 100%);
  gap: 12px;
}

.cal-header__week {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fff;
  font-weight: 600;
  font-size: 15px;
  flex: 1;
  justify-content: center;
}

.cal-header__week svg { opacity: 0.75; flex-shrink: 0; }

.cal-nav-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 36px !important;
  height: 36px !important;
  min-width: 36px;
  background: rgba(255,255,255,0.15) !important;
  border: 1px solid rgba(255,255,255,0.3) !important;
  border-radius: 8px !important;
  color: #fff !important;
  cursor: pointer !important;
  transition: background 0.2s, transform 0.2s;
  padding: 0 !important;
  flex-shrink: 0;
  outline: none;
}

.cal-nav-btn:hover {
  background: rgba(255,255,255,0.28) !important;
  transform: scale(1.08);
}

.cal-nav-btn svg {
  display: block;
  stroke: #fff;
}

/* Hint */
.cal-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 24px;
  color: var(--c-muted);
  font-size: 15px;
}

/* Table */
.cal-table-wrap {
  overflow-x: auto;
  width: 100%;
  -webkit-overflow-scrolling: touch;
}

.cal-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

.cal-table th {
  padding: 10px 8px;
  background: #f4f8fb;
  border-bottom: 2px solid var(--c-border);
  border-right: 1px solid var(--c-border);
  font-size: 12px;
  font-weight: 700;
  color: var(--c-muted);
  text-align: center;
}

.cal-table th.cal-table__today {
  background: rgba(13,79,115,0.06);
  color: var(--c-primary);
}

.cal-table__time-head { width: 72px; text-align: center; }

.cal-table__day-head { display: flex; flex-direction: column; align-items: center; gap: 3px; }

.cal-table__day-name { text-transform: uppercase; font-size: 10px; letter-spacing: 0.07em; }

.cal-table__day-num {
  font-size: 18px;
  font-weight: 800;
  color: var(--c-text);
  line-height: 1;
}

.cal-table__day-num--today {
  background: var(--c-primary);
  color: #fff;
  width: 30px; height: 30px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px;
}

/* Cells */
.cal-table__time {
  padding: 10px 10px;
  background: #f8fafc;
  border-right: 2px solid var(--c-border);
  border-bottom: 1px solid var(--c-border);
  font-size: 12px;
  font-weight: 700;
  color: var(--c-primary);
  text-align: center;
  white-space: nowrap;
}

.cal-table__cell {
  padding: 6px;
  border-right: 1px solid var(--c-border);
  border-bottom: 1px solid var(--c-border);
  vertical-align: top;
  min-width: 110px;
  transition: background 0.15s;
}

.cal-table__cell--today { background: rgba(13,79,115,0.03); }

/* Empty week */
.cal-empty-week {
  padding: 48px;
  text-align: center;
  color: var(--c-muted);
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

/* ══════════════════════════════════════
   CLASS CARDS
══════════════════════════════════════ */
.class-card {
  border-radius: 8px;
  padding: 8px 10px;
  min-height: 72px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
  overflow: hidden;
  animation: cardReveal 0.35s ease both;
  background: #e8f4ff;
  border-left: 3px solid #4da6d9;
}

@keyframes cardReveal {
  from { opacity: 0; transform: translateY(6px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* Type variants */
.class-card--lecture  { background: #edf4ff; border-left-color: #0d4f73; }
.class-card--practice { background: #f0fdf4; border-left-color: #16a34a; }
.class-card--lab      { background: #fff7ed; border-left-color: #d97706; }

.class-card__type-dot {
  position: absolute;
  top: 6px; right: 6px;
  width: 6px; height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.4;
}

.class-card__discipline {
  font-size: 12px;
  font-weight: 700;
  color: var(--c-text);
  line-height: 1.3;
}

.class-card__meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--c-muted);
}

.class-card__badge {
  margin-top: 2px;
  align-self: flex-start;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: rgba(0,0,0,0.07);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--c-text);
}

.empty-slot {
  min-height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #cdd8e0;
  font-size: 16px;
}

/* ══════════════════════════════════════
   TRANSITIONS
══════════════════════════════════════ */
.cal-fade-enter-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.cal-fade-leave-active { transition: opacity 0.15s ease; }
.cal-fade-enter-from   { opacity: 0; transform: translateY(8px); }
.cal-fade-leave-to     { opacity: 0; }

/* ══════════════════════════════════════
   RESPONSIVE
══════════════════════════════════════ */
@media (max-width: 900px) {
  .schedule-grid { grid-template-columns: 1fr; }
  .groups-panel  { position: static; }
}

@media (max-width: 600px) {
  .cal-header__week { font-size: 13px; }
  .cal-table { min-width: 600px; }
}
</style>
