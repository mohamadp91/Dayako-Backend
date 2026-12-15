import { defineConfig } from 'drizzle-kit'

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/api/**/infrastructure/models/*.model.ts',
    out: './drizzle/migrations',
    casing: 'snake_case',
    dbCredentials: {
        host: process.env.POSTGRES_ADMIN_HOST ?? 'localhost',
        port: Number(process.env.POSTGRES_ADMIN_PORT ?? 5432),
        user: process.env.POSTGRES_ADMIN_USERNAME ?? 'postgres',
        password: process.env.POSTGRES_ADMIN_PASSWORD,
        database: process.env.DB_NAME ?? 'dayako',
        ssl: false,
    },
})