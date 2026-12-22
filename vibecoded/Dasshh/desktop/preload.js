const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("desktopAuth",{signIn:()=>ipcRenderer.invoke("google-sign-in")});
