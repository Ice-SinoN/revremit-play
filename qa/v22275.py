# ★v0.22.275 BUG-81・③ v3.21（ld 86 の直し・design 26-49 の B）：RIN は手帳も黒猫も「はじめから」・エリア2突破は伏兵だけ・最初のデッキはエリア2より前でも決められる・「…は使えない」はカードの名前で。python qa/v22275.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":667,"height":375});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{qaSetProgress({slot:1,nightMax:1,tutorial:true});const P=PRF();P.unlock.chars=CHAR_ORDER.slice();P.unlock.areas=[];const U=UNLOCK.chars.RIN,o={};
    o.start=U.start.slice();o.a2=U.a2.slice();const c0=unlockedCards(P);o.k0=["r_techou","r_kuroneko","r_fukuhei"].map(x=>c0.includes(x));
    const dd=defaultDeck("RIN");o.defHas=[dd.r_techou||0,dd.r_kuroneko||0];o.defErr=deckErrors(dd,"RIN");
    /* 270〜274 のころのセーブ：エリア2より前・RIN のデッキは最初のデッキのまま（手帳2枚） */
    P.decks=P.decks||{};P.decks.RIN=Object.assign({},dd);o.load=JSON.stringify(loadDeck("RIN"))===JSON.stringify(dd);
    const bad=Object.assign({},dd);const k=Object.keys(bad)[0];bad[k]--;bad.r_fukuhei=1;o.badErr=deckErrors(bad,"RIN");o.fn=CARDS.r_fukuhei.n;
    P.char="RIN";G=null;setScreen("title");showDeck();o.ok=!!document.querySelector("#ui")&&deckErrors(S.deck,"RIN").length===0;
    o.all=CHAR_ORDER.filter(c=>CHARS[c]&&deckErrors(defaultDeck(c),c).length).map(c=>[c,deckErrors(defaultDeck(c),c)]);/* 10人とも、エリアを1つも越えていなくても最初のデッキが決められる（③ deck_unlock_check と同じ見方） */
    P.unlock.areas=["RIN:a1","RIN:a2"];o.k2=unlockedCards(P).includes("r_fukuhei");return o}""")
  R["v"]=v
  if not ("r_techou" in v["start"] and "r_kuroneko" in v["start"]):R["ng"].append(["start",v["start"]])
  if v["a2"]!=["r_fukuhei"]:R["ng"].append(["a2",v["a2"]])
  if v["k0"]!=[True,True,False] or not v["k2"]:R["ng"].append(["unlocked",v["k0"],v["k2"]])
  if v["defErr"] or v["defHas"][0]!=2:R["ng"].append(["default",v["defErr"],v["defHas"]])
  if not v["load"] or not v["ok"]:R["ng"].append(["save270",v["load"],v["ok"]])
  if (v["fn"]+" は使えない") not in v["badErr"] or any("r_fukuhei" in x for x in v["badErr"]):R["ng"].append(["msg",v["badErr"]])
  if v["all"]:R["ng"].append(["firstdeck",v["all"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
