import gi,sys,json,os
gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
# usage: wk.py file W H rm lang steps.json
page,W,H,rm,steps=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]=='1',json.load(open(sys.argv[5]))
Gtk.Settings.get_default().set_property('gtk-enable-animations',not rm)
ctx=WebKit2.WebContext.new_ephemeral();wv=WebKit2.WebView.new_with_context(ctx);s=wv.get_settings()
s.set_enable_write_console_messages_to_stdout(True);s.set_allow_file_access_from_file_urls(True);s.set_allow_universal_access_from_file_urls(True)
s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.NEVER)
s.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 26_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/159.0 Mobile/15E148 Safari/604.1')
um=wv.get_user_content_manager();um.add_script(WebKit2.UserScript.new("window.addEventListener('error',e=>console.log('PAGEERR '+e.message+' '+e.lineno));window.tapAt=(x,y,el)=>{el=el||document.elementFromPoint(x,y);if(!el)return 'none';const o={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:Math.floor(Math.random()*1e6)+2,pointerType:'touch',isPrimary:true,button:0,buttons:1};el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new PointerEvent('pointerup',{...o,buttons:0}));el.dispatchEvent(new MouseEvent('click',o));return el.tagName+'.'+(el.id||el.className)};window.tapEl=q=>{const e=typeof q=='string'?document.querySelector(q):q;if(!e||!e.offsetParent)return 'no '+q;const r=e.getBoundingClientRect();return tapAt(r.left+r.width/2,r.top+r.height/2)};",WebKit2.UserContentInjectedFrames.TOP_FRAME,WebKit2.UserScriptInjectionTime.START,None,None))
w=Gtk.OffscreenWindow() if os.environ.get('OFFSCREEN') else Gtk.Window();w.set_default_size(W,H);wv.set_size_request(W,H);w.add(wv);w.show_all()
i=[0]
def nxt():
    if i[0]>=len(steps): Gtk.main_quit();return False
    k,v=steps[i[0]];i[0]+=1
    if k=='wait': GLib.timeout_add(v,nxt)
    elif k=='js':
        def d(o,r):
            try:
                x=o.evaluate_javascript_finish(r);print('>',(x.to_string() or '')[:700],flush=True)
            except Exception as e: print('JSERR',e,flush=True)
            nxt()
        wv.evaluate_javascript(v,-1,None,None,None,d)
    elif k=='shot':
        def d2(o,r):
            sf=o.get_snapshot_finish(r);sf.write_to_png(v);nxt()
        wv.get_snapshot(WebKit2.SnapshotRegion.VISIBLE,WebKit2.SnapshotOptions.NONE,None,d2)
    return False
st=[0]
def lc(v,e):
    if e==WebKit2.LoadEvent.FINISHED and not st[0]: st[0]=1;GLib.timeout_add(900,nxt)
wv.connect('load-changed',lc);wv.connect('web-process-terminated',lambda *a:(print('CRASH'),Gtk.main_quit()))
wv.load_uri(page);GLib.timeout_add(110000,Gtk.main_quit);Gtk.main()
