<template>
  <section class="news-list">
    <div class="container">

      <!-- ── Loading ── -->
      <div v-if="loading" class="news-list__loading">
        <div class="spinner"></div>
      </div>

      <!-- ── Grid ── -->
      <template v-else>
        <div class="row g-4">
          <NewsCard
            v-for="item in paginatedNews"
            :key="item.id"
            :news="item"
          />
        </div>

        <!-- ── Empty state ── -->
        <div v-if="!newsList.length" class="news-list__empty">
          <p>Нет новостей для отображения.</p>
        </div>

        <!-- ── Pagination ── -->
        <nav v-if="totalPages > 1" class="news-list__pagination" aria-label="Pagination">

          <!-- Previous -->
          <button
            class="page-btn page-btn--arrow"
            :disabled="currentPage === 1"
            @click="goToPage(currentPage - 1)"
            aria-label="Previous page"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>

          <!-- Page numbers (with ellipsis for large sets) -->
          <template v-for="p in visiblePages" :key="p">
            <span v-if="p === '...'" class="page-ellipsis">…</span>
            <button
              v-else
              class="page-btn"
              :class="{ 'page-btn--active': currentPage === p }"
              @click="goToPage(p)"
              :aria-current="currentPage === p ? 'page' : undefined"
            >
              {{ p }}
            </button>
          </template>

          <!-- Next -->
          <button
            class="page-btn page-btn--arrow"
            :disabled="currentPage === totalPages"
            @click="goToPage(currentPage + 1)"
            aria-label="Next page"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>

        </nav>

        <!-- Page indicator -->
        <p v-if="totalPages > 1" class="news-list__page-info">
          Страница {{ currentPage }} из {{ totalPages }} — {{ newsList.length }} новостей
        </p>

      </template>
    </div>
  </section>
</template>

<script>
import NewsCard from "@/components/NewCardItem.vue";

const ITEMS_PER_PAGE = 5;

export default {
  name: "NewsListPages",
  components: { NewsCard },

  data() {
    return {
      newsList: [],
      currentPage: 1,
      loading: true,
    };
  },

  computed: {
    totalPages() {
      return Math.ceil(this.newsList.length / ITEMS_PER_PAGE);
    },

    paginatedNews() {
      const start = (this.currentPage - 1) * ITEMS_PER_PAGE;
      return this.newsList.slice(start, start + ITEMS_PER_PAGE);
    },

    // Show at most 7 page buttons with ellipsis for large sets
    // e.g.: 1 2 3 ... 8 9 10  or  1 ... 4 5 6 ... 10
    visiblePages() {
      const total = this.totalPages;
      const cur   = this.currentPage;

      if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
      }

      const pages = [];

      if (cur <= 4) {
        pages.push(1, 2, 3, 4, 5, "...", total);
      } else if (cur >= total - 3) {
        pages.push(1, "...", total - 4, total - 3, total - 2, total - 1, total);
      } else {
        pages.push(1, "...", cur - 1, cur, cur + 1, "...", total);
      }

      return pages;
    },
  },

  async mounted() {
    try {
      const { default: data } = await import("@/store/newsFeed.json");
      this.newsList = data;
    } catch (e) {
      console.error("Error loading news feed:", e);
    } finally {
      this.loading = false;
    }
  },

  methods: {
    goToPage(page) {
      if (page < 1 || page > this.totalPages || page === this.currentPage) return;
      this.currentPage = page;
      // Scroll back to top of section smoothly
      this.$el.scrollIntoView({ behavior: "smooth", block: "start" });
    },
  },
};
</script>

<style scoped>
.news-list {
  padding: 48px 0 64px;
  min-height: 60vh;
}

/* ── Loading ── */
.news-list__loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 40vh;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(13, 79, 115, 0.15);
  border-top-color: #0d4f73;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ── Empty ── */
.news-list__empty {
  text-align: center;
  padding: 60px 0;
  color: #6b8394;
  font-size: 1rem;
}

/* ══════════════════════════════════════
   PAGINATION
══════════════════════════════════════ */
.news-list__pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 48px;
  flex-wrap: wrap;
}

.page-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 40px;
  padding: 0 6px;
  border: 2px solid #dde8f0;
  border-radius: 8px;
  background: #fff;
  color: #1a2e3b;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease,
              color 0.2s ease, transform 0.2s ease;
}

.page-btn:hover:not(:disabled):not(.page-btn--active) {
  background: #eef4f9;
  border-color: #0d4f73;
  color: #0d4f73;
  transform: translateY(-2px);
}

.page-btn--active {
  background: #0d4f73;
  border-color: #0d4f73;
  color: #fff;
  box-shadow: 0 4px 12px rgba(13, 79, 115, 0.3);
  transform: translateY(-2px);
  cursor: default;
}

.page-btn--arrow {
  color: #0d4f73;
}

.page-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  transform: none;
}

.page-ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 40px;
  color: #6b8394;
  font-size: 15px;
  user-select: none;
}

/* ── Page info text ── */
.news-list__page-info {
  text-align: center;
  margin-top: 14px;
  font-size: 13px;
  color: #6b8394;
}

/* ── Responsive ── */
@media (max-width: 576px) {
  .page-btn { min-width: 36px; height: 36px; font-size: 13px; }
}
</style>
