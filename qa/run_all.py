# ★v0.22.293 全テストを1つの入口で回す（窓口 12-04 18:07）。build.py がなくなったので、play の中身（このフォルダ）をそのまま試す。
#   使い方（ゲームのフォルダで）：python3 qa/run_all.py [-j 2] [--only v2229] [--retry 1] [--out qa_result.txt] [--html index.html]
#   ・ゲームは http で開く（このフォルダを 127.0.0.1 の小さなサーバーで出す）。file:// だと絵が読めず（fetch・canvas）NG になるテストが多いため。
#     テストはそのまま（python qa/xxx.py <html>）。中で <html>.as_uri() を呼ぶので、そこだけ http の URL にかえて動かす。
#   ・qa/*.py（Playwright の画面のテスト）と、qa/*.js のうちエンジンのテスト（beta_cards・check_bugs・design10・tutorial_check）。
#   ・判定：出力の JSON（または Python の dict）の ng／NG・errors／errs が空なら OK。node のテストは「合計 N・NG k」の k＝0 で OK。
#   ・β の形を見るテスト（先に window.RR_BUILD="beta" を入れる）のため、サーバーは index.html の RR_BUILD="full" を「先に入っていればそちら」にかえて出す。
#   ・NG・FAIL は --retry の回数だけ回しなおす（たまに NG になるテスト：v22204・bug62・gg22142・ghost22137・gguard22150・v22279 など）。
#   ・最後に一覧（OK／NG／FAIL）を出す。--out でファイルにも書く。終わりのコード：全部 OK なら 0、ほかは 1。
import sys,os,re,json,ast,time,argparse,subprocess,threading,functools,pathlib
from concurrent.futures import ThreadPoolExecutor
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler

ROOT=pathlib.Path(__file__).resolve().parent.parent
SKIP_PY={  # 入口から外すもの（理由）
 "run_all":"この入口",
 "revremit_qa_bot":"ボットの道具（テストでない）",
 "pack22112":"昔の配る形（dist）を見る",
 "save_beta":"昔の β の保存の形を見る",
 "xfercam2279":"カメラの手動テスト（実機）",
}
NODE_TESTS=["beta_cards","check_bugs","design10","tutorial_check"]  # stuck_check_v38 は③の下見の道具（エンジンを読まない）なので外す

class Quiet(SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
  def end_headers(self):
    self.send_header("Cache-Control","no-store");super().end_headers()
  def do_GET(self):
    # play の index.html は RR_BUILD="full" と決めて書いてある。テストが先に window.RR_BUILD="beta" を入れたとき（build22197・bug22198・beta2281）は、そちらを使う形にして出す
    if self.path.split("?")[0].endswith(".html"):
      f=ROOT/self.path.split("?")[0].lstrip("/")
      if f.is_file():
        b=f.read_text(encoding="utf-8").replace('<script>window.RR_BUILD="full"</script>','<script>window.RR_BUILD=window.RR_BUILD||"full"</script>').encode("utf-8")
        self.send_response(200);self.send_header("Content-Type","text/html; charset=utf-8");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b);return
    return super().do_GET()

class Srv(ThreadingHTTPServer):
  def handle_error(self,request,client_address):pass  # テストがページを閉じたときの BrokenPipe は出さない

def serve():
  h=functools.partial(Quiet,directory=str(ROOT));srv=Srv(("127.0.0.1",0),h)
  threading.Thread(target=srv.serve_forever,daemon=True).start();return srv,srv.server_address[1]

WRAP=r'''
import sys,pathlib,runpy
H=pathlib.Path(sys.argv[2]).resolve();U=sys.argv[3]
_o=pathlib.Path.as_uri
def _as_uri(self):
  try:
    if pathlib.Path(self).resolve()==H:return U
  except Exception:pass
  return _o(self)
pathlib.PurePath.as_uri=_as_uri;pathlib.Path.as_uri=_as_uri
t=sys.argv[1];sys.argv=[t,str(H)]+sys.argv[4:]
runpy.run_path(t,run_name="__main__")
'''

