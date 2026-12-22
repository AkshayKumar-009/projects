const assert=require("assert"),http=require("http"),signIn=require("../desktop/auth");
const c={client_id:"id",client_secret:"s"};
const hit=u=>new Promise(r=>http.get(u,x=>{x.resume();x.on("end",()=>r(x.statusCode))}));
const post=ok=>async()=>({ok,json:async()=>ok?{id_token:"I",access_token:"A"}:{error:"invalid_grant"}});
const browser=q=>async url=>{const p=new URL(url).searchParams,to=p.get("redirect_uri");
 assert.strictEqual(await hit(to+"/?state=wrong&code=x"),404);await hit(to+"/?state="+p.get("state")+q)};
(async()=>{
 assert.deepStrictEqual(await signIn(c,browser("&code=x"),post(true)),{idToken:"I",accessToken:"A"});
 await assert.rejects(signIn(c,browser("&error=access_denied"),post(true)),/access_denied/);
 await assert.rejects(signIn(c,browser("&code=x"),post(false)),/invalid_grant/);
 await assert.rejects(signIn(c,()=>{},post(true),50),/timed out/);
 console.log("auth: 4 passed");
})();
