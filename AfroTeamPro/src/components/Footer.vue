<template>
  <footer class="site-footer">

    <!-- ══ Top section ══ -->
    <div class="footer__top">
      <div class="container">
        <div class="row g-4 align-items-start">

          <!-- Brand + newsletter -->
          <div class="col-lg-4 col-md-12">
            <div class="footer__brand">
              <SafeImage
                src="/img/logo_new.png"
                alt="Байкал Кампус"
                class="footer__logo"
                variant="logo"
              />
              <p class="footer__desc">
                Межвузовский кампус «Байкал» — современное пространство для студентов,
                учёных и предпринимателей Бурятии.
              </p>
              <!-- Social links -->
              <div class="footer__socials">
                <a href="#" class="footer__social-btn" aria-label="VK">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14C20.67 22 22 20.67 22 15.07V8.93C22 3.33 20.67 2 15.07 2zm3.08 13.5h-1.6c-.6 0-.79-.48-1.87-1.57-1-.96-1.43-.96-1.43 0 0 .29-.11.57-.57.57-1.19 0-2.5-.7-3.43-2C8.1 10.7 7.5 8.93 7.5 8.72c0-.27.13-.52.52-.52h1.6c.39 0 .54.18.69.6.74 2.14 1.98 4.02 2.49 4.02.19 0 .28-.09.28-.58V9.9c-.06-1.04-.61-1.13-.61-1.5 0-.2.16-.39.42-.39h2.52c.33 0 .45.18.45.55v2.95c0 .33.14.45.23.45.19 0 .35-.12.7-.48 1.08-1.21 1.85-3.07 1.85-3.07.1-.24.3-.46.69-.46h1.6c.48 0 .59.25.48.55-.2.93-2.12 3.63-2.12 3.63-.17.27-.23.39 0 .69.17.22.72.7 1.09 1.12.67.76 1.18 1.4 1.32 1.84.12.43-.1.65-.53.65z"/>
                  </svg>
                </a>
                <a href="#" class="footer__social-btn" aria-label="Telegram">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8l-1.68 7.92c-.12.56-.44.7-.9.43l-2.5-1.84-1.2 1.16c-.13.13-.24.24-.5.24l.18-2.52 4.6-4.16c.2-.18-.04-.28-.3-.1L7.5 14.37l-2.44-.76c-.53-.17-.54-.53.11-.78l9.54-3.68c.44-.16.82.1.93.65z"/>
                  </svg>
                </a>
                <a href="#" class="footer__social-btn" aria-label="YouTube">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23 7s-.3-1.9-1.2-2.7c-1.1-1.2-2.4-1.2-3-1.3C16.4 3 12 3 12 3s-4.4 0-6.8.1c-.6.1-1.9.1-3 1.3C1.3 5.2 1 7 1 7S.7 9.2.7 11.4v2c0 2.2.3 4.4.3 4.4s.3 1.9 1.2 2.7c1.1 1.2 2.6 1.1 3.3 1.2C7.2 21.9 12 22 12 22s4.4 0 6.8-.3c.6-.1 1.9-.1 3-1.3.9-.8 1.2-2.7 1.2-2.7s.3-2.2.3-4.4v-2C23.3 9.2 23 7 23 7zM9.7 15.5V8.4l8.1 3.6-8.1 3.5z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <!-- Nav columns -->
          <div class="col-lg-2 col-md-3 col-6">
            <h4 class="footer__heading">Кампус</h4>
            <ul class="footer__links">
              <li><router-link to="/">Главная</router-link></li>
              <li><router-link to="/newsFeed">Новости</router-link></li>
              <li><router-link to="/halls">Залы</router-link></li>
              <li><router-link to="/schedule">Расписание</router-link></li>
            </ul>
          </div>

          <div class="col-lg-2 col-md-3 col-6">
            <h4 class="footer__heading">Университеты</h4>
            <ul class="footer__links">
              <li><a href="https://bsu.ru" target="_blank" rel="noopener">БГУ</a></li>
              <li><a href="https://bgsha.ru" target="_blank" rel="noopener">БГСХА</a></li>
              <li><a href="https://esstu.ru" target="_blank" rel="noopener">ВСГУТУ</a></li>
            </ul>
          </div>

          <div class="col-lg-2 col-md-3 col-6">
            <h4 class="footer__heading">Контакты</h4>
            <ul class="footer__links footer__links--contact">
              <li>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.22 1.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.56-.56a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                +8(3012) 21-49-15
              </li>
              <li>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                minobr@govrb.ru
              </li>
              <li>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                г. Улан-Удэ, Бурятия
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>

    <!-- ══ Bottom bar ══ -->
    <div class="footer__bottom">
      <div class="container">
        <div class="footer__bottom-inner">
          <p class="footer__copy">
            <!-- Slot for copyright text from LayoutPage -->
            <slot>Copyright ©{{ currentYear }} Байкал Кампус in collaboration with AfroTeamPro. Все права защищены.</slot>
          </p>
          <div class="footer__bottom-links">
            <a href="#">Политика конфиденциальности</a>
            <span>·</span>
            <a href="#">Условия использования</a>
          </div>
        </div>
      </div>
    </div>

  </footer>
