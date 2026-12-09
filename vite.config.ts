import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves this project from /Project-Game/, not the domain root.
  base: "/Project-Game/",
  server: { host: "0.0.0.0" },
});
