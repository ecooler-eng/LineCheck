import {isLabel,pendingFor,relabel,undoLabel,routes,modes,edges,nets,finite,fixed,mbps,timeLabel,mask,esc,validIP,unify,verify,stats,reason,score,ranking,insight,register,nextName,cleanLabel,anonymousReport} from './logic.js'
const $=id=>document.getElementById(id)
const paths={
 pencil:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1 1-5ZM14 6l4 4',check:'M4 12l5 5L20 6',
 time:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6C12.5 12.3 12 13 12 14M12 17h.01',
 route:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
 refresh:'M20 5v5h-5M20 10a8.3 8.3 0 0 0-15-3M4 19v-5h5M4 14a8.3 8.3 0 0 0 15 3',
 download:'M12 3v14m-5-5 5 5 5-5M5 21h14',upload:'M12 17V3m-5 5 5-5 5 5M5 21h14',
 ping:'M13.5 2 4 14h7l-.5 8L20 10h-7Z',
 wave:'M2 12h4l3-9 5 18 3-9h5',loss:'M4 17v3M9 13v7M14 9v11M19 4v5m0 5v6',
 bars:'M3 19V5M3 19h18M7 15h7M7 11h13M7 7h9',
 chart:'M3 3v17h18M6 15l5-6 4 3 6-7',
 server:'M5 3h14q2 0 2 2v4q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM5 13h14q2 0 2 2v4q0 2-2 2H5q-2 0-2-2v-4q0-2 2-2ZM7 7h.5m-.5 10h.5',
 cloud:'M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8Z',
 play:'M7 5q0-2 2-1l10 7q1 1 0 2L9 20q-2 1-2-1Z',stop:'M6 5h12q1 0 1 1v12q0 1-1 1H6q-1 0-1-1V6q0-1 1-1',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6',
 chat:'M21 11.5a9 9 0 0 1-12 8.6L3 21l1-5A9 9 0 1 1 21 11.5ZM8 10h8m-8 4h5',
 copy:'M9 8h10q2 0 2 2v10q0 1-2 1H9q-1 0-1-2V10q0-2 1-2ZM4 16H3V4q0-1 1-1h11v1',close:'M5 5l14 14M5 19 19 5'
}
const svg=key=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','star','stop'].includes(key)?'currentColor':'none')+'"><path d="'+paths[key]+'"/></svg>'
document.querySelectorAll('i[data-i]').forEach(i=>i.innerHTML=svg(i.dataset.i))
const icon=id=>'<i>'+svg(id)+'</i>'
const labels=[0,5,10,20,30,50,100,200,500,1000]
const pos=(f,r)=>{const a=(-206+232*f)*Math.PI/180;return [200+r*Math.cos(a),189+r*Math.sin(a)]}
function arc(f){return 'M'+pos(0,146)+' A146 146 0 '+(232*f>180?1:0)+' 1 '+pos(f,146)}
$('track').setAttribute('d',arc(1))
let marks=''
for(let k=0;k<=90;k++){
 const big=k%10===0,f=k/90,[x,y]=pos(f,157),[u,v]=pos(f,big?169:163),[a,b]=pos(f,125)
 marks+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+(big?'#87a6bf':'#4a667a')+'" stroke-width="'+(big?2:1.4)+'" stroke-linecap="round"/>'
 if(big)marks+='<text x="'+a+'" y="'+(b+4.5)+'" text-anchor="middle">'+(k===90?'1G':labels[k/10])+'</text>'
}
$('ticks').innerHTML=marks
let dialValue=0,anim
function dial(v,initial=false){
 const goal=finite(v)?v:0
 const start=dialValue,t0=performance.now(),duration=initial||matchMedia('(prefers-reduced-motion:reduce)').matches?0:450
 cancelAnimationFrame(anim)
 function update(t){
  const p=duration?Math.min(1,Math.max(0,(t-t0)/duration)):1
  dialValue=start+(goal-start)*(1-(1-p)**3)
  let idx=labels.findIndex(x=>x>=dialValue)
  let f=idx<0?1:idx===0?0:((idx-1)+(dialValue-labels[idx-1])/(labels[idx]-labels[idx-1]))/(labels.length-1)
  $('needle').setAttribute('transform','translate('+pos(f,146)+')')
  $('lit').setAttribute('d',arc(f))
  $('down').textContent=v===null?'—':mbps(dialValue)
  if(p<1)anim=requestAnimationFrame(update)
 }
 update(t0)
}
const fallback=!!document.querySelector('meta[name="linecheck-fallback"][content="same-origin"]')
const storeKey='linecheck.public.v1:'+location.pathname.replace(/index\.html$/,'')
function load(){
 try{return JSON.parse(localStorage.getItem(storeKey))||{}}catch{return {}}
}
const saved=load()
for(const [id,label] of Object.entries(saved.names||{}))register(id,label)
const data={
 mode:Object.hasOwn(modes,saved.mode)?saved.mode:'quick',
 net:Object.hasOwn(nets,saved.net)?saved.net:'any',
 salt:typeof saved.salt==='string'?saved.salt:crypto.getRandomValues(new Uint32Array(4)).join('-'),
 bindings:Object.create(null),
 records:(Array.isArray(saved.records)?saved.records:[]).filter(r=>
   r&&finite(r.t)&&Object.hasOwn(routes,r.route)&&Array.isArray(r.samples)&&
   Number.isInteger(r.ok)&&r.ok>=0&&r.ok<=r.samples.length&&r.samples.length>0&&r.samples.length<=150&&r.samples.every(n=>n===null||finite(n))&&
   Object.hasOwn(modes,r.mode)&&Object.hasOwn(nets,r.net)&&Object.hasOwn(edges,r.edge)
 ).slice(0,100)
}
for(const [id,b] of Object.entries(saved.bindings||{})){
 if(/^[0-9a-f]{64}$/.test(id)&&isLabel(b?.route))data.bindings[id]={route:b.route,masked:String(b.masked||'')}
}
let current=null,shown=null,visibleIP=false,edge='cf',run=null,observer=null,paused=false,canPersist=true,touched=false
function routeList(){return Object.keys(routes).filter(isLabel)}
function addRoute(name){
 let id=1
 while(isLabel('r'+id))id++
 const key='r'+id
 if(!register(key,name))throw Error('Invalid label')
 return key
}
async function exitKey(ip){
 if(!ip||!crypto.subtle)return ''
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.salt+'|'+ip))
 return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
}
function persist(){
 const names=Object.fromEntries(routeList().map(k=>[k,routes[k].name]))
 try{localStorage.setItem(storeKey,JSON.stringify({...data,names}));canPersist=true}catch{canPersist=false}
 $('storage').hidden=canPersist
}
function identify(p){
 const route=p?.key&&!p.conflict&&data.bindings[p.key]?.route
 return isLabel(route)?route:'other'
}
function status(text='',warn=false){
 $('notice').hidden=!text;$('notice').textContent=text;$('notice').classList.toggle('warn',warn)
}
let pending=null
function samePoint(a,b){return !!a&&!!b&&a.ip===b.ip&&a.conflict===b.conflict&&(!a.seen||!b.seen||a.seen===b.seen)}
function displayed(p){
 if(pendingFor(pending,p))return pending.route
 if(shown&&p&&p.key===shown.key&&!shown.err)return shown.route
 return identify(p)
}
function showAddress(){
 $('addressBox').hidden=!current?.ip
 if(!current?.ip)return
 $('address').querySelector('span').textContent=visibleIP?current.ip:mask(current.ip)
 $('isp').textContent=current.info
 $('isp').title=current.info
}
function showIdentity(){
 const p=current,route=displayed(p),spec=routes[route]
 let name=spec.name,sub='',warn=false,hint='点「一键测速」开始，或先点刷新识别出口。'
 if(!p)name='准备测速'
 else if(p.conflict||!p.ip){
  warn=true
  if(route==='other')name=p.conflict?'出口不一致':'未识别出口'
  hint=p.conflict?'两个检测点的出口不同，请检查网络分流。':'出口无法复核，仍可测试和查看详情。'
 }else if(route==='other'){
  name='新线路'
  hint='测完自动编号，也可以自己命名。'
 }else{
  sub=identify(p)===route?'已记住':'仅本次'
  hint=sub==='已记住'?'已识别出口。切换网络后回到这里再次测试。':'此标记只对本次测速有效。'
  if(p.dual)hint+=' 检测到双栈地址。'
 }
 $('hint').classList.toggle('warn',warn)
 $('bind').disabled=!!run||!!observer
 $('name').style.setProperty('--color',spec.c)
 $('name').innerHTML=esc(name)+(sub?'<small class="tag">'+esc(sub)+'</small>':'')
 $('hint').textContent=hint
 showAddress()
}
function afterLabel(text){
 persist();showIdentity();compare()
 status(text)
}
$('bind').onclick=async()=>{
 if(run||observer)return
 if(!current)await refresh()
 if(!run&&current&&!observer)editLabel({point:current,record:shown&&shown.key===current.key?shown:null})
}
$('address').onclick=()=>{visibleIP=!visibleIP;showAddress()}
const initialPhase=()=>data.mode==='quick'?'约 20 秒 · 流量约 12 MB':'持续采样 5 分钟 · 流量约 12 MB'
function service(id,ok){
 $(id).textContent=ok==null?'待测':ok?'有响应':'未确认'
 $(id).className=ok==null?'':ok?'ok':'warn'
}
function numbers(r={}){
 for(const id of ['latency','jitter','failure','up']){
  $(id).textContent=id==='up'?mbps(r[id]):fixed(r[id],id==='failure'||id==='jitter'?1:0)
 }
}
function clearScreen(){
 shown=null;dial(0,true);numbers();service('chat');service('gemini');$('detail').hidden=true
 $('phase').textContent=initialPhase()
}
function renderLocked(){
 const active=!!run
 document.body.classList.toggle('running',active)
 for(const el of document.querySelectorAll('.seg button,#manage,#sync,#bind,#records,#info,#copy'))el.disabled=active
 $('start').innerHTML=icon(active?'stop':'play')+'<span>'+(active?'停止测试':shown?'重新测速':'一键测速')+'</span>'
 document.querySelector('.progress').hidden=!active
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===data.mode)
 for(const b of document.querySelectorAll('[data-net]'))b.setAttribute('aria-pressed',b.dataset.net===data.net)
}
for(const b of document.querySelectorAll('[data-mode],[data-net]'))b.onclick=()=>{
 if(run)return
 if(b.dataset.mode)data.mode=b.dataset.mode
 else data.net=b.dataset.net
 persist();clearScreen();status();renderLocked();compare()
}
const cf='https://speed.cloudflare.com'
const endpoint=(via,type)=>via==='cf'?cf+'/__'+type:'/measure/'+type
const nonce=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
// Each fetch has its own deadline, and also obeys a shared cancellation signal.
async function request(signal,url,timeout,consume,opts={}){
 if(signal.aborted)return null
 const c=new AbortController(),abort=()=>c.abort(),timer=setTimeout(abort,timeout)
 signal.addEventListener('abort',abort,{once:true})
 try{
  const res=await fetch(url+(url.includes('?')?'&':'?')+'r='+nonce(),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',...opts,signal:c.signal})
  if(!res.ok&&res.type!=='opaque')return null
  const result=await consume(res)
  return c.signal.aborted?null:result
 }catch{return null}finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
}
const json=res=>res.json()
async function lookup(signal,via='cf'){
 const [a,b]=await Promise.all([
  request(signal,'https://api.ipify.org/?format=json',3800,json),
  request(signal,via==='cf'?cf+'/meta':'/measure/meta',3800,json)
 ])
 let meta=b
 if(!validIP(b?.clientIp)&&via==='cf'){
  const trace=await request(signal,cf+'/cdn-cgi/trace',2300,r=>r.text())
  const obj=Object.fromEntries((trace||'').trim().split('\n').map(line=>line.split('=')))
  if(validIP(obj.ip))meta={clientIp:obj.ip,country:obj.loc,colo:obj.colo}
 }
 const point=unify(a?.ip,meta,via)
 point.key=await exitKey(point.ip)
 return point
}
async function refresh(){
 if(run||document.hidden)return
 touched=true
 observer?.abort()
 const task=observer=new AbortController()
 document.querySelector('.exit').classList.add('busy')
 $('sync').disabled=true;$('bind').disabled=true
 $('hint').textContent='正在复核当前出口…'
 try{
  const next=await lookup(task.signal)
  if(task.signal.aborted||run)return
  if(current&&(!samePoint(current,next)||shown?.err&&shown.key!==next.key)){
   pending=null
   clearScreen();status();visibleIP=false
  }
  current=next;renderLocked();showIdentity()
 }finally{
  if(task===observer){observer=null;document.querySelector('.exit').classList.remove('busy');$('sync').disabled=!!run;$('bind').disabled=!!run}
 }
}
$('sync').onclick=refresh

function wait(signal,ms){
 return new Promise(resolve=>{
  if(signal.aborted||ms<=0)return resolve()
  const timer=setTimeout(done,ms)
  function done(){clearTimeout(timer);signal.removeEventListener('abort',done);resolve()}
  signal.addEventListener('abort',done,{once:true})
 })
}
const down=(signal,via,size,limit)=>request(signal,endpoint(via,'down')+'?bytes='+size,limit,async res=>(await res.arrayBuffer()).byteLength===size)
async function ping(signal,via){
 const start=performance.now()
 return await down(signal,via,1000,4000)?Math.max(1,Math.round(performance.now()-start)):null
}
async function download(signal,via,n){
 const start=performance.now()
 const ok=await Promise.all(Array.from({length:n},()=>down(signal,via,5000000/n,19500)))
 if(!ok.every(Boolean))return null
 return 40000/Math.max(1,performance.now()-start)
}
async function upload(signal,via){
 const bytes=new Uint8Array(2000000)
 for(let i=0;i<bytes.length;i+=65536)crypto.getRandomValues(bytes.subarray(i,i+65536))
 const start=performance.now()
 const ok=await request(signal,endpoint(via,'up'),20000,async res=>{
  if(via==='site')return (await res.json()).bytes===bytes.length
  await res.arrayBuffer()
  return !res.redirected
 },{method:'POST',body:bytes,redirect:'error'})
 return ok?16000/Math.max(1,performance.now()-start):null
}
async function services(signal){
 const check=async url=>!!(await request(signal,url,5000,()=>true,{mode:'no-cors'}))
 const dnsStart=performance.now()
 const dnsProbe=request(signal,'https://dns.google/resolve?name=example.com&type=A',4000,json).then(v=>v?.Status===0?Math.round(performance.now()-dnsStart):null)
 const [chat,gemini,dns]=await Promise.all([check('https://chatgpt.com/favicon.ico'),check('https://gemini.google.com/favicon.ico'),dnsProbe])
 if(!signal.aborted){service('chat',chat);service('gemini',gemini)}
 return {chat,gemini,dns}
}
function phase(text,n){
 $('phase').textContent=text
 document.querySelector('.progress div').style.width=n+'%'
}
function ensure(signal){if(signal.aborted)throw new DOMException('Stopped','AbortError')}
async function measure(){
 if(run||document.hidden)return
 touched=true
 observer?.abort();observer=null;paused=false
 document.querySelector('.exit').classList.remove('busy')
 const job=run=new AbortController(),s=job.signal
 let lock
 const mode=data.mode,net=data.net,long=mode==='long'
 clearScreen();status();renderLocked();compare()
 phase('正在识别出口并选择测速点…',2)
 $('hint').textContent='正在重新核对出口…'
 try{
  if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{if(s.aborted||run!==job)l.release().catch(()=>{});else lock=l}).catch(()=>{})
  let [point,warm]=await Promise.all([lookup(s),ping(s,'cf')])
  ensure(s)
  let via='cf'
  if(fallback&&!finite(warm)){
   phase('正在连接本站备用测速点…',4);via='site'
   ;[point,warm]=await Promise.all([lookup(s,via),ping(s,via)])
   ensure(s)
  }
  if(point.ip!==current?.ip)visibleIP=false
  if(pending&&!pendingFor(pending,point)){
   pending=null
   status('出口已经改变，本轮已重新识别。')
  }
  current=point;showIdentity()
  if(!finite(warm)){
   $('phase').textContent='未能连接测速点'
   status('测速服务未响应。请检查网络或浏览器内容拦截设置后重试。未生成成绩。',true)
   return
  }
  edge=via;compare()
  const record={t:Date.now(),mode,net,edge:via,key:point.key,masked:mask(point.ip),colo:point.colo,warm,samples:[],route:identify(point)}
  const label=pendingFor(pending,point)
  if(label)relabel(record,label)
  const points=[point],duration=long?300000:12000,pace=long?2000:1000,start=performance.now()
  let checkAt=60000
  while(performance.now()-start<duration && record.samples.length<duration/pace){
   ensure(s)
   const before=performance.now(),elapsed=before-start,left=Math.ceil((duration-elapsed)/1000)
   const time=long?Math.floor(left/60)+' 分 '+left%60+' 秒':left+' 秒'
   phase('稳定性采样 · 剩余 '+time,7+(long?81:52)*elapsed/duration)
   const ms=await ping(s,via);ensure(s)
   record.samples.push(ms)
   Object.assign(record,stats(record.samples));numbers(record)
   if(record.samples.length===4&&record.ok===0){
    $('phase').textContent='测速中断'
    status('连续 4 次请求失败，请确认节点仍可用后重试。本轮未计分。',true)
    return
   }
   if(long&&elapsed>=checkAt){
    points.push(await lookup(s,via));ensure(s);checkAt+=60000
   }
   await wait(s,Math.min(before+pace,start+duration)-performance.now())
  }
  ensure(s)
  phase('正在测单请求下载速度…',long?89:61)
  record.one=await download(s,via,1);ensure(s);dial(record.one)
  phase('正在测并发下载速度…',long?92:73)
  record.four=await download(s,via,4);ensure(s);dial(record.four??record.one)
  phase('正在测上传速度…',long?95:84)
  record.up=await upload(s,via);ensure(s);numbers(record)
  phase('正在复核出口和网站响应…',98)
  const [last,sites]=await Promise.all([lookup(s,via),services(s)])
  ensure(s)
  points.push(last)
  Object.assign(record,sites,{checks:points.length,err:verify(points),elapsed:Math.round((Date.now()-record.t)/1000)})
  if(!record.err&&record.route==='other'){
   record.route=addRoute(nextName())
   if(point.key)data.bindings[point.key]={route:record.route,masked:record.masked}
  }
  if(point.ip!==last.ip)visibleIP=false
  pending=null
  current=last
  shown=record
  data.records=[record,...data.records].slice(0,100)
  persist();showIdentity();compare()
  $('detail').hidden=false
  const issue=reason(record)
  $('phase').textContent=edges[via]+' · '+(canPersist?'已保存':'本页暂存')+' · '+record.elapsed+' 秒'
  if(record.err)status(record.err+'，本轮已保留，不参与排名。请核对节点后重试。',true)
  else if(!finite(record.four)||!finite(record.one)||!finite(record.up))status('部分传输未完成，本轮未计分。'+(!finite(record.four)&&finite(record.one)?'仪表显示单请求下载速度。':'')+'可在本次详情中查看。',true)
  else if(record.route==='other')status('已存档，可在详情里标记线路。')
  else if(issue)status(issue+'，本轮未计分。',true)
  else status()
 }catch(error){
  clearScreen()
  status(s.aborted?(paused?'页面切到后台，已停止测速。请保持前台重新测试。':'已停止，本轮未加入历史。'):'测速未完成，请重新加载页面后再试。',!s.aborted)
 }finally{
  lock?.release().catch(()=>{})
  run=null;renderLocked();showIdentity();compare()
 }
}
$('start').onclick=()=>run?run.abort():measure()
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){observer?.abort();if(run){paused=true;run.abort()}}
 else if(!run&&touched){refresh();compare()}
})
window.addEventListener('pageshow',e=>{if(e.persisted&&!run&&touched)refresh()})
window.addEventListener('online',()=>{if(!run&&touched)refresh()})
window.addEventListener('pagehide',()=>{observer?.abort();if(run){paused=true;run.abort()}})
const columns=[['four','下载','Mbps',mbps],['up','上传','Mbps',mbps],['latency','延迟','ms',x=>fixed(x)],['jitter','抖动','ms',x=>fixed(x,1)],['failure','失败率','%',x=>fixed(x,1)]]
const routeMark=route=>'<span style="--color:'+routes[route].c+'" class="routeicon">'+svg(routes[route].icon)+'</span>'
function currentTable(){
 const record=data.records.find(r=>r.mode===data.mode&&r.net===data.net)
 if(!run)edge=record?.edge||'cf'
 return ranking(data.records,data.mode,data.net,edge)
}
function compare(){
 const {rows,good,shared}=currentTable()
 const header='<div class="tr head"><span>线路</span>'+columns.map(([,label,unit])=>'<span>'+label+'<em>'+unit+'</em></span>').join('')+'<span>综合分</span></div>'
 const row=({route,r,points})=>{
  const item=routes[route],best=!shared&&good.length>=2&&good[0].points===points
  let name='<span class="rowname" style="--color:'+item.c+'">'+icon(item.icon)+'<span>'+esc(item.name)+'</span><small>'+(r?.manual?'手动':'')+'</small></span>'
  let cells=columns.map(([key,label,unit,fmt])=>{
   const values=good.map(x=>x.r[key])
   const win=!shared&&good.length>=2&&finite(points)&&r[key]===(unit==='Mbps'?Math.max:Math.min)(...values)&&new Set(values).size>1
   return '<span class="'+(!finite(r?.[key])?'dash':win?'good':'')+'" data-title="'+label+(unit==='ms'?' ms':unit==='%'?' %':'')+'">'+fmt(r?.[key])+'</span>'
  }).join('')
  const final='<span class="score '+(best?'good':!finite(points)?'dash':'')+'">'+(points??(r?'未计分':'待测'))+'</span>'
  return (r?'<button class="tr" data-detail="'+r.t+'" '+(run?'disabled':'')+'>':'<div class="tr">')+name+cells+final+(r?'</button>':'</div>')
 }
 $('table').innerHTML=rows.length?header+rows.map(row).join(''):''
 $('insight').textContent=shared?'不同标记测到了同一个出口，请核对网络和线路标记。':insight(good)
 $('insight').classList.toggle('warn',shared)
 $('scope').textContent='近 30 分钟 · '+modes[data.mode]+' · '+edges[edge]+' · 网速 Mbps'
 $('copy').hidden=!rows.some(x=>x.r)
}
async function copy(text,b){
 const previous=b.innerHTML
 try{await navigator.clipboard.writeText(text);b.textContent='已复制';setTimeout(()=>b.innerHTML=previous,1600)}
 catch{open('复制测试结果','<p>长按文字，选择复制。</p><textarea readonly>'+esc(text)+'</textarea>');$('body').querySelector('textarea').select()}
}
$('copy').onclick=()=>{
 const {rows,shared}=currentTable()
 if(rows.length)copy((shared?'注意：有线路共用同一出口。\n':'')+anonymousReport(rows.map(x=>x.r)),$('copy'))
}
$('detail').onclick=()=>shown&&detail(shown)
$('table').onclick=e=>openRecord(e)
function openRecord(e){
 const t=e.target.closest('[data-detail]')?.dataset.detail
 const r=data.records.find(r=>r.t===Number(t))
 if(r&&!run)detail(r)
}
function open(title,html){
 $('modalTitle').textContent=title
 $('body').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal')&&(e.clientX<e.target.getBoundingClientRect().left||e.clientX>e.target.getBoundingClientRect().right||e.clientY<e.target.getBoundingClientRect().top||e.clientY>e.target.getBoundingClientRect().bottom))$('modal').close()}
$('info').onclick=()=>open('测速说明',$('instructions').innerHTML)

function row(k,v){return '<div class="dialogrow compact"><span>'+esc(k)+'</span><span>'+esc(v)+'</span></div>'}
function detail(r){
 const peak=Math.max(1,...r.samples.filter(finite)),w=440/r.samples.length
 const plot='<svg class="plot" role="img" aria-label="各次响应耗时" viewBox="0 0 440 90" preserveAspectRatio="none">'+r.samples.map((ms,i)=>{
  const h=ms===null?87:Math.max(2,ms/peak*86)
  return '<rect x="'+(i*w+.5)+'" y="'+(90-h)+'" height="'+h+'" width="'+Math.max(1,w-1)+'" rx="1.2" fill="'+(ms==null?'#ff948d':'#49dbbe')+'"><title>'+(ms==null?'失败':ms+' ms')+'</title></rect>'
 }).join('')+'</svg>'
 const issue=reason(r)
 open(routes[r.route].name+' · 测试详情','<p>'+timeLabel(r.t)+' 北京时间 · '+nets[r.net]+' · '+modes[r.mode]+'<br>'+edges[r.edge]+(r.colo?' '+esc(r.colo):'')+' · '+esc(r.masked)+' · ' +esc(r.checks)+' 次出口检测</p>'+
 '<div class="editrow"><h3 class="'+(issue?'warn':'good')+'">'+(issue?esc(issue)+'，未计分':'综合得分 '+score(r)+' / 100')+'</h3><button class="action" id="editRecord">'+icon('pencil')+'修改标记</button></div>'+plot+
 '<p>成功 '+r.ok+' / '+r.samples.length+' 次 · 最高 '+(r.ok?peak+' ms':'—')+' · 红色为失败</p>'+
 row('并发下载换算',finite(r.four)?fixed(r.four/8,2)+' MB/s':'未完成')+row('单请求下载',finite(r.one)?mbps(r.one)+' Mbps':'未完成')+
 columns.map(([key,name,unit,fmt])=>row(key==='four'?'四并发下载':name,finite(r[key])?fmt(r[key])+' '+unit:'未完成')).join('')+
 row('P95 响应耗时',fixed(r.p95)+' ms')+row('Google DNS 请求',finite(r.dns)?fixed(r.dns)+' ms':'未确认')+row('ChatGPT',r.chat?'有响应':'未确认')+row('Gemini',r.gemini?'有响应':'未确认')+
 (r.info?'<p>'+esc(r.info)+'</p>':'')+
 '<div class="tools"><button class="action" id="clip">'+icon('copy')+'匿名复制</button><button class="action" id="backlog">所有记录</button><button class="danger" id="remove">删除本次</button></div>')
 $('editRecord').onclick=()=>editLabel({record:r,history:true})
 $('clip').onclick=()=>copy(anonymousReport([r]),$('clip'))
 $('backlog').onclick=records
 $('remove').onclick=()=>{
  if(!confirm('删除这一次测速记录？'))return
  data.records=data.records.filter(d=>d.t!==r.t)
  if(r===shown){clearScreen();renderLocked();showIdentity();status()}
  persist();compare();records()
 }
}
function records(){
 const items=data.records.map(r=>'<button class="dialogrow" data-detail="'+r.t+'"><span class="entry">'+routeMark(r.route)+'<span>'+esc(routes[r.route].name)+(r.manual?' · 手动':'')+' · '+(score(r)===null?'未计分':score(r)+' 分')+'<small>'+timeLabel(r.t).slice(0,-3)+' · '+nets[r.net]+' · '+(r.mode==='long'?'5 分钟':'快速')+'</small></span></span><span>'+mbps(r.four)+' Mbps<small>'+fixed(r.latency)+' ms</small></span></button>').join('')
 open('历史记录','<p>北京时间 · 在本浏览器保存最近 100 条。点击记录可改标记、查看采样图或匿名复制。</p>'+(items||'<h3>还没有测速记录</h3><p>完成一次测速后，成绩会出现在这里。</p>')+
 (items?'<button class="danger" id="wipe">清除测速记录</button>':''))
 if($('wipe'))$('wipe').onclick=()=>{
  if(!confirm('清除本浏览器的测速记录？已记住的出口仍会保留。'))return
  data.records=[];pending=null
  persist();clearScreen();renderLocked();showIdentity();status();compare();records()
 }
}
$('records').onclick=records
$('body').onclick=openRecord
function editLabel({point=null,record=null,history=false,address=''}={}){
 if(run)return
 const key=address||point?.key||''
 const rememberAllowed=!!(key&&!point?.conflict&&!record?.err&&!history)
 const selected=record?.route||(address?data.bindings[key]?.route:displayed(point))
 const title=history?'修改历史标记':address?'修改已记住的出口':record?'标记本次结果':'标记当前线路'
 const labels=routeList().map(k=>'<button class="pick" data-label="'+k+'" aria-pressed="'+(selected===k)+'"><span class="entry">'+routeMark(k)+esc(routes[k].name)+'</span></button>').join('')
 const description=address?'以后在相同出口使用此标记。':history?'只改这一条成绩。':'输入新名称，或从已有线路中选择。切换网络请在系统或代理客户端操作。'
 const restore=record?.manual?'恢复原始标记':!record&&!address&&pending?'取消临时标记':''
 open(title,'<p>'+description+'</p><label>线路名称<input type="text" id="custom" maxlength="24" autocomplete="off" placeholder="例如 家庭宽带"></label>'+
  (labels?'<div class="choices">'+labels+'</div>':'')+
  (rememberAllowed&&!address?'<label class="remember"><input type="checkbox" id="rememberIP" checked>记住这个出口</label>':'')+
  '<p id="scopeHint" role="status" class="fine"></p><div class="buttons">'+(restore?'<button class="undo" id="undoMark">'+restore+'</button>':'')+'<button class="save" id="saveMark">保存标记</button></div>')
 const input=$('custom')
 input.value=isLabel(selected)?routes[selected].name:''
 function finish(message){
  afterLabel(message)
  if(history)detail(record)
  else if(address)manager()
  else $('modal').close()
 }
 function redraw(){
  const name=cleanLabel(input.value)
  $('saveMark').disabled=!name
  for(const el of $('body').querySelectorAll('[data-label]'))el.setAttribute('aria-pressed',String(routes[el.dataset.label].name===name))
  $('scopeHint').textContent=record?.err?'出口复核失败，改名后仍不计分。':history||address?'':$('rememberIP')?.checked?'存入本机，以后自动识别相同出口。':'只标记本轮，已保存的对应关系不变。'
 }
 for(const b of $('body').querySelectorAll('[data-label]'))b.onclick=()=>{input.value=routes[b.dataset.label].name;redraw()}
 if($('rememberIP'))$('rememberIP').onchange=redraw
 input.oninput=redraw
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('saveMark').click()}
 if($('undoMark'))$('undoMark').onclick=()=>{
  if(record)undoLabel(record)
  else pending=null
  finish('已恢复原始标记。')
 }
 $('saveMark').onclick=()=>{
  const name=cleanLabel(input.value)
  if(run||!name)return
  if(point&&(!samePoint(current,point)||observer||record&&record!==shown)){
   $('scopeHint').textContent='出口已改变，请关闭后重新选择。'
   return
  }
  const k=routeList().find(k=>routes[k].name===name)||addRoute(name)
  const permanent=rememberAllowed&&(address||$('rememberIP')?.checked)
  if(permanent)data.bindings[key]={route:k,masked:address?data.bindings[key].masked:mask(point.ip)}
  if(record)relabel(record,k)
  if(!history&&!address)pending=record||permanent?null:{ip:point.ip,seen:point.seen,route:k}
  if(address&&current?.key===key)pending=null
  finish('已标为 '+name+'。'+(record?.err?'该记录未计分。':''))
 }
 redraw()
}
function manager(){
 const keys=Object.keys(data.bindings)
 const listing=keys.map((key,i)=>{
  const {route,masked}=data.bindings[key]
  return '<div class="exit-row"><button class="dialogrow" data-change="'+i+'"><span>'+esc(routes[route].name)+'<small>'+esc(masked)+'</small></span>'+icon('pencil')+'</button><button class="undo" data-forget="'+i+'">忘记</button></div>'
 }).join('')
 const names=routeList().map(k=>'<div class="exit-row"><button class="dialogrow" data-rename="'+k+'"><span class="entry">'+routeMark(k)+esc(routes[k].name)+'</span>'+icon('pencil')+'</button><button class="undo" data-delete="'+k+'">移除</button></div>').join('')
 open('管理标记','<h3>已记住的出口</h3>'+(listing||'<p>测速或手动标记后，会在这里列出出口。</p>')+
  '<p class="fine">点一行可以重新分配出口。忘记后不会影响历史成绩。</p>'+
  (names?'<h3>线路名称</h3><p class="fine">统一改名会同步更新这条线路的历史标记。</p>'+names:'')+
  '<button id="resetAll" class="danger">清除本页所有本地数据</button>')
 for(const b of $('body').querySelectorAll('[data-change]'))b.onclick=()=>editLabel({address:keys[Number(b.dataset.change)]})
 for(const b of $('body').querySelectorAll('[data-forget]'))b.onclick=()=>{
  delete data.bindings[keys[Number(b.dataset.forget)]]
  afterLabel('已忘记出口，历史成绩保留。');manager()
 }
 for(const b of $('body').querySelectorAll('[data-rename]'))b.onclick=()=>{
  const id=b.dataset.rename
  const name=cleanLabel(prompt('新线路名称（最多 24 个字符）',routes[id].name))
  if(!name||name===routes[id].name)return
  if(routeList().some(k=>routes[k].name===name)){alert('已有同名线路');return}
  register(id,name);afterLabel('已更新线路名称。');manager()
 }
 for(const b of $('body').querySelectorAll('[data-delete]'))b.onclick=()=>{
  const id=b.dataset.delete
  if(!confirm('移除这条线路及其出口标记？原测速记录将保留为待标记。'))return
  for(const key of keys)if(data.bindings[key]?.route===id)delete data.bindings[key]
  for(const r of data.records){
   if(r.route===id){r.route='other';delete r.originalRoute;delete r.manual}
   if(r.originalRoute===id)r.originalRoute='other'
  }
  if(pending?.route===id)pending=null
  delete routes[id];afterLabel('已移除线路。');manager()
 }
 $('resetAll').onclick=()=>{
  if(!confirm('清除当前页面的历史记录、线路名和已记住的出口？此操作无法撤销。'))return
  try{localStorage.removeItem(storeKey);location.reload()}catch{alert('未能清除，请检查浏览器的存储权限。')}
 }
}
$('manage').onclick=manager
clearScreen();showIdentity();renderLocked();compare()
setInterval(()=>{if(!document.hidden&&!run)compare()},30000)
