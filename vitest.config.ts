import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    alias: {
      'cloudflare:workers': path.resolve('./src/__mocks__/cloudflare-workers.ts'),
    },
  },
  resolve: {
    alias: {
      'cloudflare:workers': path.resolve('./src/__mocks__/cloudflare-workers.ts'),
    },
  },
})
