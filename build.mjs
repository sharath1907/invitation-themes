import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

for (const theme of ['navy', 'lotus']) {
  const outDir = resolve('docs', theme)
  // Artwork and icons live in docs/<theme> and are inputs to each build.
  await build({
    root: resolve('source', theme),
    configFile: false,
    envDir: false,
    base: '/invitation-themes/' + theme + '/',
    publicDir: outDir,
    plugins: [react(), tailwind()],
    build: {
      outDir,
      emptyOutDir: false,
      copyPublicDir: false,
      assetsInlineLimit: file => /\.woff2?$/.test(file),
      rolldownOptions: {output: {entryFileNames: 'assets/invitation.js',assetFileNames: 'assets/[name][extname]'}}
    }
  })
  const html = await readFile(resolve(outDir, 'index.html'))
  for (const route of ['edit','share']) {
    await mkdir(resolve(outDir,route), { recursive: true })
    await writeFile(resolve(outDir,route,'index.html'),html)
  }
}
