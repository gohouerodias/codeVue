<template>
  <div class="rating-page">
    <div class="rating-container">
      <div class="page-header">
        <router-link to="/schedule" class="back-button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Вернуться к расписанию
        </router-link>
      </div>

      <h1 class="page-title">Рейтинг занятий</h1>

      <div v-if="loading" class="loading">Загрузка рейтинга...</div>
      <div v-else-if="error" class="error">{{ error }}</div>
      <div v-else>
        <!-- Top 5 classes -->
        <section class="rating-section">
          <h2 class="section-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="12 2 15.09 10.26 24 10.35 17.77 16.01 20.16 24.02 12 18.35 3.84 24.02 6.23 16.01 0 10.35 8.91 10.26 12 2"/>
            </svg>
            Топ-5 занятий с самой высокой оценкой
          </h2>
          <div v-if="topClasses.length === 0" class="no-data">
            Нет оценок на занятиях
          </div>
          <div v-else class="classes-list">
            <div v-for="(cls, idx) in topClasses" :key="cls.id" class="class-card">
              <div class="rank-badge">{{ idx + 1 }}</div>
              <div class="class-info">
                <h3 class="class-name">{{ cls.name }}</h3>
                <p class="class-count">Оценок: {{ cls.ratingCount }}</p>
              </div>
              <div class="rating-score">{{ cls.averageRating.toFixed(2) }} ⭐</div>
            </div>
          </div>
        </section>

        <!-- Chart: Average rating by date -->
        <section class="rating-section">
          <h2 class="section-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="2" x2="12" y2="22"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
            График средней оценки по датам
          </h2>
          <div v-if="dailyRatings.length === 0" class="no-data">
            Нет данных для графика
          </div>
          <div v-else class="chart-container">
            <div class="chart">
              <div class="chart-y-axis">
                <span>5</span>
                <span>4</span>
                <span>3</span>
                <span>2</span>
                <span>1</span>
              </div>
              <div class="chart-bars">
                <div v-for="day in dailyRatings" :key="day.date" class="bar-wrapper">
                  <div
                    class="bar"
                    :style="{ height: (day.averageRating / 5) * 100 + '%' }"
                    :title="`${day.date}: ${day.averageRating.toFixed(2)}`"
                  ></div>
                  <div class="bar-value">{{ day.averageRating.toFixed(2) }}</div>
                  <div class="bar-date">{{ formatChartDate(day.date) }}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Top 5 teachers -->
        <section class="rating-section">
          <h2 class="section-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Топ-5 педагогов с самой высокой средней оценкой
          </h2>
          <div v-if="topTeachers.length === 0" class="no-data">
            Нет данных по педагогам
          </div>
          <div v-else class="teachers-list">
            <div v-for="(teacher, idx) in topTeachers" :key="teacher.id" class="teacher-card">
              <div class="rank-badge">{{ idx + 1 }}</div>
              <div class="teacher-info">
                <h3 class="teacher-name">{{ teacher.name }}</h3>
                <p class="teacher-count">Оценок: {{ teacher.ratingCount }}</p>
              </div>
              <div class="rating-score">{{ teacher.averageRating.toFixed(2) }} ⭐</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
import { scheduleApi } from "@/services/api";

