<template>
  <header class="site-header" :class="{ 'is-sticky': isSticky }">

    <!-- ── Top bar ── -->
    <div class="topbar">
      <div class="topbar__inner">
        <div class="topbar__contact">
          <span class="topbar__item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.22 1.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.56-.56a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
            +8(3012) 21-49-15
          </span>
          <span class="topbar__item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            minobr@govrb.ru
          </span>
        </div>
        <div class="topbar__auth">
          <template v-if="authStore.isLoggedIn">
            <router-link to="/my-reservations" class="topbar__link">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
              Мои бронирования
            </router-link>
            <a href="#" class="topbar__link" @click.prevent="logout">
              Выйти
            </a>
          </template>
          <template v-else>
            <router-link :to="loginRoute" class="topbar__link">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Войти
            </router-link>
            <router-link :to="loginRoute" class="topbar__link topbar__link--register">Токен</router-link>
          </template>
        </div>
      </div>
    </div>

    <!-- ── Main nav ── -->
    <div class="navbar">
      <div class="navbar__inner">

        <!-- Logo -->
        <router-link to="/" class="navbar__logo" @click="closeMobileMenu">
          <SafeImage
            src="/img/logo_new.png"
            alt="Байкал Кампус"
            class="navbar__logo-img"
            variant="logo"
          />
        </router-link>

        <!-- Desktop nav -->
        <nav class="navbar__nav">
          <router-link
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="navbar__link"
            :class="{ 'router-link-exact-active': link.exact && $route.path === link.to,
                      'router-link-active': !link.exact && $route.path.startsWith(link.to) }"
            exact-active-class=""
            active-class=""
          >
            <span class="navbar__link-icon" v-html="link.icon"></span>
            {{ link.label }}
            <span class="navbar__link-bar"></span>
          </router-link>
        </nav>

        <!-- Burger button -->
        <button
          class="burger"
          :class="{ 'burger--open': mobileOpen }"
          @click="toggleMobileMenu"
          aria-label="Toggle menu"
        >
          <span class="burger__line"></span>
          <span class="burger__line"></span>
          <span class="burger__line"></span>
        </button>

      </div>
    </div>

    <!-- ── Mobile dropdown ── -->
    <transition name="mobile-menu">
      <div v-if="mobileOpen" class="mobile-menu">
        <router-link
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="mobile-menu__link"
          @click="closeMobileMenu"
        >
          <span class="mobile-menu__icon" v-html="link.icon"></span>
          {{ link.label }}
        </router-link>
        <div class="mobile-menu__divider"></div>
        <div class="mobile-menu__auth">
          <template v-if="authStore.isLoggedIn">
            <router-link to="/my-reservations" class="mobile-menu__auth-link" @click="closeMobileMenu">Бронирования</router-link>
            <a href="#" class="mobile-menu__auth-link" @click.prevent="logout(); closeMobileMenu()">Выйти</a>
          </template>
          <template v-else>
            <router-link :to="loginRoute" class="mobile-menu__auth-link" @click="closeMobileMenu">Войти</router-link>
          </template>
        </div>
      </div>
    </transition>

  </header>
</template>

<script>
import SafeImage from "@/components/SafeImage.vue";
import { authStore } from "@/services/api";

