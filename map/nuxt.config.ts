export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  css: ["~/atlas.css"],
  app: {
    head: {
      htmlAttrs: { lang: "pt-BR" },
      title: "Atlas de Leonida",
      meta: [{ name: "theme-color", content: "#142a29" }],
      link: [{ rel: "icon", href: "data:," }],
    },
  },
  routeRules: { "/": { redirect: "/map/leonida" } },
});
