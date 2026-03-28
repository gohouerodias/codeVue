<template>
  <div class="search-page">
    <div class="search-container">

      <!-- Back link -->
      <router-link to="/schedule" class="back-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
        </svg>
        Расписание занятий
      </router-link>

      <!-- Tabs -->
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab"
          :class="{ 'tab--active': activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <span class="tab__icon" v-html="tab.icon"></span>
          {{ tab.label }}
        </button>
      </div>

      <!-- ══ Tab 1: By group + dates ══ -->
      <transition name="section-fade" mode="out-in">
        <div v-if="activeTab === 'group'" key="group" class="search-card">
          <div class="search-card__header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
            </svg>
            Расписание группы по датам
          </div>

          <form @submit.prevent="searchByGroup" class="s-form">
            <div class="s-form__row s-form__row--3">
              <div class="s-form__group">
                <label class="s-form__label">Группа</label>
                <select v-model="groupForm.group" class="s-form__control" required>
                  <option value="">Выберите группу</option>
                  <option v-for="g in groups" :key="g.id" :value="g.title || g.id">
                    {{ g.title || g.id }}
                  </option>
                </select>
              </div>
              <div class="s-form__group">
                <label class="s-form__label">Дата начала</label>
                <input v-model="groupForm.startDate" type="date" class="s-form__control" required />
              </div>
              <div class="s-form__group">
                <label class="s-form__label">Дата окончания</label>
                <input v-model="groupForm.endDate" type="date" class="s-form__control" required />
              </div>
            </div>
            <button type="submit" class="s-btn" :disabled="loadingGroup">
              <span v-if="loadingGroup" class="s-btn__spinner"></span>
              {{ loadingGroup ? "Поиск…" : "Показать" }}
            </button>
          </form>

          <p v-if="errorGroup" class="s-error">✗ {{ errorGroup }}</p>

          <transition name="results-fade">
            <div v-if="groupResults.length" class="results-wrap">
              <div class="results-header">
                <span>Найдено занятий: <strong>{{ groupResults.length }}</strong></span>
              </div>
              <div class="table-wrap">
                <table class="s-table">
                  <thead>
                    <tr>
                      <th>Дата</th><th>Время</th><th>Дисциплина</th>
                      <th>Педагог</th><th>Аудитория</th><th>Тип</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, idx) in groupResults" :key="item.id" :style="{ animationDelay: `${idx * 20}ms` }" class="s-table__row">
                      <td class="s-table__date">{{ fmtDate(item.date) }}</td>
                      <td class="s-table__time">{{ item.time }}</td>
                      <td class="s-table__name">{{ item.discipline }}</td>
                      <td class="s-table__muted">{{ item.teacher }}</td>
                      <td class="s-table__muted">{{ item.room }}</td>
                      <td><span class="type-badge" :class="typeClass(item.type)">{{ item.type || '—' }}</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </transition>
        </div>

        <!-- ══ Tab 2: By teacher ══ -->
        <div v-else-if="activeTab === 'teacher'" key="teacher" class="search-card">
          <div class="search-card__header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            Расписание педагога
          </div>

          <form @submit.prevent="searchByTeacher" class="s-form">
            <div class="s-form__row s-form__row--2">
              <div class="s-form__group">
                <label class="s-form__label">Педагог</label>
                <select v-model="teacherForm.teacher" class="s-form__control" required>
                  <option value="">Выберите педагога</option>
                  <option v-for="t in teachers" :key="t.id || t.teacher" :value="t.teacher">
                    {{ t.teacher }}
                  </option>
                </select>
              </div>
              <div class="s-form__group s-form__group--btn">
                <button type="submit" class="s-btn s-btn--full" :disabled="loadingTeacher">
                  <span v-if="loadingTeacher" class="s-btn__spinner"></span>
                  {{ loadingTeacher ? "Поиск…" : "Показать" }}
                </button>
              </div>
            </div>
          </form>

          <p v-if="errorTeacher" class="s-error">✗ {{ errorTeacher }}</p>

          <transition name="results-fade">
            <div v-if="teacherResults.length" class="results-wrap">
              <div class="results-header">
                <span>Найдено занятий: <strong>{{ teacherResults.length }}</strong></span>
              </div>
              <div class="table-wrap">
                <table class="s-table">
                  <thead>
                    <tr>
                      <th>Дата</th><th>Время</th><th>Дисциплина</th>
                      <th>Группа</th><th>Аудитория</th><th>Тип</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, idx) in teacherResults" :key="item.id" :style="{ animationDelay: `${idx * 20}ms` }" class="s-table__row">
                      <td class="s-table__date">{{ fmtDate(item.date) }}</td>
                      <td class="s-table__time">{{ item.time }}</td>
                      <td class="s-table__name">{{ item.discipline }}</td>
                      <td class="s-table__muted">{{ item.group }}</td>
                      <td class="s-table__muted">{{ item.room }}</td>
                      <td><span class="type-badge" :class="typeClass(item.type)">{{ item.type || '—' }}</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </transition>
        </div>

        <!-- ══ Tab 3: Free rooms ══ -->
        <div v-else-if="activeTab === 'rooms'" key="rooms" class="search-card">
          <div class="search-card__header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
            </svg>
            Свободные аудитории
          </div>

          <form @submit.prevent="searchFreeRooms" class="s-form">
            <div class="s-form__row s-form__row--2">
              <div class="s-form__group">
                <label class="s-form__label">Дата</label>
                <input v-model="roomsForm.date" type="date" class="s-form__control" required />
              </div>
              <div class="s-form__group s-form__group--btn">
                <button type="submit" class="s-btn s-btn--full" :disabled="loadingRooms">
                  <span v-if="loadingRooms" class="s-btn__spinner"></span>
                  {{ loadingRooms ? "Поиск…" : "Показать" }}
                </button>
              </div>
            </div>
          </form>

          <p v-if="errorRooms" class="s-error">✗ {{ errorRooms }}</p>

          <transition name="results-fade">
            <div v-if="roomsResults.length" class="results-wrap">
              <div class="results-header">
                Свободные аудитории на <strong>{{ fmtDate(roomsForm.date) }}</strong>
              </div>
              <div class="rooms-grid">
                <div
                  v-for="(slot, idx) in roomsResults"
                  :key="slot.time"
                  class="room-slot"
                  :style="{ animationDelay: `${idx * 40}ms` }"
                >
                  <div class="room-slot__time">{{ slot.time }}</div>
                  <div class="room-slot__content">
                    <span v-if="slot.rooms.length === 0" class="room-slot__status room-slot__status--busy">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                      </svg>
                      Все аудитории заняты
                    </span>
                    <span v-else-if="slot.rooms.length === allRooms.length" class="room-slot__status room-slot__status--free">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      Все аудитории свободны
                    </span>
                    <div v-else class="room-slot__tags">
                      <span v-for="room in slot.rooms" :key="room" class="room-tag">{{ room }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </transition>

    </div>
  </div>
</template>

<script>
import { scheduleApi } from "@/services/api";

const TYPE_CLASSES = { "лекция": "badge--lecture", "практика": "badge--practice", "лаб": "badge--lab" };

export default {
  name: "ScheduleSearchPage",

  data() {
    const today    = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    return {
      activeTab: "group",
      tabs: [
        { id: "group",   label: "По группе и датам", icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>` },
        { id: "teacher", label: "По педагогу",       icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>` },
        { id: "rooms",   label: "Свободные аудитории", icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>` },
      ],

      groups: [], teachers: [], allRooms: [],

      groupForm:   { group: "", startDate: this.fmtInput(today), endDate: this.fmtInput(nextWeek) },
      teacherForm: { teacher: "" },
      roomsForm:   { date: this.fmtInput(today) },

      groupResults: [], teacherResults: [], roomsResults: [],
      loadingGroup: false, loadingTeacher: false, loadingRooms: false,
      errorGroup: null, errorTeacher: null, errorRooms: null,

      _scheduleCache: null,
    };
  },

  mounted() { this.loadInitialData(); },

  methods: {
    normalize(payload) {
      if (!payload)                        return [];
      if (Array.isArray(payload))          return payload;
      if (Array.isArray(payload.data))     return payload.data;
      if (Array.isArray(payload.items))    return payload.items;
      if (Array.isArray(payload.results))  return payload.results;
      return [];
    },

    async loadInitialData() {
      try {
        const [gRes, tRes, rRes] = await Promise.all([
          scheduleApi.getGroups(),
          scheduleApi.getTeachers(),
          scheduleApi.getRooms?.() ?? Promise.resolve([]),
        ]);
        this.groups   = this.normalize(gRes?.data ?? gRes);
        this.teachers = this.normalize(tRes?.data ?? tRes);
        this.allRooms = this.normalize(rRes?.data ?? rRes);
      } catch (e) { console.error("Init error:", e); }
    },

    async getFullSchedule() {
      if (this._scheduleCache) return this._scheduleCache;
      const res = await scheduleApi.getAllSchedule();
      this._scheduleCache = this.normalize(res?.data ?? res);
      return this._scheduleCache;
    },

    async searchByGroup() {
      this.errorGroup = null; this.groupResults = [];
      this.loadingGroup = true;
      try {
        const res = await scheduleApi.getSchedule(this.groupForm.group, this.groupForm.startDate, this.groupForm.endDate);
        const data = this.normalize(res?.data ?? res);
        this.groupResults = data.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
        if (!this.groupResults.length) this.errorGroup = "По вашему запросу ничего не найдено.";
      } catch (e) { this.errorGroup = e.message || "Ошибка при поиске."; }
      finally { this.loadingGroup = false; }
    },

    async searchByTeacher() {
      this.errorTeacher = null; this.teacherResults = [];
      this.loadingTeacher = true;
      try {
        const all = await this.getFullSchedule();
        this.teacherResults = all
          .filter((i) => i.teacher === this.teacherForm.teacher)
          .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
        if (!this.teacherResults.length) this.errorTeacher = "Занятий для данного педагога не найдено.";
      } catch (e) { this.errorTeacher = e.message || "Ошибка при поиске."; }
      finally { this.loadingTeacher = false; }
    },

    async searchFreeRooms() {
      this.errorRooms = null; this.roomsResults = [];
      this.loadingRooms = true;
      try {
        const all = await this.getFullSchedule();
        const TIME_SLOTS = ["8:00","9:30","11:20","13:00","14:40","16:10","18:00"];
        const daySchedule = all.filter((i) => (i.date || "").split("T")[0] === this.roomsForm.date);
        const busyByTime = {};
        daySchedule.forEach((i) => {
          if (!busyByTime[i.time]) busyByTime[i.time] = new Set();
          busyByTime[i.time].add(i.room);
        });
        const allRoomNames = this.allRooms.length
          ? this.allRooms.map((r) => r.title || r.name || r)
          : [...new Set(all.map((i) => i.room).filter(Boolean))];

        this.roomsResults = TIME_SLOTS.map((t) => ({
          time:  t,
          rooms: allRoomNames.filter((r) => !(busyByTime[t]?.has(r))),
        }));
      } catch (e) { this.errorRooms = e.message || "Ошибка при поиске."; }
      finally { this.loadingRooms = false; }
    },

    fmtDate(str) {
      return str ? new Date(str).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
    },
    fmtInput(date) {
      return date.toISOString().split("T")[0];
    },
    typeClass(type = "") {
      return TYPE_CLASSES[type?.toLowerCase()] || "";
    },
  },
};
</script>

<style scoped>
/* ══ Variables ══ */
.search-page {
  --c-primary: #0d4f73;
  --c-accent:  #f0c040;
  --c-bg:      #f0f4f8;
  --c-white:   #ffffff;
  --c-border:  #dde8f0;
  --c-text:    #1a2e3b;
  --c-muted:   #6b8394;
  --radius:    12px;
  background: var(--c-bg);
  min-height: 80vh;
  padding: 32px 0 64px;
}

.search-container { max-width: 1100px; margin: 0 auto; padding: 0 20px; }

/* Back btn */
.back-btn {
  display: inline-flex; align-items: center; gap: 7px;
  color: var(--c-primary); font-weight: 600; font-size: 14px;
  text-decoration: none; margin-bottom: 28px;
  padding: 8px 16px; border: 2px solid var(--c-border);
  border-radius: 8px; background: var(--c-white);
  transition: border-color 0.2s, transform 0.2s;
}
.back-btn:hover { border-color: var(--c-primary); transform: translateX(-3px); }

/* ══ Tabs ══ */
.tabs {
  display: flex; gap: 4px; margin-bottom: 24px;
  background: var(--c-white); border-radius: var(--radius);
  padding: 6px; box-shadow: 0 2px 12px rgba(13,46,59,0.07);
  flex-wrap: wrap;
}

.tab {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 10px 20px; border: none; border-radius: 8px;
  font-size: 14px; font-weight: 600; color: var(--c-muted);
  background: transparent; cursor: pointer;
  transition: background 0.2s, color 0.2s, transform 0.15s;
  flex: 1; justify-content: center;
}
.tab:hover { background: var(--c-bg); color: var(--c-text); }
.tab--active { background: var(--c-primary) !important; color: #fff !important; box-shadow: 0 3px 10px rgba(13,79,115,0.25); }
.tab__icon { display: flex; align-items: center; }

/* ══ Search card ══ */
.search-card {
  background: var(--c-white); border-radius: var(--radius);
  box-shadow: 0 4px 24px rgba(13,46,59,0.08);
  overflow: hidden;
}

.search-card__header {
  display: flex; align-items: center; gap: 10px;
  padding: 20px 28px; border-bottom: 1px solid var(--c-border);
  font-size: 1rem; font-weight: 700; color: var(--c-text);
  background: linear-gradient(135deg, #f4f8fb 0%, #eef4f9 100%);
}

/* ══ Form ══ */
.s-form { padding: 24px 28px 20px; }

.s-form__row { display: grid; gap: 16px; }
.s-form__row--2 { grid-template-columns: 1fr auto; }
.s-form__row--3 { grid-template-columns: 1fr 1fr 1fr; }

.s-form__group { display: flex; flex-direction: column; gap: 6px; }
.s-form__group--btn { justify-content: flex-end; }

.s-form__label { font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--c-muted); }

.s-form__control {
  height: 44px; padding: 0 14px;
  border: 2px solid var(--c-border); border-radius: 8px;
  font-size: 14px; color: var(--c-text); background: #f8fafc;
  transition: border-color 0.2s;
  font-family: inherit;
}
.s-form__control:focus { outline: none; border-color: var(--c-primary); background: var(--c-white); }

.s-btn {
  height: 44px; padding: 0 24px;
  background: var(--c-primary); color: #fff;
  border: none; border-radius: 8px;
  font-size: 14px; font-weight: 600; cursor: pointer;
  display: inline-flex; align-items: center; gap: 8px;
  transition: background 0.2s, transform 0.2s;
  white-space: nowrap;
}
.s-btn--full { width: 100%; justify-content: center; }
.s-btn:hover:not(:disabled) { background: #0a3d5a; transform: translateY(-1px); }
.s-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.s-btn__spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; border-radius: 50%; animation: spin 0.6s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.s-error { margin: 0 28px 16px; padding: 10px 14px; background: #fee2e2; color: #c0392b; border-radius: 8px; font-size: 14px; font-weight: 500; }

/* ══ Results ══ */
.results-wrap { border-top: 1px solid var(--c-border); }

.results-header {
  display: flex; align-items: center;
  padding: 14px 28px; background: #f8fafc;
  font-size: 14px; color: var(--c-muted);
  border-bottom: 1px solid var(--c-border);
}
.results-header strong { color: var(--c-primary); margin-left: 4px; }

/* Table */
.table-wrap { overflow-x: auto; }

.s-table { width: 100%; border-collapse: collapse; min-width: 640px; }

.s-table thead tr { background: var(--c-primary); }
.s-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: #cce4f0; white-space: nowrap; }

.s-table__row { border-bottom: 1px solid #eef4f9; animation: rowIn 0.3s ease both; transition: background 0.15s; }
.s-table__row:hover { background: #f8fafc; }
.s-table__row:last-child { border-bottom: none; }

@keyframes rowIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }

.s-table td { padding: 12px 16px; font-size: 14px; color: var(--c-text); vertical-align: middle; }

.s-table__date { color: var(--c-primary); font-weight: 600; white-space: nowrap; }
.s-table__time { font-weight: 700; white-space: nowrap; }
.s-table__name { font-weight: 500; }
.s-table__muted { color: var(--c-muted); font-size: 13px; }

/* Type badge */
.type-badge { display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; background: #f0f4f8; color: var(--c-muted); }
.badge--lecture  { background: #e8f4ff; color: #0d4f73; }
.badge--practice { background: #f0fdf4; color: #16a34a; }
.badge--lab      { background: #fff7ed; color: #d97706; }

/* ══ Rooms grid ══ */
.rooms-grid { padding: 20px 28px; display: flex; flex-direction: column; gap: 8px; }

.room-slot {
  display: flex; align-items: center; gap: 24px;
  padding: 14px 18px; background: #f8fafc;
  border: 1px solid var(--c-border); border-radius: 10px;
  animation: rowIn 0.35s ease both;
  transition: box-shadow 0.2s;
}
.room-slot:hover { box-shadow: 0 4px 16px rgba(13,46,59,0.08); }

.room-slot__time { font-size: 1rem; font-weight: 800; color: var(--c-primary); min-width: 56px; }

.room-slot__content { flex: 1; display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }

.room-slot__status { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; }
.room-slot__status--busy { color: #c0392b; }
.room-slot__status--free { color: #16a34a; }

.room-slot__tags { display: flex; flex-wrap: wrap; gap: 6px; }

.room-tag { background: var(--c-white); border: 1px solid var(--c-primary); color: var(--c-primary); font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 6px; }

/* ══ Transitions ══ */
.section-fade-enter-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.section-fade-leave-active { transition: opacity 0.15s ease; }
.section-fade-enter-from   { opacity: 0; transform: translateY(8px); }
.section-fade-leave-to     { opacity: 0; }

.results-fade-enter-active { transition: opacity 0.3s ease; }
.results-fade-enter-from   { opacity: 0; }

/* ══ Responsive ══ */
@media (max-width: 768px) {
  .s-form__row--3 { grid-template-columns: 1fr; }
  .s-form__row--2 { grid-template-columns: 1fr; }
  .s-form { padding: 20px 16px; }
  .rooms-grid { padding: 16px; }
  .room-slot { flex-direction: column; align-items: flex-start; gap: 10px; }
  .tabs { gap: 4px; }
  .tab { flex: none; width: 100%; }
}
</style>
