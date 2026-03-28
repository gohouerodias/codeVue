<script setup>
import { onMounted } from "vue";
import { useRooms } from "@/composables/useRooms";
import HallCardItems from "@/components/HallCardItems.vue";

const { rooms, loading, error, fetchRooms } = useRooms();

onMounted(fetchRooms);
</script>

<template>
  <div class="halls-page">
    <header class="halls-page__intro">
      <h2 class="halls-page__heading">Campus Halls</h2>
      <p class="halls-page__sub">
        Все залы межвузовского кампуса «Байкал». Нажмите на изображение или
        название, чтобы открыть страницу зала (назначение, описание). Если вы
        вошли в систему, на каждой карточке доступно быстрое бронирование.
      </p>
    </header>

    <p v-if="loading" class="halls-page__status">Загрузка…</p>
    <p v-else-if="error" class="text-danger">{{ error }}</p>

    <template v-else>
      <HallCardItems v-if="rooms.length" :rooms="rooms" />
      <p v-else class="halls-page__empty">Список залов пуст.</p>
    </template>
  </div>
</template>

<style scoped>
.halls-page {
  max-width: 1200px;
  margin: 0 auto;
}
.halls-page__intro {
  margin-bottom: 1.5rem;
}
.halls-page__heading {
  margin: 0 0 0.35rem;
  font-size: 1.75rem;
  font-weight: 700;
  color: #0d4f73;
}
.halls-page__sub {
  margin: 0;
  font-size: 0.98rem;
  color: #555;
  line-height: 1.5;
  max-width: 720px;
}
.halls-page__status,
.halls-page__empty {
  color: #666;
}
.text-danger {
  color: #c0392b;
}
</style>
