// From kolkata/, run node scripts/offline.mjs after npm ci.
import {build} from 'vite'
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
const {output}=await build({
  configFile:false,
  build:{write:false,copyPublicDir:false,modulePreload:false,chunkSizeWarningLimit:1024,
    rollupOptions:{output:{inlineDynamicImports:true}}},
  plugins:[{name:'local-game',transform(source,id){
    if(id.endsWith('/src/art.js'))return source.replace("'/textures/'+id+'.png'","window.kolkataArt[id]")
    if(id.endsWith('/src/main.js'))return source.replace("fetch('/data/kolkata.json')","fetch(window.kolkataMap)")
  }}]
})
const code=output.find(o=>o.type==='chunk').code
const css=output.find(o=>o.fileName.endsWith('.css')).source
const page=output.find(o=>o.fileName==='index.html').source
const data=(file,type)=>'data:'+type+';base64,'+readFileSync(file).toString('base64')
const art={}
for(const name of readdirSync('public/textures'))if(name.endsWith('.png'))
  art[name.slice(0,-4)]=data('public/textures/'+name,'image/png')
const map=data('public/data/kolkata.json','application/json')
if(!code.includes('window.kolkataMap')||!code.includes('window.kolkataArt'))throw Error('Check asset references')
const assets='window.kolkataArt='+JSON.stringify(art)+';window.kolkataMap="'+map+'";'
const html=page.replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
  .replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="module">'+assets+'\n'+code.replaceAll('</script','<\\/script')+'</script>')
writeFileSync('Kolkata-Play.html',html)
