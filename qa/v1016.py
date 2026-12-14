# ★v1.0.16 design 30-2（★虎雪 12-14 18:35・v0.11.238）：KURO のランでは腐る5枚（qshift・clutchk・ebrake・heeltoe・fuelcut）が
# 報酬（持ちこみの枠も）・ミニカーの10枚・ゴーストの候補に出ない。ほかの子では出る。初期デッキ・デッキの画面は変えない。図鑑の5枚に1行。python qa/v1016.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();R={"ng":[]};errs=[]
SK=["qshift","clutchk","ebrake","heeltoe","fuelcut"]
JS="""([ch,SK])=>{PRF().unlock.chars=CHAR_ORDER.slice();newRunState('MT',ch,[]);if(G.ul)Object.keys(CARDS).forEach(id=>{if(!G.ul.cards.includes(id))G.ul.cards.push(id)});
 const seen={rw:0,carry:0,mc:0,gh:0};const hit=a=>a.filter(x=>SK.includes(x&&x.id||x)).length;
 for(let i=0;i<300;i++)seen.rw+=hit(rewardOptions(["normal","elite","boss"][i%3],3));
 const cp=RULES.carryCardP;RULES.carryCardP=1;G.bring=[{char:ch==="YUKI"?"HINA":"YUKI",rank:"S",cards:SK.map(id=>({id}))}];
 for(let i=0;i<100;i++){rewardOptions("normal",3);if(REWARD_CARRY&&SK.includes(REWARD_CARRY))seen.carry++}RULES.carryCardP=cp;G.bring=[];
 const d0=G.deck;G.deck=SK.map(id=>inst(id)).concat([...Array(12)].map(()=>inst("braking")));for(let i=0;i<100;i++)seen.mc+=hit(mcTen());G.deck=d0;
 for(let i=0;i<100;i++)seen.gh+=hit(ghostRareOpts());
 return{seen,pool:SK.filter(id=>CHARS[ch].pool.includes(id)),deckPool:SK.filter(id=>deckPool(ch).includes(id)).length,skip:(CHARS[ch].poolSkip||[]).join()}}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  k=pg.evaluate(JS,["KURO",SK]);y=pg.evaluate(JS,["YUKI",SK]);R["KURO"]=k;R["YUKI"]=y
  if k["skip"]!=",".join(SK):R["ng"].append(["poolSkip",k["skip"]])
  if any(k["seen"].values()) or k["pool"]:R["ng"].append(["KURO に出た",k])
  if k["deckPool"]!=y["deckPool"]:R["ng"].append(["デッキの画面は変えない（解放の数どおり＝YUKI と同じ）",k["deckPool"],y["deckPool"]])
  if not(y["seen"]["rw"] and y["seen"]["carry"] and y["seen"]["mc"]) or len(y["pool"])!=5:R["ng"].append(["YUKI では出る",y])
  c=pg.evaluate("""(SK)=>SK.concat(['braking','dblclutch']).map(id=>{CDX.sel=id;const h=cdxDetailHTML('card',[{id,seen:1}]);return[id,(h.match(/poolskip/g)||[]).length,h.includes('自転車（クロ）では出ない'),h.indexOf('poolskip')>h.indexOf('class="cdxd"')]})""",SK)
  R["cdx"]=c
  for id,n,t,o in c:
    if (id in SK)!=(n==1 and t and o):R["ng"].append(["図鑑",id,n,t,o])
  b.close()
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
