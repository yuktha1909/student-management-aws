// Joins the backend and its packages into one small file for AWS Lambda.
// build-lambda.ps1 runs this. It uses Rolldown, which is installed with Vite.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [input, file] = process.argv.slice(2);
const frontend = createRequire(fileURLToPath(new URL('../frontend/package.json', import.meta.url)));
const { build } = await import(pathToFileURL(frontend.resolve('rolldown')));

await build({
  input,
  platform: 'node',
  // bcrypt has a compiled file that cannot be joined. pg-native is optional and not used.
  external: ['bcrypt', 'pg-native'],
  output: {
    file,
    format: 'esm',
    // Removes only spaces and comments. Names stay the same, so errors are easy to read.
    minify: { compress: false, mangle: false, codegen: { removeWhitespace: true } },
  },
});
