// vite.config.js
import react from '@vitejs/plugin-react';
import path,{ resolve, dirname } from 'path';
import { defineConfig } from 'vite';

import { fileURLToPath } from 'url';



const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('Current vite.config.js directory:', __dirname);
console.log('Resolved blockchain alias:', resolve(__dirname, '../blockchain'));


export default defineConfig({
  
    resolve: {
      alias: {
        src: resolve(__dirname, 'src'),
        '@blockchain': path.resolve(__dirname, '../Blockchain'), 
      }
    },
    define: {
      'process.env': {}
    },
    plugins: [react()]
});
