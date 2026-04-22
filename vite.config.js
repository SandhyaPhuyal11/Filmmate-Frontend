import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        secure: false,
      },
      ...['/login', '/register', '/logout', '/profile', '/admin', '/change_username', '/change_email', '/change_password', '/request_delete_account'].reduce((acc, path) => {
        acc[path] = {
          target: 'http://127.0.0.1:5000',
          changeOrigin: true,
          secure: false,
          bypass: function (req) {
            if (req.headers.accept && req.headers.accept.includes('text/html')) {
              return '/index.html'; // Serve React app for browser navigation
            }
          }
        };
        return acc;
      }, {})
    }
  }
})
