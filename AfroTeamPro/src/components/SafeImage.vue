<script setup>
import { ref, watch, computed } from "vue";
import { PLACEHOLDER_IMAGE } from "@/utils/imagePlaceholder";

defineOptions({ inheritAttrs: false });

/** Если сам placeholder.gif недоступен — безопасная заглушка без второго запроса */
const BROKEN_INLINE =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const props = defineProps({
  src: { type: String, default: "" },
  alt: { type: String, default: "" },
  /** сохраняем prop для совместимости; и photo, и logo используют тот же placeholder.gif */
  variant: {
    type: String,
    default: "photo",
    validator: (v) => ["photo", "logo"].includes(v),
  },
});

const errored = ref(false);
const placeholderFailed = ref(false);

const displaySrc = computed(() => {
  if (placeholderFailed.value) return BROKEN_INLINE;
  const s =
    props.src == null || props.src === "" ? "" : String(props.src).trim();
  if (!s || errored.value) return PLACEHOLDER_IMAGE;
  return s;
});

watch(
  () => props.src,
  () => {
    errored.value = false;
    placeholderFailed.value = false;
  }
);

function onError() {
  if (errored.value) {
    placeholderFailed.value = true;
    return;
  }
  errored.value = true;
}
</script>

<template>
  <img v-bind="$attrs" :src="displaySrc" :alt="alt" loading="lazy" @error="onError" />
</template>
