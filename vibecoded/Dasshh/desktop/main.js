const {app,BrowserWindow,shell,ipcMain}=require("electron"),signIn=require("./auth"),http=require("http"),fs=require("fs"),path=require("path");
// Fixed port: saved data belongs to this origin, so never change it.
const PORT=47615,ROOT=app.isPackaged?path.join(process.resourcesPath,"public"):path.join(__dirname,"../public");
const TYPES={".html":"text/html",".js":"text/javascript",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".woff2":"font/woff2"};
if(!app.requestSingleInstanceLock())app.quit();else app.whenReady().then(()=>{
 const srv=http.createServer((q,res)=>{let p=path.join(ROOT,path.normalize(q.url.split("?")[0]));if(p.endsWith(path.sep))p+="index.html";
  fs.readFile(p,(e,d)=>{res.writeHead(e?404:200,{"Content-Type":TYPES[path.extname(p)]||"application/octet-stream"});res.end(e?"":d)})});
 srv.on("error",e=>{require("electron").dialog.showErrorBox("dash","Port "+PORT+" is in use.");app.quit()});
 srv.listen(PORT,"127.0.0.1",()=>{
  app.userAgentFallback=app.userAgentFallback.replace(/ (Electron|dash[\w-]*)\/\S+/g,"");
  const w=new BrowserWindow({width:420,height:820,autoHideMenuBar:true,backgroundColor:"#07090b",webPreferences:{preload:path.join(__dirname,"preload.js")}});
  ipcMain.handle("google-sign-in",async e=>{
   if(new URL(e.senderFrame.url).origin!=="http://localhost:"+PORT)throw new Error("not allowed");
   let c;try{c=require("./oauth.json").installed}catch(x){throw new Error("desktop/oauth.json was missing at build time")}
   const r=await signIn(c,u=>shell.openExternal(u));w.restore();w.focus();return r});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\/(dasshh\.firebaseapp\.com|accounts\.google\.com)\//.test(url))return{action:"allow"};if(url.startsWith("https:"))shell.openExternal(url);return{action:"deny"}});
  // Closing the window stops the timer and logs its time.
  w.once("close",async e=>{e.preventDefault();
   const stop=w.webContents.executeJavaScript('if(typeof fin=="function"&&TM){fin();try{share()}catch(e){}}').then(()=>new Promise(r=>setTimeout(r,800)));
   await Promise.race([stop,new Promise(r=>setTimeout(r,3000))]).catch(()=>{});w.destroy()});
  w.loadURL("http://localhost:"+PORT+"/")});
 app.on("second-instance",()=>{const w=BrowserWindow.getAllWindows()[0];if(w){w.restore();w.focus()}})});
app.on("window-all-closed",()=>app.quit());
