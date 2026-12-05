# ★v0.22.296 ③ v3.34（★v0.22.300 ③ v3.36：終夜楽章 ×7→×8〈強化 ×11→×12〉）（LD 11-205・design 26-63）：夜のカード3枚の形の見なおし。盤の外＝駒を外さない・この番の弓 +{v}（長押しなし）／終夜楽章＝音符を消さずに 数 ×{v}（倍率なし・最大 {k}）／おやすみモード＝グリッチ +1（強化 2）・心拍 −15。
#  数・文・fx と、戦闘で打ったときの動き（駒が残る・音符が残る・ダメージ＝min(k, 数×v)・グリッチ +1）。python qa/v22296.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={c:{}};for(const id of ["s_nt2","r_dig1","ku_nt1","f_k_haisuinohi"]){const c=CARDS[id];o.c[id]={d:c.d,v:c.v,vu:c.vu,k:c.k,ku:c.ku,hr:c.hr,fx:JSON.stringify(c.fx),lp:c.lp||null}}
    const play=(ch,id,setup)=>{newRunState("MT",ch,[],null,{night:3});startBattleState("van");B.e.hp=B.e.maxhp=999;B.e.block=0;B.gas=9;setup&&setup();B.hand=[inst(id)];const h0=B.e.hp;try{doPlay(0,true)}catch(e){return{err:String(e)}}return{dmg:h0-B.e.hp}};
    o.sora=(()=>{const r=play("SORA","s_nt2",()=>{B.staff=["r","g"]});return Object.assign(r,{left:(B.staff||[]).length})})();
    o.sora9=(()=>{const r=play("SORA","s_nt2",()=>{B.staff=["r","r","r","r","r","r","r","r"]});return r})();
    o.rin=(()=>{const r=play("RIN","r_dig1",()=>{B.piece="knight";B.pieceT=2});return Object.assign(r,{piece:B.piece,bow:typeof ALLY3!=="undefined"?ALLY3.turnVal("dgBow"):null})})();
    o.kuro=(()=>{let g0=0;const r=play("KURO","ku_nt1",()=>{B.gl=0;g0=0});return Object.assign(r,{gl:(B.gl||0)-g0})})();
    return o}""")
  R["v"]=v;c=v["c"]
  if c["s_nt2"]["d"]!="音符の数 ×{v} ダメージ（倍率なし・最大 {k}）。音符は消さない。" or (c["s_nt2"]["v"],c["s_nt2"]["vu"],c["s_nt2"]["k"])!=(8,12,40) or "ntRedCount" not in c["s_nt2"]["fx"]:R["ng"].append(["s_nt2",c["s_nt2"]])
  if c["r_dig1"]["d"]!="この番、弓のアタック +{v}。" or c["r_dig1"]["v"]!=10 or c["r_dig1"]["lp"] or "dgKeepBow" not in c["r_dig1"]["fx"]:R["ng"].append(["r_dig1",c["r_dig1"]])
  if (c["ku_nt1"]["v"],c["ku_nt1"]["vu"],c["ku_nt1"]["hr"])!=(1,2,-15) or c["ku_nt1"]["d"]!="心拍 −15・グリッチ +{v}。":R["ng"].append(["ku_nt1",c["ku_nt1"]])
  if (v["sora"].get("left") or 0)<2 or v["sora"].get("dmg")!=8*v["sora"].get("left",0):R["ng"].append(["sora_play",v["sora"]])
  # 終夜楽章：打つと音符が並ぶので、消えていない＝打ったあとの数 ×7
  if v["sora9"].get("dmg")!=40:R["ng"].append(["sora_cap",v["sora9"]])
  if v["rin"].get("piece")!="knight" or v["rin"].get("bow")!=10:R["ng"].append(["rin_play",v["rin"]])
  if v["kuro"].get("gl")!=1:R["ng"].append(["kuro_play",v["kuro"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
