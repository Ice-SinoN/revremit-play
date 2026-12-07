# ★v0.22.210〜215（v0.22.215 で text-add v0.22.86 の 59・61章も） ③ v3.2 を1版に1つずつ（ld 72〜77）。python qa/v22210.py <html>  … 版の番号から、今の ld の段と、その前後の効き目を見る
import sys,json,pathlib,re
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();html=hp.as_uri();R={"ng":[]};errs=[]
_m=re.search(r"v0\.22\.(\d+)",hp.name) or re.search(r'const VERSION="[^"]*v0\.22\.(\d+)',(hp.parent/"js/screens.js").read_text(encoding="utf-8"));ver=int(_m.group(1)) if _m else 999  # ★v1.0 版の名前が v1.0 になった＝いちばん新しい扱い  # ★v0.22.293 play の index.html でも（版は js/screens.js から）
want=min(77,72+ver-210);want=min(77,72+ver-210)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const A3=ALLY3;return {step:A3.LD.step,last:A3.LD.steps[A3.LD.step],T4:Object.assign({},A3.T4),
    hai:(CARDS.f_k_haisuinohi||{}).d,kt:((TREE.KURO||[]).find(b=>b.id==='ku_t1')||{}).top||'',dig:(CARDS.k_dig1||{}).d,nuke:(CARDS.f_ku_nukemichikoumori||{}).d}}""")
  R.update(v);R["want"]=want
  if ver>=252: # ★v0.22.252 ld 78〜（③ v3.11〜）は v22252.py ほかで見る＝ここは 77 より前にもどっていないかだけ
    if v["step"]<77:R["ng"].append(["step",v["step"],">=77"])
  elif v["step"]!=want or not v["last"].startswith(["v2.7","v2.8","v2.9","v3.0","v3.1","v3.2"][want-72]):R["ng"].append(["step",v["step"],want])
  T=v["T4"];exp={"kuroGl":3,"mioBlk":2,"lunaBlk":5}
  for i,(k,x) in enumerate(exp.items()):
    on=want>=72+i
    if on and T.get(k)!=x: R["ng"].append(["t4",k,T.get(k)])
    if not on and T.get(k): R["ng"].append(["t4early",k,T.get(k)])
  if (want>=75)!=bool(T.get("rinTh")):R["ng"].append(["rin",T.get("rinTh")])
  if (want>=76)!=bool(T.get("soraTwo")):R["ng"].append(["sora",T.get("soraTwo")])
  if want<77 and "4分の1" not in (v["hai"] or ""):R["ng"].append(["early2616",v["hai"]])
  if want>=77 and "失ったエンジン耐久の半分" not in (v["hai"] or ""):R["ng"].append(["2616",v["hai"]])
  if want>=77 and ("戦闘のはじめに、グリッチ +3" not in v["kt"] or not (v["dig"] or "").startswith("回転 +2000・次のアタック")):R["ng"].append(["text86",v["kt"],v["dig"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
