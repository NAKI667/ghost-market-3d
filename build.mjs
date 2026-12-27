import {build} from 'esbuild'
import {Script} from 'node:vm'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const path = file => fileURLToPath(new URL(file,import.meta.url))
const read = file => readFileSync(path(file),'utf8').trim()
await build({
  entryPoints:[path('renderer.js')],
  outfile:path('studio.js'),
  bundle:true, minify:true, format:'iife', legalComments:'inline',
  banner:{js:'/*! Three.js\n'+read('node_modules/three/LICENSE')+'\n*/'}
})
if(process.argv[2]==='--studio') process.exit(0)
for (const file of ['studio.js','models.js','app.js']) new Script(read(file), {filename:file})
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script src="(studio|models|app)\.js">\s*<\/script>/g,(_,file)=>
    '<script>\n'+read(file+'.js').replace(/<\/script/gi,'<\\/script')+'\n</script>')
if(!html.includes('<style>') || !html.includes('<script>') || /\b(?:src|href)=/.test(html.split('<body>')[0]) || html.includes('<script src=')) {
  throw Error('Could not inline scripts or styles')
}
writeFileSync(resolve(process.argv[2] || 'Ghost.html'), html+'\n', {flag:'wx'})
