import { expect, it } from 'vitest'
import { filesToKeep } from './serviceWorker'

it('keeps the shell, scripts and styles, without admin, analytics or the worker', () => {
  expect(
    filesToKeep([
      { fileName: 'sw.js', facadeModuleId: '/app/src/pwa/sw.ts' },
      { fileName: 'index.html' },
      { fileName: 'shell.html' },
      { fileName: 'assets/index-1.js', facadeModuleId: '/app/index.html' },
      { fileName: 'assets/index-1.js.map' },
      { fileName: 'assets/index-1.css' },
      { fileName: 'assets/AdminPage-1.js', facadeModuleId: '/app/src/pages/admin/AdminPage.jsx' },
      {
        fileName: 'assets/module-1.js',
        facadeModuleId: '/app/node_modules/posthog-js/dist/module.js',
      },
      { fileName: 'assets/shared-1.js', facadeModuleId: null },
    ])
  ).toEqual(['assets/index-1.css', 'assets/index-1.js', 'assets/shared-1.js', 'shell.html'])
})
