<template>
  <div class="col-lg-4 col-md-6 mb-4">
    <router-link :to="`/news/${news.id}`" class="news-card">

      <!-- Image + overlays -->
      <div class="news-card__img-wrap">
        <SafeImage
          :src="news.image"
          :alt="news.title"
          class="news-card__img"
          variant="photo"
        />

        <!-- Gradient overlay -->
        <div class="news-card__overlay"></div>

        <!-- Date badge -->
        <div class="news-card__date">
          <span class="news-card__date-day">{{ formatDay }}</span>
          <span class="news-card__date-month">{{ formatMonth }}</span>
        </div>

        <!-- University logo -->
        <div class="news-card__logo-wrap">
          <SafeImage
            :src="originLogo"
            :alt="news.origin"
            class="news-card__logo"
            variant="logo"
          />
        </div>

        <!-- Origin tag -->
        <span class="news-card__origin-tag">{{ news.origin?.toUpperCase() }}</span>
      </div>

      <!-- Text body -->
      <div class="news-card__body">
        <h2 class="news-card__title">{{ news.title }}</h2>
        <p class="news-card__summary">{{ shortContent }}</p>
        <span class="news-card__readmore">
          Читать далее
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </span>
      </div>

    </router-link>
  </div>
</template>

<script>
import SafeImage from "@/components/SafeImage.vue";
import vsgutu from "/img/logoUniv/VSGUTU.png";
import bgsha  from "/img/logoUniv/BGSHA.webp";
import bsu    from "/img/logoUniv/bsu.png";

const LOGOS = { vsgutu, bgsha, bsu };
const FALLBACK = bsu;

export default {
  name: "NewCardItem",
  components: { SafeImage },

  props: {
    news: {
      type: Object,
      required: true,
    },
  },

  computed: {
    // Parse once, use in both formatDay & formatMonth
    parsedDate() {
      return new Date(this.news.date);
    },
    formatDay() {
      return this.parsedDate.getDate();
    },
    formatMonth() {
      return this.parsedDate.toLocaleString("ru-RU", { month: "short" });
    },
    originLogo() {
      return LOGOS[this.news.origin] ?? FALLBACK;
    },
    shortContent() {
      const text = this.news.content ?? "";
      return text.length > 90 ? text.slice(0, 90).trimEnd() + "…" : text;
    },
  },
};
</script>

<style scoped>
/* ══════════════════════════════════════
   CARD WRAPPER
══════════════════════════════════════ */
.news-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 16px rgba(13, 46, 59, 0.08);
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1),
              box-shadow 0.28s ease;
}

.news-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 36px rgba(13, 46, 59, 0.16);
}

/* ══════════════════════════════════════
   IMAGE ZONE
══════════════════════════════════════ */
.news-card__img-wrap {
  position: relative;
  height: 220px;
  overflow: hidden;
  flex-shrink: 0;
}

.news-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}

.news-card:hover .news-card__img {
  transform: scale(1.05);
}

/* Gradient scrim at bottom of image */
.news-card__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 45%, rgba(10, 35, 50, 0.55) 100%);
  pointer-events: none;
}

/* ── Date badge ── */
.news-card__date {
  position: absolute;
  top: 14px;
  left: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #0d4f73;
  color: #fff;
  border-radius: 8px;
  padding: 6px 10px;
  line-height: 1;
  min-width: 42px;
}

.news-card__date-day {
  font-size: 1.25rem;
  font-weight: 700;
}

.news-card__date-month {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  opacity: 0.85;
  margin-top: 2px;
}

/* ── University logo ── */
.news-card__logo-wrap {
  position: absolute;
  bottom: 12px;
  right: 12px;
  width: 52px;
  height: 52px;
  background: #fff;
  border-radius: 50%;
  padding: 5px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.news-card:hover .news-card__logo-wrap {
  transform: scale(1.1);
}

.news-card__logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

/* ── Origin tag ── */
.news-card__origin-tag {
  position: absolute;
  top: 14px;
  right: 14px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #0d4f73;
  background: rgba(255,255,255,0.92);
  padding: 3px 8px;
  border-radius: 20px;
}

/* ══════════════════════════════════════
   TEXT BODY
══════════════════════════════════════ */
.news-card__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 20px 22px 22px;
  gap: 8px;
}

.news-card__title {
  font-size: 1rem;
  font-weight: 700;
  color: #1a2e3b;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.2s ease;
}

.news-card:hover .news-card__title {
  color: #0d4f73;
}

.news-card__summary {
  font-size: 0.875rem;
  color: #6b8394;
  line-height: 1.6;
  margin: 0;
  flex: 1;
}

/* Read more link */
.news-card__readmore {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #0d4f73;
  letter-spacing: 0.02em;
  margin-top: 4px;
  transition: gap 0.2s ease;
}

.news-card:hover .news-card__readmore {
  gap: 9px;
}
</style>
