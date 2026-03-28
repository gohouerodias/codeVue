<template>
  <div class="group-page">
    <div class="group-container">

      <!-- Back -->
      <router-link to="/schedule" class="back-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
        </svg>
        К списку групп
      </router-link>

      <!-- Title + controls row -->
      <div class="group-page__top">
        <h1 class="group-page__title">Группа {{ groupName }}</h1>
        <div class="group-page__controls">
          <button
            v-if="!showPastClasses"
            class="ctrl-btn ctrl-btn--ghost"
            @click="showPastClasses = true"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Показать прошедшие занятия
          </button>
          <button
            v-else
            class="ctrl-btn ctrl-btn--ghost"
            @click="showPastClasses = false"
          >
            Скрыть прошедшие занятия
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="state-center">
        <div class="pulse-loader"><span></span><span></span><span></span></div>
        <p class="state-label">Загрузка расписания…</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="s-error">✗ {{ error }}</div>

      <template v-else>

        <!-- Upcoming classes -->
        <div v-if="upcomingClasses.length" class="table-block">
          <div class="table-block__header table-block__header--upcoming">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Предстоящие занятия
            <span class="count-badge">{{ upcomingClasses.length }}</span>
          </div>
          <div class="table-wrap">
            <table class="s-table">
              <thead>
                <tr>
                  <th>Дата</th><th>Время</th><th>Дисциплина</th>
                  <th>Педагог</th><th>Аудитория</th><th>Тип</th>
                  <th v-if="isLoggedIn">Оценка</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(cls, idx) in upcomingClasses"
                  :key="cls.id"
                  :class="{ 's-table__row--rated': isRated(cls.id) }"
                  :style="{ animationDelay: `${idx * 20}ms` }"
                  class="s-table__row"
                >
                  <td class="s-table__date">{{ fmtDate(cls.date) }}</td>
                  <td class="s-table__time">{{ cls.time }}</td>
                  <td class="s-table__name">{{ cls.discipline }}</td>
                  <td class="s-table__muted">{{ cls.teacher }}</td>
                  <td class="s-table__muted">{{ cls.room }}</td>
                  <td><span class="type-badge" :class="typeClass(cls.type)">{{ cls.type || '—' }}</span></td>
                  <td v-if="isLoggedIn">
                    <!-- Future classes: can't rate yet -->
                    <span class="rating-hint">Ещё не началось</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Past classes -->
        <div v-if="showPastClasses && pastClasses.length" class="table-block">
          <div class="table-block__header table-block__header--past">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/>
            </svg>
            Прошедшие занятия
            <span class="count-badge count-badge--muted">{{ pastClasses.length }}</span>
          </div>
          <div class="table-wrap">
            <table class="s-table s-table--past">
              <thead>
                <tr>
                  <th>Дата</th><th>Время</th><th>Дисциплина</th>
                  <th>Педагог</th><th>Аудитория</th><th>Тип</th>
                  <th v-if="isLoggedIn">Оценка</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(cls, idx) in pastClasses"
                  :key="cls.id"
                  :class="{ 's-table__row--rated': isRated(cls.id) }"
                  :style="{ animationDelay: `${idx * 15}ms` }"
                  class="s-table__row"
                >
                  <td class="s-table__date">{{ fmtDate(cls.date) }}</td>
                  <td class="s-table__time">{{ cls.time }}</td>
                  <td class="s-table__name">{{ cls.discipline }}</td>
                  <td class="s-table__muted">{{ cls.teacher }}</td>
                  <td class="s-table__muted">{{ cls.room }}</td>
                  <td><span class="type-badge" :class="typeClass(cls.type)">{{ cls.type || '—' }}</span></td>

                  <!-- Rating controls for past classes -->
                  <td v-if="isLoggedIn" class="rating-cell">
                    <div class="rating-controls">
                      <!-- Already rated -->
                      <template v-if="isRated(cls.id)">
                        <span class="rating-badge">⭐ {{ userRatings[cls.id] }}</span>
                        <button
                          v-if="canRemove(cls)"
                          class="ctrl-btn ctrl-btn--danger ctrl-btn--sm"
                          :disabled="inProgress[cls.id]"
                          @click="removeRating(cls.id)"
                        >
                          <span v-if="inProgress[cls.id]" class="s-btn__spinner s-btn__spinner--dark"></span>
                          {{ inProgress[cls.id] ? "…" : "Убрать" }}
                        </button>
                      </template>

                      <!-- Can rate -->
                      <template v-else-if="canRate(cls)">
                        <select v-model.number="tempRatings[cls.id]" class="rating-select">
                          <option value="">★</option>
                          <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
                        </select>
                        <button
                          v-if="tempRatings[cls.id]"
                          class="ctrl-btn ctrl-btn--primary ctrl-btn--sm"
                          :disabled="inProgress[cls.id]"
                          @click="rateClass(cls.id)"
                        >
                          <span v-if="inProgress[cls.id]" class="s-btn__spinner"></span>
                          {{ inProgress[cls.id] ? "…" : "Оценить" }}
                        </button>
                      </template>

                      <!-- Too old -->
                      <span v-else class="rating-hint">Срок истёк</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Empty -->
        <div v-if="!upcomingClasses.length && !showPastClasses" class="state-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#8aacbf" stroke-width="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <p>Нет предстоящих занятий для этой группы.</p>
          <button class="ctrl-btn ctrl-btn--ghost" @click="showPastClasses = true">
            Показать прошедшие занятия
          </button>
        </div>

      </template>
    </div>
  </div>
