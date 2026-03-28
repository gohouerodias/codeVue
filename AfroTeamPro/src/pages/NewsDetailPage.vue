<template>
  <section class="news-detail">

    <!-- ── Loading state ── -->
    <div v-if="loading" class="news-detail__loading">
      <div class="spinner"></div>
    </div>

    <!-- ── News found ── -->
    <article v-else-if="news" class="news-detail__article" :class="'news-detail__article--' + news.origin">

      <!-- Hero image -->
      <div class="news-detail__hero">
        <SafeImage
          :src="news.image"
          :alt="news.title"
          class="news-detail__hero-img"
          variant="photo"
        />
        <div class="news-detail__hero-overlay"></div>

        <!-- University badge over the image -->
        <div class="news-detail__badge">
          <SafeImage
            :src="originLogo"
            :alt="news.origin"
            class="news-detail__badge-logo"
            variant="logo"
          />
        </div>
      </div>

      <!-- Content -->
      <div class="container">
        <div class="news-detail__body">

          <!-- Meta row -->
          <div class="news-detail__meta">
            <span class="news-detail__date">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ news.date }}
            </span>
            <span class="news-detail__origin-tag">{{ news.origin?.toUpperCase() }}</span>
          </div>

          <!-- Title -->
          <h1 class="news-detail__title">{{ news.title }}</h1>

          <!-- Divider -->
          <div class="news-detail__divider"></div>

          <!-- Full text -->
          <div class="news-detail__content">
            <p>{{ news.content }}</p>
          </div>

          <!-- Back button -->
          <router-link to="/newsFeed" class="news-detail__back">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
            Вернуться к новостям
          </router-link>

        </div>
      </div>
    </article>

    <!-- ── Not found ── -->
    <div v-else class="news-detail__notfound">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0d4f73" stroke-width="1.5">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <h3>Новость не найдена</h3>
      <router-link to="/newsFeed" class="news-detail__back">← Вернуться к новостям</router-link>
    </div>

  </section>
</template>

<script>
import SafeImage from "@/components/SafeImage.vue";
import vsgutu from "/img/logoUniv/VSGUTU.png";
import bgsha  from "/img/logoUniv/BGSHA.webp";
import bsu    from "/img/logoUniv/bsu.png";

const LOGOS = { vsgutu, bgsha, bsu };

export default {
  name: "NewsDetailPage",
  components: { SafeImage },

  data() {
    return {
      news: null,
      loading: true,
      error: null,
    };
  },

  computed: {
    originLogo() {
      return LOGOS[this.news?.origin] || bsu;
    },
  },
  watch: {
    '$route.params.id'(newId) {
      this.fetchNews(parseInt(newId));
    },
  },

  methods: {
    async fetchNews(id) {
      this.news = null;
      this.loading = true;
      this.error = null;

      if (!Number.isFinite(id) || id <= 0) {
        this.error = "Invalid news ID";
        this.loading = false;
        document.title = "Новость не найдена — Байкал Кампус";
        return;
      }

      try {
        const { default: allNews } = await import("@/store/newsFeed.json");
        this.news = allNews.find((item) => item.id === id) ?? null;
        document.title = this.news
          ? `${this.news.title} — Байкал Кампус`
          : "Новость не найдена — Байкал Кампус";
      } catch (e) {
        this.error = "Не удалось загрузить новость.";
        console.error("Error loading news:", e);
      } finally {
        this.loading = false;
      }
    },
  },

  mounted() {
    const id = parseInt(this.$route.params.id);
    this.fetchNews(id);
  },
};
</script>

<style scoped>
/* ══════════════════════════════════════
   VARIABLES
══════════════════════════════════════ */
.news-detail {
  --c-primary:  #0d4f73;
  --c-accent:   #f0c040;
  --c-text:     #1a2e3b;
  --c-muted:    #6b8394;
  --c-bg:       #f4f8fb;
  --c-white:    #ffffff;
  --radius:     12px;
  min-height: 60vh;
  background: var(--c-bg);
  padding-bottom: 60px;
}

/* ══════════════════════════════════════
   LOADING SPINNER
══════════════════════════════════════ */
.news-detail__loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 40vh;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(13, 79, 115, 0.15);
  border-top-color: var(--c-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ══════════════════════════════════════
   HERO
══════════════════════════════════════ */
.news-detail__hero {
  position: relative;
  height: 420px;
  overflow: hidden;
}

.news-detail__hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  animation: heroReveal 0.7s ease forwards;
}

@keyframes heroReveal {
  from { transform: scale(1.04); opacity: 0; }
  to   { transform: scale(1);    opacity: 1; }
}

.news-detail__hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 40%, rgba(13, 46, 59, 0.65) 100%);
}

/* University badge */
.news-detail__badge {
  position: absolute;
  bottom: 20px;
  right: 24px;
  background: var(--c-white);
  border-radius: var(--radius);
  padding: 8px 14px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.18);
  animation: fadeUp 0.5s 0.3s ease both;
}

.news-detail__badge-logo {
  height: 32px;
  width: auto;
  display: block;
}

/* ══════════════════════════════════════
   BODY
══════════════════════════════════════ */
.news-detail__body {
  max-width: 780px;
  margin: 0 auto;
  background: var(--c-white);
  border-radius: var(--radius);
  padding: 40px 48px 48px;
  margin-top: -48px;       /* overlaps the hero slightly */
  position: relative;
  box-shadow: 0 8px 40px rgba(13, 46, 59, 0.1);
  animation: fadeUp 0.5s 0.15s ease both;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Meta row */
.news-detail__meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.news-detail__date {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: var(--c-muted);
}

.news-detail__origin-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--c-primary);
  background: rgba(13, 79, 115, 0.08);
  padding: 3px 10px;
  border-radius: 20px;
}

/* Title */
.news-detail__title {
  font-size: 1.9rem;
  font-weight: 700;
  color: var(--c-text);
  line-height: 1.25;
  margin: 0 0 20px;
  letter-spacing: -0.02em;
}

/* Accent divider */
.news-detail__divider {
  height: 3px;
  width: 56px;
  background: linear-gradient(90deg, var(--c-accent), var(--c-primary));
  border-radius: 3px;
  margin-bottom: 24px;
}

/* Content */
.news-detail__content p {
  font-size: 1rem;
  line-height: 1.8;
  color: #3a4e5c;
  margin: 0;
}

/* Back button */
.news-detail__back {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 36px;
  color: var(--c-primary);
  font-weight: 600;
  font-size: 14px;
  text-decoration: none;
  padding: 10px 20px;
  border: 2px solid var(--c-primary);
  border-radius: 8px;
  transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.news-detail__back:hover {
  background: var(--c-primary);
  color: var(--c-white);
  transform: translateX(-3px);
}

/* ══════════════════════════════════════
   NOT FOUND
══════════════════════════════════════ */
.news-detail__notfound {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 80px 24px;
  color: var(--c-text);
}

.news-detail__notfound h3 {
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0;
}

/* ══════════════════════════════════════
   RESPONSIVE
══════════════════════════════════════ */
@media (max-width: 768px) {
  .news-detail__hero   { height: 260px; }
  .news-detail__body   { padding: 28px 24px 36px; margin-top: -32px; }
  .news-detail__title  { font-size: 1.4rem; }
}

@media (max-width: 480px) {
  .news-detail__hero  { height: 200px; }
  .news-detail__body  { padding: 20px 16px 28px; }
}
</style>
