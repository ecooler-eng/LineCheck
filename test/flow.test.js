// Simulate a browser with synthetic addresses and clocks. No real HTTP requests.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'

const source=async file=>readFile(new URL('../'+file,import.meta.url),'utf8')
const [page,logic,app]=await Promise.all(['index.html','logic.js','app.js'].map(source))
const script=logic.replace(/^export /gm,'')+'\n'+app.replace(/^import [^\n]*\n/,'')
function setup(worker=false){
 const elements=new Map()
 const elt=id=>{
  if(!elements.has(id))elements.set(id,{
   id,disabled:false,hidden:false,style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
   setAttribute(){},querySelector:q=>elt(id+q),querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false}
  })
  return elements.get(id)
 }
 const state={ip:'192.0.2.50',logs:[],storage:'',clock:0}
 const doc={
  getElementById:elt,body:elt('body'),querySelector:q=>q.startsWith('meta[')?worker:elt(q),
  querySelectorAll:()=>[],addEventListener(){}
 }
 const env={
  document:doc,window:{addEventListener(){}},navigator:{clipboard:{writeText:async s=>state.clip=s}},
  location:{pathname:'/demo/LineCheck/'},localStorage:{getItem:()=>state.storage,setItem:(k,s)=>state.storage=s},
  setInterval(){},setTimeout(fn,n){
   if(n<=2000)queueMicrotask(()=>{state.clock+=n;fn()})
   return 1
  },clearTimeout(){},cancelAnimationFrame(){},matchMedia:()=>({matches:true}),requestAnimationFrame(){},
  performance:{now:()=>state.clock},crypto,TextEncoder,DOMException,AbortController,URL,
  fetch:async(u,opts)=>{
   assert.equal(opts.credentials,'omit')
   const a=new URL(u,'https://example.test/')
   state.logs.push(a.pathname)
   if(state.failed&&a.hostname==='speed.cloudflare.com')throw Error('Offline')
   if(a.hostname==='api.ipify.org')return Response.json({ip:state.ip})
   if(a.pathname.endsWith('/meta'))return Response.json({clientIp:state.ip})
   if(a.pathname.endsWith('down')){
    const n=Number(a.searchParams.get('bytes'))
    if(state.changed&&n===5000000)state.ip='192.0.2.25'
    state.clock+=n===1000?180:500
    return new Response(new Uint8Array(n))
   }
   if(a.pathname.endsWith('up')){
    state.clock+=300
    return Response.json({bytes:opts.body.byteLength})
   }
   return Response.json({Status:0})
  }
 }
 const api=runInNewContext(script+'\n;({measure,refresh,data})',env)
 return {el:elt,state,...api}
}
test('UI flow uses actual DOM ids, retains two routes, and redacts the copied report',async()=>{
 const {el,state,measure,refresh,data}=setup()
 assert.equal(state.logs.length,0)
 for(const id of ['start','bind','sync','down','table','modal','detail'])assert.ok(page.includes('id="'+id+'"'))
 await refresh()
 assert.equal(el('bind').disabled,false)
 await measure()
 assert.equal(data.records.length,1)
 assert.equal(data.records[0].ok,12)
 assert.equal(data.records[0].latency,180)
 assert.ok(!state.storage.includes(state.ip))
 assert.ok(!state.logs.some(p=>p.startsWith('/measure/')))
 state.ip='192.0.2.60'
 await measure()
 assert.equal(data.records.length,2)
 assert.notEqual(data.records[0].route,data.records[1].route)
 el('copy').onclick()
 assert.match(state.clip,/线路 2/)
 assert.ok(!state.clip.includes('192.0.2'))
 assert.ok(!state.storage.includes(state.ip))
})
test('5-minute simulation, conflict, cancel and no fallback on a static deployment',async()=>{
 const {el,state,measure,data}=setup()
 data.mode='long'
 await measure()
 assert.equal(data.records[0].ok,150)
 assert.equal(data.records[0].checks,6)
 state.changed=true
 await measure()
 assert.match(data.records[0].err,/发生变化/)
 const job=measure()
 el('start').onclick()
 await job
 assert.equal(data.records.length,2)
 state.failed=true
 await measure()
 assert.equal(data.records.length,2)
 assert.ok(!state.logs.some(p=>p.startsWith('/measure/')))
})
test('explicit self-hosted mode can fall back to the local endpoints',async()=>{
 const {state,measure,data}=setup(true)
 state.failed=true
 await measure()
 assert.equal(data.records[0]?.edge,'site')
 assert.ok(state.logs.includes('/measure/up'))
})