</template>

<script>
import { scheduleApi, authStore } from "@/services/api";

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const TYPE_CLASSES = { "лекция": "badge--lecture", "практика": "badge--practice", "лаб": "badge--lab" };

export default {
  name: "GroupSchedulePage",

  data() {
    return {
      groupId:         null,
      groupName:       "",
      classes:         [],
      loading:         true,
      error:           null,
      showPastClasses: false,
      tempRatings:     {},
      userRatings:     {},
      inProgress:      {},
    };
  },

  computed: {
    isLoggedIn() { return authStore.isLoggedIn; },

    now() { return new Date(); },

    upcomingClasses() {
      return this.classes
        .filter((c) => new Date(`${c.date}T${c.time}`) > this.now)
        .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
    },

    pastClasses() {
      return this.classes
        .filter((c) => new Date(`${c.date}T${c.time}`) <= this.now)
        .sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`)); // newest first
    },
  },

  async mounted() {
    this.groupId   = this.$route.params.groupId;
    this.groupName = this.$route.params.groupName || this.groupId;
    document.title = `Группа ${this.groupName} — Байкал Кампус`;
    await Promise.all([this.fetchClasses(), this.fetchUserRatings()]);
  },

  watch: {
    "$route.params.groupId"(newId) {
      this.groupId         = newId;
      this.groupName       = this.$route.params.groupName || newId;
      this.showPastClasses = false;
      this.classes         = [];
      document.title       = `Группа ${this.groupName} — Байкал Кампус`;
      Promise.all([this.fetchClasses(), this.fetchUserRatings()]);
    },
  },

  methods: {
    normalize(payload) {
      if (!payload)                       return [];
      if (Array.isArray(payload))         return payload;
      if (Array.isArray(payload.data))    return payload.data;
      if (Array.isArray(payload.items))   return payload.items;
      if (Array.isArray(payload.results)) return payload.results;
      return [];
    },

    fmtDateForApi(date) {
      return date.toISOString().split("T")[0];
    },

    fmtDate(str) {
      return new Date(str).toLocaleDateString("ru-RU", {
        weekday: "short", day: "2-digit", month: "2-digit", year: "numeric",
      });
    },

    typeClass(type = "") {
      return TYPE_CLASSES[type?.toLowerCase()] || "";
    },

    isRated(id)  { return !!this.userRatings[id]; },

    canRate(cls) {
      const classTime = new Date(`${cls.date}T${cls.time}`);
      const now       = this.now;
      return classTime <= now && now - classTime <= ONE_WEEK_MS;
    },

    canRemove(cls) { return this.canRate(cls); },

    async fetchClasses() {
      this.loading = true;
      this.error   = null;
      try {
        const allRes     = await scheduleApi.getAllSchedule();
        const allData    = this.normalize(allRes?.data ?? allRes);
        const groupData  = allData.filter((i) => String(i.group) === String(this.groupId));

        if (!groupData.length) { this.error = "Нет расписания для этой группы."; return; }

        const dates      = groupData.map((i) => new Date(i.date));
        const startDate  = this.fmtDateForApi(new Date(Math.min(...dates)));
        const endDate    = this.fmtDateForApi(new Date(Math.max(...dates)));

        const res        = await scheduleApi.getSchedule(this.groupId, startDate, endDate);
        this.classes     = this.normalize(res?.data ?? res);
      } catch (e) {
        this.error = e.message || "Ошибка загрузки расписания.";
      } finally {
        this.loading = false;
      }
    },

    async fetchUserRatings() {
      if (!authStore.isLoggedIn) return;
      try {
        const res     = await scheduleApi.getUserMarks();
        const marks   = this.normalize(res?.data ?? res);
        const ratings = {};
        marks.forEach((m) => {
          const id = m.schedule_item?.id ?? m.schedule_item_id;
          if (id) ratings[id] = m.mark;
        });
        this.userRatings = ratings;
      } catch (e) { console.error("Ratings load error:", e); }
    },

    async rateClass(classId) {
      const mark = this.tempRatings[classId];
      if (!mark) return;
      this.inProgress = { ...this.inProgress, [classId]: true };
      try {
        await scheduleApi.setMark(classId, mark);
        this.userRatings  = { ...this.userRatings, [classId]: mark };
        const { [classId]: _, ...rest } = this.tempRatings;
        this.tempRatings  = rest;
      } catch (e) { alert("Ошибка при выставлении оценки: " + (e.message || "")); }
      finally { this.inProgress = { ...this.inProgress, [classId]: false }; }
    },

    async removeRating(classId) {
      this.inProgress = { ...this.inProgress, [classId]: true };
      try {
        await scheduleApi.deleteMark(classId);
        const { [classId]: _, ...ratings } = this.userRatings;
        const { [classId]: __, ...temps  } = this.tempRatings;
        this.userRatings = ratings;
        this.tempRatings = temps;
      } catch (e) { alert("Ошибка при удалении оценки: " + (e.message || "")); }
      finally { this.inProgress = { ...this.inProgress, [classId]: false }; }
    },
  },
};
</script>

<style scoped>
/* ══ Variables ══ */
.group-page {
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

.group-container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

/* Back */
.back-btn {
  display: inline-flex; align-items: center; gap: 7px;
  color: var(--c-primary); font-weight: 600; font-size: 14px;
  text-decoration: none; margin-bottom: 24px;
  padding: 8px 16px; border: 2px solid var(--c-border);
  border-radius: 8px; background: var(--c-white);
  transition: border-color 0.2s, transform 0.2s;
}
.back-btn:hover { border-color: var(--c-primary); transform: translateX(-3px); }

/* Top row */
.group-page__top { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; margin-bottom: 28px; }
.group-page__title { font-size: 1.8rem; font-weight: 800; color: var(--c-text); margin: 0; }
.group-page__controls { display: flex; gap: 10px; }

/* Buttons */
.ctrl-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 9px 18px; border-radius: 8px;
  font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background 0.2s, color 0.2s, transform 0.2s, border-color 0.2s;
  border: 2px solid transparent;
}
.ctrl-btn--ghost   { background: var(--c-white); color: var(--c-primary); border-color: var(--c-border); }
.ctrl-btn--ghost:hover { border-color: var(--c-primary); transform: translateY(-1px); }
.ctrl-btn--primary { background: var(--c-primary); color: #fff; border-color: var(--c-primary); }
.ctrl-btn--primary:hover:not(:disabled) { background: #0a3d5a; transform: translateY(-1px); }
.ctrl-btn--danger  { background: #fff; color: #c0392b; border-color: #f5c6cb; }
.ctrl-btn--danger:hover:not(:disabled) { background: #c0392b; color: #fff; border-color: #c0392b; }
.ctrl-btn--sm { padding: 5px 10px; font-size: 12px; }
.ctrl-btn:disabled { opacity: 0.55; cursor: not-allowed; }

/* States */
.state-center { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 80px 0; }
.state-label  { color: var(--c-muted); font-size: 15px; margin: 0; }
.state-empty  { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 60px; background: var(--c-white); border-radius: var(--radius); box-shadow: 0 2px 12px rgba(13,46,59,0.07); text-align: center; color: var(--c-muted); }

.pulse-loader { display: flex; gap: 8px; }
.pulse-loader span { width: 12px; height: 12px; background: var(--c-primary); border-radius: 50%; animation: pulse 1.2s ease-in-out infinite; }
.pulse-loader span:nth-child(2) { animation-delay: 0.2s; }
.pulse-loader span:nth-child(3) { animation-delay: 0.4s; }
@keyframes pulse { 0%,100% { transform: scale(0.6); opacity: 0.4; } 50% { transform: scale(1); opacity: 1; } }

.s-error { padding: 12px 16px; background: #fee2e2; color: #c0392b; border-radius: 8px; font-size: 14px; margin-bottom: 20px; }

/* ══ Table block ══ */
.table-block { background: var(--c-white); border-radius: var(--radius); box-shadow: 0 4px 24px rgba(13,46,59,0.08); margin-bottom: 24px; overflow: hidden; }

.table-block__header {
  display: flex; align-items: center; gap: 10px;
  padding: 16px 24px; border-bottom: 1px solid var(--c-border);
  font-size: 14px; font-weight: 700; color: var(--c-text);
}
.table-block__header--upcoming { background: linear-gradient(135deg, #eef7ee, #f4f8fb); }
.table-block__header--past     { background: linear-gradient(135deg, #f4f4f4, #f8fafc); color: var(--c-muted); }

.count-badge { margin-left: auto; background: var(--c-primary); color: #fff; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 20px; }
.count-badge--muted { background: var(--c-muted); }

/* ══ Table ══ */
.table-wrap { overflow-x: auto; }

.s-table { width: 100%; border-collapse: collapse; min-width: 700px; }

.s-table thead tr { background: var(--c-primary); }
.s-table--past thead tr { background: var(--c-muted); }
.s-table th { padding: 12px 14px; text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: #cce4f0; white-space: nowrap; }

.s-table__row { border-bottom: 1px solid #eef4f9; animation: rowIn 0.3s ease both; transition: background 0.15s; }
.s-table__row:hover { background: #f8fafc; }
.s-table__row:last-child { border-bottom: none; }
.s-table__row--rated { background: #f0f8ff !important; border-left: 3px solid var(--c-primary); }

@keyframes rowIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }

.s-table td { padding: 12px 14px; font-size: 14px; color: var(--c-text); vertical-align: middle; }

.s-table__date { color: var(--c-primary); font-weight: 600; white-space: nowrap; }
.s-table__time { font-weight: 700; white-space: nowrap; }
.s-table__name { font-weight: 500; }
.s-table__muted { color: var(--c-muted); font-size: 13px; }

/* Type badge */
.type-badge { display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; background: #f0f4f8; color: var(--c-muted); }
.badge--lecture  { background: #e8f4ff; color: #0d4f73; }
.badge--practice { background: #f0fdf4; color: #16a34a; }
.badge--lab      { background: #fff7ed; color: #d97706; }

/* ══ Rating ══ */
.rating-cell { white-space: nowrap; }
.rating-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

.rating-select {
  height: 32px; padding: 0 8px;
  border: 2px solid var(--c-border); border-radius: 6px;
  font-size: 13px; font-weight: 600; color: var(--c-text);
  background: #f8fafc; cursor: pointer;
}
.rating-select:focus { outline: none; border-color: var(--c-primary); }

.rating-badge { display: inline-flex; align-items: center; gap: 4px; background: #fef9c3; color: #78350f; border: 1px solid #fde68a; padding: 4px 10px; border-radius: 20px; font-size: 13px; font-weight: 700; white-space: nowrap; }

.rating-hint { font-size: 12px; color: var(--c-muted); font-style: italic; }

.s-btn__spinner { width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; border-radius: 50%; animation: spin 0.6s linear infinite; }
.s-btn__spinner--dark { border-color: rgba(13,79,115,0.2); border-top-color: var(--c-primary); }
@keyframes spin { to { transform: rotate(360deg); } }

/* ══ Responsive ══ */
@media (max-width: 768px) {
  .group-page__top { flex-direction: column; align-items: flex-start; }
  .group-page__title { font-size: 1.4rem; }
  .s-table { min-width: 580px; }
  .s-table td, .s-table th { padding: 10px 10px; }
}
</style>
