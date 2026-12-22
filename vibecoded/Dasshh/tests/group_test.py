"""Run: python3 tests/group_test.py (needs playwright with chromium). Firestore is faked."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(pathlib.Path(__file__).parent.parent / "public"))
H.func.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()

FAKE = """()=>{window.log=[];const names={'alpha-1':'Alpha','beta-22':'Beta'};
F={db:0,doc:(d,...p)=>p.join('/'),collection:(d,...p)=>p.join('/'),
setDoc:async p=>{log.push('set '+p)},deleteDoc:async p=>{log.push('del '+p)},waitForPendingWrites:async()=>{},
getDoc:async p=>({exists:()=>!!names[p.split('/')[1]],data:()=>({name:names[p.split('/')[1]],owner:'x',banned:[]})}),
getDocs:async()=>({empty:true}),
onSnapshot:(p,a,b)=>{const id=p.split('/')[1];if(p.startsWith('rooms/')&&typeof a=='function')a(p.endsWith('members')?{docs:[]}:{data:()=>({name:names[id],owner:'x',banned:[]})});return()=>{}}};
user={uid:'me',displayName:'Me'};ready=true;TAB='group';render()}"""

with sync_playwright() as p:
    g = p.chromium.launch().new_context(service_workers="block").new_page()
    g.route("https://**", lambda r: r.abort()); g.on("dialog", lambda d: d.accept())
    errors = []; g.on("pageerror", lambda e: errors.append(str(e)))
    g.goto(f"http://127.0.0.1:{srv.server_port}/"); g.wait_for_function("ready")
    g.evaluate("localStorage.room='alpha-1'"); g.evaluate(FAKE)  # existing single-group user
    state = lambda: g.evaluate("[localStorage.room||'',localStorage.rooms||'']")
    g.click("[data-a=addg]"); g.fill("#room", "beta-22"); g.click("[data-a=join]")
    assert state() == ["beta-22", "alpha-1,beta-22"], state(); print("ok join second group")
    g.evaluate("log=[];share()")
    assert g.evaluate("log") == ["set rooms/alpha-1/members/me", "set rooms/beta-22/members/me"]; print("ok status goes to both")
    g.click("[data-r=alpha-1]"); assert state()[0] == "alpha-1" and "code: alpha-1" in g.inner_text("#soc"); print("ok switch")
    g.click("[data-a=leaveg]")
    assert state() == ["beta-22", "beta-22"], state(); assert "del rooms/alpha-1/members/me" in g.evaluate("log"); print("ok leave keeps the other")
    g.click("[data-a=leaveg]"); assert state() == ["", ""] and g.is_visible("#room"); print("ok leave last")
    assert not errors, errors
