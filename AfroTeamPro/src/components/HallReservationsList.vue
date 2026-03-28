<script setup>
import { computed } from "vue";

const props = defineProps({
  /** Массив из API: room.reservations */
  reservations: {
    type: Array,
    default: () => [],
  },
});

const list = computed(() => {
  const raw = props.reservations || [];
  return [...raw].sort((a, b) => {
    const ta = new Date(a.reservation_date).getTime();
    const tb = new Date(b.reservation_date).getTime();
    if (Number.isNaN(ta) && Number.isNaN(tb)) return 0;
    if (Number.isNaN(ta)) return 1;
    if (Number.isNaN(tb)) return -1;
    return ta - tb;
  });
});

function formatCreated(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
</script>

<template>
  <section class="hall-reservations">
    <h2 class="hall-reservations__title">Бронирования зала</h2>
    <p class="hall-reservations__hint">
      Записи, переданные в ответе API для этого зала (дата и время посещения,
      пользователь).
    </p>

    <div v-if="!list.length" class="hall-reservations__empty">
      На этот зал пока нет бронирований в данных.
    </div>

    <div v-else class="hall-reservations__table-wrap">
      <table class="hall-reservations__table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Дата и время</th>
            <th>Пользователь</th>
            <th>ID пользователя</th>
            <th>Создано</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in list" :key="r.id">
            <td>{{ r.id }}</td>
            <td>{{ r.reservation_date }}</td>
            <td>{{ r.user_info || "—" }}</td>
            <td>{{ r.user_id }}</td>
            <td>{{ formatCreated(r.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.hall-reservations {
  margin-top: 1.75rem;
  padding: 1.25rem 0;
  border-top: 1px solid #e8edf0;
}

.hall-reservations__title {
  margin: 0 0 0.35rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: #0d4f73;
}

.hall-reservations__hint {
  margin: 0 0 1rem;
  font-size: 0.88rem;
  color: #6b8394;
  line-height: 1.45;
}

.hall-reservations__empty {
  padding: 1rem;
  background: #f4f8fb;
  border-radius: 8px;
  color: #5a6d7a;
  font-size: 0.95rem;
}

.hall-reservations__table-wrap {
  overflow-x: auto;
  border: 1px solid #e0e8ed;
  border-radius: 8px;
  background: #fff;
}

.hall-reservations__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.hall-reservations__table th,
.hall-reservations__table td {
  padding: 0.65rem 0.85rem;
  text-align: left;
  border-bottom: 1px solid #eef2f5;
}

.hall-reservations__table th {
  background: #f4f8fb;
  font-weight: 600;
  color: #1a2e3b;
  white-space: nowrap;
}

.hall-reservations__table tbody tr:hover {
  background: #fafcfd;
}

.hall-reservations__table tbody tr:last-child td {
  border-bottom: none;
}
</style>