def judge_py(out,code):
  t=out.strip()
  if not t:return "FAIL","出力なし（code %s）"%code
  i=t.find("{")
  if i>=0:
    d=None;rest=""
    try:d,j=json.JSONDecoder().raw_decode(t[i:]);rest=t[i+j:].strip()
    except Exception:
      for line in reversed(t.splitlines()):
        line=line.strip()
        if line.startswith("{"):
          try:d=ast.literal_eval(line);break
          except Exception:pass
    if isinstance(d,dict):
      ng=d.get("ng",d.get("NG"));er=d.get("errors",d.get("errs"))
      if ng is None and er is None:  # hina22110 の形：JSON のあとに errs のリスト
        try:er=ast.literal_eval(rest) if rest else []
        except Exception:er=[rest]
        ng=[]
      ng=ng or [];er=er or []
      if code not in (0,None) and not ng and not er:return "FAIL","code %s"%code
      return ("OK","") if not ng and not er else ("NG",(str(ng)[:300]+" "+str(er)[:200]).strip())
  m=re.search(r"^errors (\[.*\])\s*$",t,re.M)  # sell2237 の形
  if m:
    bad=[l for l in t.splitlines() if l.startswith("NG")]
    return ("OK","") if m.group(1)=="[]" and not bad and code==0 else ("NG",(m.group(1)+" "+" ".join(bad))[:300])
  return "FAIL",t[-300:].replace("\n"," ")

def judge_node(out,code):
  m=re.search(r"合計\s*(\d+)・NG\s*(\d+)",out)
  if m:return ("OK","") if m.group(2)=="0" and code==0 else ("NG","NG %s／%s: "%(m.group(2),m.group(1))+" | ".join(l[:120] for l in out.splitlines() if l.startswith("NG"))[:300])
  if code!=0:return "FAIL",out[-300:].replace("\n"," ")
  bad=[l for l in out.splitlines() if re.match(r"\s*(NG|✗|FAIL)",l)]
  return ("OK","") if not bad else ("NG"," | ".join(bad)[:300])

def run_one(kind,name,html,url,timeout):
  t0=time.time()
  try:
    if kind=="py":
      p=subprocess.run([sys.executable,"-c",WRAP,str(ROOT/"qa"/(name+".py")),str(html),url],cwd=ROOT,capture_output=True,text=True,timeout=timeout)
      st,msg=judge_py(p.stdout+("\n"+p.stderr[-400:] if p.returncode else ""),p.returncode)
    else:
      p=subprocess.run(["node",str(ROOT/"qa"/(name+".js"))],cwd=ROOT,capture_output=True,text=True,timeout=timeout)
      st,msg=judge_node(p.stdout+p.stderr,p.returncode)
  except subprocess.TimeoutExpired:st,msg="FAIL","時間切れ（%ds）"%timeout
  return name,st,msg,time.time()-t0

def main():
  ap=argparse.ArgumentParser();ap.add_argument("-j",type=int,default=2);ap.add_argument("--only",default="");ap.add_argument("--retry",type=int,default=1)
  ap.add_argument("--out",default="");ap.add_argument("--html",default="index.html");ap.add_argument("--timeout",type=int,default=420);ap.add_argument("--no-node",action="store_true")
  a=ap.parse_args()
  html=(ROOT/a.html).resolve();srv,port=serve();url="http://127.0.0.1:%d/%s"%(port,html.relative_to(ROOT).as_posix())
  jobs=[("py",f.stem) for f in sorted((ROOT/"qa").glob("*.py")) if f.stem not in SKIP_PY]
  if not a.no_node:jobs+=[("js",n) for n in NODE_TESTS if (ROOT/"qa"/(n+".js")).exists()]
  if a.only:jobs=[j for j in jobs if re.search(a.only,j[1])]
  print("テスト %d 本・%s・並べて %d"%(len(jobs),url,a.j),flush=True)
  res={};T0=time.time()
  def go(js):
    with ThreadPoolExecutor(a.j) as ex:
      for name,st,msg,dt in ex.map(lambda j:run_one(j[0],j[1],html,url,a.timeout),js):
        res[name]=(st,msg,dt);print("%-22s %-4s %5.0fs %s"%(name,st,dt,msg[:160]),flush=True)
  go(jobs)
  for r in range(a.retry):
    again=[j for j in jobs if res[j[1]][0]!="OK"]
    if not again:break
    print("— 回しなおし %d 回目：%d 本"%(r+1,len(again)),flush=True);go(again)
  srv.shutdown()
  n={k:sum(1 for v in res.values() if v[0]==k) for k in("OK","NG","FAIL")}
  lines=["全 %d 本：OK %d・NG %d・FAIL %d（%.0f 分）"%(len(res),n["OK"],n["NG"],n["FAIL"],(time.time()-T0)/60)]
  lines+=["%s %s %s"%(k,v[0],v[1][:300]) for k,v in sorted(res.items()) if v[0]!="OK"]
  print("\n".join(lines))
  if a.out:
    with open(a.out,"w",encoding="utf-8") as f:f.write("\n".join(lines)+"\n\n"+"\n".join("%s %s"%(k,v[0]) for k,v in sorted(res.items()))+"\n")
  sys.exit(0 if n["OK"]==len(res) else 1)

if __name__=="__main__":main()