const ICONS = {
  home: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  news: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 22h16a2 2 0 002-2V4a2 2 0 00-2-2H8a2 2 0 00-2 2v16a4 4 0 01-4-4V6"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>`,
  halls: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>`,
  schedule: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
};

export default {
  name: "Header",
  components: { SafeImage },

  data() {
    return {
      authStore,
      isSticky: false,
      mobileOpen: false,
      headerHeight: 0,
      navLinks: [
        { to: "/",         label: "Главная",      icon: ICONS.home,     exact: true },
        { to: "/newsFeed", label: "Новости",       icon: ICONS.news,     exact: false },
        { to: "/halls",    label: "Campus Halls",  icon: ICONS.halls,    exact: false },
        { to: "/schedule", label: "Расписание",    icon: ICONS.schedule, exact: false },
      ],
    };
  },

  computed: {
    loginRoute() {
      if (this.$route.name === "login") {
        return { name: "login" };
      }
      return { name: "login", query: { redirect: this.$route.fullPath } };
    },
  },

  mounted() {
    this.headerHeight = this.$el.offsetHeight;
    window.addEventListener("scroll", this.handleScroll, { passive: true });
  },

  beforeUnmount() {
    window.removeEventListener("scroll", this.handleScroll);
  },

  methods: {
    handleScroll() {
      this.isSticky = window.scrollY > this.headerHeight;
    },
    toggleMobileMenu() {
      this.mobileOpen = !this.mobileOpen;
    },
    closeMobileMenu() {
      this.mobileOpen = false;
    },
    logout() {
      this.authStore.logout();
    },
  },
};
</script>

<style scoped>
/* ══════════════════════════════════════
   CSS VARIABLES
══════════════════════════════════════ */
.site-header {
  --c-primary:    #0d4f73;
  --c-primary-dk: #083a56;
  --c-accent:     #f0c040;
  --c-text-light: #cce4f0;
  --c-white:      #ffffff;
  --topbar-h:     36px;
  --nav-h:        64px;
  --radius:       6px;
  --transition:   0.25s ease;

  width: 100%;
  z-index: 1000;
  font-family: 'Segoe UI', system-ui, sans-serif;
}

/* ══════════════════════════════════════
   STICKY STATE
══════════════════════════════════════ */
.site-header.is-sticky {
  position: fixed;
  top: 0;
  left: 0;
  animation: slideDown 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.site-header.is-sticky .topbar {
  display: none; /* hide topbar when sticky for compactness */
}

.site-header.is-sticky .navbar {
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.18);
}

@keyframes slideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to   { transform: translateY(0);     opacity: 1; }
}

/* ══════════════════════════════════════
   TOP BAR
══════════════════════════════════════ */
.topbar {
  background: var(--c-primary-dk);
  height: var(--topbar-h);
  border-bottom: 1px solid rgba(255,255,255,0.07);
}

.topbar__inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.topbar__contact {
  display: flex;
  gap: 20px;
}

.topbar__item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--c-text-light);
  letter-spacing: 0.02em;
}

.topbar__item svg { opacity: 0.7; flex-shrink: 0; }

.topbar__auth {
  display: flex;
  align-items: center;
  gap: 16px;
}

.topbar__link {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--c-text-light);
  text-decoration: none;
  transition: color var(--transition);
  letter-spacing: 0.02em;
}

.topbar__link:hover { color: var(--c-white); }

.topbar__link--register {
  background: var(--c-accent);
  color: var(--c-primary-dk) !important;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
  transition: opacity var(--transition), transform var(--transition);
}

.topbar__link--register:hover {
  opacity: 0.88;
  transform: scale(1.04);
}

/* ══════════════════════════════════════
   NAVBAR
══════════════════════════════════════ */
.navbar {
  background: var(--c-primary);
  height: var(--nav-h);
  transition: box-shadow var(--transition);
}

/* Subtle shimmer line at bottom */
.navbar::after {
  content: '';
  display: block;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--c-accent), transparent);
  opacity: 0.45;
}

.navbar__inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  height: var(--nav-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

/* Logo */
.navbar__logo {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  transition: opacity var(--transition), transform var(--transition);
}

.navbar__logo:hover { opacity: 0.88; transform: scale(1.03); }

.navbar__logo-img {
  height: 42px;
  width: auto;
  max-width: 200px;
  object-fit: contain;
  display: block;
}

/* Desktop nav */
.navbar__nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.navbar__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--c-text-light);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.03em;
  padding: 8px 14px;
  border-radius: var(--radius);
  transition: color var(--transition), background var(--transition);
  overflow: hidden;
}

/* Hover background flash */
.navbar__link::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(255,255,255,0.06);
  opacity: 0;
  transition: opacity var(--transition);
  border-radius: var(--radius);
}

.navbar__link:hover::before { opacity: 1; }
.navbar__link:hover { color: var(--c-white); }

/* Active underline bar */
.navbar__link-bar {
  position: absolute;
  bottom: 0;
  left: 14px;
  right: 14px;
  height: 2px;
  background: var(--c-accent);
  border-radius: 2px;
  transform: scaleX(0);
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform-origin: center;
}

.navbar__link.router-link-active .navbar__link-bar,
.navbar__link.router-link-exact-active .navbar__link-bar {
  transform: scaleX(1);
}

.navbar__link.router-link-active,
.navbar__link.router-link-exact-active {
  color: var(--c-white);
}

.navbar__link-icon {
  display: flex;
  align-items: center;
  opacity: 0.7;
  transition: opacity var(--transition);
}

.navbar__link:hover .navbar__link-icon,
.navbar__link.router-link-active .navbar__link-icon { opacity: 1; }

/* ══════════════════════════════════════
   BURGER BUTTON
══════════════════════════════════════ */
.burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: var(--radius);
  cursor: pointer;
  padding: 0;
  transition: background var(--transition);
}

.burger:hover { background: rgba(255,255,255,0.14); }

.burger__line {
  display: block;
  width: 20px;
  height: 2px;
  background: var(--c-white);
  border-radius: 2px;
  transition: transform 0.3s ease, opacity 0.3s ease;
  transform-origin: center;
}

/* Animate to X */
.burger--open .burger__line:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.burger--open .burger__line:nth-child(2) { opacity: 0; transform: scaleX(0); }
.burger--open .burger__line:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* ══════════════════════════════════════
   MOBILE DROPDOWN
══════════════════════════════════════ */
.mobile-menu {
  background: var(--c-primary-dk);
  border-top: 1px solid rgba(255,255,255,0.08);
  padding: 12px 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-menu__link {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--c-text-light);
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
  padding: 12px 14px;
  border-radius: var(--radius);
  transition: background var(--transition), color var(--transition);
  border-left: 3px solid transparent;
}

.mobile-menu__link:hover,
.mobile-menu__link.router-link-active,
.mobile-menu__link.router-link-exact-active {
  background: rgba(255,255,255,0.07);
  color: var(--c-white);
  border-left-color: var(--c-accent);
}

.mobile-menu__icon {
  display: flex;
  align-items: center;
  opacity: 0.65;
}

.mobile-menu__divider {
  height: 1px;
  background: rgba(255,255,255,0.08);
  margin: 8px 0;
}

.mobile-menu__auth {
  display: flex;
  gap: 10px;
  padding: 4px 14px 0;
}

.mobile-menu__auth-link {
  font-size: 13px;
  color: var(--c-text-light);
  text-decoration: none;
  padding: 6px 14px;
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 20px;
  transition: background var(--transition), color var(--transition);
}

.mobile-menu__auth-link:hover { background: rgba(255,255,255,0.08); color: var(--c-white); }

.mobile-menu__auth-link--register {
  background: var(--c-accent);
  color: var(--c-primary-dk) !important;
  font-weight: 600;
  border-color: transparent;
}

.mobile-menu__auth-link--register:hover { opacity: 0.88; }

/* ══════════════════════════════════════
   TRANSITION ANIMATION
══════════════════════════════════════ */
.mobile-menu-enter-active { animation: menuOpen 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.mobile-menu-leave-active { animation: menuOpen 0.2s ease reverse forwards; }

@keyframes menuOpen {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ══════════════════════════════════════
   RESPONSIVE BREAKPOINTS
══════════════════════════════════════ */
@media (max-width: 991px) {
  .navbar__nav { display: none; }
  .burger      { display: flex; }

  .topbar__contact .topbar__item:last-child { display: none; }
}

@media (max-width: 480px) {
  .topbar { display: none; }
  .navbar__inner { padding: 0 16px; }
}
</style>
