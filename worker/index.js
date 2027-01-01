// Optional same-origin fallback for a self-hosted deployment. No database.
const common={'cache-control':'private, no-store, no-transform','referrer-policy':'no-referrer','x-content-type-options':'nosniff'}
const reply=(body,mime='text/plain;charset=utf-8',status=200)=>new Response(body,{status,headers:{...common,'content-type':mime}})
const json=o=>reply(JSON.stringify(o),'application/json')
const binary='application/octet-stream'
function payload(n){
  const arr=new Uint8Array(n)
  // The 64 KB random blocks are beyond the DEFLATE window. Send an uncompressed binary response.
  crypto.getRandomValues(arr.subarray(0,65536))
  for(let i=65536;i<n;i*=2)arr.copyWithin(i,0,Math.min(i,n-i))
  return arr
}
export default {
 async fetch(req, env, ctx) {
  const {pathname:p,searchParams:q}=new URL(req.url)
  if(p.startsWith('/measure/')&&req.headers.get('sec-fetch-site')==='cross-site')return reply('Forbidden',undefined,403)
  if(p==='/measure/up' && req.method==='POST'){
   if(!req.body||Number(req.headers.get('content-length'))>2000000)return reply('Invalid size',undefined,413)
   let bytes=0
   const reader=req.body.getReader()
   while(true){
    const {done,value}=await reader.read()
    if(done)break
    bytes+=value.byteLength
    if(bytes>2000000){await reader.cancel();return reply('Too large',undefined,413)}
   }
   return json({bytes})
  }
  if(p==='/measure/up'||!['GET','HEAD'].includes(req.method))return reply('Method not allowed',undefined,405)
  if(p==='/measure/meta'){
   const cf=req.cf||{}
   return json({clientIp:req.headers.get('CF-Connecting-IP')||'',city:cf.city,country:cf.country,asn:cf.asn,asOrganization:cf.asOrganization,colo:cf.colo})
  }
  if(p==='/measure/down'){
   const n=Number(q.get('bytes'))
   if(![1000,1250000,5000000].includes(n))return reply('Invalid size',undefined,400)
   return reply(req.method==='HEAD'?null:payload(n),binary)
  }
  return env.ASSETS.fetch(req)
 }
}
