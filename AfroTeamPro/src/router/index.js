import LayoutPage          from "@/pages/LayoutPage.vue";
import MainPage             from "@/pages/MainPage.vue";
import NewsDetailPage       from "@/pages/NewsDetailPage.vue";
import NewsListPages        from "@/pages/NewsListPages.vue";
import HallsPage            from "@/pages/HallsPage.vue";
import HallDetailPage       from "@/pages/HallDetailPage.vue";
import LoginPage            from "@/pages/LoginPage.vue";
import MyReservationsPage   from "@/pages/MyReservationsPage.vue";
import SchedulesPage        from "@/pages/SchedulePlaceholderPage.vue";
import GroupSchedulePage    from "@/pages/GroupSchedulePage.vue";
import ScheduleSearchPage   from "@/pages/ScheduleSearchPage.vue";
import RatingPage           from "@/pages/RatingPage.vue";
import * as vueRouter       from "vue-router";
import { authStore, syncAuthFromCookie } from "@/services/api.js";

const router = vueRouter.createRouter({
  history: vueRouter.createWebHashHistory(),
  routes: [
    {
      path: "/",
      component: LayoutPage,
      children: [
        {
          path: "/",
          name: "main",
          component: MainPage,
          meta: { title: null },
        },
        {
          path: "/newsFeed",
          name: "newsFeed",
          component: NewsListPages,
          meta: { title: "Лента новостей" },
        },
        {
          path: "/news/:id",
          name: "NewsDetail",
          component: NewsDetailPage,
          meta: { title: "Новость" },
        },
        {
          path: "/login",
          name: "login",
          component: LoginPage,
          meta: { title: "Вход", guestOnly: true },
        },
        {
          path: "/halls",
          name: "halls",
          component: HallsPage,
          meta: { title: "Campus Halls", requiresAuth: true },
        },
        {
          path: "/halls/:id",
          name: "HallDetail",
          component: HallDetailPage,
          meta: { title: "Hall details", requiresAuth: true },
        },
        {
          path: "/my-reservations",
          name: "MyReservations",
          component: MyReservationsPage,
          meta: { title: "Мои бронирования", requiresAuth: true },
        },
        {
          path: "/schedule",
          name: "schedule",
          component: SchedulesPage,
          meta: { title: "Расписание занятий" },
        },
        {
          path: "/schedule/search",
          name: "ScheduleSearch",
          component: ScheduleSearchPage,
          meta: { title: "Поиск по расписанию" },
        },
        {
          path: "/schedule/rating",
          name: "ScheduleRating",
          component: RatingPage,
          meta: { title: "Рейтинг занятий" },
        },
        {
          path: "/schedule/:groupId",
          name: "GroupSchedule",
          component: GroupSchedulePage,
          meta: { title: "Расписание группы" },
        },
      ],
    },
  ],

  scrollBehavior() {
    return { top: 0, behavior: "smooth" };
  },
});

router.beforeEach((to) => {
  syncAuthFromCookie();

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    return {
      name: "login",
      query: { redirect: to.fullPath },
    };
  }

  if (to.meta.guestOnly && authStore.isLoggedIn) {
    return { name: "halls" };
  }
});

export default router;
