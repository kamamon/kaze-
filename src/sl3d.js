/* Thousand Lives 3D bridge. The original game remains the source of truth. */
(() => {
  'use strict';
  if (typeof document === 'undefined' || TEST) return;
  const BASE = new URL('.', document.baseURI);
  const ROOT = new URL('assets/3d/', BASE);
  const KEY = 'thousand-lives:3d:v1';
  const safe = s => typeof s === 'string' && /^[a-zA-Z0-9_-]+$/.test(s);
  const cfg = { monsters:{}, families:{}, props:{} };
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== 'off'; } catch (_) {}
  let T, Loader, Clone, renderer, scene, camera, fieldHost, toggle, battleHost, lastField, lastBattle;
  let terrain, terrainCells = [], actors = [], mixers = [], transient = [], player, npcGroup, fieldCenter, fieldMode, active = '', lastFrame = 0, failed = false, started = false;
  const pool = new Map(), loaded = new Map(), pending = new Map(), missing = new Set();
  const MAX_MODELS = 12, R = 6;
  const geom = {}, mat = {};
  const cfgURL = new URL('manifest.json', ROOT);
  const css = document.createElement('style');
  css.textContent = '.sl3d-host{overflow:hidden;background:#152830;position:relative}.sl3d-field{position:absolute;inset:0;z-index:2;touch-action:none}.sl3d-host canvas{display:block;width:100%;height:100%;touch-action:none}.sl3d-toggle{position:absolute;right:5px;top:5px;z-index:4;background:rgba(13,24,37,.92);color:#f4e5b1;border:1px solid #c6b678;border-radius:8px;padding:6px 10px;font-size:12px;min-height:34px}.sl3d-label{position:absolute;left:7px;bottom:6px;color:white;font-size:11px;text-shadow:0 1px 4px black;pointer-events:none;background:#122027b0;padding:4px 7px;border-radius:4px}.sl3d-battle{height:clamp(126px,24vh,230px);flex:0 0 auto;border-bottom:1px solid #c6b678}.sl3d-battle-switch{position:relative;align-self:flex-end;margin:3px 6px;min-height:32px;background:#233453;border:1px solid #776b45;border-radius:6px;padding:4px 9px;color:#f3e8be}.sl3d-compact .en .sp{width:40px!important;height:40px!important}.sl3d-compact.bten{min-height:70px;padding:4px;gap:2px 6px}.sl3d-compact .en{min-width:48px}.sl3d-field .sl3d-label{max-width:78%}';
  document.head.appendChild(css);
  const node = (tag, cls, parent) => { const n=document.createElement(tag); n.className=cls; if(parent)parent.appendChild(n); return n; };
  function controls() {
    if(toggle || !$('cvwrap')) return;
    const w=$('cvwrap'); fieldHost=node('div','sl3d-host sl3d-field',w); fieldHost.hidden=true;
    toggle=node('button','sl3d-toggle',w); toggle.type='button'; toggle.onclick=()=>setEnabled(!enabled);
    fieldHost.label=node('span','sl3d-label',fieldHost);
    fieldHost.addEventListener('pointerup', e=>{
      if (!enabled || failed || active!=='field' || !Ctl.o.touch || !Ctl.free() || !terrain || !renderer) return;
      if (e.target!==renderer.domElement || e.button>0) return;
      const r=renderer.domElement.getBoundingClientRect(); if(!r.width||!r.height)return;
      const ray=new T.Raycaster();
      ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
      const hit=ray.intersectObject(terrain,false)[0]; if(!hit)return;
      const cell=terrainCells[hit.instanceId]; if(!cell)return;
      const p=Field.scene().pos();
      if(cell.x===p[0]&&cell.z===p[1]) Field.act();
      else { Ctl.cancelWalk(); Ctl.walkTo(cell.x,cell.z); }
    });
    syncToggle();
  }
  function syncToggle() { if(toggle){toggle.textContent=failed?'2D（3D利用不可）':enabled?'3D → 2D':'2D → 3D'; toggle.disabled=failed;} }
  function setEnabled(v) {
    enabled=!!v; try{localStorage.setItem(KEY,enabled?'on':'off');}catch(_){}
    syncToggle(); if(enabled) init(); else detach();
    if(B && B.dom) mountBattle(); else if(G && W && !UI.stack.length) Field.render();
  }
  function detach() {
    if(fieldHost)fieldHost.hidden=true;
    if(battleHost){battleHost.hidden=true; if(battleHost.parentElement)battleHost.parentElement.querySelector('.bten')?.classList.remove('sl3d-compact');}
    if(renderer && renderer.domElement.parentNode) renderer.domElement.remove();
    active=''; clearScene();
  }
  function fail(e) { if(failed)return; failed=true; console.warn('SL3D fallback:',e); detach(); syncToggle(); if(battleHost?.parentElement){const b=battleHost.parentElement.querySelector('.sl3d-battle-switch');if(b){b.textContent='3D利用不可・2D表示';b.disabled=true;}} }
  async function init() {
    if(started||failed||!enabled)return; started=true;
    try {
      const [three, loader, skeleton] = await Promise.all([
        import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/utils/SkeletonUtils.js')
      ]);
      T=three; Loader=loader.GLTFLoader; Clone=skeleton.clone;
      renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
      renderer.domElement.addEventListener('webglcontextlost', e=>{e.preventDefault();fail('WebGL context lost');});
      geom.box=new T.BoxGeometry(1,1,1); geom.sphere=new T.SphereGeometry(1,12,8); geom.cone=new T.ConeGeometry(1,1,8);
      geom.cylinder=new T.CylinderGeometry(1,1,1,10); geom.rock=new T.IcosahedronGeometry(1,0); geom.ring=new T.TorusGeometry(1,.075,6,24);
      mat.instance=new T.MeshStandardMaterial({roughness:.94});
      try {const r=await fetch(cfgURL,{cache:'no-cache'});if(r.ok){const j=await r.json();for(const k of Object.keys(cfg)) if(j[k]&&typeof j[k]==='object')Object.assign(cfg[k],j[k]);}}catch(e){console.warn('SL3D manifest:',e);}
      if(B&&B.dom)mountBattle();
      requestAnimationFrame(frame);
    } catch(e){fail(e);}
  }
  function material(c) {
    const k=new T.Color(c).getHexString();
    return mat[k]||(mat[k]=new T.MeshStandardMaterial({color:'#'+k,roughness:.82}));
  }
  function shape(g,type,c,x,y,z,sx,sy,sz,rot=0) {
    const m=new T.Mesh(geom[type],material(c)); m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.z=rot;g.add(m);return m;
  }
  function clearScene() {
    for(const a of actors) {if(a.mixer){a.mixer.stopAllAction();a.mixer.uncacheRoot(a.model);} a.live=false;}
    actors=[]; mixers=[]; transient=[]; player=null; npcGroup=null; terrain=null; terrainCells=[]; lastField=null;lastBattle=null;fieldCenter=null;
    if(scene){scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});scene.clear();} scene=null;
  }
  function newScene(mode, sky, fogNear, fogFar) {
    clearScene(); active=mode; scene=new T.Scene();scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,fogNear,fogFar);
    camera=new T.PerspectiveCamera(mode==='battle'?43:48,1,.08,90);
    scene.add(new T.HemisphereLight(0xe3edff,0x625043,2.25));
    const sun=new T.DirectionalLight(0xffe2b2,2.4);sun.position.set(-6,11,5);scene.add(sun);
  }
  function attach(host) {if(renderer.domElement.parentNode!==host)host.prepend(renderer.domElement);host.hidden=false;}
  function resize(host) {const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return false;
    if(renderer.domElement._w!==w||renderer.domElement._h!==h){renderer.setSize(w,h,false);renderer.domElement._w=w;renderer.domElement._h=h;camera.aspect=w/h;camera.updateProjectionMatrix();}return true;}
  function variant(x,z,n=0){return ((Math.imul(x+37,73856093)^Math.imul(z+71,19349663)^Math.imul(n+17,83492791))>>>0)/4294967295;}
  function cell(x,z) {
    if(fieldMode==='world'){
      const i=z*W.S+x, valid=x>=0&&z>=0&&x<W.S&&z<W.S;
      const t=valid?Season.t(i):0,site=valid?W.at.get(i):null;
      const height=TER_K[t]===0?-.12:({4:.22,5:1.45,15:.28,16:.18,25:.2,28:1.6,29:1.5}[t]||0);
      return {x,z,height,color:TER_COL[t]||'#5c8e47',t,site:site&&!(site.hid&&!Poi.ext.mist.vis())?site:null};
    }
    if(fieldMode==='town'){
      const M=TownMap.cur, valid=x>=0&&z>=0&&x<M.W&&z<M.H, i=z*M.W+x;
      const g=valid?M.g[i]:0,o=valid?M.o[i]:0;
      const base={sand:'#b9a879',snow:'#d9e4e9',waste:'#64545a',grass:'#71934e'}[M.gk]||'#71934e';
      return {x,z,height:0,color:[base,'#baa381','#aaa8a1','#34778d','#775b35','#817e79','#8c3948','#886746'][g]||base,o,g,valid};
    }
    const D=Dun.cur,S=D.S,i=z*S+x,valid=x>=0&&z>=0&&x<S&&z<S;
    const known=valid&&(!D.dark||!!G.dun.ex[i]||Math.max(Math.abs(x-G.dun.x),Math.abs(z-G.dun.y))<=Dun.light());
    const t=valid?D.t[i]:0, wall=t===DT.WALL;
    const color=known?(wall?'#34363c':t===DT.HAZ?'#7e3f46':t===DT.ICE?'#8fb4c3':'#79766e'):'#080b13';
    return {x,z,height:known&&wall?.94:0,color,t,known,valid,key:G.dun.f+':'+i};
  }
  function groundHeight(x,z){return cell(Math.round(x),Math.round(z)).height;}
  function instanced(type, items, parent) {
    if(!items.length)return null;const a=new T.InstancedMesh(geom[type],mat.instance,items.length), dummy=new T.Object3D();
    items.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.sx,v.sy,v.sz);dummy.rotation.set(0,v.r||0,0);dummy.updateMatrix();a.setMatrixAt(i,dummy.matrix);a.setColorAt(i,new T.Color(v.c));});
    a.instanceMatrix.needsUpdate=true;if(a.instanceColor)a.instanceColor.needsUpdate=true;a.computeBoundingSphere();parent.add(a);return a;
  }
  function figure(color, humanoid=true) {
    const g=new T.Group(),skin='#d6aa84',dark='#35363e';
    if(!humanoid){shape(g,'sphere',color,0,.45,0,.38,.35,.52);shape(g,'sphere',color,0,.62,.45,.27,.28,.27);for(const x of [-.24,.24])for(const z of [-.30,.30])shape(g,'box',dark,x,.16,z,.15,.33,.15);return g;}
    shape(g,'sphere',skin,0,1.18,0,.19,.23,.19);shape(g,'sphere',dark,0,1.31,-.03,.20,.12,.20);
    shape(g,'box',color,0,.75,0,.45,.52,.26);for(const x of [-.15,.15])shape(g,'box',dark,x,.25,0,.17,.50,.19);
    for(const x of [-.29,.29])shape(g,'box',color,x,.77,0,.13,.44,.16);
    shape(g,'box','#b9a06d',0,.52,0,.47,.08,.28);return g;
  }
  function modelFallback(m) {
    const f=m.fam||'beast',g=new T.Group(), hue=({jelly:168,beast:27,bird:38,plant:106,bug:78,undead:45,demon:333,dragon:146,material:29,aquatic:200,humanoid:215,elemental:270,metal:210}[f]||30)+(Number(m.hue)||0);
    const c=new T.Color().setHSL(((hue%360)+360)%360/360,.48,.46), pale=c.clone().lerp(new T.Color(0xffffff),.38), dark=c.clone().multiplyScalar(.47);
    const s=(k,co,x,y,z,a,b,d,r)=>shape(g,k,co,x,y,z,a,b,d,r);
    if(f==='humanoid'||f==='undead'){g.add(figure(f==='undead'?'#918d79':c));if(f==='undead')s('sphere','#dcd7bd',0,1.19,.02,.19,.2,.18);s('box','#9b9b88',.38,.8,.12,.1,.86,.1,-.35);}
    else if(f==='jelly'){s('sphere',c,0,.44,0,.65,.48,.55);s('sphere',pale,0,.75,-.07,.34,.12,.30);}
    else if(f==='material'||f==='metal'){s('rock',c,0,.61,0,.52,.59,.42);s('box',dark,0,.22,0,.67,.38,.40);for(const x of [-.59,.59])s('rock',pale,x,.57,0,.26,.40,.26);}
    else if(f==='plant'){s('cylinder',dark,0,.42,0,.18,.84,.18);s('sphere',c,0,.99,0,.48,.38,.45);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;s('sphere',pale,Math.sin(a)*.43,.97,Math.cos(a)*.43,.26,.12,.27);}}
    else if(f==='elemental'){s('rock',c,0,.8,0,.50,.72,.45);s('rock',pale,0,1.28,0,.27,.28,.25);for(const x of [-.65,.65])s('rock',pale,x,.63,0,.19,.29,.19);}
    else if(f==='aquatic'){s('sphere',c,0,.63,0,.35,.34,.70);s('cone',pale,0,.93,0,.16,.48,.20);s('box',pale,0,.60,-.74,.12,.48,.35,.1);}
    else if(f==='bug'){s('sphere',c,0,.43,-.12,.40,.38,.53);s('sphere',pale,0,.52,.36,.27,.27,.24);for(const x of [-1,1])for(let z=-1;z<=1;z++)s('box',dark,x*.39,.19,z*.28,.46,.09,.09,x*.45);}
    else if(f==='bird'||f==='dragon'){s('sphere',c,0,.56,0,.43,.40,.58);s('sphere',pale,0,.88,.39,.24,.27,.25);for(const x of [-1,1])s('sphere',dark,x*.55,.75,-.1,.56,.11,.36,x*.4);s('cone',pale,0,.84,.64,.14,.34,.15).rotation.x=Math.PI/2;if(f==='dragon')s('cone',c,0,.52,-.68,.23,.65,.23).rotation.x=-Math.PI/2;}
    else {g.add(figure(c,false));if(f==='demon'){for(const x of [-.23,.23])s('cone',pale,x,.95,.44,.14,.43,.14,x*.3);for(const x of [-1,1])s('sphere',dark,x*.54,.70,-.2,.48,.12,.33,x*.5);}}
    if(!['material','metal','elemental','humanoid','undead'].includes(f))for(const x of [-.12,.12])s('sphere','#10121d',x,f==='jelly'?.54:.66,f==='jelly'?.49:.62,.047,.057,.035);
    return g;
  }
  function entry(group,id) {
    if(!safe(id))return null;const a=cfg[group][id];if(!a||typeof a!=='object'||typeof a.file!=='string')return null;
    // Restrict manifest assets to repository-local GLB paths.
    if(!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.glb$/.test(a.file))return null;
    return {url:new URL(a.file,ROOT).href,height:Math.min(8,Math.max(.15,Number(a.height)||1.2)),yaw:Number(a.yaw)||0};
  }
  function disposeModel(g){const gs=new Set(),ms=new Set(),ts=new Set();g.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){ms.add(m);for(const v of Object.values(m))if(v&&v.isTexture)ts.add(v);}});gs.forEach(v=>v.dispose());ms.forEach(v=>v.dispose());ts.forEach(v=>v.dispose());}
  function evict() {if(loaded.size<=MAX_MODELS)return;for(const [url,g] of loaded){if(actors.some(a=>a.live&&a.url===url))continue;disposeModel(g.scene);loaded.delete(url);if(loaded.size<=MAX_MODELS)break;}}
  async function getModel(url) {
    if(missing.has(url))return null;
    if(loaded.has(url)){const v=loaded.get(url);loaded.delete(url);loaded.set(url,v);return v;}
    if(pending.has(url))return pending.get(url);
    const p=new Loader().loadAsync(url).then(v=>{loaded.set(url,v);return v;}).catch(e=>{missing.add(url);console.warn('SL3D GLB fallback',url,e);return null;}).finally(()=>pending.delete(url));pending.set(url,p);return p;
  }
  function applyModel(a, desc) {
    if(!desc)return;
    a.url=desc.url;
    getModel(desc.url).then(g=>{
      if(!g||!a.live||!scene){evict();return;}
      const model=Clone(g.scene), box=new T.Box3().setFromObject(model), sz=box.getSize(new T.Vector3()), center=box.getCenter(new T.Vector3());
      if(!(sz.y>1e-6&&Number.isFinite(sz.y)))return;
      const k=desc.height/sz.y;model.scale.multiplyScalar(k);model.position.sub(new T.Vector3(center.x,box.min.y,center.z).multiplyScalar(k));model.rotation.y+=desc.yaw*Math.PI/180;
      a.visual.clear();a.visual.add(model);a.model=model;a.generated=true;
      if(g.animations?.length){const mix=new T.AnimationMixer(model);a.mixer=mix;a.clips=g.animations;const idle=g.animations.find(c=>/idle|wait|stand/i.test(c.name))||g.animations[0];a.idle=mix.clipAction(idle);a.idle.play();mixers.push(mix);}
      evict();
    }).catch(e=>console.warn('SL3D model setup fallback',e));
  }
  function actor(parent, fallback, desc, x,y,z,scale=1) {
    const root=new T.Group(),visual=new T.Group();root.add(visual);visual.add(fallback);root.position.set(x,y,z);root.scale.setScalar(scale);parent.add(root);
    const a={root,visual,live:true,baseY:y,x,z,generated:false,scale,act:0,hit:0,heal:0};actors.push(a);applyModel(a,desc);return a;
  }
  function monster(parent,m,x,y,z,scale=1){return actor(parent,modelFallback(m),entry('monsters',m.id)||entry('families',m.fam),x,y,z,scale);}
  function prop(parent,id,fallback,x,y,z,scale=1){return actor(parent,fallback,entry('props',id),x,y,z,scale);}
  function buildField(sc,p) {
    fieldMode=sc===World?'world':sc===TownMap?'town':'dun';
    const night=typeof isNight==='function'&&isNight(), sky=fieldMode==='dun'?'#141922':night?'#24334d':'#8caab9';
    newScene('field',sky,10,24);
    fieldCenter=p.slice();lastField={sc,map:fieldMode==='world'?W:sc.cur,x:p[0],z:p[1],state:fieldState(sc)};
    const root=new T.Group();scene.add(root);const buckets={box:[],cone:[],cylinder:[],rock:[],sphere:[]}, tiles=[];
    function add(type,c,x,y,z,sx,sy,sz,r){buckets[type].push({c,x,y,z,sx,sy,sz,r});}
    function object(id,x,y,z,scale,draw) {
      if(entry('props',id)&&Math.hypot(x-p[0],z-p[1])<=5&&actors.length<14){const fb=new T.Group();if(id==='tree'||id==='pine'||id==='palm'||id==='dead'||id==='sakura'){shape(fb,'cylinder','#654d38',0,.4,0,.09,.8,.09);shape(fb,'cone','#477944',0,1.05,0,.52,1.2,.52);}else shape(fb,'rock','#827e78',0,.32,0,.42,.44,.38);prop(root,id,fb,x,y,z,scale);draw(true);}else draw(false);
    }
    function tree(x,y,z,k='tree'){
      const a=variant(x,z),scale=.78+a*.35, col=k==='pine'?'#315b55':k==='dead'?'#514b43':k==='palm'?'#578a49':k==='sakura'?'#d99ba9':'#477944';
      object(k,x,y,z,scale,yes=>{if(yes)return;add('cylinder','#654d38',x,y+.38*scale,z,.09*scale,.76*scale,.09*scale);add('cone',col,x,y+1.02*scale,z,.51*scale,1.13*scale,.51*scale);if(k!=='dead')add('cone',col,x,y+1.47*scale,z,.35*scale,.83*scale,.35*scale);});
    }
    function rock(x,y,z,id='rock',col='#827e78'){object(id,x,y,z,1,yes=>{if(!yes)add('rock',col,x,y+.26,z,.40,.38,.35,variant(x,z)*6);});}
    function building(b,x,z,nation) {
      const w=b.w||1,h=b.h||1,xc=x+(w-1)/2,zc=z+(h-1)/2,roof=nation?.color||'#875c47',fac=b.fac||b.type||'house';
      const desc=entry('props','building_'+fac);
      if(desc&&Math.hypot(xc-p[0],zc-p[1])<=6&&actors.length<14){
        const fb=new T.Group();shape(fb,'box','#b9ad94',0,.62,0,w*.92,1.24,h*.92);shape(fb,'cone',roof,0,1.5,0,w*.68,.72,h*.68);prop(root,'building_'+fac,fb,xc,0,zc,1);return;
      }
      const ht=fac==='castle'?2.0:fac==='church'?1.65:1.05;
      add('box','#c1b59e',xc,ht*.5,zc,w*.94,ht,h*.94);
      add('cone',roof,xc,ht+.48,zc,w*.70,.94,h*.70,Math.PI/4);
      add('box','#51412f',b.door?.x??xc,.34,z+h-.50,.37,.68,.10);
      if(fac==='castle')for(const xx of [x,x+w-1])for(const zz of [z,z+h-1]){add('cylinder','#9f9991',xx,1.26,zz,.34,2.5,.34);add('cone',roof,xx,2.67,zz,.48,.70,.48);}
    }
    for(let z=p[1]-R;z<=p[1]+R;z++)for(let x=p[0]-R;x<=p[0]+R;x++){
      const c=cell(x,z),r=variant(x,z),height=c.height;
      const shade=new T.Color(c.color).multiplyScalar(.88+r*.22);
      tiles.push({x,y:(height-.28)/2,z,sx:1.002,sy:height+.28,sz:1.002,c:shade});terrainCells.push({x,z});
      if(fieldMode==='world'){
        if(c.site){const n=W.nations[c.site.nation];if(c.site.fac||c.site.type==='capital'||c.site.type==='town'||c.site.type==='village')building({w:.88,h:.88,fac:c.site.type==='capital'?'castle':'house'},x,z,n);else object('site_'+(c.site.dtype||c.site.type),x,height,z,1,yes=>{if(!yes)add('rock','#554f60',x,height+.45,z,.49,.68,.48);});}
        else if([3,10,12,14,19,21,30,31].includes(c.t)&&r>.15)tree(x,height,z,c.t===10?'pine':c.t===21?'dead':c.t===30?'sakura':'tree');
        else if([4,5,15,24,28,29].includes(c.t)&&r>.35)rock(x,height,z,c.t===24?'crystal':'rock',c.t===24?'#b89de8':'#8c8174');
        else if(c.t===22&&r>.55)rock(x,height,z,'lava_rock','#5b302c');
        else if(c.t===2&&r>.83)add('cone','#789b51',x,height+.13,z,.17,.25,.17);
      } else if(fieldMode==='town'&&c.valid){
        if(c.o===TO.TREE)tree(x,0,z,TownMap.cur.tree||'tree');
        else if([TO.WALL,TO.TORCH,TO.BANNER].includes(c.o))add('box','#777a7b',x,.72,z,.98,1.44,.98);
        else if([TO.FENCE,TO.LDOOR,TO.GATE].includes(c.o))add('box','#715b42',x,.26,z,.90,.52,.22);
        else if(c.o&&![TO.BLD,TO.DOOR,TO.EXIT,TO.FLOWER,TO.CROP].includes(c.o))add('box',c.o===TO.WELL||c.o===TO.FOUNT?'#88959d':'#8a694b',x,.22,z,.46,.44,.46);
        else if(c.o===TO.FLOWER||c.o===TO.CROP)add('sphere',c.o===TO.FLOWER?'#df9aa2':'#a2b65c',x,.11,z,.17,.12,.16);
      } else if(fieldMode==='dun'&&c.known&&c.t!==DT.WALL){
        const t=c.t, used=G.dun.used||{};
        if(t===DT.CHEST&&!Dun.opened(c.key))add('box','#bc9249',x,.22,z,.62,.44,.48);
        else if(t===DT.ORE&&!used[c.key])rock(x,0,z,'ore','#b4b5ca');
        else if(t===DT.DOOR&&!used['d'+c.key])add('box','#906b43',x,.60,z,.82,1.2,.23);
        else if([DT.UP,DT.DOWN,DT.BOSS,DT.WARP,DT.SPRING].includes(t))add('cylinder',t===DT.BOSS?'#b54848':t===DT.SPRING?'#448eaa':'#b4a56a',x,.07,z,.40,.14,.40);
        else if(t===DT.HERB&&!used[c.key])add('cone','#55a471',x,.18,z,.20,.36,.20);
        else if(t===DT.KEY&&!used['k'+c.key])add('sphere','#ebc55c',x,.12,z,.15,.13,.15);
      }
    }
    terrain=instanced('box',tiles,root);
    if(fieldMode==='town'){const M=TownMap.cur,n=W.nations[TownMap.site().nation];for(const b of M.blds)if(b.x<=p[0]+R&&b.x+b.w>=p[0]-R&&b.y<=p[1]+R&&b.y+b.h>=p[1]-R)building(b,b.x,b.y,n);}
    for(const [k,v] of Object.entries(buckets))instanced(k,v,root);
    player=actor(scene,figure('#366f9e'),entry('props','hero'),p[0],groundHeight(...p),p[1],.68);
    npcGroup=new T.Group();scene.add(npcGroup);
    if(fieldMode==='world')for(const n of (G.nem||[])){if(Math.abs(n.x-p[0])>R||Math.abs(n.y-p[1])>R)continue;const m=DB.mons[n.mid];if(m)monster(scene,m,n.x,groundHeight(n.x,n.y),n.y,.65);}
    if(fieldMode==='town'){for(const n of TownMap.cur.npcs){if(Math.abs(n.x-p[0])>R+1||Math.abs(n.y-p[1])>R+1)continue;const a=actor(npcGroup,figure(new T.Color().setHSL(variant(n.x,n.y),.35,.44)),entry('props','npc'),n.x,0,n.y,.63);a.npc=n;}}
    fieldHost.label.textContent=Field.locName()+' · 3D / 試作';
  }
  function fieldState(sc) {
    if(sc===Dun)return [G.dun.id,G.dun.f,G.light,Object.keys(G.dun.ex||{}).length,Object.keys(G.dun.used||{}).length,Object.keys(G.ds?.[G.dun.id]?.o||{}).length,Object.keys(G.dun.o||{}).length].join(':');
    if(sc===TownMap)return G.tm.id+':'+G.tm.in+':'+Object.keys(G.tmf||{}).length;
    return [G.day,G.veh,(G.nem||[]).length].join(':');
  }
  function drawField(now) {
    const sc=Field.scene(),p=sc.pos(), state=fieldState(sc);
    if(active!=='field'||!lastField||lastField.sc!==sc||lastField.map!==(sc===World?W:sc.cur)||lastField.x!==p[0]||lastField.z!==p[1]||lastField.state!==state)buildField(sc,p);
    attach(fieldHost);if(!resize(fieldHost))return;
    const q=Field.tw?Math.min(1,Math.max(0,(now-Field.tw.t0)/Field.tw.dur)):1;
    const x=p[0]-(Field.tw?.dx||0)*(1-q),z=p[1]-(Field.tw?.dy||0)*(1-q);
    player.root.position.set(x,groundHeight(x,z)+(G.veh==='fly'?1.5:0),z);
    player.root.rotation.y=[0,-Math.PI/2,Math.PI/2,Math.PI][Field.dir]||0;
    player.visual.position.y=Field.tw?Math.abs(Math.sin(now*.026))*.07:0;
    for(const a of actors)if(a.npc){const n=a.npc, t=n.tw?Math.min(1,Math.max(0,(now-n.tw.t0)/220)):1;a.root.position.set(n.x-(n.tw?.dx||0)*(1-t),0,n.y-(n.tw?.dy||0)*(1-t));a.root.rotation.y=[0,-Math.PI/2,Math.PI/2,Math.PI][n.d]||0;}
    const distance=9.1;camera.position.set(x,10.6,z+distance);camera.lookAt(x,0,z-.8);renderer.render(scene,camera);
  }
  function mountBattle() {
    if(!B||!B.dom||!B.dom.en)return;
    const root=B.dom.en.parentElement;
    if(!root)return;
    let sw=root.querySelector('.sl3d-battle-switch');
    if(!sw){sw=node('button','sl3d-battle-switch');sw.type='button';sw.onclick=()=>setEnabled(!enabled);root.insertBefore(sw,B.dom.en);}
    sw.textContent=failed?'3D利用不可・2D表示':enabled?'2D戦闘に切替':'3D戦闘に切替';sw.disabled=failed;
    if(!enabled||failed||!renderer){if(battleHost)battleHost.hidden=true;B.dom.en.classList.remove('sl3d-compact');return;}
    let host=root.querySelector('.sl3d-battle');
    if(!host){host=node('div','sl3d-host sl3d-battle');root.insertBefore(host,B.dom.en);host.label=node('span','sl3d-label',host);}
    battleHost=host;B.dom.en.classList.add('sl3d-compact');
    if(active!=='battle'||lastBattle!==B||!scene)buildBattle();
    if(fieldHost)fieldHost.hidden=true;attach(host);
  }
  function buildBattle() {
    const t=G&&!G.dun&&W?W.t[G.y*W.S+G.x]:-1, sky=G.dun?'#202631':'#86a2ae', floor=t>=0?TER_COL[t]:'#746f68';
    newScene('battle',sky,13,32);lastBattle=B;
    shape(scene,'box',floor,0,-.18,0,18,.36,12);
    const N=B.en.length;
    B.en.forEach((u,i)=>{
      const col=i%4,row=Math.floor(i/4),rowN=Math.min(4,N-row*4),x=(col-(rowN-1)/2)*1.85,z=row? -1.65:0;
      const a=monster(scene,u.m,x,0,z,u.boss?1.4:1.0);a.unit=u;
      shape(scene,'cylinder','#50584b',x,.01,z,.59,.04,.59);
    });
    B.al.slice(0,4).forEach((u,i)=>{const x=(i-(Math.min(B.al.length,4)-1)/2)*1.5,a=actor(scene,figure('#446b95'),entry('props','hero'),x,0,2.8,.70);a.unit=u;a.root.rotation.y=Math.PI;});
    for(let i=0;i<9;i++){const x=(i-4)*2.1;shape(scene,'rock','#7b8175',x,.35,-4.6,.62,.68,.70);}
    camera.position.set(0,5.7,9.5);camera.lookAt(0,.55,-.2);
  }
  function action(u,kind,ms) {
    const a=actors.find(x=>x.unit===u);if(!a)return;const now=performance.now();
    if(kind==='act')a.act=now+(ms||280);if(kind==='hit'||kind==='brk')a.hit=now+(ms||360);
    if(kind==='heal')a.heal=now+460;
    if(a.mixer&&a.clips&&(kind==='act'||kind==='hit')){
      const clip=a.clips.find(c=>(kind==='act'?/attack|cast|strike/i:/hit|hurt|damage/i).test(c.name));
      if(clip&&clip!==a.idle?.getClip()){const act=a.mixer.clipAction(clip);act.reset().setLoop(T.LoopOnce,1);act.clampWhenFinished=false;act.play();}
    }
  }
  function drawBattle(now) {
    mountBattle();if(!battleHost||!resize(battleHost))return;
    for(const a of actors){if(!a.unit)continue;const u=a.unit;a.root.visible=!(u.dead||u.gone);
      if(!a.root.visible)continue;
      const attack=Math.max(0,a.act-now),hit=Math.max(0,a.hit-now);
      a.root.position.z=a.z+(attack>0?Math.sin(Math.min(1,attack/280)*Math.PI)*(u.side==='E'?.44:-.44):0);
      a.root.position.x=a.x+(hit>0?Math.sin(now*.067)*.085:0);
      a.visual.position.y=a.generated?0:Math.sin(now*.003+a.x)*.035;
      a.visual.rotation.z=hit>0?Math.sin(now*.06)*.09:0;
    }
    const n=actors.filter(a=>a.unit?.side==='E'&&a.generated).length;
    battleHost.label.textContent='3D戦闘 · 登録GLB '+n+'/'+B.en.length+'（未登録は仮モデル）';
    renderer.render(scene,camera);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if(failed||!enabled||!renderer||document.hidden||now-lastFrame<33)return;
    const dt=Math.min(.075,(now-lastFrame)/1000||.033);lastFrame=now;
    try {
      if(B&&B.dom&&B.dom.en?.isConnected)drawBattle(now);
      else if(G&&W&&!UI.stack.length&&fieldHost?.isConnected){if(battleHost)battleHost.hidden=true;drawField(now);}
      else {if(active)detach();return;}
      for(const m of mixers)m.update(dt);
    }catch(e){fail(e);}
  }
  const oldRender=Field.render;
  Field.render=function(...args){const r=oldRender.apply(this,args);controls();if(enabled&&!failed)init();return r;};
  const oldMount=Battle.mount;
  Battle.mount=function(...args){const r=oldMount.apply(this,args);try{mountBattle();}catch(e){fail(e);}return r;};
  const oldFX=FX.cls;
  FX.cls=function(u,c,ms){const r=oldFX.call(this,u,c,ms);if(enabled&&active==='battle')action(u,c,ms);return r;};
  const oldHeal=FX.heal;
  FX.heal=function(u,h){const r=oldHeal.call(this,u,h);if(enabled&&active==='battle')action(u,'heal',460);return r;};
  // Read-only export of existing monster IDs and reference sprites, for offline Hi3D production.
  window.SL3D = {
    setEnabled,
    catalog(){return Object.values(DB.mons).map(m=>({id:m.id,name:m.name,family:m.fam,base:m.base||m.id,sprite:Gfx.artKey(m),level:m.lv,boss:!!m.boss}));},
    exportCatalog(){const url=URL.createObjectURL(new Blob([JSON.stringify(this.catalog(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='sl-monsters.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);},
    exportReference(id){const m=DB.mons[id];if(!m)throw Error('Unknown monster: '+id);const c=Gfx.mon(m,0), out=document.createElement('canvas');out.width=out.height=768;const ctx=out.getContext('2d');ctx.fillStyle='#e8e8e8';ctx.fillRect(0,0,768,768);ctx.imageSmoothingEnabled=false;const w=640,h=640*c.height/c.width;ctx.drawImage(c,(768-w)/2,(768-h)/2,w,h);const a=document.createElement('a');a.href=out.toDataURL('image/png');a.download=id+'.png';a.click();},
    status(){return {enabled,ready:!!renderer,failed,active,registered:Object.keys(cfg.monsters).length,loaded:loaded.size};}
  };
})();
