// Test-harness defaults. Individual suites override before creating the app.
process.env.DB ??= 'pglite'
process.env.LOG_LEVEL ??= 'silent'
process.env.THROTTLE_ENABLED ??= 'false'
process.env.FRONTEND_URL ??= 'http://localhost:5173'
process.env.FRONTEND_URL_DEV ??= 'http://localhost:5174'
