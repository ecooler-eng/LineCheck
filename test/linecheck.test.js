import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {
  validIP,unify,verify,stats,median,score,ranking,relabel,undoLabel,
  register,cleanLabel,nextName,pendingFor,esc,anonymousReport
} from '../logic.js'
import worker from '../worker/index.js'

const address='192.0.2.1', second='192.0.2.2'
const statsA=stats(Array(12).fill(200))
const r={route:'r1',key:'private example',t:Date.now(),net:'wifi',edge:'cf',mode:'quick',one:40,four:50,up:20,samples:Array(12).fill(200),...statsA}
test('user labels and safe rendering',()=>{
 assert.equal(register('other','Custom'),false)
 assert.equal(register('__proto__','Ignore'),false)
 assert.equal(register('r1','Private label'),true)
 assert.equal(register('r2','线路 1'),true)
 assert.equal(register('r3','线路 3'),true)
 assert.equal(register('r4','线路 4'),true)
 assert.equal(nextName(),'线路 2')
 assert.equal(cleanLabel(' A\u0000B '),'AB')
 assert.equal(esc('<b>&'), '&lt;b&gt;&amp;')
})
test('IP checks, dual stack and conflicting observers',()=>{
 assert.equal(validIP('::ffff:'+address),address)
 assert.equal(validIP('bad'), '')
 assert.equal(validIP('192.168.1.2'),'')
 const p=unify(address,{clientIp:address},'cf')
 const conflict=unify(address,{clientIp:second},'cf')
 assert.equal(verify([p,p]),'')
 assert.ok(verify([p,conflict]))
 assert.ok(verify([p,unify(second,null)]))
 assert.ok(verify([p,unify(null,null)]))
 assert.equal(unify(address,{clientIp:'2001:db8::1'}).dual,true)
 assert.equal(pendingFor({route:'r1',ip:second},p),null)
})
test('median, jitter, P95 and HTTP request failures',()=>{
 const s=stats([100,120,null,180,210])
 assert.equal(s.latency,150)
 assert.equal(s.jitter,25)
 assert.equal(s.p95,210)
 assert.equal(s.failure,20)
 assert.equal(median([0,5,null]),2.5)
 assert.equal(stats([null,null]).latency,null)
})
test('skip incomplete or unstable measurements',()=>{
 assert.equal(score(r),92)
 for(const patch of [{route:'other'},{up:null},{err:'changed'},{mode:'long'},{one:null},{jitter:null}]){
  assert.equal(score({...r,...patch}),null)
 }
})
test('ranking respects mode, age, network, backend, and the latest result',()=>{
 const recent=(...items)=>ranking(items,'quick','wifi','cf',r.t)
 const b={...r,route:'r2',key:'test 2'}
 const c={...b,route:'r3',key:'test 3'}
 const d={...b,route:'r4',key:'test 4'}
 assert.equal(recent(r,b,c,d).good.length,4)
 assert.equal(recent(r,{...b,key:r.key}).shared,true)
 for(const patch of [{mode:'long'},{net:'cell'},{edge:'site'},{t:r.t-1800001}]){
  assert.equal(recent(r,{...b,...patch}).good.length,1)
 }
 assert.equal(recent({...r,t:r.t-1},{...r,up:null}).good.length,0)
})
test('correct one record and undo',()=>{
 const x={...r}
 assert.ok(relabel(x,'r2'))
 assert.equal(r.route,'r1')
 assert.ok(undoLabel(x))
 assert.deepEqual(x,r)
})
test('reports omit IP, keys, custom names, error text, time and metadata',()=>{
 const report=anonymousReport([{...r,masked:address,err:'SECRET',colo:'SECRET',info:'SECRET'}])
 for(const v of [address,r.key,'Private label','SECRET',String(r.t)])assert.ok(!report.includes(v))
 assert.match(report,/线路 1/)
})
test('public page uses project-relative paths and no private fallback flag',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8')
 assert.doesNotMatch(html,/(?:href|src)="\/|linecheck-fallback/)
 assert.match(html,/src="\.\/app.js"/)
})
const call=(path,options={})=>worker.fetch(new Request('https://example.test/measure/'+path,options),{},{})
test('optional download sizes and endpoint metadata',async()=>{
 for(const n of [1000,1250000,5000000])assert.equal((await (await call('down?bytes='+n)).arrayBuffer()).byteLength,n)
 assert.equal((await call('down?bytes=90000000')).status,400)
 assert.equal((await call('meta',{headers:{'sec-fetch-site':'cross-site'}})).status,403)
 assert.equal((await (await call('meta',{headers:{'cf-connecting-ip':address}})).json()).clientIp,address)
})
test('optional upload byte limit',async()=>{
 const post=n=>call('up',{method:'POST',body:new Uint8Array(n)})
 assert.equal((await (await post(2000000)).json()).bytes,2000000)
 assert.equal((await post(2000001)).status,413)
 assert.equal((await call('up')).status,405)
})
