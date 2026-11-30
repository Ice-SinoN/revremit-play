/* ★v0.22.215 text-add v0.22.86（シナリオ班 11-30 11:10）：61章 役を引きついだ一文・59章／61章 ツリーの4段目の一文（③ v3.2 の仮の文を入れかえる）。
   ③の ld（ally3_ld.js）のあとに読む。数は ③の A3.T4 の今の数で埋める（もどす線で数が変わっても合う）。
   空ぶかし（k_dig1）の「次のアタック +」の数は、③のデータでは {k}（強化 ku）なので {k} のまま。 */
(function(){try{
  const C=typeof CARDS!=="undefined"?CARDS:null;if(!C)return;
  const D={f_k_haisuinohi:"{v}＋失ったエンジン耐久の半分（30まで）。耐久が半分以下なら ×1.5。",
    f_mi_kaisekidebug:"1枚引く・ジャマを全部消す。",
    f_ku_nimaijita:"山札の上1枚と手札1枚をすりかえ、写しを1枚（打つと消える）・グリッチ +1。",
    f_ku_nukemichikoumori:"{v} ダメージ・グリッチ +3。山札の上3枚の、アタックでない札を抹消。",
    f_r_itteseki:"手札を1枚捨てる（枚数に数える）。1枚引く・敵の次の2手が見える。",
    k_dig1:"回転 +2000・次のアタック +{k}。この番、ブローしない（1戦1回）。",
    s_dig1:"白・五線の音符の並びを逆にする・防御 {v}。",
    l_dig1:"防御 {v}。この番だけ、月の倍率が新月と満月で入れかわる。"};
  const A3=globalThis.ALLY3,ld77=A3&&A3.LD&&A3.LD.step>=77;
  if(ld77)Object.entries(D).forEach(([id,d])=>{if(C[id]){C[id].d=d;if(C[id].du)delete C[id].du}});
  const T=A3&&A3.T4||{},TR=typeof TREE!=="undefined"?TREE:{};
  const put=(ch,id,re,top,tip)=>(TR[ch]||[]).forEach(b=>{if(b.id!==id)return;if(b.top&&re.test(b.top))b.top=b.top.replace(re,top);
    b.tip=(b.tip||"").replace(re,"").replace(/。?$/,"。").replace(/^。$/,"")+tip});
  if(T.kuroGl)put("KURO","ku_t1",/・?戦闘のはじめにグリッチ \+\d+。?/,`・戦闘のはじめに、グリッチ +${T.kuroGl}`,`戦闘がはじまったとき、グリッチが ${T.kuroGl} たまった形で始まる。`);
  if(T.mioBlk)put("MIO","mi_ana",/・?(敵の予告が攻撃の番は防御|番のはじめ、敵の予告が攻撃なら防御) \+\d+。?/,`・番のはじめ、予告が攻撃なら防御 +${T.mioBlk}`,`番のはじめに、敵の次の予告が攻撃なら、防御 +${T.mioBlk}。`);
  if(T.lunaBlk)put("LUNA","l_seizu",/・?新月の番(は|のはじめに)防御 \+\d+。?/,`・新月の番のはじめに、防御 +${T.lunaBlk}`,`月が新月の番は、はじめに防御 +${T.lunaBlk}（ガードの新月の防御とは別に足す）。`);
  if(T.rinTh==="always")put("RIN","r_qmove",/・?昇格の枚数 −1。?|番の終わりの昇格の枚数が、いつも1少なくてよい。/,"・番の終わりの昇格の枚数が、いつも −1","番の終わりに昇格するのに要る枚数が、いつも 1 枚少なくなる。");
  if(T.soraTwo&&!T.soraTwoCap)put("SORA","s_tempo",/・?右の2つが同じ色でも強音(になる)?。?|五線の右の2つが同じ色でも強音になる。/,"・右の2つが同じ色でも、強音になる","強音の並びが、右の3つでなく右の2つでもよくなる（上乗せ・締めの決まりはそのまま）。");
}catch(e){console.warn("text86",e)}})();