</template>

<script>
import SafeImage from "@/components/SafeImage.vue";

export default {
  name: "Footer",
  components: { SafeImage },
  computed: {
    currentYear() {
      return new Date().getFullYear();
    },
  },
};
</script>

<style scoped>
/* ══════════════════════════════════════
   VARIABLES
══════════════════════════════════════ */
.site-footer {
  --c-bg:       #0b2a3d;
  --c-bg-top:   #0d3348;
  --c-accent:   #f0c040;
  --c-text:     #8aacbf;
  --c-heading:  #e0eef6;
  --c-white:    #ffffff;
  --c-border:   rgba(255,255,255,0.07);

  background: var(--c-bg);
  color: var(--c-text);
  font-size: 14px;
}

/* ══════════════════════════════════════
   TOP SECTION
══════════════════════════════════════ */
.footer__top {
  background: var(--c-bg-top);
  padding: 56px 0 48px;
  border-bottom: 1px solid var(--c-border);
}

/* Brand block */
.footer__logo {
  height: 44px;
  width: auto;
  display: block;
  margin-bottom: 16px;
  /* Lighten the logo on dark bg */
  filter: brightness(0) invert(1);
  opacity: 0.9;
}

.footer__desc {
  line-height: 1.7;
  margin: 0 0 20px;
  max-width: 320px;
}

/* Socials */
.footer__socials {
  display: flex;
  gap: 10px;
}

.footer__social-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: rgba(255,255,255,0.07);
  border: 1px solid var(--c-border);
  border-radius: 8px;
  color: var(--c-text);
  transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.footer__social-btn:hover {
  background: var(--c-accent);
  color: var(--c-bg);
  border-color: var(--c-accent);
  transform: translateY(-3px);
}

/* Nav columns */
.footer__heading {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--c-heading);
  margin: 0 0 16px;
  position: relative;
  padding-bottom: 10px;
}

.footer__heading::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 24px;
  height: 2px;
  background: var(--c-accent);
  border-radius: 2px;
}

.footer__links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer__links a {
  color: var(--c-text);
  text-decoration: none;
  transition: color 0.2s ease, padding-left 0.2s ease;
  display: inline-block;
}

.footer__links a:hover {
  color: var(--c-accent);
  padding-left: 4px;
}

/* Contact list with icons */
.footer__links--contact li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--c-text);
}

.footer__links--contact svg {
  flex-shrink: 0;
  margin-top: 1px;
  opacity: 0.6;
}

/* ══════════════════════════════════════
   BOTTOM BAR
══════════════════════════════════════ */
.footer__bottom {
  padding: 20px 0;
}

.footer__bottom-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.footer__copy {
  margin: 0;
  font-size: 13px;
  color: var(--c-text);
}

.footer__bottom-links {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.footer__bottom-links a {
  color: var(--c-text);
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer__bottom-links a:hover { color: var(--c-accent); }

.footer__bottom-links span { opacity: 0.4; }

/* ══════════════════════════════════════
   RESPONSIVE
══════════════════════════════════════ */
@media (max-width: 768px) {
  .footer__top { padding: 40px 0 32px; }

  .footer__bottom-inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
