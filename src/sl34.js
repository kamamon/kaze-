/* SL 3/4: 職業・戦技・装備と住人の人生 2026-11-29 */
const SL34 = {
  version:1,
  quality:['通常','良品','上質','名工','至高'],
  qualityRate:[0,.04,.08,.13,.18],
  weaponLevels:[12,40,100,220,450],
  // id, name, tier, category, requirements, stat mods, skills, passives, lore
  jobs:[
    ['sl34_spellblade','秘紋魔剣士',3,'W','warrior+mage;sl34cast>=30','2,2,4,1,1,4,0','fiS@1,icS@3,thS@5,sl34_arc@9','phys:8,mag:8','剣術と魔法を融合する秘伝の複合職。'],
    ['sl34_guardian','誓約守護騎士',3,'W','warrior+priest;sl34heal>=25','5,1,2,5,-1,1,1','cover@1,defUpA@3,smite@5,sl34_smite@9','phys:5,heal:8','戦士と聖職の複合職。仲間を癒やして守る。'],
    ['sl34_shadow','無影の射手',3,'T','thief+hunter;sl34aim>=30','0,0,3,-1,5,0,3','aim@1,venom@3,volley@5,sl34_aim@9','crit:9,eva:6','狩人と盗賊の技術を融合する。'],
    ['sl34_forge','戦工匠',3,'K','smith+warrior;sl34forge>=20','3,-1,4,3,-1,1,1','forgefire@1,sharpen@4,pierce@6,sl34_pierce@9','craft:24,phys:8','鍛冶と戦闘を両立する複合職。'],
    ['sl34_sage','巡礼賢者',3,'M','mage+priest;sl34nations>=3','0,5,-2,1,1,5,2','heal2@1,mb2@3,barrier@5,sl34_heal@9','mag:8,heal:12','世界を巡りながら魔法と治癒を研究する。'],
    ['sl34_sea','潮風の商船長',3,'C','merchant+sailor;ship;sl34trade>=15000','3,0,2,2,2,1,3','shanty@1,hook@3,tsunami@6,sl34_volley@9','trade:12,gold:12,fish:15','海運と交易を兼ねる複合職。'],
    ['sl34_medic','森の救命師',3,'P','herbalist+hunter;sl34heal>=40','2,3,0,1,3,4,2','cureAll@1,healA1@3,panacea@6,sl34_rain@9','heal:16,gather:12','薬草と野外救護の複合職。'],
    ['sl34_chef','祝祭宮廷料理長',3,'K','cook+merchant;sl34craft>=35','3,1,1,2,1,3,4','quickmeal@1,feast@4,cheer@6,sl34_heal@9','craft:18,income:8','料理と商才を備えた宮廷料理長。'],
    ['sl34_fist','烈心の武聖',4,'F','fighter+warrior;sl34punch>=50;arena>=2','4,-1,5,2,5,0,1','punch@1,charge2@4,sl34_punch@7,sl34_sweep@10','crit:12,phys:10','闘技場と拳の経験から開く固有の武術。'],
    ['sl34_warden','大地の開拓守',4,'N','farmer+miner;props>=1;sl34farm>=20','4,1,3,5,-1,1,2','k_plant@1,k_material@3,eaS@5,sl34_sweep@9','farm:30,gather:20','土地と鉱山に人生を捧げた守り手。'],
    ['sl34_chronicler','千生の記録者',5,'A','bard+scholar;sl34heirs>=1;fame>=300','1,5,0,1,2,5,4','song5@1,mb2@3,sl34_mind@7,sl34_rain@10','exp:14,mpc:10','世代を越えた記憶を歌う、主人公だけの隠し職。'],
    ['sl34_hero','星誓の継承者',5,'W','sl34_spellblade+sl34_guardian;clear;sl34heirs>=1','5,3,5,4,2,4,2','sl34_arc@1,sl34_smite@4,sl34_pierce@7,sl34_rain@10','phys:12,mag:10,heal:8','魔王討伐と世代継承で開く主人公固有の職。']
  ],
  evolutions:[
    ['pow1','sl34_power','渾身の強打',35,12,1.40,3],['sweep','sl34_sweep','旋風薙ぎ',45,18,1.38,4],
    ['punch','sl34_punch','烈心正拳',50,20,1.28,4],['aim','sl34_aim','一矢必中',30,15,1.42,3],
    ['pierce','sl34_pierce','破甲穿ち',40,20,1.45,4],['volley','sl34_volley','星雨連射',45,22,1.25,5],
    ['fiS','sl34_arc','紅蓮秘紋斬',35,18,1.50,5],['smite','sl34_smite','聖誓断罪',40,20,1.45,5],
    ['mb2','sl34_mind','星脈爆裂',40,22,1.35,7],['heal1','sl34_heal','慈光の癒し',30,12,1.75,3],
    ['healA1','sl34_rain','命樹の雨',40,22,1.55,8],['fi2','sl34_fire','蒼炎の秘術',40,20,1.42,5]
  ],
  data(c){if(!c.sl34||c.sl34.v!==1)c.sl34={v:1,uses:{},weapon:{},builds:[],cast:0,heal:0};const d=c.sl34;d.uses=d.uses||{};d.weapon=d.weapon||{};if(!Array.isArray(d.builds))d.builds=[];if(d.builds.length>5)d.builds.length=5;return d;},
  job(id){return this.jobs.find(j=>j[0]===id);},
  equipRule(j){const extra={sl34_spellblade:'st|R|0',sl34_guardian:'st|R|1',sl34_shadow:'bw||0',sl34_forge:'sw|H|1',sl34_sage:'hm,sp|L|1',sl34_sea:'sw,sp,bw||1',sl34_medic:'bw,dg||1',sl34_chef:'fn||1',sl34_fist:'sw||0',sl34_warden:'hm|H|1',sl34_chronicler:'bw||0',sl34_hero:'st|R|1'}[j.id],base=(JOBEQ[j.cat]||JOBEQ.S).split('|');if(!extra)return base.join('|');const e=extra.split('|'),merge=(a,b)=>Array.from(new Set(a.split(',').concat(b.split(',')).filter(Boolean))).join(',');return [merge(base[0],e[0]),merge(base[1],e[1]),base[2]==='1'||e[2]==='1'?'1':'0'].join('|');},
  visible(j){return !this.job(j.id)||!G||Object.values(G.chars).some(c=>c.kind!=='monster'&&(c.jobs[j.id]||canJob(c,j)));},
  cond(k,c){const d=this.data(c);switch(k){case 'sl34cast':return d.cast||0;case 'sl34heal':return d.heal||0;case 'sl34aim':return d.uses.aim||0;case 'sl34punch':return d.uses.punch||0;case 'sl34forge':return G.life.forge||0;case 'sl34trade':return G.stat.trade||0;case 'sl34craft':return G.stat.craft||0;case 'sl34farm':return G.life.farm||0;case 'sl34nations':return visitedNations();case 'sl34heirs':return c.id===G.hero?G.stat.heirs||0:0;default:return 0;}},
  count(c,sk){if(!c||!sk||c.kind==='monster')return;const d=this.data(c);d.uses[sk.id]=Math.min(99999,(d.uses[sk.id]||0)+1);if(sk.kind==='m')d.cast=(d.cast||0)+1;if(sk.kind==='h'||sk.kind==='r')d.heal=(d.heal||0)+1;this.checkEvolution(c);},
  checkEvolution(c){const d=this.data(c);this.evolutions.forEach(e=>{if(c.skills.includes(e[0])&&(d.uses[e[0]]||0)>=e[3]&&c.lv>=e[4]&&learn(c,e[1])&&!TEST)toast(esc(c.name)+'が「'+esc(e[2])+'」を会得した!');});},
  weaponRank(c,wt){const n=this.data(c).weapon[wt]||0;return this.weaponLevels.filter(v=>n>=v).length;},
  wt(c){const w=c.eq.w&&item(c.eq.w);return w&&WT[w.wt]?w.wt:null;},
  weaponWin(c){const w=this.wt(c);if(!w||c.dead||c.kind==='monster')return;const d=this.data(c),a=this.weaponRank(c,w);d.weapon[w]=Math.min(99999,(d.weapon[w]||0)+1);const b=this.weaponRank(c,w);if(b>a&&!TEST)toast(esc(c.name)+'の'+WT[w]+'熟練度が Rank '+b+' になった!');},
  set(c){const count={};Object.values(c.eq).map(item).filter(it=>it&&it.type==='equip'&&it.slot!=='a'&&it.tier>=0&&it.tier<=EQ_TOP).forEach(it=>count[it.tier]=(count[it.tier]||0)+1);const t=Object.keys(count).map(Number).sort((a,b)=>count[b]-count[a]||b-a)[0],n=t===undefined?0:count[t],body=c.eq.b&&item(c.eq.b),kind=body&&body.tier===t?body.wt:null;return {t,n,kind,name:t===undefined?'なし':TIER_M[t]+'級系列',atk:n>=2?(kind==='H'?5:3):0,def:n>=3&&kind==='H'?10:n>=2?5:0,int:n>=3&&kind==='R'?8:0,agi:n>=3&&kind==='L'?8:0,hp:n>=4?10:0,mp:n>=4&&kind==='R'?8:0};},
  qualityKey(id,q,plus){const it=item(id);if(!it||it.type!=='equip')return null;const b=it.baseId||it.id.split('+')[0],n=plus===undefined?(it.plus||0):plus;return q?b+'+'+n+'~q'+q:n?b+'+'+n:b;},
  qualityCost(it){const q=(it.quality||0)+1,tier=Math.max(0,Math.min(it.tier>=UNIQ_TIER?11:EQ_TOP,it.tier));return {q,mat:tier?'ore'+tier:'wood',need:q+1,gold:Math.max(100,Math.ceil(it.price*.35*q)),skill:[0,0,15,40,85][q]||0};},
  improve(id){const it=item(id);if(!it||it.type!=='equip'||it.tier<0||it.sp.cursed||!have(id)||(it.quality||0)>=4)return false;const o=this.qualityCost(it);if(!item(o.mat)||have(o.mat)<o.need||G.gold<o.gold||Smith.skill()<o.skill)return false;const k=this.qualityKey(id,o.q);if(!k||!item(k))return false;take(id);take(o.mat,o.need);G.gold-=o.gold;give(k);G.life.forge++;G.stat.craft++;addMin(60);return k;},
  snapshot(c,name){return {name:String(name||'ビルド').slice(0,16),job:c.job,eq:Object.assign({},c.eq),tactic:c.tactic};},
  applyBuild(c,b,temple){
    if(!b||!b.eq||!DB.jobs[b.job]||c.kind==='monster'&&b.job!==c.job)return '職業データがない';
    if(b.job!==c.job&&(!temple||!canJob(c,DB.jobs[b.job])))return '転職は神殿で、条件を満たして行う';
    const stock=Object.assign({},G.inv),oldJob=c.job,slots=Object.keys(SLOT_JP);
    for(const k of slots){const id=c.eq[k],it=id&&item(id);if(id&&id!==b.eq[k]){if(it&&it.sp.cursed&&!c.uncursed)return '呪われた装備は外せない';stock[id]=(stock[id]||0)+1;}}
    const trial=Object.assign({},c,{job:b.job});
    for(const k of slots){const id=b.eq[k];if(!id)continue;const it=item(id);if(!it||it.slot!==k||!canEquip(trial,it))return '装備条件を満たしていない';if(id===c.eq[k])continue;if(!(stock[id]>0))return '必要な装備を所持していない: '+it.name;stock[id]--;if(!stock[id])delete stock[id];}
    const newCurse=slots.some(k=>b.eq[k]&&b.eq[k]!==c.eq[k]&&item(b.eq[k]).sp.cursed);
    G.inv=stock;c.job=b.job;c.eq=Object.fromEntries(slots.map(k=>[k,b.eq[k]||null]));if(b.tactic&&TACTIC_JP[b.tactic])c.tactic=b.tactic;
    if(c.job!==oldJob){c.jobs[c.job]=c.jobs[c.job]||{lv:1,p:0};learnJobSkills(c);}if(newCurse)c.uncursed=false;const m=st(c);c.hp=Math.min(c.hp,m.mhp);c.mp=Math.min(c.mp,m.mmp);return null;
  },
  builds(c,temple){UI.open(s=>{const d=this.data(c);s.head('装備ビルド',esc(c.name));s.p('<small>5枠。職業・装備・作戦を記録。別の職業への復元は転職の神殿で行う。</small>');for(let i=0;i<5;i++){const b=d.builds[i];s.h('枠 '+(i+1));if(b){s.card('<b>'+esc(b.name)+'</b><br><small>'+esc(DB.jobs[b.job]?DB.jobs[b.job].name:b.job)+'・'+esc(TACTIC_JP[b.tactic]||'')+'<br>'+Object.values(b.eq).filter(Boolean).map(id=>esc(item(id)?item(id).name:id)).join(' / ')+'</small>');s.btn('復元',async()=>{if(await yn('このビルドを復元しますか?')){const err=this.applyBuild(c,b,temple);toast(err||'ビルドを復元した');}},{dis:b.job!==c.job&&!temple});}s.btn(b?'現在の構成で上書き':'現在の構成を保存',async()=>{const n=await askText('ビルド名',b?b.name:'ビルド'+(i+1),16);if(n)d.builds[i]=this.snapshot(c,n);});if(b)s.btn('削除',async()=>{if(await yn('この記録を削除しますか?'))d.builds[i]=null;});}});},
  open(i){let idx=i||0;UI.open(s=>{s.head('職業・戦技研究');const c=Menu.charTabs(s,idx,k=>idx=k,allChars());const d=this.data(c);s.btn('装備ビルド',()=>this.builds(c,false));if(c.kind!=='monster'){s.h('秘伝職・複合職');s.p('<small>条件達成で秘伝職が職業ツリーに現れる。転職は神殿で。</small>');this.jobs.forEach(j=>{const o=DB.jobs[j[0]],ok=canJob(c,o);s.card('<b>'+(this.visible(o)?esc(o.name):'？？？')+'</b> <span class="tag">'+(ok?'解放済':'未解放')+'</span><br><small>'+esc(reqText(o))+'</small>');});s.h('戦技の進化');this.evolutions.forEach(e=>{if(!c.skills.includes(e[0])&&!c.skills.includes(e[1]))return;const n=d.uses[e[0]]||0;s.card('<b>'+esc(DB.skills[e[0]].name)+' → '+esc(e[2])+'</b><br><small>'+(c.skills.includes(e[1])?'会得済':Math.min(n,e[3])+'/'+e[3]+'回・Lv'+e[4]+'以上')+'</small>');});s.h('武器種熟練度');Object.keys(WT).forEach(w=>{const n=d.weapon[w]||0,r=this.weaponRank(c,w);s.card(esc(WT[w])+'　Rank '+r+'<br><small>'+n+'勝'+(r<5?' / 次の段階 '+this.weaponLevels[r]:'・最高段階')+'・物理威力 +'+r*2+'%</small>');});}const a=this.set(c);s.h('装備セット');s.card(a.name+' '+a.n+'部位<br><small>攻撃+'+a.atk+'%・守備+'+a.def+'%・賢さ+'+a.int+'%・速さ+'+a.agi+'%・HP+'+a.hp+'%・MP+'+a.mp+'%<br>同ランクの武器・盾・頭・体で2〜4部位効果。</small>');});},
  qualityMenu(){UI.open(s=>{s.head('装備の品質仕上げ',fmt(G.gold)+'G');s.p('<small>強化値を維持したまま品質を1段階上げる。最大18%の基礎性能補正。成功確定。</small>');const ls=Object.keys(G.inv).map(item).filter(it=>it&&it.type==='equip'&&it.tier>=0&&!it.sp.cursed&&(it.quality||0)<4);if(!ls.length)s.p('対象の装備がない。');ls.forEach(it=>{const o=this.qualityCost(it);s.btn(esc(it.name)+' → '+this.quality[o.q],async()=>{if(await yn('品質を上げますか?')){const k=this.improve(it.id);toast(k?'「'+esc(item(k).name)+'」が完成した':'素材・資金・鍛冶の腕が不足');}},{sub:fmt(o.gold)+'G・'+esc(item(o.mat)?item(o.mat).name:o.mat)+'×'+o.need+'・鍛冶の腕'+o.skill+'以上',dis:!item(o.mat)||have(o.mat)<o.need||G.gold<o.gold||Smith.skill()<o.skill});});});}
};
{
  const f0=genBase;genBase=function(){const b=f0();SL34.evolutions.forEach(e=>{const a=b.skills[e[0]];if(!a)throw Error('Missing evolution '+e[0]);b.skills[e[1]]=Object.assign({},a,{id:e[1],name:e[2],pow:Math.round(+a.pow*e[5]),mp:+a.mp+e[6],desc:''});});SL34.jobs.forEach(j=>{b.jobs[j[0]]={id:j[0],name:j[1],tier:j[2],cat:j[3],req:j[4],mod:j[5],skills:j[6],pas:j[7],desc:j[8]};});return b;};
  Object.assign(COND_JP,{sl34cast:'攻撃魔法使用回数',sl34heal:'回復・蘇生使用回数',sl34aim:'狙い撃ち使用回数',sl34punch:'正拳突き使用回数',sl34forge:'鍛冶回数',sl34trade:'交易利益(G)',sl34craft:'製作回数',sl34farm:'収穫回数',sl34nations:'訪問した国',sl34heirs:'主人公の世代継承回数'});
  const cv=condVal;condVal=function(k,c){return k.startsWith('sl34')?SL34.cond(k,c):cv(k,c);};
  const cj=canJob;canJob=function(c,j){if((j.id==='sl34_chronicler'||j.id==='sl34_hero')&&c.id!==G.hero&&c.job!==j.id)return false;return cj(c,j);};
  const it0=item;item=function(key){if(!key||typeof key!=='string')return it0(key);const m=key.match(/^([^+~]+)\+(\d+)~q([1-4])$/);if(!m)return it0(key);if(ITEMC[key])return ITEMC[key];const n=+m[2],q=+m[3];if(n>999)return null;const b=it0(n?m[1]+'+'+n:m[1]);if(!b||b.type!=='equip')return null;const r=Object.assign({},b,{id:key,baseId:m[1],plus:n,quality:q,name:'['+SL34.quality[q]+'] '+b.name});['atk','def','int','agi','luk','hp','mp'].forEach(k=>{if(r[k]>0)r[k]=Math.ceil(r[k]*(1+SL34.qualityRate[q]));});r.desc=equipText(r)+'・品質:'+SL34.quality[q];return ITEMC[key]=r;};
  const st0=st;st=function(c){const r=st0(c),a=SL34.set(c);[['atk',a.atk],['def',a.def],['int',a.int],['agi',a.agi],['mhp',a.hp],['mmp',a.mp]].forEach(([k,v])=>{if(v)r[k]=Math.floor(r[k]*(1+v/100));});return r;};
  const w0=WMast.win;WMast.win=function(){w0.call(this);P().forEach(c=>SL34.weaponWin(c));};
  const wd=WMast.dmg;WMast.dmg=function(c){const w=SL34.wt(c);return wd.call(this,c)*(1+(w?SL34.weaponRank(c,w)*.02:0));};
  const g0=gainExp;gainExp=function(c,n){const r=g0(c,n);if(c.kind!=='monster')SL34.checkEvolution(c);return r;};
  const fs=FieldSkill.use;FieldSkill.use=async function(c,sk){const mp=c.mp;const r=await fs.call(this,c,sk);if(G&&c.mp<mp)SL34.count(c,sk);return r;};
}
/* Residents: deterministic identities, daily schedules, persistent lives. */
const Life34={
  roles:[['farmer','農業','house'],['smith','鍛冶','smith'],['merchant','商い','trade'],['herbalist','薬草研究','item'],['cook','料理','inn'],['scholar','学問','library'],['hunter','狩猟','guild'],['traveler','冒険','tavern'],['bard','演奏','tavern']],
  data(){if(!G.sl34world||G.sl34world.v!==1)G.sl34world={v:1,towns:{},adventurers:[],families:[],birthDue:0};return G.sl34world;},
  random(k){return mulberry(hstr(G.seed+':sl34:'+k));},
  profile(n,id,gen,day,prior){
    const r=this.random(id+':'+gen),R=a=>a[Math.floor(r()*a.length)],special=['guard','sailor','king','minister','queen','maid'].includes(n.k),kid=n.k==='kid'&&!prior,sex=prior?(r()<.5?'m':'f'):n.k==='f'||n.k==='maid'||n.k==='queen'?'f':n.k==='kid'?(r()<.5?'m':'f'):'m',a=kid?5+Math.floor(r()*10):prior?18+Math.floor(r()*12):n.k==='old'?58+Math.floor(r()*12):19+Math.floor(r()*37);
    const role=n.k==='merchant'?this.roles[2]:n.k==='sailor'?['sailor','航海','port']:n.k==='guard'?['warrior','警備','castle']:kid?['commoner','勉強','house']:special?['commoner',NPC_JP[n.k]||n.k,'castle']:R(this.roles);
    const name=(sex==='f'?R(NAMES_F):R(NAMES_M))+'・'+['リ','ノ','ヴァ','ル','ネ','ト'][hstr(id)%6];
    return {id,gen,name,sex,born:day-a*360-Math.floor(r()*360),life:72+Math.floor(r()*23),job:role[0],work:role[1],fac:role[2],pers:R(Object.keys(PERS)),race:n.race||'human',kind:n.k,special,trust:0,talkDay:0,last:day,career:Math.max(0,(a-16)*4),wealth:40+Math.floor(r()*400),home:[n.hx,n.hy],family:'',friends:[],history:prior?[prior.name+'の家系を継承']:['この町で育った'],past:prior?(prior.past||[]).concat([{name:prior.name,gen:prior.gen,age:Math.floor((day-prior.born)/360)}]).slice(-5):[]};
  },
  attach(s,M){
    const D=this.data(),key=s.id+(M.inC?':castle':'');let town=D.towns[key];if(!town)town=D.towns[key]={site:s.id,people:{},last:G.day};const fresh=!Object.keys(town.people).length;
    M.npcs.forEach(n=>{const id=key+':'+n.k+':'+n.hx+':'+n.hy;let p=town.people[id];if(!p)p=town.people[id]=this.profile(n,id,1,1);this.advance(p,G.day);n.lifeId=id;n.lifeTown=key;this.appearance(n,p);});
    if(fresh){const ps=Object.values(town.people).filter(p=>!p.special),ad=ps.filter(p=>p.kind!=='kid'),kids=ps.filter(p=>p.kind==='kid'),unpaired=new Set(ad.map(p=>p.id));let serial=0;
      ad.forEach(p=>{if(!unpaired.has(p.id))return;unpaired.delete(p.id);p.family=key+':family:'+serial++;const mate=ad.find(q=>unpaired.has(q.id)&&q.sex!==p.sex&&Math.abs(this.age(p)-this.age(q))<=15);if(mate){unpaired.delete(mate.id);mate.family=p.family;p.partner=mate.id;mate.partner=p.id;}});
      ad.forEach((p,i)=>p.friends=ad.filter(a=>a.id!==p.id&&a.family!==p.family).filter((a,j)=>j%3===i%3).slice(0,3).map(a=>a.id));
      kids.forEach((p,i)=>{const eligible=ad.filter(q=>this.age(q)-this.age(p)>=18);p.family=(eligible.length?eligible[i%eligible.length].family:ad[0]?.family)||key+':family:child';p.parents=eligible.filter(q=>q.family===p.family).map(q=>({id:q.id,gen:q.gen}));p.friends=kids.filter(a=>a.id!==p.id).slice(0,2).map(a=>a.id);});
    }
    town.last=G.day;return M;
  },
  advance(p,day){if(day<=p.last)return;const a=Math.floor((day-p.born)/360);
    if(!p.special&&a>=p.life){const at=p.born+p.life*360,old=Object.assign({},p),n={k:p.kind,hx:p.home[0],hy:p.home[1],race:p.race};const q=this.profile(n,p.id,p.gen+1,at,old);q.family=old.family;q.friends=old.friends;delete p.partner;delete p.parents;delete p.giftDay;delete p.recognized;if(old.job!=='commoner'&&old.career>=15&&hstr(old.id+':'+q.gen)%3!==0){q.job=old.job;q.work=old.work;q.fac=old.fac;q.history.push(old.work+'の家業を受け継いだ');}Object.assign(p,q);this.advance(p,day);return;}
    const adult=p.born+16*360,retire=p.born+65*360,cycles=Math.max(0,Math.floor((Math.min(day,retire)-adult)/7)-Math.floor((Math.max(p.last,adult)-adult)/7)),oldCareer=p.career;p.career=Math.min(9999,p.career+cycles);p.wealth=Math.min(999999,p.wealth+cycles*(2+hstr(p.id)%7));[[15,'一人前になった'],[60,'熟練者になった'],[180,'地域の名士になった']].forEach(([v,txt])=>{if(oldCareer<v&&p.career>=v)p.history.push(txt);});if(p.last<retire&&day>=retire)p.history.push('65歳で日々の仕事を退いた');p.history=p.history.slice(-8);
    if(p.kind==='kid'&&a>=16&&p.job==='commoner'){const role=this.roles[hstr(p.id)%this.roles.length];p.job=role[0];p.work=role[1];p.fac=role[2];p.history.push('16歳で'+role[1]+'の道へ進んだ');}p.last=day;
  },
  person(n){const t=this.data().towns[n.lifeTown];return t&&t.people[n.lifeId];},
  age(p){return Math.max(0,Math.floor((G.day-p.born)/360));},
  status(p){if(p.special)return p.kind==='guard'?'守備隊':p.work;if(this.age(p)<16)return '子ども';if(this.age(p)>=65)return '隠居・長老';return p.career>=180?'名士':p.career>=60?'熟練職人':p.career>=15?'一人前':'見習い';},
  schedule(p){const h=hour(),a=this.age(p);if(h<6||h>=21)return ['自宅・休息','home'];if(h<9)return ['朝の支度・買い物','market'];if(h<17)return [a<16?'勉強・遊び':a>=65?'散歩・休息':p.work,a>=65?'social':'work'];return ['交流・食事','social'];},
  appearance(n,p){if(p.special)return;const a=this.age(p),stage=a<16?'kid':a>=65?'old':p.sex==='f'?'f':'m',tag=p.gen+':'+stage;if(n.lifeLook===tag)return;n.lifeLook=tag;const o=npcLook(hstr(p.id+':'+p.gen),stage);if(p.race!=='human'&&RACE[p.race])Race.dress(o,p.race,a<16?'k':p.sex);n.o=o;},
  describe(p){const R=RACE[p.race];return esc(p.name)+'<br><small>'+this.age(p)+'歳・'+esc(R?R.name:p.race)+'・'+esc(PERS[p.pers][0])+'・'+esc(DB.jobs[p.job]?DB.jobs[p.job].name:p.job)+'<br>'+esc(this.status(p))+'・'+esc(this.schedule(p)[0])+'・親密度 '+p.trust+'/100・第'+p.gen+'代</small>';},
  social(p){if(p.talkDay!==G.day){p.talkDay=G.day;p.trust=Math.min(100,p.trust+2);}},
  familyOf(p,t){return Object.values(t.people).filter(q=>q.id!==p.id&&q.family&&q.family===p.family).map(q=>{const gap=this.age(q)-this.age(p);const spouse=p.partner===q.id&&q.partner===p.id,par=(p.parents||[]).some(x=>x.id===q.id&&x.gen===q.gen),child=(q.parents||[]).some(x=>x.id===p.id&&x.gen===p.gen);return esc(q.name)+(spouse?'（伴侶）':par?'（親）':child?'（子）':gap>=18?'（親世代）':gap<=-18?'（子世代）':'（同世代）');});},
  async talk(n,original){const p=this.person(n);if(!p||p.special)return original();this.advance(p,G.day);this.appearance(n,p);this.social(p);const t=this.data().towns[n.lifeTown],s=W.byId[t.site],rep=G.rep[s.nation]||0;
    const line=p.trust>=60?'また会えてうれしい。':p.trust>=20?'旅の調子はどう？':rep>=150?'お名前は聞いています。':'こんにちは、旅の方。';
    const a=await ask('<b>'+esc(p.name)+'</b>\n「'+line+'」\n<small>'+this.age(p)+'歳・'+esc(p.work)+'・'+esc(this.schedule(p)[0])+'・親密度 '+p.trust+'</small>',[{l:'話す・噂を聞く',v:'talk'},{l:'生活や家族を知る',v:'profile'},{l:'いやし草を贈る',v:'gift',dis:!have('herb')||p.giftDay===G.day}],{cancel:1});
    if(a==='talk')await original(this.age(p)<16?'kid':this.age(p)>=65?'old':p.sex==='f'?'f':'m');
    if(a==='profile')await say(this.describe(p)+'\n家族・同じ世帯: '+(this.familyOf(p,t).join('、')||'なし')+'\n友人: '+(p.friends.map(id=>t.people[id]).filter(Boolean).map(q=>esc(q.name)).join('、')||'なし')+'\n経歴: '+p.history.map(esc).join('、')+(p.past.length?'\n先代: '+p.past.map(q=>esc(q.name)).join('、'):''));
    if(a==='gift'&&p.giftDay!==G.day&&take('herb')){p.giftDay=G.day;p.trust=Math.min(100,p.trust+5);addMin(5);await say('「ありがとう！」\n親密度が上がった。');}
    if(p.trust>=40&&!p.recognized){p.recognized=true;addRep(s.nation,2);toast('地域での信頼が広がった（功績+2）');}
  },
  target(M,n,p){const phase=this.schedule(p)[1];if(phase==='home')return p.home;const fac=phase==='market'?'trade':phase==='social'?'tavern':p.fac,b=M.blds.find(b=>b.fac===fac);if(!b)return p.home;const x=b.door.x,y=b.door.y+1,d=[[1,0],[-1,0],[0,1],[2,0],[-2,0]],start=hstr(p.id)%d.length;
    for(let i=0;i<d.length;i++){const q=d[(start+i)%d.length],nx=x+q[0],ny=y+q[1];if(TownMap.passM(M,nx,ny)&&M.exits[ny*M.W+nx]===undefined&&!M.blds.some(b=>b.door.x===nx&&b.door.y+1===ny))return [nx,ny];}return p.home;},
  step(M,n,target){const [tx,ty]=target;if(n.x===tx&&n.y===ty)return;const blocked=new Set(M.npcs.filter(q=>q!==n).map(q=>q.y*M.W+q.x));M.blds.forEach(b=>blocked.add((b.door.y+1)*M.W+b.door.x));Object.values(M.start).forEach(q=>blocked.add(q.y*M.W+q.x));blocked.add(G.tm.y*M.W+G.tm.x);const ok=(x,y)=>TownMap.passM(M,x,y)&&M.exits[y*M.W+x]===undefined&&!blocked.has(y*M.W+x);
    const q=[[n.x,n.y,-1]],seen=new Set([n.y*M.W+n.x]);let best=-1,dist=Math.abs(n.x-tx)+Math.abs(n.y-ty);
    for(let i=0;i<q.length&&i<180;i++){const [x,y,first]=q[i],ds=Math.abs(x-tx)+Math.abs(y-ty);if(ds<dist){dist=ds;best=first;if(!ds)break;}DIRV.forEach(([dx,dy],d)=>{const nx=x+dx,ny=y+dy,k=ny*M.W+nx;if(!seen.has(k)&&ok(nx,ny)){seen.add(k);q.push([nx,ny,first<0?d:first]);}});}
    if(best>=0){const [dx,dy]=DIRV[best];n.d=best;n.x+=dx;n.y+=dy;n.tw={dx,dy,t0:performance.now()};}
  },
  directory(s){UI.open(sc=>{sc.head('住民の暮らし',esc(s.name));const D=this.data(),town=D.towns[s.id];if(!town){sc.p('町を歩くと住民の記録が作られる。');return;}const people=Object.values(town.people);sc.p('<small>'+people.length+'人・'+dateStr()+' '+timeStr()+'・住民は訪れていない日も成長する。</small>');sc.btn('身分に応じた地域交流',()=>this.socialEvent(s));people.forEach(p=>{this.advance(p,G.day);sc.btn(this.describe(p),()=>say(this.describe(p)+'\n世帯: '+(this.familyOf(p,town).join('、')||'なし')+'\n経歴: '+p.history.map(esc).join('、')+(p.past.length?'\n先代: '+p.past.map(q=>esc(q.name)).join('、'):'')));});});},
  adventurers(){const D=this.data();if(!D.adventurers.length&&W){W.sites.filter(s=>s.type==='capital').forEach(s=>{for(let i=0;i<3;i++){const id='sl34adv:'+s.id+':'+i,r=this.random(id),sex=r()<.5?'m':'f',names=sex==='m'?NAMES_M:NAMES_F;D.adventurers.push({id,name:names[Math.floor(r()*names.length)]+'・'+['銀翼','蒼星','翠風'][i],sex,pers:Object.keys(PERS)[Math.floor(r()*12)],job:['warrior','mage','hunter'][i],nation:s.nation,home:s.id,town:s.id,lv:2+Math.floor(r()*5),wins:0,quests:0,last:1,history:[],race:'human'});}});}
    D.adventurers.forEach(p=>{if(G.hires[p.id])return;const n=Math.floor((G.day-p.last)/7);if(n<=0)return;p.last+=n*7;p.wins+=n*(2+hstr(p.id)%4);p.quests+=n;p.lv=Math.min(99,p.lv+Math.floor(p.quests/3)-Math.floor((p.quests-n)/3));const places=W.sites.filter(s=>s.nation===p.nation&&s.fac&&s.fac.includes('tavern'));if(places.length)p.town=places[hstr(p.id+':'+Math.floor(p.quests/2))%places.length].id;const dungeons=W.sites.filter(s=>s.nation===p.nation&&s.type==='dungeon'&&s.lv<=p.lv+3);if(dungeons.length)p.history=[dungeons[hstr(p.id+':'+p.quests)%dungeons.length].name+'を探索',...p.history].slice(0,4);});return D.adventurers;
  },
  adventurerMenu(){UI.open(s=>{s.head('冒険者名鑑');const a=this.adventurers().slice().sort((a,b)=>b.lv-a.lv||b.quests-a.quests);s.p('<small>7日単位で独立活動し、職業修練・転職・装備更新・パーティ結成を行う。酒場で雇うと活動を終了し、職歴と装備を引き継ぐ。</small>');a.forEach(p=>s.card('<b>'+esc(p.name)+'</b> Lv'+p.lv+' '+esc(DB.jobs[p.job].name)+'<br><small>'+(G.hires[p.id]?'加入済':esc(W.byId[p.town]?.name||'旅先'))+'・勝利 '+p.wins+'・依頼 '+p.quests+'<br>パーティ: '+(p.partyName?esc(p.partyName)+'（'+p.partyMembers.map(esc).join('、')+'）':'単独')+'<br>装備: '+Object.values(p.gear||{}).filter(Boolean).map(id=>esc(item(id)?.name||id)).join(' / ')+'<br>職歴: '+Object.entries(p.jobs||{}).map(([id,lv])=>esc(DB.jobs[id]?.name||id)+'★'+lv).join('・')+'<br>'+[...(p.careerLog||[]),...p.history].map(esc).join('、')+'</small>'));});},
  applyChild(c,kd){if(!kd||c.sl34education)return;c.sl34education=true;Object.values(kd.education||{}).forEach(k=>{if(k==='combat'){c.base.str+=3;c.base.vit+=2;}if(k==='study'){c.base.int+=3;c.base.mp+=3;}if(k==='life'){c.base.luk+=3;c.base.agi+=2;}});},
  day(){const d=this.data();if(d.birthDue&&G.day>=d.birthDue){d.birthDue=0;if(G.spouse&&G.home&&G.kids.length<3){G.kids.push({name:'子ども'+(G.kids.length+1),born:G.day,unnamed:true});G.news=(G.news||[]).concat('新しい家族が生まれました。家族の記録で名前をつけられます。');}}if(G.tm&&TownMap.cur){const key=G.tm.id+(G.tm.in?':castle':'');const t=d.towns[key];if(t){Object.values(t.people).forEach(p=>this.advance(p,G.day));TownMap.cur.npcs.forEach(n=>{const p=this.person(n);if(p)this.appearance(n,p);});}}},
  family(){UI.open(s=>{const d=this.data(),h=hero(),sp=G.spouse&&G.chars[G.spouse];s.head('家族と社会の記録');s.card('<b>'+esc(h.name)+'</b> '+age()+'歳・第'+Line.st().gen+'代<br><small>伴侶: '+(sp?esc(sp.name):'なし')+'・子ども '+G.kids.length+'人</small>');s.h('子どもの成長');if(G.flags.kid&&!G.kids.length)s.btn('赤ちゃんに名前をつける',async()=>{const n=await askText('子どもの名前','ルル',8);if(n&&!G.kids.length)G.kids.push({name:n,born:G.flags.kid});});G.kids.forEach(k=>{const days=Math.max(0,G.day-k.born);s.card('<b>'+esc(k.name)+'</b><br><small>生後 '+days+'日・'+(k.joined?'旅に同行中':days>=120?'旅立ち可能':'育成中')+'</small>');if(k.unnamed)s.btn('名前をつける',async()=>{const n=await askText('子どもの名前',k.name,8);if(n){k.name=n;delete k.unnamed;}});if(!k.joined&&days<120){k.education=k.education||{};const milestone=[30,60,90].find(x=>days>=x&&!k.education[x]);if(milestone)s.btn(milestone+'日目の教育方針',async()=>{const a=await ask('どんなことを教えますか?', [{l:'武術（力・守り）',v:'combat'},{l:'学問（賢さ・MP）',v:'study'},{l:'生活（運・速さ）',v:'life'}],{cancel:1});if(['combat','study','life'].includes(a))k.education[milestone]=a;});}if(k.education)s.p('<small>教育 '+Object.keys(k.education).length+'/3回・旅立ちの能力に反映</small>');});if(sp&&G.home&&G.kids.length>0&&G.kids.length<3){s.btn(d.birthDue?'出産予定日まで '+Math.max(0,d.birthDue-G.day)+'日':'新しい家族を迎える相談',async()=>{if(await yn('新しい家族を迎える準備を始めますか?（60日後）'))d.birthDue=G.day+60;},{dis:!!d.birthDue||G.day-G.kids[G.kids.length-1].born<120});}s.h('家系の記録');d.families.slice().reverse().forEach(f=>s.card('第'+f.gen+'代 '+esc(f.hero)+'・伴侶 '+esc(f.spouse||'なし')+'<br><small>子: '+f.kids.map(esc).join('、')+'<br>継承した店: '+(f.properties||[]).map(esc).join('、')+(f.home?'<br>継承した自宅: '+esc(W.byId[f.home]?.name||f.home):'')+'</small>'));s.btn('既存の系譜・後継者',()=>Line.open());s.h('国ごとの社会的地位');W.nations.forEach((n,i)=>s.card(esc(n.name)+'　'+NOBLE[nobleRank(i)][0]+'<br><small>功績 '+fmt(G.rep[i]||0)+'・'+(G.bounty[i]?'賞金首 '+fmt(G.bounty[i])+'G':'犯罪の手配なし')+'</small>'));});}
};
{
  const g=TownMap.gen,gc=TownMap.genCastle;TownMap.gen=function(s){return Life34.attach(s,g.call(this,s));};TownMap.genCastle=function(s){return Life34.attach(s,gc.call(this,s));};
  const t=TownMap.talk;TownMap.talk=function(n){return Life34.talk(n,k=>t.call(this,k?Object.assign({},n,{k}):n));};
  TownMap.wander=function(){const M=this.cur;if(!M||TEST||!G||!G.tm||!M.npcs.length)return;M.lifeCursor=(M.lifeCursor||0)%M.npcs.length;for(let i=0;i<Math.min(4,M.npcs.length);i++){const n=M.npcs[M.lifeCursor++%M.npcs.length],p=Life34.person(n);if(n.st||n.tw||!p||p.special)continue;Life34.step(M,n,Life34.target(M,n,p));}};
  const d=newDay;newDay=function(){const r=d();Life34.day();return r;};
  const hires=Tavern.hires;Tavern.hires=function(s){return hires.call(this,s).concat(Life34.adventurers().filter(p=>p.town===s.id&&!G.hires[p.id]).map(p=>({key:p.id,name:p.name,sex:p.sex,emoji:p.sex==='f'?'👩':'🧑',job:p.job,lv:p.lv,pers:p.pers,race:p.race,fee:p.lv*80+100})));};
  const succ=Line.succeed;Line.succeed=async function(x,h,t){const d=Life34.data(),old={gen:Line.st().gen,hero:hero().name,spouse:G.spouse&&G.chars[G.spouse]?G.chars[G.spouse].name:'',kids:G.kids.map(k=>k.name),properties:G.props.map(p=>p.name),home:G.home?G.home.town:null};const r=await succ.call(this,x,h,t);if(r){d.families.push(old);d.birthDue=0;}return r;};
}

