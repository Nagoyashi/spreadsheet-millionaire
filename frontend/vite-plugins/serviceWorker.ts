import type { Plugin } from 'vite'
import { SHELL } from './prerender.ts'

// Builds src/pwa/sw.ts to /sw.js and tells it which files to keep for offline use.
// The list comes from the finished build, so it can never drift from the real
// file names. Build only: the dev server has no service worker.

const ENTRY = 'index.html'

// Chunks that are useless offline, so not worth a visitor's data: the admin portal
// and the analytics SDK. Matched by source, because chunk names can change.
const ONLINE_ONLY = /\/pages\/admin\/|\/node_modules\/posthog-js\//

interface BuiltFile {
  fileName: string
  facadeModuleId?: string | null // the source file a chunk was created for
}

export function filesToKeep(files: BuiltFile[]) {
  return files
    .filter(
      ({ fileName }) => fileName !== 'sw.js' && fileName !== ENTRY && !fileName.endsWith('.map')
    )
    .filter(({ facadeModuleId }) => !ONLINE_ONLY.test(facadeModuleId ?? ''))
    .map(({ fileName }) => fileName)
    .sort()
}

export function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    enforce: 'post',
    config: () => ({
      build: {
        rolldownOptions: {
          input: { main: ENTRY, sw: 'src/pwa/sw.ts' },
          output: {
            // The worker needs a fixed URL at the root, which also sets its scope.
            entryFileNames: (chunk: { name: string }) =>
              chunk.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js',
          },
        },
      },
    }),
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const worker = bundle['sw.js']
        const shell = bundle[SHELL]
        if (worker?.type !== 'chunk' || shell?.type !== 'asset') {
          this.error('service-worker: sw.js or the page shell is missing from the build')
        }
        if (worker.imports.length > 0) {
          this.error('service-worker: sw.ts must not share code with the app')
        }
        const files = filesToKeep(Object.values(bundle))
        // File names carry content hashes, so names + shell identify the build.
        const id = await hash(files.join() + String(shell.source))
        worker.code = `const __BUILD_ID__=${JSON.stringify(id)},__FILES__=${JSON.stringify(
          files.map((name) => `/${name}`)
        )};\n${worker.code}`
      },
    },
  }
}

async function hash(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest).slice(0, 6)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}
