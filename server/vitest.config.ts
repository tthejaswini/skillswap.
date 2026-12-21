import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-secret-test-secret',
      MONGO_URI: 'mongodb://127.0.0.1:27017/skillswap_test',
    },
    fileParallelism: false,
    testTimeout: 20000,
  },
})
