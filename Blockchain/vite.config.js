import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path,{ resolve, dirname } from 'path';
import fs from 'fs/promises';
import svgr from '@svgr/rollup';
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
      // ✅ combined here
    },
    define: {
        'process.env': {}
      }
      
  },
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.jsx?$/,
    exclude: [],
  },
  optimizeDeps: {
    esbuildOptions: {
      plugins: [
        {
          name: 'load-js-files-as-jsx',
          setup(build) {
            build.onLoad(
              { filter: /src\\.*\.js$/ },
              async (args) => ({
                loader: 'jsx',
                contents: await fs.readFile(args.path, 'utf8'),
              })
            );
          },
        },
      ],
    },
  },
  plugins: [svgr(), react()],
  base: '/VoteChain-Admin',
  
});


