import {build} from 'esbuild'
import fs from 'node:fs'
const js=await build({entryPoints:['app.js'],bundle:true,minify:true,write:false})
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('/*bundle*/',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
