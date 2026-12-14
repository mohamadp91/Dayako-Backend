import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/api/**/infrastructure/models/*.model.ts',
  out: './drizzle/migrations',
  casing: 'snake_case',
})