/* SL 3/4 follow-through: quality at manufacture, living adventurer companies,
   and rank-dependent town events. All additions migrate lazily. */
SL34.forgeQuality=function(id,skill,roll,critical=false){
  const it=item(id);if(!it||it.type!=='equip')return id;
  const score=Math.max(0,Math.min(100,skill*.38+Math.max(0,it.tier)*1.5+roll*36+(critical?12:0)));
  const q=score>=88?4:score>=68?3:score>=48?2:score>=26?1:0;
  const k=this.qualityKey(id,q);return k&&item(k)?k:id;
};
Object.assign(Life34,{
  progress(p){
    p.baseJob=p.baseJob||p.job;
    p.jobs=p.jobs||{};p.careerLog=p.careerLog||[];
    const q=Math.max(0,p.quests|0),base=p.baseJob;
    const rank=(n)=>Math.max(1,Math.min(10,1+Math.floor(n/3)));
    p.jobs[base]=Math.max(p.jobs[base]||1,rank(q));
    if(base==='hunter'&&q>=24)p.jobs.traveler=Math.max(p.jobs.traveler||1,rank(q-24));
    const target=base==='warrior'?'swordsman':base==='mage'?(hstr(p.id)%2?'firemage':'icemage'):base==='hunter'?'ranger':null;
    if(target&&p.job===base){const j=DB.jobs[target];if(j&&j.cond.length===0&&j.req.every(group=>group.some(id=>(p.jobs[id]||0)>=REQLV))){p.job=target;p.careerLog.push('依頼'+q+'件の経験で'+j.name+'に転職');}}
    if(p.job!==base){const gate=base==='hunter'?24+3*(REQLV-1):3*(REQLV-1);p.jobs[p.job]=Math.max(p.jobs[p.job]||1,rank(Math.max(0,q-gate)));}
    const c={job:p.job,kind:'human'},t=clamp(eqTier(p.lv)-1,0,11),plus=Math.min(3,Math.floor(q/40)),quality=Math.min(3,Math.floor(q/28));
    const [w,b]=starterGear(c,t),items={w,b,h:'hl'+t,s:'sh'+t},gear={};
    Object.entries(items).forEach(([slot,id])=>{if(id&&canEquip(c,item(id))){const k=SL34.qualityKey(id,quality,plus);if(k&&item(k))gear[slot]=k;}});
    if(JSON.stringify(p.gear)!==JSON.stringify(gear)){
      if(p.gear)p.careerLog.push('Lv'+p.lv+'で武具を更新（'+TIER_M[t]+'級）');
      p.gear=gear;
    }
    p.careerLog=p.careerLog.slice(-8);
  },
  companies(a){
    const groups={};
    a.forEach(p=>{p.partyId=null;p.partyName=null;p.partyMembers=[];if(!G.hires[p.id]&&p.quests>=3)(groups[p.home]||(groups[p.home]=[])).push(p);});
    Object.entries(groups).forEach(([home,members])=>{
      if(members.length<2)return;
      members.sort((a,b)=>a.id.localeCompare(b.id));const lead=members[0],name=(W.byId[home]?.name||'旅')+'の遠征隊';
      members.forEach(p=>{p.partyId='sl34company:'+home;p.partyName=name;p.partyMembers=members.map(x=>x.name);p.town=lead.town;});
    });
  },
  onHire(c,h){
    const p=this.data().adventurers.find(p=>p.id===h.key);
    if(!p)return;
    const job=c.job;
    Object.entries(p.jobs||{}).forEach(([id,lv])=>{if(!DB.jobs[id])return;const j=DB.jobs[id],n=clamp(lv,1,10),old=c.jobs[id];if(!old||old.lv<n)c.jobs[id]={lv:n,p:Math.ceil(JOBPTS[n-1]*JOBTM[j.tier])};c.job=id;learnJobSkills(c);});
    c.job=job;
    Object.entries(p.gear||{}).forEach(([slot,id])=>{const it=item(id);if(it&&it.slot===slot&&canEquip(c,it))c.eq[slot]=id;});
    c.sl34Career=(p.careerLog||[]).slice();
    p.partyId=null;p.partyName=null;p.partyMembers=[];
    fullHeal(c);
  },
  socialPlan(s){
    const rank=nobleRank(s.nation),titles=['地域の手伝い','従士の奉仕','騎士の巡回支援','男爵の施し','子爵の職人支援','伯爵の奨学会','侯爵の評議会','公爵の慈善祭'];
    return {rank,name:titles[rank],cost:rank===0?0:rank*125,rep:Math.min(6,rank+1),time:90+rank*15};
  },
  socialAvailable(s){
    const data=this.data();data.socialVisits=data.socialVisits||{};
    const last=data.socialVisits[s.nation];return last===undefined||G.day-last>=30;
  },
  attend(s){
    const a=this.socialPlan(s);
    if(!this.socialAvailable(s)||G.gold<a.cost)return false;
    this.data().socialVisits[s.nation]=G.day;
    G.gold-=a.cost;addRep(s.nation,a.rep);addMin(a.time);return true;
  },
  socialEvent(s){
    const a=this.socialPlan(s);
    UI.open(sc=>{sc.head(a.name,NOBLE[a.rank][0]);sc.p('地域の住民との交流。30日につき1回、国ごとの身分に応じた活動を行える。');sc.btn('参加する',async()=>{if(await yn(a.name+'に参加しますか?')){const ok=this.attend(s);await say(ok?'交流が深まった。功績+'+a.rep:'資金が不足しているか、すでに参加している。');}},{dis:!this.socialAvailable(s)||G.gold<a.cost,sub:fmt(a.cost)+'G・'+a.time+'分・功績+'+a.rep});});
  }
});
{
  const oldAdventurers=Life34.adventurers;
  Life34.adventurers=function(){const a=oldAdventurers.call(this);a.forEach(p=>{if(!G.hires[p.id])this.progress(p);});this.companies(a);return a;};
}
