// Google sign-in in the system browser (OAuth loopback + PKCE).
const http=require("http"),crypto=require("crypto");
const b64=b=>b.toString("base64url");
let cancel=null;
module.exports=function signIn(c,open,post=fetch,ms=300000){
 if(cancel)cancel();
 return new Promise((ok,no)=>{
  const ver=b64(crypto.randomBytes(32)),state=b64(crypto.randomBytes(16));
  let redirect,used=false;
  const srv=http.createServer(async(q,res)=>{
   const u=new URL(q.url,redirect);
   if(used||u.pathname!=="/"||u.searchParams.get("state")!==state){res.writeHead(404);return res.end()}
   used=true;
   const reply=t=>{res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8",Connection:"close"});res.end(t)};
   try{
    const code=u.searchParams.get("code");
    if(!code)throw new Error(u.searchParams.get("error")||"no code");
    const r=await post("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({code,client_id:c.client_id,client_secret:c.client_secret,code_verifier:ver,redirect_uri:redirect,grant_type:"authorization_code"})});
    const j=await r.json();
    if(!r.ok||!j.id_token)throw new Error(j.error_description||j.error||"token exchange failed");
    reply("Signed in. You can close this tab and go back to dash.");done(ok,{idToken:j.id_token,accessToken:j.access_token});
   }catch(e){reply("Sign-in failed. Go back to dash and try again.");done(no,e)}
  });
  const t=setTimeout(()=>done(no,new Error("sign-in timed out")),ms);
  function done(f,v){clearTimeout(t);srv.close();cancel=null;f(v)}
  cancel=()=>done(no,new Error("sign-in restarted"));
  srv.on("error",e=>done(no,e));
  srv.listen(0,"127.0.0.1",()=>{
   redirect="http://127.0.0.1:"+srv.address().port;
   open("https://accounts.google.com/o/oauth2/v2/auth?"+new URLSearchParams({client_id:c.client_id,redirect_uri:redirect,response_type:"code",scope:"openid email profile",state,code_challenge:b64(crypto.createHash("sha256").update(ver).digest()),code_challenge_method:"S256",prompt:"select_account"}));
  });
 });
};
