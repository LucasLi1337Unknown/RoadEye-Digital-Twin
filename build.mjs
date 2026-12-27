import {build} from 'esbuild'
import fs from 'node:fs'
const js=await build({entryPoints:['app.js'],bundle:true,minify:true,write:false})
fs.writeFileSync('lab.html',fs.readFileSync('template.html','utf8').replace('/*bundle*/',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
const district=await build({entryPoints:['school.js'],define:{YOLO_WORKER:JSON.stringify(fs.readFileSync('yolo-worker.js','utf8'))},bundle:true,minify:true,write:false})
fs.writeFileSync('index.html',fs.readFileSync('school.html','utf8').replace('/*bundle*/',()=>district.outputFiles[0].text.replaceAll('</script','<\\/script')))
