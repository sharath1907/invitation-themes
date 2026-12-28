import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const root = resolve('dist')
const prefix = '/the-april-wedding/'
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png',
  '.ico':'image/x-icon','.jpeg':'image/jpeg','.jpg':'image/jpeg','.webp':'image/webp',
  '.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'}
createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://127.0.0.1')
    if(!['HEAD','GET'].includes(req.method) || !url.pathname.startsWith(prefix)) {
      res.writeHead(404).end()
      return
    }
    let file = resolve(root,decodeURIComponent(url.pathname.slice(prefix.length)))
    if(file!==root && !file.startsWith(root+sep)) throw Error()
    if((await stat(file)).isDirectory()) {
      if(!url.pathname.endsWith('/')) {
        res.writeHead(301,{Location:url.pathname+'/'+url.search}).end()
        return
      }
      file=resolve(file,'index.html')
    }
    const data = await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
    res.end(req.method==='HEAD'?undefined:data)
  } catch { res.writeHead(404).end() }
}).listen(5192,'127.0.0.1',()=>console.log('http://127.0.0.1:5192'+prefix))
