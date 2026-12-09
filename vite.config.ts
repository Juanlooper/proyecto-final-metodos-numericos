import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ALLOWED_CPP_FILES: Record<string, string> = {
  'minimos-cuadrados': '01_minimos_cuadrados.cpp',
  'regresion-polinomial': '02_regresion_polinomial.cpp',
  'metodo-euler': '03_metodo_euler.cpp',
  'runge-kutta': '04_runge_kutta_rk4.cpp',
};

function cppRunnerPlugin(): Plugin {
  return {
    name: 'cpp-gpp-runner',
    configureServer(server) {
      server.middlewares.use('/api/run-cpp', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });

        req.on('end', async () => {
          try {
            const parsed = JSON.parse(body || '{}') as { methodId?: string };
            const methodId = parsed.methodId ?? '';
            const filename = ALLOWED_CPP_FILES[methodId];
            if (!filename) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Método C++ no reconocido.' }));
              return;
            }

            const sourcePath = path.resolve(process.cwd(), 'cpp', filename);
            const tmpDir = path.join(os.tmpdir(), 'metodos_numericos_utp');
            fs.mkdirSync(tmpDir, { recursive: true });
            const exeName = process.platform === 'win32' ? `${methodId}.exe` : methodId;
            const exePath = path.join(tmpDir, exeName);

            const compileStart = performance.now();
            await execFileAsync('g++', ['-std=c++17', '-O2', '-Wall', '-Wextra', sourcePath, '-o', exePath], {
              timeout: 15000,
            });
            const compileMs = Math.round(performance.now() - compileStart);

            const runStart = performance.now();
            const { stdout, stderr } = await execFileAsync(exePath, [], { timeout: 10000 });
            const runMs = Math.max(1, Math.round(performance.now() - runStart));

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: true,
                filename,
                command: `g++ -std=c++17 -O2 cpp/${filename} -o ${exeName} && ./${exeName}`,
                compileMs,
                runMs,
                stdout,
                stderr,
              })
            );
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: message }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cppRunnerPlugin()],
});
