<script setup>
import { reactive, watch, onMounted } from "vue";
import SafeImage from "@/components/SafeImage.vue";
import {
  authStore,
  campusApi,
  roomImageUrl,
} from "@/services/api";
import {
  formatReserveTimeForApi,
  hasConflictWithin30Min,
  normalizeListPayload,
} from "@/utils/booking";

const props = defineProps({
  rooms: {
    type: Array,
    default: () => [],
  },
});

/** Состояние формы бронирования по id зала */
const bookingById = reactive({});
const myReservations = reactive({ list: [] });

function ensureBookingState(roomId) {
  if (!bookingById[roomId]) {
    bookingById[roomId] = {
      dateTime: "",
      error: null,
      success: null,
      loading: false,
    };
  }
}

watch(
  () => props.rooms,
  (list) => {
    for (const r of list) {
      ensureBookingState(r.id);
    }
  },
  { immediate: true }
);

const loadMyReservations = async () => {
  if (!authStore.isLoggedIn) {
    myReservations.list = [];
    return;
  }
  try {
    const { data } = await campusApi.getReservations();
    myReservations.list = normalizeListPayload(data);
  } catch {
    myReservations.list = [];
  }
};

onMounted(loadMyReservations);

watch(
  () => authStore.token,
  () => {
    loadMyReservations();
    for (const id of Object.keys(bookingById)) {
      bookingById[id].error = null;
      bookingById[id].success = null;
    }
  }
);

function mapBookError(e) {
  const code = e.response?.status;
  if (code === 409) {
    return "Это время уже занято (или дубликат брони). Выберите другое.";
  }
  if (code === 422) return "Неверный формат даты или времени.";
  if (code === 404) return "Зал не найден.";
  if (code === 401) return "Сессия истекла. Войдите снова.";
  return (
    e.response?.data?.detail ||
    e.response?.data?.message ||
    "Ошибка бронирования."
  );
}

async function quickBook(room) {
  const id = room.id;
  ensureBookingState(id);
  const s = bookingById[id];
  s.error = null;
  s.success = null;

  if (!s.dateTime) {
    s.error = "Укажите дату и время.";
    return;
  }

  const selected = new Date(s.dateTime).getTime();
  if (Number.isNaN(selected)) {
    s.error = "Некорректная дата.";
    return;
  }

  if (hasConflictWithin30Min(selected, myReservations.list, id)) {
    s.error =
      "У вас уже есть бронь этого зала в интервале ±30 минут от выбранного времени.";
    return;
  }

  const reserve_time = formatReserveTimeForApi(s.dateTime);
  if (!reserve_time) {
    s.error = "Некорректная дата.";
    return;
  }

  try {
    s.loading = true;
    await campusApi.bookRoom({
      room_id: Number(id),
      reserve_time,
    });
    s.success = "Забронировано.";
    s.dateTime = "";
    await loadMyReservations();
  } catch (e) {
    s.error = mapBookError(e);
  } finally {
    s.loading = false;
  }
}
</script>

<template>
  <div class="halls-grid" role="list">
    <article
      v-for="room in rooms"
      :key="room.id"
      class="hall-card"
      role="listitem"
    >
      <router-link
        class="hall-card__link"
        :to="{ name: 'HallDetail', params: { id: String(room.id) } }"
      >
        <div class="hall-card__media">
          <SafeImage
            :src="roomImageUrl(room.img)"
            :alt="room.title || 'Campus hall'"
            class="hall-card__img"
            variant="photo"
          />
        </div>
        <h3 class="hall-card__title">{{ room.title }}</h3>
      </router-link>

      <div
        v-if="authStore.isLoggedIn"
        class="hall-card__book"
        @click.stop
      >
        <span class="hall-card__book-label">Быстрое бронирование</span>
        <input
          v-model="bookingById[room.id].dateTime"
          type="datetime-local"
          class="hall-card__input"
        />
        <button
          type="button"
          class="hall-card__btn"
          :disabled="bookingById[room.id]?.loading"
          @click.stop="quickBook(room)"
        >
          {{
            bookingById[room.id]?.loading ? "…" : "Забронировать"
          }}
        </button>
        <p v-if="bookingById[room.id]?.error" class="hall-card__msg hall-card__msg--error">
          {{ bookingById[room.id].error }}
        </p>
        <p v-if="bookingById[room.id]?.success" class="hall-card__msg hall-card__msg--ok">
          {{ bookingById[room.id].success }}
        </p>
      </div>
    </article>
  </div>
</template>

<style scoped>
.halls-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.35rem;
}

.hall-card {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
  background: #fff;
  box-shadow: 0 2px 12px rgba(13, 46, 59, 0.06);
  transition: box-shadow 0.22s ease, transform 0.18s ease,
    border-color 0.2s ease;
}

.hall-card:hover {
  box-shadow: 0 10px 28px rgba(13, 46, 59, 0.12);
  transform: translateY(-3px);
  border-color: #d4dfe6;
}

.hall-card__link {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  color: inherit;
  flex: 1;
  min-height: 0;
}

.hall-card__link:focus-visible {
  outline: 3px solid rgba(240, 192, 64, 0.65);
  outline-offset: 2px;
}

.hall-card__media {
  display: block;
  overflow: hidden;
  flex-shrink: 0;
}

.hall-card__img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;
}

.hall-card:hover .hall-card__img {
  transform: scale(1.04);
}

.hall-card__title {
  margin: 0;
  padding: 1rem 1.1rem 0.85rem;
  font-size: 1.06rem;
  font-weight: 600;
  line-height: 1.35;
  color: #1a2e3b;
}

.hall-card__book {
  padding: 0 1rem 1rem;
  border-top: 1px solid #f0f0f0;
  margin-top: auto;
  background: #fafbfc;
}

.hall-card__book-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #6b8394;
  margin-bottom: 0.4rem;
  padding-top: 0.75rem;
}

.hall-card__input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.45rem 0.5rem;
  margin-bottom: 0.5rem;
  border: 1px solid #cfd8dc;
  border-radius: 6px;
  font-size: 0.88rem;
}

.hall-card__btn {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 6px;
  background: #f0c040;
  color: #1a2e3b;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.hall-card__btn:hover:not(:disabled) {
  opacity: 0.92;
}

.hall-card__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hall-card__msg {
  margin: 0.45rem 0 0;
  font-size: 0.8rem;
  line-height: 1.35;
}

.hall-card__msg--error {
  color: #c0392b;
}

.hall-card__msg--ok {
  color: #27ae60;
}
</style>
