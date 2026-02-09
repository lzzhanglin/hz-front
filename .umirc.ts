import { defineConfig } from 'umi';

export default defineConfig({
  nodeModulesTransform: {
    type: 'none',
  },
  routes: [
    { path: '/login', component: '@/pages/login/login' },
    {
      path: '/',
      component: '@/layouts/index',
      routes: [
        { path: '/home', component: '@/pages/homepage/homepage' },
        { path: '/client', component: '@/pages/client/clientInfo' },
      ],
    },
        { path: '*', component: '@/pages/404' },
  ],
  fastRefresh: {},
  proxy: {
    '/api': {
      'target': 'http://127.0.0.1:8080/',
      'changeOrigin': true,
      'pathRewrite': { '^/api': '' },
    },
  },
  dva: {}
});