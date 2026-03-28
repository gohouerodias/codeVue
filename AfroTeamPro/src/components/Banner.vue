<template>
  <!-- Hero / Intro section -->

<section class="hero-section">
  <div
    class="project-banner"
    :style="{ backgroundImage: 'url(' + bannerImg + ')' }"
  >
    <!-- Overlay -->
    <div class="banner-overlay"></div>
    
    <!-- Content -->
    <div class="project-banner-content">
      <div class="badge bg-warning text-dark mb-3 fw-bold rounded-pill">
        {{ bannerContent.badge }}
      </div>
      <h2 class="display-6 fw-bold mb-3 text-white">{{ bannerContent.title }}</h2>
      <p class="lead text-white-50 mb-0 banner-description">
        {{ bannerContent.description }}
      </p>
    </div>
  </div>
</section>
</template>

<script>
export default {
  name: "Banner",
  data() {
    return {
      bannerImg: "/img/bannerImg.png",
      bannerContent: {
        badge: "Welcome to AfroTeamPro",
        title: "Межвузовский кампус мирового уровня «Байкал»",
        description: "Прогрессивная современная площадка, объединяющая научные",
      },
    };
  },
};
</script>

<style scoped>
.project-banner {
  position: relative;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  border-radius: 0.375rem;
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  min-height: 400px;
}

.banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 0.375rem;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.6) 100%);
}

.project-banner-content {
  position: relative;
  z-index: 1;
  padding: 3rem;
  width: 100%;
}

.banner-description {
  max-width: 600px;
}
</style>
