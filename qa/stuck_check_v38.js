// ★v3.8 ①v0.22.242 の救済の確かめ：MT・SORA・いちばん上のギア・手札がクイックシフト1枚（打てない）で番を始め、1枚引けるかを見る。
// 使い方：env CHAR=SORA NIGHT=10 MODE=MT POOL=prog EXTRA=data/text.js,js/night2.js POST=qa/stuck_check_v38.js node qa/ally3-sim.js 0 2>&1 | grep TEST
(function(){try{
 newRunState("MT","SORA");const ek=Object.keys(ENEMIES)[0];startBattleState(ek);
 B.gear=car().gears-1;B.rpm=redLo();const q=inst("qshift");B.hand=[q];
 const before=B.hand.length, ok0=preview(q).ok;
 startPlayerTurn(false);
 globalThis.__T={enemy:ek,qsPlayable:ok0,handBefore:before,handAfter:B.hand.map(x=>CD(x).n),playableAfter:B.hand.some(c=>preview(c).ok),log:(B.log||G.log||[]).slice(-4)};
}catch(e){globalThis.__T={err:String(e.stack).slice(0,300)}}
console.error("TEST "+JSON.stringify(globalThis.__T));})();