export default {
  name: "RatingPage",

  data() {
    return {
      loading: true,
      error: null,
      allMarks: [],
      allSchedule: [],
      topClasses: [],
      topTeachers: [],
      dailyRatings: [],
    };
  },

  mounted() {
    this.loadData();
  },

  methods: {
    normalizeData(payload) {
      if (!payload) return [];
      if (Array.isArray(payload)) return payload;
      if (Array.isArray(payload.data)) return payload.data;
      if (Array.isArray(payload.items)) return payload.items;
      if (Array.isArray(payload.results)) return payload.results;
      return [];
    },

    async loadData() {
      try {
        this.loading = true;
        this.error = null;

        // Load all marks and schedule
        const [marksRes, scheduleRes] = await Promise.all([
          scheduleApi.getAllMarks(),
          scheduleApi.getAllSchedule(),
        ]);

        this.allMarks = this.normalizeData(marksRes.data);
        this.allSchedule = this.normalizeData(scheduleRes.data);

        this.calculateStats();
      } catch (err) {
        this.error = err.message || "Ошибка при загрузке рейтинга";
        console.error("Error loading rating data:", err);
      } finally {
        this.loading = false;
      }
    },

    calculateStats() {
      // Calculate top classes
      this.calculateTopClasses();
      // Calculate daily average ratings
      this.calculateDailyRatings();
      // Calculate top teachers
      this.calculateTopTeachers();
    },

    calculateTopClasses() {
      const classRatings = {};

      // Group marks by class
      this.allMarks.forEach((mark) => {
        const scheduleItem = this.allSchedule.find((item) => item.id === mark.schedule_item_id);
        if (!scheduleItem) return;

        if (!classRatings[scheduleItem.id]) {
          classRatings[scheduleItem.id] = {
            id: scheduleItem.id,
            name: scheduleItem.name,
            ratings: [],
          };
        }
        classRatings[scheduleItem.id].ratings.push(mark.mark);
      });

      // Calculate averages and sort
      const classes = Object.values(classRatings)
        .map((cls) => ({
          ...cls,
          averageRating: cls.ratings.reduce((a, b) => a + b, 0) / cls.ratings.length,
          ratingCount: cls.ratings.length,
        }))
        .sort((a, b) => b.averageRating - a.averageRating)
        .slice(0, 5);

      this.topClasses = classes;
    },

    calculateDailyRatings() {
      const dailyRatings = {};

      // Group marks by date
      this.allMarks.forEach((mark) => {
        const scheduleItem = this.allSchedule.find((item) => item.id === mark.schedule_item_id);
        if (!scheduleItem) return;

        if (!dailyRatings[scheduleItem.date]) {
          dailyRatings[scheduleItem.date] = [];
        }
        dailyRatings[scheduleItem.date].push(mark.mark);
      });

      // Calculate daily averages
      const dailyAvg = Object.entries(dailyRatings)
        .map(([date, marks]) => ({
          date,
          averageRating: marks.reduce((a, b) => a + b, 0) / marks.length,
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      this.dailyRatings = dailyAvg;
    },

    calculateTopTeachers() {
      const teacherRatings = {};

      // Group marks by teacher
      this.allMarks.forEach((mark) => {
        const scheduleItem = this.allSchedule.find((item) => item.id === mark.schedule_item_id);
        if (!scheduleItem) return;

        if (!teacherRatings[scheduleItem.teacher]) {
          teacherRatings[scheduleItem.teacher] = {
            id: scheduleItem.teacher,
            name: scheduleItem.teacher,
            ratings: [],
          };
        }
        teacherRatings[scheduleItem.teacher].ratings.push(mark.mark);
      });

      // Calculate averages and sort
      const teachers = Object.values(teacherRatings)
        .map((teacher) => ({
          ...teacher,
          averageRating: teacher.ratings.reduce((a, b) => a + b, 0) / teacher.ratings.length,
          ratingCount: teacher.ratings.length,
        }))
        .sort((a, b) => b.averageRating - a.averageRating)
        .slice(0, 5);

      this.topTeachers = teachers;
    },

    formatChartDate(dateStr) {
      const date = new Date(dateStr);
      return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
    },
  },
};
</script>

<style scoped>
.rating-page {
  background: #f5f5f5;
  min-height: 100vh;
  padding: 2rem 0;
}

.rating-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.page-header {
  margin-bottom: 1.5rem;
}

.back-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  color: #007bff;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.back-button:hover {
  color: #0056b3;
  transform: translateX(-4px);
}

.page-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 2rem;
  color: #333;
}

.loading,
.error,
.no-data {
  text-align: center;
  padding: 2rem;
  font-size: 1.1rem;
}

.error {
  color: #dc3545;
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 8px;
}

.no-data {
  color: #666;
  background: white;
  border-radius: 8px;
  padding: 3rem;
}

.rating-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: #333;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.section-title svg {
  color: #ffc107;
}

/* Classes list */
.classes-list,
.teachers-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.class-card,
.teacher-card {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8f9fa 0%, #fff 100%);
  border-left: 4px solid #007bff;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.class-card:hover,
.teacher-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-left-color: #ffc107;
}

.rank-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  background: #007bff;
  color: white;
  border-radius: 50%;
  font-weight: 700;
  font-size: 1.2rem;
  margin-right: 1.5rem;
  flex-shrink: 0;
}

.class-info,
.teacher-info {
  flex: 1;
}

.class-name,
.teacher-name {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
  color: #333;
}

.class-count,
.teacher-count {
  font-size: 0.9rem;
  color: #666;
  margin: 0.25rem 0 0 0;
}

.rating-score {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.3rem;
  font-weight: 700;
  color: #ffc107;
  margin-left: 1.5rem;
  white-space: nowrap;
}

/* Chart */
.chart-container {
  background: #f9f9f9;
  padding: 2rem;
  border-radius: 6px;
  overflow: auto;
}

.chart {
  display: flex;
  gap: 2rem;
  align-items: flex-end;
  min-height: 300px;
}

.chart-y-axis {
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
  height: 100%;
  font-size: 0.9rem;
  color: #666;
  font-weight: 500;
  min-width: 40px;
  text-align: right;
  padding-right: 1rem;
  border-right: 2px solid #ddd;
}

.chart-bars {
  display: flex;
  gap: 1rem;
  align-items: flex-end;
  flex: 1;
  height: 100%;
}

.bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  min-width: 40px;
  gap: 0.5rem;
}

.bar {
  width: 100%;
  max-width: 60px;
  background: linear-gradient(180deg, #007bff 0%, #0056b3 100%);
  border-radius: 4px 4px 0 0;
  transition: all 0.3s ease;
  min-height: 10px;
  box-shadow: 0 2px 4px rgba(0, 123, 255, 0.2);
}

.bar:hover {
  background: linear-gradient(180deg, #0056b3 0%, #003d82 100%);
  box-shadow: 0 4px 8px rgba(0, 123, 255, 0.4);
}

.bar-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: #007bff;
  height: 20px;
  display: flex;
  align-items: center;
}

.bar-date {
  font-size: 0.8rem;
  color: #666;
  text-align: center;
  width: 100%;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.8rem;
  }

  .rating-section {
    padding: 1.5rem;
  }

  .section-title {
    font-size: 1.2rem;
  }

  .class-card,
  .teacher-card {
    flex-direction: column;
    text-align: center;
  }

  .class-info,
  .teacher-info {
    margin-top: 1rem;
  }

  .rating-score {
    margin-left: 0;
    margin-top: 1rem;
    justify-content: center;
  }

  .rank-badge {
    margin-right: 0;
    margin-bottom: 1rem;
  }

  .chart {
    gap: 1rem;
  }

  .chart-y-axis {
    font-size: 0.8rem;
  }

  .bar-wrapper {
    min-width: 30px;
  }

  .bar {
    max-width: 40px;
  }
}
</style>