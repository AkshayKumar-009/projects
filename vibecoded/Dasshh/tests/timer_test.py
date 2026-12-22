"""Run: python3 tests/timer_test.py (needs playwright with chromium)."""
import datetime as D, functools, http.server, json, pathlib, threading
from playwright.sync_api import sync_playwright
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(pathlib.Path(__file__).parent.parent / "public"))
H.func.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
ms = lambda *a: int(D.datetime(*a).timestamp() * 1000)
TOTAL = """()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('tx:')).map(k=>[k.slice(3,13),JSON.parse(localStorage[k]).s]))"""

def page(b, now):
    c = b.new_context(service_workers="block")
    c.route("https://**", lambda r: r.abort())
    g = c.new_page(); g.clock.install(time=D.datetime(*now)); g.goto(URL); return g

def start(g, at, date):
    tm = dict(date=date, key="s", startedAt=ms(*at), accumulatedMs=0, id="a")
    g.evaluate("v=>{localStorage.tm=v;loadT()}", json.dumps(tm))

def remote(g, value, at):
    """Deliver another device's timer through the real merge()."""
    g.evaluate("""([v,t])=>{const meta={fromCache:true};merge({metadata:meta,data:()=>({u:{tm:{v,t}}})},{metadata:meta,docs:[]})}""", [json.dumps(value), ms(*at)])

with sync_playwright() as p:
    b = p.chromium.launch(); n = 0
    def check(name, g, want):
        global n; got = g.evaluate(TOTAL); assert got == want, (name, got, want); n += 1; print("ok", name)

    g = page(b, (2026,12,10,10)); start(g, (2026,12,10,10), "2026-12-10")
    g.clock.set_system_time(D.datetime(2026,12,10,11)); g.reload(); g.evaluate("fin()")
    check("reload/kill/lock keeps elapsed time", g, {"2026-12-10": 3600})

    for name, a, z, d1, d2 in [("midnight", (2026,12,10,23), (2026,12,11,1), "2026-12-10", "2026-12-11"),
                               ("month change", (2026,12,31,23), (2027,1,1,1), "2026-12-31", "2027-01-01")]:
        g = page(b, a); start(g, a, d1); g.clock.set_system_time(D.datetime(*z)); g.evaluate("fin()")
        check(name, g, {d1: 3600, d2: 3600})

    g = page(b, (2026,12,10,10)); start(g, (2026,12,10,10), "2026-12-10")
    g.clock.set_system_time(D.datetime(2026,12,10,9)); g.evaluate("fin()")
    check("clock set back adds no negative time", g, {})

    other = dict(date="2026-12-10", key="s", startedAt=ms(2026,12,10,11), accumulatedMs=0, id="b")
    for name, value in [("newer timer on another device", other), ("stop from another device", None)]:
        g = page(b, (2026,12,10,12)); start(g, (2026,12,10,10), "2026-12-10"); remote(g, value, (2026,12,10,11))
        check(name, g, {"2026-12-10": 3600})
        assert g.evaluate("TM&&TM.id") == (value and "b"), "only one timer may remain"

    g = page(b, (2026,12,10,12)); start(g, (2026,12,10,10), "2026-12-10")
    g.evaluate("""localStorage['tx:2026-12-10:a']='{"s":600}'"""); remote(g, None, (2026,12,10,11))
    check("already saved time is not counted twice", g, {"2026-12-10": 600})
    print(n, "passed")
