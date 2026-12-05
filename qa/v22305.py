# ★v0.22.305 ★虎雪 12-05 15:48：AT のドライブモード（エコ／スポーツ）を、前の戦闘で選んだまま次の戦闘でも使う。python qa/v22305.py <html>
#  ①はじめはエコ ②スポーツにした次の戦闘もスポーツ（ガソリンの上限・倍率もスポーツ）③同じラン・次のラン・つづきから（ランのセーブ）でも残る
#  ④キャラごと（HINA は YUKI の選びを引きつがない）⑤エコにもどせば次もエコ ⑥MT・MIO は関係なし ⑦戦闘の中は今までどおり（1ターンに1回・カードを出したら切りかえられない）
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const st=(ch,mode,k)=>{newRunState(mode||"AT",ch||"YUKI",[],null,{night:2});G.row=1;startBattleState(k||"van");return[B.drive,maxGas(),+atMultNow().toFixed(3)]};
    delete PRF().atDrive;
    o.first=st();o.ok=setDrive("sport");o.after=[B.drive,maxGas()];
    o.next=(()=>{G.row=2;startBattleState("sedan");return[B.drive,maxGas(),+atMultNow().toFixed(3)]})();
    o.inBattle=(()=>{startPlayerTurn(false);const a=B.drive;B.cards=1;const ok=setDrive("eco");return[a,ok,B.drive]})();
    o.save=(()=>{saveRun({s:"map"});const r=loadRun();return r&&r.G&&r.G.atDrive})();
    o.newRun=st();o.prof=JSON.stringify(PRF().atDrive);
    o.hina=st("HINA");
    o.back=(()=>{st();const ok=setDrive("eco");G.row=2;startBattleState("sedan");return[ok,B.drive]})();
    o.newRun2=st();
    o.mt=(()=>{st();setDrive("sport");newRunState("MT","YUKI",[],null,{night:2});G.row=1;startBattleState("van");return[driveOn(),+atMultNow().toFixed(3)]})();
    o.mio=(()=>{newRunState("AT","MIO",[],null,{night:2});G.row=1;startBattleState("van");return[driveOn(),setDrive("sport")]})();
    o.eco=st();o.sport=(()=>{setDrive("sport");return[maxGas(),+atMultNow().toFixed(3)]})();
    clearRun();delete PRF().atDrive;return o}""")
  b.close()
R["v"]=v
if v["first"][0]!="eco" or not v["ok"] or v["after"][0]!="sport":R["ng"].append(["first",v["first"],v["after"]])
if v["next"][0]!="sport":R["ng"].append(["next",v["next"]])
if v["next"][1:]!=v["sport"] or v["first"][1:]==v["sport"]:R["ng"].append(["gas/mult",v["next"],v["first"],v["sport"]])
if v["inBattle"]!=["sport",False,"sport"]:R["ng"].append(["inBattle",v["inBattle"]])
if v["save"]!="sport":R["ng"].append(["save",v["save"]])
if v["newRun"][0]!="sport" or '"YUKI":"sport"' not in v["prof"]:R["ng"].append(["newRun",v["newRun"],v["prof"]])
if v["hina"][0]!="eco":R["ng"].append(["hina",v["hina"]])
if v["back"]!=[True,"eco"] or v["newRun2"][0]!="eco":R["ng"].append(["back",v["back"],v["newRun2"]])
if v["mt"]!=[False,1] or v["mio"]!=[False,False]:R["ng"].append(["mt/mio",v["mt"],v["mio"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
