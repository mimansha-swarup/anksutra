import { defineConfig, type Plugin } from "vite";
import vinext from "vinext";

/** The live site uses public/index.html to pick a language. The dev server doesn't show that file at "/". */
const openInEnglish: Plugin = {
  name: "open-in-english",
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (request.url !== "/") return next();
      response.writeHead(302, { Location: "/en" }).end();
    });
  },
};

export default defineConfig({ plugins: [openInEnglish, vinext()] });
