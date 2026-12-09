// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://vladradu.dev',
  // Pages are written as /notes/some-note/index.html; a CloudFront Function maps
  // /notes/some-note/ to that file (terraform/main.tf).
  build: {
    format: 'directory',
    // Every stylesheet and script stays a separate file, so the Content Security
    // Policy can forbid inline scripts entirely (script-src 'self').
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
