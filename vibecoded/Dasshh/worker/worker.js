// Cloudflare Worker: proxy between plan.sh and NVIDIA. Keeps the key off the page.
// Secret: NVIDIA_KEY. Vars: ORIGIN (your site, e.g. https://you.github.io), FB_KEY (Firebase web apiKey), MODEL (optional).
const hits=new Map();
export default{async fetch(req,env){
const h={"Access-Control-Allow-Origin":env.ORIGIN,"Access-Control-Allow-Headers":"Authorization,Content-Type","Access-Control-Allow-Methods":"POST",Vary:"Origin"};
const out=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...h,"Content-Type":"application/json"}});
if(req.method=="OPTIONS")return new Response(null,{headers:h});
if(req.method!="POST"||req.headers.get("Origin")!=env.ORIGIN)return out({error:"forbidden"},403);
const a=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+env.FB_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:(req.headers.get("Authorization")||"").slice(7)})});
const u=a.ok&&(await a.json()).users?.[0];if(!u)return out({error:"sign in required"},401);
const now=Date.now(),l=(hits.get(u.localId)||[]).filter(t=>now-t<6e4);if(l.length>=15)return out({error:"slow down"},429);l.push(now);hits.set(u.localId,l);
let b;try{b=await req.json()}catch{return out({error:"bad request"},400)}
const m=(Array.isArray(b.messages)?b.messages:[]).slice(-10).filter(x=>x&&(x.role=="user"||x.role=="assistant")).map(x=>({role:x.role,content:String(x.content).slice(0,6000)}));
if(!m.length)return out({error:"empty"},400);
const sys=b.ctx?"You are a concise, encouraging study coach inside the plan.sh app. Keep replies under 150 words unless asked for a plan. User context: "+String(b.ctx).slice(0,1500):"Follow the user's instructions exactly and output only what is asked.";
const r=await fetch("https://integrate.api.nvidia.com/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+env.NVIDIA_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.MODEL||"meta/llama-3.1-70b-instruct",messages:[{role:"system",content:sys},...m],max_tokens:Math.min(+b.max||800,3000)+1500,chat_template_kwargs:{enable_thinking:false},temperature:.6})});
if(!r.ok)return out({error:"AI error "+r.status},502);
const j=await r.json();return out({text:j.choices?.[0]?.message?.content||""})}}
