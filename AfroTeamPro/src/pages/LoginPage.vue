<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { authStore, requestSanctumToken } from "@/services/api";

const route = useRoute();
const router = useRouter();

const loginEmail = ref("");
const loginPassword = ref("");
const tokenDraft = ref("");
const busy = ref(false);
const error = ref(null);

function safeRedirectPath() {
  const r = route.query.redirect;
  if (typeof r === "string" && r.startsWith("/") && !r.startsWith("//")) {
    if (r === "/login" || r.startsWith("/login?")) return "/halls";
    return r;
  }
  return "/halls";
}

function afterLogin() {
  router.replace(safeRedirectPath());
}

async function loginWithPassword() {
  error.value = null;
  if (!loginEmail.value.trim() || !loginPassword.value) {
    error.value = "Укажите email и пароль.";
    return;
  }
  busy.value = true;
  try {
    const token = await requestSanctumToken(
      loginEmail.value.trim(),
      loginPassword.value
    );
    authStore.setToken(token);
    loginPassword.value = "";
    afterLogin();
  } catch (e) {
    const d = e.response?.data;
    const fromErrors =
      d?.errors && typeof d.errors === "object"
        ? Object.values(d.errors).flat().filter(Boolean).join(" ")
        : null;
    error.value =
      fromErrors ||
      d?.message ||
      e.message ||
      "Ошибка входа.";
  } finally {
    busy.value = false;
  }
}

function loginWithToken() {
  error.value = null;
  const t = tokenDraft.value.trim();
  if (!t) {
    error.value = "Вставьте токен.";
    return;
  }
  authStore.setToken(t);
  afterLogin();
}

onMounted(() => {
  document.title = "Вход — Байкал Кампус";
  if (authStore.isLoggedIn) {
    router.replace(safeRedirectPath());
  }
});
</script>

<template>
  <div class="login-page">

    <section class="login-page__card">
      <h3>Email и пароль</h3>
      <label class="label">Email</label>
      <input
        v-model="loginEmail"
        type="email"
        class="input"
        autocomplete="username"
      />
      <label class="label">Пароль</label>
      <input
        v-model="loginPassword"
        type="password"
        class="input"
        autocomplete="current-password"
        @keyup.enter="loginWithPassword"
      />
      <button
        type="button"
        class="btn btn-primary"
        :disabled="busy"
        @click="loginWithPassword"
      >
        {{ busy ? "Вход…" : "Войти" }}
      </button>
    </section>


    <p v-if="error" class="login-page__err">{{ error }}</p>
  </div>
</template>

<style scoped>
.login-page {
  max-width: 480px;
  margin: 0 auto;
}
.login-page__title {
  margin: 0 0 0.5rem;
  color: #0d4f73;
}
.login-page__lead {
  font-size: 0.95rem;
  color: #444;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}
.login-page__card {
  padding: 1.25rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
  margin-bottom: 0.5rem;
}
.login-page__card h3 {
  margin: 0 0 0.5rem;
  font-size: 1.1rem;
}
.hint {
  font-size: 0.85rem;
  color: #666;
  margin: 0 0 1rem;
}
.label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: #333;
}
.input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.5rem 0.65rem;
  margin-bottom: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 1rem;
}
.btn {
  width: 100%;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 0.25rem;
}
.btn-primary {
  background: #0d4f73;
  color: #fff;
}
.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.btn-secondary {
  background: #f0c040;
  color: #1a1a1a;
}
.login-page__or {
  text-align: center;
  color: #888;
  margin: 1rem 0;
  font-size: 0.9rem;
}
.login-page__err {
  color: #c0392b;
  margin-top: 1rem;
}
</style>
