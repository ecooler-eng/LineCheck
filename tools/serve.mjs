import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const names={'index.html':'text/html','mark.svg':'image/svg+xml','app.js':'text/javascript','logic.js':'text/javascript','style.css':'text/css'}
const port=Number(process.env.PORT||5173)
createServer(async(req,res)=>{
 try{
  const name=req.url.split('?')[0].slice(1)||'index.html'
  if(!Object.hasOwn(names,name)){res.writeHead(404).end();return}
  const body=await readFile(new URL('../'+name,import.meta.url))
  res.writeHead(200,{'content-type':names[name]+';charset=utf-8','cache-control':'no-store'}).end(body)
 }catch{res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('LineCheck   http://127.0.0.1:'+port))
