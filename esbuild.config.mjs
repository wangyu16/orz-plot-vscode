import * as esbuild from 'esbuild';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const watch = process.argv.includes('--watch');

// Ensure output dirs exist
fs.mkdirSync('dist/webview/mathjax', { recursive: true });

// Copy MathJax static assets (bypasses esbuild — MathJax uses internal dynamic imports)
const mjSrc = path.join(__dirname, 'node_modules/mathjax/es5');
fs.copyFileSync(
  path.join(mjSrc, 'tex-svg.js'),
  'dist/webview/mathjax/tex-svg.js'
);
// mhchem is loaded by MathJax's loader at runtime, resolved relative to tex-svg.js location
const mhchemDst = 'dist/webview/mathjax/input/tex/extensions';
fs.mkdirSync(mhchemDst, { recursive: true });
fs.copyFileSync(
  path.join(mjSrc, 'input/tex/extensions/mhchem.js'),
  path.join(mhchemDst, 'mhchem.js')
);

/** @type {esbuild.BuildOptions} */
const baseWebview = {
  bundle: true,
  platform: 'browser',
  target: 'es2020',
  minify: !watch,
  sourcemap: watch,
  loader: { '.jsonc': 'text', '.json': 'json', '.ttf': 'file' },
  alias: {
    // Use basic dist (~1MB) instead of full Plotly (~3MB); TypeScript sees @types/plotly.js
    'plotly.js': 'plotly.js-basic-dist-min',
  },
};

const builds = [
  // 1. Extension host — CJS, Node
  esbuild.build({
    entryPoints: ['src/extension.ts'],
    outfile: 'dist/extension.js',
    bundle: true,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
    external: ['vscode'],
    minify: !watch,
    sourcemap: watch,
    loader: { '.jsonc': 'text' },
    // Force ESM variant of packages (avoids UMD factory-wrapped require() that esbuild can't trace)
    mainFields: ['module', 'main'],
  }),
  // 2. Webview main bundle — IIFE
  esbuild.build({
    ...baseWebview,
    entryPoints: ['src/webview/main.ts'],
    outfile: 'dist/webview/index.js',
    format: 'iife',
    globalName: 'orzPlot',
  }),
  // 3. Monaco editor worker
  esbuild.build({
    ...baseWebview,
    entryPoints: ['monaco-editor/esm/vs/editor/editor.worker.js'],
    outfile: 'dist/webview/editor.worker.js',
    format: 'iife',
  }),
  // 4. Monaco JSON/JSONC worker
  esbuild.build({
    ...baseWebview,
    entryPoints: ['monaco-editor/esm/vs/language/json/json.worker.js'],
    outfile: 'dist/webview/json.worker.js',
    format: 'iife',
  }),
];

Promise.all(builds)
  .then(() => console.log('Build complete.'))
  .catch((e) => { console.error(e); process.exit(1); });
