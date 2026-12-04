import re
import json
import base64
import hashlib
"""Exercise the built game in Chromium with an isolated temporary browser save."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory="dist"))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
Path("hud-browser-results").mkdir(exist_ok=True)

def enter(page):
    terrain_loaded = set()
    page.on("response", lambda response: terrain_loaded.add(response.url.rsplit("/",1)[-1]) if response.ok and "/assets/terrain/cretaceous/" in response.url else None)
    page.goto(url + "#/character")
    page.locator("#character-name").fill("HUD Test")
    page.get_by_role("button", name="建立角色，開始旅程").click()
    page.get_by_role("heading", name="角色檔案").wait_for()
    page.goto(url + "#/explore")
    scan=page.locator(".eve-entry-scan")
    expect(scan).to_be_visible(timeout=90000)
    expect(page.locator(".hud-attack")).to_be_disabled()
    expect(scan.get_by_role("img",name="真實副本掃描進度")).to_be_visible()
    if page.evaluate("navigator.maxTouchPoints>0"):
        scan.get_by_role("button",name="略過動畫").tap()
    else:
        page.screenshot(path="hud-browser-results/eve-entry-scan.png")
    expect(page.locator(".hud-attack")).to_be_enabled(timeout=90000)
    expect(page.get_by_role("heading",name="白堊紀 · 探索場景")).to_be_visible()
    expect(page.locator(".phaser-host canvas")).to_be_visible()
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-eve-skin","eve.white.00")
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-eve-art","layered")
    atlas=Path("dist/assets/sprites/creatures/raptor/basic-sw.webp").is_file()
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-raptor-art","atlas" if atlas else "missing")
    alert_png=Path("dist/assets/sprites/creatures/raptor/alert-sw.png")
    assert alert_png.is_file(), "Required raptor alert PNG missing from deployment build"
    header=alert_png.read_bytes()[:33]
    assert len(header)==33 and header[:8]==b"\x89PNG\r\n\x1a\n" and header[12:16]==b"IHDR", "Invalid alert PNG header"
    width,height=int.from_bytes(header[16:20],"big"),int.from_bytes(header[20:24],"big")
    assert width==height and width>=768 and width%4==0, f"Invalid alert atlas dimensions: {width}x{height}"
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-raptor-alert-art","atlas")
    print(f"Raptor alert atlas loaded: {width}x{height}, 16 registered frames",flush=True)
    combat_png=Path("dist/assets/sprites/creatures/raptor/combat-sw.png")
    assert combat_png.is_file(), "Required A07–A10 combat atlas missing; do not merge before adding combat-sw.png"
    header=combat_png.read_bytes()[:33]
    assert len(header)==33 and header[:8]==b"\x89PNG\r\n\x1a\n" and header[12:16]==b"IHDR", "Invalid combat PNG"
    w,h=int.from_bytes(header[16:20],"big"),int.from_bytes(header[20:24],"big")
    assert (w==h and w>=768 and w%4==0) or (w,h)==(1536,1024), f"Invalid combat atlas dimensions: {w}x{h}"
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-raptor-combat-art","atlas")
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-raptor-combat-layout","landscape-16-packed" if (w,h)==(1536,1024) else "square-16")
    if (w,h)==(1536,1024):
        count=int(page.locator(".phaser-host canvas").get_attribute("data-raptor-tail-sweep") or "0")
        direction_counts=page.locator(".phaser-host canvas").evaluate("(el)=>JSON.parse(el.dataset.raptorTailDirections||'[]')")
        assert len(direction_counts)==5 and min(direction_counts)>=8, direction_counts
        assert float(page.locator(".phaser-host canvas").get_attribute("data-raptor-combat-scale") or "0")>0
        assert count>=8, f"Missing distinct articulated tail poses: {count}"
    # Decode all 16 frames and check transparency, content, and distinct poses.
    cells=page.evaluate("""async ()=>{
        const img=new Image();img.src='assets/sprites/creatures/raptor/combat-sw.png';await img.decode();
        const cw=img.width/4,ch=img.height/4,canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
        const ctx=canvas.getContext('2d',{willReadFrequently:true}),out=[];
        for(let i=0;i<16;i++){
          ctx.clearRect(0,0,64,64);ctx.drawImage(img,(i%4)*cw,Math.floor(i/4)*ch,cw,ch,0,0,64,64);
          const d=ctx.getImageData(0,0,64,64).data;let opaque=0,clear=0,hash=2166136261;
          for(let j=0;j<d.length;j+=4){
            if(d[j+3]>32)opaque++;if(d[j+3]===0)clear++;
            for(let k=0;k<4;k++)hash=Math.imul(hash^d[j+k],16777619)>>>0;
          }
          out.push({opaque,clear,hash});
        }return out;
    }""")
    assert all(cell["opaque"]>100 and cell["clear"]>100 for cell in cells), cells
    for start in (0,4,8,12):
        assert len({cell["hash"] for cell in cells[start:start+4]})>=3, cells[start:start+4]
    print("Raptor combat atlas loaded and all 16 cells decoded; visual acceptance still required",flush=True)
    if atlas:
        gait_canvas=page.locator(".phaser-host canvas")
        expect(gait_canvas).to_have_attribute("data-raptor-walk-art","full-body-32")
        motion=gait_canvas.evaluate("el=>JSON.parse(el.dataset.raptorGaitMotion || '{}')")
        assert all(motion.get(k,0)>60 for k in ("head","nearFore","farFore","tail")), motion
        print("raptor actual regional pixel changes:",motion,flush=True)
    else: print("Raptor atlas pending binary upload; sprite visual acceptance NOT completed",flush=True)
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-eve-scan","complete")
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-eve-scan-count","1")
    expect(page.locator(".eve-entry-scan")).to_have_count(0)
    expect(page.locator(".hud-era-title")).to_have_text("白堊紀・探索場景")
    assert page.locator(".hud-era-terrain").inner_text() in ("地形：蕨林草地","地形：苔蘚地","地形：林下腐植土","地形：天然裸土")
    title = page.locator(".hud-era-title")
    subtitle = page.locator(".hud-era-terrain")
    assert title.evaluate("el => parseFloat(getComputedStyle(el).fontSize)") > subtitle.evaluate("el => parseFloat(getComputedStyle(el).fontSize)")
    for label in (title,subtitle):
        assert label.evaluate("el => el.scrollWidth <= el.clientWidth+1"), label.inner_text()
    page.locator(".hud-avatar img").evaluate("(img) => img.decode()")
    assert {"fern-ground.png", "moss-ground.png", "dirt-ground.png", "needle-litter.png"} <= terrain_loaded, terrain_loaded
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-terrain", "cretaceous-natural")
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-world-shape", "circle")
    expect(page.locator(".phaser-host canvas")).to_have_attribute("data-world-width", "3600")
    assert 1 <= int(page.locator(".phaser-host canvas").get_attribute("data-terrain-chunks")) <= 12
    assert 12 <= int(page.locator(".phaser-host canvas").get_attribute("data-enemy-population")) <= 16
    assert int(page.locator(".phaser-host canvas").get_attribute("data-vegetation-count")) > 100
    terrain_canvas=page.locator(".phaser-host canvas")
    total=int(terrain_canvas.get_attribute("data-terrain-total"))
    assert 40 < total <= 64
    assert int(terrain_canvas.get_attribute("data-terrain-cached")) == total
    assert int(terrain_canvas.get_attribute("data-terrain-baked")) == total
    expect(page.locator(".explore-loading")).to_have_count(0)
    geometry = page.locator(".hud-era").evaluate("""el => {const a=el.getBoundingClientRect(),b=el.querySelector('.hud-era-copy').getBoundingClientRect();return [(b.x+b.width/2-a.x)/a.width,(b.y+b.height/2-a.y)/a.height]}""")
    assert abs(geometry[0]-.5)<.015 and abs(geometry[1]-.35)<.025, geometry

def check_frame_follow(page):
    wrap = page.locator(".explore-map-wrap")
    # Natural patrol can legitimately stop to observe or reach a chase stop range.
    # Test passive movement first; if stationary, actively move the camera using
    # the real player controls, without changing the simulation or enemy AI.
    def collect(ms, require_camera=False):
        return wrap.evaluate("""(el, opts) => new Promise(resolve => {
            const values = new Map(), cameras = new Set();
            const start = performance.now();
            const get = name => el.style.getPropertyValue(name);
            function sample(t) {
                const lock = [get('--enemy-frame-x'),get('--enemy-frame-y')];
                const card = [get('--enemy-card-x'),get('--enemy-card-y')];
                const camera = [get('--camera-x'),get('--camera-y')];
                if ([...lock,...card,...camera].every(v => v.endsWith('cqw') && Number.isFinite(parseFloat(v)))) {
                    values.set(lock.join('/'), {lock,card,camera});
                    cameras.add(camera.join('/'));
                }
                const enough = values.size >= 3 && (!opts.requireCamera || cameras.size >= 3);
                if (enough || t-start >= opts.ms) resolve({samples:[...values.values()],cameras:cameras.size});
                else requestAnimationFrame(sample);
            }
            requestAnimationFrame(sample);
        })""", {"ms":ms,"requireCamera":require_camera})
    result=collect(600)
    if len(result["samples"])<3:
        page.locator(".phaser-frame").focus()
        page.keyboard.down("d")
        try:
            result=collect(12000,True)
        finally:
            page.keyboard.up("d")
        assert result["cameras"]>=3, result
    samples=result["samples"]
    assert len(samples)>=3, result
    for sample in samples:
        lock,card=sample["lock"],sample["card"]
        assert all(v.endswith("cqw") for v in lock+card),sample
        dx=float(lock[0][:-3])-float(card[0][:-3])
        dy=float(lock[1][:-3])-float(card[1][:-3])
        assert dy>1 and abs(dx)<.01, sample
    print("frame-follow coordinate samples:",len(samples),"camera samples:",result["cameras"],flush=True)

def check_camera_follow(page):
    wrap = page.locator(".explore-map-wrap")
    radar = page.locator(".hud-radar")
    expect(radar).to_have_css("background-color", "rgb(8, 30, 41)")
    before = radar.bounding_box()
    camera_before = wrap.evaluate("el=>parseFloat(el.style.getPropertyValue('--camera-x'))")
    page.locator(".phaser-frame").focus()
    page.keyboard.down("d")
    try:
        page.wait_for_timeout(500)
    finally:
        page.keyboard.up("d")
    page.wait_for_timeout(300)
    camera_after = wrap.evaluate("el=>parseFloat(el.style.getPropertyValue('--camera-x'))")
    assert camera_after > camera_before + .5, (camera_before,camera_after)
    baked=page.locator(".phaser-host canvas")
    assert baked.get_attribute("data-terrain-baked")==baked.get_attribute("data-terrain-total")
    after = radar.bounding_box()
    assert before and after and abs(before["x"]-after["x"])<1 and abs(before["y"]-after["y"])<1
    canvas = page.locator(".phaser-host canvas")
    bounds = canvas.bounding_box()
    assert bounds
    # Center click must inspect the corresponding world point, not fixed canvas coordinates.
    page.mouse.click(bounds["x"]+bounds["width"]/2,bounds["y"]+bounds["height"]/2)
    expected_x=400+camera_after*8
    text = page.get_by_text("檢視座標 X",exact=False).inner_text()
    actual_x=int(text.split("X ")[1].split(" /")[0])
    assert abs(actual_x-expected_x)<5, (text,expected_x)

def check_control_layout(page):
    expect(page.locator(".hud-tab")).to_have_count(0)
    expect(page.locator(".hud-slot")).to_have_count(10)
    expect(page.locator(".hud-drawer")).to_be_visible()
    hud = page.locator(".epoch-hud").bounding_box()
    assert hud
    center = hud["x"] + hud["width"]/2
    for selector in (".hud-joystick", ".hud-attack", ".hud-dodge", ".hud-interact", ".hud-withdraw"):
        bounds = page.locator(selector).bounding_box()
        assert bounds, selector
        x = bounds["x"] + bounds["width"]/2
        assert (x < center if selector in (".hud-joystick", ".hud-withdraw") else x > center), (selector, bounds, hud)
        if selector in (".hud-attack", ".hud-dodge", ".hud-interact"):
            rx=(x-hud["x"])/hud["width"]
            ry=(bounds["y"]+bounds["height"]/2-hud["y"])/hud["height"]
            assert .79 <= rx <= .98 and .60 <= ry <= .94, (selector,rx,ry)
    buttons = [page.locator(s).bounding_box() for s in ('.hud-attack','.hud-dodge','.hud-interact')]
    assert all(buttons)
    a,d,g=buttons
    def cx(b): return b['x']+b['width']/2
    def cy(b): return b['y']+b['height']/2
    assert cx(g)<cx(d)<cx(a) and cy(d)<cy(g)<cy(a)
    assert a['width']>g['width'] and a['width']>d['width']
    for i,b in enumerate(buttons):
        for c in buttons[i+1:]:
            assert ((cx(b)-cx(c))**2+(cy(b)-cy(c))**2)**.5 >= (b['width']+c['width'])/2-2,(b,c)

def check_multitouch(page):
    joystick=page.locator(".virtual-joystick")
    joystick.scroll_into_view_if_needed()
    j=joystick.bounding_box()
    a=page.locator(".hud-attack").bounding_box()
    assert j and a
    session=page.context.new_cdp_session(page)
    finger={"x":j["x"]+j["width"]*.68,"y":j["y"]+j["height"]*.5,"id":1}
    attack={"x":a["x"]+a["width"]*.5,"y":a["y"]+a["height"]*.5,"id":2}
    before=pulse(page,".hud-attack")
    try:
        session.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[finger]})
        expect(page.locator(".joystick-knob")).not_to_have_attribute("style","left: 50%; top: 50%;")
        session.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[finger,attack]})
        expect(page.locator(".hud-attack")).to_have_attribute("data-pulse",str(before+1))
        assert page.locator(".joystick-knob").evaluate("el=>parseFloat(el.style.left)>55")
    finally:
        session.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        session.detach()
    expect(page.locator(".joystick-knob")).to_have_attribute("style","left: 50%; top: 50%;")
    assert pulse(page,".hud-attack")==before+1

def check_scanner(page, touch=False):
    radar=page.locator(".hud-radar")
    assert radar.locator(".scanner-contour").count()>0
    expect(page.locator(".hud-quest-body")).to_have_css("background-color","rgba(0, 0, 0, 0)")
    expect(radar.locator(".scanner-major")).to_have_count(1)
    assert radar.locator(".scanner-major").get_attribute("fill")=="none"
    expect(radar.locator(".scanner-player")).to_be_visible()
    assert radar.locator(".scanner-surface").count()>0
    expect(radar.locator(".scanner-rings")).to_have_count(1)
    expect(page.locator(".hud-quest-header")).to_contain_text("任務")
    expect(page.locator(".hud-quest-symbol")).to_be_visible()
    if touch: radar.tap()
    else:
        page.locator(".phaser-frame").focus()
        page.keyboard.press("m")
    dialog=page.get_by_role("dialog",name="探索地圖")
    expect(dialog).to_be_visible()
    expect(dialog.locator(".scanner-terrain-legend")).to_contain_text("地表掃描輪廓")
    assert dialog.locator(".scanner-contour").count()==radar.locator(".scanner-contour").count()
    assert dialog.locator(".scanner-surface").count()==radar.locator(".scanner-surface").count()
    expect(dialog.locator(".scanner-rim")).to_be_visible()
    assert dialog.locator(".scanner-hostile").count()>=radar.locator(".scanner-hostile").count()
    assert dialog.locator(".scanner-hostile").count()>0
    dialog.screenshot(path="hud-browser-results/"+("mobile" if touch else "desktop")+"-map.png")
    before=page.locator(".explore-map-wrap").evaluate("el=>el.style.getPropertyValue('--camera-x')")
    page.keyboard.press("d")
    assert page.locator(".explore-map-wrap").evaluate("el=>el.style.getPropertyValue('--camera-x')")==before
    if touch: dialog.locator(".dialog-close").tap()
    else: page.keyboard.press("m")
    expect(dialog).to_have_count(0)
    if not touch:
        radar.click()
        expect(dialog).to_be_visible()
        dialog.locator(".dialog-close").click()
        expect(dialog).to_have_count(0)

def check_world_card_safety(page):
    # Sample live DOM in a single evaluation, with measured HUD rectangles.
    # No simulated entity is injected; pure geometry tests cover blocked cases.
    result=page.locator(".explore-map-wrap").evaluate("""root=>{
      const layer=root.querySelector('.world-viewport-overlays');
      const cards=[...layer.querySelectorAll('.eden-world-card')].filter(el=>getComputedStyle(el).visibility==='visible');
      const controls=[...root.querySelectorAll('.hud-player-heading,.hud-era,.hud-stat,.hud-settings,.hud-radar,.hud-quests,.hud-drawer,.hud-quickbar-summary,.hud-backpack,.hud-backpack-count,.hud-withdraw,.hud-attack,.hud-dodge,.hud-interact,.hud-joystick')].filter(el=>el.getClientRects().length);
      const bad=[];
      for(const card of cards){
        const a=card.getBoundingClientRect(),v=layer.getBoundingClientRect();
        if(a.left<v.left-1||a.right>v.right+1||a.top<v.top-1||a.bottom>v.bottom+1)bad.push('viewport');
        for(const control of controls){
          const b=control.getBoundingClientRect();
          if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)bad.push(control.className);
        }
      }
      return {visible:cards.length,bad};
    }""")
    assert not result["bad"],result
    print("visible safe world cards:",result["visible"],flush=True)

def check_overlay_resize(page):
    # Desktop narrow viewport reproduces the reported portrait fallback, without touch orientation gating.
    for width,height in ((489,894),(375,812),(650,850)):
        page.set_viewport_size({"width":width,"height":height})
        hud=page.locator(".epoch-hud").bounding_box()
        frame=page.locator(".phaser-frame").bounding_box()
        assert hud and frame
        for k in ("x","y","width","height"):
            assert abs(hud[k]-frame[k])<2,(width,k,hud,frame)
        expect(page.locator(".epoch-hud")).to_have_css("position","absolute")
        expect(page.locator(".hud-slot")).to_have_count(10)
        assert page.locator(".hud-slots").evaluate("el=>el.scrollWidth<=el.clientWidth+2")
        assert page.locator(".hud-player-backdrop").is_visible()
        assert page.locator(".hud-decor-bottom").is_visible()
        check_control_layout(page)
        check_world_card_safety(page)
        if width==489: page.screenshot(path="hud-browser-results/narrow-overlay.png")
    page.set_viewport_size({"width":1366,"height":900})

def check_slot(page, i):
    expect(page.locator(".hud-slot").nth(i)).to_have_attribute("aria-pressed", "true")
    expect(page.locator(".hud-slot[aria-pressed=true]")).to_have_count(1)
    expect(page.locator("dialog[open]")).to_have_count(0)

def check_avatar(page):
    panel = page.locator(".hud-player-heading").bounding_box()
    avatar = page.locator(".hud-avatar").bounding_box()
    assert panel and avatar
    # Latest Illustrator reference: panel 586 x 243, avatar 174 x 157.
    assert abs(avatar["width"]/panel["width"]-174/586) < 0.01, (panel, avatar)
    assert abs((avatar["y"]+avatar["height"]/2)-(panel["y"]+panel["height"]*.48765)) < 1.5, (panel, avatar)
    group = page.locator(".hud-player").bounding_box()
    assert group
    assert abs(panel["width"]/group["width"]-586/1051) < .005
    expected_y = (242, 299, 363, 428, 488)
    tracks = page.locator(".hud-stat-track")
    assert tracks.count() == 5
    for i, top in enumerate(expected_y):
        rect = tracks.nth(i).bounding_box()
        assert rect
        assert abs((rect["x"]-group["x"])/group["width"]-67/1051) < .005
        assert abs((rect["y"]-group["y"])/group["height"]-top/540) < .005
        assert abs(rect["width"]/group["width"]-290/1051) < .005
        assert abs(rect["width"]/rect["height"]-978/63) < .7
    for selector in (".hud-player-backdrop", ".hud-decor-bottom img"):
        page.locator(selector).evaluate("(img) => img.decode()")
    assert page.locator(".hud-player-backdrop").evaluate("(img) => img.naturalWidth") == 3516
    assert page.locator(".hud-decor-bottom img").evaluate("(img) => img.naturalWidth") == 8037
    assert abs(avatar["width"]/avatar["height"]-499/452) < 0.04
    print("avatar geometry:", panel, avatar, flush=True)

def pulse(page, selector):
    return int(page.locator(selector).get_attribute("data-pulse") or "0")

def check_eve_tap(page, touch=False):
    canvas=page.locator(".phaser-host canvas")
    expect(canvas).to_have_attribute("data-eve-hit-area", re.compile(r"^[^,]+,[^,]+,[^,]+,[^,]+$"))
    canvas.scroll_into_view_if_needed()
    before={s:pulse(page,s) for s in (".hud-attack",".hud-dodge",".hud-interact")}
    count=int(canvas.get_attribute("data-eve-tap-count") or "0")
    point=canvas.evaluate("""el=>{
        const [cx,cy]=el.dataset.eveHitArea.split(',').map(Number);
        const r=el.getBoundingClientRect();
        const x=r.left+cx*r.width,y=r.top+cy*r.height;
        return {x,y,visible:document.elementFromPoint(x,y)===el};
    }""")
    assert point["visible"], point
    if touch: page.touchscreen.tap(point["x"],point["y"])
    else: page.mouse.click(point["x"],point["y"])
    expect(canvas).to_have_attribute("data-eve-tap-count",str(count+1))
    expect(canvas).to_have_attribute("data-eve-feedback",re.compile(r"^[♥?!…]$"))
    for selector,value in before.items():
        assert pulse(page,selector)==value, f"EVE tap incorrectly triggered {selector}"
    # A nearby enemy may take priority over the tap emotion; both are valid.
    expect(canvas).to_have_attribute("data-eve-function",re.compile("^(interact|alert)$"),timeout=5000)

def clear_attack_point(canvas):
    # A random map and a recent dodge change EVE's location. Test a genuine
    # unobstructed canvas click outside her body, not a hard-coded EVE overlap.
    point=canvas.evaluate("""el=>{
        const [cx,cy,rx,ry]=el.dataset.eveHitArea.split(',').map(Number);
        const r=el.getBoundingClientRect();
        for(const [nx,ny] of [[.65,.44],[.35,.44],[.62,.58],[.38,.58],[.5,.65]]){
          const x=r.left+nx*r.width,y=r.top+ny*r.height;
          if(((nx-cx)/rx)**2+((ny-cy)/ry)**2>16 && document.elementFromPoint(x,y)===el)return {x,y};
        }
        return null;
    }""")
    assert point, "no unobstructed attack point outside EVE"
    return point["x"],point["y"]

def check_action(page, selector, action):
    selectors = (".hud-attack", ".hud-dodge", ".hud-interact")
    before = {s: pulse(page, s) for s in selectors}
    action()
    expect(page.locator(selector)).to_have_attribute("data-pulse", str(before[selector]+1))
    for other in selectors:
        if other != selector:
            assert pulse(page, other) == before[other], f"{selector} incorrectly triggered {other}"
    expect(page.locator(selector+" .hud-interaction-flash")).to_have_count(1)
    assert page.locator(selector+" .hud-interaction-flash").evaluate("(el)=>getComputedStyle(el).animationDuration") == "0.42s"

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        enter(page)
        check_avatar(page)
        check_eve_tap(page)
        check_frame_follow(page)
        check_world_card_safety(page)
        # Hostile cards and resource readouts are mutually exclusive; locks may coexist.
        assert not (page.locator(".hud-creature-world").count() and page.locator(".resource-info-world").count()), "Simultaneous hostile and resource detail cards"
        check_control_layout(page)
        check_camera_follow(page)
        check_scanner(page)
        canvas = page.locator(".phaser-host canvas")
        canvas.scroll_into_view_if_needed()
        bounds = canvas.bounding_box()
        assert bounds
        x, y = bounds["x"]+bounds["width"]*.48, bounds["y"]+bounds["height"]*.4
        page.mouse.move(x, y)
        check_slot(page, 0)
        page.mouse.wheel(0, 120)
        check_slot(page, 1)
        page.wait_for_timeout(100)
        page.mouse.wheel(0, -120)
        check_slot(page, 0)
        page.wait_for_timeout(100)
        page.mouse.wheel(0, -120)
        check_slot(page, 9)
        page.keyboard.press("3")
        check_slot(page, 2)
        page.locator(".hud-slot").nth(5).click()
        check_slot(page, 5)
        # A noncancelable wheel continuation must also update selection.
        page.wait_for_timeout(100)
        canvas.dispatch_event("wheel", {"deltaY": 120, "bubbles": True, "cancelable": False})
        check_slot(page, 6)
        check_action(page, ".hud-attack", lambda: page.locator(".hud-attack").click())
        check_action(page, ".hud-dodge", lambda: page.locator(".hud-dodge").click())
        expect(page.locator(".hud-dodge")).to_have_class(re.compile("hud-dodge-cooling"))
        expect(page.locator(".hud-dodge")).to_be_disabled()
        before_dodge=pulse(page,".hud-dodge")
        page.keyboard.press("Control")
        assert pulse(page,".hud-dodge")==before_dodge
        attack_x,attack_y=clear_attack_point(canvas)
        before_eve=canvas.get_attribute("data-eve-tap-count")
        check_action(page, ".hud-attack", lambda: page.mouse.click(attack_x,attack_y))
        assert canvas.get_attribute("data-eve-tap-count")==before_eve
        # Combat uses bounded simulation steps, not wall-clock time. Software-rendered
        # Chromium can run substantially slower under concurrent CI load. Keep the
        # real disabled/enabled and input assertions; allow the simulated time to advance.
        try:
            expect(page.locator(".hud-dodge")).to_be_enabled(timeout=12000)
        except AssertionError:
            print("dodge recovery diagnostics:", canvas.evaluate("(el)=>({...el.dataset})"))
            page.screenshot(path="hud-browser-results/dodge-recovery-failure.png")
            raise
        check_action(page, ".hud-dodge", lambda: page.keyboard.press("Control"))
        check_action(page, ".hud-interact", lambda: page.locator(".hud-interact").click())
        check_action(page, ".hud-interact", lambda: page.keyboard.press("e"))
        page.keyboard.press("b")
        expect(page.get_by_role("dialog", name="探索背包")).to_be_visible()
        expect(page.locator(".expedition-capacity")).to_have_attribute("data-capacity","24")
        expect(page.locator(".hud-modal .inventory-slot")).to_have_count(24)
        page.locator(".hud-modal input[type=search]").fill("b")
        expect(page.get_by_role("dialog", name="探索背包")).to_be_visible()
        page.locator(".hud-modal .dialog-close").focus()
        page.keyboard.press("b")
        expect(page.get_by_role("dialog", name="探索背包")).to_have_count(0)
        page.locator(".hud-backpack").click()
        expect(page.get_by_role("dialog", name="探索背包")).to_be_visible()
        page.locator(".hud-modal .dialog-close").click()
        page.screenshot(path="hud-browser-results/desktop.png")
        check_overlay_resize(page)
        page.close()
        mobile = browser.new_page(viewport={"width": 932, "height": 430}, is_mobile=True, has_touch=True, device_scale_factor=1)
        enter(mobile)
        check_avatar(mobile)
        check_eve_tap(mobile,True)
        check_control_layout(mobile)
        check_world_card_safety(mobile)
        mobile.locator(".hud-slot").nth(4).tap()
        check_slot(mobile, 4)
        check_action(mobile, ".hud-attack", lambda: mobile.locator(".hud-attack").tap())
        check_action(mobile, ".hud-dodge", lambda: mobile.locator(".hud-dodge").tap())
        check_action(mobile, ".hud-interact", lambda: mobile.locator(".hud-interact").tap())
        check_multitouch(mobile)
        check_scanner(mobile,True)
        mobile.screenshot(path="hud-browser-results/mobile-landscape.png")
        mobile.set_viewport_size({"width":430,"height":932})
        expect(mobile.get_by_role("dialog",name="請旋轉手機")).to_be_visible()
        mobile.set_viewport_size({"width":932,"height":430})
        expect(mobile.get_by_role("dialog",name="請旋轉手機")).to_have_count(0)
        expect(mobile.locator(".hud-attack")).to_be_enabled()
        mobile.once("dialog",lambda dialog:dialog.accept())
        mobile.locator(".hud-withdraw").tap()
        settlement=mobile.get_by_role("dialog",name="探索結算")
        expect(settlement).to_be_visible()
        confirm=settlement.get_by_role("button",name="確認結算並保存")
        expect(confirm).to_be_in_viewport()
        assert settlement.locator(".settlement-scroll").evaluate("(el)=>getComputedStyle(el).overflowY==='auto'")
        mobile.screenshot(path="hud-browser-results/mobile-settlement.png")
        mobile.set_viewport_size({"width":430,"height":932})
        expect(confirm).to_be_in_viewport()
        confirm.tap()
        expect(settlement.get_by_role("link",name="← 返回據點")).to_be_in_viewport(timeout=15000)
        mobile.close()
        for touch in (False,True):
            inventory=browser.new_page(viewport={"width":932,"height":700},has_touch=touch)
            inventory.goto(url + "#/character")
            inventory.locator("#character-name").fill("Scan Test")
            inventory.get_by_role("button",name="建立角色，開始旅程").click()
            inventory.get_by_role("heading",name="角色檔案").wait_for()
            inventory.goto(url + "#/inventory")
            inventory.get_by_role("button",name="領取預覽補給").click()
            slot=inventory.locator("button.inventory-slot").first
            expect(slot).to_be_enabled()
            # The one-time supply panel disappears after the save; finish that
            # layout change before moving the pointer to the actual item.
            expect(inventory.get_by_role("button",name="領取預覽補給")).to_have_count(0)
            slot.scroll_into_view_if_needed()
            try:
                if touch:
                    slot.tap()
                    dialog=inventory.get_by_role("dialog",name="物品詳情與操作")
                    expect(dialog.locator(".item-scan-description")).to_be_visible()
                    expect(dialog.locator(".eden-readout-header")).to_contain_text("EDEN EYE")
                    dialog.get_by_role("button",name="關閉物品視窗").click()
                    expect(dialog).to_have_count(0)
                else:
                    inventory.mouse.move(1,1)
                    slot.hover()
                    tooltip=inventory.get_by_role("tooltip")
                    expect(tooltip.locator(".item-scan-description")).to_be_visible()
                    expect(tooltip.locator(".eden-readout-header")).to_contain_text("EDEN EYE")
                    inventory.screenshot(path="hud-browser-results/warehouse-hover.png")
                    inventory.mouse.move(1,1)
                    expect(tooltip).to_have_count(0)
                    slot.click()
                    dialog=inventory.get_by_role("dialog",name="物品詳情與操作")
                    expect(dialog.locator(".item-scan-description")).to_be_visible()
                    dialog.get_by_role("button",name="關閉物品視窗").click()
                    expect(dialog).to_have_count(0)
            except Exception:
                inventory.screenshot(path="hud-browser-results/warehouse-"+("touch" if touch else "hover")+"-failure.png")
                raise
            finally:
                inventory.close()
        for viewport in ({"width":1366,"height":900},{"width":430,"height":932}):
            lab=browser.new_page(viewport=viewport)
            lab.goto(url + "#/eve-lab")
            expect(lab.get_by_role("heading",name="EVE 美術與動畫測試室")).to_be_visible()
            art=lab.locator(".eve-lab-preview canvas")
            expect(art).to_be_visible()
            lab.wait_for_function('''() => { const c=document.querySelector('.eve-lab-preview canvas'); return !!c && c.getContext('2d').getImageData(256,240,1,1).data[3]>0; }''')
            lab.get_by_label("視角").select_option("back")
            lab.get_by_label("移動動畫").select_option("sleep")
            lab.get_by_label("功能狀態").select_option("scan")
            lab.get_by_label("電子眼").select_option("happy")
            lab.get_by_label("背景").select_option("light")
            lab.get_by_role("button",name="遊戲尺寸").click()
            expect(art).to_be_visible()
            lab.get_by_role("button",name="回到放大預覽").click()
            lab.screenshot(path="hud-browser-results/eve-lab-"+str(viewport["width"])+".png")
            lab.close()
        for viewport in ({"width":1366,"height":900},{"width":932,"height":430}):
            lab=browser.new_page(viewport=viewport,has_touch=viewport["height"]==430)
            lab.goto(url+"#/raptor-lab")
            expect(lab.get_by_role("heading",name="迅猛龍尺寸與動畫測試室")).to_be_visible()
            canvas=lab.locator(".raptor-lab-preview canvas")
            expect(canvas).to_have_attribute("data-raptor-lab","ready",timeout=90000)
            expect(canvas).to_be_visible()
            lab.get_by_role("button",name="暫停").click()
            lab.get_by_label("動畫").select_option("run")
            lab.wait_for_function("""()=>{const c=document.querySelector('.raptor-lab-preview canvas');return !!c&&Math.abs(JSON.parse(c.dataset.raptorLabSizes||'[]')[2]-144)<.001}""")
            sizes=canvas.evaluate("(el)=>JSON.parse(el.dataset.raptorLabSizes)")
            assert abs(sizes[0]-68)<0.001 and abs(sizes[1]-90.6666666667)<0.001 and abs(sizes[2]-144)<0.001,sizes
            lab.screenshot(path="hud-browser-results/raptor-size-"+str(viewport["width"])+".png")
            for direction in ("N","NE","E","SE","S","SW","W","NW"):
                lab.get_by_label("方向",exact=True).select_option(direction)
                expect(canvas).to_have_attribute("data-raptor-lab-direction",direction)
                expect(lab.get_by_test_id("raptor-lab-source")).to_contain_text("SW 原畫")
                expect(lab.get_by_test_id("raptor-lab-source")).to_contain_text("替代")
            lab.get_by_label("動畫").select_option("tail")
            lab.wait_for_function("""()=>Math.abs(JSON.parse(document.querySelector('.raptor-lab-preview canvas').dataset.raptorLabSizes||'[]')[2]-216)<.001""")
            expect(canvas).to_have_attribute("data-raptor-lab-index","0")
            before=canvas.get_attribute("data-raptor-lab-frame")
            base=int(before)
            for i in range(1,12):
                lab.get_by_role("button",name="下一幀").click()
                expect(canvas).to_have_attribute("data-raptor-lab-index",str(i))
                expect(canvas).to_have_attribute("data-raptor-lab-frame",str(base+i))
            lab.get_by_role("button",name="下一幀").click()
            expect(canvas).to_have_attribute("data-raptor-lab-frame",before)
            lab.get_by_role("button",name="上一幀").click()
            expect(canvas).to_have_attribute("data-raptor-lab-frame",str(base+11))
            lab.get_by_label("循環",exact=True).uncheck()
            lab.get_by_role("button",name="下一幀").click()
            expect(canvas).to_have_attribute("data-raptor-lab-frame",str(base+11))
            lab.get_by_role("button",name="上一幀").click()
            expect(canvas).to_have_attribute("data-raptor-lab-frame",str(base+10))
            lab.screenshot(path="hud-browser-results/raptor-tail-step-"+str(viewport["width"])+".png")
            candidate=lab.get_by_test_id("raptor-master-candidate")
            archive=Path("docs/art/raptor/candidates/Project_Epoch_Raptor_Master_Candidates_00a.zip")
            manifest=json.loads(Path("docs/art/raptor/RAPTOR_ANIMATION_MANIFEST.json").read_text(encoding="utf-8"))
            if manifest.get("masterCandidatePackage",{}).get("status")=="rejected-do-not-upload":
                expect(candidate).to_have_attribute("data-status","rejected")
                expect(candidate.locator("img[data-master-direction]")).to_have_count(0)
                print("DRAFT ONLY: Rejected candidate blocked from preview",flush=True)
            elif archive.is_file():
                expect(candidate).to_have_attribute("data-status","candidate-unapproved")
                images=candidate.locator("img[data-master-direction]")
                expect(images).to_have_count(8)
                lab.wait_for_function("""()=>Array.from(document.querySelectorAll('img[data-master-direction]')).length===8&&Array.from(document.querySelectorAll('img[data-master-direction]')).every(i=>i.complete&&i.naturalWidth===512&&i.naturalHeight===512)""")
                assert len(set(images.evaluate_all("(imgs)=>imgs.map(i=>i.src)")))==8
                lab.get_by_label("淺色背景",exact=True).check()
                candidate.screenshot(path="hud-browser-results/raptor-master-"+str(viewport["width"])+".png")
            else:
                expect(candidate).to_have_attribute("data-status","missing")
                expect(candidate.locator("img[data-master-direction]")).to_have_count(0)
                print("DRAFT ONLY: Master image acceptance blocked by missing archive",flush=True)
            original=lab.get_by_test_id("raptor-original-reference")
            expect(original).to_have_attribute("data-status","ready")
            expect(original.locator('[data-source-kind="original-crop"]')).to_have_count(5)
            expect(original.locator('[data-source-kind="missing"]')).to_have_count(3)
            assert original.locator('[data-source-kind="missing"]').evaluate_all("(els)=>els.map(e=>e.dataset.sourceDirection)")==["E","SE","NW"]
            boxes=original.locator("svg[role=img]").evaluate_all("(els)=>els.map(e=>e.getAttribute('viewBox'))")
            assert len(set(boxes))==5,boxes
            assert set(original.locator('[data-runtime-direction-status="missing"]').evaluate_all("(els)=>els.map(e=>e.dataset.sourceDirection)"))=={"N","S","NW","SW","NE","SE"}
            assert set(original.locator('[data-runtime-direction-status="legacy-substitute"]').evaluate_all("(els)=>els.map(e=>e.dataset.sourceDirection)"))=={"E","W"}
            expect(original.locator('[data-master-approved="false"]')).to_have_count(8)
            lab.get_by_label("原圖淺色背景",exact=True).uncheck()
            original.screenshot(path="hud-browser-results/raptor-original-"+str(viewport["width"])+".png")
            lab.get_by_label("處理後PNG候選",exact=True).check()
            extracted=original.locator("img[data-source-png]")
            expect(extracted).to_have_count(5)
            lab.wait_for_function("""()=>Array.from(document.querySelectorAll('img[data-source-png]')).every(i=>i.complete&&i.naturalWidth===512&&i.naturalHeight===512)""")
            png_rows=extracted.evaluate_all("""imgs=>imgs.map(img=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(img,0,0);const p=x.getImageData(0,0,512,512).data;let count=0,edge=0,fringe=0;for(let k=0;k<p.length;k+=4){if(!p[k+3])continue;count++;const i=k/4,xx=i%512,yy=Math.floor(i/512);if(xx===0||xx===511||yy===0||yy===511)edge++;const r=p[k],g=p[k+1],b=p[k+2];if((r>=180&&r-g>=100&&r-b>=100)||(r>=180&&g>=160&&Math.min(r,g)-b>=120))fringe++;}return {direction:img.dataset.sourcePng,src:img.src,count,edge,fringe};})""")
            assert len({row["src"] for row in png_rows})==5
            artifact=Path("hud-browser-results/raptor-source-candidates")
            artifact.mkdir(exist_ok=True)
            records=[]
            for row in png_rows:
                assert row["count"]>1000 and row["edge"]==0 and row["fringe"]==0,{k:v for k,v in row.items() if k!="src"}
                raw=base64.b64decode(row.pop("src").split(",",1)[1],validate=True)
                assert raw[:8]==b"\x89PNG\r\n\x1a\n"
                name="raptor_source_"+row["direction"].lower()+".png"
                if viewport["width"]==1366:
                    (artifact/name).write_bytes(raw)
                else:
                    assert (artifact/name).read_bytes()==raw,"Desktop/mobile candidate extraction differs"
                records.append({**row,"file":name,"sha256":hashlib.sha256(raw).hexdigest(),"approved":False})
            if viewport["width"]==1366:
                (artifact/"candidate-index.json").write_text(json.dumps({"status":"unapproved-source-extraction","canvas":[512,512],"anchor":[256,384],"poses":records},indent=2),encoding="utf-8")
            original.screenshot(path="hud-browser-results/raptor-source-extracted-"+str(viewport["width"])+".png")
            directional=lab.get_by_test_id("raptor-source-direction-preview")
            for direction in ["N","S","NW","SW","NE","SE","W","E"]:
                directional.locator('[data-preview-direction="'+direction+'"]').click()
                expect(directional).to_have_attribute("data-selected",direction)
                expect(directional.locator('[data-preview-direction="'+direction+'"]')).to_have_attribute("aria-pressed","true")
                if direction in {"N","NE","W","SW","S"}:
                    expect(directional).to_have_attribute("data-candidate-state","available")
                    expect(directional.locator("img[data-selected-png]")).to_have_attribute("data-selected-png",direction)
                    assert directional.locator("img[data-selected-png]").get_attribute("src")==original.locator('img[data-source-png="'+direction+'"]').get_attribute("src")
                    expect(directional.get_by_test_id("raptor-source-anchor")).to_be_visible()
                else:
                    expect(directional).to_have_attribute("data-candidate-state","missing")
                    expect(directional.locator("img")).to_have_count(0)
                    expect(directional.get_by_role("status")).to_contain_text("不使用其他方向替代")
            directional.locator('[data-preview-direction="N"]').click()
            directional.get_by_label("候選錨點輔助線",exact=True).uncheck()
            expect(directional.get_by_test_id("raptor-source-anchor")).to_have_count(0)
            directional.get_by_label("候選錨點輔助線",exact=True).check()
            directional.screenshot(path="hud-browser-results/raptor-direction-preview-"+str(viewport["width"])+".png")
            lab.close()
        browser.close()
        print("HUD Chromium regression checks passed: desktop wheel/keys/clicks, touch, action feedback and avatar geometry.", flush=True)
finally:
    server.shutdown()
