<script setup>
import { ref, onMounted, watch, computed } from "vue";
import { useRoute } from "vue-router";
import SafeImage from "@/components/SafeImage.vue";
import HallReservationsList from "@/components/HallReservationsList.vue";
import { authStore, campusApi, roomImageUrl } from "@/services/api";
import {
  formatReserveTimeForApi,
  hasConflictWithin30Min,
  normalizeListPayload,
  unwrapApiRecord,
} from "@/utils/booking";

const route = useRoute();

const room = ref(null);
const loadError = ref(null);
const dateTime = ref("");
const formError = ref(null);
const success = ref(null);
const loadingRoom = ref(false);
const loadingBook = ref(false);
const myReservations = ref([]);

const loadMyReservations = async () => {
  if (!authStore.isLoggedIn) {
    myReservations.value = [];
    return;
  }
  try {
    const { data } = await campusApi.getReservations();
    myReservations.value = normalizeListPayload(data);
  } catch (err) {
    console.error("Failed to load user reservations:", err);
    myReservations.value = [];
  }
};

const fetchRoom = async () => {
  loadError.value = null;
  room.value = null;
  try {
    loadingRoom.value = true;
    const { data } = await campusApi.getRoom(route.params.id);
    room.value = unwrapApiRecord(data);
  } catch (e) {
    const code = e.response?.status;
    if (code === 404) {
      loadError.value = "Зал не найден (неверный ID).";
    } else {
      loadError.value = "Не удалось загрузить зал.";
    }
  } finally {
    loadingRoom.value = false;
  }
};

onMounted(async () => {
  await fetchRoom();
  await loadMyReservations();
});

watch(
  () => route.params.id,
  async () => {
    await fetchRoom();
    formError.value = null;
    success.value = null;
    dateTime.value = "";
  }
);

watch(
  () => authStore.token,
  () => {
    loadMyReservations();
    formError.value = null;
    success.value = null;
  }
);

/** Доп. 2.2.1: только брони текущего пользователя по этому залу */
const isBlockedByMySchedule = computed(() => {
  if (!dateTime.value || !room.value?.id || !authStore.isLoggedIn) return false;
  const selected = new Date(dateTime.value).getTime();
  if (Number.isNaN(selected)) return false;
  return hasConflictWithin30Min(selected, myReservations.value, room.value.id);
});

const mapBookError = (e) => {
  const code = e.response?.status;
  if (code === 409) {
    return "Бронь на это время уже есть или конфликт на сервере.";
  }
  if (code === 422) {
    return "Неверный формат даты/времени (нужно: YYYY-MM-DD hh:mm:ss на сервере).";
  }
  if (code === 404) {
    return "Зал не найден.";
  }
  if (code === 401) {
    return "Нужна авторизация. Войдите и вставьте токен.";
  }
  return (
    e.response?.data?.detail ||
    e.response?.data?.message ||
    "Ошибка сервера при бронировании."
  );
};

const bookRoom = async () => {
  formError.value = null;
  success.value = null;

  if (!dateTime.value) {
    formError.value = "Укажите дату и время.";
    return;
  }

  if (isBlockedByMySchedule.value) {
    formError.value =
      "У вас уже есть бронь этого зала в интервале ±30 минут от выбранного времени.";
    return;
  }

  const reserve_time = formatReserveTimeForApi(dateTime.value);
  if (!reserve_time) {
    formError.value = "Некорректная дата.";
    return;
  }

  try {
    loadingBook.value = true;
    await campusApi.bookRoom({
      room_id: room.value.id,
      reserve_time,
    });
    success.value = "Бронирование создано.";
    dateTime.value = "";
    await Promise.all([fetchRoom(), loadMyReservations()]);
  } catch (e) {
    formError.value = mapBookError(e);
  } finally {
    loadingBook.value = false;
  }
};
</script>

<template>
  <div class="hall-detail">
    <p v-if="loadingRoom">Загрузка…</p>
    <p v-else-if="loadError" class="msg msg--error">{{ loadError }}</p>

    <template v-else-if="room">
      <h1>{{ room.title }}</h1>
      <div class="purpose" v-if="room.purpose">
        <strong>Назначение:</strong> {{ room.purpose }}
      </div>

      <SafeImage
        class="hall-img"
        :src="roomImageUrl(room.img)"
        :alt="room.title || 'Зал'"
        variant="photo"
      />

      <section class="description">
        <h2>Описание</h2>
        <p>{{ room.description }}</p>
      </section>

      <HallReservationsList :reservations="room.reservations || []" />

      <section class="booking card-section">
        <h2>Бронирование</h2>
        <p class="hint">
          Выберите дату и время. Формат на сервере:
          <code>YYYY-MM-DD hh:mm:ss</code>.
        </p>
        <div class="booking__row">
          <input
            v-model="dateTime"
            type="datetime-local"
            class="form-control"
          />
          <button
            type="button"
            class="btn btn-warning"
            :disabled="loadingBook || isBlockedByMySchedule"
            @click="bookRoom"
          >
            {{ loadingBook ? "Отправка…" : "Забронировать" }}
          </button>
        </div>
        <p v-if="isBlockedByMySchedule" class="msg msg--warn">
          Нельзя забронировать: у вас уже есть бронь этого зала в пределах ±30
          минут от этого времени.
        </p>
        <p v-if="formError" class="msg msg--error">{{ formError }}</p>
        <p v-if="success" class="msg msg--ok">{{ success }}</p>
      </section>
    </template>
  </div>
</template>

<style scoped>
.hall-detail {
  max-width: 900px;
}
.purpose {
  margin: 0.5rem 0 1rem;
  color: #444;
}
.hall-img {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}
.description h2 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}
.card-section {
  margin-top: 1.5rem;
  padding: 1.25rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
}
.booking__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}
.booking__row .form-control {
  min-width: 220px;
  flex: 1;
}
.hint {
  font-size: 0.9rem;
  color: #555;
  margin-bottom: 0.75rem;
}
.msg {
  margin: 0.75rem 0 0;
}
.msg--error {
  color: #c0392b;
}
.msg--warn {
  color: #d35400;
}
.msg--ok {
  color: #27ae60;
}
</style>
