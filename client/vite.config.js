import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages 프로젝트 페이지(https://<id>.github.io/<repo>/)에서도
// 정상 동작하도록 상대 경로를 사용합니다.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    port: 5173,
  },
});
