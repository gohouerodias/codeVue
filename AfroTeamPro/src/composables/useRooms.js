import { ref } from "vue";
import { campusApi } from "@/services/api";
import { normalizeListPayload } from "@/utils/booking";

export function useRooms() {
  const rooms = ref([]);
  const loading = ref(false);
  const error = ref(null);

  const fetchRooms = async () => {
    try {
      loading.value = true;
      error.value = null;
      const { data } = await campusApi.getRooms();
      rooms.value = normalizeListPayload(data);
    } catch (e) {
      error.value = e.message || "Ошибка загрузки залов";
      rooms.value = [];
    } finally {
      loading.value = false;
    }
  };

  return { rooms, loading, error, fetchRooms };
}