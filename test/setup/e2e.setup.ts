// Test-harness defaults. Individual suites override before creating the app.
process.env.DB ??= 'pglite'
process.env.LOG_LEVEL ??= 'silent'
process.env.THROTTLE_ENABLED ??= 'false'
process.env.FRONTEND_URL ??= 'http://localhost:5173'
process.env.FRONTEND_URL_DEV ??= 'http://localhost:5174'
process.env.SMS_DRIVER ??= 'memory'
process.env.ACCESS_TOKEN_SECRET_CURRENT ??= 'test-access-secret-current-0123456789abcdef'
process.env.CSRF_TOKEN_SECRET_CURRENT ??= 'test-csrf-secret-current-0123456789abcdef'
process.env.OTP_HASH_SECRET ??= 'test-otp-hash-secret-0123456789abcdef0'
process.env.ADMIN_BOOTSTRAP_MOBILE ??= '09120000001'
// Cooldown and hourly cap are tested explicitly with withEnv.
process.env.OTP_RESEND_COOLDOWN_SECONDS ??= '0'
process.env.OTP_HOURLY_LIMIT ??= '1000'
