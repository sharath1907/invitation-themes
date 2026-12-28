import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

// Olive clears dist and owns the project root. Build secondary routes afterwards.
await import('./source/olive/build.mjs')
for (const theme of ['navy', 'lotus']) {
  const outDir = resolve('dist', theme)
  const assets = resolve('docs', theme)
  await mkdir(outDir, {recursive:true})
  for (const item of ['img','apple-touch-icon.png','favicon-16x16.png','favicon-32x32.png','favicon.ico','favicon.svg']) {
    await cp(resolve(assets,item),resolve(outDir,item),{recursive:true})
  }
  // Artwork and icons live in docs/<theme> and are inputs to each build.
  await build({
    root: resolve('source', theme),
    configFile: false,
    envDir: false,
    base: '/the-april-wedding/' + theme + '/',
    publicDir: assets,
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
