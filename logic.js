// User labels are local to this deployment. IDs never contain names or IPs.
export const modes={quick:"快速测试",long:"5 分钟稳定性"}
export const nets={any:"未分组",wifi:"Wi-Fi",cell:"蜂窝"}
export const edges={cf:"Cloudflare",site:"本站"}
export const routes=Object.create(null)
routes.other={name:"待标记",c:"var(--muted)",icon:"route"}
const palette=["var(--accent)","var(--blue)","var(--violet)","var(--amber)","#ff91bd"]
export function cleanLabel(text) {
 return typeof text==='string'?Array.from(text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,24).join(''):''
}
export const isLabel=k=>typeof k==='string'&&k!=='other'&&Object.hasOwn(routes,k)
export function register(id,label){
 const name=cleanLabel(label)
 if(!/^r[1-9]\d{0,6}$/.test(id)||!name)return false
 const n=Number(id.slice(1))-1
 routes[id]={name,c:palette[n%palette.length],icon:['route','server','cloud'][n%3]}
 return true
}
export function nextName(){
 const names=new Set(Object.values(routes).map(r=>r.name))
 for(let i=1;;i++)if(!names.has('线路 '+i))return '线路 '+i
}
export const finite=Number.isFinite
export const fixed=(x,n=0)=>finite(x)?x.toFixed(n):"—"
export const mbps=x=>fixed(x,x>=100?1:2)
export const timeLabel=t=>new Date(t+28800000).toISOString().slice(5,19).replace("T"," ")
export const mask=ip=>!ip?"未知":ip.includes(":")?ip.split(":")[0]+":••••:"+ip.split(":").pop():ip.split(".")[0]+".•••.•••."+ip.split(".").pop()
export const esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]))
export function validIP(ip){
 if(typeof ip!=="string" || ip.length>45)return ""
 ip=ip.trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/,"")
 if(ip.includes(":")){
  try{let canonical=new URL("https://["+ip+"]/").hostname.slice(1,-1)
   return /^[23][\da-f]{3}:/.test(canonical)?canonical:""
  }catch{return ""}
 }
 if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip))return ""
 const [a,b,...rest]=ip.split(".").map(Number)
 if([a,b,...rest].some(x=>x>255)||a===0||a===127||a===10||a>=224||(a===192&&b===168)||(a===172&&b>=16&&b<32)||(a===169&&b===254)||(a===100&&b>=64&&b<128))return ""
 return [a,b,...rest].join(".")
}
export function unify(ip4,meta,via){
 const v4=validIP(ip4),seen=validIP(meta?.clientIp)
 const dual=!!(v4&&seen?.includes(":"))
 const conflict=!!(v4&&seen&&v4!==seen&&!dual)
 const info=[meta?.asn&&"AS"+String(meta.asn).replace(/^AS/i,""),meta?.asOrganization,meta?.city||meta?.country].filter(Boolean).join(" · ").slice(0,135)
 return {ip:v4||seen,seen,ip4:v4,conflict,dual,via,info:seen?info:"",country:seen?meta?.country:"",colo:seen?String(meta?.colo||"").slice(0,8):""}
}
// Require consistent observations from the same endpoints across the test.
export function verify(points){
 if(points.length<2||points.some(p=>!p?.ip))return "出口未能完整复核"
 if(points.some(p=>p.conflict))return "两个检测点看到的出口不同"
 for(const k of ['ip','seen','ip4']){
  const values=new Set(points.map(p=>p[k]).filter(Boolean))
  if(values.size>1)return "测试中出口发生变化"
 }
 if(!['ip4','seen'].some(k=>points.every(p=>p[k])))return "出口未能完整复核"
 return ""
}
export function pendingFor(choice,point){
 if(!choice||!isLabel(choice.route)||!point)return null
 if(choice.ip&&point.ip&&choice.ip!==point.ip)return null
 if(choice.seen&&point.seen&&choice.seen!==point.seen)return null
 return choice.route
}
export function relabel(record,route){
 if(!isLabel(route))return false
 if(!Object.hasOwn(record,"originalRoute"))record.originalRoute=record.route
 record.route=route
 record.manual=true
 return true
}
export function undoLabel(record){
 if(!record.manual||!Object.hasOwn(routes,record.originalRoute))return false
 record.route=record.originalRoute
 delete record.originalRoute
 delete record.manual
 return true
}
export const median=xs=>{
 const a=xs.filter(finite).sort((a,b)=>a-b),n=a.length
 return n?(a[(n-1)>>1]+a[n>>1])/2:null
}
export function stats(samples){
 const a=samples.filter(finite).sort((a,b)=>a-b)
 const diff=samples.slice(1).map((x,i)=>finite(x)&&finite(samples[i])?Math.abs(x-samples[i]):null)
 return {ok:a.length,latency:median(a),jitter:median(diff),p95:a[Math.ceil(a.length*.95)-1]??null,failure:samples.length?(samples.length-a.length)*100/samples.length:null}
}
export function reason(r){
 if(r.err)return r.err
 if(!isLabel(r.route))return "线路待确认"
 if(r.ok<(r.mode==="long"?60:8)||![r.latency,r.jitter,r.failure].every(finite))return "有效延迟样本不足"
 if(![r.one,r.four,r.up].every(finite))return "测速数据不完整"
 return ""
}
export function score(r){
 if(reason(r))return null
 const ratio=(x,limit)=>Math.min(1,Math.max(0,x/limit))
 return Math.round(35*(1-ratio(r.failure,10))+20*(1-ratio(r.latency,500))+20*(1-ratio(r.jitter,100))+15*ratio(r.four,30)+10*ratio(r.up,10))
}
export function ranking(records,mode,net,edge,now=Date.now()){
 const recent=records.filter(r=>r.net===net&&r.mode===mode&&r.edge===edge&&r.t>=now-1800000&&r.t<=now+1000)
 const latest=new Map()
 for(const r of recent){
  if(!isLabel(r.route))continue
  if(!latest.has(r.route)||latest.get(r.route).t<r.t)latest.set(r.route,r)
 }
 const rows=Array.from(latest,([route,r])=>({route,r,points:score(r)}))
   .sort((a,b)=>(b.points??-1)-(a.points??-1))
 const good=rows.filter(x=>finite(x.points))
 const keys=good.map(x=>x.r.key).filter(Boolean)
 return {rows,good,shared:keys.length>new Set(keys).size}
}
export function insight(good){
 if(good.length===0)return "测完第一条线路，再切换网络或节点。这里会列出最近 30 分钟的对比结果。"
 if(good.length===1)return routes[good[0].route].name+" 已测好。切换到另一条线路，再测一次即可对比。"
 const [a,b]=good,A=routes[a.route].name,B=routes[b.route].name
 if(a.points===b.points)return A+" 和 "+B+(good[2]?.points===a.points?"、"+routes[good[2].route].name:"")+" 综合得分持平。"
 let parts=[[b.r.failure-a.r.failure,3.5,"请求失败率低 ",1," 个百分点"],[b.r.jitter-a.r.jitter,.2,"抖动低 ",1," ms"],[b.r.latency-a.r.latency,.04,"延迟低 ",0," ms"],[a.r.four-b.r.four,.5,"下载快 ",2," Mbps"],[a.r.up-b.r.up,1,"上传快 ",2," Mbps"]]
 const best=parts.filter(x=>x[0]>0).sort((a,b)=>b[0]*b[1]-a[0]*a[1])[0]
 return A+" 本组领先"+(best?"，比 "+B+" "+best[2]+fixed(best[0],best[3])+best[4]:"")+"。"
}

// Whitelist the exported fields. Do not include labels, addresses or timestamps.
export function anonymousReport(records){
 return records.map((r,i)=>{
  const optional=(v,unit,n=0)=>finite(v)?fixed(v,n)+unit:'未完成'
  const ok=score(r)
  return [
   '线路 '+(i+1)+' · '+(modes[r.mode]||'测试')+' / '+(nets[r.net]||'未分组')+' / '+(edges[r.edge]||'测速点'),
   '下载 '+optional(r.four,' Mbps',2)+'，上传 '+optional(r.up,' Mbps',2),
   '延迟 '+optional(r.latency,' ms')+'，抖动 '+optional(r.jitter,' ms',1)+'，失败率 '+optional(r.failure,'%',1),
   '采样 '+r.ok+'/'+r.samples.length+' · '+(ok===null?'未计分':'参考分 '+ok+'/100')
  ].join('\n')
 }).join('\n\n')
}
