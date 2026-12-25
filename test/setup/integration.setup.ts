import { existsSync } from 'node:fs'

const testEnv = 'env/test/.env'
if (existsSync(testEnv)) process.loadEnvFile(testEnv)
