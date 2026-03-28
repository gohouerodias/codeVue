<script setup>
import { ref, onMounted } from "vue";
import { campusApi } from "@/services/api";
import { normalizeListPayload } from "@/utils/booking";

const reservations = ref([]);
const loading = ref(false);
const error = ref(null);
const actionError = ref(null);

const fetchReservations = async () => {
  error.value = null;
  loading.value = true;
  try {
    const { data } = await campusApi.getReservations();
    reservations.value = normalizeListPayload(data);
  } catch (e) {
    const code = e.response?.status;
    if (code === 401) {
      error.value = "Требуется вход (токен).";
    } else {
      error.value = "Не удалось загрузить бронирования.";
    }
    reservations.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(fetchReservations);

const remove = async (id) => {
  actionError.value = null;
  if (!confirm("Снять бронь?")) return;
  try {
    await campusApi.cancelReservation(id);
    await fetchReservations();
  } catch (e) {
    const code = e.response?.status;
    if (code === 404) {
      actionError.value = "Бронь не найдена.";
    } else if (code === 403) {
      actionError.value = "Нельзя снять чужую бронь.";
    } else {
      actionError.value = "Ошибка при отмене.";
    }
  }
};
</script>

<template>
  <div class="reservations">
    <h2 class="visually-hidden">Мои бронирования</h2>
    <p v-if="loading">Загрузка…</p>
    <p v-else-if="error" class="msg msg--error">{{ error }}</p>

    <template v-else>
      <p v-if="actionError" class="msg msg--error">{{ actionError }}</p>

      <div v-if="!reservations.length" class="empty">У вас пока нет броней.</div>

      <div v-else class="table-wrap">
        <table class="table table-bordered table-striped">
          <thead>
            <tr>
              <th>ID брони</th>
              <th>Зал</th>
              <th>Дата и время</th>
              <th>Создано</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in reservations" :key="r.id">
              <td>{{ r.id }}</td>
              <td>{{ r.room_title }}</td>
              <td>{{ r.reservation_date }}</td>
              <td>{{ r.created_at || "—" }}</td>
              <td>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  @click="remove(r.id)"
                >
                  Снять бронь
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
}
.msg {
  margin-bottom: 1rem;
}
.msg--error {
  color: #c0392b;
}
.empty {
  padding: 1rem;
  color: #666;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
</style>
