import { defineConfig } from "vite";

// Vercel serves from the domain root; GitHub Pages serves from /Game-Portfolio/.
export default defineConfig({
  base: process.env.VERCEL ? "/" : "/Game-Portfolio/",
});
