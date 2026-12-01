# ★v0.22.232 QA の気になる2つ：シムの列で強化ずみを灰色で残し「もう強化ずみ」／持ちこみの枠だけ強化ずみにしない（同じ id の自分のカードは強化ずみになれる）。描き直しの一枚絵3枚。python qa/v22232.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};newRunState("MT","YUKI",[],null,{night:1});G.deck[0].up=true;S.simTab=null;showSim();
    o.done=[...document.querySelectorAll('#simrow .simdone')].length;o.txt=(document.querySelector('#simrow .simdonet')||{}).textContent;o.cnt=document.querySelectorAll('#simrow .sw').length;o.deck=G.deck.filter(c=>!CD(c).gen).length;
    newRunState("MT","YUKI",[{char:"HINA",cards:[{id:"braking",up:false},{id:"h_youda",up:false}],parts:[]}],null,{night:9});G.row=G.map.findIndex(r=>r[0].a===4);RULES.rewardUp={4:1,5:1};
    let ok=0,carryUp=0,n=0;for(let i=0;i<400;i++){const ro=rewardOptions("battle"),u=rewardUpRoll(ro);n++;if(REWARD_CARRY&&u.has(REWARD_CARRY))carryUp++;if(!REWARD_CARRY&&ro.includes("braking")&&u.has("braking"))ok++}
    o.carryUp=carryUp;o.ownBrakingUp=ok;o.art=["join_sora","join_rin","ending_rin"].every(k=>ART_HAVE.has(`assets/c2/story/c2/revremit_story_${k}.png`));return o}""")
  R["v"]=v
  if v["done"]!=1 or v["txt"]!="もう強化ずみ":R["ng"].append(["sim",v["done"],v["txt"]])
  if v["carryUp"]!=0 or v["ownBrakingUp"]<1 or not v["art"]:R["ng"].append(["carry/art",v["carryUp"],v["ownBrakingUp"],v["art"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
