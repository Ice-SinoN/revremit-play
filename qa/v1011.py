# ★v1.0.11（窓口 12-12 11:46・★虎雪 12-08「使わない絵は消してよい」）：名前違い・同じ絵の11組のうち、ゲームが使っていない方の絵を play から消した。
# v1.0 の確かめは find -name "<id>*" で探していて、ファイル名の頭（revremit_card_art_c2_）があるので見つからなかった＝ファイル名の中のどこにあっても見つける形にした。
# 使っている方は絵があり・一覧（manifest）にあり・CARDS にある。使っていない方は、ファイル・一覧・コードのどこにもない。python qa/v1011.py <html>
import sys,json,pathlib,re
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
PAIRS=[("f_k_kurenzenkai","f_k_kouranzenkai"),("f_k_ookami","f_k_ookaminooofuri"),("f_k_souhatsu","f_k_souhatsugiri"),("f_ku_nukemichikoumori","f_ku_nukemichinokoumori"),("f_ku_uranokarafuri","f_ku_uranokaraburi"),
  ("f_l_reiuchi","f_l_getsureiuchi"),("f_mi_naminokaigan","f_mi_naminokaigansen"),("f_mi_saitekiobi","f_mi_saitekiobiuchi"),("f_mi_sangoshiokaze","f_mi_sangonoshiokaze"),("f_r_itteseki","f_r_ittesaki"),("f_r_tsumenoissi","f_r_tsumenoisshi")]
OLD=[b for a,b in PAIRS]+["f_ku_shoukyuushi"]
files=[p for p in (root/"assets").rglob("*") if p.is_file()]
man=json.loads((root/"assets/manifest.json").read_text(encoding="utf-8"))
code="".join((p.read_text(encoding="utf-8",errors="ignore")) for p in list((root/"js").glob("*.js"))+list((root/"data").glob("*.js")))
for n in OLD:
  pat=re.compile(r"(^|[^a-z])"+re.escape(n)+r"([^a-z]|$)")
  f=[str(p.relative_to(root)) for p in files if pat.search(p.name)];m=[x for x in man if pat.search(x)];c=bool(pat.search(code))
  if f or m or c:R["ng"].append(["unused left",n,f[:2],m[:2],c])
for n,_ in PAIRS:
  name=f"revremit_card_art_c2_{n}_50x38.png"
  if not any(p.name==name for p in files):R["ng"].append(["used art missing",n])
  if not any(x.endswith(name) for x in man):R["ng"].append(["used not in manifest",n])

# ★v1.0.11 受け渡し 671ac989（1797048972-b7c5）：KAEDE の顔なし17枚・KURO の顔なし14枚（AD OK）と LUNA の戦闘シート（AD v2.40 OK）。
# LUNA のシートは 36コマを横1列（8064×224）で届いた → json（変えない・6×6 の並び＝コマ i は (i%6, i//6)）に合わせて、絵はそのまま 1344×1344 に並べなおした。
import hashlib
NEW={"f_k_fumitodomari": "aeb2d14462851fa0", "f_k_haisuinohi": "724919c4f1d1ef4d", "f_k_kurenzenkai": "7ba9db8544e16379", "f_k_ookami": "5cee80739ee4e883", "f_k_sotokaraissen": "75b653a28bdd207a", "f_k_souhatsu": "fc106fac13aef585", "f_ku_akaikusariwana": "588e44e7446f7085", "f_ku_kokyuushi": "7277a530143bb971", "f_ku_nimaijita": "bb8f529863d9db63", "f_ku_odorukodou": "0a1d64d71eeeb5d7", "k_benigiri": "d455d5690f3f0709", "k_dig1": "cb2c5631bc8955c4", "k_dig2": "0c1e78f1217af597", "k_enjin": "cf58deef8b7433ce", "k_fullbucket": "cf76118a72ec1267", "k_guren": "3f3071b21f323ce4", "k_hinoko": "c1d086183de664f8", "k_ichigeki": "dd0bcfe2068a1f61", "k_momijiarashi": "ef740d943d2f66c3", "k_oofuri": "fdc09a13d8a762b4", "k_shoubu": "0001742d7a6f0510", "ku_bagurase": "449d02480e0683ca", "ku_doukefuda": "ba82a7eb1f50fad1", "ku_freewheel": "ada837460cd826b2", "ku_ikitsugi": "9147f509e0dc96b7", "ku_kakushifuda": "550799efd6f91ae2", "ku_karaburi": "973706190a96ccab", "ku_kodou": "18bec1a889be616b", "ku_koumori": "1a72355b2f84b7e3", "ku_nukemichi": "4491e999e5cc0daf", "ku_shoukei": "6a6cf2d67e94e2b2"}
for n,h in NEW.items():
  f=root/f"assets/c2/cards/c2/revremit_card_art_c2_{n}_50x38.png"
  if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()[:16]!=h:R["ng"].append(["new card",n])
from PIL import Image
lj=json.loads((root/"assets/c2/characters/LUNA/c2/revremit_chr_LUNA_c2_sheet.json").read_text(encoding="utf-8"));li=Image.open(root/"assets/c2/characters/LUNA/c2/revremit_chr_LUNA_c2_sheet.png")
if li.size!=(lj["meta"]["size"]["w"],lj["meta"]["size"]["h"]) or any(f["frame"]["x"]+f["frame"]["w"]>li.size[0] or f["frame"]["y"]+f["frame"]["h"]>li.size[1] for f in lj["frames"]):R["ng"].append(["LUNA sheet size",li.size])
# ★v1.0.17 LUNA の戦闘シートは作り直し（AD v2.51）＝ sha は v1.0.17 のもの
if hashlib.sha256((root/"assets/c2/characters/LUNA/c2/revremit_chr_LUNA_c2_sheet.png").read_bytes()).hexdigest()[:16]!="4fca277d5b2dae82":R["ng"].append(["LUNA sheet"])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("(L)=>L.map(k=>[k,!!CARDS[k]])",[a for a,_ in PAIRS]+OLD);b.close()
for k,has in v:
  if (k in OLD)==has:R["ng"].append(["CARDS",k,has])
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
