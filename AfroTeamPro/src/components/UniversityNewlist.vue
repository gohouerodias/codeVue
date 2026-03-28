<template>
  <div
    v-for="item in NEWS"
    :key="item.id"
    class="col-lg-4 col-md-6 mb-4"
  >
    <router-link :to="`/news/${item.id}`" class="uni-card">

      <!-- Image + logo overlay -->
      <div class="uni-card__img-wrap">
        <SafeImage
          :src="item.thumbImage"
          :alt="item.title"
          class="uni-card__img"
          variant="photo"
        />
        <div class="uni-card__overlay"></div>

        <!-- Date badge -->
        <span class="uni-card__date">{{ item.date }}</span>

        <!-- University logo -->
        <div class="uni-card__logo-wrap">
          <SafeImage
            :src="item.logo"
            :alt="item.origin"
            class="uni-card__logo"
            variant="logo"
          />
        </div>
      </div>

      <div class="uni-card__body">
        <span class="uni-card__origin">{{ item.origin.toUpperCase() }}</span>
        <h3 class="uni-card__title">{{ item.title }}</h3>
        <span class="uni-card__readmore">
          Подробнее
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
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

// Static news data — one per university (Task 1.1)
const NEWS = [
  {
    id: 1,
    thumbImage: "/img/news/news1Bgsha.jpg",
    logo: "/img/logoUniv/BGSHA.webp",
    date: "25 марта 2026",
    origin: "bgsha",
    title: "В БГСХА прошла лекция о защите от IT-мошенничества",
  },
  {
    id: 2,
    thumbImage: "/img/news/new1Bsu.jpg",
    logo: "/img/logoUniv/bsu.png",
    date: "24 марта 2026",
    origin: "bsu",
    title: "2 место на XXXIV Республиканской студенческой олимпиаде по философии",
  },
  {
    id: 3,
    thumbImage: "/img/news/news1vsgyty.jpg",
    logo: "/img/logoUniv/VSGUTU.png",
    date: "13 марта 2026",
    origin: "vsgutu",
    title: "Во ВСГУТУ изучают английский язык с носителями",
  },
];

export default {
  name: "UniversityNewlist",
  components: { SafeImage },
  data: () => ({ NEWS }),
};
</script>

<style scoped>
/* ══════════════════════════════════════
   CARD
══════════════════════════════════════ */
.uni-card {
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

.uni-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(13, 46, 59, 0.15);
}

/* ── Image zone ── */
.uni-card__img-wrap {
  position: relative;
  height: 200px;
  overflow: hidden;
  flex-shrink: 0;
}

.uni-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}

.uni-card:hover .uni-card__img {
  transform: scale(1.05);
}

.uni-card__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 40%, rgba(10, 35, 50, 0.52) 100%);
  pointer-events: none;
}

/* Date badge */
.uni-card__date {
  position: absolute;
  top: 12px;
  left: 12px;
  background: #0d4f73;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 4px 10px;
  border-radius: 20px;
}

/* Logo */
.uni-card__logo-wrap {
  position: absolute;
  bottom: 12px;
  right: 12px;
  width: 48px;
  height: 48px;
  background: #fff;
  border-radius: 50%;
  padding: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.uni-card:hover .uni-card__logo-wrap {
  transform: scale(1.1);
}

.uni-card__logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* ── Text body ── */
.uni-card__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 20px 20px;
  flex: 1;
}

.uni-card__origin {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #0d4f73;
  background: rgba(13, 79, 115, 0.08);
  padding: 3px 9px;
  border-radius: 20px;
  align-self: flex-start;
}

.uni-card__title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1a2e3b;
  line-height: 1.45;
  margin: 0;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.2s ease;
}

.uni-card:hover .uni-card__title {
  color: #0d4f73;
}

.uni-card__readmore {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #0d4f73;
  margin-top: 4px;
  transition: gap 0.2s ease;
}

.uni-card:hover .uni-card__readmore {
  gap: 9px;
}
</style>
