import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Custom plugin to serve ONNX files statically
const serveOnnxStatic = () => ({
  name: 'serve-onnx-static',
  configureServer(server) {
    server.middlewares.use('/onnx', (req, res, next) => {
      // Basic static file server for onnx-static folder
      const filePath = path.join(process.cwd(), 'onnx-static', req.url!);

      if (fs.existsSync(filePath)) {
        const ext = path.extname(filePath);
        if (ext === '.wasm') res.setHeader('Content-Type', 'application/wasm');
        if (ext === '.mjs') res.setHeader('Content-Type', 'text/javascript');

        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
      } else {
        next();
      }
    });
  }
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serveOnnxStatic()],
  optimizeDeps: {
    exclude: ['onnxruntime-web']
  },
  server: {
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin',
    }
  }
});
