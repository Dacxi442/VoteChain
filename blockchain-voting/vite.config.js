import { defineConfig } from 'vite'
import path,{ resolve, dirname } from 'path';

import react from '@vitejs/plugin-react'
import {fileURLToPath} from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['jwt-decode']
  },
  basename: '/VoteChain',
    resolve: {
      alias: {
        src: resolve(__dirname, 'src'),
        '@blockchain': path.resolve(__dirname, '../Blockchain'), 
      },
      define: {
          'process.env': {}
        }
        
    },
      // base: '/VoteChain',
  

})









