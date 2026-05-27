import { defineConfig } from '@umijs/max';

export default defineConfig({
  npmClient: 'npm',
  publicPath: './',
  hash: true,
  history: { type: 'hash' },
  model: {},
  routes: [{ path: '/', component: '@/pages/index' }],
});
