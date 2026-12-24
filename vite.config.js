import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 0 }, // keep small font pieces out of the CSS so only Korean cards load them
})
