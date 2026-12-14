import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
const repository = process.env["GITHUB_REPOSITORY"]?.split("/")[1] || "skillswap-studio";

export default defineConfig({
  base: `/${repository}/`,
  resolve: { tsconfigPaths: true },
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), tailwindcss()],
});
