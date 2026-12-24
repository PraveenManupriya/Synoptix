;
window.__dbg=(function(){const seen={};return function(e){try{const m=String(e&&e.message||e);if(seen[m])return;seen[m]=1;console.warn("[scada-editor] handled error:",e)}catch(_){__dbg(_)}}})();

/* ---- next script block ---- */
;

// ================= config (XML driven) =================
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parseXML=id=>new DOMParser().parseFromString($('#'+id).textContent,'text/xml');
const CFG={cells:{},names:{},general:[],styles:[]},GEO=['width','height','top','left'];
function readProps(node){return[...node.children].filter(c=>c.tagName=='Property'||c.tagName=='Style').map(c=>c.tagName=='Style'
 ?{kind:'style',group:c.getAttribute('group')||'',type:c.getAttribute('type'),label:c.getAttribute('label')}
 :{kind:'prop',group:c.getAttribute('group')||'',name:c.getAttribute('name'),label:c.getAttribute('label'),type:c.getAttribute('type'),choices:(c.getAttribute('choices')||'').split(',').filter(Boolean),
   filter:(c.getAttribute('type_filter')||c.getAttribute('type_property')||'').split(',').map(s=>s.trim()).filter(Boolean),
   sub:c.querySelector('StateProperties')?readProps(c.querySelector('StateProperties')):null})}
let EXTRA_STAR=[];
[parseXML('x-cfg'),parseXML('x-extra')].forEach((doc,di)=>{
 doc.querySelectorAll('CellConfig > Cell').forEach(c=>{const props=readProps(c);c.getAttribute('type').split(',').forEach(t=>{t=t.trim();
  if(t=='*'){if(di==0)CFG.general=props;else EXTRA_STAR=props}else CFG.cells[t]=di==1?[...props,...(CFG.cells[t]||[])]:props})});
 doc.querySelectorAll('CellName').forEach(n=>CFG.names[n.getAttribute('internal')]=n.getAttribute('external'))});
parseXML('x-sty').querySelectorAll('StyleDefinition').forEach(d=>CFG.styles.push({types:d.getAttribute('type').split(','),name:d.getAttribute('name'),
 opts:[...d.querySelectorAll(':scope > Style')].map(s=>({name:s.getAttribute('name'),props:Object.fromEntries([...s.querySelectorAll('Property')].map(p=>[p.getAttribute('name'),p.getAttribute('value')]))}))}));
const styleDef=(type,name)=>CFG.styles.find(s=>s.name==name&&s.types.includes(type))||CFG.styles.find(s=>s.name==name);
const propsOf=t=>{let l=[...CFG.general,...(CFG.cells[t]||[]),...EXTRA_STAR];if(/chart$/.test(t))l=l.filter(p=>!(p.kind=='prop'&&/^((bar-color|legend-title|bar-type)-\d|property)$/.test(p.name)));return l};
const NAMES=CFG.names;
const CATS=[['Text & Values',['textlabel','analogtext','digitaltext','table']],
 ['Shapes',['multistaterectangle','multistateellipse','multistatetriangle','polygon','rectangleframe','ellipseframe','triangleframe','polygonframe']],['Media',['image','digitalimage','digitalanimation']],
 ['Controls',['commandbutton','togglebutton','circularcommandbutton','incrementcommandbutton','navigationbutton','valuecommand','selectioncommand','knobcontrol','slidercontrol','verticalslidercontrol']],
 ['Indicators',['analogdial','analogfill','analogfillslider','analogwedge','rotor']],['Charts',['barchart','linechart','areachart','piechart']]];
const ICON={textlabel:'T',analogtext:'12.3',digitaltext:'🔢',table:'▦',analogdial:'◔',analogfill:'▮',analogfillslider:'▯',analogwedge:'◕',rotor:'✣',multistaterectangle:'▬',multistateellipse:'⬬',multistatetriangle:'▲',polygon:'⬢',rectangleframe:'▭',ellipseframe:'◯',triangleframe:'△',polygonframe:'⬡',commandbutton:'🔘',togglebutton:'⏻',circularcommandbutton:'⏺',incrementcommandbutton:'➕',navigationbutton:'➡',valuecommand:'✎',selectioncommand:'☰',knobcontrol:'🎛',slidercontrol:'↔',verticalslidercontrol:'↕',image:'🖼',digitalimage:'🖼',digitalanimation:'🎞',barchart:'📊',linechart:'📈',areachart:'📉',piechart:'🥧'};
const SZ={textlabel:[140,32],analogtext:[110,34],digitaltext:[110,34],table:[360,140],analogdial:[130,130],analogfill:[40,120],analogfillslider:[40,120],analogwedge:[120,120],rotor:[100,100],multistaterectangle:[110,64],multistateellipse:[100,100],multistatetriangle:[100,90],polygon:[100,90],rectangleframe:[130,80],ellipseframe:[80,80],triangleframe:[100,90],polygonframe:[100,90],commandbutton:[120,36],navigationbutton:[120,36],incrementcommandbutton:[120,36],circularcommandbutton:[70,70],togglebutton:[120,36],valuecommand:[180,34],selectioncommand:[170,34],knobcontrol:[110,110],slidercontrol:[200,40],verticalslidercontrol:[40,200],image:[140,100],digitalimage:[100,100],digitalanimation:[100,100],barchart:[300,190],linechart:[300,190],areachart:[300,190],piechart:[210,190]};
const FONTS=['Segoe UI','Arial','Helvetica','Verdana','Tahoma','Times New Roman','Georgia','Courier New','Consolas','Calibri'];
const sum=a=>a.reduce((x,y)=>x+y,0),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const colName=i=>{let s='';i++;while(i>0){s=String.fromCharCode(65+(i-1)%26)+s;i=Math.floor((i-1)/26)}return s};
function tblInit(p,rows=5,cols=4){p.tcols=Array(cols).fill(90);p.trows=Array(rows).fill(28);p.tcells=Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>({v:r==0?'Column '+colName(c):''})))}
/* [fix] make sure a table cell always has valid tcols/trows/tcells (JSON import, old files) */
function tblFix(p){['tcols','trows','tcells'].forEach(k=>{if(typeof p[k]=='string'){try{p[k]=JSON.parse(p[k])}catch{p[k]=null}}});
 const okA=a=>Array.isArray(a)&&a.length>0;
 if(!okA(p.tcells)||!p.tcells.every(r=>Array.isArray(r)&&r.length)){tblInit(p);return p}
 p.tcells.forEach(r=>{for(let i=0;i<r.length;i++)if(!r[i]||typeof r[i]!='object')r[i]={v:r[i]==null?'':String(r[i])}});
 const R=p.tcells.length,C=Math.max(...p.tcells.map(r=>r.length));
 p.tcells.forEach(r=>{while(r.length<C)r.push({v:''})});
 if(!okA(p.tcols))p.tcols=[];if(!okA(p.trows))p.trows=[];
 p.tcols=p.tcols.slice(0,C).map(x=>+x>0?+x:90);while(p.tcols.length<C)p.tcols.push(90);
 p.trows=p.trows.slice(0,R).map(x=>+x>0?+x:28);while(p.trows.length<R)p.trows.push(28);
 return p}
const minSz=e=>e&&e.type==='rectangleframe'?1:10;
function defaults(t){const p={id:''};const txt={fontfamily:'Segoe UI',fontsize:14,fontcolor:'#111827',textalign:'Center'};
 if(/^multistate|^polygon$/.test(t))Object.assign(p,{color1:'#e2e8f0',color2:'',opacity:100,colorstyle:'solid',angle:0,corner_radius:0,digitaltransform:[],shadow_enabled:false,shadow_color:'#000000',shadow_blur:8,shadow_x:2,shadow_y:2,border_thickness:1});
 if(/frame$/.test(t))Object.assign(p,{border_color:'#2563eb',border_thickness:2,opacity:100,corner_radius:0,digitaltransform:[]});
 if(t=='textlabel')Object.assign(p,txt,{text:'Text Label',fontsize:16,textalign:'Left'});
 if(t=='analogtext')Object.assign(p,txt,{rounding:1,has_units:false,units:' ',has_border:false});
 if(t=='digitaltext')Object.assign(p,txt,{text:'State',fontsize:16,has_border:false,back_color:' ',digitaltransform:[]});
 if(/button$/.test(t)&&t!='togglebutton'||t=='togglebutton')Object.assign(p,{normal_face_color:' ',fontfamily:'Segoe UI',fontsize:14,fontcolor:'#000000',text:({commandbutton:'Command',togglebutton:'Toggle',navigationbutton:' ',incrementcommandbutton:'+',circularcommandbutton:'OK'})[t]||'',pressed_text:'On',pressed_fontcolor:'#ffffff'});
 if(t=='valuecommand'||t=='selectioncommand')Object.assign(p,txt,{button_label:'Set',button_width:60,fontsize:13,textalign:'Left',normal_face_color:'#2563eb',button_fontcolor:'#ffffff'});
 if(t=='selectioncommand')p.item_list=[{label:'Off',value:'0'},{label:'On',value:'1'}];
 if(t=='knobcontrol'||t=='analogdial'||t=='analogwedge')Object.assign(p,{min_input:'0',max_input:'100',min_angle:'-135',max_angle:'135',tick_count:10,tick_color:'#475569',outer_color:'#e2e8f0',inner_color:t=='analogdial'?'#dc2626':'#475569',mark_color:'#ffffff',scale:100,inner_rim_color:'#cbd5e1',outer_rim_color:'#64748b',fill_color:'#22c55e',background_color:'#e2e8f0',range_color:'#f59e0b',border_color:'#475569',border_thickness:1});
 if(/^analogfill/.test(t))Object.assign(p,{min_input:'0',max_input:'100',fill_color:'#22c55e',background_color:'#e2e8f0',border_color:'#475569',border_thickness:1,fill_direction:'Up',fill_thickness:6});
 if(/slidercontrol$/.test(t))Object.assign(p,{min_input:'0',max_input:'100',thumb_color:'#2563eb',back_color:'#cbd5e1',thumb_thickness:10,tick_count:5,tick_color:'#475569',thumb_style:'Regular'});
 if(t=='rotor')Object.assign(p,{blades:4,blade_color1:'#2563eb',blade_color2:'#60a5fa',rotation_time:2,radius_percentage:90,back_color:'#e2e8f0',opacity:100,digitaltransform:[]});
 if(t=='image'||t=='digitalimage'||t=='digitalanimation')Object.assign(p,{default_image:'',fill:true,opacity:100,digitaltransform:[],...(t=='digitalanimation'?{speed:1}: {})});
 if(/chart$/.test(t)){Object.assign(p,{title:'Chart title','title-font-size':14,background:'#ffffff',border_thickness:1,'axis-color':'#374151','legend-visibility':'Inline','tip-color':'#111827','y-axis-grid-color':'#e5e7eb','y-axis-grid-thickness':1,'x-axis-label-font-size':11,'y-axis-label-font-size':11,series:[0,1,2].map(i=>({pt:null,color:['#2563eb','#f59e0b','#16a34a'][i],legend:'Series '+(i+1),type:''}))})}
 if(t=='table'){Object.assign(p,txt,{fontsize:13,textalign:'Left',valign:'Middle',header_row:true,header_back:'#1e40af',header_fontcolor:'#ffffff',header_bold:true,back_color:'#ffffff',zebra:false,zebra_color:'#f1f5f9',show_grid:true,border_color:'#94a3b8',border_thickness:1,cell_padding:6});tblInit(p)}
 return p}


/* ---- next script block ---- */
;

// ================= state, history, helpers =================
let S={els:[],page:{w:1000,h:640,bg:'',grid:true,snap:true,gs:10},zoom:1},sel=[],hist=[],hi=-1,clip=[],pasteN=0,preview=false,tab='p',rtab='home',filter='',uidn=1,fileName='untitled.rtpage',pfilter='';
const RT={tedit:null,tsel:null};const rst={};const OPEN=new Set(['General']);let tclip=null;
const RAWS={};const snapState=(forHist)=>{S.els.forEach(e=>{if(e.raw||e.ov||e.rawCellExtras)RAWS[e.uid]={raw:e.raw,ov:e.ov,rawCellExtras:e.rawCellExtras}});const dw=forHist&&S.page.fillarea!==false;return JSON.stringify({els:S.els,page:S.page},function(k,v){return k==='raw'||k==='ov'||k==='rawCellExtras'?undefined:(dw&&this===S.page&&(k==='w'||k==='h')?undefined:v)})};
// IndexedDB autosave (full .rtpage snapshot) for designs that contain images / imported files
const IDBA=(()=>{const NAME='scada_editor',KEY='autosave';
 const open=()=>new Promise((res,rej)=>{if(typeof indexedDB==='undefined')return rej(new Error('IndexedDB unavailable'));const r=indexedDB.open(NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const run=(mode,fn)=>open().then(db=>new Promise((res,rej)=>{const t=db.transaction('kv',mode);let out;const rq=fn(t.objectStore('kv'));if(rq)rq.onsuccess=()=>{out=rq.result};t.oncomplete=()=>{db.close();res(out)};t.onerror=t.onabort=()=>{db.close();rej(t.error||new Error('IndexedDB transaction failed'))}}));
 return{put:v=>run('readwrite',st=>st.put(v,KEY)),get:()=>run('readonly',st=>st.get(KEY)),del:()=>run('readwrite',st=>st.delete(KEY))}})();
let idbBusy=false,idbAgain=false,idbT;
function idbAutosave(){clearTimeout(idbT);idbT=setTimeout(async()=>{
 if(idbBusy){idbAgain=true;return}idbBusy=true;
 try{if(typeof JSZip==='undefined')throw new Error('ZIP library not loaded');const blob=await buildRtpage(),buf=await blob.arrayBuffer();await IDBA.put({buf,name:fileName,t:Date.now()});autosave.warnedQ=0}
 catch(err){__dbg(err);if(!autosave.warnedQ){autosave.warnedQ=1;toast('Autosave failed (browser storage unavailable) - use Save (Ctrl+S)')}}
 finally{idbBusy=false;if(idbAgain){idbAgain=false;idbAutosave()}}},Math.min(10000,Math.max(2500,S.els.length*15)))}
async function idbRestore(){try{if(S.els.length)return;const r=await IDBA.get();if(!r||!r.buf||S.els.length)return;await loadRtpage(r.buf,r.name||'restored.rtpage');toast('Restored your last session (New clears it)')}catch(err){__dbg(err)}}
/* Free the browser storage this tool uses: autosave (localStorage + IndexedDB) and imported templates / server settings (sessionStorage).
   Runs when the tab is closed or reloaded, and again at startup in case the browser did not finish the async IndexedDB delete. */
function wipeToolStorage(){try{localStorage.removeItem('scada_editor_autosave')}catch(_e){}try{sessionStorage.removeItem('scada_tpl');sessionStorage.removeItem('scada_sv')}catch(_e){}try{IDBA.del().catch(()=>{})}catch(_e){}}
addEventListener('pagehide',wipeToolStorage);
let saveT;function autosave(){clearTimeout(saveT);saveT=setTimeout(()=>{try{if(Object.keys(RES.images).length||Object.keys(RES.animations).length||S.els.some(e=>e.raw)){localStorage.removeItem('scada_editor_autosave');idbAutosave();return}
 clearTimeout(idbT);IDBA.del().catch(__dbg);localStorage.setItem('scada_editor_autosave',snapState());autosave.warnedQ=0}catch(err){__dbg(err);try{localStorage.removeItem('scada_editor_autosave')}catch(_e){__dbg(_e)}idbAutosave()}},Math.min(5000,Math.max(600,S.els.length*8)))}
const commit=()=>{const s=snapState(1);if(s===hist[hi])return;hist=hist.slice(0,hi+1);hist.push(s);hi=hist.length-1;if(hist.length>(S.els.length>150?25:100)){hist.shift();hi--}let tot=0;for(const h of hist)tot+=h.length;while(hist.length>5&&hi>0&&tot>30e6){tot-=hist[0].length;hist.shift();hi--}autosave()};
const restore=s=>{const __tm=window.tblModeSave?window.tblModeSave():null;const fp=e=>JSON.stringify([e.x,e.y,e.w,e.h,e.rot,e.locked,e.p]),prev=new Map(S.els.map(e=>[e.uid,fp(e)]));const o=JSON.parse(s);S.els=o.els;S.els.forEach(e=>{const r=RAWS[e.uid];if(r)Object.assign(e,r)});{const pw=S.page&&S.page.w,ph=S.page&&S.page.h;S.page=o.page;if(S.page.w==null&&pw!=null)S.page.w=pw;if(S.page.h==null&&ph!=null)S.page.h=ph}if(o.zoom)S.zoom=o.zoom;const chg=S.els.filter(e=>prev.get(e.uid)!==fp(e)).map(e=>e.uid);sel=chg.length&&chg.length<=60?chg:sel.filter(u=>byUid(u));if(RT.tedit&&!byUid(RT.tedit))RT.tedit=null;if(RT.tedit&&RT.tsel){const te=byUid(RT.tedit),R=te&&te.p.tcells?te.p.tcells.length-1:0,C=te&&te.p.tcells&&te.p.tcells[0]?te.p.tcells[0].length-1:0,cl=(v,m)=>Math.max(0,Math.min(m,v));RT.tsel.ar=cl(RT.tsel.ar,R);RT.tsel.fr=cl(RT.tsel.fr,R);RT.tsel.ac=cl(RT.tsel.ac,C);RT.tsel.fc=cl(RT.tsel.fc,C)}if(__tm&&window.tblModeLoad){try{window.tblModeLoad(__tm)}catch(x){}}refresh()};
const flushNudge=()=>{if(act._nt){clearTimeout(act._nt);act._nt=0;commit()}};const undo=()=>{flushNudge();commit();if(hi>0){hi--;restore(hist[hi])}},redo=()=>{flushNudge();commit();if(hi<hist.length-1){hi++;restore(hist[hi])}};
const byUid=u=>S.els.find(e=>e.uid==u),selEls=()=>sel.map(byUid).filter(Boolean),free=()=>selEls().filter(e=>!e.locked);
const gs=v=>S.page.snap?Math.round(v/(S.page.gs||10))*(S.page.gs||10):Math.round(v);
const rtOf=e=>rst[e.uid]||(rst[e.uid]={state:'0',on:false});
/* ---- item_list helpers: native XML / JSON string / object / array -> editable [{label,value,...}] ---- */
function itemsOf(v){
 if(Array.isArray(v))return v.map(x=>x&&typeof x=='object'?x:{label:String(x),value:String(x)});
 if(v===undefined||v===null||v==='')return[];
 if(typeof v=='string'){const s=v.trim();
  if(s[0]=='<'){try{const d=new DOMParser().parseFromString(s,'text/xml');if(d.querySelector('parsererror'))return[];
    return[...d.documentElement.children].filter(x=>/^item$/i.test(x.tagName)).map(x=>{const o={};[...x.attributes].forEach(a=>o[a.name]=a.value);if(!x.attributes.length&&x.textContent){o.label=x.textContent;o.value=x.textContent}return o})}catch{return[]}}
  if(s[0]=='['||s[0]=='{'){try{return itemsOf(JSON.parse(s))}catch{return[]}}
  return[];}
 if(typeof v=='object'){
  for(const k of['Item','item','Items','items']){if(v[k]!==undefined)return itemsOf(Array.isArray(v[k])?v[k]:[v[k]])}
  return Object.entries(v).map(([k,x])=>x&&typeof x=='object'?x:{label:String(k),value:String(x)})}
 return[]}
function itemKeys(it){const ks=Object.keys(it||{});const lk=ks.includes('label')?'label':(ks.find(k=>k!=='value')||'label');const vk=ks.includes('value')?'value':(ks.find(k=>k!==lk)||'value');return[lk,vk]}
function itemsStore(e,n,list){ /* write back in the same format the file came in (XML stays XML) */
 const cur=e.p[n];
 if(typeof cur=='string'&&cur.trim()[0]=='<'){
  const q=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const rm=/^\s*<Items\b([^>]*?)\/?>/i.exec(cur),ra=rm?rm[1].replace(/\/\s*$/,''):'';
  e.p[n]='<Items'+ra+'>'+list.map(it=>'<Item'+Object.entries(it).map(([k,x])=>' '+k+'="'+q(x==null?'':x)+'"').join('')+' />').join('')+'</Items>'}
 else e.p[n]=list}
function itemSel(e,list){const R=rtOf(e);let i=parseInt(R.sel);if(!(i>=0&&i<list.length))i=0;return i}
function itemMatch(L,v){const sv=String(v).trim(),nv=Number(sv);return L.findIndex(it=>{const x=String(it[itemKeys(it)[1]]??'').trim();return x===sv||(sv!==''&&x!==''&&Number.isFinite(nv)&&Number.isFinite(+x)&&+x===nv)})}
/* index of the item a Selection cell shows: the pending pick, else the bound point's live value (Preview), else its own selection. -1 = live value matches no item */
function selShown(e,L){const R=rtOf(e),pt=ptParseRaw(e.p.property)[0];if(preview){if(R.pend!==undefined){const sig=pt&&window.pvSig?window.pvSig(pt):'';if(sig===R.pbase&&R.pend>=0&&R.pend<L.length)return R.pend;R.pend=undefined}const lv=pt&&window.pvLive?window.pvLive(pt):undefined;if(lv!==undefined)return itemMatch(L,lv)}return itemSel(e,L)}
function selApply(e){const L=itemsOf(e.p.item_list),R=rtOf(e);if(!L.length){toast('No items defined');return}const i=selShown(e,L),pt=ptParseRaw(e.p.property)[0];if(i<0){toast('Pick an item first');return}R.sel=i;R.pend=undefined;if(pt&&window.pvPush)window.pvPush(pt,L[i][itemKeys(L[i])[1]]);else toast('Map a Point Name to the Selection cell (Properties > Point Name)');renderCanvas()}

function toast(m){const t=$('#toast');t.className=/fail|error|unable|not available|cannot|can't|invalid/i.test(String(m))?'err':'';t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2200)}
function newId(type){let n=1;const used=new Set(S.els.map(e=>e.p.id));while(used.has(type+'_'+n))n++;return type+'_'+n}
function mkEl(type,x,y){const [w,h]=SZ[type]||[120,60],p=defaults(type);p.id=newId(type);if(type=='multistaterectangle')p.color1='#f5f5f6';if(/^(textlabel|text|label|analogtext|valuecommand|selectioncommand)$/.test(type))p.nodatatext='No Data';if(type=='digitaltext')p.digitaltransform=[{state:'',_nodata:true,text:'No Data',fontcolor:'#5E6F84'}];if(/^multistate|^polygon$/.test(type))p.digitaltransform=[{state:'',_nodata:true,color1:type=='multistaterectangle'?'#f5f5f6':'#5E6F84'}];const e={uid:'u'+uidn++,type,x:0,y:0,w,h,rot:0,locked:false,p};
 if(type=='table'){e.w=sum(p.tcols);e.h=sum(p.trows)}e.x=Math.max(0,gs(x-e.w/2));e.y=Math.max(0,gs(y-e.h/2));return e}
function addEl(type,x,y){const e=mkEl(type,x,y);if(type=='textlabel'){e.p.text='Text';e.p.textalign='Center'}S.els.push(e);sel=[e.uid];commit();refresh();return e}
function getProp(e,n){switch(n){case'width':return Math.round(e.w);case'height':return Math.round(e.h);case'top':return Math.round(e.y);case'left':return Math.round(e.x);case'rotation':return e.rot;case'editor.visible':return e.p[n]!==false}return e.p[n]}
function setProp(e,n,v){if(n==='default_image'&&Array.isArray(e.p.digitaltransform)){const od=e.p.default_image;e.p.digitaltransform.forEach(st=>{if(st&&typeof st==='object'&&st.default_image===od)st.default_image=v})}const num=x=>+x||0;switch(n){case'width':e.w=Math.max(minSz(e),num(v));if(e.type=='table')scaleTable(e);break;case'height':e.h=Math.max(minSz(e),num(v));if(e.type=='table')scaleTable(e);break;
 case'top':e.y=num(v);break;case'left':e.x=num(v);break;case'rotation':e.rot=((num(v)%360)+360)%360;break;
 case'id':{const s=String(v).trim();if(s&&!S.els.some(o=>o!==e&&o.p.id==s))e.p.id=s;else if(s&&s!==e.p.id)toast('ID "'+s+'" is already used');break}
 default:e.p[n]=v}}
function scaleTable(e){const p=e.p,sw=sum(p.tcols),sh=sum(p.trows);if(!sw||!sh)return;const fx=e.w/sw,fy=e.h/sh;p.tcols=p.tcols.map(w=>Math.max(14,Math.round(w*fx)));p.trows=p.trows.map(h=>Math.max(10,Math.round(h*fy)))}
function fitTable(e){e.w=sum(e.p.tcols);e.h=sum(e.p.trows)}


/* ---- next script block ---- */
;

// ================= cell renderers =================
/* opacity: empty / missing / invalid = 100%, otherwise the file's value (0-100) */
const opa=v=>{if(v===undefined||v===null||String(v).trim()==='')return 1;const n=Number(v);return Number.isFinite(n)?Math.min(1,Math.max(0,n/100)):1};
const isOn=v=>v===true||v===1||/^(true|1|yes)$/i.test(String(v==null?'':v).trim());
const fsHas=(s,ch,w)=>String(s||'').includes(ch)||String(s||'').toLowerCase().includes(w);
const noBg=v=>!v||!String(v).trim()||String(v).trim().toLowerCase()=='transparent';
const cellInk=()=>{const b=(S.page&&S.page.bg)||'';if(/^#[0-9a-f]{6}$/i.test(b))return(.299*parseInt(b.slice(1,3),16)+.587*parseInt(b.slice(3,5),16)+.114*parseInt(b.slice(5,7),16))/255<.5?'#e6ebf5':'#111827';const v=getComputedStyle(document.documentElement).getPropertyValue('--cell-ink').trim();return/^#[0-9a-f]{6}$/i.test(v)?v:'#111827'};
/* Auto ink follows the real backdrop: topmost filled cell under this one wins, otherwise the page/theme */
const parseCol=c=>{c=String(c||'').trim().toLowerCase();if(!c||c=='transparent'||c=='none')return null;if(c=='white')return[255,255,255];if(c=='black')return[0,0,0];let m=/^#([0-9a-f]{3})$/.exec(c);if(m)return m[1].split('').map(x=>parseInt(x+x,16));m=/^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(c);if(m){if(m[2]&&parseInt(m[2],16)<128)return null;return[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16))}m=/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,/]+([\d.]+))?/.exec(c);if(m){if(m[4]!==undefined&&+m[4]<.5)return null;return[+m[1],+m[2],+m[3]]}return null};
const backInk=e=>{try{if(!e||!S||!S.els)return null;const i=S.els.indexOf(e);if(i<1)return null;const cx=e.x+e.w/2,cy=e.y+e.h/2;for(let k=i-1;k>=0;k--){const o=S.els[k],q=o.p||{};if(o.p&&o.p['editor.visible']===false)continue;if(!(cx>=o.x&&cx<=o.x+o.w&&cy>=o.y&&cy<=o.y+o.h))continue;if(opa(q['editor.opacity'])<.5)continue;let col=null;if(/^(multistaterectangle|multistateellipse|multistatetriangle|multistatehexagon)$/.test(o.type)||(/shape|polygon|rectangle|ellipse/.test(o.type)&&!/frame/.test(o.type)))col=parseCol(q.color1);else if(/^(textlabel|analogtext|digitaltext|valuecommand|table)$/.test(o.type))col=parseCol(q.back_color);if(col)return(.299*col[0]+.587*col[1]+.114*col[2])/255<.5?'#e6ebf5':'#111827'}}catch(_e){}return null};
const isAutoInk=(e,n,v)=>n=='fontcolor'&&e&&/^(textlabel|analogtext|digitaltext)$/.test(e.type)&&noBg(e.p.back_color)&&(!v||String(v).toLowerCase()=='#111827');
const FS=(p,auto)=>`font-family:'${esc(p.fontfamily||'Segoe UI')}',sans-serif;font-size:${+p.fontsize||14}px;color:${auto&&(!p.fontcolor||String(p.fontcolor).toLowerCase()=='#111827')?'var(--cell-ink,#111827)':esc(p.fontcolor||'#111827')};${fsHas(p.fontstyle,'B','bold')?'font-weight:700;':''}${fsHas(p.fontstyle,'I','italic')?'font-style:italic;':''}${fsHas(p.fontstyle,'U','underline')?'text-decoration:underline;':''}`;
const JC=p=>({Left:'flex-start',Right:'flex-end'}[p.textalign]||'center');
function dtStates(dt){let out=[];try{if(Array.isArray(dt))out=dt.map(s=>String(s.state));else if(dt&&typeof dt==='object')out=(dt.values||[]).map(s=>String(s.value??''));else if(typeof dt==='string'&&dt.trim()[0]==='<'){const d=new DOMParser().parseFromString(dt,'text/xml'),v=d.querySelector('Values');if(v)out=[...v.children].filter(x=>x.tagName==='State').map(x=>x.getAttribute('value')||'')}}catch(e){__dbg(e)}return out.filter(x=>x!=='')}
// ---- Native State/Overrides (DigitalTransform) editor: works on imported XML strings and imported JSON objects ----
const isAnalogPoint=pt=>!!pt&&!isDig(pt.type)&&!/^(text|string)/i.test(pt.type||'')&&!/^M[IOV]$/i.test(pt.type||'');
const ANALOG_TYPE='ANALOG'; // type attribute written on state tables created for analog points
const NDT=(function(){
 const normXml=v=>{let t=String(v).replace(/^[\s\uFEFF\u200B]+/,'').replace(/[\s\uFEFF\u200B]+$/,'');if(/^&lt;\s*DigitalTransform/i.test(t))t=t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');return t.replace(/^<\?xml[^>]*\?>\s*/i,'')};
 const isXml=v=>typeof v==='string'&&/^<|^&lt;\s*DigitalTransform/i.test(v.replace(/^[\s\uFEFF\u200B]+/,''));
 const is=v=>!!v&&!Array.isArray(v)&&(isXml(v)||typeof v==='object');
 const kids=(el,t)=>[...el.children].filter(c=>!t||c.tagName===t);
 const first=(el,t)=>kids(el,t)[0]||null;
 function open(v){
  if(isXml(v)){const d=new DOMParser().parseFromString(normXml(v),'text/xml');if(d.querySelector('parsererror'))return null;let r=d.documentElement;if(!r)return null;if(r.tagName!=='DigitalTransform'){r=[...d.getElementsByTagName('*')].find(x=>String(x.tagName).toLowerCase()==='digitaltransform')||null;if(!r)return null}return{xml:true,d,root:r}}
  if(v&&typeof v==='object'&&!Array.isArray(v))return{xml:false,o:v};return null}
 const ser=m=>new XMLSerializer().serializeToString(m.root);
 function stateOf(m,key,create){
  if(m.xml){const r=m.root;
   if(key.charAt(0)==='B'){const bs=first(r,'Boundaries');return bs?kids(bs)[+key.slice(1)]||null:null}
   if(key.charAt(0)==='v'){const vs=first(r,'Values');return vs?kids(vs,'State')[+key.slice(1)]||null:null}
   const tag=key==='default'?'Default':'NoData';let sec=first(r,tag);
   if(!sec){if(!create)return null;sec=m.d.createElement(tag);const nd=first(r,'NoData');if(tag==='Default'&&nd)r.insertBefore(sec,nd);else r.appendChild(sec)}
   let st=first(sec,'State');if(!st){if(!create)return null;st=m.d.createElement('State');sec.appendChild(st)}return st}
  const o=m.o;if(key.charAt(0)==='B')return(o.boundaries||[])[+key.slice(1)]||null;if(key.charAt(0)==='v')return(o.values||[])[+key.slice(1)]||null;
  if(!o[key]){if(!create)return null;o[key]={properties:[],value:''}}return o[key]}
 const propEl=(st,name)=>kids(st,'Property').find(p=>p.getAttribute('name')===name)||null;
 function getRaw(m,key,name){const st=stateOf(m,key,false);if(!st)return'';
  if(m.xml){const p=propEl(st,name);if(!p)return'';const v=first(p,'Value');return v?v.textContent:(p.getAttribute('value')||'')}
  const p=(st.properties||[]).find(x=>x.name===name);return p&&p.value!=null?String(p.value):''}
 function setRaw(m,key,name,val,type){const st=stateOf(m,key,val!=='');if(!st)return;
  if(m.xml){let p=propEl(st,name);
   if(val===''){if(p)st.removeChild(p);return}
   if(!p){p=m.d.createElement('Property');p.setAttribute('name',name);if(type)p.setAttribute('type',type);st.appendChild(p)}
   let v=first(p,'Value');if(!v){v=m.d.createElement('Value');p.appendChild(v)}v.textContent=val;return}
  st.properties=st.properties||[];const i=st.properties.findIndex(x=>x.name===name);
  if(val===''){if(i>=0)st.properties.splice(i,1);return}
  if(i>=0)st.properties[i].value=val;else{const o={name,value:val};if(type)o.type=type;st.properties.push(o)}}
 function stateValue(m,key){const st=stateOf(m,key,false);if(!st)return'';return m.xml?(st.getAttribute('value')||''):String(st.value??'')}
 function setStateValue(m,key,val){const st=stateOf(m,key,false);if(!st)return;if(m.xml)st.setAttribute('value',val);else st.value=val}
 const count=m=>m.xml?(first(m.root,'Values')?kids(first(m.root,'Values'),'State').length:0):(m.o.values||[]).length;
 function add(m){const n=count(m),vals=[];for(let i=0;i<n;i++)vals.push(parseFloat(stateValue(m,'v'+i)));
  const nums=vals.filter(Number.isFinite),next=String(nums.length?Math.max(...nums)+1:0);
  if(m.xml){let vs=first(m.root,'Values');if(!vs){vs=m.d.createElement('Values');const ref=first(m.root,'Default')||first(m.root,'NoData');if(ref)m.root.insertBefore(vs,ref);else m.root.appendChild(vs)}
   const st=m.d.createElement('State');st.setAttribute('value',next);vs.appendChild(st)}
  else{m.o.values=m.o.values||[];m.o.values.push({properties:[],value:next})}}
 function del(m,i){if(m.xml){const vs=first(m.root,'Values');const st=vs&&kids(vs,'State')[i];if(st)vs.removeChild(st)}else if(m.o.values)m.o.values.splice(i,1)}
 function boundaries(m){if(m.xml){const b=first(m.root,'Boundaries');return b?kids(b).map(x=>({tag:x.tagName,attrs:Object.fromEntries([...x.attributes].map(a=>[a.name,a.value]))})):[]}
  return(m.o.boundaries||[]).map(x=>({tag:'Boundary',attrs:Object.fromEntries(Object.entries(x).filter(([k,v])=>k!=='properties'&&typeof v!=='object'))}))}
 function setBoundary(m,i,attr,val){if(m.xml){const b=first(m.root,'Boundaries'),x=b&&kids(b)[i];if(x)x.setAttribute(attr,val)}else if(m.o.boundaries&&m.o.boundaries[i])m.o.boundaries[i][attr]=val}
 const type=m=>m.xml?(m.root.getAttribute('type')||''):String(m.o.type||'');
 function edit(e,n,fn){const m=open(e.p[n]);if(!m)return false;fn(m);if(m.xml)e.p[n]=ser(m);return true}
 // key format used in the UI: v0, v1 ... / default / nodata ; data-ds carries it, data-dn carries the property name (or __value)
 // ---- Analog state tables: N boundaries -> N+1 ranges. Range 0 (value below the first boundary) lives in <Default>; range k (value >= boundary k-1) lives on that Boundary
 const bTag=m=>{const b=m.xml&&first(m.root,'Boundaries'),f=b&&kids(b)[0];return f?f.tagName:'Boundary'};
 const bCount=m=>m.xml?(first(m.root,'Boundaries')?kids(first(m.root,'Boundaries')).length:0):(m.o.boundaries||[]).length;
 function bAttr(m,i){const st=stateOf(m,'B'+i,false);if(!st)return'value';const names=m.xml?[...st.attributes].map(a=>a.name):Object.keys(st).filter(k=>k!=='properties'&&typeof st[k]!=='object');return names.includes('value')?'value':(names[0]||'value')}
 function bVal(m,i){const st=stateOf(m,'B'+i,false);if(!st)return'';const a=bAttr(m,i);return m.xml?(st.getAttribute(a)||''):String(st[a]==null?'':st[a])}
 function bSetVal(m,i,val){const st=stateOf(m,'B'+i,false);if(!st)return;const a=bAttr(m,i);if(m.xml)st.setAttribute(a,val);else st[a]=val}
 const bnum=x=>{const v=parseFloat(x);return Number.isFinite(v)?v:Infinity};
 function bSort(m){if(m.xml){const bs=first(m.root,'Boundaries');if(!bs)return;const nm=x=>bnum(x.getAttribute(x.hasAttribute('value')?'value':(x.attributes[0]&&x.attributes[0].name)||'value'));kids(bs).map((x,i)=>[x,i]).sort((a,b)=>nm(a[0])-nm(b[0])||a[1]-b[1]).forEach(a=>bs.appendChild(a[0]))}
  else if(m.o.boundaries)m.o.boundaries=m.o.boundaries.map((x,i)=>[x,i]).sort((a,b)=>bnum(a[0].value)-bnum(b[0].value)||a[1]-b[1]).map(a=>a[0])}
 function bAdd(m){const n=bCount(m),nums=[];for(let i=0;i<n;i++){const v=parseFloat(bVal(m,i));if(Number.isFinite(v))nums.push(v)}const next=String(nums.length?Math.max(...nums)+1:0);
  if(m.xml){let bs=first(m.root,'Boundaries');if(!bs){bs=m.d.createElement('Boundaries');m.root.insertBefore(bs,m.root.firstChild)}const b=m.d.createElement(bTag(m));b.setAttribute('value',next);bs.appendChild(b)}
  else{m.o.boundaries=m.o.boundaries||[];m.o.boundaries.push({value:next,properties:[]})}bSort(m)}
 function bDel(m,i){if(m.xml){const bs=first(m.root,'Boundaries'),x=bs&&kids(bs)[i];if(x)bs.removeChild(x)}else if(m.o.boundaries)m.o.boundaries.splice(i,1)}
 function pickKey(m,v){const n=bCount(m);let best=-1,bb=-Infinity;for(let i=0;i<n;i++){const b=parseFloat(bVal(m,i));if(Number.isFinite(b)&&v>=b&&b>=bb){bb=b;best=i}}return best<0?'default':'B'+best}
 function propsOfKey(e,m,key){const stt=stateOf(m,key,false);if(!stt)return{};const names=m.xml?kids(stt,'Property').map(p=>p.getAttribute('name')):(stt.properties||[]).map(p=>p.name),o={};
  names.forEach(nm=>{if(!nm)return;const raw=getRaw(m,key,nm);if(raw==='')return;let v=raw;try{v=convIn(e.type,nm,'',raw)}catch(x){__dbg(x)}o[nm]=v});return o}
 function analogOverrides(e,m){if(!preview)return null;const pt=ptParse(e.p.property)[0];let v=simValue(pt);v=typeof v==='number'?v:parseFloat(v);return propsOfKey(e,m,Number.isFinite(v)?pickKey(m,v):'nodata')}
 function toAnalog(e,n){if(Array.isArray(e.p[n])&&!e.p[n].length){e.p[n]={type:ANALOG_TYPE,boundaries:[],values:[],default:{properties:[],value:''},nodata:{properties:[],value:''}};return true}return false}
 function toXml(o,e){const q=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  /* v1.58: written in the NATIVE desktop-tool layout (indented; <Boundaries/>, <Values>, <NoData>, <Default> always present; every <Property> carries type/name/label/metatype/required) so the desktop RTE can open State/Overrides. */
  let subs=[];try{if(e){const dp=propsOf(e.type).find(x=>x.name==='digitaltransform');subs=((dp&&dp.sub)||[]).filter(x=>x.kind=='prop')}}catch(_e){__dbg(_e)}
  const def=n=>subs.find(s=>s.name===n);
  const props=(st,ind)=>((st&&st.properties)||[]).map(p=>{const d=def(p.name),ty=p.type||(d&&d.type)||'';return `${ind}<Property type="${q(ty)}" name="${q(p.name)}" label="${q(d?d.label:'')}" metatype="${d?'cell':''}" required="false">\n${ind}  <Value>${q(p.value)}</Value>\n${ind}</Property>`}).join('\n');
  const attrs=st=>Object.entries(st||{}).filter(([k,v])=>k!=='properties'&&(v===null||typeof v!=='object')).map(([k,v])=>` ${k}="${q(v)}"`).join('');
  const stEl=(st,ind)=>{const a=attrs(Object.fromEntries(Object.entries(st||{}).filter(([k])=>k!=='value'))),ps=props(st,ind+'  '),op=`${ind}<State value="${q(st&&st.value!=null?st.value:'')}"${a}`;return ps?`${op}>\n${ps}\n${ind}</State>`:`${op} />`};
  const bs=o.boundaries||[],vs=o.values||[],blank={value:'',properties:[]};
  let x=`<DigitalTransform type="${q(o.type||'VALUE')}">\n`;
  x+=bs.length?'  <Boundaries>\n'+bs.map(b=>{const ps=props(b,'      '),op=`    <Boundary${attrs(b)}`;return ps?`${op}>\n${ps}\n    </Boundary>`:`${op} />`}).join('\n')+'\n  </Boundaries>\n':'  <Boundaries />\n';
  x+=vs.length?'  <Values>\n'+vs.map(s=>stEl(s,'    ')).join('\n')+'\n  </Values>\n':'  <Values />\n';
  x+='  <NoData>\n'+stEl(o.nodata||blank,'    ')+'\n  </NoData>\n';
  x+='  <Default>\n'+stEl(o.default||blank,'    ')+'\n  </Default>\n';
  return x+'</DigitalTransform>'}
 /* v1.58: turn an imported / older compact state table into the native layout (tables that already are native are returned untouched) */
 function fromDom(root){const st=el=>({value:el.getAttribute('value')||'',properties:kids(el,'Property').map(pe=>{const o={name:pe.getAttribute('name')},v=first(pe,'Value');o.value=v?v.textContent:(pe.getAttribute('value')||'');const t=pe.getAttribute('type');if(t)o.type=t;return o})});
  const o={type:root.getAttribute('type')||'VALUE',boundaries:[],values:[]},b=first(root,'Boundaries'),v=first(root,'Values'),d=first(root,'Default'),n=first(root,'NoData');
  if(b)o.boundaries=kids(b).map(x=>{const r={};[...x.attributes].forEach(a=>r[a.name]=a.value);const ps=st(x).properties;if(ps.length)r.properties=ps;return r});
  if(v)o.values=kids(v,'State').map(st);const d1=d&&first(d,'State'),n1=n&&first(n,'State');if(d1)o.default=st(d1);if(n1)o.nodata=st(n1);return o}
 function native(s,e){if(typeof s!=='string')return s;const t=normXml(s);if(!/^<DigitalTransform/i.test(t))return s;
  const ok=/<Boundaries/.test(t)&&/<Default>/.test(t)&&/<NoData>/.test(t)&&!/<State(?![^>]*\svalue=)/.test(t)&&(!/<Property[\s>]/.test(t)||/\slabel=/.test(t)&&/\smetatype=/.test(t));
  if(ok)return s;try{const m=open(t);if(!m||!m.xml)return s;return toXml(fromDom(m.root),e)}catch(x){__dbg(x);return s}}
 return{is,open,type,count,native,stateValue,getRaw,boundaries,edit,ser,bCount,bVal,bSetVal,bAdd,bDel,bSort,pickKey,toAnalog,toXml,
  setDS(e,n,ds,dn,v,ptype){v=v==null?'':String(v);return edit(e,n,m=>{if(dn==='__value')setStateValue(m,ds,v);else if(dn.indexOf('__b:')===0){const p=dn.slice(4).split(':');setBoundary(m,+p[0],p[1],v)}else setRaw(m,ds,dn,v,ptype)})},
  act(e,n,a,i){return edit(e,n,m=>{if(a==='stadd')add(m);else del(m,i)})},
  // properties of the state matching 'st' (or the Default state) as {name:value}, typed like imported cell properties
  overrides(e,st,nd){const m=open(e.p.digitaltransform);if(!m)return null;if(nd)return propsOfKey(e,m,'nodata');if(count(m)===0&&isAnalogPoint(ptParse(e.p.property)[0]))return analogOverrides(e,m);let key=null;const c=count(m);
   for(let i=0;i<c;i++)if(stateValue(m,'v'+i)===String(st)){key='v'+i;break}
   if(!key&&stateOf(m,'default',false))key='default';if(!key)return null;
   const stt=stateOf(m,key,false),names=m.xml?kids(stt,'Property').map(p=>p.getAttribute('name')):(stt.properties||[]).map(p=>p.name),o={};
   names.forEach(nm=>{if(!nm)return;const raw=getRaw(m,key,nm);if(raw==='')return;let v=raw;try{v=convIn(e.type,nm,'',raw)}catch(x){__dbg(x)}o[nm]=v});return o}};
})();
function ndtUI(e,pr,n,dis,v){
 const m=NDT.open(v);if(!m)return'';
 const sub=(pr.sub||[]).filter(x=>x.kind=='prop'),c=NDT.count(m),A=(k,d)=>`data-ds="${k}" data-dn="${esc(d)}" data-n="${esc(n)}"`;
 const typed=(key,sp)=>{const raw=NDT.getRaw(m,key,sp.name);if(raw==='')return sp.type==='boolean'?false:'';try{return convIn(e.type,sp.name,sp.type,raw)}catch(x){return raw}};
 const props=key=>sub.map(sp=>`<div class="f"><label>${esc(sp.label)}</label>${pInput(e,sp,typed(key,sp),A(key,sp.name),dis)}</div>`).join('');
 let h=`<div><div style="color:var(--mute);font-size:11px;margin-bottom:4px">Imported state table${NDT.type(m)?' · type '+esc(NDT.type(m)):''} — leave a field empty to use the cell's own value.</div>`;
 const bs=NDT.boundaries(m);
 if(bs.length)h+=`<div class="sub"><div class="sec" style="margin:0 0 4px">Boundaries</div>${bs.map((b,i)=>Object.entries(b.attrs).map(([k,val])=>`<div class="f"><label>${esc(b.tag)} ${i+1} · ${esc(k)}</label><input type="text" ${A('b','__b:'+i+':'+k)} value="${esc(val)}"${dis}></div>`).join('')).join('')}</div>`;
 for(let i=0;i<c;i++)h+=`<div class="sub"><div class="f"><label>State value</label><span class="cw"><input type="text" ${A('v'+i,'__value')} value="${esc(NDT.stateValue(m,'v'+i))}"${dis}><button class="b mini" data-act="stdel" data-n="${esc(n)}" data-i="${i}"${dis}>×</button></span></div>${props('v'+i)}</div>`;
 h+=`<button class="b mini" data-act="stadd" data-n="${esc(n)}"${dis}>+ Add state</button>`;
 h+=`<div class="sub" style="margin-top:8px"><div class="sec" style="margin:0 0 4px">Default (no matching state)</div>${props('default')||'<div style="color:var(--mute);font-size:12px">No editable properties.</div>'}</div>`;
 h+=`<div class="sub"><div class="sec" style="margin:0 0 4px">No Data State</div>${props('nodata')||'<div style="color:var(--mute);font-size:12px">No editable properties.</div>'}</div></div>`;
 return h}
function tlText(e,p){if(preview&&!p.is_label){const pt=ptParse(p.property)[0];if(pt){const v=simValue(pt);let t;
  if(isDig(pt.type))t=(v==1&&v!=='')?'On':(v==0&&v!=='')?'Off':String(v);else if(typeof v==='number')t=v.toFixed(1);else t=String(v);
  if(isOn(p.has_units)&&typeof v==='number'&&!isDig(pt.type)){const u=p.units||(window.pvUnit?window.pvUnit(pt.name):'');if(u)t+=' '+u}return t}}return p.text||p.nodatatext||''}
const INHERIT_PROPS=new Set(['default_image']); // state fields left empty follow the cell's own value
/* Digital points (DI/DO): the live value can be a state LABEL (On/Off, Run/Stop, true/false) or a position in the point's state list, while the cell's State/Overrides table is keyed by 0/1 (or the other way round). Map the incoming value onto a state the table really has, so Image Switch / multistate cells follow the value. */
function normState(e,st){try{if(!preview)return st;const pt=ptParse(e.p.property)[0];if(!pt||!isDig(pt.type))return st;const set=dtStates(e.p.digitaltransform);if(!set.length)return st;const s=String(st);if(set.includes(s))return st;const low=s.trim().toLowerCase(),c=[];
 const ci=set.find(x=>String(x).trim().toLowerCase()===low);if(ci!==undefined)return ci;
 const sts=window.pvStates?window.pvStates(pt):null;if(sts){const i=sts.findIndex(x=>String(x).trim().toLowerCase()===low);if(i>=0)c.push(String(i))}
 if(/^(1|on|true|start|started|run|running|open|opened|enable|enabled|active|yes|auto)$/.test(low))c.push('1');
 if(/^(0|off|false|stop|stopped|close|closed|disable|disabled|inactive|no|normal)$/.test(low))c.push('0');
 const hit=c.find(x=>set.includes(x));return hit!==undefined?hit:st}catch(_e){return st}}
function eff(e){const p={...e.p},st=normState(e,simState(e)),dt=Array.isArray(p.digitaltransform)?p.digitaltransform:[],nd=!!(preview&&window.pvNoData&&window.pvNoData(ptParse(e.p.property)[0])),o=preview?(nd?(()=>{const x=dt.find(s=>s&&s._nodata);if(!x)return undefined;const r={};Object.entries(x).forEach(([k,v])=>{if(k!=='_nodata'&&k!=='state'&&v!==''&&v!==undefined&&v!==null)r[k]=v});return Object.keys(r).length?r:undefined})():dt.find(s=>s&&!s._nodata&&String(s.state)==String(st))):undefined;let ov=null;/* State / Overrides data is applied in Preview only; the design canvas shows the cell's own properties */if(o){Object.assign(p,o);INHERIT_PROPS.forEach(k=>{if(k in o&&(o[k]===''||o[k]==null))p[k]=e.p[k]})}else if(preview&&NDT.is(p.digitaltransform)){try{ov=NDT.overrides(e,st,nd)}catch(x){__dbg(x)}if(ov)Object.assign(p,ov)}if(nd&&!(o&&o.fontcolor)&&!(ov&&ov.fontcolor))p.fontcolor='#5E6F84';if(nd&&'color1' in p&&!(o&&o.color1)&&!(ov&&ov.color1))p.color1=p.color2=e.type=='multistaterectangle'?'#f5f5f6':'#5E6F84';p._st=String(st);p._has=!!o||!!ov;
 // Design view always shows the cell's own image (what the Image box edits); state images apply in Preview only
 if(!preview&&(e.type==='image'||e.type==='digitalimage'||e.type==='digitalanimation'))p.default_image=e.p.default_image;
 return p}
/* Preview: a cell blinks while its active state (or the cell itself) has Enable Blinking on */
function isBlink(e){if(!preview)return false;try{const v=eff(e).can_blink;return v===true||v===1||/^(true|1|yes)$/i.test(String(v))}catch(x){return false}}
const polar=(cx,cy,r,a)=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];
function sector(cx,cy,r,a0,a1){const[x0,y0]=polar(cx,cy,r,a0),[x1,y1]=polar(cx,cy,r,a1);return`M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}Z`}
function shape(e,p,kind,frame){const w=e.w,h=e.h,bt=+p.border_thickness||0,id='g'+e.uid,hf=bt/2;let fill='none',defs='';
 if(!frame){const c1=(preview&&!p._has&&p._st!='0')?(String(p.color2||'').trim()||p.color1):p.color1,c2=p.color2||c1;fill=c1||'none';
  if(/^linear/i.test(String(p.colorstyle||'').replace(/[\s_-]+/g,''))){defs=`<linearGradient id="${id}" gradientTransform="rotate(${+p.angle||0} .5 .5)"><stop offset="0" stop-color="${esc(c1)}"/><stop offset="1" stop-color="${esc(c2)}"/></linearGradient>`;fill=`url(#${id})`}
  if(/^radial/i.test(String(p.colorstyle||'').replace(/[\s_-]+/g,''))){defs=`<radialGradient id="${id}"><stop offset="0" stop-color="${esc(c1)}"/><stop offset="1" stop-color="${esc(c2)}"/></radialGradient>`;fill=`url(#${id})`}}
 const st=`fill="${fill}" stroke="${bt?esc(p.border_color||'#334155'):'none'}" stroke-width="${bt}" vector-effect="non-scaling-stroke"`;let s;
 if(kind=='rect')s=`<rect x="${hf}" y="${hf}" width="${Math.max(w-bt,1)}" height="${Math.max(h-bt,1)}" rx="${+p.corner_radius||0}" ${st}/>`;
 else if(kind=='ellipse')s=`<ellipse cx="${w/2}" cy="${h/2}" rx="${Math.max(w/2-hf,1)}" ry="${Math.max(h/2-hf,1)}" ${st}/>`;
 else if(kind=='tri')s=`<polygon points="${w/2},${hf} ${w-hf},${h-hf} ${hf},${h-hf}" transform="rotate(${+p.rotation_angle||0} ${w/2} ${h/2})" ${st}/>`;
 else s=`<polygon points="${[0,1,2,3,4,5].map(i=>`${w/2+(w/2-hf)*Math.cos(i*Math.PI/3)},${h/2+(h/2-hf)*Math.sin(i*Math.PI/3)}`).join(' ')}" ${st}/>`;
 const __rs=!frame&&(kind=='rect'||kind=='ellipse'||kind=='tri')&&(p.shadow_enabled===true||p.shadow_enabled===1||/^(true|1|yes)$/i.test(String(p.shadow_enabled||'')));let shLayers='';
 if(__rs){/* v1.70: shadow drawn as real shapes (same as the exported shadow Color Rectangle), not a CSS filter */
  const sx=+p.shadow_x||0,sy=+p.shadow_y||0,bl=Math.max(0,+p.shadow_blur||0),sc=esc(p.shadow_color||"#000000"),cr0=+p.corner_radius||0,nn=bl>0?Math.min(8,Math.max(4,Math.round(bl/1.5))):1;
  const one=(g,o)=>{const a=`fill="${sc}" fill-opacity="${o}" stroke="none"`,gw=Math.max(1,w+2*g),gh=Math.max(1,h+2*g);
   if(kind=='rect')return`<rect x="${sx-g}" y="${sy-g}" width="${gw}" height="${gh}" rx="${cr0}" ${a}/>`;
   if(kind=='ellipse')return`<ellipse cx="${w/2+sx}" cy="${h/2+sy}" rx="${gw/2}" ry="${gh/2}" ${a}/>`;
   return`<polygon points="${w/2+sx},${sy-g} ${w+sx+g},${h+sy+g} ${sx-g},${h+sy+g}" transform="rotate(${+p.rotation_angle||0} ${w/2} ${h/2})" ${a}/>`};
  for(let i=0;i<nn;i++)shLayers+=one(nn>1?bl/2-i*bl/(nn-1):0,1/(nn-i))}
 const shadow=__rs?"overflow:visible;":p.shadow_enabled?`filter:drop-shadow(${+p.shadow_x||0}px ${+p.shadow_y||0}px ${Math.max(0,+p.shadow_blur||0)}px ${esc(p.shadow_color||"#000000")});overflow:visible;`:"";
 return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="opacity:${opa(p.opacity)};${shadow}"><defs>${defs}</defs>${shLayers}${s}</svg>`}


/* ---- next script block ---- */
;

// ----- table model -----
function evalCell(e,r,c,d=0){const T=e.p.tcells,cell=T[r]&&T[r][c];if(!cell)return'';const raw=cell.v;if(typeof raw!='string'||raw[0]!='=')return raw??'';
 if(d>25)return'#CYCLE';try{let f=raw.slice(1).toUpperCase();const ref=s=>{const m=/^([A-Z]+)(\d+)$/.exec(s);let ci=0;for(const ch of m[1])ci=ci*26+ch.charCodeAt(0)-64;return[+m[2]-1,ci-1]};
  const val=(s,arr)=>{const[rr,cc]=ref(s);const v=evalCell(e,rr,cc,d+1),n=parseFloat(v);return isNaN(n)||v===''?(arr?null:0):n};
  f=f.replace(/\b([A-Z]+\d+):([A-Z]+\d+)\b/g,(m,a,b)=>{const[r1,c1]=ref(a),[r2,c2]=ref(b),o=[];for(let i=Math.min(r1,r2);i<=Math.max(r1,r2);i++)for(let j=Math.min(c1,c2);j<=Math.max(c1,c2);j++)o.push(val(colName(j)+(i+1),true));return'['+o.join(',')+']'});
  f=f.replace(/\b([A-Z]+\d+)\b/g,(m,a)=>val(a,false));
  const FN={SUM:1,AVERAGE:1,AVG:1,MIN:1,MAX:1,COUNT:1,ROUND:1,ABS:1};if(!/^[\d+\-*/().,\[\]\sA-Z%]*$/.test(f)||(f.match(/[A-Z]+/g)||[]).some(x=>!FN[x]))return'#ERR';
  const fl=a=>a.flat(9).filter(x=>typeof x=='number'),fns={SUM:(...a)=>sum(fl(a)),AVERAGE:(...a)=>{a=fl(a);return a.length?sum(a)/a.length:0},AVG:(...a)=>fns.AVERAGE(...a),MIN:(...a)=>Math.min(...fl(a)),MAX:(...a)=>Math.max(...fl(a)),COUNT:(...a)=>fl(a).length,ROUND:(x,n=0)=>Math.round(x*10**n)/10**n,ABS:Math.abs};
  const r2=new Function(...Object.keys(fns),'return ('+f.replace(/%/g,'/100')+')')(...Object.values(fns));return typeof r2=='number'?(isFinite(r2)?Math.round(r2*1e6)/1e6:'#DIV/0'):String(r2)}catch{return'#ERR'}}
function tableHTML(e,edit){tblFix(e.p);const p=e.p,T=p.tcells,bt=p.show_grid===false?0:(+p.border_thickness||0),bc=esc(p.border_color||'#94a3b8'),pad=+p.cell_padding||0,va={Top:'top',Bottom:'bottom'}[p.valign]||'middle';
 const __tr=Math.max(0,+p.rect_corner_radius||0),__to=(p.rect_opacity===undefined||p.rect_opacity===''||!Number.isFinite(+p.rect_opacity))?100:Math.max(0,Math.min(100,+p.rect_opacity));
 let h=`<table class="tb${edit?' ted':''}" style="width:${sum(p.tcols)}px;background:${esc(p.back_color||'#fff')};${FS(p)}${__tr?`clip-path:inset(0 round ${__tr}px);`:''}${__to<100?`opacity:${__to/100};`:''}"><colgroup>${p.tcols.map(w=>`<col style="width:${w}px">`).join('')}</colgroup>`;
 T.forEach((row,r)=>{h+=`<tr style="height:${p.trows[r]}px">`;row.forEach((c,ci)=>{if(c.hid)return;const hd=p.header_row&&r==0;
  const bg=c.bg||(hd?p.header_back:(p.zebra&&r%2==(p.header_row?0:1)&&!(hd)?p.zebra_color:'')),col=c.c||(hd?p.header_fontcolor:''),bold=c.b||(hd&&p.header_bold);
  const st=`border:${bt}px solid ${bc};padding:0 ${pad}px;vertical-align:${va};text-align:${(c.al||p.textalign||'Left').toLowerCase()};${bg?`background:${esc(bg)};`:''}${col?`color:${esc(col)};`:''}${bold?'font-weight:700;':''}${c.i?'font-style:italic;':''}${c.u?'text-decoration:underline;':''}${+c.fs?`font-size:${+c.fs}px;`:''}`;
  h+=`<td data-r="${r}" data-c="${ci}"${c.pt?' data-pt="1"':''}${c.rs>1?` rowspan="${c.rs}"`:''}${c.cs>1?` colspan="${c.cs}"`:''} style="${st}">${esc(cellText(e,r,ci,c))}</td>`});h+='</tr>'});return h+'</table>'}
/* Preview: a Toggle Button follows its bound point's live value (Normal Value / Pressed Value), not only clicks */
function tbSync(e){try{if(!preview||e.type!=='togglebutton'||!window.pvLive)return;const pt=ptParseRaw(e.p.property)[0];if(!pt)return;const lv=window.pvLive(pt);if(lv===undefined||lv===null)return;const R=rtOf(e),n=x=>String(x??'').trim(),v=n(lv),lo=v.toLowerCase(),pv=n(e.p.pressed_value)||'1',nv=n(e.p.normal_value)||'0',eq=(a,b)=>a===b||a.toLowerCase()===b.toLowerCase()||(a!==''&&b!==''&&Number.isFinite(+a)&&Number.isFinite(+b)&&+a===+b);
 if(eq(v,pv))R.on=true;else if(eq(v,nv))R.on=false;else if(/^(1|on|true|start|started|run|running|open|opened|enable|enabled|active|yes|auto)$/.test(lo))R.on=true;else if(/^(0|off|false|stop|stopped|close|closed|disable|disabled|inactive|no|normal)$/.test(lo))R.on=false}catch(x){try{__dbg(x)}catch(_){}}}
function inner(e){tbSync(e);const p=eff(e),R=rtOf(e),bt=+p.border_thickness||0,__bi=(noBg(p.back_color)&&(!p.fontcolor||String(p.fontcolor).toLowerCase()=='#111827'))?backInk(e):null,fieldCss=`${FS(p,noBg(p.back_color))}${__bi?'color:'+__bi+';':''}justify-content:${JC(p)};${p.back_color?`background:${esc(p.back_color)};`:''}${isOn(p.has_border)?'border:1px solid #6b7280;':''}padding:0 ${+p.margin||4}px;`;
 const sample=(+((+(p.min_input||0)+ +(p.max_input||100))*.65)).toFixed(0),t=e.type;
 const btnCss=()=>{const pr=(R.on&&t=='togglebutton')||!!R.down,prT=R.on&&t=='togglebutton',img=(pr&&p.pressed_image)?p.pressed_image:p.normal_image,face=String(pr?(p.pressed_face_color||''):(p.normal_face_color||'')).trim(),rad=t=='circularcommandbutton'?'50%':((p.corner_radius==null||p.corner_radius==='')&&t!='navigationbutton'?3:(+p.corner_radius||0))+'px';return`${face?(t=='navigationbutton'&&!img?'':`background-color:${esc(face)};`):(t=='navigationbutton'?(img?'background-color:transparent;':''):`background-image:linear-gradient(${pr?'#cbd5e1,#e2e8f0':'#fafbfc,#e2e5ea'});`)}${FS({...p,fontcolor:prT?p.pressed_fontcolor:p.fontcolor})}${t=='navigationbutton'?(img?'border:0;box-shadow:none;outline:0;':`border:3px solid transparent;background:linear-gradient(${esc(face||(pr?'#cbd5e1':'#e5e7eb'))},${esc(face||(pr?'#cbd5e1':'#e5e7eb'))}) padding-box,linear-gradient(90deg,#fff,#8f8f8f) border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35);`):'border:1px solid #94a3b8;'}border-radius:${rad};justify-content:center;${img?`background-image:url(${esc(resUrl(img))});background-repeat:no-repeat;background-size:100% 100%;background-position:center;`:''}`};
 const dial=(knob)=>{const n=+p.tick_count||0,a0=+p.min_angle||-135,a1=+p.max_angle||135,k=(+p.scale||100)/100,ang=a0+(a1-a0)*anaFrac(e,p);let s=`<circle cx="50" cy="50" r="${48*k}" fill="${esc(knob?p.outer_color:p.inner_rim_color||'#cbd5e1')}" stroke="${esc(p.outer_rim_color||'#64748b')}" stroke-width="2"/>`;if(!knob)s+=`<circle cx="50" cy="50" r="${40*k}" fill="${esc(p.outer_color||'#e2e8f0')}"/>`;
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/Math.max(n,1),[x0,y0]=polar(50,50,(knob?44:38)*k,a),[x1,y1]=polar(50,50,(knob?48:33)*k,a);s+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${esc(p.tick_color||'#475569')}" stroke-width="1.5"/>`}
  if(knob)s+=`<circle cx="50" cy="50" r="${30*k}" fill="${esc(p.inner_color||'#475569')}"/>`;const[nx,ny]=polar(50,50,(knob?26:34)*k,ang);s+=`<line x1="50" y1="50" x2="${nx}" y2="${ny}" stroke="${esc(knob?p.mark_color||'#fff':p.inner_color||'#dc2626')}" stroke-width="${knob?3:2.5}" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${esc(knob?p.mark_color||'#fff':p.inner_color||'#dc2626')}"/>`;return`<svg viewBox="0 0 100 100">${s}</svg>`};
 const fillBar=(thumb)=>{const d=p.fill_direction||'Up',f=anaFrac(e,p),bd=`stroke="${esc(p.border_color||'#475569')}" stroke-width="${bt}" vector-effect="non-scaling-stroke"`,W=e.w,H=e.h,tk=+p.fill_thickness||6;let x=0,y=0,w=W,h=H,fx,fy,fw,fh;
  if(d=='Up'){fw=W;fh=H*f;fx=0;fy=H-fh}else if(d=='Down'){fw=W;fh=H*f;fx=0;fy=0}else if(d=='Left'){fw=W*f;fh=H;fx=W-fw;fy=0}else{fw=W*f;fh=H;fx=0;fy=0}
  if(thumb){if(d=='Up'||d=='Down'){fy=d=='Up'?fy:fh-tk;fh=tk}else{fx=d=='Left'?fx:fw-tk;fw=tk}}
  return`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><rect x="0" y="0" width="${W}" height="${H}" fill="${esc(p.background_color||'#e2e8f0')}" ${bd}/><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="${esc(p.fill_color||'#22c55e')}"/></svg>`};
 switch(t){
 case'textlabel':return`<div class="fld" style="${fieldCss}">${esc(tlText(e,p))}</div>`;
 case'analogtext':{if(!preview||!ptParse(p.property)[0])return`<div class="fld" style="${fieldCss}">Text</div>`;
  /* v1.99: No-Data text, Overflow / Underflow text + font colour (value above Max Input / below Min Input) and Min / Max Display (Input range shown as Display range) */
  const q=ptParse(p.property)[0],v=simNum(e,p),mn=parseFloat(p.min_input),mx=parseFloat(p.max_input),dg=Number.isFinite(+p.rounding)?Math.max(0,Math.min(8,+p.rounding)):1;let txt,col='';
  if(window.pvNoData&&window.pvNoData(q))txt=esc(p.nodatatext||'No Data');
  else if(Number.isFinite(mx)&&v>mx&&String(p.overflow_text||'')!==''){txt=esc(p.overflow_text);col=p['analog.overflow.fontcolor']||''}
  else if(Number.isFinite(mn)&&v<mn&&String(p.underflow_text||'')!==''){txt=esc(p.underflow_text);col=p['analog.underflow.fontcolor']||''}
  else{let d=v;const a=parseFloat(p.min_output),b=parseFloat(p.max_output);if(Number.isFinite(mn)&&Number.isFinite(mx)&&mx!==mn&&Number.isFinite(a)&&Number.isFinite(b))d=a+(v-mn)*(b-a)/(mx-mn);txt=d.toFixed(dg)+(isOn(p.has_units)?' '+esc(p.units||''):'')}
  return`<div class="fld" style="${fieldCss}font-family:ui-monospace,monospace${col?';color:'+esc(col):''}">${txt}</div>`}
 case'digitaltext':return`<div class="fld" style="${fieldCss}">${esc(p.text||'State')}${isOn(p.has_units)?' '+esc(p.units||''):''}</div>`;
 case'table':return tableHTML(e,RT.tedit==e.uid);
 case'multistaterectangle':return shape(e,p,'rect');case'rectangleframe':return shape(e,p,'rect',1);
 case'multistateellipse':return shape(e,p,'ellipse');case'ellipseframe':return shape(e,p,'ellipse',1);
 case'multistatetriangle':return shape(e,p,'tri');case'triangleframe':return shape(e,p,'tri',1);
 case'polygon':return shape(e,p,'poly');case'polygonframe':return shape(e,p,'poly',1);
 case'commandbutton':case'navigationbutton':case'incrementcommandbutton':case'circularcommandbutton':return`<div class="btn" style="${btnCss()}">${esc(p.text)}</div>`;
 case'togglebutton':return`<div class="btn" style="${btnCss()}">${esc(R.on&&p.pressed_text?p.pressed_text:p.text)}</div>`;
 case'valuecommand':return`<div class="vc" style="${FS(p)}"><div class="v" style="justify-content:${JC(p)};${p.back_color?`background:${esc(p.back_color)}`:''}">${(()=>{if(preview){const q=ptParse(p.property)[0];if(q){const v=simValue(q);if(typeof v==='number'&&!isDig(q.type)&&String(p.rounding??'').trim()!==''&&Number.isFinite(+p.rounding)){let t=v.toFixed(Math.max(0,Math.min(10,+p.rounding)));if(isOn(p.has_units)){const u=p.units||(window.pvUnit?window.pvUnit(q.name):'');if(u)t+=' '+u}return esc(t)}return esc(tlText(e,Object.assign({},p,{is_label:false})))}}return esc('0.0')+(isOn(p.has_units)?' '+esc(p.units||''):'')})()}</div><div class="btn" style="width:${+p.button_width||60}px;flex:none;justify-content:center;background:${esc((p.normal_face_color||'').trim()||'#2563eb')};color:${esc((p.button_fontcolor||'').trim()||'#ffffff')};border-radius:4px">${esc(p.button_label||'Set')}</div></div>`;
 case'selectioncommand':{const L=itemsOf(p.item_list),si=selShown(e,L),it=L[si],lk=it?itemKeys(it)[0]:'label',pv=preview?ptParse(p.property)[0]:null,lv=pv&&window.pvLive?window.pvLive(pv):undefined,R2=rtOf(e),txt=it?(it[lk]??''):((preview&&lv!==undefined&&R2.pend===undefined)?(p.nodatatext||String(lv)):'Select…');return`<div class="vc" style="${FS(p)}"><div class="v selbox" data-sel="1" style="justify-content:${JC(p)};cursor:${preview?'pointer':'default'};${p.back_color?`background:${esc(p.back_color)}`:''}"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:${/right/i.test(p.textalign||'')?'right':/center/i.test(p.textalign||'')?'center':'left'}">${esc(txt)}</span> <span style="flex:none;margin-left:4px">▾</span></div></div>`}
 case'knobcontrol':return dial(true);case'analogdial':return dial(false);
 case'analogwedge':{const a0=+p.min_angle||-135,a1=+p.max_angle||135,k=a0+(a1-a0)*anaFrac(e,p);return`<svg viewBox="0 0 100 100"><path d="${sector(50,50,46,a0,a1)}" fill="${esc(p.background_color||'#e2e8f0')}" stroke="${esc(p.border_color||'#475569')}" stroke-width="${bt}"/><path d="${sector(50,50,46,a0,k)}" fill="${esc(p.fill_color||'#22c55e')}"/></svg>`}
 case'analogfill':return fillBar(false);case'analogfillslider':return fillBar(true);
 case'slidercontrol':case'verticalslidercontrol':{const v=t=='verticalslidercontrol',W=e.w,H=e.h,tk=+p.thumb_thickness||10,tp=anaFrac(e,p,.35),mL=Math.max(0,+p.left_margin||0),mT=Math.max(0,+p.top_margin||0);let s;
  /* v1.99: Left / Top Margin move the track in from the left / top edge (horizontal: track start and height position; vertical: track start and sideways position) */
  if(!v){const y=Math.min(H-12,H/2+mT),x0=6+Math.min(mL,Math.max(0,W-32)),len=W-6-x0;s=`<rect x="${x0}" y="${y-3}" width="${len}" height="6" rx="3" fill="${esc(p.back_color)}"/>`;for(let i=0;i<=(+p.tick_count||0);i++){const x=x0+len*i/Math.max(+p.tick_count,1);s+=`<line x1="${x}" x2="${x}" y1="${y+6}" y2="${y+12}" stroke="${esc(p.tick_color)}"/>`}s+=`<rect x="${x0+len*anaFrac(e,p)-tk/2}" y="${y-12}" width="${tk}" height="24" rx="${p.thumb_style=='Pointy'?0:3}" fill="${esc(p.thumb_color)}"/>`}
  else{const x=Math.min(W-12,W/2+mL),y0=6+Math.min(mT,Math.max(0,H-32)),len=H-6-y0;s=`<rect x="${x-3}" y="${y0}" width="6" height="${len}" rx="3" fill="${esc(p.back_color)}"/>`;for(let i=0;i<=(+p.tick_count||0);i++){const y=y0+len*i/Math.max(+p.tick_count,1);s+=`<line y1="${y}" y2="${y}" x1="${x+6}" x2="${x+12}" stroke="${esc(p.tick_color)}"/>`}s+=`<rect y="${y0+len*tp-tk/2}" x="${x-12}" height="${tk}" width="24" rx="3" fill="${esc(p.thumb_color)}"/>`}
  return`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${s}</svg>`}
 case'rotor':{const n=Math.max(1,+p.blades||4),r=(+p.radius_percentage||90)/2;let b='';for(let i=0;i<n;i++)b+=`<ellipse cx="50" cy="${50-r/2}" rx="${Math.min(14,r*.3)}" ry="${r/2}" fill="${esc(i%2?p.blade_color2:p.blade_color1)}" transform="rotate(${360/n*i} 50 50)"/>`;
  return`<svg viewBox="0 0 100 100" style="opacity:${opa(p.opacity)}"><circle cx="50" cy="50" r="48" fill="${esc(p.back_color||'#e2e8f0')}"/><g class="rot" style="transform-origin:50px 50px;${rotorAnim(p.rotation_time)}${rotorOn(e,p)===false?';animation:none':''}">${b}</g><circle cx="50" cy="50" r="4" fill="#334155"/></svg>`}
 case'image':return imgBox(e,p,'Image');case'digitalimage':return imgBox(e,p,'Image Switch');case'digitalanimation':return preview?imgBox(e,p,'Animation',p.speed??1):imgBox(e,Object.assign({},p,{stop_frame:e.p.stop_frame}),'Animation',e.p.speed??1);/* design view = the cell's own Playback Speed; Preview = speed of the active state/override */
 case'html':return`<div style="width:100%;height:100%;border:${bt}px solid ${esc(p.border_color||'#9ca3af')};display:flex;align-items:center;justify-content:center;color:#6b7280;background:#f3f4f6;font-size:12px;text-align:center">HTML content<br>scale ${esc(p.scale||'1.0')}</div>`;
 case'barchart':return chart(e,p,'bar');case'linechart':return chart(e,p,'line');case'areachart':return chart(e,p,'area');case'piechart':return chart(e,p,'pie')}
 return`<div style="font-size:11px;color:#6b7280">${esc(t)}</div>`}


/* ---- next script block ---- */
;

// ================= canvas =================
const page=$('#page'),scroll=$('#scroll'),sizer=$('#sizer'),mq=$('#mq');
/* Preview blink: every blinking cell is locked to the same clock (document timeline), so all points flash in the same instant no matter when each cell was (re)built or switched into a blinking state */
(function(){let q=0;const sync=()=>{q=0;try{document.getAnimations().forEach(an=>{if(an.animationName==='elblink'&&an.startTime!==0){an.startTime=0}})}catch(_e){}};
const kick=()=>{if(!q)q=requestAnimationFrame(sync)};
try{new MutationObserver(kick).observe(page,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']})}catch(_e){}
document.addEventListener('visibilitychange',kick);window.__syncBlink=sync})();
const HS=[[0,0,-1,-1],[50,0,0,-1],[100,0,1,-1],[100,50,1,0],[100,100,1,1],[50,100,0,1],[0,100,-1,1],[0,50,-1,0]];
function autoFitPage(){ /* canvas = the whole work area (at least as big as the viewport, grows when cells go further) */
 const P=S.page;if(!P||P.fillarea===false)return;
 const sc=document.getElementById('scroll');if(!sc)return;const z=S.zoom||1,vw=sc.clientWidth,vh=sc.clientHeight;if(!vw||!vh)return;
 let mx=0,my=0;S.els.forEach(e=>{mx=Math.max(mx,(+e.x||0)+(+e.w||0));my=Math.max(my,(+e.y||0)+(+e.h||0))});
 const w=Math.max(Math.floor(vw/z),Math.ceil(mx)+100),h=Math.max(Math.floor(vh/z),Math.ceil(my)+100);
 if(P.w!==w||P.h!==h){P.w=w;P.h=h}}
function safeInner(e){try{return inner(e)}catch(err){console.warn('[render]',e&&e.type,err);return`<div style="font:11px sans-serif;color:#b91c1c;background:#fee2e2;border:1px dashed #b91c1c;width:100%;height:100%;overflow:hidden;padding:2px">⚠ ${esc(e&&e.type)}: render error</div>`}}
/* Table Radius fillers copy the colour / border colour / opacity of their corner cell, however the cell was recoloured */
function syncFillers(){const base=new Map(),fx=[];S.els.forEach(e=>{const m=/^(.*_r\d+c\d+)_(rect|bx\d+)$/.exec(e.p.id||'');if(!m||e.type!=='multistaterectangle')return;if(m[2]==='rect')base.set(m[1],e);else fx.push([m[1],e])});
 fx.forEach(([k,e])=>{const b=base.get(k);if(!b)return;const q=b.p;
  e.p.border_thickness=0;
  if((+q.border_thickness||0)>0&&+/\d+$/.exec(e.p.id)[0]%2){Object.assign(e.p,{color1:q.border_color,border_color:q.border_color,opacity:q.opacity});return}
  /* fill pieces also take the cell's point, states and 2nd colour, so they change together with it (Preview and server) */
  ['color1','color2','opacity','property','can_blink','digitaltransform','editor.visible'].forEach(n=>{if(q[n]===undefined)delete e.p[n];else e.p[n]=q[n]&&typeof q[n]==='object'?JSON.parse(JSON.stringify(q[n])):q[n]});
  e.p.border_color=q.color1})}
function renderCanvas(){syncFillers();autoFitPage();
 page.classList.toggle('grid',false);const g=S.page.gs||10;page.style.cssText=`width:${S.page.w}px;height:${S.page.h}px;transform:scale(${S.zoom});background-color:${S.page.bg||'var(--paper,#ffffff)'}${/^#[0-9a-f]{6}$/i.test(S.page.bg||'')?';--cell-ink:'+((h=>(.299*parseInt(h.slice(1,3),16)+.587*parseInt(h.slice(3,5),16)+.114*parseInt(h.slice(5,7),16))/255)(S.page.bg)<.5?'#e6ebf5':'#111827'):''}`+(S.page.grid?`;background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:${g}px ${g}px`:'');
 sizer.style.width=S.page.w*S.zoom+'px';sizer.style.height=S.page.h*S.zoom+'px';
 const reuse=!preview&&!RT.tedit,oldNodes=[...page.children].filter(n=>n.classList&&n.classList.contains('el')),oldBy=new Map();oldNodes.forEach(n=>oldBy.set(n.dataset.uid,n));
 const one=sel.length==1&&!preview&&!RT.tedit&&!byUid(sel[0])?.locked;
 const list=[],repl=new Map();
 S.els.forEach(e=>{const vis=e.p['editor.visible']!==false;
  const cls=(isBlink(e)?'blink ':'')+'el'+(sel.includes(e.uid)&&!preview?' sel':'')+(e.locked?' locked':'')+(preview?' prev':'')+(RT.tedit==e.uid?' tedit':'')+(!vis&&!preview?' hid':'');
  const css=`left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.rot}deg);${`opacity:${opa(e.p['editor.opacity'])};`}`;
  const tt=(e.p['editor.tooltip']&&!preview)?e.p['editor.tooltip']:'';
  const isOne=!!(one&&sel[0]==e.uid);
  const ih=`<div class="in${e.type=='table'?' tbl':''}" style="${e.type=='table'?'align-items:flex-start;justify-content:flex-start;':''}${e.p.shadow_enabled?'overflow:visible;':''}">${safeInner(e)}</div>`;
  const sig=cls+'\u0001'+((!vis&&preview)?'h':'')+css+'\u0001'+tt+'\u0001'+isOne+'\u0001'+ih;
  const o=oldBy.get(String(e.uid));
  if(reuse&&o&&o._sig===sig){list.push(o);return}
  const d=document.createElement('div');d.className=cls;d.dataset.uid=e.uid;
  if(!vis&&preview)d.style.display='none';
  d.style.cssText+=css;
  if(tt)d.title=tt;
  d.innerHTML=ih;
  if(one&&sel[0]==e.uid){[['0,-1','left:0;top:-4px;width:100%;height:8px;cursor:ns-resize'],['0,1','left:0;top:100%;margin-top:-4px;width:100%;height:8px;cursor:ns-resize'],['-1,0','left:-4px;top:0;width:8px;height:100%;cursor:ew-resize'],['1,0','left:100%;margin-left:-4px;top:0;width:8px;height:100%;cursor:ew-resize']].forEach(([h,css])=>{const z=document.createElement('div');z.className='he';z.style.cssText='position:absolute;z-index:1;'+css;z.dataset.h=h;d.appendChild(z)});HS.forEach(([x,y,sx,sy])=>{const h=document.createElement('div');h.className='h';h.style.cssText=`left:${x}%;top:${y}%;cursor:${sx&&sy?(sx*sy>0?'nwse':'nesw'):sx?'ew':'ns'}-resize`;h.dataset.h=sx+','+sy;d.appendChild(h)});
   d.insertAdjacentHTML('beforeend','<div class="rl2"></div><div class="rh" data-rot="1"></div>')}
  d._sig=reuse?sig:null;if(o)repl.set(o,d);list.push(d)});
 /* in-place swap when only some cells changed; otherwise rebuild the order */
 const used=new Set(list);
 if(oldNodes.length===list.length&&oldNodes.every((n,i)=>list[i]===n||repl.get(n)===list[i]))oldNodes.forEach((n,i)=>{if(list[i]!==n)n.replaceWith(list[i])});
 else{oldNodes.forEach(n=>{if(!used.has(n))n.remove()});list.forEach(n=>page.appendChild(n))}
 window.__ELN=new Map(list.map(n=>[String(n.dataset.uid),n]));
 page.querySelectorAll('.grp').forEach(n=>n.remove());
 if(sel.length>1&&!preview&&!RT.tedit){const g=document.createElement('div');g.className='grp';HS.forEach(([x,y,sx,sy])=>{const h=document.createElement('div');h.className='h gh';h.style.cssText=`left:${x}%;top:${y}%;cursor:${sx&&sy?(sx*sy>0?'nwse':'nesw'):sx?'ew':'ns'}-resize;pointer-events:auto;z-index:6`;h.dataset.gh=sx+','+sy;g.appendChild(h)});
  [['0,-1','left:0;top:-4px;width:100%;height:8px;cursor:ns-resize'],['0,1','left:0;top:100%;margin-top:-4px;width:100%;height:8px;cursor:ns-resize'],['-1,0','left:-4px;top:0;width:8px;height:100%;cursor:ew-resize'],['1,0','left:100%;margin-left:-4px;top:0;width:8px;height:100%;cursor:ew-resize']].forEach(([h,css])=>{const z=document.createElement('div');z.className='he gh';z.style.cssText='position:absolute;z-index:5;pointer-events:auto;'+css;z.dataset.gh=h;g.insertBefore(z,g.firstChild)});
  page.appendChild(g);grpPaint()}
 $('#zl')&&($('#zl').textContent=Math.round(S.zoom*100)+'%');paintSel()}
/* ---- group resize: bounding box of the multi-selection, handles scale every selected cell ---- */
function grpEls(){return sel.map(byUid).filter(e=>e&&!e.locked)}
function grpBounds(){const L=grpEls();if(L.length<2)return null;const x0=Math.min(...L.map(e=>e.x)),y0=Math.min(...L.map(e=>e.y)),x1=Math.max(...L.map(e=>e.x+e.w)),y1=Math.max(...L.map(e=>e.y+e.h));return{x:x0,y:y0,w:x1-x0,h:y1-y0}}
function grpPaint(){const g=page.querySelector('.grp'),b=grpBounds();if(!g)return;if(!b){g.style.display='none';return}g.style.cssText+=`;display:block;position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;border:1px dashed var(--acc);pointer-events:none;z-index:5`}
function paintSelFast(){const S2=new Set(sel.map(String));if(window.__ELN)window.__ELN.forEach((n,u)=>{const on=S2.has(u);if(n.classList.contains('sel')!==on){n.classList.toggle('sel',on);n._sig=null}})}
function refresh(){renderCanvas();renderPane();renderRibbon();status()}
function liveUpdate(e){const fm=/^(.*_r\d+c\d+)_rect$/.exec(e.p.id||'');if(fm){syncFillers();S.els.forEach(f=>{if(String(f.p.id||'').startsWith(fm[1]+'_bx'))liveUpdate(f)})}const n=(window.__ELN&&window.__ELN.get(String(e.uid)))||page.querySelector(`.el[data-uid="${e.uid}"]`);if(!n||!n.isConnected)return renderCanvas();n._sig=null;n.style.left=e.x+'px';n.style.top=e.y+'px';n.style.width=e.w+'px';n.style.height=e.h+'px';n.style.transform=`rotate(${e.rot}deg)`;const i=n.querySelector('.in');if(i)i.innerHTML=safeInner(e)}
const TBLM=/_r\d+c\d+_(?:rect|lbl|b(?:f?[ltrb]|fa|x\d+))$/;
function cellsLabel(){const n=S.els.length;let m=0;for(const e of S.els)if(TBLM.test((e.p&&e.p.id)||''))m++;const t=n-m;return m?(t?`${t} ${t==1?'cell':'cells'} (+${m} table ${m==1?'cell':'cells'})`:`${m} table ${m==1?'cell':'cells'}`):`${n} ${n==1?'cell':'cells'}`}
function status(){const s=selEls();$('#s1').textContent=`${cellsLabel()} · ${sel.length} selected`+(s.length==1?` · ${NAMES[s[0].type]||s[0].type} "${s[0].p.id}" (${Math.round(s[0].x)}, ${Math.round(s[0].y)}) ${Math.round(s[0].w)}×${Math.round(s[0].h)}`:'')+(preview?' · PREVIEW — click shapes/buttons to change state':'')+(RT.tedit?' · EDITING TABLE CELLS (Esc to finish)':'');$('#s2').textContent=fileName}
// ----- table selection painting -----
const tr=()=>{const s=RT.tsel;return s?{r1:Math.min(s.ar,s.fr),r2:Math.max(s.ar,s.fr),c1:Math.min(s.ac,s.fc),c2:Math.max(s.ac,s.fc)}:null};
function paintSel(){if(!RT.tedit)return;const e=byUid(RT.tedit);if(!e)return;const n=page.querySelector(`.el[data-uid="${e.uid}"]`),R=tr();if(!n||!R)return;
 n.querySelectorAll('td').forEach(td=>{const r=+td.dataset.r,c=+td.dataset.c,cell=e.p.tcells[r][c],rs=cell.rs||1,cs=cell.cs||1;
  const hit=r<=R.r2&&r+rs-1>=R.r1&&c<=R.c2&&c+cs-1>=R.c1;td.classList.toggle('tsel',hit&&(R.r1!=R.r2||R.c1!=R.c2));td.classList.toggle('tact',r==RT.tsel.ar&&c==RT.tsel.ac)})}
function anchorAt(e,r,c){const T=e.p.tcells;for(let i=r;i>=0;i--)for(let j=c;j>=0;j--){const x=T[i][j];if(!x.hid&&(x.rs||1)+i>r&&(x.cs||1)+j>c)return[i,j]}return[r,c]}
function enterTable(e){RT.tedit=e.uid;RT.tsel={ar:0,ac:0,fr:0,fc:0};rtab='table';refresh()}
function exitTable(){if(!RT.tedit)return;RT.tedit=null;RT.tsel=null;if(rtab=='table'&&!tableSelected())rtab='home';refresh()}
const tableSelected=()=>{const s=selEls();return s.length==1&&s[0].type=='table'};
function startEdit(r,c,init){const e=byUid(RT.tedit);if(!e)return;const td=page.querySelector(`.el[data-uid="${e.uid}"] td[data-r="${r}"][data-c="${c}"]`);if(!td)return;const cell=e.p.tcells[r][c];
 const inp=document.createElement('input');inp.className='ce';inp.value=init!=null?init:(cell.v??'');td.textContent='';td.appendChild(inp);inp.focus();if(init==null)inp.select();let done=false;
 const fin=(dr,dc,save)=>{if(done)return;done=true;if(save&&inp.value!==(cell.v??'')){cell.v=inp.value;commit()}renderCanvas();if(!RT.tsel||RT.tedit!=e.uid)return;RT.tsel.ar=RT.tsel.fr=clamp(r+dr,0,e.p.tcells.length-1);RT.tsel.ac=RT.tsel.fc=clamp(c+dc,0,e.p.tcells[0].length-1);paintSel();renderPane()};
 inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key=='Enter'){ev.preventDefault();fin(ev.shiftKey?-1:1,0,true)}else if(ev.key=='Tab'){ev.preventDefault();fin(0,ev.shiftKey?-1:1,true)}else if(ev.key=='Escape'){fin(0,0,false)}});
 inp.addEventListener('blur',()=>fin(0,0,true))}
function tableKey(ev){const e=byUid(RT.tedit);if(!e){RT.tedit=null;return false}const s=RT.tsel,T=e.p.tcells,k=ev.key,c=ev.ctrlKey||ev.metaKey,R=T.length-1,C=T[0].length-1;
 const mv=(dr,dc)=>{if(ev.shiftKey){s.fr=clamp(s.fr+dr,0,R);s.fc=clamp(s.fc+dc,0,C)}else{const cu=(T[s.ar]&&T[s.ar][s.ac])||{};if(dr>0)dr=Math.max(dr,cu.rs||1);if(dc>0)dc=Math.max(dc,cu.cs||1);const[na,nb]=anchorAt(e,clamp(s.ar+dr,0,R),clamp(s.ac+dc,0,C));s.ar=s.fr=na;s.ac=s.fc=nb}paintSel();renderPane()};
 if(k=='Escape'){exitTable();return true}
 if(k=='ArrowUp')mv(-1,0);else if(k=='ArrowDown')mv(1,0);else if(k=='ArrowLeft')mv(0,-1);else if(k=='ArrowRight')mv(0,1);else if(k=='Tab')mv(0,ev.shiftKey?-1:1);
 else if(k=='Enter'||k=='F2')startEdit(s.ar,s.ac);
 else if(k=='Delete'||k=='Backspace')tops.clear();
 else if(c&&k.toLowerCase()=='c')tops.copy();else if(c&&k.toLowerCase()=='x'){tops.copy();tops.clear()}else if(c&&k.toLowerCase()=='v')tops.paste();
 else if(c&&k.toLowerCase()=='b')tops.fmt('b');else if(c&&k.toLowerCase()=='i')tops.fmt('i');else if(c&&k.toLowerCase()=='u')tops.fmt('u');
 else if(c&&k.toLowerCase()=='z'){return false}else if(c&&k.toLowerCase()=='y'){return false}else if(c&&k.toLowerCase()=='a'){s.ar=s.ac=0;s.fr=R;s.fc=C;paintSel()}
 else if(k.length==1&&!c&&!ev.altKey)startEdit(s.ar,s.ac,k);else return false;return true}
// ----- table operations -----
const tcur=()=>{const e=RT.tedit?byUid(RT.tedit):(tableSelected()?selEls()[0]:null);return e&&e.type=='table'?e:null};
function eachSel(e,fn){const R=tr()||{r1:0,r2:0,c1:0,c2:0};for(let r=R.r1;r<=R.r2;r++)for(let c=R.c1;c<=R.c2;c++){const x=e.p.tcells[r][c];if(!x.hid)fn(x,r,c)}}
function unmergeAt(T,r,c){const x=T[r][c];if(!(x.rs>1||x.cs>1))return;for(let i=r;i<r+(x.rs||1);i++)for(let j=c;j<c+(x.cs||1);j++)if(T[i][j]){delete T[i][j].hid}delete x.rs;delete x.cs}
function unmergeCross(T,fn){T.forEach((row,r)=>row.forEach((x,c)=>{if((x.rs>1||x.cs>1)&&fn(r,c,x.rs||1,x.cs||1))unmergeAt(T,r,c)}))}
const tops={
 fmt(k,v){const e=tcur();if(!e)return;let on;eachSel(e,x=>{if(on===undefined)on=!x[k]});eachSel(e,x=>{if(v!==undefined)x[k]=v;else x[k]=on});commit();renderCanvas();renderPane()},
 copy(){const e=tcur(),R=tr();if(!e||!R)return;tclip=e.p.tcells.slice(R.r1,R.r2+1).map(row=>row.slice(R.c1,R.c2+1).map(x=>JSON.parse(JSON.stringify(x))));toast('Copied '+tclip.length+'×'+tclip[0].length+' cells')},
 paste(){const e=tcur(),R=tr();if(!e||!tclip)return;const T=e.p.tcells,h=tclip.length,w=tclip[0].length;unmergeCross(T,(r,c,rs,cs)=>r<=R.r1+h-1&&r+rs-1>=R.r1&&c<=R.c1+w-1&&c+cs-1>=R.c1);tclip.forEach((row,i)=>row.forEach((x,j)=>{const t=T[R.r1+i]&&T[R.r1+i][R.c1+j];if(t){const o=JSON.parse(JSON.stringify(x));delete o.hid;delete o.rs;delete o.cs;T[R.r1+i][R.c1+j]=o}}));commit();renderCanvas();renderPane()},
 ins(kind,after){const e=tcur(),R=tr();if(!e||!R)return;const p=e.p,T=p.tcells;
  if(kind=='r'){const at=after?R.r2+1:R.r1;unmergeCross(T,(r,c,rs)=>r<at&&r+rs>at);T.splice(at,0,Array.from({length:T[0].length},()=>({v:''})));p.trows.splice(at,0,p.trows[Math.min(at,p.trows.length-1)]||28);RT.tsel.ar=RT.tsel.fr=at}
  else{const at=after?R.c2+1:R.c1;unmergeCross(T,(r,c,rs,cs)=>c<at&&c+cs>at);T.forEach(row=>row.splice(at,0,{v:''}));p.tcols.splice(at,0,p.tcols[Math.min(at,p.tcols.length-1)]||90);RT.tsel.ac=RT.tsel.fc=at}
  fitTable(e);commit();refresh()},
 del(kind){const e=tcur(),R=tr();if(!e||!R)return;const p=e.p,T=p.tcells;
  if(kind=='r'){if(T.length<=R.r2-R.r1+1)return toast('A table needs at least one row');unmergeCross(T,(r,c,rs)=>r<=R.r2&&r+rs-1>=R.r1);T.splice(R.r1,R.r2-R.r1+1);p.trows.splice(R.r1,R.r2-R.r1+1);RT.tsel.ar=RT.tsel.fr=Math.min(R.r1,T.length-1)}
  else{if(T[0].length<=R.c2-R.c1+1)return toast('A table needs at least one column');unmergeCross(T,(r,c,rs,cs)=>c<=R.c2&&c+cs-1>=R.c1);T.forEach(row=>row.splice(R.c1,R.c2-R.c1+1));p.tcols.splice(R.c1,R.c2-R.c1+1);RT.tsel.ac=RT.tsel.fc=Math.min(R.c1,T[0].length-1)}
  fitTable(e);commit();refresh()},
 merge(){const e=tcur(),R=tr();if(!e||!R||(R.r1==R.r2&&R.c1==R.c2))return;const T=e.p.tcells;unmergeCross(T,(r,c,rs,cs)=>r<=R.r2&&r+rs-1>=R.r1&&c<=R.c2&&c+cs-1>=R.c1);
  for(let r=R.r1;r<=R.r2;r++)for(let c=R.c1;c<=R.c2;c++)if(r||c)if(r!=R.r1||c!=R.c1){T[r][c].hid=true;T[r][c].v=''}T[R.r1][R.c1].rs=R.r2-R.r1+1;T[R.r1][R.c1].cs=R.c2-R.c1+1;RT.tsel={ar:R.r1,ac:R.c1,fr:R.r1,fc:R.c1};commit();refresh()},
 unmerge(){const e=tcur(),R=tr();if(!e||!R)return;for(let r=R.r1;r<=R.r2;r++)for(let c=R.c1;c<=R.c2;c++)unmergeAt(e.p.tcells,r,c);commit();refresh()},
 clear(){const e=tcur();if(!e)return;eachSel(e,x=>{x.v=''});commit();renderCanvas();renderPane()},
 clearFmt(){const e=tcur();if(!e)return;eachSel(e,x=>{['b','i','u','al','c','bg','fs'].forEach(k=>delete x[k])});commit();renderCanvas()},
 sort(desc){const e=tcur(),R=tr();if(!e||!R)return;const T=e.p.tcells,r1=(e.p.header_row&&R.r1==0)?1:R.r1;if(r1>=R.r2)return toast('Select 2+ rows to sort');
  if(T.some(row=>row.some(x=>x.hid)))return toast('Unmerge cells before sorting');const key=r=>{const v=evalCell(e,r,R.c1),n=parseFloat(v);return isNaN(n)?String(v).toLowerCase():n};
  const rows=[];for(let r=r1;r<=R.r2;r++)rows.push({k:key(r),row:T[r].slice(R.c1,R.c2+1)});rows.sort((a,b)=>(typeof a.k==typeof b.k?(a.k<b.k?-1:a.k>b.k?1:0):(typeof a.k=='number'?-1:1))*(desc?-1:1));
  rows.forEach((o,i)=>o.row.forEach((x,j)=>T[r1+i][R.c1+j]=x));commit();renderCanvas();renderPane()},
 setSize(rows,cols){const e=tcur();if(!e)return;const p=e.p,T=p.tcells;rows=clamp(+rows||1,1,200);cols=clamp(+cols||1,1,50);
  while(T.length>rows){unmergeCross(T,(r,c,rs)=>r+rs>rows);T.pop();p.trows.pop()}while(T.length<rows){T.push(Array.from({length:T[0].length},()=>({v:''})));p.trows.push(p.trows[p.trows.length-1]||28)}
  while(T[0].length>cols){unmergeCross(T,(r,c,rs,cs)=>c+cs>cols);T.forEach(r=>r.pop());p.tcols.pop()}while(T[0].length<cols){T.forEach(r=>r.push({v:''}));p.tcols.push(p.tcols[p.tcols.length-1]||90)}
  if(RT.tsel){RT.tsel.ar=RT.tsel.fr=Math.min(RT.tsel.ar,rows-1);RT.tsel.ac=RT.tsel.fc=Math.min(RT.tsel.ac,cols-1)}fitTable(e);commit();refresh()},
 equal(){const e=tcur();if(!e)return;const p=e.p;p.tcols=p.tcols.map(()=>Math.round(e.w/p.tcols.length));p.trows=p.trows.map(()=>Math.round(e.h/p.trows.length));fitTable(e);commit();refresh()}
};


/* ---- next script block ---- */
;

// ================= interaction =================

/* Preview: write the button's value to its bound point (Preview Console) */
function btnPreviewAction(e,on){const p=e.p,pt=ptParse(p.property)[0];if(!pt||!window.pvPush)return;let v;
 if(e.type=='incrementcommandbutton'){const live=window.pvLive?window.pvLive(pt):undefined,cur=Number.isFinite(+live)?+live:(Number.isFinite(+simValue(pt))?+simValue(pt):0),st=Number.isFinite(+p.value)&&String(p.value).trim()!==''?+p.value:1;v=cur+st;
  const mx=String(p.max_limit??'').trim(),mn=String(p.min_limit??'').trim();if(mx!==''&&Number.isFinite(+mx))v=Math.min(v,+mx);if(mn!==''&&Number.isFinite(+mn))v=Math.max(v,+mn);v=Math.round(v*1e6)/1e6}
 else if(e.type=='togglebutton'){v=on?p.pressed_value:p.normal_value;if(v==null||String(v).trim()==='')v=on?'1':'0'}
 else{v=p.value;if(v==null||String(v).trim()==='')return}
 window.pvPush(pt,v)}
const pt=ev=>{const r=page.getBoundingClientRect();return{x:(ev.clientX-r.left)/S.zoom,y:(ev.clientY-r.top)/S.zoom}};
const rotv=(x,y,a)=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return[x*c-y*s,x*s+y*c]};
/* ---- Smart guides: snap to edges / centres of other cells and the page, equal-spacing markers, distance labels, resize guides (hold Alt to ignore) ---- */
const SG={on:(()=>{try{return localStorage.getItem('syn_sg')!=='0'}catch(_e){return true}})(),el:null};
function sgClear(){if(SG.el)SG.el.innerHTML=''}
const sgX=q=>[q.x,q.x+q.w/2,q.x+q.w],sgY=q=>[q.y,q.y+q.h/2,q.y+q.h],sgPage=()=>({x:0,y:0,w:S.page.w,h:S.page.h,uid:'_pg'});
const sgBest=(mine,theirs,th)=>{let d=null;mine.forEach(a=>theirs.forEach(t=>{const v=t-a;if(Math.abs(v)<=th&&(d===null||Math.abs(v)<Math.abs(d)))d=v}));return d};
function sgLayer(){if(!SG.el||!SG.el.isConnected){SG.el=document.createElement('div');SG.el.id='sg';page.appendChild(SG.el)}SG.el.innerHTML='';SG.el.style.setProperty('--iz',1/(S.zoom||1));return SG.el}
function sgLine(L,x,y,w,h,k){const i=document.createElement('i'),t=(k||1)/(S.zoom||1);i.style.cssText=`left:${x}px;top:${y}px;width:${Math.max(w,t)}px;height:${Math.max(h,t)}px`;L.appendChild(i)}
function sgLabel(L,x,y,txt){const b=document.createElement('b');b.textContent=txt;b.style.cssText=`left:${x}px;top:${y}px`;L.appendChild(b)}
function sgEdges(L,B,tg){const seen=new Set(),Bx=[B.x,B.cx,B.r],By=[B.y,B.cy,B.b];
 tg.forEach(q=>{sgX(q).forEach(qx=>{if(Bx.some(m=>Math.abs(qx-m)<=1)){const k='v'+Math.round(qx)+q.uid;if(seen.has(k))return;seen.add(k);const y1=Math.min(B.y,q.y),y2=Math.max(B.b,q.y+q.h);sgLine(L,qx,y1,0,y2-y1)}});
  sgY(q).forEach(qy=>{if(By.some(m=>Math.abs(qy-m)<=1)){const k='h'+Math.round(qy)+q.uid;if(seen.has(k))return;seen.add(k);const x1=Math.min(B.x,q.x),x2=Math.max(B.r,q.x+q.w);sgLine(L,x1,qy,x2-x1,0)}})})}
/* equal spacing: a position along one axis that gives the moving block the same gap as an existing pair of cells */
function sgEq(ax,B,others,th){const v=ax=='x',lo=v?'x':'y',sz=v?'w':'h',cl=v?'y':'x',csz=v?'h':'w',bl=v?B.x:B.y,bs=v?B.r-B.x:B.b-B.y,c0=v?B.y:B.x,c1=v?B.b:B.r;
 const L=others.filter(q=>Math.min(c1,q[cl]+q[csz])-Math.max(c0,q[cl])>0).sort((a,b)=>a[lo]-b[lo]);let best=null;
 const T=t=>{const d=t-bl;if(Math.abs(d)<=th&&(best===null||Math.abs(d)<Math.abs(best)))best=d};
 for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],g=b[lo]-(a[lo]+a[sz]);if(g<1)continue;T(b[lo]+b[sz]+g);T(a[lo]-g-bs);if(g>=bs)T((a[lo]+a[sz]+b[lo]-bs)/2)}
 return best}
/* gap markers: pink bars with px labels for equal gaps and for the nearest neighbour on each side */
function sgGaps(L,B,others){const z=S.zoom||1,gaps=new Map();
 const add=(ax,a,b,cr,strong)=>{if(b-a<1)return;const k=ax+Math.round(a)+'_'+Math.round(b),g=gaps.get(k);if(g)g.s=g.s||strong;else gaps.set(k,{ax,a,b,cr,s:strong})};
 ['x','y'].forEach(ax=>{const v=ax=='x',lo=v?'x':'y',sz=v?'w':'h',cl=v?'y':'x',csz=v?'h':'w',bl=v?B.x:B.y,be=v?B.r:B.b,c0=v?B.y:B.x,c1=v?B.b:B.r,cr=v?B.cy:B.cx;
  const ov=others.filter(q=>Math.min(c1,q[cl]+q[csz])-Math.max(c0,q[cl])>0).sort((a,b)=>a[lo]-b[lo]);
  const bef=ov.filter(q=>q[lo]+q[sz]<=bl+.5),aft=ov.filter(q=>q[lo]>=be-.5);
  if(bef.length){const q=bef.reduce((m,x)=>x[lo]+x[sz]>m[lo]+m[sz]?x:m);add(ax,q[lo]+q[sz],bl,cr,false)}
  if(aft.length){const q=aft.reduce((m,x)=>x[lo]<m[lo]?x:m);add(ax,be,q[lo],cr,false)}
  const Bp={[lo]:bl,[sz]:be-bl,[cl]:c0,[csz]:c1-c0},R=[...ov,Bp].sort((a,b)=>a[lo]-b[lo]);
  for(let i=0;i+2<R.length;i++){const a=R[i],b=R[i+1],c=R[i+2];if(a!==Bp&&b!==Bp&&c!==Bp)continue;
   const g1=b[lo]-(a[lo]+a[sz]),g2=c[lo]-(b[lo]+b[sz]);if(g1>=1&&g2>=1&&Math.abs(g1-g2)<=1){add(ax,a[lo]+a[sz],b[lo],cr,true);add(ax,b[lo]+b[sz],c[lo],cr,true)}}});
 gaps.forEach(g=>{const v=g.ax=='x',tk=8/z,k=g.s?2:1;
  if(v){sgLine(L,g.a,g.cr,g.b-g.a,0,k);sgLine(L,g.a,g.cr-tk/2,0,tk);sgLine(L,g.b,g.cr-tk/2,0,tk);sgLabel(L,(g.a+g.b)/2,g.cr,Math.round(g.b-g.a))}
  else{sgLine(L,g.cr,g.a,0,g.b-g.a,k);sgLine(L,g.cr-tk/2,g.a,tk,0);sgLine(L,g.cr-tk/2,g.b,tk,0);sgLabel(L,g.cr,(g.a+g.b)/2,Math.round(g.b-g.a))}})}
function sgApply(mv,alt,show){sgClear();if(!SG.on||alt||!mv.length)return;
 const set=new Set(mv.map(o=>o.x)),others=S.els.filter(q=>!set.has(q)&&q.p['editor.visible']!==false),tg=[...others,sgPage(),...(window.guideCells?window.guideCells():[])],th=6/(S.zoom||1);
 const box=()=>{const x=Math.min(...mv.map(o=>o.x.x)),y=Math.min(...mv.map(o=>o.x.y)),r=Math.max(...mv.map(o=>o.x.x+o.x.w)),b=Math.max(...mv.map(o=>o.x.y+o.x.h));return{x,y,r,b,cx:(x+r)/2,cy:(y+b)/2}};
 let B=box();
 if(!show){const dx=sgBest([B.x,B.cx,B.r],tg.flatMap(sgX),th),dy=sgBest([B.y,B.cy,B.b],tg.flatMap(sgY),th),ax=dx!==null&&B.x+dx>=0,ay=dy!==null&&B.y+dy>=0;
  if(ax)mv.forEach(o=>{o.x.x=Math.round(o.x.x+dx)});if(ay)mv.forEach(o=>{o.x.y=Math.round(o.x.y+dy)});B=box();
  if(!ax){const d=sgEq('x',B,others,th);if(d!==null&&B.x+d>=0){mv.forEach(o=>{o.x.x=Math.round(o.x.x+d)});B=box()}}
  if(!ay){const d=sgEq('y',B,others,th);if(d!==null&&B.y+d>=0){mv.forEach(o=>{o.x.y=Math.round(o.x.y+d)});B=box()}}}
 const L=sgLayer();sgEdges(L,B,tg);sgGaps(L,B,others)}
/* resize: moving edge snaps to other edges / centres / page, or the width / height snaps to match another cell */
function sgResize(e,o,sx,sy,m){sgClear();if(!SG.on||m.altKey||o.rot||m.shiftKey)return;
 const others=S.els.filter(q=>q!==e&&q.p['editor.visible']!==false),tg=[...others,sgPage(),...(window.guideCells?window.guideCells():[])],z=S.zoom||1,th=6/z,mn=minSz(e),hits=[];
 const fix=ax=>{const v=ax=='x',lo=v?'x':'y',sz=v?'w':'h',s=v?sx:sy;if(!s)return;const edge=s>0?e[lo]+e[sz]:e[lo];let nsz=null;
  const d=sgBest([edge],tg.flatMap(v?sgX:sgY),th);
  if(d!==null)nsz=e[sz]+(s>0?d:-d);
  else{let bd=null;others.forEach(q=>{const dd=q[sz]-e[sz];if(Math.abs(dd)<=th&&(bd===null||Math.abs(dd)<Math.abs(bd)))bd=dd});if(bd!==null){nsz=e[sz]+bd;hits.push([ax,nsz])}}
  if(nsz===null||nsz<mn)return;const nl=s>0?e[lo]:e[lo]+e[sz]-nsz;if(nl<0)return;e[lo]=Math.round(nl);e[sz]=Math.round(nsz)};
 fix('x');fix('y');
 const L=sgLayer(),B={x:e.x,y:e.y,r:e.x+e.w,b:e.y+e.h,cx:e.x+e.w/2,cy:e.y+e.h/2};sgEdges(L,B,tg);sgGaps(L,B,others);
 hits.forEach(([ax,n])=>{const v=ax=='x',tk=8/z,off=6/z,mt=others.filter(q=>Math.abs(q[v?'w':'h']-n)<.5).slice(0,4);
  [e,...mt].forEach((r,i)=>{if(v){const y=r.y+r.h+off;sgLine(L,r.x,y,r.w,0,2);sgLine(L,r.x,y-tk/2,0,tk);sgLine(L,r.x+r.w,y-tk/2,0,tk);if(!i)sgLabel(L,r.x+r.w/2,y+10/z,'W '+Math.round(r.w))}
   else{const x=r.x+r.w+off;sgLine(L,x,r.y,0,r.h,2);sgLine(L,x-tk/2,r.y,tk,0);sgLine(L,x-tk/2,r.y+r.h,tk,0);if(!i)sgLabel(L,x+14/z,r.y+r.h/2,'H '+Math.round(r.h))}})})}
/* ---- Select same type / Zoom to selection ---- */
function selSameType(){const ts=new Set(selEls().map(e=>e.type));if(!ts.size){toast('Select a cell first');return}
 const rest=S.els.filter(e=>ts.has(e.type)&&!sel.includes(e.uid)).map(e=>e.uid);sel=[...sel,...rest];refresh();toast(sel.length+' selected: '+[...ts].map(t=>NAMES[t]||t).join(', '))}
function zoomSel(){const f=selEls();if(!f.length){toast('Select a cell first');return}
 const x1=Math.min(...f.map(e=>e.x)),y1=Math.min(...f.map(e=>e.y)),x2=Math.max(...f.map(e=>e.x+e.w)),y2=Math.max(...f.map(e=>e.y+e.h)),w=Math.max(20,x2-x1),h=Math.max(20,y2-y1);
 setZoom(Math.min((scroll.clientWidth-80)/w,(scroll.clientHeight-80)/h,2));
 const pr=page.getBoundingClientRect(),sr=scroll.getBoundingClientRect(),z=S.zoom;
 scroll.scrollLeft+=pr.left+(x1+x2)/2*z-(sr.left+scroll.clientWidth/2);scroll.scrollTop+=pr.top+(y1+y2)/2*z-(sr.top+scroll.clientHeight/2);mmReq()}
/* ---- Minimap ---- */
const MM={on:(()=>{try{return localStorage.getItem('syn_mm')==='1'}catch(_e){return true}})(),el:null,cv:null,k:1,raf:0,down:false};
function mmReq(){if(MM.raf)return;MM.raf=requestAnimationFrame(()=>{MM.raf=0;try{mmDraw()}catch(_e){__dbg(_e)}})}
function mmGo(ev){const r=MM.cv.getBoundingClientRect(),px=(ev.clientX-r.left)/MM.k,py=(ev.clientY-r.top)/MM.k,z=S.zoom,pr=page.getBoundingClientRect(),sr=scroll.getBoundingClientRect();
 scroll.scrollLeft+=pr.left+px*z-(sr.left+scroll.clientWidth/2);scroll.scrollTop+=pr.top+py*z-(sr.top+scroll.clientHeight/2)}
function mmDraw(){if(!MM.on||preview){if(MM.el)MM.el.style.display='none';return}
 if(!MM.el||!MM.el.isConnected){const d=document.createElement('div');d.id='minimap';d.title='Minimap: click or drag to move around';d.innerHTML='<canvas></canvas>';document.body.appendChild(d);MM.el=d;MM.cv=d.firstChild;
  MM.cv.addEventListener('pointerdown',ev=>{MM.down=true;MM.cv.setPointerCapture(ev.pointerId);mmGo(ev);ev.preventDefault()});MM.cv.addEventListener('pointermove',ev=>{if(MM.down)mmGo(ev)});
  const up=()=>{MM.down=false};MM.cv.addEventListener('pointerup',up);MM.cv.addEventListener('pointercancel',up)}
 const W=Math.max(S.page.w,...S.els.map(e=>e.x+e.w),1),H=Math.max(S.page.h,...S.els.map(e=>e.y+e.h),1),cw=190,ch=Math.round(Math.min(150,Math.max(50,cw*H/W))),k=Math.min(cw/W,ch/H);
 MM.k=k;const cv=MM.cv;if(cv.width!=cw)cv.width=cw;if(cv.height!=ch)cv.height=ch;cv.style.width=cw+'px';cv.style.height=ch+'px';
 const g=cv.getContext('2d');g.clearRect(0,0,cw,ch);g.fillStyle='#f1f5f9';g.fillRect(0,0,W*k,H*k);g.fillStyle='#ffffff';g.fillRect(0,0,S.page.w*k,S.page.h*k);g.strokeStyle='#94a3b8';g.lineWidth=1;g.strokeRect(.5,.5,S.page.w*k-1,S.page.h*k-1);
 S.els.forEach(e=>{g.fillStyle=sel.includes(e.uid)?'#2563eb':e.locked?'#fdba74':'#93c5fd';g.fillRect(e.x*k,e.y*k,Math.max(1.5,e.w*k),Math.max(1.5,e.h*k))});
 const pr=page.getBoundingClientRect(),sr=scroll.getBoundingClientRect(),z=S.zoom||1,vx=(sr.left-pr.left)/z,vy=(sr.top-pr.top)/z,vw=scroll.clientWidth/z,vh=scroll.clientHeight/z;
 g.fillStyle='#ec489922';g.fillRect(vx*k,vy*k,vw*k,vh*k);g.strokeStyle='#ec4899';g.lineWidth=1.5;g.strokeRect(vx*k,vy*k,vw*k,vh*k);
 MM.el.style.display='block';MM.el.style.left=Math.max(0,sr.right-cw-30)+'px';MM.el.style.top=Math.max(0,sr.bottom-ch-30)+'px'}
{const _rc=renderCanvas;renderCanvas=function(){const r=_rc.apply(this,arguments);mmReq();return r}}
scroll.addEventListener('scroll',mmReq,{passive:true});addEventListener('resize',mmReq);setTimeout(mmReq,0);
function drag(move,up){document.body.classList.add('canvas-pointer-drag');const m=e=>move(e),u=e=>{removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);document.body.classList.remove('canvas-pointer-drag');up&&up(e)};addEventListener('pointermove',m);addEventListener('pointerup',u);addEventListener('pointercancel',u)}
page.addEventListener('pointermove',ev=>{const p=pt(ev);$('#s2').textContent=`x ${Math.round(p.x)}, y ${Math.round(p.y)} · ${fileName}`});
// Locked cells are click-through: a click picks the top-most UNLOCKED cell under the pointer (Alt+click still selects the locked cell itself).
function pickUnlocked(ev,t){const n=t.closest('.el');if(!n||preview||RT.tedit||ev.altKey)return n;const e=byUid(n.dataset.uid);if(!e||!e.locked)return n;
 for(const x of document.elementsFromPoint(ev.clientX,ev.clientY)){const q=x.closest&&x.closest('.el');if(q&&q!==n){const f=byUid(q.dataset.uid);if(f&&!f.locked)return q}}
 return null}
/* marquee keeps the order cells were first caught by the rectangle, so the first-caught cell is the Align anchor */
function mqOrder(seen,hit,start){const ids=new Set(hit.map(q=>q.uid));seen=seen.filter(u=>ids.has(u));const cx=q=>Math.hypot(q.x+q.w/2-start.x,q.y+q.h/2-start.y);hit.filter(q=>!seen.includes(q.uid)).sort((a,b)=>cx(a)-cx(b)).forEach(q=>seen.push(q.uid));return seen}
/* Commit a half-edited property field BEFORE a click elsewhere (canvas, toolbar...) re-renders the panel and throws the edit away. */
(function(){const edt=n=>n&&n.matches&&n.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]):not([type=range]),textarea');
 document.addEventListener('focusin',ev=>{if(edt(ev.target))ev.target._v0=ev.target.value},true);
 document.addEventListener('change',ev=>{if(edt(ev.target))ev.target._v0=ev.target.value},true);
 document.addEventListener('pointerdown',ev=>{const a=document.activeElement;if(!edt(a)||!a.closest('#pane,#rib'))return;if(ev.target.closest&&ev.target.closest('#pane,#rib'))return;
  if(a.value!==a._v0){a._v0=a.value;a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}))}},true)})();
/* The selected cell's resize/rotate handles stay usable even when another cell overlaps them (hit-test through whatever is on top). */
function hiddenHandle(x,y){if(preview||RT.tedit)return null;const hs=document.elementsFromPoint(x,y).find(n=>n.dataset&&(n.dataset.h||n.dataset.rot)&&n.closest&&n.closest('.el.sel'));return hs||null}
(function(){const st=document.createElement('style');st.textContent='body.hh-on #page,body.hh-on #page *{cursor:var(--hhc)!important}body.canvas-pointer-drag #page,body.canvas-pointer-drag #page *{cursor:default!important}';document.head.appendChild(st);
 const off=()=>{document.body.classList.remove('hh-on')};
 page.addEventListener('pointermove',ev=>{if(ev.buttons||document.body.classList.contains('canvas-pointer-drag'))return off();const h=hiddenHandle(ev.clientX,ev.clientY);if(!h||h===ev.target)return off();document.body.style.setProperty('--hhc',h.dataset.rot?'grab':(h.style.cursor||getComputedStyle(h).cursor));document.body.classList.add('hh-on')});
 page.addEventListener('pointerleave',off);page.addEventListener('pointerdown',off,true)})();
page.addEventListener('pointerdown',ev=>{
 if(ev.button)return;hideCm();const multi=ev.ctrlKey||ev.shiftKey||ev.metaKey,t=hiddenHandle(ev.clientX,ev.clientY)||ev.target,elNode=pickUnlocked(ev,t);
 if(RT.tedit){const td=t.closest('td'),on=td&&elNode&&elNode.dataset.uid==RT.tedit;
  if(t.classList.contains('ce'))return;
  if(on){const e=byUid(RT.tedit),r=+td.dataset.r,c=+td.dataset.c;if(document.activeElement&&document.activeElement.classList.contains('ce'))document.activeElement.blur();
   if(ev.shiftKey){RT.tsel.fr=r;RT.tsel.fc=c}else RT.tsel={ar:r,ac:c,fr:r,fc:c};paintSel();renderPane();
   drag(m=>{const x=document.elementFromPoint(m.clientX,m.clientY),d=x&&x.closest&&x.closest('td');if(d&&elNode.contains(d)){RT.tsel.fr=+d.dataset.r;RT.tsel.fc=+d.dataset.c;paintSel()}},()=>renderPane());return}
  if(!(elNode&&elNode.dataset.uid==RT.tedit&&(t.dataset.h||t.dataset.rot)))exitTable()}
 if(preview){if(elNode){const e=byUid(elNode.dataset.uid),R=rtOf(e);if(e.type=='selectioncommand'){{const sb=elNode.querySelector('.selset'),sr=sb&&sb.getBoundingClientRect();if(sr&&ev.clientX>=sr.left&&ev.clientX<=sr.right&&ev.clientY>=sr.top&&ev.clientY<=sr.bottom){closeSelMenu();selApply(e);return}}if(document.getElementById('selmenu')){closeSelMenu();return}openSelMenu(e,elNode);return}
   if(/^(commandbutton|circularcommandbutton|incrementcommandbutton)$/.test(e.type)){R.down=true;renderCanvas();
    const up=ue=>{removeEventListener('pointerup',up);removeEventListener('pointercancel',up);R.down=false;
     if(ue.type=='pointerup'){try{btnPreviewAction(e)}catch(x){try{__dbg(x)}catch(_){__dbg(_)}}}renderCanvas()};
    addEventListener('pointerup',up);addEventListener('pointercancel',up);return}
   if(e.type=='togglebutton'){R.on=!R.on;try{btnPreviewAction(e,R.on)}catch(x){try{__dbg(x)}catch(_){__dbg(_)}}}
   else if((/^multistate|^rotor|^digital|^polygon$|frame$/.test(e.type))&&(e.type==='digitalimage'||ptParse(e.p.property).length)){const set=e.type==='digitalimage'?dtStates(e.p.digitaltransform):[],st=(set.length?set:['0','1',...dtStates(e.p.digitaltransform)]).filter((v,i,a)=>a.indexOf(v)==i),i=st.indexOf(R.state);R.state=st[(i+1)%st.length]}renderCanvas()}return}
 const start=pt(ev);
if(t.dataset.gh){const[sx,sy]=t.dataset.gh.split(',').map(Number),B=grpBounds();if(!B)return;ev.preventDefault();ev.stopPropagation();
  const O=grpEls().map(e=>({e,x:e.x,y:e.y,w:e.w,h:e.h,tc:e.p.tcols&&JSON.parse(JSON.stringify(e.p.tcols)),tr:e.p.trows&&JSON.parse(JSON.stringify(e.p.trows))}));
  drag(m=>{const p=pt(m);let nw=B.w+sx*(p.x-start.x),nh=B.h+sy*(p.y-start.y);
   const gm=O.every(o=>o.e.type==='rectangleframe')?1:20;nw=Math.max(gm,nw);nh=Math.max(gm,nh);if(window.sgGrpSnap&&!m.shiftKey&&!m.altKey){const _r=window.sgGrpSnap(B,sx,sy,nw,nh,gm);nw=_r[0];nh=_r[1]}else sgClear();let fx=sx?nw/B.w:1,fy=sy?nh/B.h:1;
   if(m.shiftKey){if(sx&&sy){const k=Math.max(fx,fy);fx=fy=k}else if(sx)fy=fx;else fx=fy}
   const R=B.x+B.w,Bt=B.y+B.h;
   O.forEach(o=>{const e=o.e;
    e.w=Math.max(minSz(e),Math.round(o.w*fx));e.h=Math.max(minSz(e),Math.round(o.h*fy));
    e.x=Math.round(sx>0?B.x+(o.x-B.x)*fx:sx<0?R-(R-o.x)*fx:o.x);
    e.y=Math.round(sy>0?B.y+(o.y-B.y)*fy:sy<0?Bt-(Bt-o.y)*fy:o.y);
    if(e.type=='table'&&o.tc){e.p.tcols=JSON.parse(JSON.stringify(o.tc));e.p.trows=JSON.parse(JSON.stringify(o.tr));scaleTable(e)}
    liveUpdate(e)});
   grpPaint();status()},()=>{sgClear();commit();refresh()});return}
 if(t.dataset.rot){const e=byUid(sel[0]),cx=e.x+e.w/2,cy=e.y+e.h/2;drag(m=>{const p=pt(m);let a=Math.atan2(p.y-cy,p.x-cx)*180/Math.PI+90;if(m.shiftKey)a=Math.round(a/15)*15;e.rot=Math.round(((a%360)+360)%360);liveUpdate(e);status()},()=>{commit();renderPane()});return}
 if(t.dataset.h){const e=byUid(sel[0]),[sx,sy]=t.dataset.h.split(',').map(Number),o={...e},ar=o.w/o.h;
  drag(m=>{const p=pt(m);let[dx,dy]=rotv(p.x-start.x,p.y-start.y,-o.rot);let w=o.w+sx*dx,h=o.h+sy*dy;
   if(m.shiftKey){if(sx&&sy){const k=Math.max(w/o.w,h/o.h);w=o.w*k;h=o.h*k}else if(sx)h=w/ar;else w=h*ar}
   w=Math.max(minSz(o),gs(w));h=Math.max(minSz(o),gs(h));if(!sx&&!(m.shiftKey&&sy))w=o.w;if(!sy&&!(m.shiftKey&&sx))h=o.h;
   const[cx,cy]=rotv(sx*(w-o.w)/2,sy*(h-o.h)/2,o.rot);e.w=w;e.h=h;e.x=Math.round(o.x+o.w/2+cx-w/2);e.y=Math.round(o.y+o.h/2+cy-h/2);if(!o.rot){if(e.x<0){e.w+=e.x;e.x=0}if(e.y<0){e.h+=e.y;e.y=0}if(e.w<minSz(e))e.w=minSz(e);if(e.h<minSz(e))e.h=minSz(e)}
   sgResize(e,o,sx,sy,m);
   if(e.type=='table'){e.p.tcols=JSON.parse(JSON.stringify(o.p.tcols));e.p.trows=JSON.parse(JSON.stringify(o.p.trows));const ow=o.w,oh=o.h;o.w=sum(e.p.tcols);o.h=sum(e.p.trows);scaleTable(e);o.w=ow;o.h=oh}
   liveUpdate(e);status()},()=>{sgClear();commit();renderPane()});return}
 if(elNode){const id=elNode.dataset.uid,e=byUid(id);
  if(multi){sel=sel.includes(id)?sel.filter(x=>x!=id):[...sel,id]}else if(!sel.includes(id))sel=[id];
  refresh();
  // A drag that starts on a locked cell becomes a marquee selection, not a move.
  // This lets the user grab/select locked cells and other cells underneath the drag area.
  if(e.locked){const base=multi?[...sel]:[id];let marquee=false,seen=[];
   drag(m=>{const p=pt(m),dx=p.x-start.x,dy=p.y-start.y;if(!marquee&&Math.hypot(dx,dy)<3)return;marquee=true;const x=Math.min(start.x,p.x),y=Math.min(start.y,p.y),w=Math.abs(dx),h=Math.abs(dy);Object.assign(mq.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    seen=mqOrder(seen,S.els.filter(q=>q.x>=x&&q.y>=y&&q.x+q.w<=x+w&&q.y+q.h<=y+h),start);sel=[...new Set([...base,...seen])];paintSelFast();mq.style.display='block';status()},()=>{mq.style.display='none';renderCanvas();renderPane();renderRibbon()});return}
  const mv=free().map(x=>({x,ox:x.x,oy:x.y}));if(!mv.length||!sel.includes(id))return;let moved=false;
  drag(m=>{const p=pt(m),dx=p.x-start.x,dy=p.y-start.y;if(!moved&&Math.hypot(dx,dy)<3)return;moved=true;const mnx=Math.min(...mv.map(o=>o.ox)),mny=Math.min(...mv.map(o=>o.oy)),cdx=Math.max(dx,-Math.max(0,mnx)),cdy=Math.max(dy,-Math.max(0,mny));{const bx=Math.min(...mv.map(o=>o.ox)),by=Math.min(...mv.map(o=>o.oy)),sx=mv.length>1?gs(bx+cdx)-bx:null,sy=mv.length>1?gs(by+cdy)-by:null;mv.forEach(o=>{o.x.x=Math.max(0,sx===null?gs(o.ox+cdx):o.ox+sx);o.x.y=Math.max(0,sy===null?gs(o.oy+cdy):o.oy+sy)})}sgApply(mv,m.altKey);moveNodes(mv);grpPaint();status()},()=>{sgClear();if(moved){commit();renderPane()}});return}
 const base=multi?[...sel]:[];if(!multi)sel=[];refresh();let marquee=false,seen=[];
 drag(m=>{const p=pt(m),dx=p.x-start.x,dy=p.y-start.y;if(!marquee&&Math.hypot(dx,dy)<3)return;marquee=true;const x=Math.min(start.x,p.x),y=Math.min(start.y,p.y),w=Math.abs(dx),h=Math.abs(dy);Object.assign(mq.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  seen=mqOrder(seen,S.els.filter(e=>e.x>=x&&e.y>=y&&e.x+e.w<=x+w&&e.y+e.h<=y+h),start);sel=[...new Set([...base,...seen])];paintSelFast();mq.style.display='block';status()},()=>{mq.style.display='none';renderCanvas();renderPane();renderRibbon()})});
page.addEventListener('dblclick',ev=>{if(preview)return;const n=ev.target.closest('.el');if(!n)return;const e=byUid(n.dataset.uid);if(e&&e.type=='table'&&!e.locked&&RT.tedit!=e.uid){sel=[e.uid];enterTable(e)}
 else if(RT.tedit&&ev.target.closest('td')){const td=ev.target.closest('td');startEdit(+td.dataset.r,+td.dataset.c)}});
page.addEventListener('contextmenu',ev=>{ev.preventDefault();if(preview)return;const n=ev.target.closest('.el');if(n&&!preview){const id=n.dataset.uid;if(!sel.includes(id)){sel=[id];refresh()}}
 const e=selEls()[0],items=n?[['Cut','cut'],['Copy','copy'],['Duplicate','dup'],['Delete','del'],'-',['Bring to front','front'],['Send to back','back'],[e&&e.locked?'Unlock':'Lock',e&&e.locked?'ul':'lk'],...(e&&e.type=='table'?['-',['Edit table cells','tedit']]:[])]:[['Paste','paste'],['Select all','all']];
 const cm=$('#cm');cm.innerHTML=items.map(i=>i=='-'?'<hr>':`<div data-c="${i[1]}">${i[0]}</div>`).join('');cm.style.display='block';cm._ax=ev.clientX;cm._ay=ev.clientY;placeCm(cm)});
function placeCm(cm){const m=8,vw=innerWidth,vh=innerHeight;cm.style.maxHeight=(vh-2*m)+'px';cm.style.overflowY='auto';const w=cm.offsetWidth,h=cm.offsetHeight;let x=cm._ax,y=cm._ay;if(x+w>vw-m)x=Math.max(m,x-w<m?vw-w-m:x-w);if(y+h>vh-m)y=Math.max(m,vh-h-m);cm.style.left=x+'px';cm.style.top=y+'px'}
const hideCm=()=>$('#cm').style.display='none';
$('#cm').addEventListener('click',ev=>{const c=ev.target.dataset.c;hideCm();if(c&&CMD[c])CMD[c]()});addEventListener('pointerdown',ev=>{if(!ev.target.closest('#cm'))hideCm()});
scroll.addEventListener('wheel',ev=>{if(!ev.ctrlKey)return;ev.preventDefault();setZoom(S.zoom*(ev.deltaY<0?1.1:1/1.1))},{passive:false});
const setZoom=z=>{S.zoom=clamp(Math.round(z*100)/100,.05,3);renderCanvas();renderRibbon()};
scroll.addEventListener('dragover',e=>{e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy'});
scroll.addEventListener('drop',ev=>{ev.preventDefault();const t=ev.dataTransfer.getData('text/plain');if(SZ[t]){const p=pt(ev);addEl(t,p.x,p.y)}});
const act={
 del(){const f=free();if(!f.length)return;S.els=S.els.filter(e=>!f.includes(e));sel=sel.filter(u=>byUid(u));commit();refresh()},
 copy(){clip=free().map(e=>JSON.parse(JSON.stringify(e)));pasteN=0;renderRibbon()},
 cut(){act.copy();act.del()},
 paste(){if(!clip.length)return;pasteN++;sel=[];clip.forEach(c=>{const e=JSON.parse(JSON.stringify(c));e.uid='u'+uidn++;e.p.id=newId(e.type);e.locked=false;/* paste / duplicate: copy lands exactly on the original position (no offset) */S.els.push(e);sel.push(e.uid)});commit();refresh();/* highlight the new copy(ies) so they can be spotted at once, even when sitting exactly on the original */const _nu=[...sel];_nu.forEach(u=>{const n=(window.__ELN&&window.__ELN.get(String(u)))||page.querySelector('.el[data-uid="'+u+'"]');if(n){n.classList.remove('pflash');void n.offsetWidth;n.classList.add('pflash');setTimeout(()=>n.classList&&n.classList.remove('pflash'),2000)}});const _ids=_nu.map(u=>{const x=byUid(u);return x&&x.p&&x.p.id}).filter(Boolean);toast('Copy created: '+(_ids.length>2?_ids.length+' cells':_ids.join(', '))+' (selected, on top)')},
 dup(){act.copy();pasteN=0;act.paste()},
 all(){sel=S.els.map(e=>e.uid);refresh()},none(){sel=[];refresh()},
 align(k){const f=free(),A=byUid(sel[0])||f[0];if(!A||sel.length<2)return;const L=A.x,R=A.x+A.w,T=A.y,B=A.y+A.h;/* anchor = first selected cell: it stays put, the others line up to it */
  f.forEach(e=>{if(e===A)return;if(k=='l')e.x=L;if(k=='r')e.x=R-e.w;if(k=='c')e.x=Math.round((L+R)/2-e.w/2);if(k=='t')e.y=T;if(k=='b')e.y=B-e.h;if(k=='m')e.y=Math.round((T+B)/2-e.h/2)});commit();refresh()},
 dist(ax){const f=free();if(f.length<3)return;const x=ax=='h',P=x?'x':'y',D=x?'w':'h';f.sort((a,b)=>a[P]-b[P]);const first=f[0],last=f[f.length-1];
  const gap=(last[P]+last[D]-first[P]-sum(f.map(e=>e[D])))/(f.length-1);let pos=first[P];f.forEach(e=>{e[P]=Math.round(pos);pos+=e[D]+gap});commit();refresh()},
 match(k){const f=free();if(f.length<2)return;const pr=byUid(sel[0])&&!byUid(sel[0]).locked?byUid(sel[0]):f[0];f.forEach(e=>{if(k!='h')e.w=pr.w;if(k!='w')e.h=pr.h;if(e.type=='table')scaleTable(e)});commit();refresh()},
 front(){const f=free();S.els=[...S.els.filter(e=>!f.includes(e)),...S.els.filter(e=>f.includes(e))];commit();refresh()},
 back(){const f=free();S.els=[...S.els.filter(e=>f.includes(e)),...S.els.filter(e=>!f.includes(e))];commit();refresh()},
 lock(v){selEls().forEach(e=>e.locked=v);commit();refresh()},
 fit(){if(S.page.fillarea!==false){let mx=0,my=0;S.els.forEach(e=>{mx=Math.max(mx,(+e.x||0)+(+e.w||0));my=Math.max(my,(+e.y||0)+(+e.h||0))});if(!mx||!my){setZoom(1);return}const k=Math.floor(Math.min((scroll.clientWidth-4)/(mx+100),(scroll.clientHeight-4)/(my+100),2)*100)/100;setZoom(Math.max(k,.05));scroll.scrollLeft=0;scroll.scrollTop=0;return}const k=Math.min((scroll.clientWidth-40)/S.page.w,(scroll.clientHeight-40)/S.page.h);setZoom(k)},
 prev(){closeSelMenu();preview=!preview;if(preview){sel=[];exitTable()}refresh()},
 nudge(dx,dy){const f=free();if(!f.length)return;dx=Math.max(dx,-Math.max(0,Math.min(...f.map(e=>e.x))));dy=Math.max(dy,-Math.max(0,Math.min(...f.map(e=>e.y))));if(!dx&&!dy)return;f.forEach(e=>{e.x+=dx;e.y+=dy});refresh();/* arrow keys: show smart guides (no snapping, so 1px steps still work) */sgApply(f.map(x=>({x})),false,true);clearTimeout(act._sg);act._sg=setTimeout(sgClear,1200);clearTimeout(act._nt);act._nt=setTimeout(()=>{act._nt=0;commit()},500)}};


/* ---- next script block ---- */
;

// ================= ribbon & toolbox =================
const RIB={
 home:[['File',[['New','newc','Clear workspace (Ctrl+E)'],['Open','open','Open .rtpage / .json (Ctrl+O)'],['Save','save','Save design (Ctrl+S)'],['Export JSON','exp','Export with metadata']]],
  ['Clipboard',[['Cut','cut'],['Copy','copy','Ctrl+C'],['Paste','paste','Ctrl+V'],['Duplicate','dup','Ctrl+D'],['Delete','del','Delete']]],['History',[['↶ Undo','undo','Ctrl+Z'],['↷ Redo','redo','Ctrl+Y']]],['Select',[['Select all','all','Ctrl+A'],['Same type','sty','Select all cells of the same type (Alt+T)'],['Deselect','none','Esc']]]],
 arrange:[['Align',[['⇤ Left','al'],['↔ Center','ac'],['⇥ Right','ar'],['⤒ Top','at'],['↕ Middle','am'],['⤓ Bottom','ab']]],['Distribute',[]],['Repeat',[['⇕ Vertical','rv','Repeat selection vertically (Alt+V)'],['⇔ Horizontal','rh','Repeat selection horizontally (Alt+H)']]],['Size',[['Match W','mw'],['Match H','mh'],['Match Size','ms']]],['Order',[['To Front','front'],['To Back','back']]],['Lock',[['🔒 Lock','lk'],['🔓 Unlock','ul']]]],
 view:[['Zoom',[['−','zout','Zoom out (Ctrl+−)'],['%','zl'],['+','zin','Zoom in (Ctrl++)'],['100%','z100','Actual size (Ctrl+0)'],['Fit page','fit','Fit whole page (Ctrl+Shift+F)'],['Selection','zsel','Zoom to selection (Ctrl+Shift+E)']]],['Canvas',[['Grid','grid','Show / hide grid (Ctrl+\')'],['Snap','snap','Snap to grid (Ctrl+Shift+\')'],['🔒 Locked','hll','Highlight locked cells (Ctrl+L)'],['🗺 Map','mm','Minimap on / off (Alt+M)'],['📐 Guides','sg','Smart guides on / off (Alt+G). Hold Alt while dragging to ignore'],['▶ Preview','prev','Preview on / off (Ctrl+Enter, Esc to exit)']]],['Help',[['Shortcuts','keys','Keyboard shortcuts'],['Version','ver','Version information and latest updates']]]],
 table:[['Font',[['B','tb','Bold'],['I','ti','Italic'],['U','tu','Underline'],['@color:tc:A','tc','Text color'],['@color:tbg:Fill','tbg','Cell fill'],['@size','tfs']]],['Align',[['⇤','tal','Left'],['↔','tac','Center'],['⇥','tar','Right']]],
  ['Rows',[['+ Above','tra'],['+ Below','trb'],['− Delete','trd']]],['Columns',[['+ Left','tcl'],['+ Right','tcr'],['− Delete','tcd']]],['Cells',[['Merge','tmg'],['Unmerge','tum'],['Clear','tcx'],['Clear fmt','tcf']]],['Data',[['Sort A→Z','tsa'],['Sort Z→A','tsz'],['Equal sizes','teq']]],['',[['✓ Done','tdone']]]]};
const CMD={newc:()=>dlgNew(),open:()=>dlgOpen(),save:()=>dlgSave(false),exp:()=>dlgSave(true),copy:act.copy,cut:act.cut,paste:act.paste,dup:act.dup,del:act.del,undo,redo,all:act.all,none:act.none,
 al:()=>act.align('l'),ac:()=>act.align('c'),ar:()=>act.align('r'),at:()=>act.align('t'),am:()=>act.align('m'),ab:()=>act.align('b'),dh:()=>act.dist('h'),dv:()=>act.dist('v'),mw:()=>act.match('w'),mh:()=>act.match('h'),ms:()=>act.match('s'),
 front:act.front,back:act.back,hll:()=>toggleLocked(),sty:()=>selSameType(),zsel:()=>zoomSel(),mm:()=>{MM.on=!MM.on;try{localStorage.setItem('syn_mm',MM.on?'1':'0')}catch(_e){}mmDraw();renderRibbon()},sg:()=>{SG.on=!SG.on;try{localStorage.setItem('syn_sg',SG.on?'1':'0')}catch(_e){}toast('Smart guides '+(SG.on?'on':'off'));renderRibbon()},rv:()=>dlgRepeat('v'),rh:()=>dlgRepeat('h'),lk:()=>act.lock(true),ul:()=>act.lock(false),zout:()=>setZoom(S.zoom-.1),zin:()=>setZoom(S.zoom+.1),z100:()=>setZoom(1),fit:act.fit,
 grid:()=>{S.page.grid=!S.page.grid;commit();refresh()},snap:()=>{S.page.snap=!S.page.snap;commit();refresh()},prev:act.prev,keys:()=>dlgKeys(),
 tedit:()=>{const e=selEls()[0];if(e)enterTable(e)},
 tb:()=>tops.fmt('b'),ti:()=>tops.fmt('i'),tu:()=>tops.fmt('u'),tal:()=>tops.fmt('al','Left'),tac:()=>tops.fmt('al','Center'),tar:()=>tops.fmt('al','Right'),
 tra:()=>tops.ins('r',false),trb:()=>tops.ins('r',true),trd:()=>tops.del('r'),tcl:()=>tops.ins('c',false),tcr:()=>tops.ins('c',true),tcd:()=>tops.del('c'),
 tmg:tops.merge,tum:tops.unmerge,tcx:tops.clear,tcf:tops.clearFmt,tsa:()=>tops.sort(false),tsz:()=>tops.sort(true),teq:tops.equal,tdone:()=>exitTable()};
/* v1.85: ribbon colour controls (A / Fill / Border Color) - swatch shows the colour in use, a hex box next to it applies a typed code */
const RIBCOL={};
const ribColVal=(key,def)=>{let v=null;try{v=window.ribColorOf&&window.ribColorOf(key)}catch(e){}return /^#[0-9a-f]{6}$/i.test(v||'')?v.toLowerCase():(RIBCOL[key]||def)};
(function(){const R=document.getElementById('rib');if(!R)return;
 const norm=v=>{v=String(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=v.replace(/./g,'$&$&');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toLowerCase():null};
 const isHex=t=>t&&t.classList&&t.classList.contains('clhex');
 const apply=(t,h)=>{const sw=t.parentElement&&t.parentElement.querySelector('input[type=color]');if(!sw)return;t.classList.remove('bad');t.value=h;if(sw.value.toLowerCase()===h&&RIBCOL[t.dataset.hexfor]===h)return;sw.value=h;RIBCOL[t.dataset.hexfor]=h;sw.dispatchEvent(new Event('change',{bubbles:true}))};
 R.addEventListener('change',ev=>{const t=ev.target;if(t.matches&&t.matches('input[type=color][data-c]')){RIBCOL[t.dataset.c]=t.value.toLowerCase();const hx=t.parentElement.querySelector('.clhex');if(hx){hx.value=t.value.toLowerCase();hx.classList.remove('bad')}}},true);
 R.addEventListener('input',ev=>{const t=ev.target;if(!isHex(t))return;const raw=t.value.trim(),h=/^#?[0-9a-f]{6}$/i.test(raw)?norm(raw):null;if(h)apply(t,h);else t.classList.toggle('bad',raw.replace('#','').length>=6)});
 R.addEventListener('keydown',ev=>{const t=ev.target;if(!isHex(t))return;
  if(ev.key==='Enter'){ev.preventDefault();const h=norm(t.value);if(h)apply(t,h);else{t.classList.add('bad');toast('Enter a hex colour such as #1e40af')}}
  else if(ev.key==='Escape'){t.value=t.parentElement.querySelector('input[type=color]').value;t.classList.remove('bad');t.blur()}},true);
 R.addEventListener('focusout',ev=>{const t=ev.target;if(!isHex(t)||!t.parentElement)return;const h=norm(t.value);if(h)apply(t,h);else{t.value=t.parentElement.querySelector('input[type=color]').value;t.classList.remove('bad')}})})();
function renderRibbon(){const showT=tableSelected()||RT.tedit;if(rtab=='table'&&!showT)rtab='home';if(rtab=='gtable'&&!(window.gtOn&&window.gtOn()))rtab='home';
 $('#tabs').innerHTML=[['home','Home'],['arrange','Arrange'],['view','View'],...(showT?[['table','Table']]:[]),...(window.gtOn&&window.gtOn()?[['gtable','Table cells']]:[])].map(([k,l])=>`<button class="rt${k==rtab?' on':''}${k=='table'?' tbl':''}" data-rt="${k}">${l}</button>`).join('')+`<span class="brand">Theme</span>`;
 const n=free().length,q=k=>$(`#rib [data-c="${k}"]`);
 $('#rib').innerHTML=RIB[rtab].map(([lab,its])=>`<div class="rg"><div class="ri">${its.map(([l,k,tip])=>{
  if(k=='zl')return`<span id="zl">${Math.round(S.zoom*100)}%</span>`;
  if(l.startsWith('@color')){const ck=l.split(':')[1],cv=ribColVal(ck,k=='tc'?'#111111':'#ffff99');return`<label class="cl" title="${tip||''}"><b>${l.split(':')[2]}</b><input type="color" data-c="${ck}" value="${cv}"><input type="text" class="clhex" data-hexfor="${ck}" value="${cv}" maxlength="7" spellcheck="false" autocomplete="off" placeholder="#RRGGBB" aria-label="${esc((tip||l.split(':')[2])+' hex code')}"></label>`}
  if(l=='@size')return`<select id="ribsel" data-c="tfs" title="Font size"><option value="">Size</option>${[10,11,12,13,14,16,18,20,24,28,32].map(s=>`<option>${s}</option>`).join('')}</select>`;
  return`<button class="b" data-c="${k}" title="${esc(tip||l)}" aria-label="${esc(tip||l)}">${esc(l)}</button>`}).join('')}</div><div class="rl">${lab}</div></div>`).join('');
 const dis=(ks,v)=>ks.forEach(k=>{const b=q(k);if(b)b.disabled=v});
 dis(['undo'],hi<=0);dis(['redo'],hi>=hist.length-1);dis(['copy','cut','del','dup'],!n);dis(['paste'],!clip.length);dis(['al','ac','ar','at','am','ab','mw','mh','ms'],n<2);dis(['dh','dv'],n<3);dis(['rv','rh'],!n);dis(['sty','zsel'],!sel.length);dis(['front','back'],!n);dis(['lk','ul'],!sel.length);
 const on=(k,v)=>{const b=q(k);if(b)b.classList.toggle('on',!!v)};on('prev',preview);on('hll',document.body.classList.contains('hl-locked'));on('sg',SG.on);on('mm',MM.on);on('grid',S.page.grid);on('snap',S.page.snap);
 if(rtab=='table'){const e=tcur(),inT=!!RT.tedit;['tb','ti','tu','tal','tac','tar','tra','trb','trd','tcl','tcr','tcd','tmg','tum','tcx','tcf','tsa','tsz','teq','tpt','tunb','tc','tbg','tfs'].forEach(k=>{const b=q(k);if(b)b.disabled=!inT&&!['teq'].includes(k)})}}
$('#tabs').addEventListener('click',ev=>{const k=ev.target.dataset.rt;if(k){rtab=k;renderRibbon()}});
$('#rib').addEventListener('click',ev=>{const b=ev.target.closest('button[data-c]');if(b&&CMD[b.dataset.c])CMD[b.dataset.c]()});
$('#rib').addEventListener('change',ev=>{const t=ev.target,c=t.dataset.c;if(c=='tc')tops.fmt('c',t.value);else if(c=='tbg')tops.fmt('bg',t.value);else if(c=='tfs'&&t.value)tops.fmt('fs',+t.value)});
$('#tb').innerHTML=`<input id="tbs" type="search" placeholder="Search cells…">`+CATS.map(([c,ts])=>`<details open data-cat><summary>${c}</summary>${ts.filter(t=>SZ[t]).map(t=>`<div class="tool" tabindex="0" role="button" draggable="true" data-t="${t}" title="Drag onto the canvas, or double-click to add"><i>${ICON[t]||'▫'}</i><span>${esc(NAMES[t]||t)}</span></div>`).join('')}</details>`).join('');
$('#tb').addEventListener('dragstart',e=>{const t=e.target.closest('.tool');if(t){document.body.classList.add('toolbox-dragging');e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('text/plain',t.dataset.t)}});
$('#tb').addEventListener('dragend',()=>document.body.classList.remove('toolbox-dragging'));
$('#tb').addEventListener('dblclick',e=>{const t=e.target.closest('.tool');if(t){const o=S.els.length%8*20;addEl(t.dataset.t,160+o,120+o)}});
const tbFilter=()=>{const q=($('#tbs').value||'').toLowerCase().trim(),tk=q.split(/\s+/).filter(Boolean);let any=false;
 document.querySelectorAll('#tb details').forEach(d=>{const cat=(d.querySelector('summary').textContent||'').toLowerCase();let n=0;
  d.querySelectorAll('.tool').forEach(t=>{const hay=((t.querySelector('span')?t.querySelector('span').textContent:'')+' '+t.dataset.t+' '+cat).toLowerCase(),ok=tk.every(w=>hay.includes(w));t.style.display=ok?'':'none';if(ok)n++});
  d.style.display=n?'':'none';if(n){any=true;if(tk.length)d.open=true}});
 let m=document.getElementById('tbnone');if(!m){m=document.createElement('div');m.id='tbnone';m.style.cssText='padding:10px 12px;color:var(--mute);font-size:12px;display:none';m.textContent='No matching cells.';$('#tb').appendChild(m)}
 m.style.display=any?'none':'block'};
$('#tbs').addEventListener('input',tbFilter);$('#tbs').addEventListener('search',tbFilter);
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x==b));renderPane()});


/* ---- next script block ---- */
;

// ================= properties panel (XML driven) =================
function pInput(e,pr,val,attrs,dis){const n=pr.name,v=val,t=pr.type,a=`${attrs}`;
 switch(t){
 case'int':case'double':case'animation_frame':return`<input type="number" step="${t=='double'?'any':1}" ${a} value="${esc(v??'')}"${dis}>`;
 case'boolean':return`<input type="checkbox" ${a} ${v?'checked':''}${dis}>`;
 case'color':{const au=isAutoInk(e,n,v),c=au?(backInk(e)||cellInk()):/^#[0-9a-f]{6}$/i.test(v||'')?v:'#000000',bgProp=(/back_color|background_color|plate_color/i.test(n)||/background/i.test(pr.label||''))&&!/text/i.test(e.type);return`<span class="cw"><input type="color" ${a} value="${c}"${dis}><input type="text" class="hex" ${a} value="${esc(au?c:(v??''))}" placeholder="#RRGGBB"${au?' title="Auto: follows the theme / page background until you pick a colour"':''}${dis}>${bgProp?`<select data-color-mode="${esc(n)}" title="Cell background mode" style="max-width:112px"${dis}><option value="color"${v==='transparent'?'':' selected'}>Color</option><option value="transparent"${v==='transparent'?' selected':''}>Transparent</option></select>`:''}</span>`}
 case'percentage':{const pv=(v===''||v==null||!Number.isFinite(+v))?100:v;return`<span class="cw"><input type="range" min="0" max="100" ${a} value="${pv}"${dis}><output style="min-width:26px">${pv}</output></span>`}
 case'textchoice':return`<select ${a}${dis}><option value="">(default)</option>${pr.choices.map(c=>`<option${String(v)==c?' selected':''}>${esc(c)}</option>`).join('')}</select>`;
 case'fontname':return`<select ${a}${dis}><option value="">(default)</option>${FONTS.map(c=>`<option${v==c?' selected':''}>${c}</option>`).join('')}</select>`;
 case'fontstyle':return`<div class="fsrow">${['B','I','U'].map(s=>`<label class="fsopt" title="${{B:'Bold',I:'Italic',U:'Underline'}[s]}"><input type="checkbox" ${a} data-fs="${s}" ${(v||'').includes(s)?'checked':''}${dis}><span style="${{B:'font-weight:700',I:'font-style:italic',U:'text-decoration:underline'}[s]}">${s}</span></label>`).join('')}</div>`;
 case'resource/image':case'resource/animation':{const emb=typeof v=='string'&&v.startsWith('data:');return`<div>${v?`<img class="thumb" src="${esc(v)}"> `:''}<input type="text" ${a} value="${emb?'(embedded file)':esc(v??'')}" ${emb?'readonly':''} placeholder="URL or Browse…" style="width:100%;margin:3px 0"${dis}><label class="b mini">Browse<input type="file" hidden accept="image/*" data-file="${esc(n)}"${dis}></label> <button class="b mini" data-act="clrfile" data-n="${esc(n)}"${dis}>Clear</button></div>`}
 case'label_value_list':{const L=itemsOf(v);return`<div>${L.map((it,i)=>{const[lk,vk]=itemKeys(it);return`<div class="cw" style="margin:2px 0"><input type="text" data-li="${i}" data-lk="${esc(lk)}" data-n="${esc(n)}" value="${esc(it[lk]??'')}" placeholder="${esc(lk=='label'?'Label':lk)}"${dis}><input type="text" data-li="${i}" data-lk="${esc(vk)}" data-n="${esc(n)}" value="${esc(it[vk]??'')}" placeholder="${esc(vk=='value'?'Value':vk)}"${dis}><button class="b mini" title="Move up" data-act="lvup" data-n="${esc(n)}" data-i="${i}"${dis}>▲</button><button class="b mini" title="Move down" data-act="lvdn" data-n="${esc(n)}" data-i="${i}"${dis}>▼</button><button class="b mini" title="Delete" data-act="lvdel" data-n="${esc(n)}" data-i="${i}"${dis}>×</button></div>`}).join('')}<button class="b mini" data-act="lvadd" data-n="${esc(n)}"${dis}>+ Add item</button></div>`}
 case'digitaltransform':if(v&&!Array.isArray(v)){const u=ndtUI(e,pr,n,dis,v);return u||`<div style="color:var(--mute);font-size:12px">Could not parse this state table. It is preserved unchanged on export. Raw value (read-only):</div><textarea readonly rows="6" style="width:100%;font:11px ui-monospace,monospace">${esc(typeof v==='string'?v.slice(0,4000):JSON.stringify(v,null,1).slice(0,4000))}</textarea>`}return`<div>${(Array.isArray(v)?v:[]).map((s,i)=>s&&s._nodata?'':`<div class="sub"><div class="f"><label>State value</label><span class="cw"><input type="text" data-ds="${i}" data-dn="state" data-n="${esc(n)}" value="${esc(s.state)}"${dis}><button class="b mini" data-act="stdel" data-n="${esc(n)}" data-i="${i}"${dis}>×</button></span></div>${(pr.sub||[]).filter(x=>x.kind=='prop').map(sp=>`<div class="f"><label>${esc(sp.label)}</label>${pInput(e,sp,s[sp.name],`data-ds="${i}" data-dn="${esc(sp.name)}" data-n="${esc(n)}"`,dis)}</div>`).join('')}</div>`).join('')}<button class="b mini" data-act="stadd" data-n="${esc(n)}"${dis}>+ Add state</button>${(()=>{const L=Array.isArray(v)?v:[],ni=L.findIndex(x=>x&&x._nodata),nx=ni>=0?L[ni]:{},di=ni>=0?String(ni):'nd';return`<div class="sub" data-ndblock="1" data-n="${esc(n)}" style="margin-top:8px"><div class="sec" style="margin:0 0 4px">No Data State</div>${(pr.sub||[]).filter(x=>x.kind=='prop').map(sp=>`<div class="f"><label>${esc(sp.label)}</label>${pInput(e,sp,nx[sp.name],`data-ds="${di}" data-dn="${esc(sp.name)}" data-n="${esc(n)}"`,dis)}</div>`).join('')}</div>`})()}</div>`;
 case'tablestructure':return tableUI(e);
 default:return`<input type="text" ${a} value="${esc(v??'')}"${t=='property'?' list="pts" placeholder="Point name"':''}${dis}>`}}
function tableUI(e){const p=e.p,s=RT.tsel&&RT.tedit==e.uid?tr():null,cell=s?p.tcells[RT.tsel.ar][RT.tsel.ac]:null;
 return`<div><div class="cw"><label>Rows <input type="number" min="1" max="200" id="trows" value="${p.tcells.length}" style="width:54px"></label><label>Cols <input type="number" min="1" max="50" id="tcols" value="${p.tcells[0].length}" style="width:54px"></label></div>
 <button class="b" data-act="tedit" style="margin:5px 0;width:100%">${RT.tedit==e.uid?'Editing… (Esc to finish)':'✎ Edit cells (or double-click table)'}</button>
 ${cell?`<div class="f"><label>${colName(RT.tsel.ac)}${RT.tsel.ar+1}</label><input type="text" id="fbar" value="${esc(cell.v??'')}" placeholder="Value or =SUM(A1:A3)"></div>`:'<div style="color:var(--mute);font-size:12px">Tip: type =SUM(A2:A5), =AVERAGE(), =B2*C2 … in any cell.</div>'}
 <div class="f"><label>Column widths</label><input type="text" id="cw" value="${p.tcols.join(', ')}"></div><div class="f"><label>Row heights</label><input type="text" id="rh" value="${p.trows.join(', ')}"></div></div>`}
function renderPane(){const pane=$('#pane'),st=pane.scrollTop;
 if(tab=='p'){const s=selEls();if(!s.length){pane.innerHTML='<p style="color:var(--mute)">Select a cell to edit its properties.<br><br>Drag cells from the toolbox, or double-click a toolbox item to add it.</p>';return}
  const e=byUidMain(s),dis=e.locked?' disabled':'',list=propsOf(e.type),groups=[];
  list.forEach(pr=>{if(pr.kind=='prop'&&['width','height','top','left','rotation'].includes(pr.name))return;if(pr.kind=='prop'&&pfilter&&!((pr.label||'')+' '+(pr.name||'')+' '+(pr.group||'')).toLowerCase().includes(pfilter.trim()))return;let g=groups.find(x=>x.n==(pr.group||'Properties'));if(!g)groups.push(g={n:pr.group||'Properties',items:[]});g.items.push(pr)});
  const geoFields=[['left','X position',e.x],['top','Y position',e.y],['width','Width',e.w],['height','Height',e.h],['rotation','Rotation °',e.rot||0]];
  const h=`<div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(NAMES[e.type]||e.type)}</b><span style="color:var(--mute)">${e.locked?'🔒 locked':''}${s.length>1?` +${s.length-1} more`:''}</span></div>
  <div class="pro-geometry"><div class="pro-group-title">Layout & position</div><div class="pro-geo-grid">${geoFields.map(([k,label,value])=>`<label title="${label}"><span>${label}</span><input type="number" data-geo="${k}" value="${Number(value)||0}" step="${k==='rotation'?1:1}"${dis}></label>`).join('')}</div></div>
  <input id="psearch" type="search" placeholder="Search properties by name…" value="${esc(pfilter)}">`+
  groups.map(g=>`<details data-g="${esc(g.n)}"${OPEN.has(g.n)||pfilter?' open':''}><summary>${esc(g.n)}</summary><div>${g.items.map(pr=>{
   if(pr.kind=='style'){const d=styleDef(e.type,pr.type);if(!d)return'';const nz=v=>String(v==null?'':v).toLowerCase().replace(/[\s_-]+/g,''),cz=v=>{const n=nz(v);return /linear/.test(n)?'lineargradient':/radial/.test(n)?'radialgradient':(n===''||/solid/.test(n)?'solid':n)},hit=d.opts.find(o=>{const k=Object.keys(o.props);return k.length&&k.every(x=>x=='colorstyle'?cz(e.p[x])===cz(o.props[x]):nz(e.p[x])===nz(o.props[x]))}),cur=(hit&&hit.name)||e.p['__style.'+pr.type]||d.opts[0].name;return`<div class="f"><label>${esc(pr.label)}</label><select data-style="${esc(pr.type)}"${dis}>${d.opts.map(o=>`<option${o.name==cur?' selected':''}>${esc(o.name)}</option>`).join('')}</select></div>`}
   const val=getProp(e,pr.name),full=pr.type=='digitaltransform'||pr.type=='label_value_list'||pr.type=='tablestructure'||pr.type=='resource/image'||pr.type=='resource/animation';
   return full?`<div class="f" style="grid-template-columns:1fr"><label>${esc(pr.label)}</label>${pInput(e,pr,val,`data-n="${esc(pr.name)}"`,dis)}</div>`:`<div class="f"><label title="${esc(pr.name)}">${esc(pr.label)}</label>${pInput(e,pr,val,`data-n="${esc(pr.name)}"`,pr.name=='id'?'':dis)}</div>`}).join('')}</div></details>`).join('')+
  `<div class="f" style="margin-top:8px"><label>Locked</label><input type="checkbox" data-lock="1" ${e.locked?'checked':''}></div>`;
  pane.innerHTML=h;if(pfilter){const i=$('#psearch');i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
 else if(tab=='c'){pane.innerHTML=`<div class="lmstick"><div class="lmtop"><input id="flt" type="search" placeholder="Filter cells…" value="${esc(filter)}" style="flex:1;min-width:0;padding:5px 7px;border:1px solid var(--line);border-radius:5px;background:var(--bg)"><button class="lmbtn" data-lm="up" title="Move selected cell(s) up">▲</button><button class="lmbtn" data-lm="dn" title="Move selected cell(s) down">▼</button></div><div class="lmhint">Select a cell, then use ▲ ▼ — or drag a row to reorder.</div></div>`+
  [...S.els].reverse().filter(e=>{const tk=String(filter||'').toLowerCase().trim().split(/\s+/).filter(Boolean);if(!tk.length)return true;const hay=((NAMES[e.type]||'')+' '+e.type+' '+(e.p.id||'')).toLowerCase();return tk.every(w=>hay.includes(w))}).map(e=>`<div class="row ${sel.includes(e.uid)?'sel':''} ${e.locked?'locked':''}" data-id="${e.uid}" draggable="true" title="${e.locked?'Locked cell — click to select, then use Unlock':'Click to select; drag on canvas to move'}"><span class="grip" title="Drag to reorder">⠿</span><span>${ICON[e.type]||'▫'}</span><span class="n">${esc(e.p.id)} <small style="color:var(--mute)">${esc(NAMES[e.type]||e.type)}</small></span>${e.locked?'<span class="lock-tag">LOCKED</span>':''}<button class="ib" data-a="vis" title="Show/hide">${e.p['editor.visible']===false?'🚫':'👁'}</button><button class="ib" data-a="lk" title="${e.locked?'Unlock':'Lock'}">${e.locked?'🔒':'🔓'}</button><button class="ib" data-a="rm" title="Delete">🗑️</button></div>`).join('')||(S.els.length?'<p style="color:var(--mute)">No cells match the filter.</p>':'<p style="color:var(--mute)">No cells yet.</p>')}
 else{const P=S.page,pre=['1920x1080','1280x720','1024x768','800x600','1000x640'];pane.innerHTML=`<div class="f"><label>Preset</label><select data-pg="preset"><option value="">Custom</option>${pre.map(x=>`<option${x==P.w+'x'+P.h?' selected':''}>${x}</option>`).join('')}</select></div>
  <div class="f"><label>Fill whole work area</label><input type="checkbox" data-pg="fillarea" ${P.fillarea!==false?'checked':''}></div><div class="f"><label>Width</label><input type="number" data-pg="w" value="${P.w}"></div><div class="f"><label>Height</label><input type="number" data-pg="h" value="${P.h}"></div>
  <div class="f"><label>Background</label><div style="display:flex;gap:6px;align-items:center"><select data-pg="bgMode" style="flex:1"><option value="color" ${P.bg?'selected':''}>Color</option><option value="none" ${!P.bg?'selected':''}>Default (white paper)</option></select><input type="color" data-pg="bg" value="${/^#/.test(P.bg||'')?P.bg:'#ffffff'}" ${!P.bg?'disabled':''}></div></div><div class="f"><label>Show grid</label><input type="checkbox" data-pg="grid" ${P.grid?'checked':''}></div>
  <div class="f"><label>Snap to grid</label><input type="checkbox" data-pg="snap" ${P.snap?'checked':''}></div><div class="f"><label>Grid size</label><input type="number" min="2" max="100" data-pg="gs" value="${P.gs||10}"></div>
  <div class="f"><label>Point names</label><input type="text" id="ptlist" placeholder="comma separated suggestions" value="${esc((window.POINTS||[]).join(', '))}"></div>`}
 pane.scrollTop=st}
const byUidMain=s=>byUid(sel[0])||s[0];
// ----- property editing -----

/* ---- selection command dropdown (Preview mode) ---- */
function closeSelMenu(){const m=document.getElementById('selmenu');if(m)m.remove();document.removeEventListener('pointerdown',selOutside,true)}
function selOutside(ev){const m=document.getElementById('selmenu');if(m&&!m.contains(ev.target)&&!(ev.target.closest&&ev.target.closest('.selbox')))closeSelMenu()}
function openSelMenu(e,node){
 closeSelMenu();const L=itemsOf(e.p.item_list);if(!L.length){toast('No items defined');return}
 const box=node.querySelector('.selbox')||node,r=box.getBoundingClientRect(),m=document.createElement('div');m.id='selmenu';
 m.style.cssText='position:fixed;z-index:99999;left:'+r.left+'px;top:'+r.bottom+'px;min-width:'+Math.max(r.width,80)+'px;max-height:240px;overflow:auto;background:#fff;color:#111827;border:1px solid #6b7280;border-radius:4px;box-shadow:0 6px 18px #0004;font:13px system-ui,Segoe UI,sans-serif';
 const p=e.p,B=fsHas(p.fontstyle,'B','bold');if(p.fontfamily)m.style.fontFamily=p.fontfamily+',sans-serif';if(B)m.style.fontWeight='700';if(fsHas(p.fontstyle,'I','italic'))m.style.fontStyle='italic';if(fsHas(p.fontstyle,'U','underline'))m.style.textDecoration='underline';
 const cur=selShown(e,L);
 L.forEach((it,i)=>{const[lk,vk]=itemKeys(it),d=document.createElement('div');d.textContent=it[lk]??'';d.title=String(it[vk]??'');d.style.cssText='padding:5px 10px;cursor:pointer;white-space:nowrap'+(i==cur?';background:#dbeafe'+(B?'':';font-weight:600'):'');
  d.onmouseenter=()=>{if(i!=cur)d.style.background='#f3f4f6'};d.onmouseleave=()=>{d.style.background=i==cur?'#dbeafe':''};
  d.onclick=()=>{const R=rtOf(e),pt=ptParseRaw(e.p.property)[0];R.sel=i;R.pend=undefined;closeSelMenu();if(pt&&window.pvPush)window.pvPush(pt,it[vk]);else toast('Map a Point Name to the Selection cell (Properties > Point Name)');renderCanvas()};m.appendChild(d)});
 document.body.appendChild(m);const mr=m.getBoundingClientRect();if(mr.bottom>innerHeight)m.style.top=Math.max(0,r.top-mr.height)+'px';
 setTimeout(()=>document.addEventListener('pointerdown',selOutside,true),0)}
function applyAll(n,fn,pr){const e0=byUidMain(selEls());free().forEach(e=>{if(n=='id'&&e!==e0)return;if(n&&e!==e0&&!GEO.includes(n)&&n!='rotation'&&!propsOf(e.type).some(q=>q.name==n))return;fn(e)})}
function afterEdit(){renderCanvas();renderRibbon();status();$('#pane .f output')}
$('#pane').addEventListener('input',ev=>handle(ev,false));$('#pane').addEventListener('change',ev=>handle(ev,true));
function handle(ev,done){const i=ev.target,pg=i.dataset.pg;
 if(i.id=='psearch'){if(!done){pfilter=i.value.toLowerCase();renderPane()}return}
 if(i.id=='flt'){if(!done){filter=i.value;renderPane();const f=$('#flt');f.focus();f.setSelectionRange(f.value.length,f.value.length)}return}
 if(i.id=='trows'||i.id=='tcols'){if(done)tops.setSize($('#trows').value,$('#tcols').value);return}
 if(i.id=='fbar'){if(done&&RT.tsel){const e=byUid(RT.tedit);if(e){e.p.tcells[RT.tsel.ar][RT.tsel.ac].v=i.value;commit();renderCanvas()}}return}
 if(i.id=='cw'||i.id=='rh'){if(done){const e=tcur(),v=i.value.split(/[ ,;]+/).map(Number).filter(x=>x>4);const k=i.id=='cw'?'tcols':'trows';if(e&&v.length==e.p[k].length){e.p[k]=v;fitTable(e);commit();refresh()}else if(e)toast('Enter '+e.p[k].length+' numbers')}return}
 if(i.id=='ptlist'){if(done){window.POINTS=i.value.split(',').map(s=>s.trim()).filter(Boolean);$('#pts').innerHTML=POINTS.map(p=>`<option value="${esc(p)}">`).join('')}return}
 if(pg){const P=S.page;if(pg=='preset'){if(i.value){[P.w,P.h]=i.value.split('x').map(Number);P.fillarea=false}}else if((pg=='w'||pg=='h')&&done){P.fillarea=false;P[pg]=pgClamp(pg,i.value,P[pg]);renderPane()}else if(pg=='w'||pg=='h'){P[pg]=pgClamp(pg,i.value,P[pg])}else if(pg=='bgMode'){P.bg=i.value=='none'?'':'#ffffff';renderPane()}else P[pg]=i.type=='checkbox'?i.checked:i.type=='number'?pgClamp(pg,i.value,P[pg]):i.value;renderCanvas();if(done){commit();refresh()}return}
 if(i.dataset.lock){selEls().forEach(e=>e.locked=i.checked);commit();return refresh()}
 if(i.dataset.geo){const key=i.dataset.geo,value=Number(i.value);if(!Number.isFinite(value))return;free().forEach(e=>{if(key==='left')e.x=Math.min(10000,Math.max(0,Math.round(value)));else if(key==='top')e.y=Math.min(10000,Math.max(0,Math.round(value)));else if(key==='width'){e.w=Math.min(10000,Math.max(minSz(e),Math.round(value)));if(e.type==='table')scaleTable(e)}else if(key==='height'){e.h=Math.min(10000,Math.max(minSz(e),Math.round(value)));if(e.type==='table')scaleTable(e)}else if(key==='rotation')e.rot=((Math.round(value)%360)+360)%360});afterEdit();if(done){commit();refresh()}return}
 if(i.dataset.style){const sn=i.dataset.style;applyAll('',e=>{const d=styleDef(e.type,sn),o=d&&d.opts.find(x=>x.name==i.value);if(o){e.p['__style.'+sn]=i.value;Object.entries(o.props).forEach(([k,v])=>{if(v!=='')e.p[k]=/^-?\d+$/.test(v)?+v:v})}});commit();return refresh()}
 if(i.dataset.file!==undefined&&i.type=='file'){if(!done)return;const f=i.files[0];if(!f)return;if(f.size>1.5e6)toast('Large image — it will be embedded in the design file');const rd=new FileReader();rd.onload=()=>{const n=i.dataset.file;applyAll(n,e=>e.p[n]=rd.result);commit();refresh()};rd.readAsDataURL(f);return}
 const colorMode=i.dataset.colorMode;if(colorMode){applyAll(colorMode,e=>setProp(e,colorMode,i.value));commit();return refresh()}
 const n=i.dataset.n;if(!n)return;let v=i.type=='checkbox'?i.checked:i.value;
 if(i.dataset.fs){const box=i.closest('.f');v=[...box.querySelectorAll('[data-fs]')].filter(x=>x.checked).map(x=>x.dataset.fs).join('')}
 else if(i.type=='number'||i.type=='range')v=v===''?'':+v;
 if(i.type=='range'&&i.nextElementSibling)i.nextElementSibling.textContent=v;
 if(i.type=='color'){const hx=i.parentElement.querySelector('.hex');if(hx)hx.value=v}
 if(i.classList.contains('hex')&&!/^(#[0-9a-f]{3,8}|)$/i.test(v)&&!/^[a-z]+$/i.test(v))return;
 if(i.readOnly)return;
 if(i.dataset.ds!==undefined){const dn=i.dataset.dn;applyAll(n,e=>{const l=e.p[n];if(NDT.is(l)){const sp=(propsOf(e.type).find(q=>q.name==n)||{}).sub,m1=sp&&sp.find(q=>q.name==dn);NDT.setDS(e,n,i.dataset.ds,dn,typeof v==='boolean'?(v?'true':'false'):v,m1&&m1.type)}else{const di=+i.dataset.ds;if(l&&l[di])l[di][dn]=v}})}
 else if(i.dataset.li!==undefined){const li=+i.dataset.li,lk=i.dataset.lk;applyAll(n,e=>{const l=itemsOf(e.p[n]);if(l[li]){l[li][lk]=v;itemsStore(e,n,l)}})}
 else applyAll(n,e=>setProp(e,n,v));
 if(n=='id'&&done)renderPane();afterEdit();if(done)commit()}
$('#pane').addEventListener('toggle',ev=>{const d=ev.target;if(d.dataset&&d.dataset.g){d.open?OPEN.add(d.dataset.g):OPEN.delete(d.dataset.g)}},true);
$('#pane').addEventListener('click',ev=>{const b=ev.target.closest('[data-act],[data-a]');const row=ev.target.closest('.row');
 if(b&&b.dataset.act){const a=b.dataset.act,n=b.dataset.n,i=+b.dataset.i,e=byUidMain(selEls());
  const skipSet=new Set();
  if(a=='stadd'){const sE=selEls(),bad=sE.filter(x=>!ptParse(x.p.property).length);if(bad.length&&bad.length===sE.length){toast('Map a point to '+(sE.length>1?'the selected cells':'this cell')+' first (Property field) - states can only be added to a cell that has a point');return}if(bad.length){bad.forEach(x=>skipSet.add(x.uid));toast('Skipped '+bad.length+' cell'+(bad.length>1?'s':'')+' without a mapped point')}}
  if(a=='tedit'){if(e)enterTable(e);return}
  /* Multi-select: State add/delete goes to EVERY selected cell (imported XML states and editor-made states alike), not just the first one. */
  if(/^(stadd|stdel)$/.test(a)&&selEls().some(x=>x.p[n]&&!Array.isArray(x.p[n]))){let ok=false;
   selEls().forEach(x=>{if(x.locked||skipSet.has(x.uid))return;const v=x.p[n];
    if(v&&!Array.isArray(v)){if(NDT.is(v)){try{ok=NDT.act(x,n,a,i)||ok}catch(_e){__dbg(_e)}}}
    else if(a=='stadd'){const l=(x.p[n]=x.p[n]||[]);const o={state:String(Math.max(0,...l.map(s=>parseInt(s.state)||0))+1)};const pr=propsOf(x.type).find(q=>q.name==n);((pr&&pr.sub)||[]).forEach(sp=>{if(sp.kind=='prop'&&x.p[sp.name]!==undefined&&!INHERIT_PROPS.has(sp.name))o[sp.name]=x.p[sp.name]});l.push(o);ok=true}
    else if(v&&v[i]){v.splice(i,1);ok=true}});
   if(ok){commit();return refresh()}return toast('This imported state data cannot be edited')}if(a=='clrfile'){applyAll(n,x=>x.p[n]='');commit();return refresh()}
  if(a=='lvadd')applyAll(n,x=>{const l=itemsOf(x.p[n]),last=l[l.length-1],o={};
    if(last){Object.keys(last).forEach(k=>o[k]='');const[lk,vk]=itemKeys(last);o[lk]='Item '+(l.length+1);o[vk]=String(l.length)}else{o.label='Item 1';o.value='0'}
    l.push(o);itemsStore(x,n,l)});
  else if(a=='lvdel')applyAll(n,x=>{const l=itemsOf(x.p[n]);l.splice(i,1);itemsStore(x,n,l)});
  else if(a=='lvup'||a=='lvdn')applyAll(n,x=>{const l=itemsOf(x.p[n]),j=a=='lvup'?i-1:i+1;if(j>=0&&j<l.length){[l[i],l[j]]=[l[j],l[i]];itemsStore(x,n,l)}});
  else if(a=='stadd')applyAll(n,x=>{if(skipSet.has(x.uid))return;const l=(x.p[n]=x.p[n]||[]);const o={state:String(Math.max(0,...l.map(s=>parseInt(s.state)||0))+1)};const pr=propsOf(x.type).find(q=>q.name==n);(pr.sub||[]).forEach(sp=>{if(sp.kind=='prop'&&x.p[sp.name]!==undefined&&!INHERIT_PROPS.has(sp.name))o[sp.name]=x.p[sp.name]});l.push(o)});
  else if(a=='stdel')applyAll(n,x=>{if(x.p[n]&&x.p[n][i])x.p[n].splice(i,1)});
  commit();return refresh()}
 if(row){const id=row.dataset.id,a=b&&b.dataset.a,i=S.els.findIndex(e=>e.uid==id),e=S.els[i];
  if(a=='lk'){e.locked=!e.locked;commit();return refresh()}if(a=='vis'){e.p['editor.visible']=e.p['editor.visible']===false;commit();return refresh()}
  if(a=='rm'){if(e.locked)return toast('Unlock the cell first');S.els.splice(i,1);sel=sel.filter(u=>u!=id);commit();return refresh()}
  if(a=='up'&&i<S.els.length-1){[S.els[i],S.els[i+1]]=[S.els[i+1],S.els[i]];commit();return refresh()}
  if(a=='dn'&&i>0){[S.els[i],S.els[i-1]]=[S.els[i-1],S.els[i]];commit();return refresh()}
  if(ev.ctrlKey||ev.shiftKey)sel=sel.includes(id)?sel.filter(x=>x!=id):[...sel,id];else sel=[id];refresh()}});


/* ---- next script block ---- */
;

// ================= dialogs, files, keyboard =================
const VER=(parseXML('x-ver').documentElement.getAttribute('id'))||'1.0',dlg=$('#dlg'),box=dlg.querySelector('.box');
let _dlgOpener=null;
const showDlg=h=>{if(dlg.style.display!='flex')_dlgOpener=document.activeElement;box.innerHTML=h;dlg.style.display='flex';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');const t=box.querySelector('h3');if(t){t.id='dlg-title';dlg.setAttribute('aria-labelledby','dlg-title')}else dlg.removeAttribute('aria-labelledby');dlgPolish()},
hideDlg=()=>{dlg.style.display='none';try{if(_dlgOpener&&_dlgOpener.isConnected&&_dlgOpener.focus)_dlgOpener.focus()}catch(_e){__dbg(_e)}_dlgOpener=null};
/* windows can be dragged by their title; Tab stays inside the open window */
function makeDraggable(handle,target,skip,only){
 let sx=0,sy=0,bx=0,by=0,on=false;
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0||matchMedia('(max-width:700px)').matches||(skip&&e.target.closest(skip))||(only&&!only(e)))return;
  on=true;sx=e.clientX;sy=e.clientY;const m=(target.style.translate||'0px 0px').split(' ');bx=parseFloat(m[0])||0;by=parseFloat(m[1])||0;
  try{handle.setPointerCapture(e.pointerId)}catch(_e){}handle.classList.add('dragging');e.preventDefault()});
 handle.addEventListener('pointermove',e=>{
  if(!on)return;let dx=bx+e.clientX-sx,dy=by+e.clientY-sy;
  const r=target.getBoundingClientRect(),cx=r.left-(parseFloat((target.style.translate||'0').split(' ')[0])||0),cy=r.top-(parseFloat((target.style.translate||'0 0').split(' ')[1])||0);
  dx=Math.min(Math.max(dx,60-r.width-cx),innerWidth-60-cx);dy=Math.min(Math.max(dy,-cy),innerHeight-48-cy);
  target.style.translate=dx+'px '+dy+'px'});
 const end=()=>{on=false;handle.classList.remove('dragging')};
 handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
}
const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function trapTab(e,root){
 if(e.key!=='Tab')return;
 const f=[...root.querySelectorAll(FOCUSABLE)].filter(n=>n.getClientRects().length&&!n.closest('[hidden]'));
 if(!f.length)return;
 const a=document.activeElement,i=f.indexOf(a);
 if(!root.contains(a)||(e.shiftKey&&i<=0)||(!e.shiftKey&&i===f.length-1)){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}
}
/* shared window polish: close button, primary / danger button roles (look only, no behaviour change) */
function dlgPolish(){
 box.style.translate='';
 if(!box.contains(document.activeElement)){const f=box.querySelector('input:not([type=hidden]):not([type=file]),select,textarea')||box.querySelector('.acts .b.on');if(f)setTimeout(()=>{try{if(!box.contains(document.activeElement))f.focus({preventScroll:true})}catch(_e){}},30)}
 if(!box.querySelector('.dlg-x')){const x=document.createElement('button');x.type='button';x.className='dlg-x';x.dataset.x='1';x.setAttribute('aria-label','Close');x.title='Close (Esc)';x.innerHTML='<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';(box.querySelector(':scope>h3')||box).appendChild(x)}
 box.querySelectorAll('.acts').forEach(a=>{
  const bs=[...a.querySelectorAll('.b')];
  if(!bs.some(b=>b.classList.contains('on'))){const p=bs.find(b=>!b.dataset.x&&/(ok|^ld|^exP)$/i.test(b.id));if(p)p.classList.add('on')}
  bs.forEach(b=>{if(/^(ntDel|vClr)$/.test(b.id))b.classList.add('danger')});
 });
}
dlg.addEventListener('click',e=>{if(e.target==dlg||e.target.closest('[data-x]'))hideDlg()});
makeDraggable(box,box,'button',e=>{const h=e.target.closest&&e.target.closest('h3');return !!h&&h.parentNode===box});
addEventListener('keydown',e=>{if(dlg.style.display=='flex')trapTab(e,box)},true);
/* Arrange > Repeat Vertical / Horizontal: copies the selected cell(s) N times with a fixed gap */
function repeatSel(ax,count,gap,inc){const f=free();if(!f.length)return 0;const v=ax=='v',P=v?'y':'x',D=v?'h':'w';
 const lo=Math.min(...f.map(e=>e[P])),hi=Math.max(...f.map(e=>e[P]+e[D])),step=(hi-lo)+gap,src=f.map(e=>JSON.parse(JSON.stringify(e))),made=[];
 const bump=(t,k)=>{t=String(t==null?'':t);const m=t.match(/^(.*?)(\d+)(\D*)$/);if(m){const n=String(+m[2]+k).padStart(m[2].length,'0');return m[1]+n+m[3]}return t+' '+(k+1)};
 for(let k=1;k<=count;k++)src.forEach(c=>{const e=JSON.parse(JSON.stringify(c));e.uid='u'+uidn++;e.p.id=newId(e.type);e.locked=false;e[P]=Math.round(c[P]+step*k);if(e[P]<0)e[P]=0;
  if(inc&&e.type=='textlabel'&&typeof e.p.text=='string')e.p.text=bump(c.p.text,k);S.els.push(e);made.push(e.uid)});
 sel=made;commit();refresh();return made.length}
function toggleLocked(){const n=S.els.filter(e=>e.locked).length,b=document.body.classList;if(b.contains('hl-locked')){b.remove('hl-locked');toast('Locked cells highlight off')}else{b.add('hl-locked');toast(n?'Highlighting '+n+' locked cell'+(n>1?'s':'')+' (Ctrl+L to hide)':'No locked cells on this page')}renderRibbon()}
function dlgRepeat(ax){if(!free().length){toast('Select a cell first');return}const v=ax=='v',W=v?'Vertical':'Horizontal';
 showDlg(`<h3>Repeat ${W}ly</h3><div style="display:grid;grid-template-columns:auto 120px;gap:8px 10px;align-items:center;justify-content:center;margin:6px 0 4px"><label for="rpN" style="text-align:right">Number of Copies</label><input id="rpN" type="number" min="1" max="500" step="1" value="1"><label for="rpS" style="text-align:right">${W} Spacing</label><input id="rpS" type="number" step="1" value="10"><span></span><label style="display:flex;align-items:center;gap:6px"><input id="rpI" type="checkbox"> Increment Text Labels</label></div><p style="margin:6px 0 0;color:var(--mute);font-size:12px;text-align:center">Spacing = gap in px between the copies.</p><div id="rpE" style="color:#dc2626;min-height:18px;text-align:center"></div><div class="acts"><button class="b" id="rpOK">OK</button><button class="b" data-x="1">Cancel</button></div>`);
 const go=()=>{const n=Math.floor(+$('#rpN').value),g=+$('#rpS').value;if(!(n>=1&&n<=500)){$('#rpE').textContent='Number of copies must be 1 to 500';return}if(!Number.isFinite(g)){$('#rpE').textContent='Enter a valid spacing';return}
  const m=repeatSel(ax,n,g,$('#rpI').checked);hideDlg();toast(m+' cop'+(m==1?'y':'ies')+' created')};
 $('#rpOK').onclick=go;box.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();go()}}));setTimeout(()=>{const i=$('#rpN');i&&(i.focus(),i.select())},0)}
function dlgKeys(){const R=[
['— File & Edit —',''],
['Ctrl+S','Save'],['Ctrl+O','Open'],['Ctrl+E','New'],
['Ctrl+Z','Undo'],['Ctrl+Y / Ctrl+Shift+Z','Redo'],
['Ctrl+C / X / V','Copy / Cut / Paste'],['Ctrl+D','Duplicate'],['Ctrl+A','Select all'],
['Delete / Backspace','Delete selected'],['Esc','Clear selection (also exits Preview)'],
['Right-click','Context menu'],
['— Move & Align —',''],
['Arrows','Nudge 1px'],['Shift+Arrows','Nudge 10px'],
['Shift+drag handle','Keep aspect ratio'],['Alt+drag a cell','Move / resize without smart-guide snapping'],
['Ctrl+4 / 1 / 6','Align Left / Center / Right'],['Ctrl+8 / 3 / 2','Align Top / Middle / Bottom'],
['Alt+K (or Alt+Shift+click)','Pick the key cell for Align'],
['— Select & Group —',''],
['Alt+click','Select a locked cell'],['Alt+T','Select all cells of the same type'],
['Ctrl+G','Group selected cells into a folder'],['Ctrl+Shift+G','Ungroup selected folder / cells'],
['F2 / double-click a name','Rename a cell or folder in the cell list'],
['Ctrl+L','Highlight / un-highlight locked cells, then "Select all locked"'],
['— Repeat & Notes —',''],
['Alt+V / Alt+H','Repeat selection vertically / horizontally'],
['Alt+R','Repeat as grid (rows × columns)'],['Alt+N','Note on the selected cell'],
['— View & Zoom —',''],
['Ctrl + / Ctrl −','Zoom in / out'],['Ctrl+Wheel','Zoom'],['Ctrl+0','Actual size (100%)'],
['Ctrl+Shift+F','Fit whole page'],['Ctrl+Shift+E','Zoom to selection'],
['Space+drag','Pan the canvas'],['Ctrl+Enter','Preview on / off (Esc also exits)'],
['— Canvas tools —',''],
["Ctrl+'",'Show / hide grid'],["Ctrl+Shift+'",'Snap to grid on / off'],
['Alt+G','Smart guides on / off'],['Alt+M','Minimap on / off'],
['Alt+U','Rulers and guides on / off'],['Alt+D','Measure tool (click 2 cells)'],
['— Search & Tools —',''],
['Ctrl+K','Search commands'],['Ctrl+H','Rename points (find & replace)'],
['F5 / Ctrl+R','Reload (asks first if there are unsaved changes)'],
['— Toolbox & Panels —',''],
['Double-click tool','Add cell to the page'],['Enter / Space on tool','Add cell to the page'],
['← / → on panel edge (Shift)','Resize panel (bigger steps)'],['Home / Esc / double-click edge','Reset panel width'],
['— Table editing —',''],
['Enter (table selected) / double-click','Edit table cells'],
['Shift / Ctrl + click (table edit mode)','Add / remove the clicked cell to the selection'],['Drag the round handles around a table','Resize the whole table (Shift = keep proportions)'],
['Arrows / Tab','Move between cells (Shift = extend)'],
['Enter / F2 / typing','Edit cell'],['Ctrl+B / I / U','Bold / Italic / Underline'],
['Delete','Clear cells'],['Esc','Finish editing']];
 showDlg(`<h3>Keyboard shortcuts</h3><div style="max-height:70vh;overflow:auto"><table style="width:100%;border-collapse:collapse">${R.map(([k,d])=>d===''?`<tr><td colspan="2" style="padding:10px 0 3px;font-weight:700;color:var(--mute)">${k}</td></tr>`:`<tr><td style="padding:3px 12px 3px 0;white-space:nowrap"><kbd>${k}</kbd></td><td>${d}</td></tr>`).join('')}</table></div><div class="acts"><button class="b" data-x="1">Close</button></div>`)}
function dlgAbout(){showDlg(`<div class="sx-about">
  <div class="sx-about-main">
    <h3>Synoptix 2026</h3>
    <div class="sx-about-sub">SCADA &amp; IBMS Page Designer</div>
    <p>Create, configure and preview interactive pages with<br class="sx-about-break"> flexible cell properties, then export your designs.</p>
    <div class="sx-about-version">Version ${VER} · Updated 24 December 2026</div>
  </div>
  <div class="sx-about-updates">
    <div class="sx-about-updates-title">Latest updates</div>
    <div><b>2.00</b> New Air Wave tool: draw animated air flow and add it to your page.</div>
    <div><b>1.99</b> Better point import and picking; more cell properties now work.</div>
    <div><b>1.96</b> Saved colour sets are easier to choose and manage.</div>
  </div>
  <div class="sx-about-foot"><button class="b" data-x="1">Close</button></div>
</div>`)}
addEventListener('keydown',ev=>{const t=ev.target;if(dlg.style.display=='flex'){if(ev.key=='Escape')hideDlg();return}const mod=ev.ctrlKey||ev.metaKey,fk=['s','o','e'].includes(ev.key.toLowerCase())&&mod;if(t.matches&&t.matches('input,textarea,select')&&!fk)return;if(preview&&ev.key!='Escape'&&!fk&&!(mod&&ev.key=='Enter'))return;
 if(RT.tedit&&tableKey(ev)){ev.preventDefault();return}
 const c=ev.ctrlKey||ev.metaKey,k=ev.key.toLowerCase(),s=ev.shiftKey;let h=true;
 if(ev.altKey&&!c&&!s&&SCUT[ev.code]){SCUT[ev.code]()}else if(c&&k=='s')dlgSave(false);else if(c&&k=='o')dlgOpen();else if(c&&s&&k=='e')zoomSel();else if(c&&k=='e')dlgNew();else if(c&&k=='z'&&!s)undo();else if(c&&(k=='y'||(k=='z'&&s)))redo();
 else if(c&&k=='a')act.all();else if(c&&k=='c')act.copy();else if(c&&k=='x')act.cut();else if(c&&k=='v')act.paste();else if(c&&k=='d')act.dup();else if(c&&k=='0')setZoom(1);else if(c&&s&&k=='f')act.fit();else if(c&&s&&k=='g')GRP.ungroup();else if(c&&k=='g')GRP.group();else if(c&&ev.code=='Quote'&&s)CMD.snap();else if(c&&ev.code=='Quote')CMD.grid();else if(c&&k=='l')toggleLocked();else if(c&&k=='enter')act.prev();else if(c&&(k=='='||k=='+'))setZoom(S.zoom+.1);else if(c&&k=='-')setZoom(S.zoom-.1);
 else if(k=='escape'){if(preview)act.prev();else act.none()}else if(k=='delete'||k=='backspace')act.del();else if(k=='enter'&&tableSelected()&&!preview)enterTable(selEls()[0]);
 else if(k.startsWith('arrow')){const n=s?10:1;act.nudge(k=='arrowleft'?-n:k=='arrowright'?n:0,k=='arrowup'?-n:k=='arrowdown'?n:0)}else h=false;
 if(h)ev.preventDefault()});
// ----- starter content -----
/* Alt shortcuts (ev.code, so they also work on Mac / other layouts) */
const SCUT={KeyM:()=>CMD.mm(),KeyG:()=>CMD.sg(),KeyT:()=>{if(sel.length)CMD.sty();else toast('Select a cell first')},KeyV:()=>CMD.rv(),KeyH:()=>CMD.rh()};
function startup(){let restored=false;wipeToolStorage();try{const s=null;if(s){const o=JSON.parse(s);if(o.els&&o.els.length){S.els=o.els;S.page={...S.page,...o.page,grid:true};S.zoom=o.zoom||1;uidn=1+Math.max(0,...S.els.map(e=>+String(e.uid).slice(1)||0));restored=true}}}catch(_e){__dbg(_e)}
  hist=[];hi=-1;commit();refresh();if(restored)toast('Restored your last session (New clears it)');startup.done=1}


/* ---- next script block ---- */
;

// ================= ADDENDUM v2: resources, points, IBMS settings, .rtpage I/O =================
const RES={images:{},animations:{}},ZX={extra:{},thumb:null,cfg:'',ptype:'Main Page'};
// Reserved transparent "No Image" resource supplied by the user.
// It is embedded in exports even when a cell's image property is set to None.
const NO_IMAGE_RESOURCE='no image.png';
const NO_IMAGE_LEGACY='__SCADA_NO_IMAGE__.png';
const NO_IMAGE_PNG_B64='iVBORw0KGgoAAAANSUhEUgAAAHAAAABjCAYAAABDooR+AAABYklEQVR4Xu3TAQ0AAAiEQL9/aXPchgkY+LuONjCaPvgrIP4EBSwgbgDHb4EFxA3g+C2wgLgBHL8FFhA3gOO3wALiBnD8FlhA3ACO3wILiBvA8VtgAXEDOH4LLCBuAMdvgQXEDeD4LbCAuAEcvwUWEDeA47fAAuIGcPwWWEDcAI7fAguIG8DxW2ABcQM4fgssIG4Ax2+BBcQN4PgtsIC4ARy/BRYQN4Djt8AC4gZw/BZYQNwAjt8CC4gbwPFbYAFxAzh+CywgbgDHb4EFxA3g+C2wgLgBHL8FFhA3gOO3wALiBnD8FlhA3ACO3wILiBvA8VtgAXEDOH4LLCBuAMdvgQXEDeD4LbCAuAEcvwUWEDeA47fAAuIGcPwWWEDcAI7fAguIG8DxW2ABcQM4fgssIG4Ax2+BBcQN4PgtsIC4ARy/BRYQN4Djt8AC4gZw/BZYQNwAjt8CC4gbwPFbYAFxAzj+A5l3AGSxBsFwAAAAAElFTkSuQmCC';
function ensureNoImageResource(){
 if(RES.images[NO_IMAGE_LEGACY]){try{revokeRes(RES.images[NO_IMAGE_LEGACY])}catch(e){__dbg(e)}delete RES.images[NO_IMAGE_LEGACY]}
 if(!RES.images[NO_IMAGE_RESOURCE]) addRes('images',NO_IMAGE_RESOURCE,b642ab(NO_IMAGE_PNG_B64));
}
const visibleImageEntries=kind=>{if(kind==='images')try{ensureNoImageResource()}catch(e){__dbg(e)}return Object.entries(RES[kind]||{})};

const MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',bmp:'image/bmp'};
const extOf=n=>(String(n).split('.').pop()||'').toLowerCase();
function putSU(r,k,u){const o=r.speedUrls[k];if(o&&o!==u)try{URL.revokeObjectURL(o)}catch(_e){__dbg(_e)}return r.speedUrls[k]=u}
function revokeRes(r){if(!r)return;if(r.url)URL.revokeObjectURL(r.url);Object.values(r.speedUrls||{}).forEach(URL.revokeObjectURL)}
const isNoImageName=n=>/^(__scada_no_image__|no[ _-]?image)\.png$/i.test(String(n||'').trim());
function addRes(kind,name,bytes){if(kind==='images'&&isNoImageName(name)&&name!==NO_IMAGE_RESOURCE)return;/* page's own no-image variant dropped; built-in 'no image.png' is used */
if(RES[kind][name]===undefined){const lk=String(name).toLowerCase();for(const k2 in RES[kind])if(k2!==name&&k2.toLowerCase()===lk)return}/* desktop tool keys are case-insensitive: skip case-only duplicates */
const old=RES[kind][name];revokeRes(old);const mime=MIME[extOf(name)]||'application/octet-stream';RES[kind][name]={bytes,mime,url:URL.createObjectURL(new Blob([bytes],{type:mime})),speedUrls:{}}}
function clearRes(){for(const k of ['images','animations']){for(const n in RES[k])revokeRes(RES[k][n]);RES[k]={}}try{ensureNoImageResource()}catch(e){__dbg(e)}}
const resUrl=n=>{if(!n)return'';if(/^(data:|https?:|blob:)/.test(n))return n;const r=RES.images[n]||RES.animations[n];return r?r.url:''};
// GIF frame delays are stored in centiseconds in Graphic Control Extensions.
// Playback Speed 2 = twice as fast; 0.5 = half speed; 1 = original speed.
// Speed 0: show the first frame as a still PNG (decoded async); until ready, hold frame 1 with a very long delay.
function animFreeze(r,frame){
 frame=stopFrameNo(frame);
 if(frame>0){const k='f'+frame;if(r.speedUrls[k])return r.speedUrls[k];
  if(!r['frz'+frame]){r['frz'+frame]=1;setTimeout(()=>{try{const c=gifFrameCanvas(r.bytes,frame);if(c)c.toBlob(bl=>{if(bl){putSU(r,k,URL.createObjectURL(bl));try{renderCanvas()}catch(e){__dbg(e)}}},'image/png')}catch(e){__dbg(e)}},0)}
  return r.speedUrls.hold||animFreeze(r,0)}
 if(r.speedUrls['0'])return r.speedUrls['0'];
 if(!r.freezing){r.freezing=true;const im=new Image();
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.naturalWidth||1;c.height=im.naturalHeight||1;c.getContext('2d').drawImage(im,0,0);
   c.toBlob(bl=>{r.freezing=false;if(bl){putSU(r,'0',URL.createObjectURL(bl));try{renderCanvas()}catch(e){__dbg(e)}}},'image/png')}catch(e){r.freezing=false}};
  im.onerror=()=>{r.freezing=false};im.src=r.url}
 if(r.speedUrls.hold)return r.speedUrls.hold;
 const b=new Uint8Array(r.bytes);
 for(let i=0;i+7<b.length;i++)if(b[i]===0x21&&b[i+1]===0xF9&&b[i+2]===0x04&&b[i+7]===0x00){b[i+4]=255;b[i+5]=255;i+=7}
 return putSU(r,'hold',URL.createObjectURL(new Blob([b],{type:'image/gif'})))}
// Bytes of a GIF with Playback Speed (x), direction (negative = backwards) and Stop Frame applied; null = the original GIF as is.
function animBytes(r,sp,sfr){
 const rev=sp<0,factor=Math.max(.05,Math.min(64,Math.abs(sp)));
 if(!rev&&!sfr&&Math.abs(factor-1)<.001)return null;
 if(factor>1){ // delay scaling alone can't go below 2cs per frame (GIF unit + browser minimum) -> retime by skipping frames
  if(r.minDelay===undefined){let m=65535;const bb=new Uint8Array(r.bytes);for(let i=0;i+7<bb.length;i++)if(bb[i]===0x21&&bb[i+1]===0xF9&&bb[i+2]===0x04&&bb[i+7]===0x00){m=Math.min(m,(bb[i+4]|(bb[i+5]<<8))||10);i+=7}r.minDelay=m}
  if(r.minDelay/factor<2){const rb2=gifRebuild(r.bytes,rev,sfr,factor);if(rb2)return rb2}}
 let src=r.bytes,rb=null;
 if(rev||sfr){r.rebuilt=r.rebuilt||{};const rk=(rev?'r':'f')+sfr;if(r.rebuilt[rk]===undefined)r.rebuilt[rk]=gifRebuild(r.bytes,rev,sfr);rb=r.rebuilt[rk];if(rb)src=rb}
 const b=new Uint8Array(src);let changed=0;
 for(let i=0;i+7<b.length;i++)if(b[i]===0x21&&b[i+1]===0xF9&&b[i+2]===0x04&&b[i+7]===0x00){
  const oldDelay=b[i+4]|(b[i+5]<<8),base=oldDelay||10,next=Math.max(2,Math.min(65535,Math.round(base/factor)));
  b[i+4]=next&255;b[i+5]=(next>>8)&255;changed++;i+=7}
 return(changed||rb)?b:null}
const animSpeedNum=v=>{if(v==null)return 1;if(typeof v==='string'&&v.trim()==='')return 0;const n=Number(v);return Number.isFinite(n)?n:1}; // empty field or 0 = stopped
function animationUrl(name,speed=1,stopFrame){
 const sfr=stopFrameNo(stopFrame);
 if(!name)return'';
 if(/^(data:|https?:|blob:)/.test(name))return name;
 const r=RES.animations[name]||RES.images[name];if(!r)return resUrl(name);
 if(r.mime!=='image/gif')return r.url;
 const sp=animSpeedNum(speed);
 if(sp===0)return animFreeze(r,stopFrame);   // speed 0 = stopped (first frame)
 const key=(sp<0?'r':'')+String(Math.round(Math.max(.05,Math.min(64,Math.abs(sp)))*100)/100)+(sfr?'s'+sfr:'');
 if(r.speedUrls[key])return r.speedUrls[key];
 const bytes=animBytes(r,sp,sfr);if(!bytes)return r.url;
 return putSU(r,key,URL.createObjectURL(new Blob([bytes],{type:'image/gif'})))}
// Stop Frame: frame number (0 = first) of a GIF as a canvas, clamped to the last frame
function gifFrameCanvas(bytes,n){const g=gifDecode(bytes);if(!g||!g.snaps.length)return null;const f=g.snaps[Math.max(0,Math.min(g.snaps.length-1,n|0))];
 const c=document.createElement('canvas');c.width=g.W;c.height=g.H;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(f.px),g.W,g.H),0,0);return c}
const stopFrameNo=v=>{const n=parseInt(v,10);return Number.isFinite(n)&&n>0?n:0};
// ---- GIF reverse (negative Playback Speed): decode -> composite full frames -> reverse order -> re-encode ----
function gifDecode(src){try{
 const d=new Uint8Array(src);let p=0;
 if(d[0]!==0x47||d[1]!==0x49||d[2]!==0x46)return null;
 const W=d[6]|(d[7]<<8),H=d[8]|(d[9]<<8),pk=d[10];p=13;
 if(!W||!H||W*H>16e6)return null;
 let gct=null;if(pk&0x80){const n=3<<((pk&7)+1);gct=d.subarray(p,p+n);p+=n}
 const skipSub=()=>{while(d[p]){p+=d[p]+1}p++};
 let gce=null;const frames=[];
 while(p<d.length){const t=d[p++];
  if(t===0x3B)break;
  if(t===0x21){const lb=d[p++];
   if(lb===0xF9){const pf=d[p+1];gce={disp:(pf>>2)&7,tr:(pf&1)?d[p+4]:-1,delay:d[p+2]|(d[p+3]<<8)};p+=d[p]+1;skipSub()}
   else skipSub();continue}
  if(t!==0x2C)return null;
  const fx=d[p]|(d[p+1]<<8),fy=d[p+2]|(d[p+3]<<8),fw=d[p+4]|(d[p+5]<<8),fh=d[p+6]|(d[p+7]<<8),fp=d[p+8];p+=9;
  let ct=gct;if(fp&0x80){const n=3<<((fp&7)+1);ct=d.subarray(p,p+n);p+=n}
  const mc=d[p++];const parts=[];let tl=0;
  while(d[p]){const n=d[p];parts.push(d.subarray(p+1,p+1+n));tl+=n;p+=n+1}p++;
  const data=new Uint8Array(tl);let o=0;parts.forEach(a=>{data.set(a,o);o+=a.length});
  frames.push({fx,fy,fw,fh,il:!!(fp&0x40),ct,mc,data,g:gce||{disp:0,tr:-1,delay:10}});gce=null}
 if(frames.length<2)return null;
 // composite
 const cv=new Uint8Array(W*H*4),snaps=[];
 for(const f of frames){
  if(!f.ct)return null;
  const idx=lzwDecode(f.data,f.mc,f.fw*f.fh);
  let rows=new Array(f.fh);
  if(f.il){let r=0;for(const[s,st]of[[0,8],[4,8],[2,4],[1,2]])for(let y=s;y<f.fh;y+=st)rows[y]=r++}else for(let y=0;y<f.fh;y++)rows[y]=y;
  const prev=f.g.disp===3?cv.slice():null;
  for(let y=0;y<f.fh;y++){const sy=rows[y],cy=f.fy+y;if(cy>=H)continue;
   for(let x=0;x<f.fw;x++){const cx=f.fx+x;if(cx>=W)continue;const v=idx[sy*f.fw+x];if(v===f.g.tr)continue;
    const q=(cy*W+cx)*4;cv[q]=f.ct[v*3];cv[q+1]=f.ct[v*3+1];cv[q+2]=f.ct[v*3+2];cv[q+3]=255}}
  snaps.push({px:cv.slice(),delay:f.g.delay});
  if(f.g.disp===2){for(let y=0;y<f.fh;y++){const cy=f.fy+y;if(cy>=H)continue;for(let x=0;x<f.fw;x++){const cx=f.fx+x;if(cx<W)cv.fill(0,(cy*W+cx)*4,(cy*W+cx)*4+4)}}}
  else if(prev)cv.set(prev)}
 return{W,H,snaps};
}catch(e){return null}}
// Rebuild a GIF so it starts at frame 'start' (0 = first); rev = play backwards from that frame
function gifRebuild(src,rev,start,factor){try{
 const g=gifDecode(src);if(!g)return null;const{W,H}=g,n=g.snaps.length;start=Math.max(0,Math.min(n-1,start|0));
 const ord=[];for(let i=0;i<n;i++)ord.push(rev?((start-i)%n+n)%n:(start+i)%n);
 let snaps=ord.map(i=>g.snaps[i]);
 if(factor&&Math.abs(factor-1)>.001){ // retime: every output frame lasts >= 2cs; shorter frames are skipped and their time carried into the frame before
  const m=[];let cur=null;
  for(const s of snaps){const d=(s.delay||10)/factor;if(!cur||cur.t>=2-1e-9){cur={px:s.px,t:d};m.push(cur)}else cur.t+=d}
  if(m.length>1&&m[m.length-1].t<2-1e-9){const l=m.pop();m[m.length-1].t+=l.t}
  let tot=0,done=0;snaps=m.map(f=>{tot+=f.t;const dl=Math.max(2,Math.min(65535,Math.round(tot)-done));done+=dl;return{px:f.px,delay:dl}})}
 // encode
 const out=[0x47,0x49,0x46,0x38,0x39,0x61,W&255,W>>8,H&255,H>>8,0,0,0, 0x21,0xFF,11,...'NETSCAPE2.0'.split('').map(c=>c.charCodeAt(0)),3,1,0,0,0];
 for(const s of snaps){
  const px=s.px,n=W*H,map=new Map(),pal=[];let hasT=false,quant=false;
  for(let i=0;i<n;i++){const q=i*4;if(!px[q+3]){hasT=true;continue}const k=(px[q]<<16)|(px[q+1]<<8)|px[q+2];if(!map.has(k)){if(pal.length>=255){quant=true;break}map.set(k,pal.length);pal.push(k)}}
  const ix=new Uint8Array(n);
  let qix=null;if(quant){const r=gifQuant(px,n);pal.length=0;r.pal.forEach(k=>pal.push(k));qix=r.ix;hasT=r.hasT}
  const tIdx=pal.length,cnt=pal.length+(hasT?1:0);let bits=1;while((1<<bits)<cnt)bits++;
  for(let i=0;i<n;i++){const q=i*4;if(!px[q+3]){ix[i]=tIdx;continue}ix[i]=quant?qix[i]:map.get((px[q]<<16)|(px[q+1]<<8)|px[q+2])}
  const dl=s.delay;
  out.push(0x21,0xF9,4,(2<<2)|(hasT?1:0),dl&255,dl>>8,hasT?tIdx:0,0);
  out.push(0x2C,0,0,0,0,W&255,W>>8,H&255,H>>8,0x80|(bits-1));
  for(let i=0;i<(1<<bits);i++){const k=i<pal.length?pal[i]:0;out.push((k>>16)&255,(k>>8)&255,k&255)}
  const mc=Math.max(2,bits);out.push(mc);
  const z=lzwEncode(ix,mc);for(let i=0;i<z.length;i+=255){const c=z.subarray(i,Math.min(z.length,i+255));out.push(c.length);for(let j=0;j<c.length;j++)out.push(c[j])}out.push(0)}
 out.push(0x3B);return new Uint8Array(out);
}catch(e){return null}}
// median-cut palette (max 255 colours) for one RGBA frame; returns {pal:[0xRRGGBB..], ix:Uint8Array palette index per pixel, hasT}
function gifQuant(px,n){
 const cnt=new Map();let hasT=false;
 for(let i=0;i<n;i++){const q=i*4;if(!px[q+3]){hasT=true;continue}const k=((px[q]>>3)<<10)|((px[q+1]>>3)<<5)|(px[q+2]>>3);let c=cnt.get(k);if(!c){c=[0,0,0,0];cnt.set(k,c)}c[0]++;c[1]+=px[q];c[2]+=px[q+1];c[3]+=px[q+2]}
 let items=[...cnt.entries()].map(([k,c])=>({k,n:c[0],r:c[1]/c[0],g:c[2]/c[0],b:c[3]/c[0]}));
 let boxes=[items];
 while(boxes.length<255){
  let bi=-1,best=0,ch='r';
  boxes.forEach((b,i)=>{if(b.length<2)return;let lo={r:255,g:255,b:255},hi={r:0,g:0,b:0};for(const it of b)for(const c of['r','g','b']){if(it[c]<lo[c])lo[c]=it[c];if(it[c]>hi[c])hi[c]=it[c]}for(const c of['r','g','b']){const sc=(hi[c]-lo[c])*Math.sqrt(b.reduce((a,x)=>a+x.n,0));if(sc>best){best=sc;bi=i;ch=c}}});
  if(bi<0)break;
  const b=boxes[bi].sort((x,y)=>x[ch]-y[ch]),tot=b.reduce((a,x)=>a+x.n,0);let acc=0,cut=1;
  for(let i=0;i<b.length-1;i++){acc+=b[i].n;cut=i+1;if(acc>=tot/2)break}
  boxes.splice(bi,1,b.slice(0,cut),b.slice(cut))}
 const pal=boxes.map(b=>{let w=0,r=0,g=0,bl=0;for(const x of b){w+=x.n;r+=x.r*x.n;g+=x.g*x.n;bl+=x.b*x.n}return[Math.round(r/w),Math.round(g/w),Math.round(bl/w)]});
 const look=new Map();
 for(const it of items){let bd=1e9,bj=0;for(let j=0;j<pal.length;j++){const d=(pal[j][0]-it.r)**2+(pal[j][1]-it.g)**2+(pal[j][2]-it.b)**2;if(d<bd){bd=d;bj=j}}look.set(it.k,bj)}
 const ix=new Uint8Array(n);
 for(let i=0;i<n;i++){const q=i*4;if(!px[q+3])continue;ix[i]=look.get(((px[q]>>3)<<10)|((px[q+1]>>3)<<5)|(px[q+2]>>3))}
 return{pal:pal.map(c=>(c[0]<<16)|(c[1]<<8)|c[2]),ix,hasT}}
function lzwDecode(data,mc,n){const clear=1<<mc,eoi=clear+1,pre=new Uint16Array(4096),suf=new Uint8Array(4096),out=new Uint8Array(n);
 let size=mc+1,next=eoi+1,op=0,cur=0,nb=0,pos=0,old=-1,first=0;const st=[];
 while(op<n){while(nb<size){if(pos>=data.length)return out;cur|=data[pos++]<<nb;nb+=8}
  let code=cur&((1<<size)-1);cur>>>=size;nb-=size;
  if(code===clear){size=mc+1;next=eoi+1;old=-1;continue}
  if(code===eoi)break;
  if(old===-1){out[op++]=code;old=code;first=code;continue}
  const inC=code;st.length=0;
  if(code>=next){st.push(first);code=old}
  while(code>=clear){st.push(suf[code]);code=pre[code]}
  first=code;st.push(code);
  for(let i=st.length-1;i>=0&&op<n;i--)out[op++]=st[i];
  if(next<4096){pre[next]=old;suf[next]=first;next++;if(next===(1<<size)&&size<12)size++}
  old=inC}
 return out}
function lzwEncode(ix,mc){const clear=1<<mc,eoi=clear+1,bytes=[];let size=mc+1,next=eoi+1,dict=new Map(),cur=0,nb=0;
 const emit=c=>{cur|=c<<nb;nb+=size;while(nb>=8){bytes.push(cur&255);cur>>>=8;nb-=8}};
 emit(clear);let pre=ix[0];
 for(let i=1;i<ix.length;i++){const k=ix[i],key=(pre<<8)|k,c=dict.get(key);
  if(c===undefined){emit(pre);
   if(next===4096){emit(clear);size=mc+1;next=eoi+1;dict=new Map()}
   else{if(next>=(1<<size))size++;dict.set(key,next++)}
   pre=k}else pre=c}
 emit(pre);emit(eoi);if(nb>0)bytes.push(cur&255);return Uint8Array.from(bytes)}
const ab2b64=b=>{let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)};
const b642ab=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
try{ensureNoImageResource()}catch(e){__dbg(e)}
const moveNodes=mv=>mv.forEach(o=>{const n=(window.__ELN&&window.__ELN.get(String(o.x.uid)))||page.querySelector(`.el[data-uid="${o.x.uid}"]`);if(n&&n.isConnected){n._sig=null;n.style.left=o.x.x+'px';n.style.top=o.x.y+'px'}});
// ---- points ----
const ptParseRaw=s=>{if(s&&typeof s=='object'){return(Array.isArray(s)?s:[s]).filter(x=>x&&x.name).map(x=>({name:String(x.name),type:String(x.type||'AI')}))}const o=[];String(s||'').replace(/<Property\s+name="([^"]*)"\s+type="([^"]*)"\s*\/?>/g,(m,n,t)=>{o.push({name:n.replace(/&quot;/g,'"'),type:t})});return o};
/* Preview: points that are NOT in the selected Object Type are ignored (cell behaves as unbound). Console/unmapped-warning code uses ptParseRaw. */
const ptParse=s=>{const o=ptParseRaw(s);return preview&&window.pvInTpl?o.filter(window.pvInTpl):o};
const ptStr=l=>l.map(p=>`<Property name="${esc(p.name)}" type="${esc(p.type)}" />`).join('');
const ptLabel=s=>{const l=ptParse(s);return!l.length?'':l.length==1?`${l[0].name} (${l[0].type})`:`${l.length} points`};
const isDig=t=>/^D|^Binary/.test(t||'');
// ---- point type mapping: template types (Binary/Value/Multistate/Text) -> AI/AO/AV/DI/DO/DV/MI/MO/MV ----
const PT_CODES=['AI','AO','AV','DI','DO','DV','MI','MO','MV'];
function ptCode(p){const raw=String((p&&p.type)||'').trim(),nm=String((p&&p.name)||''),u=raw.toUpperCase();
 if(PT_CODES.includes(u))return u;
 const fb=/feedback|status|state|\bfb\b/i.test(nm);
 const out=/control|command|\bcmd\b|\bstart\b|\bstop\b|\benable\b|\breset\b/i.test(nm)&&!fb;
 const val=!out&&/set\s*-?point|\bsp\b|limit|threshold|schedule|\bmode\b|manual|override|\bauto\b/i.test(nm);
 const k=/^(binary|bool|digital|bi|bo|bv)/i.test(raw)||u==='TO'?'D':/^(multi|ms)/i.test(raw)?'M':/^(text|string)/i.test(raw)?'T':/^(value|analog|analogue|number|float|int)/i.test(raw)||!raw?'A':'';
 if(k==='T')return raw||'Text';if(!k)return raw;
 return k+(out?'O':val?'V':'I')}
const ptMap=p=>p?{name:p.name,type:ptCode(p)}:p;
const SIM={on:false,interval:1500,min:0,max:100,tick:0,running:false,timer:null};
const hashS=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)};
/* Preview simulation: all points share ONE timeline (same tick, same phase) so everything changes at the same instant. Set SIM.stagger=true to get the old per-point offsets back. */
const simPh=n=>SIM.stagger?hashS(n):0;
function simValue(pt){if(!pt)return 0;const h=simPh(pt.name),t=SIM.tick;if(isDig(pt.type))return ((Math.floor((t+h)/4)%2)+2)%2;return +(SIM.min+(SIM.max-SIM.min)*(.5+.5*Math.sin(t/3+h%7))).toFixed(1)}
const fmtSim=pt=>isDig(pt.type)?(simValue(pt)?'On':'Off'):simValue(pt);
function simState(e){const R=rtOf(e);if(SIM.running&&preview){const pt=ptParse(e.p.property)[0];if(pt&&isDig(pt.type))return String(simValue(pt))}return R.state}
function simNum(e,p){if(SIM.running&&preview){const pt=ptParse(p.property)[0];if(pt)return +simValue(pt)}return 23.4567}
function cellText(e,r,c,cell){if(cell.pt){if(preview)return SIM.running?fmtSim(cell.pt):'—';return'{'+cell.pt.name+'}'}return evalCell(e,r,c)}
function simSync(){clearInterval(SIM.timer);SIM.running=false;if(preview&&SIM.on){SIM.running=true;SIM.tick=0;SIM.timer=setInterval(()=>{SIM.tick++;renderCanvas()},Math.max(300,SIM.interval));renderCanvas()}}
const _prev=act.prev;act.prev=function(){_prev();simSync()};CMD.prev=act.prev;
// ---- templates (IBMSSCADATemplate / IBMSPointTemplate) ----
let TPL=[],SV={apiKey:'',app:'IBMS',url:'',tplUrl:'',hdr:'X-API-Key',templateRoute:'/api/IBMS/IBMSSCADATemplate/AllEx',pointRoute:'/api/IBMS/IBMSPointTemplate/All',msg:'',ok:false,sample:true};
const SAMPLE=()=>[]; // no built-in sample data - templates come only from the server / imported JSON
try{localStorage.removeItem('scada_tpl');localStorage.removeItem('scada_sv')}catch(_e){__dbg(_e)}
try{const t=JSON.parse(sessionStorage.getItem('scada_tpl')||'null');if(t&&t.length){TPL=t;SV.sample=false}const s=JSON.parse(sessionStorage.getItem('scada_sv')||'null');if(s){Object.assign(SV,s,{msg:''});if(t&&t.length)SV.sample=false;if(SV.templateRoute==='IBMSSCADATemplate/AllEx')SV.templateRoute='/api/IBMS/IBMSSCADATemplate/AllEx';if(SV.pointRoute==='IBMSPointTemplate/All')SV.pointRoute='/api/IBMS/IBMSPointTemplate/All'}}catch(_e){__dbg(_e)}
if(!TPL.length){TPL=[];SV.sample=false}
const saveSV=()=>{try{const{msg,ok,...r}=SV;sessionStorage.setItem('scada_sv',JSON.stringify(r))}catch(_e){__dbg(_e)}};
/* ---- Saved server connections (URL + App + API key), filled back into Settings > Server with one click ---- */
const CONN_K='scada_conns',CONN_P='scada_conns_persist';
const connPersist=()=>{try{return localStorage.getItem(CONN_P)!=='0'}catch(_e){return false}};
const connStore=()=>connPersist()?localStorage:sessionStorage;
function connsLoad(){try{const a=JSON.parse(connStore().getItem(CONN_K)||'[]');return Array.isArray(a)?a:[]}catch(_e){return[]}}
function connsWrite(a){try{connStore().setItem(CONN_K,JSON.stringify(a))}catch(_e){__dbg(_e)}}
function connsAdd(){if(!SV.url||!SV.apiKey)return;const a=connsLoad(),url=SV.url.replace(/\/+$/,''),i=a.findIndex(c=>c.url===url&&c.app===SV.app&&c.apiKey===SV.apiKey);const rec={id:i>=0?a[i].id:Date.now().toString(36),url,app:SV.app,apiKey:SV.apiKey,t:Date.now()};if(i>=0)a.splice(i,1);a.unshift(rec);connsWrite(a.slice(0,20))}
function connsSetPersist(on){const old=connsLoad();try{localStorage.setItem(CONN_P,on?'1':'0')}catch(_e){__dbg(_e)}try{(on?sessionStorage:localStorage).removeItem(CONN_K)}catch(_e){__dbg(_e)}connsWrite(old)}
const connMask=k=>{k=String(k||'');return k.length>4?'\u2022\u2022\u2022\u2022\u2022\u2022'+k.slice(-4):'\u2022\u2022\u2022\u2022'};
const connHost=u=>{try{return new URL(u).host}catch(_e){return u}};
const connAgo=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
function normalizeTemplates(raw){const arr=Array.isArray(raw)?raw:(raw&&(raw.templates||raw.Templates||raw.items||raw.Items||raw.data||raw.value||raw.results))||[];
 const nm=o=>o.name||o.Name||o.DisplayName||o.displayName||o.title||o.Title||'';
 return arr.map(t=>{const k=String(t.kind||t.Kind||t.category||t.Category||t.type||t.Type||'Equipment'),kind=/system/i.test(k)?'Systems':/custom/i.test(k)?'Custom':'Equipment';
  const pts=t.points||t.Points||t.IBMSPointTemplate||t.pointTemplates||t.PointTemplates||t.DataPoints||t.dataPoints||[];
  return{kind,name:nm(t),sub:t.sub||t.subType||t.SubType||t.subtype||'',points:(Array.isArray(pts)?pts:[]).map(p=>({name:nm(p),type:String(p.type||p.Type||p.pointType||p.PointType||p.datatype||'AI')})).filter(p=>p.name)}}).filter(t=>t.name)}

// ---- Point Details Report (.xlsx) import: Equipment Template -> its points, type taken from Point Address ----
const PT_OBJ={0:'AI',1:'AO',2:'AV',3:'DI',4:'DO',5:'DV',13:'MI',14:'MO',19:'MV'};
function addrPointType(a){const p=String(a||'').trim().split(',').map(x=>x.trim());
 // BACnet style: F or I (I = IP address given in field 2),<ip>,<port>,0,0,0,<x>,<device>,<object type>,<instance>,85,-1,0,0,0,0  (object type: 0 AI,1 AO,2 AV,3 DI,4 DO,5 DV,13 MI,14 MO,19 MV)
 // The object type is the 8th field counted from the END of the address (works even if the fields at the start differ, e.g. an IP address in field 2).
 if(/^[FI]$/i.test(p[0])&&p.length>=8&&/^\d+$/.test(p[p.length-8]))return PT_OBJ[+p[p.length-8]]||null;
 // Older style: Name,Point,AV,1,N  (type written as letters; B* = binary -> D*)
 const m=p.find(x=>/^(AI|AO|AV|BI|BO|BV|DI|DO|DV|MI|MO|MV)$/i.test(x));
 if(m){const u=m.toUpperCase();return u[0]==='B'?'D'+u[1]:u}
 return null}
async function readXlsxRows(buf){
 if(typeof JSZip==='undefined')throw new Error('ZIP library not loaded');
 const z=await JSZip.loadAsync(buf),P=s=>new DOMParser().parseFromString(s,'application/xml');
 const dec=t=>t.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(m,e)=>{e=e.toLowerCase();return e==='amp'?'&':e==='lt'?'<':e==='gt'?'>':e==='quot'?'"':e==='apos'?"'":String.fromCodePoint(e[1]==='x'?parseInt(e.slice(2),16):+e.slice(1))});
 const tx=x=>{let o='',m;const re=/<t\b[^>]*>([\s\S]*?)<\/t>/g;x=x.replace(/<rPh\b[\s\S]*?<\/rPh>/g,'');while((m=re.exec(x)))o+=m[1];return dec(o)};
 let ss=[];const ssf=z.file('xl/sharedStrings.xml');
 if(ssf){const x=await ssf.async('string'),re=/<si\b[^>]*>([\s\S]*?)<\/si>|<si\b[^>]*\/>/g;let m;while((m=re.exec(x)))ss.push(m[1]?tx(m[1]):'')}
 let path='xl/worksheets/sheet1.xml';
 try{const wb=P(await z.file('xl/workbook.xml').async('string')),rel=P(await z.file('xl/_rels/workbook.xml.rels').async('string')),sh=wb.getElementsByTagName('sheet')[0],rid=sh.getAttribute('r:id'),r=[...rel.getElementsByTagName('Relationship')].find(x=>x.getAttribute('Id')===rid);if(r){const t=r.getAttribute('Target');path=t[0]==='/'?t.slice(1):'xl/'+t.replace(/^\.\//,'')}}catch(_e){__dbg(_e)}
 const f=z.file(path);if(!f)throw new Error('Worksheet not found in the file');
 const x=await f.async('string'),col=ref=>{let n=0;for(const ch of ref.replace(/\d+/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1},rows=[];
 const rr=/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g;let rm;
 while((rm=rr.exec(x))){const a=[];if(rm[1]){const cr=/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;let cm;
  while((cm=cr.exec(rm[1]))){const at=cm[1],body=cm[2]||'',rf=/\br="([A-Z]+\d+)"/.exec(at),ty=/\bt="(\w+)"/.exec(at);if(!rf)continue;
   let v='';if(ty&&ty[1]==='inlineStr')v=tx(body);else{const ve=/<v>([\s\S]*?)<\/v>/.exec(body);v=ve?dec(ve[1]):'';if(ty&&ty[1]==='s')v=ss[+v]||''}
   a[col(rf[1])]=v}}
  rows.push(a)}
 return rows}
// ---- System Detail Report (.xlsx) import: System Name -> its points (one row per Equipment + Point) ----
// Columns: System Name | Location | Description | Point | Equipment | Display Name | System Type
function sysPointType(n){n=String(n||'');const has=r=>r.test(n);
 // counters / accumulators are analog even though the name says "run" ("Runtime Totalisation", "Running Hours")
 if(has(/run\s*-?\s*time|running\s*hours?|run\s*hours?|hours?\s*run|operating\s*hours?|totali[sz]|\bhours?\b|\bkwh\b|\benergy\b|\bcount(er)?\b/i))return'AI';
 // alarms / faults / protection trips are digital inputs
 if(has(/alarm|fault|trip|fail|overload|\bleak\b|e-?\s*stop|emergency\s*stop|\bO\/C\b|\bE\/F\b|(breaker|truck).*position/i))return'DI';
 // "Command Mode Auto", "Mode Switch" are feedback switches, not outputs
 if(has(/command\s*mode|mode\s*(switch|status|select)|switch\s*mode|\bswitch\b|\bmode\b/i))return'DI';
 // outputs: digital (start/stop, on/off, open/close, relays) or analog (valve, VSD, fan, damper, setpoint)
 if(has(/command|\bcmd\b|set\s*-?\s*pt|set\s*-?\s*point|setpt|\boutput\b/i))
  return has(/start\s*\/?\s*stop|on\s*\/?\s*off|open\s*\/?\s*close|enable|reset|\bL\d+\b/i)||!has(/valve|vsd|fan|damper|set\s*-?\s*pt|set\s*-?\s*point|setpt|speed|output|frequency|temp|pressure|flow|level/i)?'DO':'AO';
 if(has(/start\s*\/?\s*stop|on\s*\/?\s*off/i)&&!has(/status|feedback|state/i))return'DO';
 if(has(/status|state/i))return'DI';
 if(has(/temp|press|flow|level|humid|co2|volt|current|power|freq|speed|feedback|sensor|position|percent|\bkw|\bpf\b|rpm|capacity/i))return'AI';
 return has(/\bon\b|\boff\b|open|clos|\brun\b/i)?'DI':'AI'}
function isSystemSheet(rows){const h=(rows[0]||[]).map(x=>String(x||'').trim().toLowerCase());return h.includes('system name')&&h.includes('point')&&h.includes('equipment')&&!h.includes('equipment template')}
function templatesFromSystemSheet(rows){
 const h=(rows[0]||[]).map(x=>String(x||'').trim().toLowerCase()),ix=n=>h.indexOf(n),
  iS=ix('system name'),iL=ix('location'),iD=ix('description'),iP=ix('point'),iE=ix('equipment'),iN=ix('display name'),iT=ix('system type');
 if(iS<0||iP<0||iE<0)throw new Error('Columns "System Name", "Point" and "Equipment" were not found in the first row');
 const map=new Map();let skipped=0,dup=0;
 for(let r=1;r<rows.length;r++){const x=rows[r];if(!x)continue;
  const sn=String(x[iS]||'').trim(),pt=String(x[iP]||'').trim(),eq=String(x[iE]||'').trim();
  if(!sn||!pt){if(sn||pt||eq)skipped++;continue}
  // Display Name is a formula (Equipment-Point); if the file holds no calculated value, build it the same way
  let dn=iN>=0?String(x[iN]||'').trim():'';if(!dn)dn=eq?eq+'-'+pt:pt;
  let t=map.get(sn);if(!t){t={kind:'Systems',name:sn,sub:'',location:'',description:'',points:[],seen:new Set()};map.set(sn,t)}
  if(!t.sub&&iT>=0)t.sub=String(x[iT]||'').trim();
  if(!t.location&&iL>=0)t.location=String(x[iL]||'').trim();
  if(!t.description&&iD>=0)t.description=String(x[iD]||'').trim();
  if(t.seen.has(dn)){dup++;continue}t.seen.add(dn);
  t.points.push({name:dn,type:sysPointType(pt),equipment:eq,point:pt})}
 const cnt={};let total=0;
 const list=[...map.values()].map(t=>{delete t.seen;t.points.forEach(p=>{cnt[p.type]=(cnt[p.type]||0)+1;total++});return t});
 return{list,skipped,dup,total,cnt,mixed:0,system:true}}
// Non-BACnet addresses carry no object type. Instead of dropping those points, use a conservative guess and report how many were guessed.
function addrGuessType(a,iface){const t=String(a||'').trim(),p=t.split(',').map(x=>x.trim());
 // BACnet Life Safety Point (21) / Life Safety Zone (22): fire-alarm panel status points -> DI
 if(/^[FI]$/i.test(p[0])&&p.length>=8&&/^(21|22)$/.test(p[p.length-8]))return'DI';
 if(/^TCPIP:/i.test(t)||/:(HR|IR):/i.test(t))return /bool/i.test(t.split(':').pop())?'DI':'AI';   // Modbus register: bool -> DI, int16/float -> AI
 if(/^ERI/i.test(t))return'DI';                                                                // SiPass access-control events
 if(/^Camera,/i.test(t))return'DI';                                                            // CCTV connection status
 if(/sipass|milestone/i.test(String(iface||'')))return'DI';                                    // SiPass / Milestone point with an empty address: still a status point
 return null}
function templatesFromPointSheet(rows,opt){const guess=!opt||opt.guess!==false;
 const h=(rows[0]||[]).map(x=>String(x||'').trim().toLowerCase()),iT=h.indexOf('equipment template'),iP=h.indexOf('point template'),iA=h.indexOf('point address'),iI=h.indexOf('asset id'),iF=h.indexOf('interface'),skipRows=[];
 if(iT<0||iP<0||iA<0)throw new Error('Columns "Equipment Template", "Point Template" and "Point Address" were not found in the first row');
 // template -> point name -> {type: count}. The same point can use different types on different assets; the most common type wins.
 const map=new Map();let skipped=0,guessed=0;
 for(let r=1;r<rows.length;r++){const x=rows[r];if(!x)continue;const tn=String(x[iT]||'').trim(),pn=String(x[iP]||'').trim();if(!tn||!pn)continue;
  let ty=addrPointType(x[iA]),g=false;
  // no object type in the address (Modbus / SiPass / Camera / Life Safety / empty or incomplete address): guess instead of dropping the point (and with it whole templates)
  if(!ty&&guess){ty=addrGuessType(x[iA],iF>=0?x[iF]:'')||sysPointType(pn);g=true;guessed++}
  if(!ty){skipped++;if(skipRows.length<200000)skipRows.push([iI>=0?x[iI]:'',tn,pn,x[iA]]);continue}
  let t=map.get(tn);if(!t){t=new Map();map.set(tn,t)}let c=t.get(pn);if(!c){c={r:{},g:{}};t.set(pn,c)}const b=g?c.g:c.r;b[ty]=(b[ty]||0)+1}
 const cnt={};let total=0,mixed=0;
 const list=[...map].map(([name,pm])=>({kind:'Equipment',name,sub:'',points:[...pm].map(([pn,c])=>{const e=Object.entries(Object.keys(c.r).length?c.r:c.g).sort((a,b)=>b[1]-a[1]);/* types read from a real address always outrank guessed ones */if(e.length>1)mixed++;cnt[e[0][0]]=(cnt[e[0][0]]||0)+1;total++;return{name:pn,type:e[0][0]}})}));
 return{list,skipped,skipRows,guessed,total,cnt,mixed}}
let PX=null;const PX_ORDER=['AI','AO','AV','DI','DO','DV','MI','MO','MV'];
function pxHtml(){
 const legend='<div class="sv-map">System Detail Report: one System per <b>System Name</b>, points named by <b>Display Name</b> (Equipment-Point); alarm / status / fault points are DI, start-stop / open-close commands DO, analog commands and setpoints AO, run-time counters and everything else AI (guessed from the point name).<br>Point Details Report: point type is read from the <b>Point Address</b>: <code>0</code> AI &middot; <code>1</code> AO &middot; <code>2</code> AV &middot; <code>3</code> DI &middot; <code>4</code> DO &middot; <code>5</code> DV &middot; <code>13</code> MI &middot; <code>14</code> MO &middot; <code>19</code> MV</div>';
 if(!PX)return legend;
 if(PX.busy)return '<div class="sv-sum"><div class="sv-sum-h"><span>Reading '+esc(PX.busy)+'\u2026</span></div></div>'+legend;
 if(PX.err)return '<div class="sv-sum"><div class="sv-err">'+esc(PX.err)+'</div></div>'+legend;
 const chips=PX_ORDER.filter(t=>PX.cnt[t]).map(t=>'<span class="sv-chip">'+t+' <em>'+PX.cnt[t]+'</em></span>').join('');
 return '<div class="sv-sum"><div class="sv-sum-h"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg><span title="'+esc(PX.file)+'">'+esc(PX.file)+'</span></div>'
  +'<div class="sv-kpis"><div class="sv-kpi"><b>'+PX.templates+'</b><span>'+(PX.system?'Systems':'Object types')+'</span></div><div class="sv-kpi"><b>'+PX.points+'</b><span>Points</span></div></div>'
  +'<div class="sv-chips">'+chips+'</div>'
  +(PX.guessed?'<div class="sv-warn">'+PX.guessed+' row(s) have no usable object type in the Point Address (Modbus / SiPass / Camera / Life Safety / empty or incomplete addresses) \u2014 point type was guessed (Modbus: bool DI, others AI; Life Safety, SiPass and Camera: DI; anything else from the point name). Please review these.</div>':'')
  +(PX.mixed?'<div class="sv-warn">'+PX.mixed+' point(s) use different types on different assets \u2014 the most common type was used.</div>':'')
  +(PX.skipped?'<div class="sv-warn">'+PX.skipped+(PX.system?' row(s) skipped \u2014 System Name or Point was empty.':' row(s) skipped \u2014 no point type found in the address.')+(!PX.system&&PX.skipRows&&PX.skipRows.length?' <button type="button" class="b mini" id="px_skip">Download skipped rows (CSV)</button>':'')+'</div>':'')
  +(PX.dup?'<div class="sv-warn">'+PX.dup+' duplicate row(s) ignored \u2014 same Display Name already in that system.</div>':'')+'</div>'+legend}
function useTemplates(list,sample){TPL=list;SV.sample=!!sample;try{sessionStorage.removeItem('scada_tpl')}catch(_e){__dbg(_e)}try{if(!sample)sessionStorage.setItem('scada_tpl',JSON.stringify(list))}catch(e){toast('Templates loaded, but too large to keep across a page reload - re-download after reloading')}renderObjBar()}
const curTemplate=()=>TPL.find(t=>t.name==S.page.objectType);
function renderObjBar(){const b=$('#objbar');if(!b)return;b.innerHTML=`<span style="color:var(--mute)">Object Type</span><input readonly value="${esc(S.page.objectType||'')}" placeholder="none selected" id="objv"><button class="b" id="objsel">Select</button><button class="b" id="objset" title="Settings">⚙</button>`}
const _refresh=refresh;refresh=function(){_refresh();renderObjBar()};
document.addEventListener('click',ev=>{const t=ev.target;if(t.id=='objsel')dlgObjType();else if(t.id=='objset')dlgSettings('Server')});
// ---- object type picker ----
function dlgObjType(){let kind='Equipment',q='',cur=S.page.objectType||'';
 const draw=()=>{const L=TPL.filter(t=>t.kind==kind&&(t.name+t.sub).toLowerCase().includes(q));
  showDlg(`<h3>Object Type</h3><div style="display:flex;gap:14px;margin-bottom:8px">${['Equipment','Systems','Custom'].map(k=>`<label><input type="radio" name="ok" value="${k}" ${k==kind?'checked':''}> ${k}</label>`).join('')}</div>
  <input id="oq" type="search" placeholder="Search…" value="${esc(q)}" style="width:100%;padding:5px 7px;margin-bottom:6px;border:1px solid var(--line);border-radius:5px;background:var(--bg)">
  <div class="ptl"><div class="pr" style="grid-template-columns:1fr 1fr;font-weight:600;position:sticky;top:0;background:var(--panel)"><span>${kind} Type</span><span>Sub Type</span></div>${L.map(t=>`<div class="pr${t.name==cur?' sel':''}" style="grid-template-columns:1fr 1fr" data-n="${esc(t.name)}"><span>${esc(t.name)}</span><span>${esc(t.sub)}</span></div>`).join('')||'<div style="padding:8px;color:var(--mute)">No templates. Download or import them in Settings → Server.</div>'}</div>
  ${SV.sample?'<p style="color:#b45309;font-size:12px">Showing sample templates. Use Settings → Server to download or import your real ones.</p>':''}
  <div class="acts"><button class="b" id="osrv">Settings…</button><button class="b" id="onone">Clear</button><button class="b" id="ook">Select</button><button class="b" data-x="1">Cancel</button></div>`);
  box.querySelectorAll('input[name=ok]').forEach(r=>r.onchange=()=>{kind=r.value;draw()});
  const oq=$('#oq');oq.oninput=()=>{q=oq.value.toLowerCase();draw();const n=$('#oq');n.focus();n.setSelectionRange(n.value.length,n.value.length)};
  box.querySelectorAll('.pr[data-n]').forEach(r=>{r.onclick=()=>{cur=r.dataset.n;box.querySelectorAll('.pr').forEach(x=>x.classList.toggle('sel',x==r))};r.ondblclick=()=>{cur=r.dataset.n;fin()}});
  const fin=()=>{S.page.objectType=cur;commit();hideDlg();renderObjBar();toast('Object type: '+cur)};
  $('#ook').onclick=fin;$('#onone').onclick=()=>{S.page.objectType='';commit();hideDlg();renderObjBar()};$('#osrv').onclick=()=>dlgSettings('Server')};draw()}
// ---- point picker ----
/* v1.99: the property type filters (AI,AO,DI,DO,TO,Value,Binary,Text) were written for the old object types and hid AV / DV / MI / MO / MV points - most of a Point Details Report - from the picker. A filter token now also accepts its value / multistate relatives: AI/AO/Value -> AV, DI/DO/Binary/Value -> DV, AI/DI -> MI, AO/DO/TO -> MO, any numeric or binary token -> MV. */
const ptFiltOK=(filt,p)=>{if(!filt.length)return true;const has=(...a)=>a.some(x=>filt.includes(x)),c=ptCode(p);
 if(filt.includes(p.type)||filt.includes(c))return true;
 switch(c){case'AV':return has('AI','AO','Value');case'DV':return has('DI','DO','Binary','Value');case'MI':return has('AI','DI');case'MO':return has('AO','DO','TO');case'MV':return has('AI','AO','DI','DO','TO','Value','Binary');default:return false}};
function pickPoints(o,cb){const T=curTemplate(),pts=T?T.points:[],filt=(o.filter||'').split(',').map(s=>s.trim()).filter(Boolean);let q='',chosen=new Set(),cur=-1,useF=filt.length&&pts.some(p=>ptFiltOK(filt,p));
 const draw=()=>{const L=pts.map((p,i)=>({p,i})).filter(({p})=>(!useF||ptFiltOK(filt,p))&&p.name.toLowerCase().includes(q));
  showDlg(`<h3>${o.multi?'Add points':'Properties'}</h3><div class="objbar" style="border:0;padding:0 0 8px;background:none"><input id="pq" type="search" placeholder="Search points…" value="${esc(q)}">${filt.length?`<label style="white-space:nowrap"><input type="checkbox" id="pf" ${useF?'checked':''}> only ${esc(filt.join('/'))}</label>`:''}</div>
  ${T?`<div style="color:var(--mute);margin-bottom:4px;display:flex;justify-content:space-between;gap:8px"><span>Object type: <b>${esc(T.name)}</b></span><span id="pcnt">${L.length==pts.length?pts.length+' points':L.length+' of '+pts.length+' points'}${o.multi&&chosen.size?' · '+chosen.size+' selected':''}</span></div>`:`<p style="color:#b45309;margin:4px 0">No object type selected. <button class="b mini" id="pobj">Select object type…</button></p>`}
  <div class="ptl">${L.map(({p,i})=>`<div class="pr${chosen.has(i)||cur==i?' sel':''}" data-i="${i}">${o.multi?`<input type="checkbox" ${chosen.has(i)?'checked':''}>`:'<span></span>'}<span>${esc(p.name)}</span><span style="color:var(--mute)">(${esc(ptCode(p))})</span></div>`).join('')||'<div style="padding:8px;color:var(--mute)">No points.</div>'}</div>
  <div style="display:flex;gap:6px;margin-top:8px"><input id="mn" type="text" placeholder="…or type a point name" style="flex:1;padding:4px 6px;border:1px solid var(--line);border-radius:4px;background:var(--bg)"><select id="mt">${['AI','AO','AV','DI','DO','DV','MI','MO','MV','Text'].map(t=>`<option>${t}</option>`).join('')}</select><button class="b" id="madd">${o.multi?'Add':'Use'}</button></div>
  <div class="acts">${o.browse?'':'<button class="b" id="pnone">Select None</button>'}<button class="b" id="pok">${o.browse?'Close':o.multi?'Add selected':'Select'}</button><button class="b" data-x="1">Cancel</button></div>`);
  const pq=$('#pq');pq.oninput=()=>{q=pq.value.toLowerCase();draw();const n=$('#pq');n.focus();n.setSelectionRange(n.value.length,n.value.length)};
  const pf=$('#pf');if(pf)pf.onchange=()=>{useF=pf.checked;draw()};const po=$('#pobj');if(po)po.onclick=dlgObjType;
  const done=v=>{hideDlg();if(cb)cb(v)};
  box.querySelectorAll('.pr[data-i]').forEach(r=>{const i=+r.dataset.i;r.onclick=ev=>{if(o.multi){chosen.has(i)?chosen.delete(i):chosen.add(i);const cb2=r.querySelector('input');if(cb2)cb2.checked=chosen.has(i);r.classList.toggle('sel',chosen.has(i));const pc=$('#pcnt');if(pc)pc.textContent=pc.textContent.replace(/ · \d+ selected$/,'')+(chosen.size?' · '+chosen.size+' selected':'')}else{cur=i;box.querySelectorAll('.pr').forEach(x=>x.classList.toggle('sel',x==r))}};if(!o.multi)r.ondblclick=()=>done(ptMap(pts[i]))});
  $('#pok').onclick=()=>{if(o.browse)return hideDlg();if(o.multi){if(chosen.size)done([...chosen].sort((a,b)=>a-b).map(i=>ptMap(pts[i])));else hideDlg()}else if(cur>=0)done(ptMap(pts[cur]));else hideDlg()};
  const pn=$('#pnone');if(pn)pn.onclick=()=>done(null);
  $('#madd').onclick=()=>{const n=$('#mn').value.trim();if(!n)return;const p={name:n,type:$('#mt').value};done(o.multi?[p]:p)}};draw();
 /* typing works straight away: the Search box has focus when the list opens, and a key pressed anywhere else in the dialog goes to it */
 {const f=()=>{const n=$('#pq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}};f();setTimeout(f,0);
  if(!box._pqKey){box._pqKey=1;box.addEventListener('keydown',ev=>{const n=$('#pq');if(!n||!box.contains(n)||!box.querySelector('.ptl'))return;const a=document.activeElement;if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.key.length!==1)return;if(a&&a.matches&&a.matches('input[type=text],input[type=search],textarea,select'))return;ev.preventDefault();n.focus();n.value+=ev.key;n.dispatchEvent(new Event('input',{bubbles:true}))})}}}
// ---- settings dialog ----
function dlgSettings(tab0){const tabs=['Application','Server','Simulator'];
 const body={Application:()=>`<div class="f"><label>Show grid</label><input type="checkbox" id="a_grid" ${S.page.grid?'checked':''}></div><div class="f"><label>Snap to grid</label><input type="checkbox" id="a_snap" ${S.page.snap?'checked':''}></div><div class="f"><label>Grid size</label><input type="number" id="a_gs" min="2" max="100" value="${S.page.gs||10}"></div><p style="color:var(--mute);font-size:12px">Editor v${VER} · cell properties are read from CellConfiguration.xml / CellStyles.xml.</p>`,
 Server:()=>`<div class="sv-card"><div class="sv-h"><div class="sv-hl"><span class="sv-t">Server Connection</span></div><span class="sv-badge ok" id="sv_badge"${SV.sample||!TPL.length?' hidden':''}><i></i><span id="sv_bn">${TPL.length}</span> templates loaded</span></div>
 <div class="sv-grid"><label class="sv-f sv-full"><span>Server URL</span><input type="text" id="s_url" value="${esc(SV.url)}" placeholder="https://your-server.example/" autocomplete="off" spellcheck="false"></label>
 <label class="sv-f"><span>App</span><input type="text" id="s_app" value="${esc(SV.app)}" autocomplete="off"></label>
 <label class="sv-f"><span>API Key</span><span class="sv-pw"><input type="password" id="s_key" value="${esc(SV.apiKey)}" autocomplete="off" spellcheck="false"><button type="button" class="sv-eye" id="s_eye" title="Show / hide key" aria-label="Show or hide API key"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label></div>
 <div class="sv-act"><button class="b sv-primary" id="s_dl"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/></svg>Download Now</button><button type="button" class="b sv-danger" id="s_rm" title="Remove all downloaded / imported object types and points from this tab"${SV.sample||!TPL.length?' hidden':''}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14M10 11v6m4-6v6"/></svg><span>Remove</span></button><b id="s_msg" class="sv-msg ${SV.msg?(SV.ok?'ok':'err'):'info'}">${esc(SV.msg||(SV.sample?'':'Configuration Exists for this Account'))}</b></div>
 <div class="sv-lock" id="sv_lock" hidden><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>These templates were downloaded from the server, so a point sheet cannot be imported on top of them. Press <b>Remove</b> first to import a sheet instead.</span></div>
 <div class="sv-imp"><div class="sv-or"><span>or import from a sheet</span></div>
 <label class="sv-rem" style="margin:0 0 8px"><input type="checkbox" id="px_guess" ${window.__pxGuess===false?'':'checked'}> Guess the point type for Modbus / SiPass / Camera addresses (untick to skip those rows instead)</label>
 <label class="sv-drop" id="px_drop" tabindex="0"><input type="file" id="s_fx" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>
  <span class="sv-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13l4 4m0-4l-4 4"/></svg></span>
  <span class="sv-tx"><b>Import Point Details / System Detail Report</b><span>Drop an Excel (.xlsx) file here or click to browse &middot; loads object types (or systems) and their points</span></span>
  <span class="b sv-ghost">Choose file</span></label>
 <div id="px_res" class="sv-res">${pxHtml()}</div></div>
 </div>
 <details class="sv-adv"><summary>Advanced · API routes / import</summary><div class="f"><label>Custom Templates URL (optional)</label><input type="text" id="s_tu" value="${esc(SV.tplUrl)}" placeholder="{server}/api/IBMS/IBMSSCADATemplate/AllEx?apikey=..."></div><div class="f"><label>Template list route</label><input type="text" id="s_tr" value="${esc(SV.templateRoute||'/api/IBMS/IBMSSCADATemplate/AllEx')}"></div><div class="f"><label>Point list route</label><input type="text" id="s_pr" value="${esc(SV.pointRoute||'/api/IBMS/IBMSPointTemplate/All')}"></div><div class="f"><label>Systems rule (Field=Value)</label><input type="text" id="s_sr" value="${esc(SV.sysRule||'')}" placeholder="e.g. TemplateType=System"></div><div class="f"><label>API key mode</label><input type="text" id="s_hd" value="Query parameter: apikey" disabled></div>
 <div class="f"><label>Import templates JSON</label><input type="file" id="s_fi" accept=".json,application/json"></div></details>
 <div class="sv-card sv-saved"><div class="sv-h"><div class="sv-hl"><span class="sv-t">Saved Connections</span><span class="sv-sub">Saved automatically after a successful download &middot; click one to fill the fields above</span></div></div>
 <div id="sv_list" class="sv-list"></div>
 <div class="sv-foot"><label class="sv-rem"><input type="checkbox" id="sv_rem" ${connPersist()?'checked':''}> Remember on this device</label><button type="button" class="b mini" id="sv_clr">Clear all</button></div>
 <p class="sv-note">🔒 Stored only in this browser, never uploaded. Untick <b>Remember</b> on a shared computer (then they are erased when the tab closes). Downloaded templates are always erased when the tab closes.</p></div>`, 
 Simulator:()=>`<div class="f"><label>Enable</label><input type="checkbox" id="m_on" ${SIM.on?'checked':''}></div><div class="f"><label>Interval (ms)</label><input type="number" id="m_iv" min="300" step="100" value="${SIM.interval}"></div><div class="f"><label>Analog min</label><input type="number" id="m_mn" value="${SIM.min}"></div><div class="f"><label>Analog max</label><input type="number" id="m_mx" value="${SIM.max}"></div><p style="color:var(--mute);font-size:12px">When enabled, ▶ Preview animates cells and table cells bound to points with simulated values.</p>`};
 showDlg(`<h3>Settings</h3><div class="stab">${tabs.map(t=>`<button class="tab${t==tab0?' on':''}" data-st="${t}" style="flex:none;padding:6px 14px">${t}</button>`).join('')}</div>${body[tab0]()}<div class="acts"><button class="b" data-x="1">Close</button></div>`);
 box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{grab(tab0);dlgSettings(b.dataset.st)});
 const setMsg=(m,ok)=>{SV.msg=m;SV.ok=ok;const el=$('#s_msg');if(el){el.textContent=m;el.classList.remove('ok','err','info');el.classList.add(m?(ok?'ok':'err'):'info')}};
 const field=(id)=>box.querySelector('#'+id);
 const val=(id,fallback='')=>{const el=field(id);return el&&'value' in el?el.value:fallback};
 const checked=(id,fallback=false)=>{const el=field(id);return el&&'checked' in el?el.checked:fallback};
 function grab(t){
  if(t=='Application'){S.page.grid=checked('a_grid',S.page.grid);S.page.snap=checked('a_snap',S.page.snap);S.page.gs=Math.max(2,+val('a_gs',S.page.gs)||10);commit();renderCanvas()}
  else if(t=='Server'){
   SV.apiKey=val('s_key',SV.apiKey);SV.app=val('s_app',SV.app||'IBMS');SV.url=val('s_url',SV.url).trim();SV.tplUrl=val('s_tu',SV.tplUrl).trim();SV.templateRoute=val('s_tr',SV.templateRoute||'/api/IBMS/IBMSSCADATemplate/AllEx').trim();SV.pointRoute=val('s_pr',SV.pointRoute||'/api/IBMS/IBMSPointTemplate/All').trim();SV.hdr=val('s_hd',SV.hdr||'X-API-Key').trim()||'X-API-Key';SV.sysRule=val('s_sr',SV.sysRule||'').trim();saveSV()
  } else {SIM.on=checked('m_on',SIM.on);SIM.interval=+val('m_iv',SIM.interval)||1500;SIM.min=+val('m_mn',SIM.min)||0;SIM.max=+val('m_mx',SIM.max)||100}
 }
 box.onchange=()=>{if(box.querySelector('[data-st]'))grab(tab0)};
 const makeApiUrl=(base,path,params={})=>{const clean=String(path||'').trim();const u=new URL(/^https?:\/\//i.test(clean)?clean:(base.replace(/\/+$/,'')+'/'+clean.replace(/^\/+/,'')));Object.entries(params).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='')u.searchParams.set(k,String(v))});return u.toString()};
 // This iViva API uses an apikey query parameter (as in the working React example), not X-API-Key.
 const apiHeaders=()=>({'Accept':'application/json'});
 const apiParams=(extra={})=>({apikey:SV.apiKey,'__format__':'json',max:100,last:0,...extra});
 const DLS={reqs:0,bytes:0,t0:0,last:0};
 const fetchJson=async(url)=>{let r;DLS.reqs++;try{r=await fetch(url,{method:'GET',headers:apiHeaders(),mode:'cors',credentials:'omit'});}catch(e){throw new Error('Network/CORS error while requesting '+url+'. Check the server CORS policy and browser Network tab. '+e.message)}const ct=r.headers.get('content-type')||'';let body;if(r.body&&r.body.getReader){const rd=r.body.getReader(),dc=new TextDecoder(),ps=[];for(;;){const q=await rd.read();if(q.done)break;DLS.bytes+=q.value.length;ps.push(dc.decode(q.value,{stream:true}));const now=performance.now();if(now-DLS.last>150){DLS.last=now;setMsg('Downloading\u2026 '+(DLS.bytes/1048576).toFixed(1)+' MB \u00b7 '+Math.round((now-DLS.t0)/1000)+' s',true)}}ps.push(dc.decode());body=ps.join('')}else body=await r.text();if(!r.ok){const detail=body?body.slice(0,700).replace(/\s+/g,' ').trim():'(empty response body)';let hint=r.status===404?' The server could not find this route. Confirm the exact API path/context prefix in the working IBMS application or Swagger; do not guess /api/.':r.status===401||r.status===403?' Check the API key, authentication header name, and account permissions.':'';throw new Error('HTTP '+r.status+' '+r.statusText+' from '+url+'.'+hint+' Server response: '+detail)}if(ct&&!/json/i.test(ct)&&!/^\s*[\[{]/.test(body))throw new Error('Expected JSON but server returned '+ct+' from '+url+'. Response: '+body.slice(0,400));try{return JSON.parse(body)}catch(e){throw new Error('Invalid JSON from '+url+'. Response: '+body.slice(0,500))}};
 const rowsOf=x=>Array.isArray(x)?x:(x&&[x.data,x.Data,x.items,x.Items,x.value,x.Value,x.results,x.Results,x.templates,x.Templates].find(Array.isArray))||[];
 const keyOf=r=>{const k=Object.keys(r).find(k=>/key$/i.test(k)&&Number.isFinite(Number(r[k])));return k?Number(r[k]):NaN};
 // Download ALL rows (no 100-row cap): ask for a big page, then keep paging until a page adds nothing new.
 const fetchAll=async(base,route,extra={})=>{
  const PAGE=100000,all=[],seen=new Set();let mode='offset',last=0;
  const add=rows=>{let n=0;for(const r of rows){const id=JSON.stringify(r);if(!seen.has(id)){seen.add(id);all.push(r);n++}}return n};
  let rows=rowsOf(await fetchJson(makeApiUrl(base,route,apiParams({...extra,max:PAGE,last:0}))));
  if(!add(rows))return all;
  // A server page-size limit is always a round number (10, 20, 25, 50, 100 ... 1000). Any other row count means the response was complete - no extra request needed.
  if(rows.length%25!==0&&![10,20].includes(rows.length))return all;
  const cap=rows.length;
  // Cheap check: ask for ONE row after what we already have. Nothing new -> everything was in the first response.
  const probe=async v=>{const rr=rowsOf(await fetchJson(makeApiUrl(base,route,apiParams({...extra,max:1,last:v}))));return{more:rr.some(r=>!seen.has(JSON.stringify(r))),ignored:rr.length>1}};
  let pr=await probe(all.length);
  if(!pr.more){
   if(pr.ignored)return all; // server returned many rows for max=1: it ignores paging, so the first response was everything
   const ks=rows.map(keyOf).filter(Number.isFinite);
   if(!ks.length)return all;
   pr=await probe(Math.max(...ks));if(!pr.more)return all;
   mode='key';
  }
  for(let g=0;g<500;g++){
   let n=0,prev=rows;
   const tryLast=async v=>{rows=rowsOf(await fetchJson(makeApiUrl(base,route,apiParams({...extra,max:PAGE,last:v}))));return rows.length?add(rows):0};
   if(mode=='offset'){n=await tryLast(all.length);if(!n){const ks=prev.map(keyOf).filter(Number.isFinite);if(ks.length){n=await tryLast(Math.max(...ks));if(n)mode='key'}}}
   else{const ks=prev.map(keyOf).filter(Number.isFinite);if(!ks.length)break;n=await tryLast(Math.max(...ks))}
   if(!n||rows.length<cap)break;
  }
  return all};
 const typeName=v=>({0:'AI',1:'AO',2:'AV',3:'DI',4:'DO',5:'DV',13:'MI',14:'MO',19:'MV'}[Number(v)]||String(v||'AI'));
 const downloadExeStyle=async(base)=>{
  const app='/api/'+encodeURIComponent(SV.app||'IBMS')+'/';
  const hide=e=>String(e&&e.message||e).replace(/(apikey=)[^&\s"']*/gi,'$1***').slice(0,300);
  const pick=(r,names)=>{for(const n of names){const k=Object.keys(r).find(k=>k.toLowerCase()===n);if(k&&r[k]!==null&&String(r[k]).trim())return String(r[k]).trim()}return''};
  const notes=[];const failed=[];
  const reason=e=>{const m=String(e&&e.message||e);if(/HTTP 40[13]/.test(m))return'access denied';if(/HTTP 404/.test(m))return'not found';if(/HTTP 5\d\d/.test(m))return'server error';if(/Network\/CORS/.test(m))return'connection error';return'unexpected response'};
  // Systems are grouped by their key, so two systems with the same name stay separate.
  const group=(rows,field,keyField,kind)=>{
   const m=new Map();
   rows.forEach(r=>{const n=String(r[field]||'').trim(),id=(keyField&&r[keyField])||n;if(!id)return;
    if(!m.has(id))m.set(id,{kind,name:n||kind+' '+id,sub:'',points:[],key:String(id)});
    if(r.PointName)m.get(id).points.push({name:String(r.PointName),type:typeName(r.DataType)})});
   return [...m.values()];
  };
  setMsg('Retrieving equipment points\u2026',true);
  const eq=await fetchAll(base,app+'RTEditorDownloadEquipmentPointData');
  if(!eq.length)throw new Error('RTEditorDownloadEquipmentPointData: Result is empty');
  setMsg('Retrieving system points\u2026',true);
  let sys=[];
  try{sys=await fetchAll(base,app+'RTEditorDownloadSystemPointData')}catch(e){notes.push('System point data could not be retrieved ('+reason(e)+').')}
  const systems=group(sys,'SystemName','SystemKey','Systems');
  // The point service cannot return a system that has no points, so compare with the system list.
  try{
   setMsg('Verifying the system list\u2026',true);
   let list=[];
   if(SV.noCountV5!==base+app){try{list=await fetchAll(base,app+'IBMSMonitorPageConfiguration/AllSystemPointAndEquipmentCountV5')}catch(e){if(/HTTP 40[13]/.test(String(e&&e.message)))SV.noCountV5=base+app}}
   if(!list.length)list=await fetchAll(base,SV.systemRoute||app+'IBMSMonitorPageConfiguration/All');
   const have=new Map();systems.forEach(t=>have.set(t.name,(have.get(t.name)||0)+1));
   const seen=new Set();
   for(const r of list){
    const key=pick(r,['mpconfigkey']),name=pick(r,['configurationname','systemname','monitorpagename','name','title']);
    if(key){if(seen.has(key))continue;seen.add(key)}
    if(!name)continue;
    if(have.get(name)>0){have.set(name,have.get(name)-1);continue}
    const t={kind:'Systems',name,sub:'',points:[],key};systems.push(t);
    if(!sys.length&&key){
     try{const rows=await fetchAll(base,app+'IBMSMonitorPage/SystemPointsV5',{MPConfigKey:key,AssetGroupKey:0});
      t.points=rows.map(p=>({name:pick(p,['pointname','systempointname','displayname','name','pointid']),type:typeName(pick(p,['datatype','pointtype','pointdatatype']))})).filter(p=>p.name)}
     catch(e){failed.push({name,why:reason(e)})}
    }
   }
  }catch(e){notes.push('The system list could not be retrieved ('+reason(e)+').')}
  // Object type names must be unique in the picker.
  const count=new Map();systems.forEach(t=>count.set(t.name,(count.get(t.name)||0)+1));
  systems.forEach(t=>{if(count.get(t.name)>1&&t.key)t.name+=' ('+t.key+')'});
  const empty=Math.max(0,systems.filter(t=>!t.points.length).length-failed.length);
  if(empty)notes.push('No points are configured for '+empty+(empty>1?' systems.':' system.'));
  if(failed.length){const why=[...new Set(failed.map(f=>f.why))];notes.unshift('Points unavailable for '+failed.length+(failed.length>1?' systems':' system')+'.')}
  // Templates that exist on the server but have no points are not returned by the point service, so count them.
  try{setMsg('Checking for templates without points\u2026',true);
   const eqGroups=group(eq,'AssetType',null,'Equipment');
   const have=new Set([...eqGroups,...systems].map(t=>t.name.trim().toLowerCase()));
   const all=await fetchAll(base,SV.templateRoute||app+'IBMSSCADATemplate/AllEx');
   const miss={Equipment:new Set(),Systems:new Set()};
   all.forEach(t=>{const n=String(t.SCADATemplateName??t.scadaTemplateName??t.TemplateName??t.templateName??t.Name??t.name??'').trim();
    if(n&&!have.has(n.toLowerCase())){const k=kindOf(t)=='Systems'?'Systems':'Equipment';miss[k].add(n.toLowerCase())}});
   const parts=[];if(miss.Equipment.size)parts.push(miss.Equipment.size+' equipment');if(miss.Systems.size)parts.push(miss.Systems.size+(miss.Systems.size>1?' systems':' system'));
   if(parts.length)notes.unshift('Skipped (no points): '+parts.join(', ')+'.');
  }catch(e){__dbg(e)}
  window.__sysNote=notes.length?' '+[...new Set(notes)].slice(0,3).join(' '):'';
  const out=[...group(eq,'AssetType',null,'Equipment'),...systems];out.forEach(t=>delete t.key);
  return out;
 };
 
const downloadBuiltIn=async(base)=>{
  const templateUrl=makeApiUrl(base,SV.templateRoute||'/api/IBMS/IBMSSCADATemplate/AllEx',apiParams());
  // Start the bulk points request at the same time as the template list (they are independent).
  const bulkP=/\{key\}/i.test(SV.pointRoute||'')?Promise.resolve(null):fetchAll(base,SV.pointRoute||'/api/IBMS/IBMSPointTemplate/All').catch(()=>null);
  const master=await fetchAll(base,SV.templateRoute||'/api/IBMS/IBMSSCADATemplate/AllEx');window.__tplKeys=master[0]?Object.keys(master[0]):[];
  window.__tplKinds={};master.forEach(t=>Object.entries(t).forEach(([k,v])=>{if(/type|kind|categ|class|group|system|custom/i.test(k)&&['string','number','boolean'].includes(typeof v)){const a=window.__tplKinds[k]=window.__tplKinds[k]||new Set();if(a.size<8)a.add(String(v))}}));
  if(!master.length)throw new Error('No SCADA templates returned by '+templateUrl+'. Check the route and API response.');

  // Fetch point lists concurrently instead of waiting for every template one by one.
  // Keep concurrency moderate so the iViva server is not flooded with requests.
  const concurrency=16;
  // Fast path: one request for ALL points, grouped by SCADATemplateKey. Falls back to per-template requests if unsupported.
  let bulk=null;
  if(!/\{key\}/i.test(SV.pointRoute||'')){
   try{setMsg('Retrieving all points\u2026',true);
    const allPts=await bulkP;if(!allPts)throw new Error('bulk unavailable');
    const kf=allPts[0]&&Object.keys(allPts[0]).find(k=>/^scadatemplatekey$/i.test(k));
    if(kf){bulk=new Map();allPts.forEach(p=>{const k=String(p[kf]);if(!bulk.has(k))bulk.set(k,[]);bulk.get(k).push(p)})}
   }catch(e){bulk=null}
  }
  let done=0;
  const result=new Array(master.length);
  let nextIndex=0;
  const loadOne=async(t,index)=>{
   const key=t.SCADATemplateKey??t.scadaTemplateKey??t.TemplateKey??t.templateKey??t.Key??t.key;
   const name=t.SCADATemplateName??t.scadaTemplateName??t.TemplateName??t.templateName??t.Name??t.name??'';
   if(!name)return null;
   let points=[];
   if(key!==undefined&&key!==null){
    const rawRoute=SV.pointRoute||'/api/IBMS/IBMSPointTemplate/All',hasKeyPlaceholder=/\{key\}/i.test(rawRoute);
    const route=rawRoute.replace(/\{key\}/gi,encodeURIComponent(key));
    points=((bulk&&bulk.get(String(key)))||await fetchAll(base,route,hasKeyPlaceholder?{}:{SCADATemplateKey:key})).map(p=>({name:p.PointTemplateName??p.pointTemplateName??p.Name??p.name??'',type:typeName(p.DataType??p.dataType??p.PointType??p.pointType)})).filter(p=>p.name);
   }
   return {kind:kindOf(t),name:String(name),sub:String(t.Description??t.description??t.SubType??t.subType??''),points};
  };
  const worker=async()=>{
   while(true){
    const index=nextIndex++;
    if(index>=master.length)return;
    result[index]=await loadOne(master[index],index);done++;if(done%10==0||done==master.length)setMsg('Processing templates '+done+' of '+master.length+'\u2026',true);
   }
  };
  await Promise.all(Array.from({length:Math.min(concurrency,master.length)},()=>worker()));
  const out=result.filter(x=>x&&x.name);
  // Systems come from IBMSMonitorPageConfiguration. A failure here must not lose the equipment templates.
  window.__sysNote='';
  try{setMsg('Loading systems\u2026',true);
   const rows=await fetchAll(base,SV.systemRoute||'/api/IBMS/IBMSMonitorPageConfiguration/All');
   const pick=(r,names)=>{for(const n of names){const k=Object.keys(r).find(k=>k.toLowerCase()===n);if(k&&typeof r[k]==='string'&&r[k].trim())return r[k].trim()}return''};
   const seen=new Set();let added=0;
   rows.forEach(r=>{const name=pick(r,['systemname','system','monitorpagename','pagename','displayname','title','name','menuname']);
    if(!name||seen.has(name.toLowerCase()))return;seen.add(name.toLowerCase());added++;
    out.push({kind:'Systems',name,sub:pick(r,['description','systemtype','category']),points:[]})});
   if(rows.length&&!added)window.__sysNote=' System names could not be identified in the server response.';
   else if(!rows.length)window.__sysNote=' No systems were returned by the server.';
  }catch(e){window.__sysNote=' The systems list could not be loaded. Please verify the server settings and API key.'}
  return out;
 };
 if(tab0=='Server'){
  const dlFriendly=e=>{const raw=String(e&&e.message||e||''),h=raw.match(/HTTP (\d{3})/);let m,ref='';
   if(/Network\/CORS/i.test(raw)){m='Unable to reach the server. Please check the server address and your network connection, then try again. If the problem continues, contact your system administrator.';ref='Network'}
   else if(h){const c=+h[1];ref='HTTP '+c;
    if(c===401||c===403)m='Access denied. The API key is missing, invalid or does not have the required permission. Please verify it and try again.';
    else if(c===404)m='The requested service was not found on the server. Please verify the Server URL and Application name.';
    else if(c===408||c===504)m='The server took too long to respond. Please try again in a moment.';
    else if(c>=500)m='The server encountered an error while processing the request. Please try again shortly or contact your system administrator.';
    else m='The server could not complete the request. Please verify your settings and try again.'}
   else if(/Expected JSON|Invalid JSON/i.test(raw)){m='The server returned an unexpected response. Please verify the Server URL and API route.';ref='Invalid response'}
   else if(/No (SCADA|valid) templates|Result is empty/i.test(raw)){m='No templates were found for this account. Please verify the API key and Application name.';ref='No data'}
   else m='The download could not be completed. Please check your settings and try again.';
   return m+(ref?' (Ref: '+ref+')':'')};
  const dl=field('s_dl');if(dl)dl.onclick=async()=>{
   grab('Server');const base=SV.url.replace(/\/+$/,'');
   if(!/^https?:\/\//i.test(base))return setMsg('Invalid server address. Please enter a URL that begins with http:// or https://.',false);
   DLS.reqs=0;DLS.bytes=0;DLS.last=0;DLS.t0=performance.now();setMsg('Connecting to the IBMS server\u2026',true);
   try{
    let L;
    if(SV.tplUrl){const url=SV.tplUrl.replace(/\{server\}/gi,base).replace(/\{app\}/gi,encodeURIComponent(SV.app));const raw=await fetchJson(url);L=normalizeTemplates(raw)}
    else L=await downloadExeStyle(base);
    if(!L.length)throw new Error('No valid templates found. Verify IBMSSCADATemplate/AllEx and IBMSPointTemplate/All routes and their JSON field names.');
    TPL=[];PX=null;try{sessionStorage.removeItem('scada_tpl')}catch(_e){__dbg(_e)}useTemplates(L,false);SV.tplSrc='server';saveSV();if(S.page.objectType&&!L.some(t=>t.name==S.page.objectType)){S.page.objectType='';commit()}renderObjBar();pxDraw();syncTpl();connsAdd();renderSaved();const c=k=>L.filter(x=>x.kind==k).length;setMsg('Download complete: '+L.length+' templates loaded ('+c('Equipment')+' equipment, '+c('Systems')+' systems) in '+((performance.now()-DLS.t0)/1000).toFixed(1)+' s.'+(window.__sysNote||''),true);toast('Download complete: '+L.length+' templates loaded');
   }catch(err){const m=String(err&&err.message||err).replace(/(apikey=)[^&\s"']*/gi,'$1***');console.error('[SCADA IBMS download]',m);setMsg('Download failed. '+dlFriendly(err),false)}
  };
  const eye=field('s_eye');if(eye)eye.onclick=()=>{const k=field('s_key');if(k)k.type=k.type==='password'?'text':'password'};
  const renderSaved=()=>{const el=field('sv_list');if(!el)return;const a=connsLoad();
   el.innerHTML=a.length?a.map(c=>`<div class="sv-item" data-cid="${esc(c.id)}" tabindex="0" role="button" title="Click to fill the fields"><span class="sv-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/></svg></span><span class="sv-tx"><b>${esc(connHost(c.url))}</b><span>${esc(c.url)}</span><em>App: ${esc(c.app)} &middot; Key ${esc(connMask(c.apiKey))} &middot; ${esc(connAgo(c.t))}</em></span><button type="button" class="sv-x" data-del="${esc(c.id)}" title="Remove" aria-label="Remove saved connection">\u00d7</button></div>`).join(''):'<div class="sv-empty">No saved connections yet. Enter the details above and press <b>Download Now</b> \u2014 they will appear here.</div>'};
  const fillConn=id=>{const c=connsLoad().find(x=>x.id===id);if(!c)return;const set=(i,v)=>{const el=field(i);if(el)el.value=v};set('s_url',c.url);set('s_app',c.app);set('s_key',c.apiKey);grab('Server');setMsg('Saved connection applied. Select Download Now to continue.',true);toast('Connection filled');box.querySelectorAll('.sv-item').forEach(n=>n.classList.toggle('on',n.dataset.cid===id))};
  const sl=field('sv_list');if(sl){sl.onclick=ev=>{const d=ev.target.closest('[data-del]');if(d){ev.stopPropagation();connsWrite(connsLoad().filter(x=>x.id!==d.dataset.del));renderSaved();return}const it=ev.target.closest('[data-cid]');if(it)fillConn(it.dataset.cid)};sl.onkeydown=ev=>{if(ev.key!=='Enter'&&ev.key!==' ')return;const it=ev.target.closest&&ev.target.closest('[data-cid]');if(it&&ev.target===it){ev.preventDefault();fillConn(it.dataset.cid)}}}
  const rem=field('sv_rem');if(rem)rem.onchange=()=>{connsSetPersist(rem.checked);renderSaved();toast(rem.checked?'Connections will be remembered on this device':'Connections kept for this tab only')};
  const clr=field('sv_clr');if(clr)clr.onclick=()=>{if(!connsLoad().length)return;if(clr.dataset.sure){connsWrite([]);delete clr.dataset.sure;clr.textContent='Clear all';renderSaved()}else{clr.dataset.sure=1;clr.textContent='Click again to confirm';setTimeout(()=>{if(clr.isConnected){delete clr.dataset.sure;clr.textContent='Clear all'}},3000)}};
  renderSaved();
  const isLoaded=()=>!!TPL.length&&!SV.sample,fromServer=()=>isLoaded()&&SV.tplSrc==='server';
  const syncTpl=()=>{const has=isLoaded(),lock=fromServer(),bn=field('sv_bn'),bg=field('sv_badge'),rm=field('s_rm'),fx0=field('s_fx'),dz0=field('px_drop'),lk=field('sv_lock');if(bn)bn.textContent=TPL.length;if(bg)bg.hidden=!has;if(rm)rm.hidden=!has;if(fx0)fx0.disabled=lock;if(dz0){dz0.classList.toggle('locked',lock);dz0.title=lock?'Downloaded from the server - remove the templates first':''}if(lk)lk.hidden=!lock};
  const fx=field('s_fx'),px=field('px_res'),dz=field('px_drop');
  const pxDraw=()=>{if(px)px.innerHTML=pxHtml()};
  const gk=field('px_guess');if(gk)gk.onchange=()=>{window.__pxGuess=gk.checked};
  if(px)px.onclick=ev=>{if(ev.target.id!=='px_skip'||!PX||!PX.skipRows)return;const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',csv='\ufeff'+['Asset ID,Equipment Template,Point Template,Point Address'].concat(PX.skipRows.map(r=>r.map(q).join(','))).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='skipped-rows.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
  const doSheet=async f=>{if(!f||fromServer())return;
   if(!/\.xlsx$/i.test(f.name)){PX={err:'Please choose an Excel (.xlsx) file.'};return pxDraw()}
   PX={busy:f.name};pxDraw();if(dz)dz.classList.add('busy');
   try{
    const rows0=await readXlsxRows(await f.arrayBuffer()),r=isSystemSheet(rows0)?templatesFromSystemSheet(rows0):templatesFromPointSheet(rows0,{guess:window.__pxGuess!==false});
    if(!r.list.length)throw new Error(r.system?'No usable rows found in the System Detail Report.':'No usable points found - the Point Address column could not be read.');
    if(!r.system)r.list.forEach(t=>{const o=TPL.find(z=>z.name===t.name);if(o){t.kind=o.kind;t.sub=o.sub}});
    const names=new Set(r.list.map(t=>t.name));useTemplates(TPL.filter(t=>!names.has(t.name)).concat(r.list),false);
    PX={file:f.name,templates:r.list.length,points:r.total,cnt:r.cnt,mixed:r.mixed,skipped:r.skipped,skipRows:r.skipRows||[],guessed:r.guessed,dup:r.dup,system:!!r.system};
    SV.tplSrc='sheet';saveSV();syncTpl();
    toast(r.list.length+(r.system?' system(s) imported from sheet':' object types imported from sheet'))}
   catch(err){PX={err:'Import failed: '+err.message}}
   finally{if(dz)dz.classList.remove('busy');if(fx)fx.value='';pxDraw()}};
  if(fx)fx.onchange=ev=>doSheet(ev.target.files&&ev.target.files[0]);
  if(dz){dz.onkeydown=ev=>{if(!fromServer()&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();fx&&fx.click()}};
   ['dragenter','dragover'].forEach(n=>dz.addEventListener(n,ev=>{ev.preventDefault();if(!fromServer())dz.classList.add('over')}));
   ['dragleave','drop'].forEach(n=>dz.addEventListener(n,ev=>{ev.preventDefault();dz.classList.remove('over')}));
   dz.addEventListener('drop',ev=>doSheet(ev.dataTransfer&&ev.dataTransfer.files&&ev.dataTransfer.files[0]))}
  const rmb=field('s_rm');
  if(rmb)rmb.onclick=()=>{
   if(!rmb.dataset.sure){rmb.dataset.sure=1;rmb.classList.add('sure');rmb.querySelector('span').textContent='Click again to confirm';
    setTimeout(()=>{if(rmb.isConnected&&rmb.dataset.sure){delete rmb.dataset.sure;rmb.classList.remove('sure');rmb.querySelector('span').textContent='Remove'}},3000);return}
   const n=TPL.length;delete rmb.dataset.sure;rmb.classList.remove('sure');rmb.querySelector('span').textContent='Remove';
   TPL=[];SV.sample=true;SV.tplSrc='';saveSV();try{sessionStorage.removeItem('scada_tpl')}catch(_e){__dbg(_e)}
   if(S.page.objectType){S.page.objectType='';commit()} // same as choosing "None" in the Object Type picker
   PX=null;pxDraw();renderObjBar();syncTpl();setMsg('Templates removed. '+n+' templates were cleared and the Object Type has been reset.',true);toast('Templates removed')};
  syncTpl();
  const fi=field('s_fi');if(fi)fi.onchange=async ev=>{const f=ev.target.files&&ev.target.files[0];if(!f)return;try{const L=normalizeTemplates(JSON.parse(await f.text()));if(!L.length)throw new Error('no templates found');useTemplates(L,false);SV.tplSrc='json';saveSV();PX=null;pxDraw();syncTpl();setMsg('Import complete. '+L.length+' templates loaded successfully.',true);toast('Import complete \u2014 '+L.length+' templates loaded')}catch(err){console.error('[SCADA template import]',err);setMsg('Import failed. The selected file is not a valid template file. Please choose a valid JSON or XML template export.',false)}};
  }}
Object.assign(CMD,{setg:()=>dlgSettings('Server'),objt:dlgObjType,pts:()=>pickPoints({browse:true})});



/* ---- next script block ---- */
;

// ---- property panel additions ----
const PAL=['#2563eb','#f59e0b','#16a34a','#dc2626','#8b5cf6','#0891b2','#db2777','#65a30d'];
function chartSeries(p){const s=Array.isArray(p.series)&&p.series.length?p.series:[0,1,2].map(i=>({color:PAL[i],legend:'Series '+(i+1),pt:null}));return s.map((x,i)=>({...x,color:x.color||PAL[i%PAL.length],legend:x.legend||(x.pt?x.pt.name:'Series '+(i+1))}))}
/* Chart: driven by the points mapped under "Data points" (series). Preview shows the same chart live.
   - Line/Area (and mixed charts): trend of the last N samples of every mapped point (time axis)
   - Bar (all series "bar"): one bar per mapped point = its current value
   - Pie: one slice per mapped point = its current value
   - No point mapped yet: faint sample shape so a new chart is not blank */
function serVals(q,n){const pt=q&&q.pt;if(!pt||(preview&&window.pvInTpl&&!window.pvInTpl(pt)))return null;const t=SIM.tick,o=[];
 try{for(let j=n-1;j>=0;j--){SIM.tick=t-j;let v=simValue(pt);v=typeof v==='number'?v:parseFloat(v);o.push(Number.isFinite(v)?v:null)}}finally{SIM.tick=t}return o}
function fmtV(v,q){if(v==null)return'';const pt=q&&q.pt;if(pt&&isDig(pt.type))return v?'On':'Off';const u=window.pvUnit&&pt?window.pvUnit(pt.name):'';return(Math.abs(v)>=100?Math.round(v):+(+v).toFixed(1))+(u?' '+u:'')}
function chart(e,p,kind){const w=e.w,h=e.h,bg=p.background||'#fff',ax=p['axis-color']||'#374151',ser=chartSeries(p),leg=p['legend-visibility']||'Inline';
 const hasPt=ser.some(q=>q.pt),N=12,showV=!!preview&&hasPt,step=Math.max(.3,(+SIM.interval||1500)/1000);
 const V=(k,i)=>Math.max(3,Math.min(98,Math.round(45+32*Math.sin(k*1.9+i*1.2))));
 const hist=ser.map((q,k)=>hasPt?serVals(q,N):[...Array(N).keys()].map(i=>V(k,i*.45)));
 const cur=hist.map(a=>a?a[N-1]:null);
 const labs=ser.map((q,k)=>q.legend+(showV&&cur[k]!=null?': '+fmtV(cur[k],q):''));
 const tH=p.title?(+p['title-font-size']||14)+14:8;let s='';
 const lw=(x,k)=>labs[k].length*5.6+24;let rows=1,cx=0;if(leg=='Inline'){ser.forEach((x,k)=>{if(cx+lw(x,k)>w-20&&cx>0){rows++;cx=0}cx+=lw(x,k)})}else rows=0;
 const rot=+p['x-axis-label-rotation']||0,xt=p['x-axis-title'],yt=p['y-axis-title'],xfs=+p['x-axis-font-size']||11,yfs=+p['y-axis-font-size']||11;
 const mt=tH+rows*15+(rows?4:6),ml=38+(yt?yfs+6:0),mb=30+(xt?xfs+6:0)+(rot?(Math.abs(rot)>=80?26:12):0),mr=12,pw=w-ml-mr,ph=h-mt-mb;
 const tipc=esc(p['tip-color']||'#111827');
 s+=`<rect width="${w}" height="${h}" fill="${esc(bg)}" stroke="${esc(p.border_color||'#9ca3af')}" stroke-width="${+p.border_thickness||0}"/>`;
 if(p.title)s+=`<text x="${w/2}" y="${(+p['title-font-size']||14)+4}" text-anchor="middle" font-size="${+p['title-font-size']||14}" font-weight="600" fill="${esc(ax)}">${esc(p.title)}</text>`;
 if(leg=='Inline'){let x=8,y=tH+8;ser.forEach((q,k)=>{if(x+lw(q,k)>w-12&&x>8){x=8;y+=15}s+=`<rect x="${x}" y="${y-8}" width="9" height="9" fill="${esc(q.color)}"/><text x="${x+13}" y="${y}" font-size="10" fill="${esc(p['legend-title-color']||ax)}">${esc(labs[k])}</text>`;x+=lw(q,k)})}
 const note=hasPt?'':(()=>{const t=w<260?'No points mapped':'No points mapped (see Data points)',pw2=Math.min(w-8,t.length*5.6+18),cy=mt+(h-mt-mb)/2;return`<g pointer-events="none"><rect x="${(w-pw2)/2}" y="${cy-9}" width="${pw2}" height="18" rx="9" fill="${esc(bg)}" fill-opacity=".92" stroke="${esc(ax)}" stroke-opacity=".35"/><text x="${w/2}" y="${cy+3.5}" text-anchor="middle" font-size="10.5" font-style="italic" fill="${esc(ax)}" opacity=".8">${t}</text></g>`})();
 if(kind=='pie'){let vals,cs;
  if(hasPt){vals=ser.map((q,k)=>Math.max(0,cur[k]||0));cs=ser.map(q=>q.color)}else{vals=ser.length>1?ser.map((x,k)=>20+(k*17)%30):[35,25,20,12,8];cs=ser.length>1?ser.map(x=>x.color):PAL}
  const tot=sum(vals),r=Math.max(10,Math.min(w-20,h-mt-10)/2),ccx=w/2,ccy=mt+(h-mt)/2;let a=0;
  if(tot<=0)s+=`<circle cx="${ccx}" cy="${ccy}" r="${r}" fill="none" stroke="${esc(p['y-axis-grid-color']||'#e5e7eb')}" stroke-width="${Math.max(6,r*.35)}"/>`;
  else vals.forEach((v,i)=>{if(v<=0)return;const a1=a+v/tot*360,ti=`data-tip="${esc((ser[i]?ser[i].legend:'')+': '+(hasPt?fmtV(cur[i],ser[i]):v)+' ('+Math.round(v/tot*100)+'%)')}"`;
   s+=(v>=tot-1e-9?`<circle cx="${ccx}" cy="${ccy}" r="${r}" fill="${esc(cs[i%cs.length])}" ${ti}/>`:`<path d="${sector(ccx,ccy,r,a,Math.min(a1,a+359.99))}" fill="${esc(cs[i%cs.length])}" stroke="${esc(bg)}" ${ti}/>`);
   if(v/tot>.08){const m=(a+a1)/2*Math.PI/180;s+=`<text x="${ccx+Math.sin(m)*r*.62}" y="${ccy-Math.cos(m)*r*.62+4}" text-anchor="middle" font-size="10" font-weight="600" fill="#fff" pointer-events="none">${Math.round(v/tot*100)}%</text>`}a=a1});
  return`<svg viewBox="0 0 ${w} ${h}" data-tipc="${tipc}">${s}${note}</svg>`}
 const NV=(v,d)=>(v===undefined||v===null||v===''||!Number.isFinite(+v))?d:+v;
 let lo=Infinity,hi=-Infinity;
 if(hasPt)ser.forEach((q,k)=>{if(!hist[k])return;if(isDig(q.pt.type)){lo=Math.min(lo,0);hi=Math.max(hi,1)}else{const r=window.pvRange?window.pvRange(q.pt):null;lo=Math.min(lo,r?r.min:SIM.min);hi=Math.max(hi,r?r.max:SIM.max)}hist[k].forEach(v=>{if(v!=null){lo=Math.min(lo,v);hi=Math.max(hi,v)}})});
 if(!Number.isFinite(lo)||!Number.isFinite(hi)){lo=0;hi=100}
 const mn=NV(p['y-axis-min-value'],lo),mx=(v=>v>mn?v:mn+1)(NV(p['y-axis-max-value'],hi)),Y=v=>mt+ph-(Math.min(mx,Math.max(mn,v))-mn)/(mx-mn)*ph;
 const fT=v=>(mx-mn)>=20?Math.round(v):+(+v).toFixed((mx-mn)>=5?1:2);
 const types=ser.map(()=>kind),cat=kind=='bar',M=cat?ser.length:N,X=i=>ml+(i+.5)*pw/Math.max(1,M);
 for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4,y=mt+ph-(v-mn)/(mx-mn)*ph;s+=`<line x1="${ml}" x2="${w-mr}" y1="${y}" y2="${y}" stroke="${esc(p['y-axis-grid-color']||'#e5e7eb')}" stroke-width="${p['y-axis-grid-thickness']??1}"/><text x="${ml-5}" y="${y+4}" text-anchor="end" font-size="${+p['y-axis-label-font-size']||11}" fill="${esc(p['y-axis-color']||ax)}">${fT(v)}</text>`}
 const xl=i=>{if(cat){const mc=Math.max(3,Math.floor(pw/Math.max(1,M)/5.5)),t=ser[i].legend;return t.length>mc?t.slice(0,mc-1)+'…':t}
  const ago=(N-1-i)*step;if((N-1-i)%3)return'';return ago===0?'now':'-'+(+ago.toFixed(1))+'s'};
 for(let i=0;i<M;i++){if(+p['x-axis-grid-thickness'])s+=`<line x1="${X(i)}" x2="${X(i)}" y1="${mt}" y2="${mt+ph}" stroke="${esc(p['x-axis-grid-color']||'#e5e7eb')}" stroke-width="${p['x-axis-grid-thickness']}"/>`;
  const L=xl(i);if(L)s+=`<text x="${X(i)}" y="${mt+ph+16}" text-anchor="${rot?'end':'middle'}" font-size="${+p['x-axis-label-font-size']||11}" fill="${esc(p['x-axis-color']||ax)}" transform="rotate(${rot} ${X(i)} ${mt+ph+16})">${esc(L)}</text>`}
 s+=`<line x1="${ml}" x2="${ml}" y1="${mt}" y2="${mt+ph}" stroke="${esc(ax)}"/><line x1="${ml}" x2="${w-mr}" y1="${mt+ph}" y2="${mt+ph}" stroke="${esc(ax)}"/>`;
 if(yt)s+=`<text transform="rotate(-90)" x="${-(mt+ph/2)}" y="${yfs+2}" text-anchor="middle" font-size="${yfs}" fill="${esc(p['y-axis-color']||ax)}">${esc(yt)}</text>`;
 if(xt)s+=`<text x="${ml+pw/2}" y="${h-5}" text-anchor="middle" font-size="${xfs}" fill="${esc(p['x-axis-color']||ax)}">${esc(xt)}</text>`;
 if(cat){const bw=Math.min(40,pw/M*.6);ser.forEach((q,k)=>{const v=cur[k];if(v==null)return;s+=`<rect x="${X(k)-bw/2}" y="${Y(v)}" width="${bw}" height="${Math.max(0,mt+ph-Y(v))}" fill="${esc(q.color)}" data-tip="${esc(q.legend+': '+(hasPt?fmtV(v,q):v))}"/>`;
   if(showV)s+=`<text x="${X(k)}" y="${Math.max(mt+9,Y(v)-3)}" text-anchor="middle" font-size="10" fill="${esc(ax)}">${esc(fmtV(v,q))}</text>`})}
 else{const nb=types.filter(t=>t=='bar').length;let bi=0;
  ser.forEach((q,k)=>{const t=types[k],H=hist[k];if(!H)return;
   if(t=='bar'){const bw=pw/N/(nb+1);H.forEach((v,i)=>{if(v==null)return;s+=`<rect x="${X(i)-bw*nb/2+bi*bw}" y="${Y(v)}" width="${Math.max(1,bw-1)}" height="${Math.max(0,mt+ph-Y(v))}" fill="${esc(q.color)}"/>`});bi++}
   else{const pts=H.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);if(!pts.length)return;const ps=pts.map(a=>a.join(',')).join(' ');
    if(t=='area')s+=`<polygon points="${pts[0][0]},${mt+ph} ${ps} ${pts[pts.length-1][0]},${mt+ph}" fill="${esc(q.color)}" opacity=".3"/>`;
    s+=`<polyline points="${ps}" fill="none" stroke="${esc(q.color)}" stroke-width="2" stroke-linejoin="round"/>`;
    if(hasPt){const l=pts[pts.length-1];s+=`<circle cx="${l[0]}" cy="${l[1]}" r="3" fill="${esc(q.color)}" pointer-events="none"/>`;H.forEach((v,i)=>{if(v!=null){const ag=(N-1-i)*step;s+=`<circle cx="${X(i)}" cy="${Y(v)}" r="6" fill="transparent" data-tip="${esc(q.legend+': '+fmtV(v,q)+(ag?'  ('+(+ag.toFixed(1))+'s ago)':''))}"/>`}})}}})}
 return`<svg viewBox="0 0 ${w} ${h}" data-tipc="${tipc}">${s}${note}</svg>`}

/* Hover tooltip for charts (Preview only). Colour comes from the chart's "Tooltip Color" property. */
(function(){const tip=document.createElement('div');tip.id='chartTip';tip.style.cssText='position:fixed;z-index:99999;pointer-events:none;padding:3px 8px;border-radius:5px;font:12px system-ui,sans-serif;display:none;box-shadow:0 2px 8px rgba(0,0,0,.25);white-space:nowrap';(document.body||document.documentElement).appendChild(tip);
 const lum=c=>{const m=/^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(c||'');if(!m)return 0;let h=m[1];if(h.length==3)h=h.replace(/./g,'$&$&');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return(.299*r+.587*g+.114*b)/255};
 document.addEventListener('mousemove',ev=>{const t=preview&&ev.target.closest?ev.target.closest('[data-tip]'):null;if(!t){tip.style.display='none';return}
  const sv=t.closest('svg'),c=(sv&&sv.dataset.tipc)||'#111827';tip.textContent=t.getAttribute('data-tip');tip.style.background=c;tip.style.color=lum(c)>.6?'#111827':'#ffffff';tip.style.display='block';
  const r=tip.getBoundingClientRect();tip.style.left=Math.max(4,Math.min(innerWidth-r.width-4,ev.clientX+12))+'px';tip.style.top=Math.max(4,Math.min(innerHeight-r.height-4,ev.clientY+16))+'px'});
 document.addEventListener('mouseleave',()=>{tip.style.display='none'})})();
// Rotor Speed: 0 = stopped, negative = clockwise, positive = anticlockwise (|value| = seconds per turn); empty = default 2 (anticlockwise)
/* Preview: live position (0..1) of an analog indicator/control from its mapped point; dflt = design-time sample position */
function anaLive(p){if(!preview)return undefined;const pt=ptParse(p.property)[0];if(!pt)return undefined;
 let v=window.pvLive?window.pvLive(pt):undefined;if(v===undefined&&SIM.running)v=simValue(pt);return v===undefined?undefined:{pt,v}}
function anaFrac(e,p,dflt=.65){const L=anaLive(p);if(!L)return dflt;let v=typeof L.v==='number'?L.v:parseFloat(L.v);if(!Number.isFinite(v))return dflt;
 let mn=parseFloat(p.min_input),mx=parseFloat(p.max_input);
 if(isDig(L.pt.type)){mn=0;mx=1}else{const r=window.pvRange?window.pvRange(L.pt):null;if(!Number.isFinite(mn))mn=r?r.min:SIM.min;if(!Number.isFinite(mx))mx=r?r.max:SIM.max}
 if(mx===mn)return dflt;return Math.max(0,Math.min(1,(v-mn)/(mx-mn)))}
/* v1.99: Low Level % / High Level % - in Preview, when the live value is below / above the level, the cell's analog.underflow.* / analog.overflow.* properties replace the normal ones (indicator colour, fill colour, back colour ...) */
const _effLv=eff;eff=function(e){const p=_effLv.apply(this,arguments);try{if(!preview)return p;const lo=String(p.low_level??'').trim(),hi=String(p.high_level??'').trim();if(lo===''&&hi==='')return p;
  const f=anaFrac(e,p,-1);if(f<0)return p;const pc=f*100,use=pre=>{Object.keys(p).forEach(k=>{if(k.startsWith(pre)&&p[k]!==''&&p[k]!=null)p[k.slice(pre.length)]=p[k]})};
  if(lo!==''&&Number.isFinite(+lo)&&pc<+lo)use('analog.underflow.');else if(hi!==''&&Number.isFinite(+hi)&&pc>+hi)use('analog.overflow.')}catch(x){__dbg(x)}return p};
/* Rotor: spins only while its mapped point is non-zero (null = not live, keep default behaviour) */
function rotorOn(e,p){const L=anaLive(p);if(!L)return null;const v=parseFloat(L.v);return Number.isFinite(v)?v!==0:!!L.v}
function rotorAnim(v){const n=(v===''||v==null)?2:Number(v);if(!Number.isFinite(n))return'animation-duration:2s;animation-direction:reverse';if(n===0)return'animation:none';return`animation-duration:${Math.abs(n)}s;animation-direction:${n<0?'normal':'reverse'}`}
function imgBox(e,p,ph,speed){const bt=+p.border_thickness||0,name=p.default_image,src=speed!=null?animationUrl(name,speed,p.stop_frame):resUrl(name),b=`border:${bt}px solid ${esc(p.border_color||'#6b7280')};`;
 if(!src&&!name)return typeof preview!=='undefined'&&preview?`<div style="width:100%;height:100%;box-sizing:border-box;${b}background:transparent"></div>`:`<div style="width:100%;height:100%;box-sizing:border-box;${b}border:1px dashed #94a3b8;display:flex;align-items:center;justify-content:center;gap:6px;color:#94a3b8;font:11px 'Segoe UI',sans-serif;overflow:hidden;pointer-events:none"><span style="font-size:16px">🖼</span>${ph}</div>`; /* v1.56: image = None -> fully transparent, no placeholder colour/text */
 if(!src)return`<div style="width:100%;height:100%;${b}display:flex;align-items:center;justify-content:center;color:#6b7280;background:#9ca3af22;font-size:12px;text-align:center;overflow:hidden">${ph}<br>${name?esc(name)+' (missing)':'(no image)'}</div>`;
 return`<img src="${esc(src)}" style="width:100%;height:100%;object-fit:${p.fill===false?'contain':'fill'};opacity:${opa(p.opacity)};${b}">`}
function serUI(e){const s=Array.isArray(e.p.series)?e.p.series:[],dis=e.locked?' disabled':'';
 return`<div>${s.map((x,i)=>`<div class="sub"><div class="cw"><input type="color" data-x2i="color" data-si="${i}" value="${esc(x.color||PAL[i%8])}"${dis}><input type="text" readonly value="${esc(x.pt?x.pt.name+' ('+x.pt.type+')':'(no point)')}" title="Mapped point"><button class="b mini" data-x2="serpt" data-si="${i}"${dis}>…</button><button class="b mini" data-x2="serdel" data-si="${i}"${dis}>×</button></div>
 <div class="f"><label>Legend</label><input type="text" data-x2i="legend" data-si="${i}" value="${esc(x.legend||'')}"${dis}></div></div>`).join('')||'<div style="color:var(--mute)">No series yet.</div>'}
 <div class="cw"><button class="b mini" data-x2="seradd"${dis}>+ Map points…</button><button class="b mini" data-x2="seradd1"${dis}>+ Empty series</button></div></div>`}
const _pInput=pInput;
pInput=function(e,pr,val,attrs,dis){const t=pr.type,n=pr.name;
 if(t=='seriesmap')return serUI(e);
 if(t=='resource/image'||t=='resource/animation'){const kind=t=='resource/animation'?'animations':'images',names=Object.keys(RES[kind]),cur=val||'',m=/data-ds="(\d+)" data-dn="([^"]+)"/.exec(attrs),ex=m?` data-x2ds="${m[1]}" data-x2dn="${m[2]}"`:'',opts=[...new Set([...(cur&&!names.includes(cur)?[cur]:[]),...names])];
  return`<div>${cur&&resUrl(cur)?`<img class="thumb" src="${esc(resUrl(cur))}"> `:''}<select ${attrs}${dis}><option value="">(none)</option>${opts.map(x=>`<option value="${esc(x)}"${x==cur?' selected':''}>${esc(x)}${names.includes(x)?'':' (missing)'}</option>`).join('')}</select> <label class="b mini">Upload<input type="file" hidden accept="image/*" data-x2file="1" data-x2n="${esc(n)}" data-x2kind="${kind}"${ex}${dis}></label></div>`}
 if(t=='property'){const lab=ptLabel(val);return`<div class="cw"><input type="text" readonly value="${esc(lab)}" placeholder="Point name" title="${esc(lab)}"><button class="b mini" data-x2="pickpt" data-pn="${esc(n)}"${dis}>…</button><button class="b mini" data-x2="clrpt" data-pn="${esc(n)}"${dis}>×</button></div>`}
 return _pInput(e,pr,val,attrs,dis)};
const _tableUI=tableUI;
tableUI=function(e){const sel=RT.tedit==e.uid&&RT.tsel?e.p.tcells[RT.tsel.ar][RT.tsel.ac]:null;
 return _tableUI(e)+`<div class="sec" style="margin-top:8px">Text Label (value) point</div>${sel?`<div class="f"><label>Cell ${colName(RT.tsel.ac)}${RT.tsel.ar+1}</label><span class="cw"><input type="text" readonly value="${esc(sel.pt?sel.pt.name+' ('+sel.pt.type+')':'(not bound)')}"><button class="b mini" data-x2="tpt">…</button><button class="b mini" data-x2="tunb">×</button></span></div>`:'<div style="color:var(--mute);font-size:12px">Select a cell (double-click the table) to bind a point to it.</div>'}<button class="b mini" data-x2="tfill" style="margin-top:4px">+ Add points as rows…</button>`};
const _rp=renderPane;
renderPane=function(){if(tab=='r')return renderRes();_rp()};
function renderRes(){const pane=$('#pane'),used={};S.els.forEach(e=>{const v=e.p.default_image;if(v)used[v]=(used[v]||0)+1});
 const grid=k=>{const n=visibleImageEntries(k).map(([name])=>name);return n.length?`<div class="resgrid">${n.map(x=>{const r=RES[k][x];return`<div class="rc" data-x2="resuse" data-k="${k}" data-n="${esc(x)}" title="Click to use for the selected cell"><img src="${esc(r.url)}"><div style="overflow:hidden;text-overflow:ellipsis">${esc(x)}</div><div style="color:var(--mute)">${(r.bytes.length/1024).toFixed(0)} KB · ${used[x]||0} used</div><button class="ib" data-x2="resdel" data-k="${k}" data-n="${esc(x)}" title="Remove">🗑️</button></div>`}).join('').replace(/<button class="ib" data-x2="resdel"[^>]*data-n="no image\.png"[^>]*>🗑️<\/button>/g,'')}</div>`:'<div style="color:var(--mute)">None</div>'};
 pane.innerHTML=`<label class="b" style="display:inline-block;margin-right:4px">+ Add images<input type="file" hidden multiple accept="image/*" data-x2file="*" data-x2kind="images"></label><label class="b" style="display:inline-block">+ Add animations<input type="file" hidden multiple accept="image/gif,image/*" data-x2file="*" data-x2kind="animations"></label>
 <p style="color:var(--mute);font-size:12px">Select an Image Switch / Image / Animation cell, then click a thumbnail to show it.</p><div class="sec">Images (${Object.keys(RES.images).length})</div>${grid('images')}<div class="sec">Animations (${Object.keys(RES.animations).length})</div>${grid('animations')}`}
async function uploadFiles(files,kind){let last='';for(const f of files){let name=f.name;let bytes=new Uint8Array(await f.arrayBuffer());if(!isWicImg(bytes)){const p=await toPngBytes(bytes,f.type);if(p){bytes=p;name=name.replace(/\.[^.]+$/,'')+'.png'}}const ex=RES[kind][name];if(ex&&ex.bytes.length!=bytes.length){const m=/^(.*?)(\.[^.]+)?$/.exec(name);let i=2;while(RES[kind][m[1]+'_'+i+(m[2]||'')])i++;name=m[1]+'_'+i+(m[2]||'')}addRes(kind,name,bytes);last=name}return last}
const setByDS=(ds,v)=>{const n=ds.x2n||ds.n;if(ds.x2ds!==undefined)applyAll(n,e=>{const l=e.p[n];if(NDT.is(l))NDT.setDS(e,n,ds.x2ds,ds.x2dn,v);else if(l&&l[+ds.x2ds])l[+ds.x2ds][ds.x2dn]=v});else applyAll(n,e=>setProp(e,n,v))};
$('#pane').addEventListener('change',async ev=>{const i=ev.target;
 if(i.dataset.x2file){const f=[...i.files];if(!f.length)return;const name=await uploadFiles(f,i.dataset.x2kind);if(i.dataset.x2file=='1'){setByDS(i.dataset,name);toast('Added '+name)}else toast(f.length+' file(s) added');commit();refresh();return}
 if(i.dataset.x2i){const e=byUidMain(selEls()),s=e&&e.p.series&&e.p.series[+i.dataset.si];if(s){s[i.dataset.x2i]=i.value;commit();renderCanvas()}}});
$('#pane').addEventListener('input',ev=>{const i=ev.target;if(i.dataset.x2i){const e=byUidMain(selEls()),s=e&&e.p.series&&e.p.series[+i.dataset.si];if(s){s[i.dataset.x2i]=i.value;renderCanvas()}}});
$('#pane').addEventListener('click',ev=>{const b=ev.target.closest('[data-x2]');if(!b)return;const a=b.dataset.x2,e=byUidMain(selEls()),si=+b.dataset.si;
 if(a=='pickpt'||a=='clrpt'){const n=b.dataset.pn,pr=e&&propsOf(e.type).find(x=>x.name==n);if(a=='clrpt'){applyAll(n,x=>setProp(x,n,''));commit();return refresh()}pickPoints({filter:pr&&pr.filter},pt=>{applyAll(n,x=>setProp(x,n,pt?ptStr([pt]):''));commit();refresh()});return}
 if(a=='seradd'){pickPoints({multi:true},L=>{const s=(e.p.series=e.p.series||[]);if(s.length&&s.every(x=>!x.pt))s.length=0;L.forEach((pt,j)=>s.push({pt,color:PAL[(s.length)%8],legend:pt.name,type:''}));commit();refresh()});return}
 if(a=='seradd1'){const s=(e.p.series=e.p.series||[]);s.push({pt:null,color:PAL[s.length%8],legend:'Series '+(s.length+1),type:''});commit();return refresh()}
 if(a=='serdel'){e.p.series.splice(si,1);commit();return refresh()}
 if(a=='serpt'){pickPoints({},pt=>{const s=e.p.series[si];s.pt=pt;if(pt&&(!s.legend||/^Series \d+$/.test(s.legend)))s.legend=pt.name;commit();refresh()});return}
 if(a=='tpt')return CMD.tpt();if(a=='tunb')return CMD.tunb();if(a=='tfill')return CMD.tfill();
 if(a=='resdel'){const k=b.dataset.k,n=b.dataset.n;if(n===NO_IMAGE_RESOURCE)return toast('"no image.png" is a built-in transparent image and cannot be removed');revokeRes(RES[k][n]);delete RES[k][n];window.__dropNativeRes&&window.__dropNativeRes(k,n);commit();return refresh()}
 if(a=='resuse'){const k=b.dataset.k,n=b.dataset.n,t=selEls().filter(x=>!x.locked&&('default_image'in x.p||/image|animation/.test(x.type)));if(!t.length)return toast('Select an Image / Image Switch / Animation cell first');t.forEach(x=>x.p.default_image=n);commit();refresh();toast('Image applied')}});
document.querySelector('.tabs').insertAdjacentHTML('beforeend','<button class="tab" data-t="r">Images</button>');
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x==b));renderPane()});
// ---- table point binding ----
Object.assign(CMD,{
 tpt(){const e=tcur();if(!e||!RT.tedit||!RT.tsel)return toast('Double-click the table and select a cell first');const{ar,ac}=RT.tsel;pickPoints({},pt=>{const c=e.p.tcells[ar][ac];if(pt)c.pt=pt;else delete c.pt;commit();renderCanvas();renderPane()})},
 tunb(){const e=tcur();if(!e||!RT.tsel)return;eachSel(e,x=>{delete x.pt});commit();renderCanvas();renderPane()},
 tfill(){const e=tcur();if(!e)return;pickPoints({multi:true},L=>{const p=e.p,T=p.tcells,cols=T[0].length,vc=Math.min(1,cols-1);let r=T.findIndex((row,i)=>i>0&&row.every(c=>!c.v&&!c.pt));if(r<0)r=T.length;
  L.forEach(pt=>{if(r>=T.length){T.push(Array.from({length:cols},()=>({v:''})));p.trows.push(p.trows[p.trows.length-1]||28)}const row=T[r];row[0].v=pt.name;row[vc].pt=pt;r++});fitTable(e);commit();refresh()})}});
RIB.table.splice(RIB.table.length-1,0,['Points',[['⚲ Bind point','tpt','Bind a data point to the selected cell'],['Unbind','tunb'],['Add points as rows','tfill','Add several points, one per row']]]);


/* ---- next script block ---- */
;

// ================= .rtpage / JSON file I/O =================
const xe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),xa=s=>xe(s).replace(/"/g,'&quot;');
const JSONP=new Set(['digitaltransform','item_list','tcells','tcols','trows','series','property']),BOOLN=new Set(['can_blink','has_border','has_units','is_label','fill']),NUMN=new Set(['angle','opacity','fontsize','border_thickness','corner_radius','margin']);
function convIn(type,name,ft,v){const pr=propsOf(type).find(x=>x.name==name),ct=(pr&&pr.type)||ft||'';
 if(JSONP.has(name)){try{const j=JSON.parse(v);if(name==='digitaltransform'&&(typeof j==='number'||typeof j==='boolean'||j===null))return[];return j}catch{return v}}
 if(ct=='boolean'||BOOLN.has(name)){return v=='true'?true:v=='false'?false:v}
 if(['int','double','percentage'].includes(ct)||(!ct&&NUMN.has(name))){return v!==''&&!isNaN(+v)?+v:v}return v}
const toStr=v=>v===undefined||v===null?'':typeof v=='boolean'?(v?'true':'false'):typeof v=='object'?JSON.stringify(v):String(v);
function seriesFromFile(p){const pts=ptParse(p.property),g=k=>p['bar-color-'+k];const n=Math.max(pts.length,[1,2,3].filter(k=>g(k)).length,1);
 return Array.from({length:n},(_,i)=>({pt:pts[i]||null,color:g(i+1)||PAL[i%8],legend:p['legend-title-'+(i+1)]||(pts[i]?pts[i].name:'Series '+(i+1)),type:''}))}
function parseLayout(xml){const d=new DOMParser().parseFromString(xml,'text/xml');if(d.querySelector('parsererror'))throw new Error('layout.xml is not valid XML');
 return[...d.documentElement.children].filter(c=>c.tagName=='Cell').map(c=>{const type=c.getAttribute('type'),p={},raw=[],ov={},g={};let locked=false,rot0=0;
  [...c.children].forEach(pe=>{if(pe.tagName!='Property')return;const a={};[...pe.attributes].forEach(x=>a[x.name]=x.value);const name=a.name,ve=[...pe.children].find(x=>x.tagName=='Value'),v=ve?ve.textContent:'';raw.push({...a,__originalValue:v,__hadValue:!!ve});if(!ve)return;ov[name]=v;
   if(['left','top','width','height'].includes(name))g[name]=parseFloat(v)||0;else if(name=='rotation')rot0=((parseFloat(v)||0)%360+360)%360;else if(name=='__rte_locked__')locked=v=='true';else p[name]=name=='id'?v:convIn(type,name,a.type,v)});
  if(/chart$/.test(type)&&!Array.isArray(p.series))p.series=seriesFromFile(p);
  if(type=='table')tblFix(p);
  const cellExtras=Object.fromEntries([...c.attributes].filter(a=>a.name!=='type').map(a=>[a.name,a.value]));
  return{uid:'u'+uidn++,type,x:g.left||0,y:g.top||0,w:g.width||100,h:g.height||60,rot:rot0,locked,p,raw,ov,rawCellExtras:cellExtras}})}
function dtArr2Obj(a,e){/* FIX: every state always saves ALL its sub-properties (Text / Font Color / Blinking ...), not only the ones the user touched. Untouched ones fall back to the cell's own value, else a default (color #000000, boolean false). */
 let subs=[];try{if(e){const dp=propsOf(e.type).find(q=>q.name==='digitaltransform');subs=((dp&&dp.sub)||[]).filter(x=>x.kind=='prop')}}catch(_e){__dbg(_e)}
 const full=x=>{const o={...x};subs.forEach(sp=>{const n=sp.name;if(o[n]!==undefined&&o[n]!==null&&o[n]!=='')return;if(INHERIT_PROPS.has(n))return;
   const own=e&&e.p?e.p[n]:undefined;
   if(own!==undefined&&own!==null&&own!=='')o[n]=own;
   else if(sp.type==='boolean')o[n]=false;
   else if(sp.type==='color'&&/fontcolor$/.test(n))o[n]='#000000'});return o};
 const pr=x=>Object.entries(full(x)).filter(([k,v])=>k!=='state'&&k!=='_nodata'&&v!==undefined&&v!==null&&v!=='').map(([k,v])=>({name:k,value:toStr(v)})),L=a.filter(x=>x&&typeof x==='object'),nd=L.find(x=>x._nodata),o={type:'VALUE',boundaries:[],values:L.filter(x=>!x._nodata).map(x=>({value:toStr(x.state),properties:pr(x)}))};if(nd){const p=pr(nd);if(p.length)o.nodata={value:'',properties:p}}return o}
function valStr(e,name,ox,oy){switch(name){case'left':return toStr(e.x+ox);case'top':return toStr(e.y+oy);case'width':return toStr(e.w);case'height':return toStr(e.h);case'__rte_locked__':return e.locked?'true':'false';case'rotation':return toStr(e.rot||0);case'id':return e.p.id||''}
 const p=e.p;if(/chart$/.test(e.type)&&Array.isArray(p.series)){const s=p.series,m=/^(bar-color|legend-title|bar-type)-(\d)$/.exec(name);if(name=='property')return ptStr(s.map(x=>x.pt).filter(Boolean));if(m){const x=s[+m[2]-1];if(!x)return'';return m[1]=='bar-color'?x.color||'':m[1]=='legend-title'?x.legend||'':x.type||''}}if(name=='item_list'&&Array.isArray(p.item_list)){const q=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');return'<Items>'+p.item_list.map(it=>'<Item'+Object.entries(it||{}).map(([k,x])=>' '+k+'="'+q(x==null?'':x)+'"').join('')+' />').join('')+'</Items>'}
 if(name==='digitaltransform'&&p[name]&&typeof p[name]==='object'&&!Array.isArray(p[name]))return NDT.toXml(p[name],e);
 if(name==='digitaltransform'&&typeof p[name]==='string'&&p[name].trim())return NDT.native(p[name],e);
 /* editor-defined states (array of {state, prop:value...}) are written as a native <DigitalTransform> table so State/Overrides survive save/export/re-import */
 if(name==='digitaltransform'&&Array.isArray(p[name])&&p[name].length){const o=dtArr2Obj(p[name],e);return(o.values.length||o.nodata)?NDT.toXml(o,e):''}
 if(name==='digitaltransform'&&Array.isArray(p[name]))return'';
 return toStr(p[name])}
const geoNames=['left','top','width','height'];
function buildLayout(){const ox=S.page.ox||0,oy=S.page.oy||0,out=['<Cells>'];
 S.els.forEach(e=>{const cellAttrs={type:e.type,...(e.rawCellExtras||e.raw&&e.raw.nativeCellExtras||{})};out.push(`  <Cell ${Object.entries(cellAttrs).map(([k,v])=>`${k}="${xa(v)}"`).join(' ')}>`);const done=new Set(),metaOf=n=>{const pr=propsOf(e.type).find(x=>x.name==n);return{type:(pr&&pr.type)||'',name:n,label:(pr&&pr.label)||n,metatype:'cell',required:'false'}};
  let raw=Array.isArray(e.raw)?e.raw:(e.raw&&Array.isArray(e.raw.nativeProperties)?e.raw.nativeProperties:[]);
  const lastOriginal=new Map();raw.forEach(a=>{if(a&&typeof a.name==='string'){const has=Object.prototype.hasOwnProperty.call(a,'__hadValue')?a.__hadValue:Object.prototype.hasOwnProperty.call(a,'value');if(has)lastOriginal.set(a.name,Object.prototype.hasOwnProperty.call(a,'__originalValue')?a.__originalValue:a.value)}});
  const emit=a=>{const n=a.name;done.add(n);let s=valStr(e,n,ox,oy);const original=Object.prototype.hasOwnProperty.call(a,'__originalValue')?a.__originalValue:a.value;const hadValue=Object.prototype.hasOwnProperty.call(a,'__hadValue')?a.__hadValue:Object.prototype.hasOwnProperty.call(a,'value');
   const current=valStr(e,n,ox,oy),last=lastOriginal.get(n);
   if(hadValue&&last!==undefined&&toStr(current)===toStr(last))s=toStr(original);
   else if(!hadValue&&e.p&&Object.prototype.hasOwnProperty.call(e.p,n))s=(n==='item_list'||n==='digitaltransform')?current:toStr(e.p[n]);
   if(n==='digitaltransform'&&e.p&&Array.isArray(e.p[n])&&!e.p[n].length&&!hadValue)return;/* v1.75: empty state list is never written as "[]" (desktop tool: cannot deserialize JSON array into RTLib.Property) */
   const attrs=Object.entries(a).filter(([k])=>!['value','__originalValue','__hadValue'].includes(k)).map(([k,v])=>`${k}="${xa(v)}"`).join(' ');
   out.push(`    <Property ${attrs}>`);if(hadValue||(n==='rotation'&&e.rot)||geoNames.includes(n)||n==='__rte_locked__'||n==='id'||e.p&&Object.prototype.hasOwnProperty.call(e.p,n))out.push(`      <Value>${xe(s)}</Value>`);out.push('    </Property>')};
  if(!raw.length){raw=[{...metaOf('id'),type:'',label:'id'},{...metaOf('left'),type:'',label:'left'},{...metaOf('top'),type:'',label:'top'},{...metaOf('width'),label:'Width'},{...metaOf('height'),label:'Height'},{type:'',name:'__rte_locked__',label:'',metatype:'',required:'false'}]}
  raw=raw.filter((a,i,arr)=>{if(!a||!a.name)return true;for(let j=arr.length-1;j>i;j--)if(arr[j]&&arr[j].name===a.name)return false;return true});/* v1.59: no duplicate <Property name=...> in a cell */
  raw.forEach(emit);
  const keys=Object.keys(e.p).filter(k=>!done.has(k)&&k!=='rotation'&&e.p[k]!==undefined&&e.p[k]!==null);if(e.rot&&!done.has('rotation'))keys.push('rotation');
  if(/chart$/.test(e.type)&&Array.isArray(e.p.series)){['property',1,2,3].forEach(k=>{const names=k=='property'?['property']:['bar-color-'+k,'legend-title-'+k,'bar-type-'+k];names.forEach(n=>{if(!done.has(n)&&(k=='property'||e.p.series[k-1]))keys.push(n)})})}
  [...new Set(keys)].forEach(k=>emit(metaOf(k)));out.push('  </Cell>')});
 out.push('</Cells>');return out.join('\r\n')}
function buildConfig(){let c=ZX.cfg||'<configuration version="2.0">\r\n  <configuration></configuration>\r\n  <type>Main Page</type>\r\n  <zoom>1</zoom>\r\n  <xoffset>0</xoffset>\r\n  <yoffset>0</yoffset>\r\n</configuration>';
 c=c.replace(/\s*<objecttype>[\s\S]*?<\/objecttype>/,'');if(S.page.objectType)c=c.replace(/\s*<\/configuration>\s*$/,`\r\n  <objecttype>${xe(S.page.objectType)}</objecttype>\r\n</configuration>`);return c}
const TINY_PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
async function makeThumb(){try{const W=320,H=200,els=S.els.filter(e=>e.p['editor.visible']!==false);let mx=400,my=250;els.forEach(e=>{mx=Math.max(mx,e.x+e.w);my=Math.max(my,e.y+e.h)});const k=Math.min(W/mx,H/my),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.fillStyle=S.page.bg||'#ffffff';g.fillRect(0,0,W,H);els.forEach(e=>{const p=e.p,c=[p.color1,p.fill_color,p.back_color,p.normal_face_color,p.header_back].map(x=>String(x||'').trim()).find(x=>/^#[0-9a-f]{3,8}$/i.test(x));g.save();g.translate((e.x+e.w/2)*k,(e.y+e.h/2)*k);g.rotate((e.rot||0)*Math.PI/180);if(c){g.fillStyle=c;g.globalAlpha=.85;g.fillRect(-e.w*k/2,-e.h*k/2,e.w*k,e.h*k);g.globalAlpha=1}g.strokeStyle='#64748b';g.lineWidth=1;g.strokeRect(-e.w*k/2,-e.h*k/2,e.w*k,e.h*k);g.restore()});const bl=await new Promise(r=>cv.toBlob(r,'image/png'));return bl?new Uint8Array(await bl.arrayBuffer()):null}catch(e){return null}}

/* v1.55: make every image inside the .rtpage readable by Windows (WIC): only PNG/JPEG/GIF/BMP; anything else is converted to PNG */
const isWicImg=b=>b&&b.length>8&&((b[0]==0x89&&b[1]==0x50&&b[2]==0x4E&&b[3]==0x47)||(b[0]==0xFF&&b[1]==0xD8)||(b[0]==0x47&&b[1]==0x49&&b[2]==0x46&&b[3]==0x38)||(b[0]==0x42&&b[1]==0x4D));
async function toPngBytes(bytes,mime){try{const bm=await createImageBitmap(new Blob([bytes],{type:mime||'image/png'}));const cv=document.createElement('canvas');cv.width=Math.max(1,bm.width);cv.height=Math.max(1,bm.height);cv.getContext('2d').drawImage(bm,0,0);const bl=await new Promise(r=>cv.toBlob(r,'image/png'));return bl?new Uint8Array(await bl.arrayBuffer()):null}catch(e){return null}}
async function blankPng(w,h){try{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.strokeStyle='#94a3b8';g.strokeRect(.5,.5,w-1,h-1);const bl=await new Promise(r=>cv.toBlob(r,'image/png'));return bl?new Uint8Array(await bl.arrayBuffer()):null}catch(e){return null}}
async function sanitizeResources(){let fixed=0;for(const k of['images','animations'])for(const n of Object.keys(RES[k])){const r=RES[k][n];if(isWicImg(r.bytes))continue;const p=await toPngBytes(r.bytes,r.mime);if(p){try{revokeRes(r)}catch(e){__dbg(e)}RES[k][n]={bytes:p,mime:'image/png',url:URL.createObjectURL(new Blob([p],{type:'image/png'})),speedUrls:{}};fixed++}else console.warn('[save] unreadable image resource:',n)}if(fixed)toast('Converted '+fixed+' image(s) to PNG for compatibility')}

/* v1.59: DUPLICATE-KEY GUARD. The desktop tool loads layout.xml into .NET Dictionaries, so any duplicate cell id / item value / state value /
   resource name makes it fail with "An item with the same key has already been added". Fix them before every save/export. */
function fixDuplicates(){let n=0;const log=[];
 /* 1. unique cell IDs */
 const seen=new Set();
 S.els.forEach(e=>{const id=e.p.id;if(!id||seen.has(String(id).toLowerCase())){let k=1;while(seen.has((e.type+'_'+k).toLowerCase())||S.els.some(o=>o!==e&&String(o.p.id||'').toLowerCase()===(e.type+'_'+k).toLowerCase()))k++;log.push('cell id "'+(id||'')+'" -> '+e.type+'_'+k);e.p.id=e.type+'_'+k;n++}seen.add(String(e.p.id).toLowerCase())});
 S.els.forEach(e=>{
  /* 2. Selection items: unique values */
  try{if(e.p.item_list!==undefined&&e.p.item_list!==''){const L=itemsOf(e.p.item_list);if(L.length){const all=new Set(L.map(it=>String(it[itemKeys(it)[1]]??'').trim())),used=new Set();let ch=false;
   L.forEach(it=>{const vk=itemKeys(it)[1],v=String(it[vk]??'').trim();if(used.has(v)){let nv;if(v!==''&&Number.isFinite(+v)){let k=Math.floor(+v)+1;while(all.has(String(k))||used.has(String(k)))k++;nv=String(k)}else{let k=2;while(all.has(v+'_'+k)||used.has(v+'_'+k))k++;nv=v+'_'+k}
     log.push('"'+e.p.id+'" item value "'+v+'" -> "'+nv+'"');it[vk]=nv;all.add(nv);used.add(nv);ch=true;n++}else used.add(v)});
   if(ch)itemsStore(e,'item_list',L)}}}catch(x){console.warn('[dupfix] items',x)}
  /* 3. State/Overrides: unique state values (later duplicates dropped) */
  try{const dt=e.p.digitaltransform;
   if(Array.isArray(dt)){const u=new Set();const nl=dt.filter(x=>{if(!x||typeof x!=='object'||x._nodata)return true;const k=String(x.state==null?'':x.state);if(u.has(k)){log.push('"'+e.p.id+'" duplicate state "'+k+'" removed');n++;return false}u.add(k);return true});if(nl.length!==dt.length)e.p.digitaltransform=nl}
   else if(typeof dt==='string'&&/<DigitalTransform/i.test(dt)){const d=new DOMParser().parseFromString(dt.trim().replace(/^﻿/,''),'text/xml');if(!d.querySelector('parsererror')){let ch=false;
     [...d.getElementsByTagName('Values')].forEach(vs=>{const u=new Set();[...vs.children].filter(c=>c.tagName==='State').forEach(c=>{const k=c.getAttribute('value')||'';if(u.has(k)){vs.removeChild(c);ch=true;n++;log.push('"'+e.p.id+'" duplicate state "'+k+'" removed')}else u.add(k)})});
     [...d.getElementsByTagName('Boundaries')].forEach(bs=>{const u=new Set();[...bs.children].forEach(c=>{const k=JSON.stringify([...c.attributes].map(a=>a.name+'='+a.value).sort());if(u.has(k)){bs.removeChild(c);ch=true;n++}else u.add(k)})});
     if(ch)e.p.digitaltransform=new XMLSerializer().serializeToString(d.documentElement)}}
   else if(dt&&typeof dt==='object'&&Array.isArray(dt.values)){const u=new Set();const nv=dt.values.filter(x=>{const k=String(x&&x.value!=null?x.value:'');if(u.has(k)){log.push('"'+e.p.id+'" duplicate state "'+k+'" removed');n++;return false}u.add(k);return true});if(nv.length!==dt.values.length)dt.values=nv}
  }catch(x){console.warn('[dupfix] states',x)}
 });
 if(n){console.warn('[dupfix] fixed '+n+' duplicate(s):\n'+log.join('\n'));try{toast('Fixed '+n+' duplicate key(s) before saving: '+log.slice(0,3).join('; ')+(log.length>3?' …':''))}catch(_e){__dbg(_e)}}
 return n}

/* v1.60: last-line defence - no duplicate keys anywhere in layout.xml (the desktop tool builds dictionaries from these) */
function dedupeNativeXml(xml){const removed=[];
 const kidsOf=el=>[...el.children];
 function dedupeBy(parent,tag,keyFn,keepLast,label){const seen=new Map();const list=kidsOf(parent).filter(c=>c.tagName===tag);
  (keepLast?list.slice().reverse():list).forEach(c=>{const k=keyFn(c);if(k===null)return;if(seen.has(k)){parent.removeChild(c);removed.push(label+' "'+k+'"')}else seen.set(k,c)})}
 function walk(el){let ch=false;
  dedupeBy(el,'Property',c=>{const n=c.getAttribute('name');return n?n:null},true,'property');
  if(el.tagName==='Values'||el.tagName==='Default'||el.tagName==='NoData')dedupeBy(el,'State',c=>String(c.getAttribute('value')||''),false,'state');
  if(el.tagName==='Items')dedupeBy(el,'Item',c=>String(c.getAttribute('value')||'').trim(),false,'item');
  kidsOf(el).forEach(c=>{
   if(c.tagName==='Value'&&!c.children.length){const t=c.textContent.trim();
    if(/^<(DigitalTransform|Items|Property|AnalogTransform|[A-Z][A-Za-z]*)[\s>\/]/.test(t)){
     const before=removed.length;let d=null;try{d=new DOMParser().parseFromString('<__r>'+t+'</__r>','text/xml')}catch(_e){__dbg(_e)}
     if(d&&!d.querySelector('parsererror')){const r=d.documentElement;walk(r);if(removed.length>before){c.textContent=kidsOf(r).map(x=>new XMLSerializer().serializeToString(x)).join('')}}}
   }else walk(c)});
  return ch}
 try{const d=new DOMParser().parseFromString(xml,'text/xml');if(d.querySelector('parsererror'))return{xml,removed};
  walk(d.documentElement);
  if(!removed.length)return{xml,removed};
  return{xml:new XMLSerializer().serializeToString(d.documentElement).replace(/\r?\n/g,'\r\n').replace(/\r\r/g,'\r'),removed}}catch(e){console.warn('[dupfix] xml',e);return{xml,removed}}}
async function buildRtpage(){syncFillers();ensureNoImageResource();fixDuplicates();const z=new JSZip();const _lay=dedupeNativeXml(buildLayout());if(_lay.removed.length){console.warn('[dupfix] layout.xml duplicates removed:',_lay.removed);try{toast('Removed '+_lay.removed.length+' duplicate key(s): '+_lay.removed.slice(0,3).join(', ')+(_lay.removed.length>3?' …':''))}catch(_e){__dbg(_e)}}z.file('layout.xml',_lay.xml,{createFolders:false});z.file('configuration.xml',buildConfig(),{createFolders:false});z.file('resources/animations/',new Uint8Array(0),{dir:true,createFolders:false});/* desktop tool layout: only an animations/ folder entry, no 'resources/' or 'resources/images/' entries */
 const _seenR=new Set();for(const[k,dir]of[['images','resources/images/'],['animations','resources/animations/']]){for(const[n,r]of Object.entries(RES[k])){if(k==='images'&&isNoImageName(n)&&n!==NO_IMAGE_RESOURCE)continue;const lk=n.toLowerCase();if(_seenR.has(lk)){console.warn('[dupfix] resource name differs only by case, skipped:',n);continue}_seenR.add(lk);z.file(dir+n,r.bytes,{createFolders:false})}}
 await sanitizeResources();z.file('thumbnail.png',(await makeThumb())||(await blankPng(320,200))||b642ab(TINY_PNG),{createFolders:false});{const _have=new Set(Object.keys(z.files).map(x=>x.toLowerCase()));for(const[n,b]of Object.entries(ZX.extra)){const ln=n.toLowerCase();if(_have.has(ln)||/^resources[\/\\]/.test(ln)||ln==='layout.xml'||ln==='configuration.xml'||ln==='thumbnail.png'){console.warn('[dupfix] extra file skipped:',n);continue}_have.add(ln);z.file(n,b,{createFolders:false})}}
 return z.generateAsync({type:'blob',compression:'DEFLATE'})}
async function getExportDir(){
 if(typeof window.showDirectoryPicker!=='function')return null;
 let d=window.__dirH;
 if(d){try{let q=await d.queryPermission({mode:'readwrite'});if(q!=='granted')q=await d.requestPermission({mode:'readwrite'});if(q==='granted')return d}catch(_e){__dbg(_e)}}
 const o={id:'scada-ibms-dir',mode:'readwrite'};if(window.__lastH)o.startIn=window.__lastH;
 d=await window.showDirectoryPicker(o);window.__dirH=d;return d}
async function saveFile(filename,data,opts){
 // Export: write straight into the working folder (asked once, then remembered) - no Save-as dialog
 if(opts&&opts.direct){
  try{const d=await getExportDir();
   if(d){const isJ=/\.json$/i.test(filename),fh=await d.getFileHandle(filename,{create:true}),w=await fh.createWritable();
    await w.write(data instanceof Blob?data:new Blob([data],{type:isJ?'application/json;charset=utf-8':'application/octet-stream'}));await w.close();
    toast('Exported to '+d.name+'/'+filename);return true}
  }catch(err){if(err&&err.name==='AbortError')return false;console.warn('[SCADA export folder unavailable]',err)}
 }
 // Open the system "Save as" dialog so the user picks the folder and file name (falls back to a normal download)
 if(typeof window.showSaveFilePicker==='function'){
  try{
   const ext=(/\.([a-z0-9]+)$/i.exec(filename)||[])[1]||'bin',isJ=/^json$/i.test(ext);
   const sopt={id:'scada-ibms',suggestedName:filename,types:[{description:isJ?'JSON file':'RT page file',accept:{[isJ?'application/json':'application/octet-stream']:['.'+ext]}}]};
   if(window.__lastH)sopt.startIn=window.__lastH;
   const h=await window.showSaveFilePicker(sopt);window.__lastH=h;
   const w=await h.createWritable();await w.write(data instanceof Blob?data:new Blob([data],{type:isJ?'application/json;charset=utf-8':'application/octet-stream'}));await w.close();
   toast('Saved '+h.name);return true;
  }catch(err){if(err&&err.name==='AbortError')return false;console.warn('[SCADA save picker unavailable]',err)}
 }
 // Prefer the embedded host download bridge when available, but always support
 // normal Chrome/Edge/Firefox downloads when this HTML is opened independently.
 try{
  const d=window.claude&&typeof window.claude.use==='function'?await window.claude.use('downloads'):null;
  if(d&&typeof d.save==='function'){
   try{await d.save({filename,data});toast('Saved '+filename);return true}
   catch(err){if(err&&err.code==='declined')return false;console.warn('[SCADA download bridge]',err)}
  }
 }catch(err){console.warn('[SCADA download bridge unavailable]',err)}
 try{
  const blob=data instanceof Blob?data:new Blob([data],{type:/\.json$/i.test(filename)?'application/json;charset=utf-8':'application/octet-stream'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Downloaded '+filename);return true;
 }catch(err){toast('Could not download: '+(err.message||err));return false}
}
const baseName=()=>fileName.replace(/\.(rtpage|zip|json)$/i,'').replace(/\.rtpage$/i,'')||'design';
async function saveRtpage(){if(typeof JSZip=='undefined')return toast('ZIP library not loaded (check connection)');toast('Preparing .rtpage…');try{const b=await buildRtpage();return await saveFile(baseName()+'.rtpage',b)}catch(err){toast('Save failed: '+err.message)}}
function askUnsaved(what){
 if(!(S.els.length&&window.__isDirty&&window.__isDirty()))return Promise.resolve(true);
 return new Promise(res=>{let done=false;
  const fin=v=>{if(done)return;done=true;dlg.removeEventListener('click',bd);res(v)},bd=e=>{if(e.target===dlg||e.target.closest('.dlg-x'))fin(false)};
  showDlg(`<h3>Unsaved changes</h3><p style="color:var(--mute);margin:0 0 6px">You have changes that are not saved. ${what}</p><div class="acts"><button class="b on" id="uq-s">Save</button><button class="b" id="uq-d">Don't save</button><button class="b" id="uq-c">Cancel</button></div>`);
  dlg.addEventListener('click',bd);
  box.querySelector('#uq-c').onclick=()=>{hideDlg();fin(false)};
  box.querySelector('#uq-d').onclick=()=>fin(true);
  box.querySelector('#uq-s').onclick=async()=>{hideDlg();let ok=false;try{ok=await saveRtpage()}catch(_e){__dbg(_e)}fin(!!ok&&!(window.__isDirty&&window.__isDirty()))};
 })}
function dlgSave(exp){if(exp)return dlgExport();saveRtpage()}
function jsonPayload(withRes){const o={elements:S.els.map(({uid,raw,ov,...r})=>r),pageSettings:S.page,zoomLevel:S.zoom,exportedAt:new Date().toISOString(),version:VER};
 if(withRes){o.resources={};for(const k of['images','animations']){o.resources[k]={};for(const[n,r]of Object.entries(RES[k]))o.resources[k][n]=ab2b64(r.bytes)}}return JSON.stringify(o,null,1)}
function dlgExport(){}/* real implementation: see the window.dlgExport overrides near the end of the file */
function finishLoad(name,zoom){S.page.grid=true;Object.keys(RAWS).forEach(k=>delete RAWS[k]);Object.keys(rst).forEach(k=>delete rst[k]);sel=[];RT.tedit=null;hist=[];hi=-1;commit();if(name)fileName=name;hideDlg();refresh();act.fit();if(zoom!=null)ZX.fz=zoom;renderObjBar()}
async function loadRtpage(buf,name){if(typeof JSZip=='undefined')throw new Error('ZIP library not loaded (check connection)');const zip=await JSZip.loadAsync(buf),lay=zip.file('layout.xml');if(!lay)throw new Error('layout.xml not found — is this an .rtpage file?');
 const xml=await lay.async('string');clearRes();window.__resetNativeImport&&window.__resetNativeImport();window.__officialOrigRes=null;ZX.extra={};ZX.thumb=null;ZX.cfg='';
 for(const[path,f]of Object.entries(zip.files)){if(f.dir||path=='layout.xml')continue;const b=await f.async('uint8array');let m;
  if(path=='configuration.xml')ZX.cfg=new TextDecoder().decode(b);else if(path=='thumbnail.png')ZX.thumb=b;else if(m=/^resources\/images\/(.+)$/.exec(path)){if(!isNoImageName(m[1]))addRes('images',m[1],b)}else if(m=/^resources\/animations\/(.+)$/.exec(path))addRes('animations',m[1],b);else ZX.extra[path]=b}
 const els=parseLayout(xml);els.forEach(e=>{if(e&&e.p)for(const pk of Object.keys(e.p)){const pv=e.p[pk];if(typeof pv==='string'&&isNoImageName(pv)&&pv!==NO_IMAGE_RESOURCE)e.p[pk]=NO_IMAGE_RESOURCE}});els.forEach(e=>{['x','y'].forEach(k=>{if(!Number.isFinite(e[k]))e[k]=0});if(!(e.w>=0))e.w=100;if(!(e.h>=0))e.h=60;if(!Number.isFinite(e.rot))e.rot=0});let ox=0,oy=0;els.forEach(e=>{ox=Math.min(ox,Math.floor(e.x));oy=Math.min(oy,Math.floor(e.y))});els.forEach(e=>{e.x-=ox;e.y-=oy});
 const W=Math.max(1000,Math.ceil(Math.max(0,...els.map(e=>e.x+e.w)))+20),H=Math.max(640,Math.ceil(Math.max(0,...els.map(e=>e.y+e.h)))+20);
 let ot='';try{const cd=new DOMParser().parseFromString(ZX.cfg,'text/xml'),o=cd.querySelector('objecttype');if(o)ot=o.textContent}catch(_e){__dbg(_e)}
 S={els,page:{w:W,h:H,bg:'',grid:true,snap:false,gs:10,ox,oy,objectType:ot},zoom:1};
 finishLoad(name,1);toast(`Loaded ${els.length} cells, ${Object.keys(RES.images).length} images`)}
function loadJSON(o,name){if(!o||!Array.isArray(o.elements))throw new Error('Not a valid design file');clearRes();ZX.extra={};ZX.thumb=null;ZX.cfg='';
 if(o.resources)for(const k of['images','animations'])for(const[n,b]of Object.entries(o.resources[k]||{}))addRes(k,n,b642ab(b));
 S.els=o.elements.map(e=>{const p={...(e.p&&!e.type.startsWith('x_')?defaults(e.type):{}),...(e.p||{})};if(e.type=='table'&&!p.tcells)tblInit(p);if(!p.id)p.id=newId(e.type);return{uid:'u'+uidn++,type:e.type,x:e.x||0,y:e.y||0,w:e.w||100,h:e.h||60,rot:e.rot||0,locked:!!e.locked,p}});
 S.page={w:1000,h:640,bg:'',grid:true,snap:true,gs:10,...(o.pageSettings||{})};S.zoom=o.zoomLevel||1;finishLoad(name)}
async function openFile(f){const err=$('#err');try{const buf=new Uint8Array(await f.arrayBuffer());if(buf[0]==0x50&&buf[1]==0x4b)await loadRtpage(buf,f.name);else loadJSON(JSON.parse(new TextDecoder().decode(buf)),f.name)}catch(e){const m=friendlyOpenError(e);if(err)err.textContent=m;else toast(m)}}
function dlgOpen(){showDlg(`<h3>Open design</h3><input type="file" id="fi" accept=".rtpage,.zip,.json"><p style="margin:6px 0 0;color:var(--mute);font-size:12px">Opens a <b>.rtpage</b> (layout, images, animations) or an exported <b>.json</b>.</p><p style="margin:10px 0 4px;color:var(--mute)">…or paste design JSON:</p><textarea id="ta"></textarea><div id="err" style="color:#dc2626;min-height:18px"></div><div class="acts"><button class="b" id="ld">Load pasted</button><button class="b" data-x="1">Cancel</button></div>`);
 $('#fi').onchange=e=>{const f=e.target.files[0];if(f)openFile(f)};$('#ld').onclick=()=>{try{loadJSON(JSON.parse($('#ta').value))}catch(e){$('#err').textContent=friendlyOpenError(e)}}}
async function dlgNew(){if(!(await askUnsaved('Start a new page?')))return;clearRes();Object.keys(RAWS).forEach(k=>delete RAWS[k]);Object.keys(rst).forEach(k=>delete rst[k]);window.__resetNativeImport&&window.__resetNativeImport();window.__officialOrigRes=null;ZX.extra={};ZX.thumb=null;ZX.cfg='';S={els:[],page:{w:1000,h:640,bg:'',grid:true,snap:true,gs:10},zoom:1};sel=[];RT.tedit=null;hist=[];hi=-1;fileName='untitled.rtpage';commit();hideDlg();refresh();window.__markClean&&window.__markClean()}
renderObjBar();startup();


/* ---- next script block ---- */
;

// ================= FIX PACK: JSON load + properties UX =================
(function(){
  // --- helpers ---
  const normalizeColor = v => {
    if(v==null||v==='')return '';
    v=String(v).trim();
    if(v==='transparent'||v==='none')return 'transparent';
    if(/^#[0-9a-f]{3}$/i.test(v))return '#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3];
    if(/^#[0-9a-f]{6}$/i.test(v)||/^#[0-9a-f]{8}$/i.test(v))return v.toLowerCase();
    if(/^[0-9a-f]{6}$/i.test(v))return '#'+v.toLowerCase();
    return v;
  };

  // Safer setProp: empty number fields don't collapse geometry while typing
  const _setProp = setProp;
  setProp = function(e,n,v){
    if(GEO.includes(n)||n==='rotation'){
      if(v===''||v===null||v===undefined)return;
      const num = Number(v);
      if(!Number.isFinite(num))return;
      if(n==='width'){e.w=Math.max(minSz(e),Math.round(num));if(e.type==='table')scaleTable(e);return}
      if(n==='height'){e.h=Math.max(minSz(e),Math.round(num));if(e.type==='table')scaleTable(e);return}
      if(n==='top'){e.y=Math.round(num);return}
      if(n==='left'){e.x=Math.round(num);return}
      if(n==='rotation'){e.rot=((Math.round(num)%360)+360)%360;return}
    }
    if(typeof v==='string' && /color|background|face_color|fontcolor|border_color|axis-color|tip-color|mark_color|tick_color|fill_color|range_color|blade_color|shadow_color/i.test(n)){
      v=normalizeColor(v);
    }
    _setProp(e,n,v);
  };

  // Better property handle: don't force +v on every keystroke for numbers;
  // apply live only for range/checkbox/color picker; commit numbers on change/blur.
  const _handle = handle;
  handle = function(ev, done){
    const i = ev.target;
    if(!i) return _handle(ev, done);

    // [fix] Data State / Overrides (imported XML or JSON state tables): number, range, colour and hex
    // fields used to be swallowed here (numeric index NaN) so edits never reached the export.
    if(i.dataset && i.dataset.ds!==undefined && i.dataset.n){
      const e0=byUidMain(selEls());
      if(e0 && NDT.is(e0.p[i.dataset.n])) return _handle(ev, done);
    }

    // Transparent / color mode for backgrounds
    if(i.dataset && i.dataset.colorMode){
      const n = i.dataset.colorMode;
      if(i.value==='transparent'){
        applyAll(n, e=>setProp(e,n,'transparent'));
      } else {
        // restore last solid color or white
        applyAll(n, e=>{
          const cur = getProp(e,n);
          setProp(e,n, (cur && cur!=='transparent') ? cur : '#ffffff');
        });
      }
      commit(); refresh(); return;
    }

    // Hex text field: normalize and sync color picker
    if(i.classList && i.classList.contains('hex')){
      let v = i.value.trim();
      if(!done && v && !/^(#?[0-9a-f]{0,8}|transparent|none|[a-z]*)$/i.test(v)) return;
      if(!done){
        // Live apply: as soon as the field is cleared (-> Auto) or holds a complete colour, update the cell without waiting for Tab/blur
        const ln = i.dataset.n;
        if(ln && i.dataset.ds!==undefined && /^(#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})|transparent|none)$/i.test(v)){
          /* State/Overrides colour typed by hand: update the canvas live, like normal colour fields */
          const nv2 = normalizeColor(v), di2 = +i.dataset.ds, dn2 = i.dataset.dn;
          applyAll(ln, e=>{const l=e.p[ln]; if(Array.isArray(l) && l[di2]) l[di2][dn2]=nv2});
          afterEdit();
        }
        if(ln && i.dataset.ds===undefined && (v==='' || /^(#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})|transparent|none)$/i.test(v))){
          const nv = v==='' ? '' : normalizeColor(v);
          applyAll(ln, e=>setProp(e,ln,nv));
          const cp0 = i.parentElement && i.parentElement.querySelector('input[type=color]');
          if(cp0){
            if(v==='' && /fontcolor$/i.test(ln)) cp0.value = cellInk();
            else if(/^#[0-9a-f]{6}/i.test(nv)) cp0.value = nv.slice(0,7);
          }
          afterEdit();
        }
        return;
      }
      if(done){
        v = normalizeColor(v);
        i.value = v==='transparent'?'transparent':v;
        const cp = i.parentElement && i.parentElement.querySelector('input[type=color]');
        if(cp && /^#[0-9a-f]{6}/i.test(v)) cp.value = v.slice(0,7);
        const n = i.dataset.n;
        if(n){
          if(i.dataset.ds!==undefined){
            const di=+i.dataset.ds, dn=i.dataset.dn;
            applyAll(n,e=>{const l=e.p[n]; if(l&&l[di]) l[di][dn]=v});
          } else applyAll(n,e=>setProp(e,n,v));
          afterEdit(); commit();
        }
      }
      return;
    }

    // Number fields: live preview only when value is a complete finite number; always commit on change
    const n = i.dataset && i.dataset.n;
    if(n && i.dataset.ds!==undefined && (i.type==='number' || i.type==='range')){
      const raw = i.value; if(raw==='' && !done) return;
      const num = raw==='' ? '' : Number(raw); if(num!=='' && !Number.isFinite(num)) return;
      const di=+i.dataset.ds, dn=i.dataset.dn;
      applyAll(n,e=>{const l=e.p[n]; if(Array.isArray(l)&&l[di]) l[di][dn]=num});
      if(i.type==='range'&&i.nextElementSibling) i.nextElementSibling.textContent=raw;
      afterEdit(); if(done) commit(); return;
    }
    if(n && (i.type==='number' || i.type==='range')){
      let v = i.value;
      if(i.type==='range'){
        v = v===''?'':+v;
        if(i.nextElementSibling) i.nextElementSibling.textContent = v;
        applyAll(n,e=>setProp(e,n,v));
        afterEdit();
        if(done) commit();
        return;
      }
      // type=number
      if(v==='' || v==='-' || v==='.' || v==='-.'){
        // allow empty while typing; only clear on blur/change if still empty for non-geo
        if(done && !GEO.includes(n) && n!=='rotation'){
          applyAll(n,e=>setProp(e,n,''));
          afterEdit(); commit();
        }
        return;
      }
      const num = Number(v);
      if(!Number.isFinite(num)) return;
      applyAll(n,e=>setProp(e,n,num));
      afterEdit();
      if(done) commit();
      return;
    }

    // Color picker: sync hex sibling
    if(i.type==='color' && i.dataset && i.dataset.n){
      const hx = i.parentElement && i.parentElement.querySelector('.hex');
      if(hx) hx.value = i.value;
      const nn = i.dataset.n;
      if(i.dataset.ds!==undefined){
        const di=+i.dataset.ds, dn=i.dataset.dn;
        applyAll(nn,e=>{const l=e.p[nn]; if(l&&l[di]) l[di][dn]=i.value});
      } else applyAll(nn,e=>setProp(e,nn,i.value));
      afterEdit();
      if(done) commit();
      return;
    }

    return _handle(ev, done);
  };

  // Blur on number/text props commits pending edits
  $('#pane').addEventListener('focusout', ev=>{
    const i = ev.target;
    if(!i || !i.dataset || !i.dataset.n) return;
    if(i.type==='number' || (i.tagName==='INPUT' && i.type==='text' && !i.readOnly && !i.classList.contains('hex'))){
      /* Multi-select fix: only commit when the user really changed this field. Merely visiting a field must not copy the first cell's value onto the other selected cells. */
      if(i._v0!==undefined && i.value===i._v0) return;
      handle(ev, true);
    }
  });
  $('#pane').addEventListener('focusin', ev=>{const i=ev.target;if(i&&i.dataset&&i.dataset.n!==undefined)i._v0=i.value;}, true);

  // --- Robust JSON loading ---
  function unwrapDesign(o){
    if(!o || typeof o!=='object') throw new Error('Not a JSON object');
    // direct editor export
    if(Array.isArray(o.elements)) return o;
    // nested
    if(o.design && Array.isArray(o.design.elements)) return o.design;
    if(o.data && Array.isArray(o.data.elements)) return o.data;
    if(o.page && Array.isArray(o.page.elements)) return o.page;
    // array of elements only
    if(Array.isArray(o) && o.length && (o[0].type || o[0].p)){
      return {elements:o, pageSettings:{w:1000,h:640,bg:'',grid:true,snap:true,gs:10}, zoomLevel:1};
    }
    // cells alias
    if(Array.isArray(o.cells)){
      return {elements:o.cells, pageSettings:o.pageSettings||o.page||{}, zoomLevel:o.zoomLevel||o.zoom||1, resources:o.resources};
    }
    throw new Error('JSON must contain an "elements" array (editor export format).');
  }

  const _loadJSON = loadJSON;
  loadJSON = function(o, name){
    o = unwrapDesign(o);
    // normalize element shapes (x/y/w/h vs left/top/width/height)
    o.elements = o.elements.map(e=>{
      const p = e.p || e.properties || {};
      const type = e.type || e.cellType || 'textlabel';
      return {
        type,
        x: e.x!=null ? e.x : (e.left!=null?e.left:(p.left||0)),
        y: e.y!=null ? e.y : (e.top!=null?e.top:(p.top||0)),
        w: e.w!=null ? e.w : (e.width!=null?e.width:(p.width||100)),
        h: e.h!=null ? e.h : (e.height!=null?e.height:(p.height||60)),
        rot: e.rot!=null ? e.rot : (e.rotation||p.rotation||0),
        locked: !!(e.locked || e.__rte_locked__),
        p
      };
    });
    if(o.pageSettings){
      const ps = o.pageSettings;
      if(ps.width && !ps.w) ps.w = ps.width;
      if(ps.height && !ps.h) ps.h = ps.height;
    }
    _loadJSON(o, name);
    toast('Loaded JSON'+(name?': '+name:'')+' · '+S.els.length+' cells');
  };

  // Open dialog: clearer, accepts more types, auto-load
  dlgOpen = async function(){
    const okDirty=()=>askUnsaved('Open another file?');
    if(typeof window.showOpenFilePicker==='function'){
      try{
        const oopt={id:'scada-ibms',types:[{description:'SCADA page / JSON',accept:{'application/octet-stream':['.rtpage','.zip'],'application/json':['.json']}}]};
        if(window.__lastH)oopt.startIn=window.__lastH;
        const [h]=await window.showOpenFilePicker(oopt);
        window.__lastH=h;
        const f=await h.getFile();
        if(await okDirty())openFile(f);
        return;
      }catch(err){if(err&&err.name==='AbortError')return;console.warn('[SCADA open picker unavailable]',err)}
    }
    const inp=document.createElement('input');inp.type='file';inp.accept='.rtpage,.zip,.json,application/json,application/zip';inp.style.display='none';
    inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.remove();if(f&&await askUnsaved('Open another file?'))openFile(f)};
    document.body.appendChild(inp);inp.click();
  };

  // openFile: better JSON detection (BOM, whitespace, not only PK zip)
  openFile = async function(f){
    const err = $('#err');
    try{
      const buf = new Uint8Array(await f.arrayBuffer());
      // ZIP / .rtpage
      if(buf.length>=2 && buf[0]===0x50 && buf[1]===0x4b){
        await loadRtpage(buf, f.name);
        return;
      }
      // JSON text (skip UTF-8 BOM)
      let start = 0;
      if(buf.length>=3 && buf[0]===0xEF && buf[1]===0xBB && buf[2]===0xBF) start = 3;
      const text = new TextDecoder('utf-8').decode(buf.subarray(start)).replace(/^\s+/,'');
      if(text[0]==='{' || text[0]==='['){
        loadJSON(JSON.parse(text), f.name);
        return;
      }
      throw new Error('Unrecognized file. Use .rtpage / .zip or .json design export.');
    }catch(e){
      const msg = friendlyOpenError(e);
      if(err) err.textContent = msg; else toast(msg);
    }
  };

  // Drag & drop files onto the editor (json / rtpage)
  (function enableFileDrop(){
    const zone = $('#scroll') || document.body;
    zone.addEventListener('dragover', e=>{
      if(e.dataTransfer && [...(e.dataTransfer.types||[])].includes('Files')){
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }
    });
    zone.addEventListener('drop', async e=>{
      const files = e.dataTransfer && e.dataTransfer.files;
      if(!files || !files.length) return;
      const f = files[0];
      const name = (f.name||'').toLowerCase();
      if(/\.(json|rtpage|zip)$/.test(name) || f.type==='application/json' || f.type==='application/zip'){
        e.preventDefault();
        e.stopPropagation();
        try{ await openFile(f); }catch(err){ toast(err.message||'Drop failed'); }
      }
    });
  })();

  // pickPoints filter: accept string or array from property definition
  const _pickPoints = pickPoints;
  pickPoints = function(o, cb){
    o = o || {};
    if(Array.isArray(o.filter)) o = Object.assign({}, o, {filter: o.filter.join(',')});
    return _pickPoints(o, cb);
  };

  // After canvas move/resize, keep properties panel geometry fields in sync if visible
  const _afterEdit = afterEdit;
  afterEdit = function(){
    _afterEdit();
    if(tab!=='p') return;
    const e = byUidMain(selEls());
    if(!e) return;
    const pane = $('#pane');
    if(!pane) return;
    const focus = document.activeElement;
    // update geometry inputs only if user is not typing in them
    ['width','height','top','left','rotation'].forEach(n=>{
      const inp = pane.querySelector(`input[data-n="${n}"]`);
      if(inp && focus!==inp){
        const v = getProp(e,n);
        if(String(inp.value)!==String(v??'')) inp.value = v??'';
      }
    });
  };

  // Improve pInput color display for transparent
  const __pInput = pInput;
  pInput = function(e, pr, val, attrs, dis){
    if(pr.type==='color'){
      const n = pr.name, v = val;
      // Auto ink: empty / default font colour on text cells follows the theme (same rule the canvas uses)
      const au = (typeof isAutoInk==='function') && isAutoInk(e, n, v);
      const pickInk = () => '#000000';
      const c = au ? pickInk() : (/^#[0-9a-f]{6}/i.test(v||'') ? v.slice(0,7) : ((n==='fontcolor' || /fontcolor$/i.test(n)) && !(v||'').trim() ? pickInk() : '#000000'));
      const bgProp = (/back_color|background_color|plate_color|background/i.test(n)||/background/i.test(pr.label||''))&&!/text/i.test(e.type);/* Text cells: no Color/Transparent dropdown (type 'transparent' in the hex box if needed) */
      const isTrans = v==='transparent' || v==='none';
      return `<span class="cw"><input type="color" ${attrs} value="${c}"${dis}${isTrans?' style="opacity:.35"':''}><input type="text" class="hex" ${attrs} value="${esc(isTrans?'transparent':(au?'':(v??'')))}" placeholder="${au?'Auto (follows theme)':'#RRGGBB or transparent'}"${au?' title="Auto: follows the theme / page background until you pick a colour"':''}${dis}>${bgProp?`<select data-color-mode="${esc(n)}" title="Background mode" style="max-width:112px"${dis}><option value="color"${isTrans?'':' selected'}>Color</option><option value="transparent"${isTrans?' selected':''}>Transparent</option></select>`:''}</span>`;
    }
    if(pr.type==='int'||pr.type==='double'||pr.type==='animation_frame'){
      return `<input type="number" step="${pr.type==='double'?'any':1}" ${attrs} value="${esc(val??'')}"${dis} title="${esc(pr.name)}">`;
    }
    return __pInput(e, pr, val, attrs, dis);
  };

  // status hint once
  console.info('[SCADA] Fix pack loaded: JSON open/drop + properties UX');
})();


/* ---- next script block ---- */
;

/* PRO COMPATIBILITY LAYER
   Native IBMS export contract: {resources:{...}, cells:[{left,top,width,height,type,id,properties:[...]}]}
   Keeps the original property names/types and resource paths when importing/exporting.
*/
(function(){
 const nativeTypeMap={
  multistaterectangle:'multistaterectangle',multistateellipse:'multistateellipse',
  multistatetriangle:'multistatetriangle',textlabel:'textlabel',digitaltext:'digitaltext',
  digitalimage:'digitalimage',digitalanimation:'digitalanimation',
  selectioncommand:'selectioncommand',navigationbutton:'navigationbutton',
  valuecommand:'valuecommand',analogtext:'analogtext'
 };
 const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
 const clone=v=>JSON.parse(JSON.stringify(v));
 const nativePropMap=new WeakMap();
 const originalJsonPayload=window.jsonPayload;
 function sourceCellsToEditor(o){
  if(!Array.isArray(o.cells))return null;
  clearRes();ZX.extra={};ZX.thumb=null;ZX.cfg='';
  for(const [path,b64] of Object.entries(o.resources||{})){
   const m=/^resources\/(images|animations)\/(.+)$/.exec(path);
   if(m){try{addRes(m[1],m[2],b642ab(b64))}catch(err){console.warn('Resource skipped:',path,err)}}
  }
  const cells=o.cells.map((c,index)=>{
   const type=nativeTypeMap[String(c.type||'').toLowerCase()]||String(c.type||'textlabel').toLowerCase();
   const list=Array.isArray(c.properties)?clone(c.properties):[];
   const p={id:c.id||'cell_'+(index+1)};
   for(const item of list){
    if(!item||typeof item.name!=='string')continue;
    if(Object.prototype.hasOwnProperty.call(item,'value')){let v=clone(item.value);if(typeof v==='string'&&(item.type==='boolean'||BOOLN.has(item.name))&&/^(true|false)$/i.test(v.trim()))v=v.trim().toLowerCase()==='true';p[item.name]=v}
   }
   p.id=c.id||p.id;if(type==='table')tblFix(p);const __rot=num(p.rotation);delete p.rotation;if(/chart$/.test(type)&&!Array.isArray(p.series))p.series=seriesFromFile(p);
   // Preserve original type descriptors and property ordering for loss-minimizing export.
   const editorCell={
    uid:'u'+uidn++,type,x:num(c.left),y:num(c.top),
    w:Math.max(1,num(c.width)),h:Math.max(1,num(c.height)),
    rot:num(c.rotation_angle||c.rotation||__rot||0),
    locked:String(p.__rte_locked__||'false')==='true',p,bgSig:Math.floor(Math.max(1,num(c.width)))+'x'+Math.floor(Math.max(1,num(c.height)))+'|'+String(p.back_color||'').trim(),
    raw:{nativeType:c.type,nativeProperties:list,nativeCellExtras:Object.fromEntries(Object.entries(c).filter(([k])=>!['left','top','width','height','type','id','properties'].includes(k)))}
   };
   nativePropMap.set(editorCell,{nativeType:c.type,nativeProperties:list});
   return editorCell;
  });
  S.els=cells;const __o={ox:0,oy:0};cells.forEach(e=>{__o.ox=Math.min(__o.ox,Math.floor(e.x));__o.oy=Math.min(__o.oy,Math.floor(e.y))});cells.forEach(e=>{e.x-=__o.ox;e.y-=__o.oy});
  const maxX=Math.max(1000,...cells.map(e=>e.x+e.w));
  const maxY=Math.max(640,...cells.map(e=>e.y+e.h));
  S.page={w:Math.ceil(maxX),h:Math.ceil(maxY),bg:'',grid:true,snap:false,gs:10,ox:__o.ox,oy:__o.oy,
    objectType:o.objectType||o.pageType||'Main Page'};
  S.zoom=1;
  finishLoad((fileName||'IBMS-Import') .replace(/\.(json|rtpage)$/i,'')+'.rtpage',1);
  toast('Imported native IBMS JSON: '+cells.length+' cells · '+Object.keys(RES.images).length+' images · '+Object.keys(RES.animations).length+' animations');
  return true;
 }
 const baseLoadJSON=window.loadJSON;
 window.loadJSON=function(o,name){
  if(o&&Array.isArray(o.cells)&&!Array.isArray(o.elements)){
   fileName=name||'IBMS-Import.rtpage';
   return sourceCellsToEditor(o);
  }
  return baseLoadJSON(o,name);
 };
 window.jsonPayload=function(withRes){
  ensureNoImageResource();
  // Export the requested native format, not the editor's internal {elements} format.
  const out={resources:{},cells:[]};
  for(const kind of ['images','animations']){
   const folder=kind==='images'?'images':'animations';
   for(const [name,res] of Object.entries(RES[kind]||{})){
    out.resources['resources/'+folder+'/'+name]=ab2b64(res.bytes);
   }
  }
  out.cells=S.els.map(e=>{
   let raw=e.raw&&Array.isArray(e.raw.nativeProperties)?clone(e.raw.nativeProperties):Array.isArray(e.raw)?e.raw.map(a=>{const q={...a};delete q.__originalValue;delete q.__hadValue;if(Object.prototype.hasOwnProperty.call(a,'__hadValue')){if(a.__hadValue)q.value=a.__originalValue;else delete q.value}return q}):[];
   // Native IBMS files use compact property records: {name, value, type}.
   // Strip editor-only descriptor fields added by the properties panel.
   raw=raw.map(p=>{
    if(!p||typeof p!=='object')return p;
    const q={name:p.name};
    if(Object.prototype.hasOwnProperty.call(p,'value'))q.value=clone(p.value);
    if(Object.prototype.hasOwnProperty.call(p,'type'))q.type=p.type;
    return q;
   });
   // The lock flag is a native property when present; keep its original single entry.
   const lockSeen=new Set();
   raw=raw.filter(p=>{
    if(p&&p.name==='__rte_locked__'){
     if(lockSeen.has(p.name))return false;
     lockSeen.add(p.name);
    }
    return true;
   });
   // Optional image fields in Customization (and other optional image properties)
   // must not be emitted when the user has selected No Image / cleared the picker.
   // Remove stale imported raw entries first, then skip empty values during the merge.
   const optionalImageNames=new Set(propsOf(e.type)
    .filter(pr=>pr&&/^resource\/(image|animation)$/.test(pr.type)&&String(pr.required).toLowerCase()!=='true')
    .map(pr=>pr.name));
   const hasImageValue=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
   raw=raw.filter(p=>!(p&&optionalImageNames.has(p.name)&&!hasImageValue(e.p[p.name])));
   /* drop a stale chart series copy that would keep old point names */
   if(/chart$/.test(e.type))raw=raw.filter(p=>!(p&&p.name==='series'));
   const indicesByName=new Map();raw.forEach((p,i)=>{if(p&&typeof p.name==='string'){if(!indicesByName.has(p.name))indicesByName.set(p.name,[]);indicesByName.get(p.name).push(i)}});
   const values={...e.p};
   if(/chart$/.test(e.type)&&Array.isArray(e.p.series)){delete values.series;const sr=e.p.series,nm=['property'];[1,2,3].forEach(k=>{if(sr[k-1])nm.push('bar-color-'+k,'legend-title-'+k,'bar-type-'+k)});nm.forEach(n=>{const v=valStr(e,n,0,0);if(n==='property'&&!v&&!indicesByName.has(n))return;values[n]=v})}
   // Native geometry is stored both as top-level fields and property entries in many IBMS exports.
   values.id=e.p.id||'';
   if(raw.some(p=>p&&p.name==='__rte_locked__'))values.__rte_locked__=String(!!e.locked);
   const __ox=(S.page&&S.page.ox)||0,__oy=(S.page&&S.page.oy)||0;values.left=String(e.x+__ox);values.top=String(e.y+__oy);values.width=String(e.w);values.height=String(e.h);delete values.rotation;if(e.rot||indicesByName.has('rotation'))values.rotation=String(e.rot||0);
   for(const [name,value] of Object.entries(values)){
    if(name.startsWith('__editor_')||name.startsWith('editor.')||name.startsWith('__style.')||false)continue;
    if(optionalImageNames.has(name)&&!hasImageValue(value))continue;
    const indices=indicesByName.get(name);
    if(name==='digitaltransform'&&Array.isArray(value)&&!value.length){if(!(indices&&indices.length))continue;indices.forEach(idx=>{raw[idx]={...raw[idx],value:''}});continue}/* v1.75 */
    if(name==='__rte_locked__'&&(!indices||!indices.length))continue;
    if(indices&&indices.length){
     const last=raw[indices[indices.length-1]],lastValue=last&&last.value;
     if(JSON.stringify(lastValue)!==JSON.stringify(value))indices.forEach(idx=>{raw[idx]={...raw[idx],value:clone(value)}});
    }else{
     let typ='';
     if(typeof value==='boolean')typ='boolean';
     else if(typeof value==='number')typ='int';
     else if(name==='property')typ='property';
     raw.push({name,value:clone(value),type:typ});
    }
   }
   // Keep original property list order, but make sure required geometry/id fields exist.
   const top={left:String(e.x+__ox),top:String(e.y+__oy),width:String(e.w),height:String(e.h),
    type:(e.raw&&e.raw.nativeType)||e.type,id:e.p.id||''};
   const extras=e.raw&&e.raw.nativeCellExtras?clone(e.raw.nativeCellExtras):(e.rawCellExtras?clone(e.rawCellExtras):{});
   return {...extras,...top,properties:raw};
  });
  return JSON.stringify(out,null,2);
 };
 // Explicit native-format export label and explanatory copy.
 // Add quick actions that genuinely operate on the current editor state.
 document.addEventListener('DOMContentLoaded',()=>{
  const pp=document.getElementById('pp');
  if(pp&&!document.getElementById('pro-import-note')){
   const note=document.createElement('div');note.id='pro-import-note';
   note.textContent='Synoptix · Real Time Page Editor';
   pp.appendChild(note);
  }
 });
})();


/* ---- next script block ---- */
;

(function(){
 const $id=id=>document.getElementById(id);
 function validateNativeExport(){
  let data;try{data=JSON.parse(window.jsonPayload(true))}catch(e){return{ok:false,errors:['JSON serialization failed: '+e.message],data:null}}
  const errors=[];
  if(!data||typeof data!=='object'||!data.resources||typeof data.resources!=='object'||!Array.isArray(data.cells))errors.push('Expected root { resources, cells }.');
  (data.cells||[]).forEach((c,i)=>{
   ['left','top','width','height','type','id','properties'].forEach(k=>{if(!(k in c))errors.push(`Cell ${i+1}: missing ${k}.`)});
   if(!Array.isArray(c.properties))errors.push(`Cell ${i+1}: properties must be an array.`);
   else c.properties.forEach((p,j)=>{if(!p||typeof p.name!=='string')errors.push(`Cell ${i+1}, property ${j+1}: invalid property name.`)});
  });
  Object.keys(data.resources||{}).forEach(k=>{if(!/^resources\/(images|animations)\//.test(k))errors.push('Unexpected resource path: '+k)});
  return{ok:errors.length===0,errors,data};
 }
 function exportWarnings(data){const w=[],ids={};S.els.forEach(e=>{ids[e.p.id]=(ids[e.p.id]||0)+1});
  Object.entries(ids).forEach(([k,n])=>{if(n>1)w.push('Duplicate cell ID "'+k+'" used '+n+' times')});
  if(S.els.some(e=>e.type==='table'))w.push('Tables are exported as native Color Rectangle + Text Label cells (one pair per table cell).');
  
  S.els.forEach(e=>{if(/chart$/.test(e.type)&&Array.isArray(e.p.series)&&e.p.series.length>3)w.push('"'+e.p.id+'": native format holds 3 series; extra series are dropped.')});
  return w}
 function missingRes(){const m=new Map();S.els.forEach(e=>Object.entries(e.p).forEach(([k,v])=>{if(/image$/.test(k)&&typeof v==='string'&&v&&!resUrl(v)){if(!m.has(v))m.set(v,new Set());m.get(v).add(e.p.id||e.type)}}));return m}
 function resPanel(){const miss=missingRes(),have=[...Object.entries(RES.images),...Object.entries(RES.animations)].filter(([n])=>!window.__usedResSet||window.__usedResSet()(n));let h='';
  if(miss.size)h+='<div style="border:1px solid #f59e0b;border-radius:8px;padding:8px;margin-bottom:8px"><div style="font-weight:600;color:#b45309;margin-bottom:6px">⚠ '+miss.size+' missing resource'+(miss.size>1?'s':'')+'</div><div style="max-height:150px;overflow:auto">'+[...miss].map(([n,c])=>'<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:36px;height:28px;flex:none;display:grid;place-items:center;border:1px dashed #f59e0b;border-radius:4px;background:#f59e0b22;font-size:15px">🖼️</span><span style="min-width:0;flex:1"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+esc(n)+'">'+esc(n)+'</div><div style="font-size:10px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">used by '+esc([...c].join(', '))+'</div></span></div>').join('')+'</div></div>';
  if(have.length)h+='<div style="display:flex;flex-wrap:wrap;gap:6px;max-height:110px;overflow:auto;margin-bottom:8px">'+have.slice(0,60).map(([n,r])=>'<img src="'+esc(r.url)+'" title="'+esc(n)+'" alt="" style="width:36px;height:28px;object-fit:contain;border:1px solid var(--line);border-radius:4px;background:#fff">').join('')+(have.length>60?'<span style="color:var(--mute);font-size:11px;align-self:center">+'+(have.length-60)+'</span>':'')+'</div>';
  return h}
 window.validateNativeExport=validateNativeExport;
 window.dlgExport=function(){
  const check=validateNativeExport();
  if(!check.ok){showDlg(`<h3>JSON validation failed</h3><div class="pro-ai-result">${esc(check.errors.join('\n'))}</div><div class="acts"><button class="b" data-x="1">Close</button></div>`);return}
  // Export JSON: Save-as window, starting in the last opened/saved folder
  const warns=exportWarnings(check.data);
  const __fn=baseName()+'.json';saveFile(__fn,JSON.stringify(check.data,null,2)).then(ok=>{if(!ok)return;
   /* v1.78: the toast now says what the warning really is (it used to always claim "missing resources") */
   const miss=missingRes();if(miss.size)warns.unshift(miss.size+' missing resource(s) were not included: '+[...miss.keys()].slice(0,3).join(', ')+(miss.size>3?' ...':''));
   const real=warns.filter(w=>!/^Tables are exported as native/.test(w));/* v1.79: the table note is only informational, not shown as a warning */
   if(!real.length){toast('Exported '+__fn);return}
   if(miss.size)toast('Exported '+__fn+' with '+real.length+' warning(s): '+real[0]);
   else toast('Exported '+__fn+' with '+real.length+' warning(s): '+real.join(' | '))});
 };

})();


/* ---- next script block ---- */
;

(function(){
 const pane=document.getElementById('pane');
 const oldPInput=window.pInput;
 const h=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 function imagePicker(e,pr,val,attrs,dis){
  const kind=pr.type==='resource/animation'?'animations':'images';
  const items=visibleImageEntries(kind);
  const current=String(val??'');
  const selected=RES[kind]?.[current];
  const mName=/data-n="([^"]*)"/.exec(attrs||'');
  const mDs=/data-ds="([^"]*)"/.exec(attrs||'');
  const mDn=/data-dn="([^"]*)"/.exec(attrs||'');
  const pn=(mDs&&mName)?mName[1]:pr.name; /* inside State/Overrides: parent property (digitaltransform), the state key is in data-ds / data-dn */
  const meta=`data-pro-img-name="${h(pr.name)}" ${mDs?`data-pro-img-ds="${h(mDs[1])}"`:''} ${mDn?`data-pro-img-dn="${h(mDn[1])}"`:''}`;
  const preview=selected?.url||((/^data:image\//i.test(current)||/^https?:\/\//i.test(current))?current:'');
  const title=current?current:'(No image selected)';
  const options=[...(current&&!RES[kind]?.[current]?[{name:current,url:preview,missing:true}]:[]),...items.map(([name,r])=>({name,url:r.url,bytes:r.bytes?.length||0}))];
  return `<details class="pro-image-picker" data-pro-img-kind="${kind}" data-pro-img-current="${h(current)}" data-pro-img-name="${h(pn)}" ${mDs?`data-pro-img-ds="${h(mDs[1])}"`:''} ${mDn?`data-pro-img-dn="${h(mDn[1])}"`:''} ${dis?'data-disabled="1"':''}>
   <summary title="Click to load and browse all ${h(kind==='images'?'images':'animations')}">${preview?`<img class="pro-img-thumb" src="${h(preview)}" alt="">`:'<span class="pro-img-thumb" style="display:grid;place-items:center;color:#94a3b8">▧</span>'}<span class="pro-img-name">${h(title)}</span><span class="pro-img-caret">▾</span></summary>
   <div class="pro-image-options"><div class="pro-image-empty">Click to load available files…</div></div>
  </details>
  <div style="display:flex;gap:6px;align-items:center;margin-top:5px"><label class="b mini">Upload<input type="file" hidden accept="${kind==='animations'?'.gif,image/gif':'image/*'}" data-x2file="1" data-x2n="${h(pn)}" data-x2kind="${kind}" ${mDs?`data-x2ds="${h(mDs[1])}"`:''} ${mDn?`data-x2dn="${h(mDn[1])}"`:''} ${dis}></label><button type="button" class="b mini" data-pro-img-clear="1" data-pro-img-name="${h(pn)}" ${mDs?`data-pro-img-ds="${h(mDs[1])}"`:''} ${mDn?`data-pro-img-dn="${h(mDn[1])}"`:''} ${dis}>Remove Image</button><span class="pro-img-count" style="font-size:10px;color:var(--mute)">${items.length} ${kind}</span></div>`;
 }
 if(typeof oldPInput==='function'){
  window.pInput=function(e,pr,val,attrs,dis){
   if(pr.type==='resource/image'||pr.type==='resource/animation')return imagePicker(e,pr,val,attrs,dis);
   return oldPInput(e,pr,val,attrs,dis);
  };
 }
 // Populate the picker at click-time, not only when the property panel first renders.
 // This ensures every resource imported from the current JSON/.rtpage is shown.
 function populateImagePicker(details){
  if(!details || details.dataset.disabled==='1')return;
  const kind=details.dataset.proImgKind==='animations'?'animations':'images';
  const current=details.dataset.proImgCurrent||'';
  const list=details.querySelector('.pro-image-options');if(!list)return;
  const entries=visibleImageEntries(kind);
  const rows=[];
  const propMeta=`data-pro-img-name="${h(details.dataset.proImgName||'')}" ${details.dataset.proImgDs!==undefined?`data-pro-img-ds="${h(details.dataset.proImgDs)}"`:''} ${details.dataset.proImgDn!==undefined?`data-pro-img-dn="${h(details.dataset.proImgDn)}"`:''}`;
  rows.push(`<button type="button" class="pro-image-option" data-pro-img-select="" ${propMeta}><span class="pro-img-thumb" style="display:grid;place-items:center;color:#94a3b8">×</span><span class="pro-img-label">(None)</span></button>`);
  for(const [name,r] of entries){
   const url=r&&r.url?r.url:'';
   const size=r&&r.bytes?r.bytes.length:0;
   rows.push(`<button type="button" class="pro-image-option" data-pro-img-select="${h(name)}" ${propMeta} aria-selected="${name===current?'true':'false'}">${url?`<img src="${h(url)}" alt="">`:'<span class="pro-img-thumb" style="display:grid;place-items:center">?</span>'}<span class="pro-img-label" title="${h(name)}">${h(name)}</span><span class="pro-img-size">${size?Math.max(1,Math.round(size/1024))+' KB':''}</span></button>`);
  }
  list.innerHTML=entries.length?rows.join(''):'<div class="pro-image-empty">No images found in the imported file. Use Upload to add images.</div>';
  details.dataset.proImgLoaded='1';
  const count=details.querySelector('.pro-img-count');if(count)count.textContent=entries.length+' files';
 }
 if(pane)pane.addEventListener('click',ev=>{
  const summary=ev.target.closest('.pro-image-picker > summary');
  if(summary){populateImagePicker(summary.parentElement);}
 });
 // Resource selection: apply to all selected compatible cells and preserve nested property mappings.
 if(pane)pane.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-pro-img-select],[data-pro-img-clear]');if(!b)return;
  if(b.closest('.pro-image-picker')?.dataset.disabled==='1'||b.disabled)return;
  const n=b.dataset.proImgName||'',ds=b.dataset.proImgDs,dn=b.dataset.proImgDn,value=b.hasAttribute('data-pro-img-clear')?'':(b.dataset.proImgSelect||'');
  if(ds!==undefined){
   applyAll(n,e=>{const list=e.p[n];if(NDT.is(list))NDT.setDS(e,n,ds,dn,value);else if(Array.isArray(list)&&list[+ds])list[+ds][dn]=value});
  }else{
   applyAll(n,e=>setProp(e,n,value));
  }
  if(typeof commit==='function')commit();
  if(typeof refresh==='function')refresh();
  const d=b.closest('details');if(d)d.open=false;
  if(typeof toast==='function')toast(value?'Selected image: '+value:'Image cleared');
 });
 console.info('[SCADA] User refinements loaded: Fit Page only, frameless page, image previews with names.');
})();


/* ---- next script block ---- */
;

(function(){
 const pane=document.getElementById('pane');
 if(!pane) return;
 const safeToast=m=>{try{toast(m)}catch(_e){__dbg(_e)}};
 function targets(){return (typeof selEls==='function'?selEls():[]).filter(e=>!e.locked)}
 function writeValue(el,commitNow){
  if(!el||!el.dataset||el.dataset.proHandled==='1')return;
  const n=el.dataset.n;
  if(!n || el.type==='file' || el.dataset.file!==undefined || el.dataset.x2file!==undefined || el.dataset.li!==undefined || el.dataset.pg || el.dataset.geo || el.dataset.style || el.dataset.colorMode || el.dataset.fs!==undefined || el.classList.contains('hex'))return;
  if(el.dataset.proImgSelect!==undefined)return;
  if(el.dataset.anBval!==undefined)return; /* v1.56: analog boundary field is handled by the analog state editor */
  if(n==='digitaltransform' && el.dataset.ds===undefined)return; /* v1.56: a State/Overrides table is never a scalar */
  if(el.readOnly || el.disabled)return;
  let v=el.type==='checkbox'?el.checked:el.value;
  if(el.type==='number'||el.type==='range'){
   if(v==='')return;
   v=Number(v);if(!Number.isFinite(v))return;
  }
  const list=targets().filter(e=>e===byUidMain(selEls())||GEO.includes(n)||n==='rotation'||propsOf(e.type).some(q=>q.name===n));if(!list.length)return;
  const ds=el.dataset.ds, dn=el.dataset.dn;
  list.forEach(e=>{
   if(ds!==undefined){const a=e.p[n];if(Array.isArray(a)&&a[+ds])a[+ds][dn]=v}
   else if(typeof setProp==='function')setProp(e,n,v);else e.p[n]=v;
  });
  if(typeof afterEdit==='function')afterEdit();
  if(commitNow&&typeof commit==='function')commit();
 }
 // Capture first so every ordinary property field (including text/value fields) is written reliably.
 const WO=(t,f,d)=>(window.__withOwner||((_t,g)=>g()))(t,f,d);
 pane.addEventListener('input',ev=>WO(ev.target,()=>writeValue(ev.target,false),false),true);
 pane.addEventListener('change',ev=>WO(ev.target,()=>writeValue(ev.target,true),true),true);
 // Resource chooser: apply selected resource to the currently selected, unlocked cell(s).
 document.addEventListener('click',ev=>{
  const b=ev.target.closest&&ev.target.closest('[data-pro-img-select]');if(!b)return;
  const n=b.dataset.proImgName||'',ds=b.dataset.proImgDs,dn=b.dataset.proImgDn,value=b.dataset.proImgSelect||'';
  const list=targets().filter(e=>propsOf(e.type).some(q=>q.name===n));if(!list.length){safeToast('Select an unlocked cell that has this image property.');return}
  list.forEach(e=>{
   if(ds!==undefined){const a=e.p[n];if(NDT.is(a))NDT.setDS(e,n,ds,dn,value);else if(Array.isArray(a)&&a[+ds])a[+ds][dn]=value}
   else if(typeof setProp==='function')setProp(e,n,value);else e.p[n]=value;
  });
  if(typeof commit==='function')commit();if(typeof refresh==='function')refresh();
  safeToast(value?'Image applied: '+value:'Image cleared');
 },true);
 // The file input is delegated at document level so it keeps working after the properties panel rerenders.
 document.addEventListener('change',async ev=>{
  const i=ev.target;if(!i||!i.matches||!i.matches('input[data-x2file="1"]'))return;
  const files=[...(i.files||[])];if(!files.length)return;
  const list=targets();if(!list.length){safeToast('Select an unlocked cell before uploading an image.');i.value='';return}
  try{
   const kind=i.dataset.x2kind==='animations'?'animations':'images';
   const name=await uploadFiles(files,kind);const n=i.dataset.x2n||'';
   const ds=i.dataset.x2ds,dn=i.dataset.x2dn;
   list.forEach(e=>{
    if(ds!==undefined){const a=e.p[n];if(NDT.is(a))NDT.setDS(e,n,ds,dn,name);else if(Array.isArray(a)&&a[+ds])a[+ds][dn]=name}
    else if(typeof setProp==='function')setProp(e,n,name);else e.p[n]=name;
   });
   if(typeof commit==='function')commit();if(typeof refresh==='function')refresh();
   safeToast('Uploaded and applied: '+name);
  }catch(err){safeToast('Image upload failed: '+(err&&err.message||err))}
 },true);
 console.info('[SCADA] Property editor reliability patch active.');
})();


/* ---- next script block ---- */
;

(function(){
  // Make every resource embedded in an imported native JSON available to the
  // Customization image/animation picker, including inline base64 cell images.
  const originalLoad = window.loadJSON;
  const decode = value => {
    if (typeof value !== 'string' || !value) return null;
    let raw = value, mime = '';
    const data = /^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i.exec(value);
    if (data) { mime = data[1].toLowerCase(); raw = data[2]; }
    raw = raw.replace(/^\s+|\s+$/g, '').replace(/\s/g, '');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(raw) || raw.length < 80) return null;
    try {
      const bin = atob(raw), bytes = new Uint8Array(bin.length);
      for (let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
      if (!mime) {
        if (bytes[0]===0x89 && bytes[1]===0x50 && bytes[2]===0x4e && bytes[3]===0x47) mime='image/png';
        else if (bytes[0]===0xff && bytes[1]===0xd8) mime='image/jpeg';
        else if (bytes[0]===0x47 && bytes[1]===0x49 && bytes[2]===0x46) mime='image/gif';
        else if (bytes[0]===0x52 && bytes[1]===0x49 && bytes[2]===0x46 && bytes[3]===0x46) mime='image/webp';
        else return null;
      }
      const ext = mime==='image/jpeg'?'jpg':mime==='image/gif'?'gif':mime==='image/webp'?'webp':'png';
      return {bytes,ext};
    } catch (_) { return null; }
  };
  function importExtraAssets(payload){
    if (!payload || typeof payload!=='object') return;
    window.__scadaInlineImageKeys=new Set();
    let added=0;
    const resources=payload.resources||{};
    for (const [path,value] of Object.entries(resources)) {
      const match=String(path).match(/(?:^|\/)(images|animations)\/(.+)$/i);
      if (!match || typeof value!=='string') continue;
      const kind=match[1].toLowerCase(), name=match[2];
      if (RES[kind] && !RES[kind][name]) {
        const decoded=decode(value);
        if (decoded) { addRes(kind,name,decoded.bytes); added++; }
      }
    }
    // Some IBMS exports keep image bytes directly in cell properties instead
    // of referring to resources/images/<filename>.
    let inlineIndex=0;
    for (const cell of (Array.isArray(payload.cells)?payload.cells:[])) {
      for (const prop of (Array.isArray(cell.properties)?cell.properties:[])) {
        if (!prop || typeof prop.name!=='string' || !/image|animation|picture|icon/i.test(prop.name) || /^(shape_image|animated_image|button_image|pressed_button_image|control_image|control_image_pressed)$/.test(prop.name)) continue;
        const decoded=decode(prop.value);
        if (!decoded) continue;
        const L=prop.value.length,key=L+'_'+prop.value.slice(0,64)+'_'+prop.value.slice(L>>1,(L>>1)+64)+'_'+prop.value.slice(-64);
        window.__scadaInlineImageKeys=window.__scadaInlineImageKeys||new Set();
        if (window.__scadaInlineImageKeys.has(key)) continue;
        window.__scadaInlineImageKeys.add(key);
        let name='Embedded_'+prop.name.replace(/[^a-z0-9_-]/gi,'_')+'_'+(++inlineIndex)+'.'+decoded.ext;
        let suffix=2,base=name.replace(/\.[^.]+$/,'');
        while (RES.images[name]) name=base+'_'+(suffix++)+'.'+decoded.ext;
        addRes('images',name,decoded.bytes); added++;
      }
    }
    if (added && typeof refresh==='function') refresh();
    if (added) console.info('[SCADA] Imported image assets added to picker:',added);
  }
  if (typeof originalLoad==='function') {
    window.loadJSON=function(payload,name){
      const result=originalLoad.call(this,payload,name);
      if (result && typeof result.then==='function') return result.then(v=>{importExtraAssets(payload);return v;});
      importExtraAssets(payload);
      return result;
    };
  }
})();


/* ---- next script block ---- */
;

/*
 * Native IBMS JSON export compatibility:
 * - Preserve the exact native top-level {resources, cells} shape.
 * - Preserve structured property values as objects/arrays (without scalar type descriptors).
 * - Preserve all cell-level native extras such as bg.
 * - Keep original embedded resource payloads if an editor-side resource was not re-registered.
 */
(function(){
  let lastImportedNative = null;
  window.__resetNativeImport=()=>{lastImportedNative=null};
  window.__dropNativeRes=(kind,name)=>{if(lastImportedNative&&lastImportedNative.resources)delete lastImportedNative.resources['resources/'+kind+'/'+name]};
  const originalLoadJSON = window.loadJSON;
  if (typeof originalLoadJSON === 'function') {
    window.loadJSON = function(payload, name) {
      if (payload && Array.isArray(payload.cells) && payload.resources && typeof payload.resources === 'object') {
        try { lastImportedNative = JSON.parse(JSON.stringify(payload)); } catch (_) { lastImportedNative = null; }
      } else {
        lastImportedNative = null;
      }
      return originalLoadJSON.apply(this, arguments);
    };
  }
  const previousJsonPayload = window.jsonPayload;
  if (typeof previousJsonPayload !== 'function') return;
  window.jsonPayload = function(withRes){
    const payload = JSON.parse(previousJsonPayload.call(this, true));
    if (!payload || !Array.isArray(payload.cells)) return JSON.stringify(payload, null, 2);

    // Include every original resource path, without overwriting any updated resource.
    if (!payload.resources || typeof payload.resources !== 'object') payload.resources = {};
    if (lastImportedNative && lastImportedNative.resources) {
      for (const [path, data] of Object.entries(lastImportedNative.resources)) {
        if (!(path in payload.resources)) payload.resources[path] = data;
      }
    }

    // Ensure all imported cells retain their original non-standard cell-level fields.
    // Current editor output wins for geometry, type, id and properties.
    for (const cell of payload.cells) {
      if (!cell || typeof cell !== 'object') continue;
      if (lastImportedNative && Array.isArray(lastImportedNative.cells)) {
        const source = lastImportedNative.cells.find(s => s && String(s.id) === String(cell.id));
        if (source) {
          for (const [key, value] of Object.entries(source)) {
            if (!['left','top','width','height','type','id','properties'].includes(key) &&
                !Object.prototype.hasOwnProperty.call(cell, key)) {
              cell[key] = value;
            }
          }
        }
      }
      if (!Array.isArray(cell.properties)) continue;
      cell.properties = cell.properties.map(function(prop){
        if (!prop || typeof prop !== 'object') return prop;
        const out = Object.assign({}, prop);
        // Match native JSON: structured values are JSON objects/arrays, not typed scalars.
        if (Object.prototype.hasOwnProperty.call(out, 'value') &&
            out.value !== null && typeof out.value === 'object') delete out.type;
        return out;
      });
    }
    return JSON.stringify(payload, null, 2);
  };
})();


/* ---- next script block ---- */
;

/*
 * Official-format JSON export parity (fixes the "16 MB vs 5 MB" gap).
 * The official RT software, when exporting a .rtpage to JSON, does more than copy layout.xml:
 *   1. every property value is a STRING ("0", "false", "50") - never number/boolean
 *   2. XML-string values are converted to JSON:
 *        digitaltransform (<DigitalTransform>) -> {type,boundaries,values,default,nodata}
 *        item_list (<Items>)                   -> [{label,value}]
 *        property (<Property name type/>)      -> {name,type}
 *      and the scalar "type" descriptor is dropped for those structured values
 *   3. digitalanimation: the animation image is embedded as base64 in the cell ("animated_image")
 *      and in every state of its digitaltransform (static PNG frame when speed = 0, the GIF otherwise)
 *   4. navigationbutton: button_image / pressed_button_image (rendered PNG of the button)
 *      valuecommand:     control_image / control_image_pressed (rendered PNG of the control)
 * This layer reproduces all of that. Images that need rendering are produced asynchronously by
 * prepareOfficialAssets(), which runs automatically just before the Export dialog is built.
 */
(function(){
 const GEN={frames:{},starts:{},btn:{},ctl:{},shape:{}};
 const kids=el=>[...el.children];
 const isStr=v=>typeof v==='string';
 const scalar=v=>v===undefined||v===null?undefined:typeof v==='boolean'?(v?'true':'false'):typeof v==='number'?String(v):v;
 const pngOf=cv=>cv.toDataURL('image/png').split(',')[1];
 const resOf=name=>{if(!name)return null;for(const k of['animations','images']){const r=RES[k]&&RES[k][name];if(r)return{kind:k,name,res:r}}return null};

 // ---------- XML -> JSON converters ----------
 function xmlProps(st){return kids(st).filter(x=>x.tagName==='Property').map(pe=>{const o={name:pe.getAttribute('name')};const ve=kids(pe).find(x=>x.tagName==='Value');if(ve)o.value=ve.textContent;const t=pe.getAttribute('type');if(t!==null)o.type=t;return o})}
 function xmlState(st){return{properties:xmlProps(st),value:st.getAttribute('value')||''}}
 function parseXml(s){const d=new DOMParser().parseFromString(s,'text/xml');return d.querySelector('parsererror')?null:d.documentElement}
 function dtFromXml(s){
  const root=parseXml(s);if(!root||root.tagName!=='DigitalTransform')return null;
  const out={type:root.getAttribute('type')||'VALUE',boundaries:[]};
  const sec=n=>kids(root).find(x=>x.tagName===n);
  const b=sec('Boundaries');if(b)out.boundaries=kids(b).map(x=>{const o={};[...x.attributes].forEach(a=>o[a.name]=a.value);const p=xmlProps(x);if(p.length)o.properties=p;return o});
  const v=sec('Values');out.values=v?kids(v).filter(x=>x.tagName==='State').map(xmlState):[];
  const d=sec('Default'),n=sec('NoData');
  const d1=d&&kids(d).find(x=>x.tagName==='State'),n1=n&&kids(n).find(x=>x.tagName==='State');
  if(d1)out.default=xmlState(d1);if(n1)out.nodata=xmlState(n1);
  return out}
 function itemsFromXml(s){const root=parseXml(s);if(!root||root.tagName!=='Items')return null;return kids(root).filter(x=>x.tagName==='Item').map(x=>{const o={};[...x.attributes].forEach(a=>o[a.name]=a.value);return o})}
 function pointFromXml(s){const root=parseXml('<r>'+s+'</r>');if(!root)return null;const l=kids(root).filter(x=>x.tagName==='Property').map(x=>{const o={};[...x.attributes].forEach(a=>o[a.name]=a.value);return o});return l.length===0?null:l.length===1?l[0]:l}

 // ---------- generated images ----------
 const NO_SPEED_ZERO=v=>{if(typeof v==='string'&&v.trim()==='')return false;const n=parseFloat(v);return !(Number.isFinite(n)&&n===0)};
 function animImageFor(speed,imgName,stopFrame){
  const r=resOf(imgName);if(!r)return null;
  if(NO_SPEED_ZERO(speed)){const sf0=stopFrameNo(stopFrame);let gb=null;try{if(r.res.mime==='image/gif')gb=animBytes(r.res,animSpeedNum(speed),sf0)}catch(x){__dbg(x)}return ab2b64(gb||r.res.bytes)}   // moving -> the GIF with speed / direction / start frame baked in
  const sf=stopFrameNo(stopFrame);return(sf>0&&GEN.frames[r.name+'|'+sf])||GEN.frames[r.name]||ab2b64(r.res.bytes)};              // stopped -> static first frame (PNG)
 function applyAnim(dt,cellProps){
  if(!dt||typeof dt!=='object'||Array.isArray(dt))return;   // new cells have an empty [] state list, nothing to embed per state
  const cellSpeed=cellProps.speed!==undefined&&cellProps.speed!==null?cellProps.speed:1,cellImg=cellProps.default_image;
  const stripAdd=st=>{if(!st)return;st.properties=(st.properties||[]).filter(p=>p.name!=='animated_image');
   const sp=st.properties.find(p=>p.name==='speed'),im=st.properties.find(p=>p.name==='default_image');
   const sv=sp&&sp.value!==undefined&&sp.value!==''?sp.value:cellSpeed,iv=im&&im.value?im.value:cellImg;
   const sfp=st.properties.find(p=>p.name==='stop_frame'),sfv=sfp&&sfp.value!==undefined&&sfp.value!==''?sfp.value:cellProps.stop_frame,b=animImageFor(sv,iv,sfv);if(b)st.properties.push({name:'animated_image',value:b})};
  (Array.isArray(dt.values)?dt.values:[]).forEach(stripAdd);(Array.isArray(dt.boundaries)?dt.boundaries:[]).forEach(stripAdd);stripAdd(dt.default);stripAdd(dt.nodata)}

 // ---------- canvas renderers (run async in prepare step) ----------
 async function bitmapOf(name){const r=resOf(name);if(!r)return null;try{return await createImageBitmap(new Blob([r.res.bytes],{type:r.res.mime||'image/png'}))}catch{return null}}
 function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.floor(w));c.height=Math.max(1,Math.floor(h));return c}
 function drawControl(el,pressed){
  const p=el.p,W=Math.max(1,Math.floor(el.w)),H=Math.max(1,Math.floor(el.h)),cv=mk(W,H),g=cv.getContext('2d');
  const bw=Math.min(W-6,Math.max(0,parseFloat(p.button_width)||80)),pad=2;
  g.fillStyle=String(p.cell_back_color||'#D9D9D9').trim()||'#D9D9D9';g.fillRect(0,0,W,H);
  g.strokeStyle='#a0a0a0';g.lineWidth=1;
  g.fillStyle=String(p.back_color||'#ffffff').trim()||'#ffffff';g.fillRect(pad,pad,W-bw-pad*2-1,H-pad*2);g.strokeRect(pad+.5,pad+.5,W-bw-pad*2-2,H-pad*2-1);
  const bx=W-bw-pad,by=pad,bh=H-pad*2,gr=g.createRadialGradient(bx+bw*.7,by+bh*.8,2,bx+bw/2,by+bh/2,Math.max(bw,bh));
  if(pressed){gr.addColorStop(0,'#9a9a9a');gr.addColorStop(1,'#e6e6e6')}else{gr.addColorStop(0,'#8e8e8e');gr.addColorStop(.35,'#d0d0d0');gr.addColorStop(1,'#f2f2f2')}
  g.fillStyle=gr;g.fillRect(bx,by,bw,bh);g.strokeStyle=pressed?'#555':'#888';g.lineWidth=pressed?2:1;g.strokeRect(bx+.5,by+.5,bw-1,bh-1);
  const fs=Math.min(parseFloat(p.fontsize)||16,bh*.9),st=String(p.fontstyle||'');
  g.font=`${/B/.test(st)?'bold ':''}${/I/.test(st)?'italic ':''}${fs}px ${p.fontfamily||'Segoe UI, Arial, sans-serif'}`;
  g.fillStyle=String(p.fontcolor||'').trim()||'#000';g.textAlign='center';g.textBaseline='middle';
  g.fillText(String(p.button_label||'Set'),bx+bw/2+(pressed?1:0),by+bh/2+(pressed?1:0),bw-6);
  return pngOf(cv)}
 async function drawButton(el,name,pressed=false){
  // If an image is selected and available, preserve it as the button artwork.
  const bm=await bitmapOf(name);
  const W=Math.max(1,Math.floor(el.w)),H=Math.max(1,Math.floor(el.h)),cv=mk(W,H),g=cv.getContext('2d');
  if(bm){g.drawImage(bm,0,0,W,H);
   {const p=el.p||{},lab=String(p.text||'').trim();
    if(lab){const st=String(p.fontstyle||''),fs=Math.max(6,Math.min(Number(p.fontsize)||14,H*.72));
     g.font=`${/B/i.test(st)?'bold ':''}${/I/i.test(st)?'italic ':''}${fs}px ${p.fontfamily||'Segoe UI, Arial, sans-serif'}`;
     g.fillStyle=String(pressed?(p.pressed_fontcolor||p.fontcolor||'#ffffff'):(p.fontcolor||'#ffffff')).trim()||'#ffffff';
     g.textAlign='center';g.textBaseline='middle';
     if(!pressed){g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=1;g.shadowOffsetY=1}
     g.fillText(lab,W/2,H/2+.5,Math.max(1,W-14))}}
   return pngOf(cv)}
  // No Image is a valid design choice: render a native-looking button from
  // the remaining customization properties instead of exporting no artwork.
  const p=el.p||{},face=String(pressed?(p.pressed_face_color||p.normal_face_color||''):(p.normal_face_color||'')).trim();
  const fill=face|| (pressed?'#cbd5e1':'#e5e7eb');
  const radius=Math.max(0,Math.min(Number(p.corner_radius)||0,Math.min(W,H)/2));
  const bw=Math.max(1,Math.min(2,Math.round(Math.min(W,H)/36)));
  g.save();g.beginPath();
  if(g.roundRect)g.roundRect(bw/2,bw/2,Math.max(1,W-bw),Math.max(1,H-bw),radius);else g.rect(bw/2,bw/2,Math.max(1,W-bw),Math.max(1,H-bw));
  g.fillStyle=fill;g.fill();g.restore();
  {const B=3,lg=g.createLinearGradient(0,0,W,0);lg.addColorStop(0,'#ffffff');lg.addColorStop(1,'#8f8f8f');
   g.save();g.lineWidth=B;g.strokeStyle=lg;g.beginPath();const r1=Math.max(0,radius);if(g.roundRect)g.roundRect(B/2,B/2,Math.max(1,W-B),Math.max(1,H-B),r1);else g.rect(B/2,B/2,Math.max(1,W-B),Math.max(1,H-B));g.stroke();
   g.lineWidth=1;g.strokeStyle='rgba(0,0,0,.35)';g.beginPath();if(g.roundRect)g.roundRect(B+.5,B+.5,Math.max(1,W-2*B-1),Math.max(1,H-2*B-1),Math.max(0,r1-B));else g.rect(B+.5,B+.5,Math.max(1,W-2*B-1),Math.max(1,H-2*B-1));g.stroke();g.restore()}
  const style=String(p.fontstyle||''),fs=Math.max(6,Math.min(Number(p.fontsize)||14,H*.72));
  g.font=`${/B/i.test(style)?'bold ':''}${/I/i.test(style)?'italic ':''}${fs}px ${p.fontfamily||'Segoe UI, Arial, sans-serif'}`;
  g.fillStyle=String(pressed?(p.pressed_fontcolor||p.fontcolor||'#111827'):(p.fontcolor||'#111827')).trim()||'#111827';
  g.textAlign='center';g.textBaseline='middle';
  const label=String(pressed?(p.pressed_text||p.text||''):(p.text||''));
  if(label)g.fillText(label,W/2,H/2,Math.max(1,W-10));
  return pngOf(cv)}

 function drawShape(el){
  const p=el.p,W=Math.max(1,Math.floor(el.w)),H=Math.max(1,Math.floor(el.h)),cv=mk(W,H),g=cv.getContext('2d');
  const c1=String(p.color1||'#e2e8f0').trim()||'#e2e8f0',c2=String(p.color2||'').trim()||c1,grad=/gradient/i.test(String(p.colorstyle||''))&&c2!==c1;
  let f=c1;
  if(grad){const a=(parseFloat(p.angle)||0)*Math.PI/180,dx=Math.cos(a)*W/2,dy=Math.sin(a)*H/2,lg=g.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy);lg.addColorStop(0,c1);lg.addColorStop(1,c2);f=lg}
  g.fillStyle=f;g.beginPath();
  if(el.type==='multistateellipse')g.ellipse(W/2,H/2,W/2,H/2,0,0,Math.PI*2);
  else if(el.type==='multistatetriangle'){g.moveTo(W/2,0);g.lineTo(W,H);g.lineTo(0,H);g.closePath()}
  else{const r=Math.max(0,Math.min(parseFloat(p.corner_radius)||0,W/2,H/2));if(r>0&&g.roundRect)g.roundRect(0,0,W,H,r);else g.rect(0,0,W,H)}
  g.fill();return pngOf(cv)}
 async function drawFrame(el){
  // Render native frame artwork directly on Canvas. Do not route SVG through
  // createImageBitmap: some embedded/webview runtimes reject SVG image decoding,
  // which silently leaves only the old (often white/undersized) shape_image.
  const W=Math.max(1,Math.floor(el.w)),H=Math.max(1,Math.floor(el.h));
  const p=el.p||{},cv=mk(W,H),g=cv.getContext('2d');
  const bw=Math.max(0,Number(p.border_thickness)||0);
  if(!bw)return pngOf(cv);
  g.save();g.globalAlpha=Math.max(0,Math.min(1,opa(p.opacity)*100/100));
  g.strokeStyle=String(p.border_color||'#334155');g.lineWidth=bw;
  g.lineJoin='round';g.lineCap='round';g.beginPath();
  const inset=bw/2,ww=Math.max(0,W-bw),hh=Math.max(0,H-bw);
  if(el.type==='rectangleframe'){
   const r=Math.max(0,Math.min(Number(p.corner_radius)||0,ww/2,hh/2));
   if(typeof g.roundRect==='function')g.roundRect(inset,inset,ww,hh,r);
   else g.rect(inset,inset,ww,hh);
  }else if(el.type==='ellipseframe'){
   g.ellipse(W/2,H/2,Math.max(0,ww/2),Math.max(0,hh/2),0,0,Math.PI*2);
  }else if(el.type==='triangleframe'){
   g.moveTo(W/2,inset);g.lineTo(W-inset,H-inset);g.lineTo(inset,H-inset);g.closePath();
  }else if(el.type==='polygonframe'){
   for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2,x=W/2+ww/2*Math.cos(a),y=H/2+hh/2*Math.sin(a);if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}g.closePath();
  }else{g.restore();return null}
  g.stroke();g.restore();return pngOf(cv);
 }
 function drawBg(el){const W=Math.max(1,Math.floor(el.w)),H=Math.max(1,Math.floor(el.h)),cv=mk(W,H),g=cv.getContext('2d'),bc=String(el.p.back_color||'').trim();
  if(bc){g.fillStyle=bc;g.fillRect(0,0,W,H)}return pngOf(cv)}

 window.prepareOfficialAssets=async function(){
  GEN.frames={};GEN.starts={};GEN.btn={};GEN.ctl={};GEN.shape={};
  const wantFrames=new Set(),wantStops=new Set();
  for(const e of S.els){
   if(e.type==='digitalanimation'){const add=n=>{const r=resOf(n);if(r)wantFrames.add(r.name)};add(e.p.default_image);wantStops.add(e.p.default_image+'|'+stopFrameNo(e.p.stop_frame));
    const dt=e.p.digitaltransform;if(dt&&!Array.isArray(dt)&&(typeof dt==='string'||typeof dt==='object')){const o=typeof dt==='string'?dtFromXml(dt):dt;o&&[...(o.values||[]),...(o.boundaries||[]),o.default,o.nodata].forEach(s=>{if(!s)return;const ps=s.properties||[],im=ps.find(p=>p.name==='default_image'),sf=ps.find(p=>p.name==='stop_frame');ps.forEach(p=>p.name==='default_image'&&add(p.value));wantStops.add(((im&&im.value)||e.p.default_image)+'|'+stopFrameNo(sf&&sf.value!==''&&sf.value!==undefined?sf.value:e.p.stop_frame))})}}
   else if(e.type==='navigationbutton'){
    for(const [n,pressed] of [[e.p.normal_image,false],[e.p.pressed_image,true]]){const k=(n||'__NO_IMAGE__')+'|'+Math.floor(e.w)+"x"+Math.floor(e.h)+'|'+(pressed?'pressed':'normal')+'|'+JSON.stringify([e.p.text,e.p.fontcolor,e.p.pressed_fontcolor,e.p.fontsize,e.p.fontstyle,e.p.fontfamily]);if(GEN.btn[k]===undefined)GEN.btn[k]=await drawButton(e,n,pressed)}}
   else if(/^(rectangle|ellipse|triangle|polygon)frame$/.test(e.type)){GEN.shape[e.uid]=await drawFrame(e)}
   else if(e.type==='valuecommand'){GEN.ctl[e.uid]={n:drawControl(e,false),p:drawControl(e,true)}}
  }
  for(const n of wantFrames){const bm=await bitmapOf(n);if(bm){const cv=mk(bm.width,bm.height);cv.getContext('2d').drawImage(bm,0,0);GEN.frames[n]=pngOf(cv)}}
  for(const k of wantStops){const i=k.lastIndexOf('|'),n=k.slice(0,i),f=+k.slice(i+1);if(f<=0)continue;const r=resOf(n);if(!r||r.res.mime!=='image/gif')continue;const c=gifFrameCanvas(r.res.bytes,f);if(c)GEN.frames[r.name+'|'+f]=pngOf(c);const rb=gifRebuild(r.res.bytes,false,f);if(rb)GEN.starts[r.name+'|'+f]=ab2b64(rb)}
 };

 /* The RT editor fails with "Object reference not set" when a state table has no <default>/<nodata>:
    always write both, and give animation states the property types it expects. */
 function completeDT(dt,isAnim){
  if(!dt||typeof dt!=='object'||Array.isArray(dt))return;
  if(!Array.isArray(dt.boundaries))dt.boundaries=[];
  if(!Array.isArray(dt.values))dt.values=[];
  const blank=()=>({properties:[],value:''});
  if(!dt.default)dt.default=blank();
  if(!dt.nodata)dt.nodata=blank();
  if(isAnim){const n=dt.nodata.properties||(dt.nodata.properties=[]);if(!n.some(p=>p.name==='speed'))n.unshift({name:'speed',value:'0'})}
  for(const st of[...dt.values,...dt.boundaries,dt.default,dt.nodata]){
   if(!Array.isArray(st.properties))st.properties=[];
   if(!isAnim)continue;
   const sp=st.properties.findIndex(p=>p.name==='speed');
   if(sp>=0&&!st.properties.some(p=>p.name==='stop_frame'))st.properties.splice(sp+1,0,{name:'stop_frame',value:''});
   for(const p of st.properties)if(p.name==='speed'||p.name==='stop_frame')p.type='int'}}

 // ---------- the exporter ----------
 const prev=window.jsonPayload;
 window.jsonPayload=function(withRes){
  const payload=JSON.parse(prev.call(this,true));
  const ox=(S.page&&S.page.ox)||0,oy=(S.page&&S.page.oy)||0;
  payload.cells.forEach((cell,ci)=>{
   const e=S.els[ci];
   // original (string) values from the loaded layout, so untouched numbers keep their exact text
   const orig=new Map();
   if(e&&Array.isArray(e.raw))e.raw.forEach(a=>{if(a&&a.name&&a.__hadValue)orig.set(a.name,{v:a.__originalValue,t:a.type})});
   const seen=new Set(),props=[];
   for(const pr of cell.properties){
    if(!pr||typeof pr.name!=='string'){props.push(pr);continue}
    if(pr.name==='__rte_locked__'){if(seen.has(pr.name))continue;seen.add(pr.name)}
    const q={name:pr.name};let v=pr.value,t=pr.type,structured=false;
    if(e&&(pr.name==='left'||pr.name==='top')&&!isStr(v))v=String((pr.name==='left'?e.x+ox:e.y+oy));
    if(pr.name==='left'&&e)v=String(e.x+ox);if(pr.name==='top'&&e)v=String(e.y+oy);
    if(isStr(v)){
     const s=v.trim();
     if(pr.name==='digitaltransform'&&s.startsWith('<')){const o=dtFromXml(s);if(o){v=o;structured=true}}
     else if(pr.name==='item_list'&&s.startsWith('<')){const o=itemsFromXml(s);if(o){v=o;structured=true}}
     else if(pr.name==='property'&&s.startsWith('<')){const o=pointFromXml(s);if(o){v=o;structured=true}}
     else if(pr.name==='property'&&s===''){v=undefined}
    }else if(pr.name==='digitaltransform'&&Array.isArray(v)&&v.length){v=dtArr2Obj(v,e);if(!v.values.length&&!v.nodata)v=[];structured=true}
    else if(v!==null&&typeof v==='object'){structured=true}
    else{
     const o=orig.get(pr.name);
     if(o&&typeof convIn==='function'&&String(scalar(convIn(cell.type,pr.name,o.t,o.v)))===String(scalar(v)))v=o.v;else v=scalar(v);
    }
    if(pr.name==='digitaltransform'&&structured){const an=cell.type==='digitalanimation';completeDT(v,an);if(an&&e)applyAnim(v,e.p)}
    if(cell.type==='digitalanimation'){
     if(pr.name==='speed'&&v===''){v='0';t='int'}
     if(pr.name==='default_image'&&!t)t='resource/animation'}
    if(v!==undefined&&v!==null)q.value=v;
    if(t!==undefined&&!structured&&pr.name!=='property')q.type=t;
    props.push(q);
   }
   // rendered / embedded images the official exporter adds
   const add=(name,val)=>{if(!val)return;const i=props.findIndex(p=>p&&p.name===name);const o={name,value:val};if(i>=0)props[i]=o;else props.push(o)};
   // Navigation button renderings are derived from the currently selected resources.
   // Remove ALL old generated entries when an image is cleared; otherwise an imported
   // button_image can survive and be exported even though the editor shows no image.
   const setGeneratedImage=(name,val)=>{
    const indexes=[];props.forEach((p,i)=>{if(p&&p.name===name)indexes.push(i)});
    if(!val){for(let i=indexes.length-1;i>=0;i--)props.splice(indexes[i],1);return}
    const item={name,value:val};
    if(indexes.length){props[indexes[0]]=item;for(let i=indexes.length-1;i>0;i--)props.splice(indexes[i],1)}
    else props.push(item);
   };
   if(e){
    if(e.type==='digitalanimation'){add('animated_image',animImageFor(e.p.speed!==undefined&&e.p.speed!==null?e.p.speed:1,e.p.default_image,e.p.stop_frame))}
    else if(e.type==='navigationbutton'){
     const k=(n,pressed)=>GEN.btn[(n||'__NO_IMAGE__')+'|'+Math.floor(e.w)+"x"+Math.floor(e.h)+'|'+(pressed?'pressed':'normal')+'|'+JSON.stringify([e.p.text,e.p.fontcolor,e.p.pressed_fontcolor,e.p.fontsize,e.p.fontstyle,e.p.fontfamily])]||null;
     setGeneratedImage('button_image',k(e.p.normal_image,false));
     setGeneratedImage('pressed_button_image',k(e.p.pressed_image,true));
    }
    else if(e.type==='valuecommand'){const g=GEN.ctl[e.uid];if(g){add('control_image',g.n);add('control_image_pressed',g.p)}}
    if(/^(rectangle|ellipse|triangle|polygon)frame$/.test(e.type)){
    // Native RT exports retain the original shape_image and append/update a second
    // rendered shape_image. Do not collapse the pair: the runtime uses this native
    // two-entry convention for frame cells. If rendering fails, preserve the source.
    const frameImage=GEN.shape[e.uid]||null;
    if(frameImage){
     const indexes=[];props.forEach((p,i)=>{if(p&&p.name==='shape_image')indexes.push(i)});
     const item={name:'shape_image',value:frameImage};
     if(indexes.length>=2){
      props[indexes[indexes.length-1]]=item;
      for(let i=indexes.length-2;i>0;i--)props.splice(indexes[i],1);
     }else props.push(item);
    }
   }
    if(/^multistate(rectangle|ellipse|triangle)$/.test(e.type)){try{const sv=drawShape(e);if(sv){// official layout: [original shape_image ... , fresh render at the end]
      const idx=props.map((q,k)=>q&&q.name==='shape_image'?k:-1).filter(k=>k>=0);
      if(idx.length>=2)props[idx[idx.length-1]]={name:'shape_image',value:sv};else props.push({name:'shape_image',value:sv})}}catch(err){console.warn('shape render failed',err)}}
    cell.left=String(e.x+ox);cell.top=String(e.y+oy);
   }
   // Keep the complete native Navigation Button property list (including id and
   // geometry mirrors). Filtering it to a hand-maintained allow-list drops fields
   // required by some RT runtimes and silently changes the imported button layout.
   cell.properties=props;
   // official key order: left, top, width, height, type, id, properties, then extras (e.g. bg)
   if(e&&(e.type==='textlabel'||e.type==='digitaltext')&&(!('bg' in cell)||(e.bgSig!==undefined&&e.bgSig!==Math.floor(e.w)+'x'+Math.floor(e.h)+'|'+String(e.p.back_color||'').trim()))){try{cell.bg=drawBg(e)}catch(err){console.warn('bg render failed',err)}}
   const {left,top,width,height,type,id,properties,...extras}=cell;
   Object.keys(cell).forEach(k=>delete cell[k]);Object.assign(cell,{left,top,width,height,type,id,properties},extras);
  });
  // drop helper images the editor auto-registered from inline base64 properties on import (not real package resources)
  for(const k of Object.keys(payload.resources||{}))if(/\/Embedded_[^/]*_\d+(_\d+)?\.[a-z0-9]+$/i.test(k)&&!(window.__officialOrigRes&&window.__officialOrigRes.has(k)))delete payload.resources[k];
  return JSON.stringify(payload,null,2);
 };

 // remember which resource paths came with the imported file, so only genuine ones are kept
 const prevLoad=window.loadJSON;
 window.loadJSON=function(o){window.__officialOrigRes=new Set(Object.keys((o&&o.resources)||{}));return prevLoad.apply(this,arguments)};

 // make sure images are rendered before the export dialog validates / serialises
 const prevDlg=window.dlgExport;
 window.dlgExport=async function(){try{await window.prepareOfficialAssets()}catch(err){console.warn('[export] asset preparation failed',err)}return prevDlg.apply(this,arguments)};
})();


/* ---- next script block ---- */
;

/* A property typed into the panel belongs to the cell(s) that were selected when the field got focus.
   Clicking another cell blurs the field AFTER the selection changed, so the value used to leak into the new cell. */
(function(){
 const pane=document.getElementById('pane');if(!pane)return;
 const own=ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.n!==undefined&&!t._own)t._own=sel.slice()};
 pane.addEventListener('focusin',ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.n!==undefined)t._own=sel.slice()},true);
 pane.addEventListener('input',own,true);
 window.__withOwner=function(t,fn,done){const o=t&&t._own;
  if(o&&o.join(',')!==sel.join(',')){const keep=sel.slice(),tgt=o.filter(u=>S.els.some(e=>e.uid===u));if(!tgt.length)return;
   sel=tgt;try{return fn()}finally{sel=keep;if(done){try{renderCanvas();renderPane();renderRibbon()}catch(_e){__dbg(_e)}}}}
  return fn()};
 const _h=handle;
 handle=function(ev,done){
  const t=ev&&ev.target,o=t&&t._own;
  if(o&&o.join(',')!==sel.join(',')){
   const keep=sel.slice(),tgt=o.filter(u=>S.els.some(e=>e.uid===u));
   if(!tgt.length)return
   sel=tgt;
   try{_h.call(this,ev,done)}finally{sel=keep;try{renderCanvas();renderPane();renderRibbon()}catch(_e){__dbg(_e)}}
   return}
  return _h.call(this,ev,done)};
})();


/* ---- next script block ---- */
;

/* After any load (.rtpage / .json): make Color Variation values canonical so the property panel + canvas show them */
(function(){
 const COLS=['color1','color2','border_color','shadow_color','fontcolor','normal_face_color','pressed_face_color','pressed_fontcolor'];
 const nc=v=>{if(typeof v!=='string')return v;let t=v.trim();if(!t||t==='transparent'||t==='none')return v;
  if(/^#?[0-9a-f]{3}$/i.test(t)){t=t.replace('#','');return '#'+t[0]+t[0]+t[1]+t[1]+t[2]+t[2]}
  if(/^[0-9a-f]{6}$/i.test(t))return '#'+t.toLowerCase();
  if(/^#[0-9a-f]{6}$/i.test(t))return t.toLowerCase();
  const m=/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(t);if(m)return '#'+[m[1],m[2],m[3]].map(x=>Math.max(0,Math.min(255,+x)).toString(16).padStart(2,'0')).join('');
  return v};
 const cs=v=>{const n=String(v==null?'':v).toLowerCase().replace(/[\s_-]+/g,'');if(!n)return v;return /linear/.test(n)?'lineargradient':/radial/.test(n)?'radialgradient':/solid/.test(n)?'solid':v};
 function fix(){try{(S.els||[]).forEach(e=>{if(!e||!e.p)return;
   /* gradient may be stored under another property name / inside the raw layout - find it */
   if(/^(multistate|polygon$|rectangle$|ellipse$|triangle$)/.test(e.type)||/frame$/.test(e.type)){
    const isG=v=>/linear|radial/i.test(String(v==null?'':v));
    if(!String(e.p.colorstyle||'').trim()){let found='';
     for(const k of Object.keys(e.p)){if(k==='colorstyle'||/font|border|shadow|text|image|property|digital/i.test(k))continue;if(/(style|gradient|fill|shading|variation)/i.test(k)&&typeof e.p[k]==='string'&&isG(e.p[k])){found=e.p[k];break}}
     if(!found&&Array.isArray(e.raw))for(const a of e.raw){if(a&&a.name&&a.name!=='colorstyle'&&/(style|gradient|fill|shading|variation)/i.test(a.name)&&!/font|border|shadow|digital/i.test(a.name)&&isG(a.__originalValue!==undefined?a.__originalValue:a.value)){found=a.__originalValue!==undefined?a.__originalValue:a.value;break}}
     if(found)e.p.colorstyle=found}}
   if('colorstyle' in e.p)e.p.colorstyle=cs(e.p.colorstyle);
   for(const k of COLS)if(typeof e.p[k]==='string'&&e.p[k]!==' ')e.p[k]=nc(e.p[k]);
   if('angle' in e.p&&e.p.angle!==''&&e.p.angle!=null&&!isNaN(parseFloat(e.p.angle)))e.p.angle=parseFloat(e.p.angle);
  })}catch(err){console.warn('[load-fix]',err)}}
 const prev=window.finishLoad||finishLoad;
 finishLoad=function(){fix();return prev.apply(this,arguments)};
 window.finishLoad=finishLoad;
})();


/* ---- next script block ---- */
;

/* After any load: an empty No Data State Color 1 on a Color Rectangle is filled with #f5f5f6 */
(function(){
 const C='#f5f5f6',N='digitaltransform';
 function fill(){(S.els||[]).forEach(e=>{try{if(!e||e.type!=='multistaterectangle'||!e.p)return;const v=e.p[N];
   if(NDT.is(v)){const m=NDT.open(v);if(m&&!NDT.getRaw(m,'nodata','color1'))NDT.setDS(e,N,'nodata','color1',C,'color');return}
   if(v&&!Array.isArray(v))return;const a=Array.isArray(v)?v.slice():[],i=a.findIndex(x=>x&&x._nodata);
   if(i<0)a.push({state:'',_nodata:true,color1:C});else if(!a[i].color1)a[i]={...a[i],color1:C};e.p[N]=a}catch(err){console.warn('[nodata-color]',err)}})}
 const prev=window.finishLoad||finishLoad;
 finishLoad=function(){fill();return prev.apply(this,arguments)};
 window.finishLoad=finishLoad;
})();


/* ---- next script block ---- */
;

/* Export JSON: leave out images / animations that no cell uses */
(function(){
 window.__usedResSet=function(){const txt=S.els.map(e=>{try{return JSON.stringify(e.p)}catch(_){return''}}).join('\n');return n=>txt.includes(n)};
 const prev=window.jsonPayload;
 window.jsonPayload=function(){
  const o=JSON.parse(prev.apply(this,arguments));
  if(o&&o.resources){const used=window.__usedResSet();
   for(const k of Object.keys(o.resources)){const m=/^resources\/(?:images|animations)\/(.+)$/.exec(k);if(m&&!used(m[1])&&m[1]!==NO_IMAGE_RESOURCE)delete o.resources[k]}}
  return JSON.stringify(o,null,2)};
})();


/* ---- next script block ---- */
;

(function(){
if(typeof JSZip==='undefined'){(function(){ // offline fallback: minimal ZIP reader/writer (no CDN needed)
const T=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return ~c>>>0},enc=s=>new TextEncoder().encode(s);
const u8=async d=>d instanceof Uint8Array?d:d instanceof Blob?new Uint8Array(await d.arrayBuffer()):d instanceof ArrayBuffer?new Uint8Array(d):enc(String(d));
const pipe=async(b,C,f)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new C(f))).arrayBuffer());
function Z(){this.f=[];this.files={}}
Z.prototype.file=function(n,d){if(d===undefined)return this.files[n]||null;this.f.push([n,d]);return this};
Z.prototype.generateAsync=async function(){const parts=[],cd=[];let off=0;
 for(const[n,d]of this.f){const raw=await u8(d),nm=enc(n),c=crc(raw);let data=raw,m=0;
  if(typeof CompressionStream!=='undefined'&&raw.length>64){try{const z=await pipe(raw,CompressionStream,'deflate-raw');if(z.length<raw.length){data=z;m=8}}catch(_e){__dbg(_e)}}
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(8,m,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,data.length,true);h.setUint32(22,raw.length,true);h.setUint16(26,nm.length,true);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(10,m,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,data.length,true);e.setUint32(24,raw.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
  parts.push(h.buffer,nm,data);cd.push(e.buffer,nm);off+=30+nm.length+data.length}
 const cs=cd.reduce((s,b)=>s+b.byteLength,0),en=new DataView(new ArrayBuffer(22));en.setUint32(0,0x06054b50,true);en.setUint16(8,this.f.length,true);en.setUint16(10,this.f.length,true);en.setUint32(12,cs,true);en.setUint32(16,off,true);
 return new Blob([...parts,...cd,en.buffer],{type:'application/zip'})};
Z.loadAsync=async function(buf){const u=buf instanceof Uint8Array?buf:new Uint8Array(buf),dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let p=u.length-22;while(p>=0&&dv.getUint32(p,true)!==0x06054b50)p--;if(p<0)throw new Error('Not a valid ZIP file');
 const n=dv.getUint16(p+10,true);let q=dv.getUint32(p+16,true);const z=new Z();
 for(let i=0;i<n;i++){if(dv.getUint16(q+8,true)&1)throw new Error('Encrypted ZIP files are not supported');const mm=dv.getUint16(q+10,true);if(mm!==0&&mm!==8)throw new Error('Unsupported ZIP compression method ('+mm+')');if(dv.getUint32(q+20,true)===0xFFFFFFFF||dv.getUint32(q+42,true)===0xFFFFFFFF)throw new Error('ZIP64 archives need the online ZIP library - reload with internet access');const m=dv.getUint16(q+10,true),cs=dv.getUint32(q+20,true),nl=dv.getUint16(q+28,true),xl=dv.getUint16(q+30,true),cl=dv.getUint16(q+32,true),lo=dv.getUint32(q+42,true),name=new TextDecoder().decode(u.subarray(q+46,q+46+nl));q+=46+nl+xl+cl;
  const ls=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),body=u.subarray(ls,ls+cs);
  z.files[name]={name,dir:name.endsWith('/'),async:async t=>{if(m===8&&typeof DecompressionStream==='undefined')throw new Error('This browser cannot unzip compressed files offline - reload with internet access');const b=m===8?await pipe(body,DecompressionStream,'deflate-raw'):body;return t==='string'?new TextDecoder().decode(b):b}}}
 return z};
window.JSZip=Z})()}
// ---- theme (auto / light / dark) ----
const root=document.documentElement;
const CUS0={bg:'#ebe4d5',panel:'#f8f3e7',ink:'#392f22',acc:'#2f7d73',line:'#d6cbb4',grid:'#e3d9c3'};
let th='dark',cus={...CUS0};
try{th=localStorage.getItem('scada_theme')||'dark';if(!/^(comfort|light|dark|forest|mist|dusk|teal|slate|custom)$/.test(th))th='dark';const c=JSON.parse(localStorage.getItem('scada_theme_custom')||'null');if(c)cus={...CUS0,...c}}catch(_e){__dbg(_e)}
const CVARS=['--bg','--panel','--ink','--mute','--line','--acc','--accbg','--grid','--hov','--accink','--surface','--dots','--paper','--pgrid','--cell-ink'];
const lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 1;const n=parseInt(m[1],16),f=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)};
const TONE={light:'light',comfort:'light',forest:'light',mist:'light',dark:'dark',dusk:'dark',teal:'dark',slate:'dark'};
const h2r=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return[128,128,128];const n=parseInt(m[1],16);return[n>>16&255,n>>8&255,n&255]};
const hexMix=(a,p,b)=>{const A=h2r(a),B=h2r(b);return'#'+A.map((v,i)=>Math.round(v*p/100+B[i]*(100-p)/100).toString(16).padStart(2,'0')).join('')};
const cusDark=()=>lum(cus.panel)<.3;
const cusPaper=()=>cusDark()?hexMix(cus.panel,82,'#000000'):hexMix(cus.panel,55,'#ffffff');
const cusGridAuto=()=>cusDark()?hexMix(cus.line,70,cusPaper()):hexMix(cus.line,55,cusPaper());
// grid colour is "manual" once the user has picked it (or had a non-default value saved earlier)
const cusGridSet=()=>cus.gm!==undefined?!!cus.gm:(cus.grid&&cus.grid!==CUS0.grid);
const cusGrid=()=>cusGridSet()?cus.grid:cusGridAuto();
const applyTh=()=>{CVARS.forEach(v=>root.style.removeProperty(v));root.setAttribute('data-theme',th);
 if(th==='custom'){const s=(k,v)=>root.style.setProperty(k,v),mix=(a,p,b)=>`color-mix(in srgb,${a} ${p}%,${b})`,dk=cusDark(),g=cusGrid();
  s('--bg',mix(cus.panel,93,cus.ink));s('--panel',cus.panel);s('--ink',cus.ink);s('--line',cus.line);s('--acc',cus.acc);
  s('--mute',mix(cus.ink,62,cus.panel));s('--accbg',mix(cus.acc,18,cus.panel));s('--hov',mix(cus.ink,6,cus.panel));
  s('--grid',g);s('--pgrid',g);
  s('--paper',cusPaper());s('--cell-ink',dk?'#e6ebf5':'#111827');s('--surface',mix(cus.ink,3,cus.panel));s('--dots',cus.line);s('--accink',lum(cus.acc)>.45?'#111111':'#ffffff');
  root.style.colorScheme=dk?'dark':'light';root.setAttribute('data-tone',dk?'dark':'light')}else{root.style.colorScheme='';root.setAttribute('data-tone',TONE[th]||'dark')}};
applyTh();
const THN={comfort:['🌿','Comfort'],light:['☀️','Light'],forest:['🌲','Forest'],mist:['🌫️','Mist'],dark:['🌙','Dark'],dusk:['🌆','Dusk'],teal:['🌊','Teal Night'],slate:['🪨','Slate'],custom:['🎨','Custom']};
const saveTh=()=>{try{localStorage.setItem('scada_theme',th);localStorage.setItem('scada_theme_custom',JSON.stringify(cus))}catch(_e){__dbg(_e)}};
/* NOTE: renderCanvas, renderRibbon, renderPane, refresh and finishLoad are each wrapped exactly once later in the file; each wrapper calls the original first. */
const _rr=renderRibbon;renderRibbon=function(){_rr();const br=document.querySelector('#tabs .brand');if(br&&!br.querySelector('#themebtn'))br.insertAdjacentHTML('beforeend',`<button class="b" id="themebtn" title="Choose theme" aria-haspopup="menu" aria-expanded="false" aria-label="Theme: ${THN[th][1]}"><span aria-hidden="true">${THN[th][0]}</span><span class="tn"> ${THN[th][1]}</span></button>`);};
function dlgTheme(){
 const F=[['panel','Panels'],['ink','Text'],['acc','Accent'],['line','Borders'],['grid','Grid']];
 const draw=()=>{
  const ed=th==='custom';
  showDlg(`<h3>Theme</h3>
  <div id="thc" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;margin-bottom:14px;background:var(--surface);border:1px solid var(--line);border-radius:10px">${Object.keys(THN).map(k=>`<button class="b" data-th="${k}" style="white-space:nowrap">${THN[k][0]} ${THN[k][1]}</button>`).join('')}</div>
  ${ed?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${F.map(([k,l])=>`<label style="display:flex;align-items:center;gap:8px"><input type="color" data-cc="${k}" value="${k==='grid'?cusGrid():cus[k]}" style="width:38px;height:28px;padding:0;border:1px solid var(--line);border-radius:6px;background:none;cursor:pointer"> ${l}</label>`).join('')}</div>`:''}
  <div class="acts">${ed?'<button class="b" id="thr">Reset custom</button>':''}<button class="b" data-x="1">Close</button></div>`);
  box.querySelectorAll('[data-th]').forEach(b=>{b.classList.toggle('on',b.dataset.th===th);b.onclick=()=>{th=b.dataset.th;applyTh();saveTh();try{renderPane()}catch(_e){__dbg(_e)}renderRibbon();draw()}});
  if(ed){
   box.querySelectorAll('[data-cc]').forEach(i=>i.oninput=()=>{if(th!=='custom')return;cus[i.dataset.cc]=i.value;if(i.dataset.cc==='grid')cus.gm=1;applyTh();saveTh();if(i.dataset.cc!=='grid'&&!cusGridSet()){const gi=box.querySelector('[data-cc=grid]');if(gi)gi.value=cusGrid()}});
   box.querySelector('#thr').onclick=()=>{cus={...CUS0};delete cus.gm;applyTh();saveTh();try{renderPane()}catch(_e){__dbg(_e)}draw()};
  }};
 draw()}
/* v3.10: theme dropdown with colour swatches (Custom... still opens the colour dialog) */
const THSW={comfort:['#f8f3e7','#2f7d73'],light:['#ffffff','#2f6fed'],forest:['#f2f6ef','#3d7a55'],mist:['#f3f6f9','#33739e'],dark:['#151d2b','#6ba6ff'],dusk:['#242019','#e0a458'],teal:['#14262a','#5fb8a5'],slate:['#343941','#7db4e6']};
function closeThemeMenu(){const m=document.getElementById('thmenu');if(m)m.remove();const b=document.getElementById('themebtn');if(b)b.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',thOutside,true);document.removeEventListener('keydown',thKey,true)}
function thOutside(ev){if(!ev.target.closest('#thmenu,#themebtn'))closeThemeMenu()}
function thKey(ev){const m=document.getElementById('thmenu');if(!m)return;const it=[...m.querySelectorAll('[role=menuitemradio]')],i=it.indexOf(document.activeElement);
 if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();closeThemeMenu();const b=document.getElementById('themebtn');if(b)b.focus()}
 else if(ev.key==='ArrowDown'){ev.preventDefault();it[(i+1)%it.length].focus()}
 else if(ev.key==='ArrowUp'){ev.preventDefault();it[(i-1+it.length)%it.length].focus()}
 else if(ev.key==='Tab')closeThemeMenu()}
function themeMenu(){const btn=document.getElementById('themebtn');if(document.getElementById('thmenu')){closeThemeMenu();return}
 const sw=k=>k==='custom'?[cus.panel,cus.acc]:THSW[k],item=k=>{const c=sw(k);return`<button type="button" role="menuitemradio" aria-checked="${k===th}" data-thm="${k}" class="thm-i${k===th?' on':''}"><span class="thm-sw" aria-hidden="true" style="background:linear-gradient(135deg,${c[0]} 0 55%,${c[1]} 55% 100%)"></span><span class="thm-n">${THN[k][0]} ${THN[k][1]}${k==='custom'?'…':''}</span><span class="thm-ck" aria-hidden="true">${k===th?'✓':''}</span></button>`};
 const m=document.createElement('div');m.id='thmenu';m.setAttribute('role','menu');m.setAttribute('aria-label','Theme');m.innerHTML=Object.keys(THN).map(item).join('');document.body.appendChild(m);
 const r=btn.getBoundingClientRect(),mw=m.offsetWidth;m.style.top=(r.bottom+4)+'px';m.style.left=Math.max(6,Math.min(innerWidth-mw-6,r.right-mw))+'px';btn.setAttribute('aria-expanded','true');
 m.addEventListener('click',ev=>{const b=ev.target.closest('[data-thm]');if(!b)return;const k=b.dataset.thm;th=k;applyTh();saveTh();try{renderPane()}catch(_e){__dbg(_e)}renderRibbon();closeThemeMenu();if(k==='custom')dlgTheme();else{const nb=document.getElementById('themebtn');if(nb)nb.focus()}});
 document.addEventListener('pointerdown',thOutside,true);document.addEventListener('keydown',thKey,true);const cur=m.querySelector('.on')||m.firstChild;if(cur)cur.focus()}
document.addEventListener('click',ev=>{if(ev.target.closest('#themebtn'))themeMenu()});
// ---- zoom bar, empty state, drawers ----
document.body.insertAdjacentHTML('beforeend','<div id="zoombar"><button class="b" data-z="out" title="Zoom out (Ctrl+-)">−</button><span id="zb-pct">100%</span><button class="b" data-z="in" title="Zoom in (Ctrl++)">+</button><button class="b" data-z="100" title="Actual size (Ctrl+0)">1:1</button><button class="b" data-z="fit" title="Fit whole page (Ctrl+Shift+F)">Fit</button></div><div id="v2empty"><b>Empty page</b><span class="hint-d">Double-click a cell in the toolbox, or drag it onto the page.</span><span class="hint-m">Tap ☰ Cells, then tap a cell to add it.</span></div><button class="b drbtn" id="dr-tb">☰ Cells</button><button class="b drbtn" id="dr-pp">⚙ Properties</button>');
const sc=document.getElementById('scroll');
function zoomAt(nz,cx,cy){const r=sc.getBoundingClientRect(),ox=cx-r.left+sc.scrollLeft,oy=cy-r.top+sc.scrollTop,old=S.zoom;setZoom(nz);const f=S.zoom/old;sc.scrollLeft=ox*f-(cx-r.left);sc.scrollTop=oy*f-(cy-r.top)}
const mid=()=>{const r=sc.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
document.getElementById('zoombar').addEventListener('click',ev=>{const k=ev.target.closest('[data-z]');if(!k)return;const z=k.dataset.z,[x,y]=mid();if(z=='in')zoomAt(S.zoom*1.2,x,y);else if(z=='out')zoomAt(S.zoom/1.2,x,y);else if(z=='100')zoomAt(1,x,y);else act.fit()});
sc.addEventListener('wheel',ev=>{if(!ev.ctrlKey)return;ev.preventDefault();ev.stopImmediatePropagation();zoomAt(S.zoom*(ev.deltaY<0?1.1:1/1.1),ev.clientX,ev.clientY)},{passive:false,capture:true});
const _rc=renderCanvas;renderCanvas=function(){_rc();const z=document.getElementById('zb-pct');if(z)z.textContent=Math.round(S.zoom*100)+'%';const em=document.getElementById('v2empty'),r=sc.getBoundingClientRect();em.style.display=S.els.length?'none':'block';em.style.left=r.left+'px';em.style.width=r.width+'px';em.style.top=(r.top+r.height/2-40)+'px';try{if(window.__markUnm)window.__markUnm()}catch(x){__dbg(x)}};
document.getElementById('dr-tb').onclick=()=>{document.body.classList.toggle('show-tb');document.body.classList.remove('show-pp')};
document.getElementById('dr-pp').onclick=()=>{document.body.classList.toggle('show-pp');document.body.classList.remove('show-tb')};
/* mobile: the bottom sheet leaves the canvas usable, so a canvas tap no longer closes it (close with the X or the dock buttons) */
// ---- add cell at the middle of the visible canvas (double-click, or tap on touch screens) ----
/* v3.10: new cells land on the free spot nearest the centre of the visible canvas instead of stacking on a fixed cascade */
const freeSpot=(cx,cy,w,h)=>{const gap=12,step=Math.max(24,Math.round(Math.min(w,h)/2)),boxes=S.els.map(e=>[e.x,e.y,e.x+e.w,e.y+e.h]);
 const ok=(x,y)=>x>=0&&y>=0&&boxes.every(b=>x>=b[2]+gap||x+w+gap<=b[0]||y>=b[3]+gap||y+h+gap<=b[1]);
 const q=S.page.snap?Math.max(1,+S.page.gs||10):0,sn=v=>q?Math.round(v/q)*q:Math.round(v);
 const c=[];for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++)c.push([sn(cx+i*step),sn(cy+j*step),i*i+j*j]);c.sort((a,b)=>a[2]-b[2]);
 for(const p of c)if(ok(p[0],p[1]))return[p[0],p[1]];return[Math.max(0,sn(cx)),Math.max(0,sn(cy))]};
const addMid=t=>{const r=sc.getBoundingClientRect();let w=120,h=60;try{const pr=mkEl(t,0,0);if(pr&&pr.w>0&&pr.h>0){w=pr.w;h=pr.h}}catch(_e){__dbg(_e)}const cx=(sc.scrollLeft+r.width/2)/S.zoom-w/2,cy=(sc.scrollTop+r.height/2)/S.zoom-h/2,[x,y]=freeSpot(cx,cy,w,h);addEl(t,x+w/2,y+h/2);/* addEl takes the cell centre */document.body.classList.remove('show-tb')};
const tbx=document.getElementById('tb');
tbx.addEventListener('dblclick',ev=>{const t=ev.target.closest('.tool');if(t){ev.stopImmediatePropagation();addMid(t.dataset.t)}},true);
tbx.addEventListener('keydown',ev=>{const t=ev.target.closest&&ev.target.closest('.tool');if(t&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();addMid(t.dataset.t)}});
tbx.addEventListener('click',ev=>{if(!(matchMedia('(pointer:coarse)').matches||innerWidth<=900))return;const t=ev.target.closest('.tool');if(t)addMid(t.dataset.t)});
// ---- pan: Space+drag or middle mouse ----
let space=false,pan=null;
addEventListener('keydown',ev=>{if(ev.code=='Space'&&!ev.repeat&&!ev.target.closest('input,textarea,select,button')&&dlg.style.display!='flex'){space=true;document.body.classList.add('panning');ev.preventDefault()}});
addEventListener('keyup',ev=>{if(ev.code=='Space'){space=false;document.body.classList.remove('panning')}});
sc.addEventListener('pointerdown',ev=>{if(ev.button==1||(space&&ev.button==0)){ev.preventDefault();ev.stopPropagation();pan={x:ev.clientX,y:ev.clientY,l:sc.scrollLeft,t:sc.scrollTop};document.body.classList.add('panning')}},true);
addEventListener('pointermove',ev=>{if(!pan)return;sc.scrollLeft=pan.l-(ev.clientX-pan.x);sc.scrollTop=pan.t-(ev.clientY-pan.y)});
addEventListener('pointerup',()=>{if(pan){pan=null;if(!space)document.body.classList.remove('panning')}});
// ---- warn before leaving with unsaved changes ----
const dsnap=()=>{const o=JSON.parse(snapState());o.page.w=o.page.h=0;return JSON.stringify(o)};let base=dsnap();window.__isDirty=()=>dsnap()!==base;window.__markClean=()=>{base=dsnap()};const _sf=saveFile;saveFile=async function(){const ok=await _sf.apply(this,arguments);if(ok)base=dsnap();return ok};
const _fl=finishLoad;finishLoad=function(){const r=_fl.apply(this,arguments);base=dsnap();return r};
addEventListener('beforeunload',ev=>{if(S.els.length&&dsnap()!==base&&!window.__noUnloadWarn){ev.preventDefault();ev.returnValue=''}});
addEventListener('keydown',async ev=>{const k=(ev.key||'').toLowerCase();if(k==='f5'||((ev.ctrlKey||ev.metaKey)&&k==='r')){if(!(S.els.length&&dsnap()!==base))return;ev.preventDefault();if(await askUnsaved('Reload the page?')){window.__noUnloadWarn=true;location.reload()}}},true);
renderCanvas();renderRibbon();
})();


/* ---- next script block ---- */
;

(function(){
const seen=new Set(),tabs=()=>document.querySelectorAll('.tabs .tab[data-t]');
// every property group of a cell type opens the first time that type is selected
const _rp2=renderPane;renderPane=function(){if(tab=='p'){const e=byUid(sel[0]);if(e&&!seen.has(e.type)){seen.add(e.type);propsOf(e.type).forEach(p=>OPEN.add(p.group||'Properties'));OPEN.add('Properties')}}_rp2()};
// clicking a cell on the canvas always shows its Properties (and opens the drawer on small screens)
page.addEventListener('pointerdown',ev=>{if(preview||ev.button||!ev.target.closest('.el'))return;
 if(tab!='p'){tab='p';tabs().forEach(x=>x.classList.toggle('on',x.dataset.t=='p'));renderPane()}
 });
// selecting from the Cell List row keeps the list open, but never leaves the user with an empty panel on canvas select
})();


/* ---- next script block ---- */
;

function kindOf(t){const rule=String(SV.sysRule||'').split('='),yes=x=>x===true||x==1||/^(true|yes)$/i.test(String(x));
 if(rule.length==2&&rule[0].trim()){const f=Object.keys(t).find(k=>k.toLowerCase()==rule[0].trim().toLowerCase());if(f&&String(t[f]).toLowerCase()==rule[1].trim().toLowerCase())return'Systems'}
 const v=Object.entries(t).filter(([k,x])=>/type|kind|categ|class|group|system|custom/i.test(k)&&['string','number','boolean'].includes(typeof x));
 if(v.some(([k,x])=>/system/i.test(k)&&yes(x))||v.some(([k,x])=>/system/i.test(String(x))))return'Systems';
 if(v.some(([k,x])=>/custom/i.test(k)&&yes(x))||v.some(([k,x])=>/custom/i.test(String(x))))return'Custom';
 return'Equipment'}


/* ---- next script block ---- */
;
(function(){let t;const go=()=>{clearTimeout(t);t=setTimeout(()=>{const a=document.activeElement;if(a&&a.classList&&a.classList.contains('ce'))return;try{renderCanvas()}catch(e){__dbg(e)}},60)};addEventListener('resize',go);try{new ResizeObserver(go).observe(document.getElementById('scroll'))}catch(e){__dbg(e)}setTimeout(go,300)})()

/* ---- next script block ---- */
;

(function(){const tp=new Map();let pinch=null;
page.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='touch')return;tp.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
 if(tp.size===2){const[a,b]=[...tp.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:S.zoom};ev.stopImmediatePropagation();return}
 if(!preview&&!ev.target.closest('.el')){ev.stopImmediatePropagation();const sx=ev.clientX,sy=ev.clientY,l=scroll.scrollLeft,t=scroll.scrollTop;
  const mv=m=>{if(tp.size>1)return;scroll.scrollLeft=l-(m.clientX-sx);scroll.scrollTop=t-(m.clientY-sy)};addEventListener('pointermove',mv);
  const up=()=>removeEventListener('pointermove',mv);addEventListener('pointerup',up,{once:true});addEventListener('pointercancel',up,{once:true})}},true);
addEventListener('pointermove',ev=>{const p=tp.get(ev.pointerId);if(!p)return;p.x=ev.clientX;p.y=ev.clientY;if(pinch&&tp.size===2){const[a,b]=[...tp.values()];setZoom(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d)}});
const end=ev=>{tp.delete(ev.pointerId);if(tp.size<2)pinch=null};addEventListener('pointerup',end);addEventListener('pointercancel',end);
})();


/* ---- next script block ---- */
;

(function(){
 const pane=document.getElementById('pane');if(!pane)return;
 let ov=null,ctx=null;
 const mk=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
 function build(){
  ov=mk('div');ov.id='res-pop';
  ov.innerHTML='<div class="rp-card" role="dialog" aria-modal="true"><div class="rp-head"><b class="rp-title"></b><input type="search" placeholder="Search by name…" class="rp-q"><button type="button" class="rp-x" title="Close">×</button></div><div class="rp-grid"></div><div class="rp-foot"><span class="cnt"></span><button type="button" class="rp-up">Upload new…</button><button type="button" class="rp-cancel">Cancel</button></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener('mousedown',e=>{if(e.target===ov)close()});
  ov.querySelector('.rp-x').onclick=close;ov.querySelector('.rp-cancel').onclick=close;
  ov.querySelector('.rp-q').addEventListener('input',()=>fill());
  ov.querySelector('.rp-up').onclick=()=>{const inp=ctx&&ctx.upload;close();if(inp)inp.click()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on')){e.stopPropagation();close()}},true);
 }
 function close(){if(ov)ov.classList.remove('on');ctx=null}
 function fill(){
  const grid=ov.querySelector('.rp-grid'),q=ov.querySelector('.rp-q').value.trim().toLowerCase();
  grid.textContent='';
  const add=(name,r)=>{
   const b=mk('button','rp-item'+(name===ctx.current?' cur':''));b.type='button';b.title=name||'(None)';
   const th=mk('div','rp-th');
   if(r&&r.url){const im=new Image();im.src=r.url;im.alt='';th.appendChild(im)}else th.appendChild(mk('span','',name?'?':'×'));
   b.appendChild(th);b.appendChild(mk('div','rp-nm',name||'(None)'));
   if(r&&r.bytes)b.appendChild(mk('div','rp-sz',Math.max(1,Math.round(r.bytes.length/1024))+' KB'));
   b.onclick=()=>choose(name);grid.appendChild(b)};
  if(!q)add('',null);
  let n=0;for(const[name,r]of Object.entries(RES[ctx.kind]||{})){if(q&&!name.toLowerCase().includes(q))continue;add(name,r);n++}
  if(!n)grid.appendChild(mk('div','rp-empty',q?'No matching files.':'No files in the resource folder yet. Use "Upload new…" to add one.'));
  ov.querySelector('.cnt').textContent=Object.keys(RES[ctx.kind]||{}).length+' '+ctx.kind+' in resources';
 }
 function choose(value){
  const c=ctx;close();if(!c)return;
  if(c.ds!==undefined)applyAll(c.name,e=>{const l=e.p[c.name];if(NDT.is(l))NDT.setDS(e,c.name,c.ds,c.dn,value);else if(l&&l[+c.ds])l[+c.ds][c.dn]=value});
  else applyAll(c.name,e=>setProp(e,c.name,value));
  if(typeof commit==='function')commit();if(typeof refresh==='function')refresh();
  if(typeof toast==='function')toast(value?'Selected: '+value:'Cleared');
 }
 pane.addEventListener('click',ev=>{
  const sm=ev.target.closest('.pro-image-picker > summary');if(!sm)return;
  const d=sm.parentElement;ev.preventDefault();ev.stopPropagation();
  if(d.dataset.disabled==='1')return;
  if(!ov)build();
  const kind=d.dataset.proImgKind==='animations'?'animations':'images';
  const up=d.parentElement&&d.parentElement.querySelector('input[data-x2file="1"]');
  ctx={kind,current:d.dataset.proImgCurrent||'',name:d.dataset.proImgName||'',ds:d.dataset.proImgDs,dn:d.dataset.proImgDn,upload:up};
  ov.querySelector('.rp-title').textContent=kind==='animations'?'Select animation':'Select image';
  const q=ov.querySelector('.rp-q');q.value='';fill();ov.classList.add('on');setTimeout(()=>q.focus(),30);
 },true);
})();


/* ---- next script block ---- */
;

// ================= Preview Console: AI / smart values for bound points =================
(function(){
 const PV={};                       // point name -> {type,min,max,unit,states,manual,value,ai}
 const KEY={k:'',src:''};           // Claude API key (memory only, never saved)
 const MODEL='claude-sonnet-5-5',OPT={only:true},UI={min:false,q:''};
 const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function cellStates(e){const set=new Set(),dt=e.p.digitaltransform;
  try{if(Array.isArray(dt))dt.forEach(s=>s&&s.state!==''&&set.add(String(s.state)));
   else if(dt&&NDT.is(dt)){const m=NDT.open(dt);if(m){const c=NDT.count(m);for(let i=0;i<c;i++){const v=NDT.stateValue(m,'v'+i);if(v!=='')set.add(String(v))}}}}catch(x){__dbg(x)}
  return[...set]}
 const tplSet=()=>{const T=curTemplate();return T&&T.points.length?new Set(T.points.map(p=>String(p.name).trim().toLowerCase())):null};
 window.pvNoData=pt=>!!(pt&&PV[pt.name]&&PV[pt.name].nodata);
 window.pvInTpl=pt=>{const N=tplSet();return !N||!pt||N.has(String(pt.name).trim().toLowerCase())};
 function collect(){const m=new Map();
  const add=(pt,e)=>{if(!pt||!pt.name)return;let o=m.get(pt.name);if(!o){o={name:pt.name,type:pt.type||'AI',states:new Set(),cells:0};m.set(pt.name,o)}o.cells++;if(e)cellStates(e).forEach(x=>o.states.add(x))};
  S.els.forEach(e=>{ptParseRaw(e.p.property).forEach((pt,i)=>add(pt,i==0?e:null));
   if(Array.isArray(e.p.tcells))e.p.tcells.forEach(r=>r.forEach(c=>{c&&c.pt&&add(c.pt);c&&c.rpt&&add(c.rpt)}));
   if(Array.isArray(e.p.series))e.p.series.forEach(s=>s&&s.pt&&add(s.pt))});
  return[...m.values()]}
 function scoped(){const all=collect(),N=tplSet();all.forEach(p=>p.inTpl=N?N.has(p.name.trim().toLowerCase()):null);return N&&OPT.only?all.filter(p=>p.inTpl):all}
 const RULES=[
  [/setpoint|set.?pt|\bsp\b/i,22,24,'°C'],[/chw|chilled/i,6,12,'°C'],[/\bhw\b|hot.?water|boiler/i,60,80,'°C'],
  [/discharge|supply.?air|\bsat\b/i,12,18,'°C'],[/temp|tmp|°c|degc/i,20,32,'°C'],[/humid|\brh\b/i,35,65,'%RH'],[/co2/i,400,1000,'ppm'],
  [/kpa/i,100,500,'kPa'],[/\bpsi\b/i,20,80,'psi'],[/press|\bpres\b|\bbar\b|\bdp\b/i,1,6,'bar'],
  [/flow|lps|l\/s|gpm|cfm|m3\/?h/i,0,100,''],[/level|lvl|tank/i,20,90,'%'],
  [/rpm/i,0,1500,'rpm'],[/freq|\bhz\b|vsd|vfd|speed/i,0,50,'Hz'],[/volt|\bv\b/i,380,420,'V'],[/curr|amp|\bi[abc]?\b/i,0,50,'A'],
  [/kwh|energy/i,0,5000,'kWh'],[/power|\bkw\b/i,0,100,'kW'],[/pos|valve|damper|open|cmd|output|\bfb\b|feedback|\bpct\b|%/i,0,100,'%']];
 function heur(p){const r={min:SIM.min,max:SIM.max,unit:''};if(isDig(p.type))return r;for(const [re,a,b,u] of RULES)if(re.test(p.name)){r.min=a;r.max=b;r.unit=u;break}return r}
 function build(list,ai){Object.keys(PV).forEach(k=>{if(!list.some(p=>p.name===k))delete PV[k]});
  list.forEach(p=>{const old=PV[p.name]||{},h=heur(p),a=ai&&ai[p.name]||{},st=[...p.states];if(isDig(p.type)&&!st.length)st.push('0','1');if(isTxt(p.type)){st.length=0;if(Array.isArray(a.samples))a.samples.slice(0,6).forEach(x=>st.push(String(x)))}
   const num=(x,d)=>x!==null&&x!==''&&x!==undefined&&Number.isFinite(+x)?+x:d;let mn=num(a.min,h.min),mx=num(a.max,h.max);if(mx<mn)[mn,mx]=[mx,mn];if(mx===mn)mx=mn+1;
   PV[p.name]={type:p.type,min:mn,max:mx,unit:isTxt(p.type)?'':(a.unit!=null?String(a.unit):h.unit),states:isTxt(p.type)?st:st.sort((x,y)=>Number.isFinite(+x)&&Number.isFinite(+y)?(+x)-(+y):String(x).localeCompare(String(y))),manual:!!old.manual,nodata:!!old.nodata,value:old.value,ai:!!ai&&!!ai[p.name]}})}
 const TXT=['Normal','Running','Standby'],isTxt=t=>/^(text|string)/i.test(t||'');
 window.pvUnit=n=>(PV[n]||{}).unit||'';
 // value a bound point has right now (manual value or running simulation); undefined while paused/auto so cells keep their own state
 window.pvSig=pt=>{const q=pt&&PV[pt.name];return q?(q.manual?'m:'+q.value:(SIM.running&&!(SIM.solo&&pt.name!==SIM.solo)?'run':'auto')):''};
 window.pvRange=pt=>{const q=pt&&PV[pt.name];return q?{min:q.min,max:q.max}:null};
 window.pvStates=pt=>{const q=pt&&PV[pt.name];return q&&q.states?q.states.slice():null};
 window.pvLive=pt=>{const q=pt&&PV[pt.name];return q&&(q.manual||SIM.running)?simValue(pt):undefined};
 // a cell (Selection command) writes a value to its bound point, exactly like typing it in the console
 window.pvPush=(pt,v)=>{if(!pt||!pt.name){if(window.toast)toast('Map a Point Name to the Selection cell first');return}let q=PV[pt.name];if(!q){q=PV[pt.name]={type:pt.type||'AI',min:SIM.min,max:SIM.max,unit:'',states:[],manual:false,nodata:false,value:undefined,ai:false}}q.manual=true;q.value=String(v);const l=box.querySelector('.list'),st=l?l.scrollTop:0;render();const l2=box.querySelector('.list');if(l2)l2.scrollTop=st;msg('Set '+pt.name+' = '+q.value)};
 const _ss=simState,_sn=simNum,_ct=cellText;
 simState=function(e){if(preview){const pt=ptParse(e.p.property)[0],q=pt&&PV[pt.name];if(q&&q.manual&&isDig(pt.type))return String(simValue(pt));/* multistate / analog / text points: pick the State/Overrides entry whose value equals the live value */if(q&&pt&&!isDig(pt.type)&&(q.manual||SIM.running)){const v=simValue(pt),sts=dtStates(e.p.digitaltransform);if(sts.length){const hit=[String(v),String(Math.round(+v))].find(x=>sts.includes(x));if(hit)return hit}}}return _ss(e)};
 simNum=function(e,p){if(preview){const pt=ptParse(p.property)[0],q=pt&&PV[pt.name];if(q&&!isDig(pt.type)&&!isTxt(pt.type))return +simValue(pt)}return _sn(e,p)};
 cellText=function(e,r,c,cell){if(preview&&cell&&cell.pt&&window.pvInTpl&&!window.pvInTpl(cell.pt))return'\u2014';if(preview&&cell&&cell.pt){const q=PV[cell.pt.name];if(q&&(q.manual||SIM.running||!isDig(cell.pt.type)))return String(fmtSim(cell.pt))}return _ct(e,r,c,cell)};
 const _sv=simValue;
 simValue=function(pt){const q=pt&&PV[pt.name];
  if(pt&&isTxt(pt.type)){if(q&&q.manual&&q.value!==undefined&&q.value!=='')return String(q.value);const st=q&&q.states&&q.states.length?q.states:TXT;return st[((Math.floor((SIM.tick+simPh(pt.name))/4)%st.length)+st.length)%st.length]}
  if(!q)return(preview&&window.pvInTpl&&!window.pvInTpl(pt))?0:_sv(pt);
  if(q.manual&&q.value!==undefined&&q.value!=='')return Number.isFinite(+q.value)?+q.value:q.value;
  const h=simPh(pt.name),t=SIM.tick;
  if(isDig(pt.type)){const st=q.states.length?q.states:['0','1'],v=st[((Math.floor((t+h)/4)%st.length)+st.length)%st.length];return Number.isFinite(+v)?+v:v}
  return +(q.min+(q.max-q.min)*(.5+.5*Math.sin(t/3+h%7))).toFixed(1)};
 async function askClaude(list){
  const T=curTemplate(),pts={equipmentType:T?T.name:'',subType:T?T.sub:'',points:list.map(p=>({name:p.name,type:p.type,digital:isDig(p.type)}))};
  const body={model:MODEL,max_tokens:2000,system:'You are an industrial / building-automation (SCADA, BMS, HVAC, plant) engineer. Given an equipment/object type and its data point names, return realistic engineering ranges for simulation. Reply with ONLY a JSON array, no prose, no code fences. Each item: {"name":<exact name>,"min":<number>,"max":<number>,"unit":<string>}. Use min/max 0 and 1 for digital points. For text points ("digital":false and type Text/String) also add "samples": up to 4 realistic text values. Use typical normal operating ranges, in the unit the name implies.',messages:[{role:'user',content:JSON.stringify(pts)}]};
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':KEY.k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(body)});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const j=await r.json(),txt=(j.content||[]).map(c=>c.text||'').join('').replace(/```json|```/g,'').trim();
  const arr=JSON.parse(txt.slice(txt.indexOf('['),txt.lastIndexOf(']')+1)),o={};arr.forEach(x=>x&&x.name&&(o[x.name]=x));return o}
 // ---------- UI ----------
 const css=document.createElement('style');css.textContent=`

.sx-about{width:min(100%,820px);margin:0 auto;color:var(--ink);border:1px solid var(--line);border-radius:14px;background:var(--panel);overflow:hidden}
.sx-about-main{text-align:center;padding:36px 22px 26px}
.sx-about-main h3{font-size:30px;line-height:1.2;margin:0 0 14px;font-weight:800;letter-spacing:-.5px}
.sx-about-sub{font-size:15px;color:var(--mute);margin-bottom:26px}
.sx-about-main p{font-size:15px;line-height:1.7;margin:0 0 20px}
.sx-about-version{font-size:14px;color:var(--mute)}
.sx-about-updates{border-top:1px solid var(--line);padding:14px 22px 10px;font-size:13px;line-height:1.55}
.sx-about-updates-title{font-weight:700;margin-bottom:6px}
.sx-about-updates>div:not(.sx-about-updates-title){padding:2px 0}
.sx-about-updates b{display:inline-block;min-width:34px}
.sx-about-foot{border-top:1px solid var(--line);padding:12px 18px;display:flex;justify-content:flex-end}
 #pvp{position:fixed;right:14px;bottom:42px;width:372px;max-height:72vh;display:none;flex-direction:column;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 40px rgba(2,6,23,.28);z-index:17;max-width:calc(100vw - 16px);font:12px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
 #pvp.on{display:flex}#pvp *{box-sizing:border-box}
 #pvp .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:move;user-select:none;background:linear-gradient(180deg,var(--hov),var(--panel));border-bottom:1px solid var(--line)}
 #pvp .ttl{font-weight:700;font-size:13px;letter-spacing:.2px;flex:1}#pvp .ttl small{display:block;font-weight:400;color:var(--mute);font-size:11px;letter-spacing:0}
 #pvp .pill{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;letter-spacing:.6px;background:var(--hov);color:var(--mute);border:1px solid var(--line)}
 #pvp .pill i{width:7px;height:7px;border-radius:50%;background:var(--mute)}
 #pvp .pill.live{color:#15803d;background:rgba(34,197,94,.12);border-color:rgba(34,197,94,.35)}#pvp .pill.live i{background:#22c55e;animation:pvb 1.2s infinite}
 @keyframes pvb{50%{opacity:.25}}
 #pvp button{font:inherit;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:7px;padding:5px 9px;cursor:pointer;transition:background .12s,border-color .12s}
 #pvp button:hover{background:var(--hov)}#pvp button.ic{padding:3px 7px;border-color:transparent;background:transparent;color:var(--mute);font-size:14px;line-height:1}#pvp button.ic:hover{background:var(--hov);color:var(--ink)}
 #pvp button.pri{background:var(--acc);color:#fff;border-color:var(--acc);font-weight:600}#pvp button.pri:hover{filter:brightness(1.08)}
 #pvp .body{display:flex;flex-direction:column;min-height:0}#pvp.min .body{display:none}
 #pvp .sec{padding:9px 12px;border-bottom:1px solid var(--line)}
 #pvp .chip{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:7px;background:var(--accbg);color:var(--ink);font-weight:600}
 #pvp .mute{color:var(--mute);font-size:11px}
 #pvp .tb{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#pvp .tb .sp{flex:1}
 #pvp select,#pvp input[type=text],#pvp input[type=search],#pvp input[type=password],#pvp input[type=number]{font:inherit;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:5px 8px;min-width:0}
 #pvp input:focus,#pvp select:focus{outline:2px solid var(--acc);outline-offset:-1px}
 #pvp details summary{cursor:pointer;color:var(--mute);font-size:11px}#pvp details input{width:100%;margin-top:6px}
 #pvp .list{overflow:auto;flex:1;padding:4px 0}
 #pvp .row,#pvp .row:hover{display:block;align-items:stretch;gap:0;margin:0;cursor:default;background:transparent;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:9px 12px;transition:none}#pvp .row:last-child{border-bottom:0}#pvp .row.hide{display:none}
 #pvp .top{display:flex;align-items:center;gap:7px}
 #pvp .bd{font-size:9px;font-weight:700;padding:1px 5px;border-radius:4px;letter-spacing:.4px;color:#fff;background:#64748b}#pvp .bd.d{background:#7c3aed}#pvp .bd.a{background:#0284c7}
 #pvp .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
 #pvp .val{font:600 12px ui-monospace,SFMono-Regular,Menlo,monospace;padding:2px 8px;border-radius:6px;background:var(--hov);min-width:64px;text-align:right}
 #pvp .val.man{background:var(--accbg);box-shadow:inset 0 0 0 1px var(--acc)}
 #pvp .ctl{display:flex;align-items:center;gap:6px;margin-top:7px;min-width:0}#pvp .ctl button{flex:none}#pvp .val{flex:none;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #pvp .seg{display:flex;flex-wrap:wrap;gap:4px}#pvp .seg button{padding:3px 10px;font-size:11px}#pvp .seg button.on{background:var(--acc);border-color:var(--acc);color:#fff}
 #pvp input[type=range]{flex:1;accent-color:var(--acc);min-width:0}
 #pvp .ft{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;border-top:1px solid var(--line);color:var(--mute);font-size:11px;background:var(--panel)}
 #pvp .vin{flex:1 1 0;min-width:0;width:100%}
 :root[data-tone="dark"] #pvp button.pri,:root[data-tone="dark"] #pvp .seg button.on{color:#0b1220}#pvp .vin.bad{border-color:#dc2626!important;outline:2px solid rgba(220,38,38,.35)}
 #pvp .empty{padding:22px 14px;text-align:center;color:var(--mute)}`;
 document.head.appendChild(css);
 const box=document.createElement('div');box.id='pvp';document.body.appendChild(box);
 const fmt=(q,v)=>isDig(q.type)?(q.states.length<=2&&(+v===0||+v===1)?(+v?'ON':'OFF')+' · '+v:'State '+v):(Number.isFinite(+v)?(+v).toFixed(1):v)+(q.unit?' '+q.unit:'');
 const T0=n=>({name:n,type:(PV[n]||{}).type});
 function render(){if(SIM.solo&&!PV[SIM.solo])SIM.solo=null;const T=curTemplate(),N=tplSet(),all=collect(),mapped=N?all.filter(p=>N.has(p.name.trim().toLowerCase())).length:0,list=Object.entries(PV);
  const anyAI=list.some(([,q])=>q.ai);
  box.innerHTML=`<div class="hd" id="pv_hd"><div class="ttl">Preview Console<small>${esc2(S.page.name||fileName||'page')}</small></div><span class="pill" id="pv_pill"><i></i><b>PAUSED</b></span><button class="ic" id="pv_re" title="Re-read points">⟳</button><button class="ic" id="pv_min" title="Collapse">${UI.min?'▢':'–'}</button><button class="ic" id="pv_x" title="Hide">✕</button></div>
  <div class="body">
  <div class="sec">${T?`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="chip">⚙ ${esc2(T.name)}${T.sub?' · '+esc2(T.sub):''}</span><span class="mute">${mapped} / ${T.points.length} mapped</span></div>`:`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="mute">No object type selected - all bound points shown</span><button id="pv_obj">Select…</button></div>`}</div>
  <div class="sec"><div class="tb"><button class="pri" id="pv_ai">✨ AI values</button><button id="pv_run">${SIM.on?'⏸ Pause':'▶ Run'}</button><button id="pv_auto" title="Release all manual values">↺ Auto</button><span class="sp"></span><select id="pv_iv" title="Update interval">${[[500,'0.5 s'],[1000,'1 s'],[1500,'1.5 s'],[3000,'3 s']].map(([v,l])=>`<option value="${v}"${+SIM.interval===v?' selected':''}>${l}</option>`).join('')}</select></div>
   <div class="f" style="display:flex;align-items:center;gap:8px;margin-top:8px"><label for="pv_solo" style="white-space:nowrap;font-weight:600">Preview only</label><select id="pv_solo" style="flex:1;min-width:0" title="Animate just this point; all other points hold a steady value"><option value="">All points</option>${list.map(([n])=>`<option value="${esc2(n)}"${SIM.solo===n?' selected':''}>${esc2(n)}</option>`).join('')}</select></div>
   <details style="margin-top:8px"><summary>Claude API key (optional) - built-in industrial rules are used without it</summary><input id="pv_key" type="password" placeholder="sk-ant-…  (kept in memory only)" value="${esc2(KEY.k)}" autocomplete="off"></details></div>
  <div class="sec" style="padding:7px 12px"><input type="search" id="pv_q" placeholder="Search ${list.length} point(s)…" value="${esc2(UI.q)}" style="width:100%"></div>
  <div class="list">${list.length?list.map(([n,q])=>{const d=isDig(q.type),tx=isTxt(q.type),cur=q.manual&&q.value!==undefined?q.value:'',en=esc2(n);
   const seg=d?`<div class="ctl"><div class="seg"><button data-seg="" data-n="${en}" class="${q.manual?'':'on'}">Auto</button>${q.states.map(s=>`<button data-seg="${esc2(s)}" data-n="${en}" class="${q.manual&&String(q.value)===s?'on':''}">${esc2(s)}</button>`).join('')}</div></div>`:'';
   const sld=(!d&&!tx)?`<div class="ctl"><input type="range" data-rng="${en}" min="${q.min}" max="${q.max}" step="${(q.max-q.min)/200}" value="${q.manual&&q.value!==undefined&&Number.isFinite(+q.value)?q.value:(q.min+q.max)/2}"></div>`:'';
   const inp=`<div class="ctl"><input class="vin" ${tx?'type="text"':'type="number" step="any"'} data-in="${en}" placeholder="${tx?'Type a text value':'Type a value'}" value="${esc2(cur)}"><button class="pri" data-set="${en}" title="Apply this value (Enter)">Set</button><button data-autoone="${en}" title="Back to automatic values">Auto</button></div>`;
   const meta=d?'States '+esc2(q.states.join(' · ')):tx?'Text point'+(q.states.length?' · samples '+esc2(q.states.join(', ')):' · samples '+TXT.join(', ')):q.min+' – '+q.max+(q.unit?' '+esc2(q.unit):'');
   return`<div class="row" data-row="${en}"><div class="top"><span class="bd ${d?'d':tx?'':'a'}">${esc2(q.type)}</span><span class="nm" title="${en}">${en}</span><span class="val${q.manual?' man':''}" data-live="${en}">—</span></div>${seg}${sld}${inp}<div class="ctl"><button data-nd="${en}" title="Simulate a point with no data: the cell shows its No Data State">${q.nodata?'\u2611':'\u2610'} No data</button></div><div class="mute" style="margin-top:4px">${meta}${q.ai?' · AI range':''}</div></div>`}).join(''):`<div class="empty">${T&&OPT.only?'None of the points on this page belong to the selected object type.':'No data points are bound to cells on this page.'}</div>`}</div>
  ${fixBarHtml()}<div class="ft"><span id="pv_msg">${list.length} point(s) · ${anyAI?'AI ranges applied':'default ranges'}</span><span>Esc to exit preview</span></div></div>`;
  box.classList.toggle('min',UI.min);applyFilter();live()}
 function applyFilter(){const q=UI.q.trim().toLowerCase();box.querySelectorAll('.row').forEach(r=>r.classList.toggle('hide',(!!q&&!r.dataset.row.toLowerCase().includes(q))||(!!SIM.solo&&r.dataset.row!==SIM.solo)))}
 function live(){const pill=box.querySelector('#pv_pill');if(pill){pill.classList.toggle('live',!!SIM.running);pill.querySelector('b').textContent=SIM.running?'LIVE':'PAUSED'}
  box.querySelectorAll('[data-live]').forEach(el=>{const n=el.dataset.live,q=PV[n];if(!q)return;const idle=isDig(q.type)&&!q.manual&&!SIM.running;const v=simValue(T0(n));el.textContent=q.nodata?'No data':idle?'— idle':fmt(q,v);el.title=idle?'Paused: the cell keeps its own state (click it in Preview to cycle). Press Run or pick a state.':'';el.classList.toggle('man',!!q.manual)})}
 setInterval(()=>{if(box.classList.contains('on')&&!UI.min)live()},400);
 const msg=t=>{const m=box.querySelector('#pv_msg');if(m)m.textContent=t};
 function refreshList(ai){if(preview&&!curTemplate()){act.prev();return}build(scoped(),ai);render();renderCanvas()}
 async function runAI(){const list=scoped();if(!list.length){msg(curTemplate()&&OPT.only?'No mapped points belong to this object type.':'No points bound on this page.');return}
  let ai=null,how='built-in industrial rules';const b=box.querySelector('#pv_ai');if(b){b.disabled=true;b.textContent='✨ Working…'}
  if(KEY.k.trim()){try{ai=await askClaude(list);how='Claude'}catch(e){how='built-in rules (Claude call failed: '+String(e.message||e).replace(/sk-[\w-]+/g,'***')+')'}}
  build(list,ai);SIM.on=true;simSync();render();msg('Values set using '+how)}
 box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.id==='pv_x')box.classList.remove('on');
  else if(b.id==='pv_min'){UI.min=!UI.min;box.classList.toggle('min',UI.min);b.textContent=UI.min?'▢':'–'}
  else if(b.id==='pv_re')refreshList(null);
  else if(b.id==='pv_obj')dlgObjType();
  else if(b.id==='pv_ai')runAI();
  else if(b.id==='pv_run'){SIM.on=!SIM.on;simSync();b.textContent=SIM.on?'⏸ Pause':'▶ Run';renderCanvas();live()}
  else if(b.id==='pv_auto'){Object.values(PV).forEach(q=>{q.manual=false;q.nodata=false;q.value=undefined});render();renderCanvas()}
  else if(b.dataset.seg!==undefined){const q=PV[b.dataset.n];if(!q)return;if(b.dataset.seg===''){q.manual=false;q.value=undefined}else{q.manual=true;q.value=b.dataset.seg}
   b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));renderCanvas();live()}
  else if(b.dataset.nd!==undefined){const q=PV[b.dataset.nd];if(q){q.nodata=!q.nodata;b.textContent=(q.nodata?'\u2611':'\u2610')+' No data';renderCanvas();live()}}
  else if(b.dataset.set!==undefined)applySet(b.dataset.set,b.closest('.row'))
  else if(b.dataset.autoone){const q=PV[b.dataset.autoone];if(q){q.manual=false;q.nodata=false;q.value=undefined;{const nb=b.closest('.row')&&b.closest('.row').querySelector('[data-nd]');if(nb)nb.textContent='\u2610 No data'}const r=b.closest('.row'),i=r&&r.querySelector('.vin');if(i)i.value='';renderCanvas();live()}}});
 function applySet(n,row){const q=PV[n],i=row&&row.querySelector('.vin');if(!q||!i)return;const v=i.value.trim(),tx=isTxt(q.type);
  if(v===''||(!tx&&!Number.isFinite(+v))){i.classList.add('bad');msg(v===''?'Type a value first':'"'+v+'" is not a number');i.focus();return}
  i.classList.remove('bad');q.manual=true;q.value=tx?v:String(+v);
  const sl=row.querySelector('[data-rng]');if(sl&&Number.isFinite(+v))sl.value=v;
  row.querySelectorAll('[data-seg]').forEach(x=>x.classList.toggle('on',x.dataset.seg!==''&&x.dataset.seg===String(q.value)));
  renderCanvas();live();msg('Set '+n+' = '+q.value)}
 box.addEventListener('input',ev=>{const t=ev.target;
  if(t.id==='pv_key'){KEY.k=t.value;return}
  if(t.id==='pv_q'){UI.q=t.value;applyFilter();return}
  if(t.dataset.rng!==undefined){const q=PV[t.dataset.rng];if(!q)return;const rv=String(Math.round(+t.value*100)/100);q.manual=true;q.value=rv;const vi=t.closest('.row').querySelector('.vin');if(vi){vi.value=rv;vi.classList.remove('bad')}renderCanvas();live()}});
 box.addEventListener('change',ev=>{const t=ev.target;
  if(t.id==='pv_only'){OPT.only=true;refreshList(null)}
  else if(t.id==='pv_iv'){SIM.interval=+t.value;if(SIM.on)simSync();live()}
  else if(t.id==='pv_solo'){SIM.solo=t.value||null;if(SIM.solo){SIM.on=true;simSync()}render();renderCanvas();msg(SIM.solo?'Previewing only '+SIM.solo+' - other points hold steady':'Previewing all points')}});
 box.addEventListener('keydown',ev=>{ev.stopPropagation();const t=ev.target;if(ev.key==='Escape'){if(t.blur)t.blur();act.prev();return}if(ev.key==='Enter'&&t.dataset&&t.dataset.in!==undefined)applySet(t.dataset.in,t.closest('.row'))});
 // drag by header
 let drag=null;box.addEventListener('pointerdown',ev=>{const h=ev.target.closest('#pv_hd');if(!h||ev.target.closest('button'))return;const r=box.getBoundingClientRect();drag={dx:ev.clientX-r.left,dy:ev.clientY-r.top};h.setPointerCapture(ev.pointerId)});
 box.addEventListener('pointermove',ev=>{if(!drag)return;box.style.left=Math.max(0,Math.min(innerWidth-120,ev.clientX-drag.dx))+'px';box.style.top=Math.max(0,Math.min(innerHeight-60,ev.clientY-drag.dy))+'px';box.style.right='auto';box.style.bottom='auto'});
 box.addEventListener('pointerup',()=>{drag=null});
 try{const dl=document.getElementById('dlg');if(dl)new MutationObserver(()=>{if(dl.style.display==='none'&&box.classList.contains('on'))setTimeout(()=>refreshList(null),0)}).observe(dl,{attributes:true,attributeFilter:['style']})}catch(x){__dbg(x)}
 addEventListener('resize',()=>{if(box.style.left){box.style.left=Math.max(0,Math.min(innerWidth-120,parseFloat(box.style.left)))+'px';box.style.top=Math.max(0,Math.min(innerHeight-60,parseFloat(box.style.top)))+'px'}});
 // ---------- hover tooltip: points mapped to the cell under the pointer (Preview only) ----------
 const tip=document.createElement('div');tip.id='pvtip';document.body.appendChild(tip);
 const tcss=document.createElement('style');tcss.textContent='#pvtip{position:fixed;display:none;z-index:12;pointer-events:none;max-width:340px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 24px rgba(2,6,23,.3);padding:6px 9px;font:12px/1.4 system-ui,Segoe UI,sans-serif}#pvtip .h{font-weight:700;margin-bottom:3px}#pvtip .r{display:flex;gap:8px;align-items:baseline;justify-content:space-between}#pvtip .r b{font:600 12px ui-monospace,Menlo,monospace}#pvtip .r span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:210px}#pvtip .o{color:var(--mute)}#pvtip .w{font-size:10px;font-weight:600;color:#b45309;margin:-1px 0 3px 0}:root[data-theme=dark] #pvtip .w{color:#fbbf24}.el.unm{outline:2px dashed #f59e0b!important;outline-offset:1px}.el.unm::after{content:"⚠";position:absolute;right:-7px;top:-9px;width:16px;height:16px;line-height:16px;text-align:center;font-size:10px;font-weight:700;color:#fff;background:#f59e0b;border-radius:50%;box-shadow:0 1px 3px #0005;pointer-events:none;z-index:4}#pvtip .t{font-size:9px;font-weight:700;color:#fff;background:#0284c7;border-radius:4px;padding:0 4px;margin-right:5px}#pvtip .t.d{background:#7c3aed}body.pvfix .el:not(.unm){filter:grayscale(.6) opacity(.45)}body.pvfix .el.unm,body .el.unm{cursor:pointer}.el.unm.pick{outline:3px solid #dc2626!important;outline-offset:1px}.el.unm.pick::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(220,38,38,.25);z-index:3;pointer-events:none}.el.unm.pick::after{content:"\u2715";background:#dc2626}#pvp button:disabled{opacity:.5;cursor:default}';document.head.appendChild(tcss);
 let tipUid=null,tipX=0,tipY=0,tipR=-1,tipC=-1;
 function cellPoints(e){const out=[],add=pt=>{if(pt&&pt.name&&!out.some(o=>o.name===pt.name))out.push({name:String(pt.name),type:String(pt.type||'AI')})};
  try{ptParseRaw(e.p.property).forEach(add);if(Array.isArray(e.p.tcells))e.p.tcells.forEach(r=>(r||[]).forEach(c=>{c&&c.pt&&add(c.pt);c&&c.rpt&&add(c.rpt)}));if(Array.isArray(e.p.series))e.p.series.forEach(x=>x&&x.pt&&add(x.pt))}catch(x){__dbg(x)}
  return out}
 function unmapped(e){const N=tplSet();if(!N)return[];return cellPoints(e).filter(pt=>!N.has(pt.name.trim().toLowerCase()))}
 var FIX={on:false,sel:new Set()};
 function markUnm(){page.querySelectorAll('.el.unm').forEach(n=>{n.classList.remove('unm');n.classList.remove('pick')});
  if(!preview||!tplSet()){FIX.on=false;FIX.sel.clear();document.body.classList.remove('pvfix');return}
  const U=new Set();
  page.querySelectorAll('.el').forEach(n=>{const e=byUid(n.dataset.uid);if(e&&unmapped(e).length){const u=String(n.dataset.uid);n.classList.add('unm');U.add(u);if(FIX.sel.has(u))n.classList.add('pick')}});
  FIX.sel.forEach(u=>{if(!U.has(u))FIX.sel.delete(u)})}
 /* ---- Delete mode: select only the wrongly-mapped (orange) cells and delete them ---- */
 function unmUids(){return S.els.filter(e=>unmapped(e).length).map(e=>String(e.uid))}
 function fixBarInner(n){const k=FIX.sel.size;
  return '\u26a0 '+n+' cell'+(n>1?'s use':' uses')+' points not in the selected object type (orange). <b>Click an orange cell to select it</b> ('+k+' selected)<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button id="pv_fixall">Select all</button><button id="pv_fixdel" style="background:#dc2626;border-color:#dc2626;color:#fff;font-weight:600"'+(k?'':' disabled')+'>\ud83d\uddd1 Delete selected ('+k+')</button><button id="pv_fixdone"'+(k?'':' disabled')+'>Clear</button></div>'}
 function fixBarHtml(){const n=unmUids().length;if(!n){FIX.on=false;FIX.sel.clear();document.body.classList.remove('pvfix');return ''}
  return '<div class="sec" id="pv_unmbar" style="background:rgba(245,158,11,.12);color:#b45309;font-weight:600;border-top:1px solid var(--line)">'+fixBarInner(n)+'</div>'}
 function paintFixBar(){const b=box.querySelector('#pv_unmbar');if(b)b.innerHTML=fixBarInner(unmUids().length)}
 function delFix(){const all=unmUids(),ids=new Set([...FIX.sel].filter(u=>all.includes(u)));if(!ids.size)return;
  S.els=S.els.filter(e=>!ids.has(String(e.uid)));FIX.sel.clear();commit();hideTip();
  toast('Deleted '+ids.size+' cell'+(ids.size>1?'s':'')+' (Ctrl+Z to undo)');
  refreshList(null);try{renderPane();status()}catch(x){__dbg(x)}}
 function fixOff(){FIX.on=false;FIX.sel.clear();document.body.classList.remove('pvfix')}
 box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.id==='pv_fixall'){unmUids().forEach(u=>FIX.sel.add(u));markUnm();paintFixBar()}
  else if(b.id==='pv_fixdone'){FIX.sel.clear();markUnm();paintFixBar()}
  else if(b.id==='pv_fixdel')delFix()});
 page.addEventListener('pointerdown',ev=>{if(!preview||ev.button)return;
  let n=null;for(const x of document.elementsFromPoint(ev.clientX,ev.clientY)){if(x.classList&&x.classList.contains('el')){if(x.classList.contains('unm'))n=x;break}}
  if(!n)return;ev.stopImmediatePropagation();ev.preventDefault();
  const u=String(n.dataset.uid);if(FIX.sel.has(u))FIX.sel.delete(u);else FIX.sel.add(u);n.classList.toggle('pick',FIX.sel.has(u));paintFixBar()},true);
 document.addEventListener('keydown',ev=>{if(!preview||!FIX.sel.size||(ev.key!=='Delete'&&ev.key!=='Backspace'))return;const t=ev.target;if(t&&t.matches&&t.matches('input,textarea,select,[contenteditable]'))return;ev.preventDefault();ev.stopImmediatePropagation();delFix()},true);
 window.__markUnm=markUnm;
 function hideTip(){tip.style.display='none';tipUid=null;tipR=-1;tipC=-1}
 function showTip(){const e=tipUid&&byUid(tipUid);if(!preview||!e){hideTip();return}
  let pts;if(e.type==='table'){const c=tipR>=0&&e.p.tcells&&e.p.tcells[tipR]&&e.p.tcells[tipR][tipC];pts=c&&c.pt&&c.pt.name?[{name:String(c.pt.name),type:String(c.pt.type||'AI')}]:[]}else pts=cellPoints(e);
  if(!pts.length){tip.style.display='none';return}
  const N=tplSet();
  tip.innerHTML=pts.map(pt=>{const q=PV[pt.name],inT=N?N.has(pt.name.trim().toLowerCase()):false,dg=isDig(pt.type);
   let v='—';if(q){try{v=fmt(q,simValue(T0(pt.name)))}catch(x){__dbg(x)}}
   return '<div class="r'+(inT?'':' o')+'"><span title="'+esc2(pt.name)+'"><i class="t'+(dg?' d':'')+'">'+esc2(pt.type)+'</i>'+esc2(pt.name)+'</span><b>'+esc2(v)+'</b></div>'+(inT?'':'<div class="w">⚠ Not mapped in selected object type</div>')}).join('');
  tip.style.display='block';const w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.max(4,Math.min(innerWidth-w-4,tipX+14))+'px';tip.style.top=Math.max(4,Math.min(innerHeight-h-4,tipY+16))+'px'}
 page.addEventListener('pointermove',ev=>{if(!preview){if(tipUid)hideTip();return}const n=ev.target.closest&&ev.target.closest('.el');tipX=ev.clientX;tipY=ev.clientY;
  if(!n){if(tipUid)hideTip();return}tipUid=n.dataset.uid;const td=ev.target.closest&&ev.target.closest('td[data-r]');tipR=td?+td.dataset.r:-1;tipC=td?+td.dataset.c:-1;showTip()});
 page.addEventListener('pointerleave',hideTip);
 setInterval(()=>{if(tipUid&&preview)showTip();else if(tipUid)hideTip()},500);
 const _p2=act.prev;act.prev=function(){
  if(!preview){ // Preview only works for a selected Object Type (its points get the values)
   if(!curTemplate()){const ot=S.page.objectType;toast(ot?'Object Type "'+ot+'" is not in the loaded templates - download them in Settings → Server, then select it again':'Select an Object Type first - Preview works only for the selected Object Type');if(!ot)setTimeout(()=>{try{dlgObjType()}catch(x){__dbg(x)}},0);return}}
  _p2();
  if(preview){refreshList(null);box.classList.add('on');renderCanvas();runAI()} // values for the object type's points (Claude if a key is set, otherwise built-in industrial ranges)
  else{hideTip();box.classList.remove('on');Object.values(rst).forEach(r=>{r.pend=undefined})}};CMD.prev=act.prev;
})();


/* ---- next script block ---- */
;

/* [fix] .gif files: drop on the canvas -> new Animation cell (File > Open stays .rtpage / .json only) */
(function(){
 const isGif=b=>b&&b.length>10&&b[0]==0x47&&b[1]==0x49&&b[2]==0x46&&b[3]==0x38;
 async function importGifs(files,x,y){
  let n=0,last=null;
  for(const f of files){
   const buf=new Uint8Array(await f.arrayBuffer());
   if(!isGif(buf)){toast('"'+f.name+'" is not a valid GIF file');continue}
   const name=await uploadFiles([f],'animations');
   let w=buf[6]|(buf[7]<<8),h=buf[8]|(buf[9]<<8);if(!w||!h){w=100;h=100}
   const k=Math.min(1,320/Math.max(w,h));w=Math.max(10,Math.round(w*k));h=Math.max(10,Math.round(h*k));
   const e=mkEl('digitalanimation',x==null?200+n*20:x,y==null?150+n*20:y);e.w=w;e.h=h;e.x=Math.max(0,gs((x==null?200+n*20:x)-w/2));e.y=Math.max(0,gs((y==null?150+n*20:y)-h/2));
   e.p.default_image=name;S.els.push(e);last=e;n++;
  }
  if(last){sel=[last.uid];commit();refresh();toast(n+' GIF animation'+(n>1?'s':'')+' added')}
  return n}
 window.importGifs=importGifs;
 scroll.addEventListener('drop',ev=>{const fl=[...(ev.dataTransfer&&ev.dataTransfer.files||[])].filter(f=>/\.gif$/i.test(f.name)||f.type==='image/gif');if(!fl.length)return;const p=pt(ev);importGifs(fl,p.x,p.y)});
})();


/* ---- next script block ---- */
;

/* Analog State Editor: State/Overrides for cells bound to an ANALOG point (boundaries instead of discrete states) */
(function(){
 const css=document.createElement('style');
 css.textContent=`.an{margin:2px 0}.an-top{display:flex;align-items:center;gap:8px;margin:0 0 6px}.an-hint{font-size:11px;color:var(--mute)}
.anb{border:1px solid var(--line);border-radius:6px;margin:6px 0;overflow:hidden;background:var(--panel)}
.anh{display:flex;align-items:center;gap:6px;padding:4px 8px;font-weight:700;font-size:12px;background:color-mix(in srgb,var(--mute) 28%,var(--panel))}
.anh .anv{width:84px;margin-left:2px}.anh .b{margin-left:auto}
.anr{display:grid;grid-template-columns:minmax(64px,34%) 1fr;gap:8px;padding:8px;align-items:start}
.anl{font-weight:700;font-size:12px;align-self:center;word-break:break-word}
.an-props{display:flex;flex-direction:column;gap:4px;min-width:0}.an-prop{display:grid;grid-template-columns:minmax(60px,38%) 1fr;gap:6px;align-items:center;font-size:12px}
.an-prop>label{color:var(--mute)}.an-prop input[type=text],.an-prop input[type=number],.an-prop select{width:100%;min-width:0;box-sizing:border-box}
.an-nd{margin:6px 0;border:1px dashed var(--line);border-radius:6px}.an-nd>summary{cursor:pointer;padding:4px 8px;font-size:12px;color:var(--mute)}.an-empty{font-size:12px;color:var(--mute)}`;
 document.head.appendChild(css);

 const isAnalogTable=(e,v)=>{const pt=ptParse(e.p.property)[0];if(!isAnalogPoint(pt))return false;if(Array.isArray(v))return v.every(x=>x&&x._nodata);const m=NDT.open(v);return !!m&&NDT.count(m)===0};

 function anUI(e,pr,v,dis){
  const n=pr.name,sub=(pr.sub||[]).filter(x=>x.kind=='prop'),m=Array.isArray(v)?null:NDT.open(v),bc=m?NDT.bCount(m):0;
  const A=(k,d)=>`data-ds="${k}" data-dn="${esc(d)}" data-n="${esc(n)}"`;
  const typed=(key,sp)=>{const raw=m?NDT.getRaw(m,key,sp.name):'';if(raw==='')return sp.type==='boolean'?false:'';try{return convIn(e.type,sp.name,sp.type,raw)}catch(x){return raw}};
  const props=key=>sub.length?`<div class="an-props">${sub.map(sp=>`<div class="an-prop"><label>${esc(sp.label)}</label>${pInput(e,sp,typed(key,sp),A(key,sp.name),dis)}</div>`).join('')}</div>`:'<div class="an-empty">No editable properties.</div>';
  const bv=i=>m?NDT.bVal(m,i):'';
  const lbl=k=>bc===0?'Any value':k===0?`Value &lt; ${esc(bv(0))}`:k===bc?`Value &gt; ${esc(bv(bc-1))}`:`${esc(bv(k-1))} &lt; Value &lt; ${esc(bv(k))}`;
  let h=`<div class="an"><div class="an-top"><button type="button" class="b" data-act="anadd" data-n="${esc(n)}"${dis}>Add Boundary</button><span class="an-hint">Analog point · empty field = cell's own value</span></div>`;
  for(let k=0;k<=bc;k++){const key=k===0?'default':'B'+(k-1);
   h+=`<div class="anb">${k>0?`<div class="anh"><span>Boundary Value:</span><input type="number" step="any" class="anv" data-an-bval="${k-1}" data-n="${esc(n)}" value="${esc(bv(k-1))}"${dis}><button type="button" class="b mini" title="Delete boundary" data-act="andel" data-i="${k-1}" data-n="${esc(n)}"${dis}>🗑</button></div>`:''}<div class="anr"><div class="anl">${lbl(k)}</div>${props(key)}</div></div>`}
  h+=`<details class="an-nd"><summary>No data</summary><div class="anr"><div class="anl">No data</div>${props('nodata')}</div></details></div>`;
  return h}

 const _p=window.pInput;
 window.pInput=function(e,pr,val,attrs,dis){
  if(pr&&pr.type==='digitaltransform'&&e&&isAnalogTable(e,val)){try{return anUI(e,pr,val,dis||'')}catch(x){__dbg(x)}}
  return _p.apply(this,arguments)};

 // lazily turn an empty editor-made state list into an analog table the first time a field is touched
 function ensure(tg){
  const el=tg.closest('[data-ds],[data-pro-img-ds],[data-x2ds]');if(!el)return;
  const ds=el.dataset.ds!==undefined?el.dataset.ds:el.dataset.proImgDs!==undefined?el.dataset.proImgDs:el.dataset.x2ds;
  if(ds===undefined||/^\d+$/.test(ds))return;
  const n=el.dataset.n||el.dataset.proImgName||el.dataset.x2n;if(!n)return;
  selEls().filter(x=>!x.locked).forEach(x=>{if(Array.isArray(x.p[n])&&!x.p[n].length&&isAnalogPoint(ptParse(x.p.property)[0]))NDT.toAnalog(x,n)})}

 const pane=document.getElementById('pane');
 ['input','change','click'].forEach(t=>pane.addEventListener(t,ev=>{
  const tg=ev.target;if(!tg||!tg.closest)return;
  const bvEl=tg.closest('[data-an-bval]');
  if(bvEl){ev.stopPropagation();
   if(ev.type==='change'){const n=bvEl.dataset.n;let ok=false;
    selEls().forEach(e=>{if(e&&!e.locked&&NDT.is(e.p[n])&&NDT.edit(e,n,m=>{NDT.bSetVal(m,+bvEl.dataset.anBval,bvEl.value);NDT.bSort(m)}))ok=true});
    if(ok){commit();refresh()}}
   return}
  const act=tg.closest('[data-act="anadd"],[data-act="andel"]');
  if(act){ev.stopPropagation();
   if(ev.type==='click'){const n=act.dataset.n;let ok=false;
    selEls().forEach(e=>{if(!e||e.locked)return;NDT.toAnalog(e,n);
     if(NDT.edit(e,n,m=>{if(act.dataset.act==='anadd')NDT.bAdd(m);else NDT.bDel(m,+act.dataset.i)}))ok=true});
    if(ok){commit();refresh()}}
   return}
  ensure(tg)},true));
})();



/* ---- next script block ---- */
;

/* v1.57: editor-made State/Overrides get a "No Data State" block. Its entry is created on first edit and kept as {state:'',_nodata:true,...props}; it is saved as <NoData> in .rtpage and "nodata" in JSON. */
(function(){
 function ensureND(ev){
  const t=ev.target;if(!t||!t.closest)return;
  const blk=t.closest('[data-ndblock]');if(!blk||!blk.querySelector('[data-ds="nd"],[data-pro-img-ds="nd"],[data-x2ds="nd"]'))return;
  const n=blk.dataset.n;if(!n)return;
  const main=byUidMain(selEls());let idx=-1;
  selEls().filter(x=>!x.locked).forEach(x=>{const a=x.p[n];if(!Array.isArray(a))return;let i=a.findIndex(s=>s&&s._nodata);if(i<0){a.push({state:'',_nodata:true});i=a.length-1}if(x===main)idx=i});
  if(idx<0)return;
  blk.querySelectorAll('[data-ds],[data-pro-img-ds],[data-x2ds]').forEach(el=>{if(el.dataset.ds==='nd')el.dataset.ds=String(idx);if(el.dataset.proImgDs==='nd')el.dataset.proImgDs=String(idx);if(el.dataset.x2ds==='nd')el.dataset.x2ds=String(idx)})}
 ['pointerdown','focusin','input','change','click'].forEach(t=>window.addEventListener(t,ensureND,true));
})();


/* ---- next script block ---- */
;

(function(){
const pane=document.getElementById('pane');let drag=null;
const vis=e=>{const tk=String(filter||'').toLowerCase().trim().split(/\s+/).filter(Boolean);if(!tk.length)return true;const hay=((NAMES[e.type]||'')+' '+e.type+' '+(e.p.id||'')).toLowerCase();return tk.every(w=>hay.includes(w))};
const rerender=()=>{const st=pane.scrollTop;refresh();pane.scrollTop=st;const r=pane.querySelector('.row.sel');if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})};
function moveSel(dir){const A=S.els,ids=new Set(sel);if(!ids.size||!A.some(e=>ids.has(e.uid)))return toast('Select a cell in the list first');
 const order=A.filter(e=>ids.has(e.uid)).map(e=>e.uid);if(dir>0)order.reverse();let moved=false;
 order.forEach(u=>{const i=A.findIndex(e=>e.uid==u);if(i<0)return;
  if(dir>0){let j=i+1;while(j<A.length&&!vis(A[j]))j++;if(j<A.length&&!ids.has(A[j].uid)){const[x]=A.splice(i,1);A.splice(j,0,x);moved=true}}
  else{let j=i-1;while(j>=0&&!vis(A[j]))j--;if(j>=0&&!ids.has(A[j].uid)){const[x]=A.splice(i,1);A.splice(j,0,x);moved=true}}});
 if(moved){commit();rerender()}}
pane.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-lm]');if(b)moveSel(b.dataset.lm=='up'?1:-1)});
const clear=()=>pane.querySelectorAll('.drop-above,.drop-below,.dragging').forEach(x=>x.classList.remove('drop-above','drop-below','dragging'));
pane.addEventListener('dragstart',ev=>{const r=ev.target.closest&&ev.target.closest('.row[data-id]');if(!r||tab!='c')return;drag=r.dataset.id;
 ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',drag)}catch(x){__dbg(x)}
 if(!sel.includes(drag))sel=[drag];r.classList.add('dragging')});
let lastY=0,lastX=0,auto=false;
function autoScroll(){if(!drag){auto=false;return}const pr=pane.getBoundingClientRect(),sb=pane.querySelector('.lmstick'),top=sb?sb.getBoundingClientRect().bottom:pr.top,Z=56,MAX=22;let dy=0;
 if(lastX>=pr.left&&lastX<=pr.right){if(lastY<top+Z&&lastY>=pr.top)dy=-Math.ceil(Math.min(1,(top+Z-lastY)/Z)*MAX);else if(lastY>pr.bottom-Z&&lastY<=pr.bottom)dy=Math.ceil(Math.min(1,(lastY-(pr.bottom-Z))/Z)*MAX)}
 if(dy)pane.scrollTop+=dy;requestAnimationFrame(autoScroll)}
pane.addEventListener('dragover',ev=>{if(!drag)return;lastY=ev.clientY;lastX=ev.clientX;if(!auto){auto=true;requestAnimationFrame(autoScroll)}const r=ev.target.closest('.row[data-id]');ev.preventDefault();ev.dataTransfer.dropEffect='move';
 pane.querySelectorAll('.drop-above,.drop-below').forEach(x=>x.classList.remove('drop-above','drop-below'));
 if(!r||sel.includes(r.dataset.id))return;const b=r.getBoundingClientRect();r.classList.add(ev.clientY<b.top+b.height/2?'drop-above':'drop-below')});
pane.addEventListener('drop',ev=>{if(!drag)return;ev.preventDefault();const r=ev.target.closest('.row[data-id]');clear();drag=null;
 if(r&&!sel.includes(r.dataset.id)){const b=r.getBoundingClientRect(),above=ev.clientY<b.top+b.height/2,ids=new Set(sel),
   mv=S.els.filter(e=>ids.has(e.uid)),rest=S.els.filter(e=>!ids.has(e.uid)),ti=rest.findIndex(e=>e.uid==r.dataset.id)+(above?1:0);
  S.els=[...rest.slice(0,ti),...mv,...rest.slice(ti)];commit()}
 rerender()});
pane.addEventListener('dragend',()=>{drag=null;clear()});
})();


/* ---- next script block ---- */
;

/* Cell list folders.  Ctrl+G = group, Ctrl+Shift+G = ungroup, double-click / F2 = rename.
   Model: a cell's folder id is stored in p['editor.group']; folder names live in page.groups (JSON save + undo/redo aware).
   Invariant: the cells of a folder are always next to each other in S.els (= stacking order), so the list order and the canvas stacking order never disagree. */
(function(){
const pane=document.getElementById('pane');
const G=()=>S.page.groups||[];
const gid_=e=>{const id=e.p['editor.group'];return id&&G().some(g=>g.id==id)?id:null};
const members=g=>S.els.filter(e=>e.p['editor.group']==g.id);
const closed=new Set();let pending=null;
const newGid=()=>'g'+Date.now().toString(36)+Math.floor(Math.random()*1e4);
const uniqName=base=>{const names=new Set(G().map(x=>x.name));if(!names.has(base))return base;let k=2;while(names.has(base+' '+k))k++;return base+' '+k};
function prune(){const used=new Set(S.els.map(e=>e.p['editor.group']).filter(Boolean)),gs=G();if(gs.some(g=>!used.has(g.id)))S.page.groups=gs.filter(g=>used.has(g.id))}
/* ---- keep every folder contiguous (gathered at the position of its topmost cell) ---- */
function needNorm(){if(!G().length)return false;const seen=new Set();let prev=null;for(const e of S.els){const g=gid_(e);if(g!==prev){if(g&&seen.has(g))return true;if(g)seen.add(g);prev=g}}return false}
function normalize(){const last=new Map(),by=new Map();S.els.forEach((e,i)=>{const g=gid_(e);if(g){last.set(g,i);(by.get(g)||by.set(g,[]).get(g)).push(e)}});
 const out=[];S.els.forEach((e,i)=>{const g=gid_(e);if(!g)out.push(e);else if(last.get(g)===i)by.get(g).forEach(x=>out.push(x))});S.els=out}
const _rf=refresh;
refresh=function(){try{if(needNorm()){const before=snapState(1);normalize();if(hist[hi]===before)hist[hi]=snapState(1)}}catch(x){__dbg(x)}return _rf.apply(this,arguments)};
/* ---- group / ungroup ---- */
function group(){const f=selEls();if(!f.length)return toast('Select the cells first, then press Ctrl+G');
 const g0=gid_(f[0]);if(g0&&f.every(e=>gid_(e)==g0)){const g=G().find(x=>x.id==g0);if(g&&members(g).length==f.length)return toast('These cells are already one folder (Ctrl+Shift+G to ungroup)')}
 let n=1;const nm_=new Set(G().map(x=>x.name));while(nm_.has('Folder '+n))n++;
 const g={id:newGid(),name:'Folder '+n};
 f.forEach(e=>{e.p['editor.group']=g.id});S.page.groups=[...G(),g];prune();closed.delete(g.id);commit();refresh();toast('Grouped '+f.length+' cell'+(f.length>1?'s':'')+' into "'+g.name+'"')}
function ungroup(){const f=selEls().filter(e=>gid_(e));if(!f.length)return toast('The selected cells are not in a folder');
 f.forEach(e=>{delete e.p['editor.group']});prune();commit();refresh();toast('Ungrouped')}
window.GRP={group,ungroup};
/* ---- list decoration ---- */
function decorate(){
 if(tab!='c'){pending=null;return}
 prune();
 const bt=pane.querySelector('.lmtop');
 if(bt&&!bt.querySelector('[data-gb="new"]')){const b=document.createElement('button');b.className='lmbtn';b.dataset.gb='new';b.title='Group the selected cells into a folder (Ctrl+G)';b.textContent='📁';bt.appendChild(b)}
 const h=pane.querySelector('.lmhint');if(h)h.textContent='▲ ▼ or drag = reorder · Ctrl+G = group · Ctrl+Shift+G = ungroup · double-click a name = rename';
 const heads=new Map(),last=new Map();
 [...pane.querySelectorAll('.row[data-id]')].forEach(r=>{
  const e=byUid(r.dataset.id);if(!e)return;const gi=gid_(e);if(!gi)return;
  let hd=heads.get(gi);
  if(!hd){hd=document.createElement('div');hd.className='grow';hd.dataset.gid=gi;hd.draggable=true;r.parentNode.insertBefore(hd,r);heads.set(gi,hd);last.set(gi,hd)}
  const after=last.get(gi);if(after.nextSibling!==r)after.parentNode.insertBefore(r,after.nextSibling);
  last.set(gi,r);r.classList.add('gm');if(closed.has(gi))r.classList.add('ghide')});
 heads.forEach((hd,id)=>{const g=G().find(x=>x.id==id),mem=members(g),op=!closed.has(id),
  allSel=mem.length&&mem.every(m=>sel.includes(m.uid)),allLk=mem.every(m=>m.locked),allHid=mem.every(m=>m.p['editor.visible']===false);
  hd.classList.toggle('sel',!!allSel);
  hd.innerHTML='<span class="garrow" title="Open / close">'+(op?'▾':'▸')+'</span><span>📁</span><span class="n gname" title="Double-click to rename">'+esc(g.name)+' <small>('+mem.length+')</small></span>'
   +'<button class="ib" data-gb="vis" title="Show / hide every cell in the folder">'+(allHid?'🚫':'👁')+'</button>'
   +'<button class="ib" data-gb="lk" title="'+(allLk?'Unlock':'Lock')+' every cell in the folder">'+(allLk?'🔒':'🔓')+'</button>'
   +'<button class="ib" data-gb="ung" title="Ungroup (Ctrl+Shift+G)">⤴</button>'});
 if(pending)mountRename()}
const _rp=renderPane;renderPane=function(){const r=_rp.apply(this,arguments);try{decorate()}catch(x){__dbg(x)}return r};
/* ---- clicks on the folder header / group button ---- */
pane.addEventListener('click',ev=>{
 const t=ev.target;if(!t.closest)return;
 if(t.closest('[data-gb="new"]')){group();return}
 const hd=t.closest('.grow');if(!hd||t.closest('.ren'))return;
 const g=G().find(x=>x.id==hd.dataset.gid);if(!g)return;const mem=members(g),b=t.closest('[data-gb]');
 if(b){const a=b.dataset.gb;
  if(a=='ung'){mem.forEach(e=>{delete e.p['editor.group']});prune();commit();return refresh()}
  if(a=='lk'){const v=!mem.every(m=>m.locked);mem.forEach(m=>{m.locked=v});commit();return refresh()}
  if(a=='vis'){const hide=!mem.every(m=>m.p['editor.visible']===false);mem.forEach(m=>{m.p['editor.visible']=!hide});commit();return refresh()}}
 if(t.closest('.garrow')){closed.has(g.id)?closed.delete(g.id):closed.add(g.id);return renderPane()}
 const ids=mem.map(m=>m.uid);
 if(ev.ctrlKey||ev.shiftKey){const all=ids.every(u=>sel.includes(u));sel=all?sel.filter(u=>!ids.includes(u)):[...new Set([...sel,...ids])]}else sel=ids;
 refresh()});
/* ---- rename ---- */
function startRename(id){
 if(pending&&pane.querySelector('.ren'))return;pending=null;
 let cur;
 if(id.startsWith('g:')){const g=G().find(x=>x.id==id.slice(2));cur=g&&g.name}else{const e=byUid(id);cur=e&&e.p.id}
 if(cur==null)return;
 pending={id,cur,val:cur,first:true};mountRename()}
function mountRename(){
 if(!pending||pane.querySelector('.ren'))return;
 const id=pending.id,isG=id.startsWith('g:');let box;
 if(isG){const hd=pane.querySelector('.grow[data-gid="'+id.slice(2)+'"]');if(hd)hd.draggable=false;box=hd&&hd.querySelector('.gname')}
 else{const r=pane.querySelector('.row[data-id="'+id+'"]');if(r)r.draggable=false;box=r&&r.querySelector('.n')}
 if(!box){pending=null;return}
 const inp=document.createElement('input');inp.type='text';inp.className='ren';inp.value=pending.val;box.textContent='';box.appendChild(inp);
 ['mousedown','click','dblclick','dragstart'].forEach(t=>inp.addEventListener(t,e=>e.stopPropagation()));
 inp.addEventListener('input',()=>{if(pending)pending.val=inp.value});
 const fin=ok=>{if(!pending)return;const{cur}=pending,v=inp.value.trim();pending=null;
  if(ok&&v&&v!==cur){
   if(isG){const g=G().find(x=>x.id==id.slice(2));if(g){g.name=v;commit();refresh();return}}
   else{const e=byUid(id);if(S.els.some(o=>o!==e&&o.p.id===v)){toast('That name is already used by another cell');renderPane();return}
    if(e){e.p.id=v;commit();refresh();return}}}
  renderPane()};
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Enter'){e.preventDefault();fin(true)}else if(e.key=='Escape'){e.preventDefault();fin(false)}});
 inp.addEventListener('blur',()=>setTimeout(()=>{if(pending&&inp.isConnected&&document.activeElement!==inp)fin(true)},0));
 inp.focus();if(pending.first){inp.select();pending.first=false}else inp.setSelectionRange(inp.value.length,inp.value.length)}
const idOf=el=>{const r=el&&el.closest&&el.closest('[data-id],[data-gid]');return r?(r.dataset.id||'g:'+r.dataset.gid):null};
let lc={id:null,t:0};
pane.addEventListener('click',ev=>{
 const nm=ev.target.closest&&ev.target.closest('.n,.gname');
 if(!nm||ev.ctrlKey||ev.shiftKey||ev.target.closest('.ren')||tab!='c'){lc.id=null;return}
 const id=idOf(nm),now=Date.now();
 if(id&&lc.id===id&&now-lc.t<450){lc.id=null;setTimeout(()=>startRename(id),0)}else{lc.id=id;lc.t=now}},true);
const nameAt=(x,y,t)=>{let el=t;if(!el||!el.isConnected)el=document.elementFromPoint(x,y);const nm=el&&el.closest&&el.closest('#pane .n,#pane .gname');return nm&&!nm.closest('.ren')?idOf(nm):null};
addEventListener('click',ev=>{if(tab!='c'||ev.detail<2||ev.ctrlKey||ev.shiftKey||ev.altKey)return;const id=nameAt(ev.clientX,ev.clientY,ev.target);if(id)setTimeout(()=>startRename(id),0)},true);
addEventListener('dblclick',ev=>{if(tab!='c')return;const id=nameAt(ev.clientX,ev.clientY,ev.target);if(id)setTimeout(()=>startRename(id),0)},true);
addEventListener('keydown',ev=>{if(ev.key!='F2'||tab!='c'||preview)return;const t=ev.target;if(t&&t.matches&&t.matches('input,textarea,select'))return;if(sel.length!=1)return;ev.preventDefault();startRename(sel[0])});
/* ---- ▲ ▼ : folders move as one block, cells inside a folder move inside it ---- */
function moveSel(dir){/* dir>0 = up the list (higher in the stacking order) */
 const ids=new Set(sel);if(!S.els.some(e=>ids.has(e.uid)))return toast('Select a cell in the list first');
 if(needNorm())normalize();
 const U=[];S.els.forEach(e=>{const g=gid_(e),l=U[U.length-1];if(g&&l&&l.g==g)l.cells.push(e);else U.push({g,cells:[e]})});
 const full=u=>u.cells.every(c=>ids.has(c.uid)),some=u=>u.cells.some(c=>ids.has(c.uid));
 let moved=false;
 const todo=U.filter(full);if(dir>0)todo.reverse();
 todo.forEach(u=>{const i=U.indexOf(u),j=i+(dir>0?1:-1);if(j>=0&&j<U.length&&!some(U[j])){U[i]=U[j];U[j]=u;moved=true}});
 U.filter(u=>u.g&&some(u)&&!full(u)).forEach(u=>{const C=u.cells,ord=C.map((c,k)=>k).filter(k=>ids.has(C[k].uid));if(dir>0)ord.reverse();
  ord.forEach(k=>{const j=k+(dir>0?1:-1);if(j>=0&&j<C.length&&!ids.has(C[j].uid)){[C[k],C[j]]=[C[j],C[k]];moved=true}})});
 if(moved){S.els=U.flatMap(u=>u.cells);commit();const st=pane.scrollTop;refresh();pane.scrollTop=st}}
pane.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-lm]');if(!b)return;ev.stopImmediatePropagation();ev.preventDefault();moveSel(b.dataset.lm=='up'?1:-1)},true);
/* ---- drag & drop in the list ---- */
let gd=false,hdrag=false;
const marks=()=>pane.querySelectorAll('.drop-above,.drop-below,.dropin,.dragging');
const clearMarks=()=>marks().forEach(x=>x.classList.remove('drop-above','drop-below','dropin','dragging'));
pane.addEventListener('dragstart',ev=>{
 const hd=ev.target.closest&&ev.target.closest('.grow');
 if(hd){const g=G().find(x=>x.id==hd.dataset.gid);if(!g){gd=false;return}sel=members(g).map(m=>m.uid);gd=true;hdrag=true;try{ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain','folder')}catch(x){__dbg(x)}hd.classList.add('dragging');return}
 gd=!!(ev.target.closest&&ev.target.closest('.row[data-id]'));hdrag=false},true);
pane.addEventListener('dragend',()=>{gd=false;hdrag=false;clearMarks()},true);
pane.addEventListener('dragover',ev=>{if(!gd)return;
 const hd=ev.target.closest&&ev.target.closest('.grow');
 if(hdrag){ev.preventDefault();ev.dataTransfer.dropEffect='move';pane.querySelectorAll('.drop-above,.drop-below').forEach(x=>x.classList.remove('drop-above','drop-below'));
  const t=ev.target.closest&&ev.target.closest('.row[data-id],.grow');if(!t)return;const own=t.dataset.id?sel.includes(t.dataset.id):(G().find(x=>x.id==t.dataset.gid)&&members(G().find(x=>x.id==t.dataset.gid)).every(m=>sel.includes(m.uid)));if(own)return;
  const b=t.getBoundingClientRect();t.classList.add(ev.clientY<b.top+b.height/2?'drop-above':'drop-below');return}
 pane.querySelectorAll('.dropin').forEach(x=>x.classList.remove('dropin'));
 if(hd){ev.preventDefault();ev.dataTransfer.dropEffect='move';hd.classList.add('dropin')}},true);
pane.addEventListener('drop',ev=>{if(!gd)return;
 gd=false;const wasH=hdrag;hdrag=false;ev.preventDefault();ev.stopImmediatePropagation();clearMarks();
 const t=ev.target.closest&&ev.target.closest('.row[data-id],.grow');if(!t){renderPane();return}
 const moveSet=new Set(sel.filter(u=>byUid(u))),moved=S.els.filter(e=>moveSet.has(e.uid));if(!moved.length)return;
 if(t.dataset.id&&moveSet.has(t.dataset.id)){renderPane();return}
 const whole=new Set(G().filter(g=>{const m=members(g);return m.length&&m.every(c=>moveSet.has(c.uid))}).map(g=>g.id));
 const loose=moved.filter(e=>!whole.has(e.p['editor.group'])),block=!loose.length;
 const b=t.getBoundingClientRect(),above=ev.clientY<b.top+b.height/2;
 let anchor,ab=above;
 if(t.classList.contains('grow')){
  const g=G().find(x=>x.id==t.dataset.gid);const mem=g?members(g):[];if(!mem.length)return;
  if(whole.has(g.id)){renderPane();return}
  if(block){anchor=above?mem[mem.length-1]:mem[0]}
  else{loose.forEach(e=>{e.p['editor.group']=g.id});anchor=mem[mem.length-1];ab=true}}
 else{
  const c=byUid(t.dataset.id);if(!c)return;const cg=gid_(c),g=cg&&G().find(x=>x.id==cg),mem=g?members(g):[];
  if(block){anchor=mem.length?(above?mem[mem.length-1]:mem[0]):c}
  else{loose.forEach(e=>{if(cg)e.p['editor.group']=cg;else delete e.p['editor.group']});anchor=c}}
 const rest=S.els.filter(e=>!moveSet.has(e.uid)),ai=rest.indexOf(anchor);if(ai<0){renderPane();return}
 const at=ab?ai+1:ai;S.els=[...rest.slice(0,at),...moved,...rest.slice(at)];
 prune();commit();const st=pane.scrollTop;refresh();pane.scrollTop=st},true);
/* ---- copy / duplicate / paste of a whole folder -> pasted cells get a NEW folder; a partial selection pastes into the same folder ---- */
const _paste=act.paste;
act.paste=function(){
 let saved=null;const arr=S.els;
 try{if(clip&&clip.length){
  const clipIds=new Set(clip.map(c=>c.uid)),map={};
  [...new Set(clip.map(c=>c.p['editor.group']).filter(Boolean))].forEach(gid=>{
   const g=G().find(x=>x.id==gid);if(!g)return;
   const orig=S.els.filter(e=>e.p['editor.group']==gid);
   if(!orig.length)return;
   const inClip=orig.filter(e=>clipIds.has(e.uid)).length;
   if(inClip&&inClip<orig.length)return;
   const ng={id:newGid(),name:uniqName(g.name+' copy')};
   S.page.groups=[...G(),ng];map[gid]=ng.id});
  if(Object.keys(map).length){saved=clip.map(c=>c.p['editor.group']);clip.forEach(c=>{const m=map[c.p['editor.group']];if(m)c.p['editor.group']=m})}
  /* a pasted cell that joins a folder is placed right above that folder's top cell instead of on top of everything */
  arr.push=function(...a){a.forEach(e=>{const g=e.p&&e.p['editor.group'];let idx=-1;if(g)for(let i=arr.length-1;i>=0;i--)if(arr[i].p['editor.group']==g){idx=i;break}
   if(idx<0)Array.prototype.push.call(arr,e);else arr.splice(idx+1,0,e)});return arr.length}}}catch(x){__dbg(x)}
 try{return _paste.apply(this,arguments)}
 finally{delete arr.push;if(saved)clip.forEach((c,i)=>{if(saved[i]===undefined)delete c.p['editor.group'];else c.p['editor.group']=saved[i]})}};
/* ---- .rtpage: folders are kept in an extra file inside the zip (layout.xml has no place for them) ---- */
const FF='synoptix_folders.json';
const _brt2=buildRtpage;buildRtpage=async function(){
 try{if(needNorm())normalize();prune();const gs=G(),map={};
  if(gs.length){S.els.forEach(e=>{const g=e.p['editor.group'];if(g&&e.p.id)map[e.p.id]=g});
   ZX.extra[FF]=new TextEncoder().encode(JSON.stringify({version:1,groups:gs,cells:map}))}
  else delete ZX.extra[FF]}catch(x){__dbg(x)}
 return _brt2.apply(this,arguments)};
const _fl2=finishLoad;finishLoad=function(){
 try{const b=ZX.extra&&ZX.extra[FF];
  if(b){const o=JSON.parse(new TextDecoder().decode(b));
   if(o&&Array.isArray(o.groups)&&o.cells){const ids=new Set(o.groups.map(g=>g.id));
    S.els.forEach(e=>{const g=o.cells[e.p.id];if(g&&ids.has(g))e.p['editor.group']=g});
    S.page.groups=o.groups;prune()}}
  if(needNorm())normalize()}catch(x){__dbg(x)}
 return _fl2.apply(this,arguments)};
window.finishLoad=finishLoad;
})();


/* ---- next script block ---- */
;

(function(){
 var main=document.getElementById('main'),tb=document.getElementById('tb'),pp=document.getElementById('pp');
 if(!main||!tb||!pp)return;
 var KEY='scada_panel_widths',DEF={tb:220,pp:430},LIM={tb:[150,520],pp:[260,760]},MINC=340;
 var VAR={tb:'--tbw',pp:'--ppw'},cur={tb:DEF.tb,pp:DEF.pp};
 function clamp(v,a){return Math.max(a[0],Math.min(a[1],v))}
 function maxFor(k){var o=k=='tb'?'pp':'tb';return Math.max(LIM[k][0],main.clientWidth-cur[o]-MINC)}
 function fit(k,v){return Math.round(Math.min(clamp(v,LIM[k]),maxFor(k)))}
 function apply(k,v){cur[k]=v;main.style.setProperty(VAR[k],v+'px');var h=hs[k];if(h)h.setAttribute('aria-valuenow',v);liveFit()}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(cur))}catch(e){__dbg(e)}}
 function fire(){window.dispatchEvent(new Event('resize'))}
 var hs={};
 ['tb','pp'].forEach(function(k){
  var h=document.createElement('div');h.className='pn-rz '+(k=='tb'?'l':'r');h.tabIndex=0;
  h.setAttribute('role','separator');h.setAttribute('aria-orientation','vertical');
  h.setAttribute('aria-label',k=='tb'?'Resize toolbox panel':'Resize properties panel');
  h.setAttribute('aria-valuemin',LIM[k][0]);h.setAttribute('aria-valuemax',LIM[k][1]);
  h.title='Drag to resize · double-click to reset';
  main.appendChild(h);hs[k]=h;
 });
 var badge=document.createElement('div');badge.id='pn-badge';document.body.appendChild(badge);
 try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){cur.tb=clamp(+s.tb||DEF.tb,LIM.tb);cur.pp=clamp(+s.pp||DEF.pp,LIM.pp)}}catch(e){__dbg(e)}
 function sync(){apply('tb',fit('tb',cur.tb));apply('pp',fit('pp',cur.pp))}
 sync();
 function showBadge(k,x){badge.textContent=cur[k]+' px';badge.style.left=x+'px';badge.style.top=(main.getBoundingClientRect().top+14)+'px';badge.classList.add('show')}
 function tween(k,to){
  var from=cur[k],t0=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?0:220;
  (function step(t){
   var p=D?1:Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);
   apply(k,Math.round(from+(to-from)*e));
   if(p<1)requestAnimationFrame(step);else{save();fire()}
  })(t0);
 }
 ['tb','pp'].forEach(function(k){
  var h=hs[k];
  h.addEventListener('pointerdown',function(e){
   if(e.button!==0)return;
   e.preventDefault();
   try{h.setPointerCapture(e.pointerId)}catch(_){__dbg(_)}
   var x0=e.clientX,w0=cur[k],raf=0,cx=x0;
   h.classList.add('on');document.body.classList.add('pn-resizing');
   function frame(){raf=0;var d=cx-x0;apply(k,fit(k,k=='tb'?w0+d:w0-d));showBadge(k,h.getBoundingClientRect().left+5)}
   function mv(ev){cx=ev.clientX;if(!raf)raf=requestAnimationFrame(frame)}
   function up(){
    if(raf){cancelAnimationFrame(raf);frame()}
    h.classList.remove('on');document.body.classList.remove('pn-resizing');badge.classList.remove('show');
    h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);
    save();fire();
   }
   h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
  });
  h.addEventListener('dblclick',function(){tween(k,fit(k,DEF[k]));try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');delete s[k];localStorage.setItem(KEY,JSON.stringify(s))}catch(e){__dbg(e)}});
  h.addEventListener('keydown',function(e){
   var step=e.shiftKey?48:16,sign=k=='tb'?1:-1,v=cur[k];
   if(e.key=='ArrowLeft')v-=sign*step;
   else if(e.key=='ArrowRight')v+=sign*step;
   else if(e.key=='Home'||e.key=='Escape')v=DEF[k];
   else return;
   e.preventDefault();apply(k,fit(k,v));save();fire();
  });
 });
 /* live canvas: while a panel is being dragged (or tweened / keyboard-resized) the canvas page is re-fitted on
    every frame straight from apply() (no ResizeObserver, so no 'loop completed' error), instead of waiting for the debounced full re-render */
 var lastW=-1,lastH=-1;
 function liveFit(){
  try{
   var sc=document.getElementById('scroll');if(!sc)return;
   var w=sc.clientWidth,h=sc.clientHeight;if(w===lastW&&h===lastH)return;lastW=w;lastH=h;
   if(typeof S==='undefined'||!S.page||S.page.fillarea===false||typeof autoFitPage!=='function')return;
   var pg=document.getElementById('page'),sz=document.getElementById('sizer');if(!pg||!sz)return;
   autoFitPage();
   pg.style.width=S.page.w+'px';pg.style.height=S.page.h+'px';
   sz.style.width=S.page.w*S.zoom+'px';sz.style.height=S.page.h*S.zoom+'px';
   var em=document.getElementById('v2empty');
   if(em&&em.style.display!=='none'){var r=sc.getBoundingClientRect();em.style.left=r.left+'px';em.style.width=r.width+'px';em.style.top=(r.top+r.height/2-40)+'px'}
  }catch(e){try{__dbg(e)}catch(_){__dbg(_)}}
 }
 var rr=0;
 window.addEventListener('resize',function(){if(rr)return;rr=requestAnimationFrame(function(){rr=0;sync()})});
})();


/* ---- next script block ---- */
;

(function(){try{var _rp=renderPane;function mark(){try{var pane=document.getElementById('pane');if(!pane)return;var sel=selEls(),ok=sel.length&&sel.some(function(x){return ptParse(x.p.property).length});pane.querySelectorAll('[data-act="stadd"]').forEach(function(b){b.classList.toggle('needpt',!ok);b.title=ok?'':'Map a point to the selected cell(s) first';b.setAttribute('aria-disabled',ok?'false':'true')})}catch(e){try{__dbg(e)}catch(_){__dbg(_)}}}
renderPane=function(){var r=_rp.apply(this,arguments);mark();return r};mark();
var st=document.createElement('style');st.textContent='#pane [data-act="stadd"].needpt{opacity:.45;cursor:not-allowed}';document.head.appendChild(st)}catch(e){try{__dbg(e)}catch(_){__dbg(_)}}})();


/* ---- next script block ---- */
;

(function(){try{var _sv=simValue;simValue=function(pt){if(SIM.solo&&pt&&pt.name!==SIM.solo){var t=SIM.tick;SIM.tick=0;try{return _sv(pt)}finally{SIM.tick=t}}return _sv(pt)}}catch(e){try{__dbg(e)}catch(_){__dbg(_)}}})();


/* ---- next script block ---- */
;

/* Ctrl+Enter = Preview on/off only. A focused ribbon button (e.g. Duplicate/Copy/Paste) or toolbox item would
   otherwise also receive the Enter key and duplicate / add a cell. Handle it first and block the default action. */
(function(){
 addEventListener('keydown',function(ev){
  if(ev.key!=='Enter'||!(ev.ctrlKey||ev.metaKey))return;
  var t=ev.target;
  if(t&&t.matches&&t.matches('input,textarea,select'))return;
  var d=document.getElementById('dlg');if(d&&d.style.display==='flex')return;
  ev.preventDefault();ev.stopImmediatePropagation();
  if(t&&t.blur&&t!==document.body&&t.closest&&t.closest('#rib,#tabs,#tb,.drbtn,#zoombar'))t.blur();
  if(ev.repeat)return;
  try{if(typeof RT!=='undefined'&&RT.tedit&&document.activeElement&&document.activeElement.classList.contains('ce'))return;act.prev()}catch(e){try{__dbg(e)}catch(_){__dbg(_)}}
 },true);
})();


/* ---- next script block ---- */
;

(function(){function set(){try{var t=document.getElementById('top');if(t)document.documentElement.style.setProperty('--drtop',Math.round(t.getBoundingClientRect().bottom)+'px')}catch(e){try{__dbg(e)}catch(_){__dbg(_)}}}
addEventListener('resize',set);addEventListener('orientationchange',set);document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.drbtn'))set()},true);set();setTimeout(set,400)})();


/* ---- next script block ---- */
;

(function(){var H='<span class="sx-brand" title="Synoptix — SCADA · IBMS Page Studio">'+'<svg class="sx-logo" viewBox="0 0 256 256" aria-hidden="true"><defs><linearGradient id="sxbgb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3557"/><stop offset="1" stop-color="#0b1220"/></linearGradient><linearGradient id="sxplb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6ba6ff"/><stop offset="1" stop-color="#5eead4"/></linearGradient></defs><rect x="16" y="16" width="224" height="224" rx="52" fill="url(#sxbgb)"/><path d="M91 44V212M165 44V212M44 91H212M44 165H212" stroke="#6ba6ff" stroke-opacity=".22" stroke-width="3"/><rect x="91" y="91" width="74" height="74" fill="#2f6fed" fill-opacity=".28" stroke="#6ba6ff" stroke-width="4"/><g fill="#fff"><rect x="84" y="84" width="14" height="14" rx="3"/><rect x="158" y="84" width="14" height="14" rx="3"/><rect x="84" y="158" width="14" height="14" rx="3"/><rect x="158" y="158" width="14" height="14" rx="3"/></g><path d="M36 150H88L108 98L134 178L154 122L170 150H206" fill="none" stroke="url(#sxplb)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="214" cy="150" r="21" fill="#34d399" fill-opacity=".28"/><circle cx="214" cy="150" r="11" fill="#34d399"/></svg>'+'<span class="sx-name">Synopti<b>x</b></span></span>';
function add(){try{var t=document.getElementById('tabs');if(t&&!t.querySelector('.sx-brand'))t.insertAdjacentHTML('afterbegin',H)}catch(e){__dbg(e)}}
add();var t=document.getElementById('tabs');if(t)new MutationObserver(add).observe(t,{childList:true});
})();


/* ---- next script block ---- */
;

function pgClamp(k,raw,prev){var v=Math.round(Number(raw));if(raw===''||raw==null||!isFinite(v))return prev;
 return (k==='w'||k==='h')?Math.min(10000,Math.max(100,v)):Math.min(200,Math.max(2,v))}
function friendlyOpenError(e){if(e instanceof SyntaxError)return 'This file could not be read: it is not valid JSON (it may be damaged or incomplete).';return (e&&e.message)||'Could not open this file.'}


/* ---- next script block ---- */
;

/* v1.60: Ctrl+Z / Ctrl+Y (Ctrl+Shift+Z) while a Properties-pane field has focus used the browser's native field undo,
   which changed the property without recording history and desynced the real Undo/Redo. Route it to the editor's history. */
(function(){
 document.addEventListener('keydown',ev=>{
  const mod=ev.ctrlKey||ev.metaKey;if(!mod||ev.altKey)return;
  const k=(ev.key||'').toLowerCase();if(k!=='z'&&k!=='y')return;
  const t=ev.target;if(!t||!t.closest||!t.closest('#pane'))return;
  if(!t.matches('input,select,textarea'))return;
  try{if(typeof dlg!=='undefined'&&dlg.style.display=='flex')return;if(typeof preview!=='undefined'&&preview)return}catch(_e){__dbg(_e)}
  ev.preventDefault();ev.stopPropagation();
  try{commit();(k==='y'||(k==='z'&&ev.shiftKey))?redo():undo();if(t.blur)t.blur()}catch(err){__dbg(err)}
 },true);
})();


/* ---- next script block ---- */
;

/* v1.61: live pane edits (colour picker drag, typing) are recorded in history shortly after they stop, even if the browser never fires 'change'. */
(function(){let t=0;const pane=document.getElementById('pane');if(!pane)return;
 pane.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{try{commit()}catch(e){__dbg(e)}},500)},false);
})();


/* ---- next script block ---- */
;
/* accessibility: names for icon-only controls and unlabeled fields, keyboard access to cells */
(function(){
const txt=n=>(n&&n.textContent||'').replace(/\s+/g,' ').trim();
const fix=r=>{try{
 (r.querySelectorAll?r.querySelectorAll('button,[role=button],input,select,textarea,.b'):[]).forEach(n=>{
  if(n.hasAttribute('aria-label')||n.hasAttribute('aria-labelledby')||n.type==='hidden')return;
  if(n.id&&document.querySelector('label[for="'+CSS.escape(n.id)+'"]'))return;
  const wrap=n.closest('label');if(wrap&&txt(wrap))return;
  const isField=/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)&&n.type!=='button';
  if(!isField&&txt(n))return;                       // button with visible text
  let t=(n.getAttribute('title')||n.getAttribute('placeholder')||'').trim();
  if(!t&&isField){                                   // nearest label / caption in the same row
   const par=n.closest('.f,.pr,.row,.fld,tr,div'),lb=par&&par.querySelector('label,.l,.k,span');
   const prev=n.previousElementSibling;
   t=txt(prev&&prev.tagName!=='INPUT'&&prev.tagName!=='SELECT'?prev:null)||txt(lb);
   if(t.length>60)t=''}
  if(!t&&n.dataset)t=n.dataset.cc||n.dataset.pg||n.dataset.k||'';
  if(t)n.setAttribute('aria-label',t)});
 (r.querySelectorAll?r.querySelectorAll('.el:not([data-a11y])'):[]).forEach(n=>{n.dataset.a11y='1';n.tabIndex=0;n.setAttribute('role','button');
  n.setAttribute('aria-label',(n.dataset.uid?'Cell '+n.dataset.uid:'Cell')+(n.id?' '+n.id:''))})
}catch(e){__dbg(e)}};
let q=0;const mo=new MutationObserver(()=>{if(q)return;q=setTimeout(()=>{q=0;fix(document.body)},150)});
const start=()=>{fix(document.body);mo.observe(document.body,{childList:true,subtree:true})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
// Enter / Space on a focused cell selects it (editor mode only)
document.addEventListener('keydown',ev=>{const el=ev.target&&ev.target.closest&&ev.target.closest('.el');if(!el||ev.target!==el)return;if(ev.key!=='Enter'&&ev.key!==' ')return;
 try{if(typeof preview!=='undefined'&&preview)return;const u=el.dataset.uid;if(!u)return;ev.preventDefault();sel=ev.shiftKey?sel.concat([u]).filter((x,i,a)=>a.indexOf(x)===i):[u];refresh();
  const again=document.querySelector('.el[data-uid="'+u+'"]');if(again)again.focus()}catch(e){__dbg(e)}});
})();

/* ---- next script block ---- */
;

/* Typing in a colour text box ("#RRGGBB") moves the little colour swatch right away. */
(function(){
 const pane=document.getElementById('pane');if(!pane)return;
 function toHex(v){v=String(v||'').trim();let m=/^#?([0-9a-f]{3})$/i.exec(v);if(m){const t=m[1];return'#'+t[0]+t[0]+t[1]+t[1]+t[2]+t[2]}
  m=/^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(v);return m?'#'+m[1].toLowerCase():null}
 function sync(i){if(!i||!i.classList||!i.classList.contains('hex'))return;const cp=i.parentElement&&i.parentElement.querySelector('input[type=color]');if(!cp)return;const h=toHex(i.value);if(h&&cp.value!==h)cp.value=h}
 pane.addEventListener('input',ev=>sync(ev.target),true);
 pane.addEventListener('change',ev=>sync(ev.target),true);
})();


/* ---- next script block ---- */
;

/* Refine a multi-selection: keep only one cell type and/or only one fill colour (solid or linear gradient). */
(function(){
 const bar=document.getElementById('typebar'),sl=document.getElementById('typesel'),cEl=document.getElementById('tb-count'),tEl=document.getElementById('tb-types'),
  tw=document.getElementById('tb-typewrap'),s1=document.getElementById('tb-sep1'),s2=document.getElementById('tb-sep2'),cols=document.getElementById('tb-cols');
 let dismissed='';
 const norm=v=>{v=String(v==null?'':v).trim().toLowerCase();if(/^#[0-9a-f]{3}$/.test(v))v='#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3];return v};
 const isLin=e=>/linear/.test(String(e.p.colorstyle==null?'':e.p.colorstyle).toLowerCase().replace(/[\s_-]+/g,''));
 /* solid -> key 's|#c1'; linear gradient -> key 'l|#c1|#c2' */
 function fillOf(e){
  if(!e.p||e.p.color1===undefined||e.p.color1===null)return null;
  const c1=norm(e.p.color1);
  if(!isLin(e))return{k:'s|'+c1,lin:false,c1};
  const c2=norm(e.p.color2)||c1,a=e.p.angle;
  return{k:'l|'+c1+'|'+c2,lin:true,c1,c2,ang:(isFinite(+a)&&a!==''&&a!=null)?+a:0};
 }
 const css=f=>f.lin?'linear-gradient('+(f.ang+90)+'deg,'+(f.c1||'transparent')+','+(f.c2||'transparent')+')':(f.c1||'transparent');
 const esc=t=>String(t).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
 function upd(){
  try{
   const els=selEls(),tc={},fc={},fd={};
   els.forEach(e=>{tc[e.type]=(tc[e.type]||0)+1;const f=fillOf(e);if(f){fc[f.k]=(fc[f.k]||0)+1;fd[f.k]=f}});
   const types=Object.keys(tc).sort((a,b)=>tc[b]-tc[a]),fills=Object.keys(fc).sort((a,b)=>fc[b]-fc[a]);
   const showT=types.length>1,showC=fills.length>1,key=types.map(t=>t+tc[t]).join(',')+'|'+fills.map(k=>k+fc[k]).join(',');
   if(preview||(!showT&&!showC)||dismissed===key){bar.classList.remove('show');return}
   if(bar.dataset.k!==key){bar.dataset.k=key;
    cEl.textContent=els.length+(els.length==1?' cell selected':' cells selected');
    tEl.textContent=[showT?types.length+' types':'',showC?fills.length+' colours':''].filter(Boolean).join(' \u00b7 ');
    sl.innerHTML='<option value="">Keep only one type\u2026</option>'+types.map(t=>'<option value="'+esc(t)+'">'+((typeof ICON!=='undefined'&&ICON[t])?ICON[t]+'  ':'')+esc(NAMES[t]||t)+'  \u00b7  '+tc[t]+'</option>').join('');
    cols.innerHTML='<span class="tb-lbl">Fill colour</span>'+fills.map(k=>{const f=fd[k];
     return'<button type="button" class="tb-chip" data-k="'+esc(k)+'" title="Keep only '+esc(f.lin?'linear gradient '+f.c1+' \u2192 '+f.c2:f.c1)+'"><i style="background:'+esc(css(f))+'"></i>'+fc[k]+'<em>cells</em></button>'}).join('')}
   sl.value='';
   tw.style.display=s1.style.display=showT?'':'none';
   cols.style.display=s2.style.display=showC?'':'none';
   bar.classList.add('show');
  }catch(_e){}
 }
 function keep(fn){sel=selEls().filter(fn).map(e=>e.uid);bar.dataset.k='';refresh();upd()}
 sl.addEventListener('change',()=>{const t=sl.value;if(t)keep(e=>e.type===t)});
 cols.addEventListener('click',ev=>{const b=ev.target.closest('.tb-chip');if(!b)return;const k=b.dataset.k;keep(e=>{const f=fillOf(e);return f&&f.k===k})});
 document.getElementById('tb-x').addEventListener('click',()=>{dismissed=bar.dataset.k||'';upd()});
 const _rp=renderPane;renderPane=function(){const r=_rp.apply(this,arguments);upd();return r};
 const _st=status;status=function(){const r=_st.apply(this,arguments);upd();return r};
 upd();
})();


/* ---- next script block ---- */
;

/* Rename points (find and replace) window (add-on; existing code is untouched) */
(()=>{
const d=document.createElement('dialog');
d.id='pfr';
d.innerHTML=`
<header class="pf-h"><span class="pf-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h11M4 12h7M4 17h5"/><path d="M15.5 15.5l4-4 1.8 1.8-4 4-2.3.5z"/></svg></span>
<div class="pf-t"><h3>Rename points</h3><p>Find and replace point names across the cells on this page</p></div>
<button type="button" class="pf-close" id="pfr-x2" aria-label="Close" title="Close (Esc)"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button></header>
<div class="top">
<div class="g"><label class="pf-fld"><span>Find</span><input id="pfr-f" placeholder="Text to find" aria-label="Find" autocomplete="off" spellcheck="false"></label><label class="pf-fld"><span>Replace with</span><input id="pfr-r" placeholder="Replacement text" aria-label="Replace with" autocomplete="off" spellcheck="false"></label></div>
<div class="o"><label class="pf-chip"><input type="checkbox" id="pfr-mc"><span>Match case</span></label><label class="pf-chip"><input type="checkbox" id="pfr-wn"><span>Whole name only</span></label><label class="pf-chip"><input type="checkbox" id="pfr-s"><span>Selected cells only</span></label></div>
</div>
<div class="pf-bar"><p id="pfr-st" role="status"></p><div class="pf-filter"><label class="pf-search"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/></svg><input id="pfr-q" type="search" placeholder="Filter points by name or cell ID" aria-label="Filter points" autocomplete="off" spellcheck="false"></label><label class="pf-chip"><input type="checkbox" id="pfr-ch"><span>Changed only</span></label></div></div>
<div class="pf-cols" aria-hidden="true"><span>Point name</span><span>Used in</span><span>New name</span></div>
<div id="pfr-out"></div>
<div class="pf-peek" id="pfr-peek" role="status"><span class="pf-peek-t"></span><button type="button" id="pfr-next" class="alt">Next cell</button><button type="button" id="pfr-back">Back to window</button></div>
<footer><span class="pf-keys"><span>Click <b>cells</b> to locate · <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to apply</span></span><span class="pf-sp"></span><button type="button" id="pfr-x">Close</button><button type="button" id="pfr-un">Undo last</button><button type="button" id="pfr-go">Apply rename</button></footer>`;
document.body.appendChild(d);
const q=id=>d.querySelector('#pfr-'+id);
const plain=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
/* visit the name="..." of every <Property> point, at any depth; fn gets the escaped name and returns the one to keep */
function walk(v,fn){
  if(typeof v==='string')return v.replace(/(<Property name=")([^"]*)(")/g,(m,a,n,b)=>a+fn(n)+b);
  if(Array.isArray(v))return v.map(x=>walk(x,fn));
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,
    /* table cells and chart series keep a point as an object: pt:{name,type} */
    (k==='pt'||k==='property')&&x&&typeof x==='object'&&!Array.isArray(x)&&x.name?{...x,name:plain(fn(esc(String(x.name))))}:walk(x,fn)]));
  return v;
}
const EYE='<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>';
const PTR='<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 2.5l9 4.2-3.9 1.3-1.4 3.9z"/></svg>';
const LOCK='<span class="lk" title="Includes locked cells - these are not changed" aria-label="Includes locked cells"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.2" y="7" width="9.6" height="6.8" rx="1.6"/><path d="M5.2 7V5.3a2.8 2.8 0 015.6 0V7"/></svg></span>';
let names=[],over={},lastHi=-1,peekO=null;
/* every distinct point name with the cells that use it */
function collect(){
  const m=new Map(),only=q('s').checked;
  for(const e of S.els){
    if(only&&!sel.includes(e.uid))continue;
    walk(e.p,n=>{
      const l=plain(n);if(!l)return n;
      let o=m.get(l);if(!o)m.set(l,o={label:l,uids:new Set(),free:new Set()});
      o.uids.add(e.uid);if(!e.locked)o.free.add(e.uid);
      return n;
    });
  }
  return[...m.values()].sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true,sensitivity:'base'}));
}
function calc(label){
  const f=q('f').value,r=q('r').value;
  if(!f)return label;
  const mc=q('mc').checked;
  if(q('wn').checked)return(mc?label===f:label.toLowerCase()===f.toLowerCase())?r:label;
  return label.replace(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),mc?'g':'gi'),()=>r);
}
function finder(){
  const f=q('f').value;if(!f)return null;
  const mc=q('mc').checked;
  return q('wn').checked?new RegExp('^'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$',mc?'g':'gi'):new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),mc?'g':'gi');
}
/* the point name with the part that "Find" matches marked */
function hl(label){
  const re=finder();if(!re)return esc(label);
  let out='',last=0,m;
  while((m=re.exec(label))){if(!m[0]){re.lastIndex++;continue}out+=esc(label.slice(last,m.index))+'<mark>'+esc(m[0])+'</mark>';last=m.index+m[0].length}
  return out+esc(label.slice(last));
}
const idsOf=o=>[...o.uids].map(u=>{const e=byUid(u);return e&&e.p&&e.p.id?e.p.id:String(u)});
/* filter box + "changed only" just hide rows (row numbers stay valid) */
function applyFilter(){
  const t=q('q').value.trim().toLowerCase(),only=q('ch').checked,rows=q('out').querySelectorAll('.r');let shown=0;
  rows.forEach((row,i)=>{
    const o=names[row.dataset.i];if(!o)return;
    const ok=(!t||o.label.toLowerCase().includes(t)||(o.ids||(o.ids=idsOf(o))).some(x=>x.toLowerCase().includes(t)))&&(!only||target(o)!==null);
    row.hidden=!ok;if(ok)shown++;
  });
  let em=q('out').querySelector('.em.f');
  if(!shown&&rows.length){if(!em){em=document.createElement('p');em.className='em f';q('out').appendChild(em)}em.textContent=only&&!t?'No point names will change yet. Type in Find / Replace, or type a new name in a row.':'No points match your filter.'}
  else if(em)em.remove();
}
/* the new name for a point, or null when it stays as it is (blank = keep) */
function target(o){
  const t=o.label in over?over[o.label]:calc(o.label);
  return t&&t!==o.label?t:null;
}
function stat(){
  const ch=names.filter(o=>target(o)!==null);
  const lk=ch.some(o=>o.free.size<o.uids.size);
  q('st').innerHTML=`<b>${ch.length}</b> of ${names.length} point name(s) will change<span class="pf-st-s"> · type a new name in any box to rename one point</span>`+(lk?'<span class="pf-st-w">Locked cells are not changed</span>':'');
  q('go').disabled=!ch.some(o=>o.free.size);
  q('un').disabled=!(lastHi>=0&&hi===lastHi);
}
function draw(){
  q('out').innerHTML=names.length?names.map((o,i)=>{
    const t=target(o),n=o.uids.size,v=t!==null?t:(o.label in over?over[o.label]:'');
    const ids=idsOf(o),tip=ids.slice(0,8).join(', ')+(ids.length>8?` (+${ids.length-8} more)`:'');
    return`<div class="r${t!==null?' ch':''}" data-i="${i}"><span class="nm">${over[o.label]===undefined?hl(o.label):esc(o.label)}</span><span class="ct-w"><button type="button" class="ct" title="Cells: ${esc(tip)}&#10;Click to show on the canvas" aria-label="Show ${n} cell${n>1?'s':''} using ${esc(o.label)} on the canvas">${EYE}<span>${n} cell${n>1?'s':''}</span></button><button type="button" class="sc" title="Select ${n>1?'these cells':'this cell'}" aria-label="Select ${n} cell${n>1?'s':''} using ${esc(o.label)}">${PTR}</button>${o.free.size<n?LOCK:''}</span><input value="${esc(v)}" placeholder="new name (blank = keep)" aria-label="New name for ${esc(o.label)}"></div>`;
  }).join(''):'<p class="em">No points found.</p>';
  stat();applyFilter();
}
/* find / replace changed: update the rows in place (typed names stay) */
function sync(){
  const rows=q('out').children;
  names.forEach((o,i)=>{
    const row=rows[i];if(!row||row.tagName!=='DIV')return;
    const t=target(o);row.classList.toggle('ch',t!==null);
    if(!(o.label in over))row.lastChild.value=t!==null?t:'';
    const nm=row.firstChild;if(nm&&nm.className==='nm')nm.innerHTML=over[o.label]===undefined?hl(o.label):esc(o.label);
  });
  stat();applyFilter();
}
/* click "N cells": hide the window for a moment, scroll to the cell(s) on the canvas and blink them */
const cyc={};let peekT=0,hit=[],peeking=false,peekBtn=null;
const nodeOf=u=>(window.__ELN&&window.__ELN.get(String(u)))||document.querySelector(`#page .el[data-uid="${u}"]`);
function endPeek(){
  if(!peeking)return;peeking=false;clearTimeout(peekT);
  d.classList.remove('peek');hit.forEach(n=>n.classList.remove('pfr-hit'));hit=[];
  try{peekBtn&&peekBtn.isConnected&&peekBtn.focus({preventScroll:true})}catch(_e){}peekBtn=null;
}
function locate(o,btn){
  endPeek();
  const nodes=[...o.uids].map(nodeOf).filter(n=>n&&n.isConnected&&n.getClientRects().length);
  if(!nodes.length){toast('Those cells are hidden on the canvas');return}
  const k=(cyc[o.label]=((cyc[o.label]??-1)+1)%nodes.length);
  try{nodes[k].scrollIntoView({block:'center',inline:'center'})}catch(_e){}
  nodes.forEach(n=>{n.classList.remove('pfr-hit');void n.offsetWidth;n.classList.add('pfr-hit')});
  hit=nodes;peeking=true;peekBtn=btn;peekO=o;q('next').hidden=nodes.length<2;
  d.querySelector('.pf-peek-t').innerHTML=`<b>${esc(o.label)}</b> · ${nodes.length>1?`cell ${k+1} of ${nodes.length}`:'1 cell'}`;
  d.classList.add('peek');
  peekT=setTimeout(endPeek,2600);
}
q('back').onclick=endPeek;q('next').onclick=()=>{if(peekO)locate(peekO,peekBtn)};
d.addEventListener('cancel',e=>{if(peeking){e.preventDefault();endPeek()}});
addEventListener('keydown',e=>{if(peeking&&(e.key==='Escape'||e.key==='Enter')){e.preventDefault();e.stopImmediatePropagation();endPeek()}},true);
d.addEventListener('close',endPeek);
q('out').addEventListener('click',ev=>{
  const sc=ev.target.closest('.sc');
  if(sc&&q('out').contains(sc)){const row=sc.closest('.r'),o=row&&names[row.dataset.i];if(!o)return;
    sel=[...o.uids].filter(u=>byUid(u));d.close();refresh();
    const n=nodeOf(sel[0]);try{n&&n.scrollIntoView({block:'center',inline:'center'})}catch(_e){}
    toast(`Selected ${sel.length} cell${sel.length>1?'s':''} using "${o.label}"`);return}
  const b=ev.target.closest('.ct');if(!b||!q('out').contains(b))return;
  const row=b.closest('.r'),o=row&&names[row.dataset.i];if(o)locate(o,b);
});
function reload(){names=collect();over={};draw()}
makeDraggable(d.querySelector('.pf-h'),d,'button');
function open(){if(d.open)return;d.style.translate='';q('q').value='';q('ch').checked=false;q('s').checked=sel.length>1;q('f').value=q('r').value='';reload();d.showModal();q('f').focus()}
q('out').addEventListener('input',ev=>{
  ev.stopPropagation();
  const row=ev.target.closest('.r');if(!row)return;
  const o=names[row.dataset.i];over[o.label]=ev.target.value;
  row.classList.toggle('ch',target(o)!==null);stat();
});
d.addEventListener('input',ev=>{ev.target===q('s')?reload():sync()});
/* keep typing inside the window, but let reload keys reach the app */
d.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!q('go').disabled)q('go').click();return}trapTab(e,d);if(e.key==='F5'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r')){d.close();return}e.stopPropagation()});
/* "Unsaved changes" must never sit behind the Replace windows */
new MutationObserver(()=>{const u=document.getElementById('uq-s');if(!u||!u.getClientRects().length)return;if(d.open)d.close();const x=document.querySelector('#res-pop .rp-x');if(x&&x.getClientRects().length)x.click()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','open']});
q('x').onclick=()=>d.close();q('x2').onclick=()=>d.close();
/* close on a click that starts and ends on the backdrop */
let out=false;
const isOut=e=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
d.addEventListener('pointerdown',e=>{out=isOut(e)});
d.addEventListener('click',e=>{if(out&&e.target===d&&isOut(e))d.close();out=false});
q('go').onclick=()=>{
  const map=new Map();
  names.forEach(o=>{const t=target(o);if(t!==null)map.set(o.label,t)});
  if(!map.size)return;
  const only=q('s').checked,todo=[];
  let pts=0;
  for(const e of S.els){
    if(e.locked||(only&&!sel.includes(e.uid)))continue;
    let hit=false;
    const p=walk(e.p,n=>{const t=map.get(plain(n));if(t===undefined)return n;hit=true;pts++;return esc(t)});
    if(hit)todo.push([e,p]);
  }
  if(!todo.length)return;
  commit();todo.forEach(([e,p])=>e.p=p);commit();lastHi=hi;refresh();
  q('f').value=q('r').value='';q('ch').checked=false;reload();q('f').focus();
  toast(`Renamed ${map.size} point name(s) in ${todo.length} cell(s)`);
};
q('un').onclick=()=>{
  if(!(lastHi>=0&&hi===lastHi))return;
  undo();lastHi=-1;reload();toast('Last rename undone');
};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='h'){e.preventDefault();open()}});
const btn=document.createElement('button');btn.type='button';btn.className='b';btn.innerHTML='<span aria-hidden="true">🔁</span><span class="rp-t"> Replace points</span>';btn.setAttribute('aria-label','Replace points');btn.title='Rename points - find and replace (Ctrl+H)';btn.style.marginRight='8px';btn.onclick=open;
/* the toolbar is rebuilt on every refresh, so put the button back each time */
const place=()=>{const t=document.getElementById('themebtn');if(t&&t.parentElement.firstChild!==btn)t.parentElement.prepend(btn)};
place();new MutationObserver(place).observe(document.body,{childList:true,subtree:true});
})();


/* ---- next script block ---- */
;

(()=>{
const d=document.createElement('dialog');d.id='ux-pal';
d.innerHTML='<input aria-label="Search commands" placeholder="Search commands…"><div id="ux-list"></div>';
document.body.append(d);
const q=d.querySelector('input'),list=d.querySelector('#ux-list');let hits=[],i=0;
const name=b=>(b.textContent.trim()||b.title||b.getAttribute('aria-label')||'').replace(/\s+/g,' ');
const mark=()=>{[...list.children].forEach((e,n)=>e.classList.toggle('sel',n===i));list.children[i]?.scrollIntoView({block:'nearest'})};
const run=b=>{d.close();if(b)b.click()};
function draw(){
 const t=q.value.toLowerCase(),seen=new Set();
 hits=[...document.querySelectorAll('#rib button,#tabs .rt,#pp .tab')].filter(b=>{const n=name(b),k=(n+' '+b.title).toLowerCase();if(!n||b.disabled||seen.has(n)||!k.includes(t))return false;seen.add(n);return true});
 i=0;list.textContent='';
 hits.forEach(b=>{const e=document.createElement('button');e.textContent=name(b);e.onclick=()=>run(b);list.append(e)});
 if(!hits.length){const p=document.createElement('p');p.textContent='No matching command. Try another ribbon tab.';list.append(p)}
 mark();
}
function open(){if(d.open)return;q.value='';draw();d.showModal();q.focus()}
q.oninput=draw;
d.onkeydown=e=>{e.stopPropagation();
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(hits.length){i=(i+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;mark()}}
 else if(e.key==='Enter'){e.preventDefault();run(hits[i])}};
d.onclick=e=>{if(e.target===d)d.close()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopImmediatePropagation();open()}},true);
const f=document.createElement('button');f.id='ux-find';f.type='button';f.textContent='Search (Ctrl+K)';f.onclick=open;
document.getElementById('st')?.append(f);
})();


/* ---- next script block ---- */
;

(()=>{
const sl=document.getElementById('typesel');
if(!sl||!CSS.supports('appearance','base-select'))return;
const dress=()=>[...sl.options].forEach(o=>{
 const m=o.value&&!o.querySelector('span')&&o.textContent.match(/^(?:(.*?)\s{2})?(.*?)\s+\u00b7\s+(\d+)$/);
 if(!m)return;
 o.textContent='';
 [['o-i',m[1]||m[2][0]],['o-n',m[2]],['o-c',m[3]]].forEach(([c,t])=>{const e=document.createElement('span');e.className=c;e.textContent=t;o.append(e)});
});
new MutationObserver(dress).observe(sl,{childList:true});
dress();
})();


/* ---- next script block ---- */
;

/* ===== Synoptix 1.63 — layout / selection / edit / export features ===== */
(function(){
'use strict';
const G=window,clone=o=>JSON.parse(JSON.stringify(o)),dbg=e=>{try{__dbg(e)}catch(_e){}};
const GRID='display:grid;grid-template-columns:auto 150px;gap:10px 14px;align-items:center;justify-content:center;margin:6px 0 4px';
const R_=s=>`style="text-align:right"`;
const bump=(t,k)=>{t=String(t==null?'':t);const m=t.match(/^(.*?)(\d+)(\D*)$/);if(m){const n=String(+m[2]+k).padStart(m[2].length,'0');return m[1]+n+m[3]}return t+' '+(k+1)};
const fmt1=n=>(Math.round(n*10)/10).toString();

/* ------------------------------------------------------------------ */
/* 1. Grid repeat (rows x columns)                                     */
/* ------------------------------------------------------------------ */
function gridRepeat(rows,cols,gx,gy,inc){
 const f=free();if(!f.length)return 0;
 const x0=Math.min(...f.map(e=>e.x)),x1=Math.max(...f.map(e=>e.x+e.w)),y0=Math.min(...f.map(e=>e.y)),y1=Math.max(...f.map(e=>e.y+e.h));
 const sx=(x1-x0)+gx,sy=(y1-y0)+gy,src=f.map(clone),made=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  if(!r&&!c)continue;const k=r*cols+c;
  src.forEach(s=>{const e=clone(s);e.uid='u'+uidn++;e.p.id=newId(e.type);e.locked=false;
   e.x=Math.max(0,Math.round(s.x+sx*c));e.y=Math.max(0,Math.round(s.y+sy*r));
   if(inc&&e.type=='textlabel'&&typeof e.p.text=='string')e.p.text=bump(s.p.text,k);
   S.els.push(e);made.push(e.uid)})}
 sel=made;commit();refresh();return made.length}
function dlgGrid(){
 const f=free();if(!f.length){toast('Select a cell first');return}
 const bw=Math.round(Math.max(...f.map(e=>e.x+e.w))-Math.min(...f.map(e=>e.x))),bh=Math.round(Math.max(...f.map(e=>e.y+e.h))-Math.min(...f.map(e=>e.y)));
 showDlg(`<h3>Repeat as grid (rows × columns)</h3><div style="${GRID}">
 <label for="grR" ${R_()}>Rows</label><input id="grR" type="number" min="1" max="200" step="1" value="2">
 <label for="grC" ${R_()}>Columns</label><input id="grC" type="number" min="1" max="200" step="1" value="3">
 <label for="grX" ${R_()}>Horizontal gap (px)</label><input id="grX" type="number" step="1" value="10">
 <label for="grY" ${R_()}>Vertical gap (px)</label><input id="grY" type="number" step="1" value="10">
 <span></span><label style="display:flex;align-items:center;gap:6px"><input id="grI" type="checkbox"> Increment Text Labels</label></div>
 <p id="grP" style="margin:6px 0 0;color:var(--mute);font-size:12px;text-align:center"></p>
 <div id="grE" style="color:#dc2626;min-height:18px;text-align:center"></div>
 <div class="acts"><button class="b" id="grOK">OK</button><button class="b" data-x="1">Cancel</button></div>`);
 const v=id=>+$('#'+id).value,upd=()=>{const r=Math.floor(v('grR')),c=Math.floor(v('grC'));if(r>=1&&c>=1)$('#grP').textContent=`Selection block ${bw}×${bh} px → ${r*c-1} new cop${r*c-1==1?'y':'ies'}, grid ${fmt1(c*bw+(c-1)*v('grX'))} × ${fmt1(r*bh+(r-1)*v('grY'))} px`};
 const go=()=>{const r=Math.floor(v('grR')),c=Math.floor(v('grC')),gx=v('grX'),gy=v('grY'),E=$('#grE');
  if(!(r>=1&&r<=200&&c>=1&&c<=200)){E.textContent='Rows and columns must be 1 to 200';return}
  if(!Number.isFinite(gx)||!Number.isFinite(gy)){E.textContent='Enter valid gaps';return}
  if(r*c<2){E.textContent='Use at least 2 rows or 2 columns';return}
  if((r*c-1)*f.length>3000){E.textContent='Too many cells (max 3000 new cells)';return}
  const m=gridRepeat(r,c,gx,gy,$('#grI').checked);hideDlg();toast(m+' cop'+(m==1?'y':'ies')+' created ('+r+' × '+c+' grid)')};
 $('#grOK').onclick=go;box.querySelectorAll('input').forEach(i=>{i.addEventListener('input',upd);i.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();go()}})});upd();
 setTimeout(()=>{const i=$('#grR');i&&(i.focus(),i.select())},0)}

/* ------------------------------------------------------------------ */
/* 2. Distribute with an exact gap                                     */
/* ------------------------------------------------------------------ */
function distGap(ax,gap){const f=free();if(f.length<2)return;const h=ax=='h',P=h?'x':'y',D=h?'w':'h';
 f.sort((a,b)=>a[P]-b[P]);let end=f[0][P]+f[0][D];
 f.slice(1).forEach(e=>{e[P]=Math.max(0,Math.round(end+gap));end=e[P]+e[D]});commit();refresh()}
function dlgGap(ax){const f=free();if(f.length<2){toast('Select at least 2 cells');return}
 const h=ax=='h',P=h?'x':'y',D=h?'w':'h',s=[...f].sort((a,b)=>a[P]-b[P]),last=s[s.length-1],cur=Math.round((last[P]+last[D]-s[0][P]-s.reduce((t,e)=>t+e[D],0))/(s.length-1));
 showDlg(`<h3>Distribute with exact ${h?'horizontal':'vertical'} gap</h3><div style="${GRID}"><label for="dgV" ${R_()}>Gap (px)</label><input id="dgV" type="number" step="1" value="${cur}"></div>
 <p style="margin:6px 0 0;color:var(--mute);font-size:12px;text-align:center">${s.length} cells, ordered by position. The first cell stays where it is; each next cell is placed exactly this many px after the previous one.</p>
 <div id="dgE" style="color:#dc2626;min-height:18px;text-align:center"></div><div class="acts"><button class="b" id="dgOK">Apply</button><button class="b" data-x="1">Cancel</button></div>`);
 const go=()=>{const g=+$('#dgV').value;if(!Number.isFinite(g)||$('#dgV').value===''){$('#dgE').textContent='Enter a valid gap in px';return}distGap(ax,g);hideDlg();toast('Gap set to '+g+' px')};
 $('#dgOK').onclick=go;$('#dgV').addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();go()}});setTimeout(()=>{const i=$('#dgV');i&&(i.focus(),i.select())},0)}

/* ------------------------------------------------------------------ */
/* 3. Key cell for Align / Match size                                  */
/* ------------------------------------------------------------------ */
const KEY={uid:null,pick:false};
function setKey(uid){KEY.uid=KEY.uid===uid?null:uid;KEY.pick=false;document.body.classList.remove('key-picking');paintKey();renderRibbon();
 const e=byUid(KEY.uid);toast(e?'Key cell: '+e.p.id+' — Align / Match use it as the anchor':'Key cell cleared (first selected cell is the anchor)')}
function paintKey(){if(KEY.uid&&(!byUid(KEY.uid)||!sel.includes(KEY.uid)||sel.length<2))KEY.uid=null;
 if(G.__ELN)G.__ELN.forEach((n,u)=>n.classList.toggle('keycell',!!KEY.uid&&u==String(KEY.uid)))}
const _align=act.align;
act.align=function(k){const f=free(),A=KEY.uid&&sel.includes(KEY.uid)?byUid(KEY.uid):(byUid(sel[0])||f[0]);if(!A||sel.length<2)return;
 const L=A.x,Rr=A.x+A.w,T=A.y,B=A.y+A.h;
 f.forEach(e=>{if(e===A)return;if(k=='l')e.x=L;if(k=='r')e.x=Rr-e.w;if(k=='c')e.x=Math.round((L+Rr)/2-e.w/2);if(k=='t')e.y=T;if(k=='b')e.y=B-e.h;if(k=='m')e.y=Math.round((T+B)/2-e.h/2)});commit();refresh()};
act.match=function(k){const f=free();if(f.length<2)return;const kc=KEY.uid&&sel.includes(KEY.uid)?byUid(KEY.uid):null,s0=byUid(sel[0]),pr=kc||(s0&&!s0.locked?s0:f[0]);
 f.forEach(e=>{if(e===pr)return;if(k!='h')e.w=pr.w;if(k!='w')e.h=pr.h;if(e.type=='table')scaleTable(e)});commit();refresh()};
function keyPick(){if(sel.length<2){toast('Select 2 or more cells first');return}KEY.pick=!KEY.pick;document.body.classList.toggle('key-picking',KEY.pick);
 toast(KEY.pick?'Click one of the selected cells to make it the key cell (Esc cancels)':'Key cell pick cancelled');renderRibbon()}

/* ------------------------------------------------------------------ */
/* 4. Select all locked cells                                          */
/* ------------------------------------------------------------------ */
function selectLocked(){const L=S.els.filter(e=>e.locked).map(e=>e.uid);if(!L.length){toast('No locked cells on this page');return}
 if(!document.body.classList.contains('hl-locked'))document.body.classList.add('hl-locked');
 if(preview)act.prev();sel=L;refresh();toast(L.length+' locked cell'+(L.length>1?'s':'')+' selected (use Unlock in Arrange to free them)')}
function lockChip(){let c=document.getElementById('lk-chip');const on=document.body.classList.contains('hl-locked')&&!preview;
 if(!on){if(c)c.style.display='none';return}
 if(!c){c=document.createElement('button');c.id='lk-chip';c.type='button';c.onclick=selectLocked;document.body.appendChild(c)}
 const n=S.els.filter(e=>e.locked).length,sr=scroll.getBoundingClientRect();
 c.textContent='🔒 Select all locked ('+n+')';c.disabled=!n;c.style.display='block';c.style.left=(sr.left+sr.width/2)+'px';c.style.top=(sr.top+10)+'px'}

/* ------------------------------------------------------------------ */
/* 5. Rulers + custom guides                                           */
/* ------------------------------------------------------------------ */
const RUL={on:false,h:null,v:null,c:null,mx:-1,my:-1,raf:0};
try{RUL.on=localStorage.getItem('syn_rul')==='1'}catch(_e){}
const gd=()=>{const g=S.page.guides||(S.page.guides={v:[],h:[]});if(!Array.isArray(g.v))g.v=[];if(!Array.isArray(g.h))g.h=[];return g};
G.guideCells=()=>{const g=S.page.guides;if(!g)return[];return[...(g.v||[]).map(x=>({x,y:0,w:0,h:S.page.h,uid:'_gv',p:{}})),...(g.h||[]).map(y=>({x:0,y,w:S.page.w,h:0,uid:'_gh',p:{}}))]};
function paintGuides(){let L=page.querySelector('#gl');if(!L){L=document.createElement('div');L.id='gl';page.appendChild(L)}
 L.innerHTML='';const g=S.page.guides;if(!g||preview)return;const z=S.zoom||1,t=1/z,hit=10/z;
 (g.v||[]).forEach((x,i)=>{const d=document.createElement('div');d.className='gdl gv';d.dataset.k='v';d.dataset.i=i;d.style.cssText=`left:${x-t/2}px;top:0;width:${t}px;height:${S.page.h}px`;d.innerHTML=`<u style="left:${-(hit-t)/2}px;width:${hit}px"></u>`;L.appendChild(d)});
 (g.h||[]).forEach((y,i)=>{const d=document.createElement('div');d.className='gdl gh';d.dataset.k='h';d.dataset.i=i;d.style.cssText=`top:${y-t/2}px;left:0;height:${t}px;width:${S.page.w}px`;d.innerHTML=`<u style="top:${-(hit-t)/2}px;height:${hit}px"></u>`;L.appendChild(d)})}
function rulBuild(){if(RUL.h&&RUL.h.isConnected)return;
 const mk=id=>{const d=document.createElement('div');d.id=id;const c=document.createElement('canvas');d.appendChild(c);document.body.appendChild(d);return d};
 RUL.h=mk('rul-h');RUL.v=mk('rul-v');const c=document.createElement('div');c.id='rul-c';c.title='Right-click: clear all guides';document.body.appendChild(c);RUL.c=c;
 RUL.h.title='Drag down to add a horizontal guide';RUL.v.title='Drag right to add a vertical guide';
 RUL.h.addEventListener('pointerdown',ev=>guideNew(ev,'h'));RUL.v.addEventListener('pointerdown',ev=>guideNew(ev,'v'));
 c.addEventListener('click',clearGuides);c.title='Click: clear all guides'}
const STEPS=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000];
function rulTicks(ctx,len,origin,z,vert,cur){const css=getComputedStyle(document.documentElement),ink=css.getPropertyValue('--mute').trim()||'#667',line=css.getPropertyValue('--line').trim()||'#ccd';
 let major=STEPS.find(s=>s*z>=60)||10000,minor=[10,5,2,1].map(d=>major/d).find(m=>Number.isInteger(m)&&m*z>=6)||0;
 ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.font='10px sans-serif';ctx.textBaseline='top';
 const a=Math.floor((0-origin)/z/(minor||major))*(minor||major),b=(len-origin)/z;
 for(let v=a;v<=b;v+=(minor||major)){const p=Math.round(origin+v*z)+.5;if(p<0||p>len)continue;const isMaj=Math.abs(v%major)<1e-6,tk=isMaj?14:(Math.abs(v%(major/2))<1e-6?9:5);
  ctx.beginPath();if(vert){ctx.moveTo(20,p);ctx.lineTo(20-tk,p)}else{ctx.moveTo(p,20);ctx.lineTo(p,20-tk)}ctx.stroke();
  if(isMaj){if(vert){ctx.save();ctx.translate(2,p+3);ctx.rotate(-Math.PI/2);ctx.textAlign='right';ctx.fillText(String(Math.round(v)),0,0);ctx.restore()}else{ctx.textAlign='left';ctx.fillText(String(Math.round(v)),p+3,1)}}}
 if(cur>=0){const p=Math.round(origin+cur*z)+.5;ctx.strokeStyle='#ec4899';ctx.beginPath();if(vert){ctx.moveTo(0,p);ctx.lineTo(20,p)}else{ctx.moveTo(p,0);ctx.lineTo(p,20)}ctx.stroke()}}
function rulDraw(){document.body.classList.toggle('rulers-on',RUL.on);
 if(!RUL.on){[RUL.h,RUL.v,RUL.c].forEach(n=>n&&(n.style.display='none'));return}
 rulBuild();const T=20,sr=scroll.getBoundingClientRect(),pr=page.getBoundingClientRect(),z=S.zoom||1,dpr=Math.max(1,G.devicePixelRatio||1),cw=scroll.clientWidth,ch=scroll.clientHeight,bg=getComputedStyle(document.documentElement).getPropertyValue('--panel').trim()||'#fff';
 const place=(n,l,t,w,h)=>{n.style.cssText=`display:block;left:${l}px;top:${t}px;width:${w}px;height:${h}px`};
 place(RUL.h,sr.left,sr.top-T,cw,T);place(RUL.v,sr.left-T,sr.top,T,ch);place(RUL.c,sr.left-T,sr.top-T,T,T);
 const fit=(n,w,h)=>{const c=n.firstChild;if(c.width!=w*dpr||c.height!=h*dpr){c.width=w*dpr;c.height=h*dpr;c.style.width=w+'px';c.style.height=h+'px'}const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);x.fillStyle=bg;x.fillRect(0,0,w,h);return x};
 const hx=fit(RUL.h,cw,T),vx=fit(RUL.v,T,ch);
 rulTicks(hx,cw,pr.left-sr.left,z,false,RUL.mx>=0?(RUL.mx-pr.left)/z:-1);rulTicks(vx,ch,pr.top-sr.top,z,true,RUL.my>=0?(RUL.my-pr.top)/z:-1)}
function rulReq(){if(RUL.raf)return;RUL.raf=requestAnimationFrame(()=>{RUL.raf=0;try{rulDraw()}catch(e){dbg(e)}})}
function rulToggle(v){RUL.on=v===undefined?!RUL.on:v;try{localStorage.setItem('syn_rul',RUL.on?'1':'0')}catch(_e){}rulDraw();refresh();rulReq();toast(RUL.on?'Rulers on — drag from a ruler to add a guide, drag a guide back to the ruler to delete it':'Rulers off (guides stay on the page)')}
function guideNew(ev,k){if(ev.button)return;ev.preventDefault();const g=gd();g[k].push(-1);guideDrag(k,g[k].length-1,ev)}
function guideDrag(k,idx,ev0){const g=gd(),list=g[k];let ok=false;
 const mv=ev=>{const pr=page.getBoundingClientRect(),sr=scroll.getBoundingClientRect(),z=S.zoom||1,v=Math.round(k=='v'?(ev.clientX-pr.left)/z:(ev.clientY-pr.top)/z);
  ok=ev.clientX>sr.left&&ev.clientX<sr.right&&ev.clientY>sr.top&&ev.clientY<sr.bottom&&v>=0&&v<=(k=='v'?S.page.w:S.page.h);list[idx]=ok?v:-1;paintGuides();$('#s2').textContent=(k=='v'?'Guide x ':'Guide y ')+(ok?v:'— release here to delete')+' px'};
 mv(ev0);drag(mv,()=>{if(!ok)list.splice(idx,1);g[k]=[...new Set(list.filter(v=>v>=0))].sort((a,b)=>a-b);if(!g.v.length&&!g.h.length)delete S.page.guides;commit();paintGuides();status()})}
function clearGuides(){const g=S.page.guides;if(!g||!((g.v||[]).length+(g.h||[]).length)){toast('No guides on this page');return}delete S.page.guides;commit();paintGuides();toast('All guides cleared')}

/* ------------------------------------------------------------------ */
/* 6. Measure tool                                                     */
/* ------------------------------------------------------------------ */
const MEAS={on:false,a:null,b:null};
function measToggle(v){MEAS.on=v===undefined?!MEAS.on:v;MEAS.a=MEAS.b=null;document.body.classList.toggle('measuring',MEAS.on);
 if(MEAS.on&&preview)act.prev();measDraw();renderRibbon();if(MEAS.on)toast('Measure: click a first cell, then a second cell (Esc to stop)')}
function measDraw(){let L=page.querySelector('#ml');if(!L){L=document.createElement('div');L.id='ml';page.appendChild(L)}L.innerHTML='';
 let chip=document.getElementById('meas-chip');if(!MEAS.on||!MEAS.a){if(chip)chip.style.display='none';return}
 const A=byUid(MEAS.a),B=MEAS.b?byUid(MEAS.b):null;if(!A){MEAS.a=MEAS.b=null;return measDraw()}
 const z=S.zoom||1,sw=1.5/z,fs=11/z,pad=3/z;let svg='';
 const box=(e,c)=>`<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" fill="${c}22" stroke="${c}" stroke-width="${sw}" stroke-dasharray="${4/z} ${3/z}"/>`;
 const lab=(x,y,t)=>`<g><rect x="${x-(t.length*3.2+4)/z}" y="${y-8/z}" width="${(t.length*6.4+8)/z}" height="${16/z}" rx="${3/z}" fill="#111827"/><text x="${x}" y="${y+4/z}" font-size="${fs}" font-family="Segoe UI,sans-serif" fill="#fff" text-anchor="middle">${t}</text></g>`;
 svg+=box(A,'#ec4899');let msg='Measure: click a second cell';
 if(B){svg+=box(B,'#2563eb');
  const ax2=A.x+A.w,bx2=B.x+B.w,ay2=A.y+A.h,by2=B.y+B.h;
  const dx=B.x>=ax2?B.x-ax2:A.x>=bx2?A.x-bx2:0,dy=B.y>=ay2?B.y-ay2:A.y>=by2?A.y-by2:0;
  const acx=A.x+A.w/2,acy=A.y+A.h/2,bcx=B.x+B.w/2,bcy=B.y+B.h/2,dc=Math.hypot(bcx-acx,bcy-acy);
  const oy1=Math.max(A.y,B.y),oy2=Math.min(ay2,by2),ox1=Math.max(A.x,B.x),ox2=Math.min(ax2,bx2),ym=oy2>oy1?(oy1+oy2)/2:acy,xm=ox2>ox1?(ox1+ox2)/2:acx;
  svg+=`<line x1="${acx}" y1="${acy}" x2="${bcx}" y2="${bcy}" stroke="#f59e0b" stroke-width="${sw}" stroke-dasharray="${5/z} ${4/z}"/>`;
  if(dx>0){const xs=B.x>=ax2?ax2:bx2,xe=B.x>=ax2?B.x:A.x;svg+=`<line x1="${xs}" y1="${ym}" x2="${xe}" y2="${ym}" stroke="#16a34a" stroke-width="${2/z}"/><line x1="${xs}" y1="${ym-5/z}" x2="${xs}" y2="${ym+5/z}" stroke="#16a34a" stroke-width="${sw}"/><line x1="${xe}" y1="${ym-5/z}" x2="${xe}" y2="${ym+5/z}" stroke="#16a34a" stroke-width="${sw}"/>`+lab((xs+xe)/2,ym-14/z,fmt1(dx)+' px')}
  if(dy>0){const ys=B.y>=ay2?ay2:by2,ye=B.y>=ay2?B.y:A.y;svg+=`<line x1="${xm}" y1="${ys}" x2="${xm}" y2="${ye}" stroke="#16a34a" stroke-width="${2/z}"/><line x1="${xm-5/z}" y1="${ys}" x2="${xm+5/z}" y2="${ys}" stroke="#16a34a" stroke-width="${sw}"/><line x1="${xm-5/z}" y1="${ye}" x2="${xm+5/z}" y2="${ye}" stroke="#16a34a" stroke-width="${sw}"/>`+lab(xm+30/z,(ys+ye)/2,fmt1(dy)+' px')}
  svg+=lab((acx+bcx)/2,(acy+bcy)/2+(dx>0||dy>0?16/z:0),'⌀ '+fmt1(dc)+' px');
  msg=`${A.p.id} → ${B.p.id}:  gap X ${fmt1(dx)} px · gap Y ${fmt1(dy)} px · centres ${fmt1(dc)} px · ΔX ${fmt1(bcx-acx)} · ΔY ${fmt1(bcy-acy)}   (click to measure again)`}
 else msg=`${A.p.id} (${Math.round(A.w)}×${Math.round(A.h)}) — click a second cell`;
 L.innerHTML=`<svg width="${S.page.w}" height="${S.page.h}" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none">${svg}</svg>`;
 if(!chip){chip=document.createElement('div');chip.id='meas-chip';document.body.appendChild(chip)}
 const sr=scroll.getBoundingClientRect();chip.textContent=msg;chip.style.cssText=`display:block;left:${sr.left+sr.width/2}px;top:${sr.top+10}px`}

/* ------------------------------------------------------------------ */
/* 7. Replace cell type                                                */
/* ------------------------------------------------------------------ */
const FAM=[['Text',['textlabel','analogtext','digitaltext']],['Shapes',['multistaterectangle','multistateellipse','multistatetriangle','polygon']],['Frames',['rectangleframe','ellipseframe','triangleframe','polygonframe']],
 ['Buttons',['commandbutton','togglebutton','circularcommandbutton','incrementcommandbutton','navigationbutton']],['Input cells',['valuecommand','selectioncommand']],['Sliders',['slidercontrol','verticalslidercontrol']],
 ['Dials',['analogdial','analogwedge','knobcontrol']],['Images',['image','digitalimage','digitalanimation']],['Charts',['barchart','linechart','areachart']]];
const famOf=t=>FAM.find(f=>f[1].includes(t));
const REP_COMMON=['textlabel','analogtext','digitaltext','digitalimage','digitalanimation','togglebutton','navigationbutton','valuecommand','selectioncommand'],REP_MIX=['Text','Buttons','Input cells','Images'],REP_NAMES={textlabel:'Text Label',analogtext:'Analog Text',navigationbutton:'Navigation'};
function replaceType(els,t){let raws=0;
 els.forEach(e=>{const old=e.p,d=defaults(t),allowed=new Set([...Object.keys(d),...propsOf(t).filter(x=>x.kind=='prop').map(x=>x.name)]),np=Object.assign({},d);
  Object.keys(old).forEach(k=>{if(k=='id'||k=='property'||/^editor\./.test(k)||allowed.has(k))np[k]=old[k]});
  /* Text Value <-> State Text: swap the default caption (custom text is kept) */
  if(t=='digitaltext'&&old.text!==undefined&&(e.type=='textlabel')&&(old.text===''||old.text==='Text Label'||old.text==='Text'))np.text='State';
  if(t=='textlabel'&&(e.type=='digitaltext')&&(old.text===undefined||old.text===''||old.text==='State'))np.text='Text';
  if((t=='textlabel'&&e.type=='digitaltext')||(t=='digitaltext'&&e.type=='textlabel'))np.textalign='Center';
  if(t=='digitaltext'&&!(Array.isArray(np.digitaltransform)&&np.digitaltransform.length))np.digitaltransform=[{state:'',_nodata:true,text:'No Data',fontcolor:'#5E6F84'}];
  if((/^multistate|^polygon$/.test(t))&&!(Array.isArray(np.digitaltransform)&&np.digitaltransform.length))np.digitaltransform=[{state:'',_nodata:true,color1:t=='multistaterectangle'?'#f5f5f6':'#5E6F84'}];
  if(/^(textlabel|analogtext|valuecommand|selectioncommand)$/.test(t)&&np.nodatatext===undefined)np.nodatatext='No Data';
  if(e.raw||e.ov||e.rawCellExtras)raws++;
  e.p=np;e.type=t;delete e.raw;delete e.ov;delete e.rawCellExtras;try{delete RAWS[e.uid]}catch(_e){}delete rst[e.uid]});
 commit();refresh();return raws}
window.replaceType=replaceType;
function dlgReplace(){const f=free();if(!f.length){toast('Select an unlocked cell first');return}
 /* text / button / input / image cells share the same list as table cells; other families keep their own */
 const common=f.every(e=>REP_COMMON.includes(e.type)||REP_MIX.includes((famOf(e.type)||[])[0]));
 const fams=[...new Set(f.map(e=>{const x=famOf(e.type);return x?x[0]:null}))];
 if(!common&&(fams.length!=1||!fams[0])){toast(fams.includes(null)?'This cell type cannot be replaced (tables and special cells)':'Select cells of one family (e.g. all shape cells)');return}
 const cur=new Set(f.map(e=>e.type));
 /* keep family-only types (e.g. Command Button, Image) available after the common list */
 const list=common?[...new Set([...REP_COMMON,...fams.flatMap(n=>{const x=FAM.find(y=>y[0]==n);return x?x[1]:[]})])]:famOf(f[0].type)[1];
 showDlg(`<h3>Replace cell type</h3><p style="margin:0 0 8px;color:var(--mute)">${f.length} cell${f.length>1?'s':''} (${[...cur].map(t=>esc(NAMES[t]||t)).join(', ')}). Size, position, ID, point name, fonts and matching properties are kept.</p>
 <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${list.map(t=>`<button class="b" data-rp="${t}"${cur.size==1&&cur.has(t)?' disabled':''} style="min-width:120px"><span style="font-size:18px">${ICON[t]||'▫'}</span><br>${esc(common&&REP_NAMES[t]||NAMES[t]||t)}</button>`).join('')}</div>
 <div class="acts"><button class="b" data-x="1">Cancel</button></div>`);
 box.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{const t=b.dataset.rp,n=replaceType(f,t);hideDlg();toast(f.length+' cell'+(f.length>1?'s':'')+' changed to '+(NAMES[t]||t)+(n?' (imported native settings of '+n+' cell'+(n>1?'s':'')+' were reset)':''))})}

/* ------------------------------------------------------------------ */
/* 8. Cell notes                                                       */
/* ------------------------------------------------------------------ */
function noteDlg(e){showDlg(`<h3>Note — ${esc(e.p.id)}</h3><textarea id="ntT" rows="6" maxlength="2000" placeholder="Write a note for this cell…" style="width:100%;box-sizing:border-box;resize:vertical">${esc(e.note||'')}</textarea>
 <div class="acts"><button class="b" id="ntOK">Save note</button>${e.note?'<button class="b" id="ntDel">Delete note</button>':''}<button class="b" data-x="1">Cancel</button></div>`);
 const T=$('#ntT');setTimeout(()=>{T.focus();T.setSelectionRange(T.value.length,T.value.length)},0);
 $('#ntOK').onclick=()=>{const v=T.value.trim();if(v)e.note=v;else delete e.note;commit();hideDlg();refresh();toast(v?'Note saved':'Note removed')};
 const d=$('#ntDel');if(d)d.onclick=()=>{delete e.note;commit();hideDlg();refresh();toast('Note deleted')}}
function paintNotes(){page.querySelectorAll('.ncn').forEach(n=>n.remove());if(preview)return;
 S.els.forEach(e=>{if(!e.note)return;const n=G.__ELN&&G.__ELN.get(String(e.uid));if(!n)return;const b=document.createElement('div');b.className='ncn';b.title=e.note;b.textContent='📝';b.dataset.nid=e.uid;n.appendChild(b)})}

/* ------------------------------------------------------------------ */
/* 9. Colour swatches (colours already used on this page)              */
/* ------------------------------------------------------------------ */
function usedColors(){const m=new Map();
 const add=s=>{if(typeof s!='string')return;let h=s.trim(),r=/^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(h);if(r)h='#'+r[1];else{r=/^#([0-9a-f]{3})$/i.exec(h);if(!r)return;const t=r[1];h='#'+t[0]+t[0]+t[1]+t[1]+t[2]+t[2]}h=h.toLowerCase();m.set(h,(m.get(h)||0)+1)};
 const walk=(o,d)=>{if(d>6||o==null)return;if(typeof o=='string')return add(o);if(Array.isArray(o)){o.forEach(x=>walk(x,d+1));return}if(typeof o=='object')for(const k in o)walk(o[k],d+1)};
 S.els.forEach(e=>walk(e.p,0));add(S.page.bg);return[...m.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,30)}
let cp=null;
function closeCp(){if(cp){cp.remove();cp=null}document.removeEventListener('pointerdown',cpOut,true)}
function cpOut(ev){if(cp&&!cp.contains(ev.target))closeCp()}
function openCp(inp){closeCp();const used=usedColors(),acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim(),
 theme=[...new Set([/^#/.test(acc)?acc.toLowerCase():'#2f6fed','#2563eb','#16a34a','#f59e0b','#dc2626','#7c3aed','#0891b2','#64748b','#111827','#ffffff','#e2e8f0'])],cur=(inp.value||'').toLowerCase();
 const sw=a=>a.map(h=>`<button type="button" class="cpsw${h==cur?' on':''}" data-h="${h}" title="${h}" style="background:${h}"></button>`).join('');
 cp=document.createElement('div');cp.id='cp-pop';cp.innerHTML=`<div class="cph">Colours on this page</div><div class="cpg">${used.length?sw(used):'<small>No colours used yet</small>'}</div><div class="cph">Theme palette</div><div class="cpg">${sw(theme)}</div><button type="button" class="b" id="cpMore">Custom…</button>`;
 document.body.appendChild(cp);const r=inp.getBoundingClientRect(),w=cp.offsetWidth,h=cp.offsetHeight;cp.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left))+'px';cp.style.top=(r.bottom+h+10>innerHeight?Math.max(6,r.top-h-4):r.bottom+4)+'px';
 cp.addEventListener('click',ev=>{const b=ev.target.closest('.cpsw');if(b){inp.value=b.dataset.h;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));closeCp();return}
  if(ev.target.id=='cpMore'){closeCp();try{if(inp.showPicker){inp.showPicker();return}}catch(_e){}inp.dataset.cpNative='1';inp.click()}});
 setTimeout(()=>document.addEventListener('pointerdown',cpOut,true),0)}
document.addEventListener('click',ev=>{const t=ev.target;if(!(t instanceof HTMLInputElement)||t.type!='color'||t.disabled)return;if(!t.closest('#pane,#rib,#dlg'))return;
 if(t.dataset.cpNative){delete t.dataset.cpNative;return}ev.preventDefault();openCp(t)},true);

/* ------------------------------------------------------------------ */
/* 10. Export page as PNG / PDF                                        */
/* ------------------------------------------------------------------ */
async function renderPageCanvas(scale,withGrid){
 let W=S.page.w,H=S.page.h;
 if(S.page.fillarea!==false){let mx=0,my=0;S.els.forEach(e=>{if(e.p['editor.visible']===false)return;mx=Math.max(mx,e.x+e.w);my=Math.max(my,e.y+e.h)});W=Math.max(200,Math.ceil(mx)+20);H=Math.max(150,Math.ceil(my)+20)}
 scale=Math.max(.5,Math.min(scale,Math.sqrt(16e6/(W*H))));
 const c=page.cloneNode(true),pcs=getComputedStyle(page),bg=pcs.backgroundColor&&pcs.backgroundColor!='rgba(0, 0, 0, 0)'?pcs.backgroundColor:'#ffffff';
 c.querySelectorAll('.el > .h, .el > .he, .el > .rh, .el > .rl2, .grp, #sg, #gl, #ml, #mq, .ncn').forEach(n=>n.remove());
 c.querySelectorAll('.el.hid').forEach(n=>n.remove());
 c.querySelectorAll('.el').forEach(n=>n.classList.remove('sel','pflash','locked','keycell','tedit'));
 const ink=page.style.getPropertyValue('--cell-ink');
 c.style.cssText=`position:relative;left:0;top:0;width:${W}px;height:${H}px;transform:none;box-shadow:none;border:0;border-radius:0;background-color:${bg};${withGrid&&page.style.backgroundImage?`background-image:${page.style.backgroundImage};background-size:${page.style.backgroundSize};`:'background-image:none;'}${ink?'--cell-ink:'+ink+';':''}`;
 const root=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 const names=new Set(['--bg','--panel','--ink','--mute','--line','--acc','--accbg','--grid','--hov','--accink','--surface','--dots','--paper','--pgrid','--cell-ink','--sh']);
 const vars=[...names].map(n=>{const v=root.getPropertyValue(n);return v?n+':'+v+';':''}).join('');
 let css='';[...document.styleSheets].forEach(s=>{try{css+=[...s.cssRules].map(r=>r.cssText).join('\n')+'\n'}catch(_e){}});
 const wrap=document.createElement('div');wrap.style.cssText=`width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:${bs.fontFamily};font-size:${bs.fontSize};color:${bs.color};${vars}`;
 const st=document.createElement('style');st.textContent=css;wrap.appendChild(st);wrap.appendChild(c);
 let xml=new XMLSerializer().serializeToString(wrap);
 const urls=[...new Set(xml.match(/blob:[^"'\s)&<]+/g)||[])];
 for(const u of urls){try{const b=await (await fetch(u)).blob(),d=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});xml=xml.split(u).join(d)}catch(_e){dbg(_e)}}
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W*scale)}" height="${Math.round(H*scale)}" viewBox="0 0 ${W} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject></svg>`;
 const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('the browser could not draw the page'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
 const cv=document.createElement('canvas');cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);const x=cv.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height);x.drawImage(img,0,0,cv.width,cv.height);
 cv.__css={w:W,h:H};return cv}
window.renderPageCanvas=renderPageCanvas;
function makePdf(jpg,pxW,pxH,wCss,hCss){const enc=new TextEncoder(),chunks=[],off=[];let len=0;
 const put=x=>{const b=typeof x=='string'?enc.encode(x):x;chunks.push(b);len+=b.length};
 const W=(wCss*.75).toFixed(2),H=(hCss*.75).toFixed(2);put('%PDF-1.4\n');
 const obj=(n,fn)=>{off[n]=len;put(n+' 0 obj\n');fn();put('\nendobj\n')};
 obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,()=>put('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
 obj(3,()=>put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
 obj(4,()=>{put(`<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);put(jpg);put('\nendstream')});
 const cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;obj(5,()=>put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
 const xr=len;put('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');
 put(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);return new Blob(chunks,{type:'application/pdf'})}
async function dlFile(blob,name){
 try{const d=G.claude&&typeof G.claude.use==='function'?await G.claude.use('downloads'):null;if(d&&typeof d.save==='function'){try{await d.save({filename:name,data:blob});return}catch(err){if(err&&err.code==='declined')return}}}catch(_e){}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
async function exportImg(kind,scale,grid){
 const st=$('#exS2');if(st)st.innerHTML='<span class="spin" aria-hidden="true"></span>Rendering the page…';
 try{const cv=await renderPageCanvas(scale,grid),name=baseName()+(kind=='png'?'.png':'.pdf');let blob;
  if(kind=='png')blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  else{const j=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));blob=makePdf(new Uint8Array(await j.arrayBuffer()),cv.width,cv.height,cv.__css.w,cv.__css.h)}
  if(!blob)throw new Error('image too large for this browser');await dlFile(blob,name);hideDlg();toast('Exported '+name)}
 catch(err){dbg(err);if(st)st.textContent='';toast('Export failed: '+(err.message||err))}}
function dlgExportImg(){showDlg(`<h3>Export page as PNG / PDF</h3>
 <div class="ex-body">
  <div class="ex-row"><div class="ex-l"><label for="exS">Quality</label><span>Higher quality makes a larger file</span></div>
   <select id="exS"><option value="1">1× (screen)</option><option value="2" selected>2× (sharp)</option><option value="3">3× (print)</option></select></div>
  <div class="ex-row"><div class="ex-l"><label for="exG">Include grid</label><span>Draw the page grid behind the design</span></div>
   <label class="sw"><input id="exG" type="checkbox"><i></i></label></div>
 </div>
 <p class="ex-note"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 7.3v3.6M8 5.1v.1"/></svg>Exports the design as shown now (selection handles, guides and notes are left out).</p><div id="exS2" class="ex-st"></div>
 <div class="acts"><button class="b" data-x="1">Cancel</button><button class="b" id="exD">Save PDF</button><button class="b on" id="exP">Save PNG</button></div>`);
 const go=k=>{$('#exP').disabled=$('#exD').disabled=true;exportImg(k,+$('#exS').value,$('#exG').checked).finally(()=>{const a=$('#exP'),b=$('#exD');if(a)a.disabled=false;if(b)b.disabled=false})};
 $('#exP').onclick=()=>go('png');$('#exD').onclick=()=>go('pdf')}

/* ------------------------------------------------------------------ */
/* 11. Auto versions (last 5 saves) + backup reminder                  */
/* ------------------------------------------------------------------ */
const VDB={open(){return new Promise((res,rej)=>{if(!G.indexedDB)return rej(new Error('IndexedDB unavailable'));const r=indexedDB.open('synoptix_versions',1);r.onupgradeneeded=()=>r.result.createObjectStore('v',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
 async tx(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('v',mode);let out;const rq=fn(t.objectStore('v'));if(rq)rq.onsuccess=()=>{out=rq.result};t.oncomplete=()=>{db.close();res(out)};t.onerror=t.onabort=()=>{db.close();rej(t.error)}})},
 all(){return this.tx('readonly',s=>s.getAll())},add(r){return this.tx('readwrite',s=>s.add(r))},del(id){return this.tx('readwrite',s=>s.delete(id))},clear(){return this.tx('readwrite',s=>s.clear())}};
const VERS=5;let lastSave=Date.now(),lastRemind=0;const VC={on:false,blob:null};
async function pushVersion(blob){const buf=await blob.arrayBuffer();await VDB.add({t:Date.now(),name:fileName,size:buf.byteLength,cells:S.els.length,buf});
 const all=(await VDB.all()).sort((a,b)=>b.t-a.t);for(const r of all.slice(VERS))await VDB.del(r.id)}
const _srt=saveRtpage;
saveRtpage=async function(){VC.on=true;VC.blob=null;let ok;try{ok=await _srt.apply(this,arguments)}finally{VC.on=false}
 if(ok&&VC.blob){lastSave=Date.now();lastRemind=0;const b=VC.blob;pushVersion(b).catch(err=>{dbg(err);toast('Saved, but the backup copy could not be stored in this browser')})}return ok};
async function dlgVersions(){let rows=[];try{rows=(await VDB.all()).sort((a,b)=>b.t-a.t)}catch(err){dbg(err);toast('Version storage is not available in this browser');return}
 const fm=t=>new Date(t).toLocaleString(),kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
 showDlg(`<h3>Saved versions</h3><p style="color:var(--mute);margin:0 0 8px">Every Save (Ctrl+S) keeps a backup copy in this browser. The newest ${VERS} are kept.</p>
 <div style="max-height:300px;overflow:auto">${rows.length?rows.map((r,i)=>`<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)"><div style="flex:1;min-width:0"><b>${i==0?'Latest · ':''}${esc(r.name)}</b><br><small style="color:var(--mute)">${fm(r.t)} · ${r.cells} cells · ${kb(r.size)}</small></div><button class="b" data-vr="${r.id}">Restore</button><button class="b" data-vd="${r.id}">Download</button></div>`).join(''):'<p style="color:var(--mute)">No versions yet — they appear after your next Save.</p>'}</div>
 <div class="acts">${rows.length?'<button class="b" id="vClr">Delete all</button>':''}<button class="b" data-x="1">Close</button></div>`);
 box.querySelectorAll('[data-vr]').forEach(b=>b.onclick=async()=>{const r=rows.find(x=>x.id==b.dataset.vr);if(!r)return;hideDlg();if(!(await askUnsaved('Restoring an older version replaces the current page.')))return;try{await loadRtpage(r.buf.slice(0),r.name);toast('Restored the version saved '+fm(r.t))}catch(err){dbg(err);toast('Restore failed: '+err.message)}});
 box.querySelectorAll('[data-vd]').forEach(b=>b.onclick=()=>{const r=rows.find(x=>x.id==b.dataset.vd);if(r)dlFile(new Blob([r.buf],{type:'application/octet-stream'}),r.name.replace(/\.rtpage$/i,'')+'_'+new Date(r.t).toISOString().slice(0,16).replace(/[:T]/g,'-')+'.rtpage')});
 const c=$('#vClr');if(c)c.onclick=async()=>{try{await VDB.clear();toast('All saved versions deleted');hideDlg()}catch(err){dbg(err)}}}
setInterval(()=>{try{if(!S.els.length||!(G.__isDirty&&G.__isDirty()))return;const now=Date.now(),m=Math.round((now-lastSave)/60000);if(m>=10&&now-lastRemind>=10*60000){lastRemind=now;toast('⏰ Backup reminder: '+m+' min of unsaved changes — press Ctrl+S')}}catch(_e){}},60000);

/* ---- extras stored beside layout.xml inside the .rtpage (notes + guides) ---- */
function collectExtras(){const notes={},tables=[];S.els.forEach(e=>{if(e.note&&e.p.id)notes[e.p.id]=e.note;
  /* v1.76: the full Table definition is kept so Open can rebuild ONE table from its exported Color Rectangle + Text Label cells */
  if(e.type==='table'&&e.p&&e.p.id){try{tables.push({id:String(e.p.id),x:e.x,y:e.y,w:e.w,h:e.h,rot:e.rot||0,locked:!!e.locked,note:e.note||'',p:JSON.parse(JSON.stringify(e.p))})}catch(x){}}});
 const g=S.page.guides,has=g&&((g.v||[]).length+(g.h||[]).length);
 return Object.keys(notes).length||has||tables.length?{v:1,notes,tables,guides:has?{v:g.v||[],h:g.h||[]}:null}:null}
const _brt=buildRtpage;
buildRtpage=async function(){const blob=await _brt.apply(this,arguments);let out=blob;
 try{const ex=collectExtras();if(ex){const z=await JSZip.loadAsync(blob);z.file('synoptix-extras.json',JSON.stringify(ex));out=await z.generateAsync({type:'blob',compression:'DEFLATE',mimeType:blob.type||'application/octet-stream'})}}catch(err){dbg(err);out=blob}
 if(VC.on&&!VC.blob)VC.blob=out;return out};
const _lrt=loadRtpage;
loadRtpage=async function(buf){window.__inRtpage=true;let r;try{r=await _lrt.apply(this,arguments)}finally{window.__inRtpage=false}
 try{const z=await JSZip.loadAsync(buf),f=z.file('synoptix-extras.json');lastSave=Date.now();lastRemind=0;
  if(f){const ex=JSON.parse(await f.async('string'));let n=0;
   (ex.tables||[]).forEach(t=>{try{const rx=new RegExp('^'+String(t.id).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'_r\\d+c\\d+_(rect|lbl)$');
    const idx=[];S.els.forEach((e,i)=>{if(e&&e.p&&rx.test(String(e.p.id||'')))idx.push(i)});if(!idx.length)return;
    const te={uid:'u'+uidn++,type:'table',x:t.x,y:t.y,w:t.w,h:t.h,rot:t.rot||0,locked:!!t.locked,p:t.p};if(t.note)te.note=t.note;
    const drop=new Set(idx),out=[];S.els.forEach((e,i)=>{if(i===idx[0])out.push(te);else if(!drop.has(i))out.push(e)});S.els=out}catch(x){dbg(x)}});
   const by=new Map(S.els.map(e=>[e.p.id,e]));
   Object.entries(ex.notes||{}).forEach(([id,t])=>{const e=by.get(id);if(e&&typeof t=='string'){e.note=t;n++}});
   if(ex.guides&&((ex.guides.v||[]).length+(ex.guides.h||[]).length))S.page.guides={v:ex.guides.v||[],h:ex.guides.h||[]};
   }
  const _n=S.els.length;if(window.tblCollapse)S.els=window.tblCollapse(S.els);
  if(f||S.els.length!==_n){hist=[];hi=-1;commit();refresh();if(G.__markClean)G.__markClean()}}catch(err){dbg(err)}
 return r};

/* ------------------------------------------------------------------ */
/* 12. Group-resize smart guides                                       */
/* ------------------------------------------------------------------ */
G.sgGrpSnap=function(B,sx,sy,nw,nh,gm){sgClear();if(!SG.on)return[nw,nh];
 const set=new Set(sel.map(String)),others=S.els.filter(q=>!set.has(String(q.uid))&&q.p['editor.visible']!==false),tg=[...others,sgPage(),...G.guideCells()],th=6/(S.zoom||1),R=B.x+B.w,Bt=B.y+B.h;
 if(sx){const edge=sx>0?B.x+nw:R-nw,d=sgBest([edge],tg.flatMap(sgX),th);if(d!==null){const n2=nw+(sx>0?d:-d);if(n2>=gm&&(sx>0||R-n2>=0))nw=n2}}
 if(sy){const edge=sy>0?B.y+nh:Bt-nh,d=sgBest([edge],tg.flatMap(sgY),th);if(d!==null){const n2=nh+(sy>0?d:-d);if(n2>=gm&&(sy>0||Bt-n2>=0))nh=n2}}
 const x=sx<0?R-nw:B.x,y=sy<0?Bt-nh:B.y,Bx={x,y,r:x+nw,b:y+nh,cx:x+nw/2,cy:y+nh/2},L=sgLayer();sgEdges(L,Bx,tg);sgGaps(L,Bx,others);return[nw,nh]};

/* ------------------------------------------------------------------ */
/* wiring: ribbon, commands, shortcuts, hooks                          */
/* ------------------------------------------------------------------ */
const grp=(tab,label)=>RIB[tab].find(g=>g[0]==label);
const addTo=(tab,label,items)=>{const g=grp(tab,label);if(g)items.forEach(it=>{if(!g[1].some(x=>x[1]==it[1]))g[1].push(it)})};
addTo('home','File',[['🖼 PNG/PDF','xpg','Export the page as PNG or PDF'],['🕘 Versions','vers','Last 5 saved versions (auto backup)']]);
if(!grp('home','Edit'))RIB.home.push(['Edit',[['⇄ Replace type','rpt','Change the cell type, keeping size, position and point name'],['📝 Note','note','Add / edit a note on the selected cell (Alt+N)']]]);
addTo('arrange','Align',[['🔑 Key cell','key','Pick the key cell the others align to (Alt+K, or Alt+Shift+click a selected cell)']]);
addTo('arrange','Distribute',[['H-Gap…','dhg','Distribute horizontally with an exact gap in px'],['V-Gap…','dvg','Distribute vertically with an exact gap in px']]);
addTo('arrange','Repeat',[['▦ Grid','rgrid','Repeat as rows × columns (Alt+R)']]);
addTo('view','Canvas',[['📏 Rulers','rul','Rulers + guides: drag from a ruler to add a guide (Alt+U)'],['↔ Measure','meas','Click two cells to measure the distance in px (Alt+D)'],['✕ Guides','clg','Remove all guides']]);
Object.assign(CMD,{ver:dlgAbout,xpg:dlgExportImg,vers:dlgVersions,sllk:selectLocked,rpt:dlgReplace,key:keyPick,dhg:()=>dlgGap('h'),dvg:()=>dlgGap('v'),rgrid:dlgGrid,rul:()=>rulToggle(),meas:()=>measToggle(),clg:clearGuides,
 note:()=>{const e=selEls()[0];if(!e){toast('Select a cell first');return}noteDlg(e)}});
Object.assign(SCUT,{KeyK:()=>CMD.key(),KeyN:()=>CMD.note(),KeyR:()=>CMD.rgrid(),KeyU:()=>CMD.rul(),KeyD:()=>CMD.meas()});

const _rr=renderRibbon;
renderRibbon=function(){const r=_rr.apply(this,arguments);
 try{const q=k=>document.querySelector(`#rib [data-c="${k}"]`),dis=(ks,v)=>ks.forEach(k=>{const b=q(k);if(b)b.disabled=v}),on=(k,v)=>{const b=q(k);if(b)b.classList.toggle('on',!!v)},n=free().length;
  dis(['dhg','dvg'],n<2);dis(['rgrid','rpt'],!n);dis(['note'],!sel.length);dis(['key'],sel.length<2);dis(['sllk'],!S.els.some(e=>e.locked));
  on('rul',RUL.on);on('meas',MEAS.on);on('key',KEY.pick||!!KEY.uid);lockChip()}catch(e){dbg(e)}return r};

const _rc2=renderCanvas;
renderCanvas=function(){const r=_rc2.apply(this,arguments);try{paintGuides();paintKey();paintNotes();if(MEAS.on)measDraw();if(RUL.on)rulReq()}catch(e){dbg(e)}return r};

addEventListener('resize',()=>{rulReq();lockChip()});scroll.addEventListener('scroll',()=>{rulReq()},{passive:true});
scroll.addEventListener('pointermove',ev=>{if(RUL.on){RUL.mx=ev.clientX;RUL.my=ev.clientY;rulReq()}},{passive:true});

/* capture-phase pointer handling on the canvas area */
scroll.addEventListener('pointerdown',ev=>{if(ev.button)return;const t=ev.target;if(!t||!t.closest)return;
 const nb=t.closest('.ncn');if(nb){ev.preventDefault();ev.stopPropagation();const e=byUid(nb.dataset.nid);if(e){sel=[e.uid];refresh();noteDlg(e)}return}
 const gu=t.closest('.gdl');if(gu&&t.tagName=='U'&&RUL.on&&!preview){ev.preventDefault();ev.stopPropagation();guideDrag(gu.dataset.k,+gu.dataset.i,ev);return}
 if(!t.closest('#page'))return;
 if(MEAS.on){ev.preventDefault();ev.stopPropagation();const n=t.closest('.el');
  if(n){const u=n.dataset.uid;if(!MEAS.a||MEAS.b){MEAS.a=u;MEAS.b=null}else if(u!==MEAS.a)MEAS.b=u}else{MEAS.a=MEAS.b=null}measDraw();return}
 if(KEY.pick||(ev.altKey&&ev.shiftKey&&!ev.ctrlKey&&!ev.metaKey)){const n=t.closest('.el');
  if(n&&sel.length>1&&sel.includes(n.dataset.uid)){ev.preventDefault();ev.stopPropagation();setKey(n.dataset.uid);return}
  if(KEY.pick){ev.preventDefault();ev.stopPropagation();KEY.pick=false;document.body.classList.remove('key-picking');renderRibbon();toast('Pick one of the selected cells — key cell cancelled')}}},true);
scroll.addEventListener('dblclick',ev=>{const gu=ev.target.closest&&ev.target.closest('.gdl');if(gu&&ev.target.tagName=='U'&&RUL.on){ev.preventDefault();ev.stopPropagation();const g=gd(),k=gu.dataset.k;g[k].splice(+gu.dataset.i,1);if(!g.v.length&&!g.h.length)delete S.page.guides;commit();paintGuides();toast('Guide removed')}},true);
addEventListener('keydown',ev=>{if(ev.key!='Escape')return;
 if(cp){closeCp();ev.stopPropagation();return}
 if(MEAS.on){measToggle(false);ev.stopPropagation();ev.preventDefault();return}
 if(KEY.pick){KEY.pick=false;document.body.classList.remove('key-picking');renderRibbon();ev.stopPropagation();ev.preventDefault();toast('Key cell pick cancelled')}},true);

/* context menu + shortcut list */
(function(){const cm=document.getElementById('cm');
 /* v1.85: Select same type / Replace type / Note removed from the right-click menu */})();


/* styles */
const css=document.createElement('style');css.id='syn163-css';css.textContent=`
.el.keycell{outline:2px solid #ec4899!important;outline-offset:2px!important}
.el.keycell::after{content:'KEY';position:absolute;left:-2px;top:-17px;background:#ec4899;color:#fff;font:700 9px/13px sans-serif;padding:0 4px;border-radius:3px;pointer-events:none;z-index:7}
body.key-picking #page .el.sel{cursor:pointer!important}
#gl{position:absolute;left:0;top:0;width:0;height:0;overflow:visible;z-index:99997;pointer-events:none}
.gdl{position:absolute;background:#06b6d4;pointer-events:none}
.gdl u{position:absolute;pointer-events:none;text-decoration:none}
body.rulers-on .gdl.gv u{pointer-events:auto;cursor:ew-resize;top:0;height:100%}
body.rulers-on .gdl.gh u{pointer-events:auto;cursor:ns-resize;left:0;width:100%}
#rul-h,#rul-v,#rul-c{position:fixed;z-index:70;background:var(--panel);display:none;user-select:none}
#rul-h{border-bottom:1px solid var(--line);cursor:s-resize}#rul-v{border-right:1px solid var(--line);cursor:e-resize}
#rul-c{border-right:1px solid var(--line);border-bottom:1px solid var(--line);cursor:pointer}
#rul-h canvas,#rul-v canvas{display:block}
body.rulers-on #scroll{margin:20px 0 0 20px}
#ml{position:absolute;left:0;top:0;width:0;height:0;overflow:visible;z-index:99998;pointer-events:none}
body.measuring #page,body.measuring #page *{cursor:crosshair!important}
#meas-chip{position:fixed;transform:translateX(-50%);z-index:80;background:#111827;color:#fff;font:12px/1.4 'Segoe UI',sans-serif;padding:6px 12px;border-radius:8px;box-shadow:0 4px 14px #0005;max-width:80vw;pointer-events:none;display:none}
#lk-chip{position:fixed;transform:translateX(-50%);z-index:80;display:none;background:#ea580c;color:#fff;border:0;border-radius:999px;padding:6px 16px;font:600 12px 'Segoe UI',sans-serif;cursor:pointer;box-shadow:0 4px 14px #0004}
#lk-chip:disabled{opacity:.6;cursor:default}
.ncn{position:absolute;right:-9px;top:-9px;width:18px;height:18px;line-height:18px;text-align:center;font-size:11px;background:#fde047;border:1px solid #ca8a04;border-radius:4px 4px 4px 0;cursor:pointer;z-index:8;box-shadow:0 1px 3px #0004;transform-origin:center}
.el.prev .ncn,body.measuring .ncn{display:none}
#cp-pop{position:fixed;z-index:100000;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:10px;box-shadow:0 10px 30px #0004;width:232px}
#cp-pop .cph{font:600 11px 'Segoe UI',sans-serif;color:var(--mute);margin:2px 0 6px;text-transform:uppercase;letter-spacing:.04em}
#cp-pop .cpg{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
#cp-pop .cpsw{width:24px;height:24px;border-radius:5px;border:1px solid #0003;cursor:pointer;padding:0}
#cp-pop .cpsw:hover{transform:scale(1.12)}#cp-pop .cpsw.on{outline:2px solid var(--acc);outline-offset:1px}
#cp-pop #cpMore{width:100%}
`;document.head.appendChild(css);

try{rulDraw();refresh()}catch(e){dbg(e)}
})();



/* ---- next script block ---- */
;

/* ===== v1.64: Table cells built from Color Rectangle + Text Label ===== */
(function(){
 'use strict';
 const fsh=(s,ch,w)=>String(s||'').includes(ch)||String(s||'').toLowerCase().includes(w);
 const ptv=pt=>pt&&pt.name?ptStr([{name:pt.name,type:pt.type||'AI'}]):'';
 /* effective look of one table cell (same rules as tableHTML) */
 function eff(p,cell,r){const hd=p.header_row&&r==0;
  const bg=cell.bg||(hd?p.header_back:(p.zebra&&r%2==(p.header_row?0:1)?p.zebra_color:''))||p.back_color||'#ffffff';
  const col=cell.c||(hd?p.header_fontcolor:'')||p.fontcolor||'#111827';
  const b=!!(cell.b||(hd&&p.header_bold)||fsh(p.fontstyle,'B','bold')),i=!!(cell.i||fsh(p.fontstyle,'I','italic')),u=!!(cell.u||fsh(p.fontstyle,'U','underline'));
  const zb=!hd&&p.zebra&&r%2==(p.header_row?0:1),hs=hd?String(p.header_fontstyle||''):'';
  return{bg,col,hd:!!hd,plain:!hd&&!cell.bg&&!zb,fs:+cell.fs||(hd&&+p.header_fontsize)||+p.fontsize||13,al:cell.al||(hd&&p.header_textalign)||p.textalign||'Left',style:((b||hs.includes('B'))?'B':'')+((i||hs.includes('I'))?'I':'')+((u||hs.includes('U'))?'U':'')}}
 /* table -> native Color Rectangle + Text Label cells (one pair per table cell, merged cells = one pair) */
 window.tblExpand=function(els){const out=[];
  els.forEach(e=>{if(e.type!=='table'){out.push(e);return}
   tblFix(e.p);const p=e.p,T=p.tcells,X=[0],Y=[0];
   p.tcols.forEach(w=>X.push(X[X.length-1]+w));p.trows.forEach(h=>Y.push(Y[Y.length-1]+h));
   const bt=p.show_grid===false?0:(+p.border_thickness||0),bc=p.border_color||'#94a3b8',pad=+p.cell_padding||0,base=String(p.id||'table');
   T.forEach((row,r)=>row.forEach((cell,c)=>{if(!cell||cell.hid)return;
    const rs=cell.rs||1,cs=cell.cs||1,x=Math.round(e.x+X[c]),y=Math.round(e.y+Y[r]),
     w=Math.round(e.x+X[Math.min(c+cs,X.length-1)])-x,h=Math.round(e.y+Y[Math.min(r+rs,Y.length-1)])-y,f=eff(p,cell,r),tag=base+'_r'+(r+1)+'c'+(c+1);
    const rp=Object.assign(defaults('multistaterectangle'),{id:tag+'_rect',color1:f.bg,color2:(f.plain&&p.rect_color2&&/gradient/i.test(p.colorstyle||''))?p.rect_color2:'',colorstyle:(f.plain&&p.rect_color2&&/gradient/i.test(p.colorstyle||''))?p.colorstyle:'solid',angle:+p.rect_angle||0,border_color:bc,border_thickness:bt,corner_radius:+p.rect_corner_radius||0,opacity:(p.rect_opacity===undefined||p.rect_opacity==='')?100:+p.rect_opacity});
    if(cell.rpt&&cell.rpt.name){rp.property=ptv(cell.rpt);rp.digitaltransform=(cell.rst||[]).filter(s=>s&&String(s.state)!==''&&s.color).map(s=>({state:String(s.state),color1:s.color}))}
    out.push({uid:'tx_'+e.uid+'_'+r+'_'+c+'_r',type:'multistaterectangle',x,y,w:w+bt,h:h+bt,rot:0,locked:false,p:rp});
    const txt=cell.pt&&cell.pt.name?'':String(evalCell(e,r,c)??'');
    if(txt===''&&!(cell.pt&&cell.pt.name))return;
    const lp=Object.assign(defaults('textlabel'),{id:tag+'_lbl',text:txt,fontfamily:(f.hd&&p.header_fontfamily)||p.fontfamily||'Segoe UI',fontsize:f.fs,fontcolor:f.col,textalign:f.al,margin:(f.hd&&p.header_margin!==undefined&&p.header_margin!=='')?+p.header_margin:pad,has_border:!!(f.hd&&p.header_frame)});
    if(f.style)lp.fontstyle=f.style;
    if(cell.pt&&cell.pt.name){lp.property=ptv(cell.pt);lp.is_label=false}else lp.is_label=true;
    out.push({uid:'tx_'+e.uid+'_'+r+'_'+c+'_t',type:'textlabel',x,y,w,h,rot:0,locked:false,p:lp})}))});
  return out};
 const wrapX=fn=>function(){const o=S.els;if(!o.some(x=>x.type==='table'))return fn.apply(this,arguments);S.els=window.tblExpand(o);try{return fn.apply(this,arguments)}finally{S.els=o}};
 buildLayout=wrapX(buildLayout);
 window.jsonPayload=wrapX(window.jsonPayload);

 /* ---- v1.77: Open - loose Color Rectangle + Text Label cells named <Table>_rRcC_rect / _lbl (files saved without the table definition, native JSON, IBMS) are grouped back into ONE Table ---- */
 window.cellsToTables=function(){
  const RE=/^(.*)_r(\d+)c(\d+)_(rect|lbl)$/,groups=new Map();
  S.els.forEach(e=>{if(!e||!e.p||e.type==='table')return;const m=RE.exec(String(e.p.id||''));if(!m)return;
   if(!((m[4]==='rect'&&e.type==='multistaterectangle')||(m[4]==='lbl'&&e.type==='textlabel')))return;
   if(!groups.has(m[1]))groups.set(m[1],{rects:[],lbl:new Map(),all:[]});const g=groups.get(m[1]);g.all.push(e);
   if(m[4]==='rect')g.rects.push({e,r:+m[2],c:+m[3]});else g.lbl.set(m[2]+'_'+m[3],e)});
  let made=0;
  groups.forEach((g,prefix)=>{if(g.rects.length<1)return;
   const bt=Math.max(0,+g.rects[0].e.p.border_thickness||0);
   const cl=v=>{v.sort((a,b)=>a-b);const o=[];v.forEach(x=>{if(!o.length||x-o[o.length-1]>6)o.push(x)});return o};
   const xs=cl(g.rects.flatMap(q=>[q.e.x,q.e.x+q.e.w-bt])),ys=cl(g.rects.flatMap(q=>[q.e.y,q.e.y+q.e.h-bt]));
   if(xs.length<2||ys.length<2)return;
   const idx=(a,v)=>{let b=0,d=1e9;a.forEach((x,i)=>{const t=Math.abs(x-v);if(t<d){d=t;b=i}});return b};
   const cols=xs.slice(1).map((x,i)=>x-xs[i]),rows=ys.slice(1).map((y,i)=>y-ys[i]),R=rows.length,C=cols.length;
   const p=defaults('table');tblInit(p,R,C);p.id=prefix;p.tcols=cols;p.trows=rows;
   p.tcells=Array.from({length:R},()=>Array.from({length:C},()=>({v:'',hid:true})));
   p.header_row=false;p.zebra=false;p.border_thickness=bt;p.show_grid=bt>0;p.border_color=g.rects[0].e.p.border_color||p.border_color;
   p.rect_corner_radius=+g.rects[0].e.p.corner_radius||0;
   const L0=[...g.lbl.values()][0];if(L0){p.fontfamily=L0.p.fontfamily||p.fontfamily;p.cell_padding=+L0.p.margin||0}
   g.rects.forEach(q=>{const e=q.e,c0=idx(xs,e.x),c1=Math.max(c0+1,idx(xs,e.x+e.w-bt)),r0=idx(ys,e.y),r1=Math.max(r0+1,idx(ys,e.y+e.h-bt));
    const cell={v:''};if(e.p.color1)cell.bg=e.p.color1;if(r1-r0>1)cell.rs=r1-r0;if(c1-c0>1)cell.cs=c1-c0;
    const lb=g.lbl.get(q.r+'_'+q.c);
    if(lb){const lp=lb.p;if(lp.fontcolor)cell.c=lp.fontcolor;if(+lp.fontsize)cell.fs=+lp.fontsize;if(lp.textalign)cell.al=lp.textalign;
     const fs=String(lp.fontstyle||'');if(/B/.test(fs))cell.b=true;if(/I/.test(fs))cell.i=true;if(/U/.test(fs))cell.u=true;
     if(lp.property&&ptParseRaw(lp.property).length)cell.pt=ptParseRaw(lp.property)[0];else cell.v=String(lp.text==null?'':lp.text)}
    const rp=ptParseRaw(e.p.property)[0];if(rp){cell.rpt=rp;const dt=Array.isArray(e.p.digitaltransform)?e.p.digitaltransform:(e.p.digitaltransform&&Array.isArray(e.p.digitaltransform.values)?e.p.digitaltransform.values.map(v=>{const o={state:v.value};(v.properties||[]).forEach(q2=>{o[q2.name]=q2.value});return o}):[]);
     cell.rst=dt.filter(x=>x&&x.state!==undefined&&x.state!==''&&x.color1).map(x=>({state:String(x.state),color:x.color1}))}
    for(let r=r0;r<r1&&r<R;r++)for(let c=c0;c<c1&&c<C;c++)if(r!==r0||c!==c0)p.tcells[r][c]={v:'',hid:true};
    p.tcells[r0][c0]=cell});
   const te={uid:'u'+uidn++,type:'table',x:xs[0],y:ys[0],w:cols.reduce((a,b)=>a+b,0),h:rows.reduce((a,b)=>a+b,0),rot:0,locked:false,p};
   const drop=new Set(g.all);let placed=false,out=[];S.els.forEach(e=>{if(drop.has(e)){if(!placed){out.push(te);placed=true}}else out.push(e)});S.els=out;made++});
  return made};
 {const _lr=loadRtpage;loadRtpage=async function(){const r=await _lr.apply(this,arguments);try{if(window.cellsToTables()){hist=[];hi=-1;commit();refresh();if(window.__markClean)window.__markClean()}}catch(x){dbg(x)}return r}}
 {const _lj=window.loadJSON;window.loadJSON=function(){const r=_lj.apply(this,arguments);const fin=()=>{try{if(window.cellsToTables()){hist=[];hi=-1;commit();refresh()}}catch(x){dbg(x)}};if(r&&typeof r.then==='function')return r.then(v=>{fin();return v});fin();return r}}

 /* ---- v1.77: Open - rebuild a Table from its exported grid of Color Rectangle + Text Label cells (files that carry no saved table definition) ---- */
 window.tblCollapse=function(els){
  if(!Array.isArray(els))return els;
  const RX=/^(.+)_r(\d+)c(\d+)_(rect|lbl)$/,grp=new Map();
  els.forEach(e=>{if(!(e&&e.p&&(e.type==='multistaterectangle'||e.type==='textlabel')))return;const m=RX.exec(String(e.p.id||''));if(!m)return;
   if((e.type==='multistaterectangle')!==(m[4]==='rect'))return;
   let g=grp.get(m[1]);if(!g){g={rect:new Map(),lbl:new Map(),all:[]};grp.set(m[1],g)}
   g[m[4]].set((+m[2]-1)+','+(+m[3]-1),e);g.all.push(e)});
  const drop=new Set(),ins=new Map();
  grp.forEach((g,base)=>{
   if(!g.rect.size)return;
   const cells=[...g.rect.entries()].map(([k,e])=>{const[r,c]=k.split(',').map(Number);return{r,c,e}});
   if(cells.some(o=>String(o.e.p.property||'').trim()||(Array.isArray(o.e.p.digitaltransform)&&o.e.p.digitaltransform.length)||(o.e.p.digitaltransform&&typeof o.e.p.digitaltransform==='object'&&!Array.isArray(o.e.p.digitaltransform))))return;
   if([...g.lbl.values()].some(l=>String(l.p.property||'').trim()))return;
   const R=Math.max(...cells.map(o=>o.r))+1,C=Math.max(...cells.map(o=>o.c))+1;if(R*C>4000)return;
   const bt=+cells[0].e.p.border_thickness||0,colX=[],rowY=[];
   for(let c=0;c<C;c++){const xs=cells.filter(o=>o.c===c).map(o=>o.e.x);colX[c]=xs.length?Math.min(...xs):(c?colX[c-1]+90:0)}
   for(let r=0;r<R;r++){const ys=cells.filter(o=>o.r===r).map(o=>o.e.y);rowY[r]=ys.length?Math.min(...ys):(r?rowY[r-1]+28:0)}
   const x0=Math.min(...colX),y0=Math.min(...rowY);
   const cellW=o=>Math.max(1,o.e.w-bt),cellH=o=>Math.max(1,o.e.h-bt);
   const spanC=o=>{let n=0;for(let k=o.c;k<C;k++){if(colX[k]<o.e.x+cellW(o)-0.5)n++;else break}return Math.max(1,n)};
   const spanR=o=>{let n=0;for(let k=o.r;k<R;k++){if(rowY[k]<o.e.y+cellH(o)-0.5)n++;else break}return Math.max(1,n)};
   const tcols=[],trows=[];
   for(let c=0;c<C;c++){const o=cells.find(q=>q.c===c&&spanC(q)===1);tcols[c]=c<C-1?Math.max(10,Math.round(colX[c+1]-colX[c])):Math.max(10,Math.round(o?cellW(o):(cells.find(q=>q.c===c)?cellW(cells.find(q=>q.c===c)):90)))}
   for(let r=0;r<R;r++){const o=cells.find(q=>q.r===r&&spanR(q)===1);trows[r]=r<R-1?Math.max(10,Math.round(rowY[r+1]-rowY[r])):Math.max(10,Math.round(o?cellH(o):28))}
   const tc=Array.from({length:R},()=>Array.from({length:C},()=>({v:''})));
   cells.forEach(o=>{const cell=tc[o.r][o.c],rp=o.e.p,l=g.lbl.get(o.r+','+o.c),cs=spanC(o),rs=spanR(o);
    if(cs>1)cell.cs=cs;if(rs>1)cell.rs=rs;
    for(let a=0;a<rs;a++)for(let b=0;b<cs;b++)if(a||b){const t=tc[o.r+a]&&tc[o.r+a][o.c+b];if(t)t.hid=true}
    cell.bg=rp.color1||'#ffffff';
    if(l){const lp=l.p;cell.v=String(lp.text==null?'':lp.text);if(lp.fontcolor)cell.c=lp.fontcolor;if(lp.fontsize)cell.fs=+lp.fontsize;if(lp.textalign)cell.al=lp.textalign;
     const st=String(lp.fontstyle||'');if(/B/.test(st)||/bold/i.test(st))cell.b=true;if(/I/.test(st)||/italic/i.test(st))cell.i=true;if(/U/.test(st)||/underline/i.test(st))cell.u=true}});
   const r0=cells[0].e.p,l0=[...g.lbl.values()][0],tp=Object.assign(defaults('table'),{id:base,header_row:false,zebra:false,back_color:'#ffffff',
    border_color:r0.border_color||'#94a3b8',border_thickness:bt,show_grid:bt>0,cell_padding:l0&&l0.p.margin!==undefined&&l0.p.margin!==''?+l0.p.margin:6,
    rect_corner_radius:+r0.corner_radius||0,rect_opacity:(r0.opacity===undefined||r0.opacity==='')?100:+r0.opacity});
   if(l0){if(l0.p.fontfamily)tp.fontfamily=l0.p.fontfamily;if(l0.p.fontsize)tp.fontsize=+l0.p.fontsize;if(l0.p.fontcolor)tp.fontcolor=l0.p.fontcolor}
   tp.tcols=tcols;tp.trows=trows;tp.tcells=tc;
   const te={uid:'u'+uidn++,type:'table',x:Math.round(x0),y:Math.round(y0),w:tcols.reduce((a,b)=>a+b,0),h:trows.reduce((a,b)=>a+b,0),rot:0,locked:false,p:tp};
   g.all.forEach(e=>drop.add(e));ins.set(g.all.reduce((m,e)=>Math.min(m,els.indexOf(e)),1e9),te)});
  if(!drop.size)return els;
  const out=[];els.forEach((e,i)=>{if(ins.has(i))out.push(ins.get(i));if(!drop.has(e))out.push(e)});
  return out};
 {const _fl2=finishLoad;finishLoad=function(){try{if(!window.__inRtpage)S.els=window.tblCollapse(S.els)}catch(x){}return _fl2.apply(this,arguments)};window.finishLoad=finishLoad}

 /* ---- v1.69: Box Shadow -> real Color Rectangle behind the cell (IBMS web ignores shadow_* properties) ---- */
 const SH_TYPES={multistaterectangle:1,multistateellipse:1,multistatetriangle:1};
 window.shadowExpand=function(els){const out=[];
  els.forEach(e=>{
   if(!(e&&e.p&&SH_TYPES[e.type]&&isOn(e.p.shadow_enabled))){out.push(e);return}
   const p=e.p,rad=(+e.rot||0)*Math.PI/180,dx0=+p.shadow_x||0,dy0=+p.shadow_y||0,
    dx=dx0*Math.cos(rad)-dy0*Math.sin(rad),dy=dx0*Math.sin(rad)+dy0*Math.cos(rad),
    blur=Math.max(0,+p.shadow_blur||0),
    op=(p.opacity===undefined||p.opacity==='')?100:+p.opacity,col=p.shadow_color||'#000000',base=String(p.id||'cell'),
    cr=(+p.corner_radius||0);
   const mk=(suffix,grow,opac)=>{
    const sp=Object.assign(defaults(e.type),{id:base+suffix,color1:col,color2:'',colorstyle:'solid',angle:0,opacity:Math.max(1,Math.round(opac)),
     border_thickness:0,border_color:col,corner_radius:e.type==='multistaterectangle'?cr:0,shadow_enabled:false,digitaltransform:[]});
    sp.property='';
    const gw=Math.max(1,Math.round(e.w+2*grow)),gh=Math.max(1,Math.round(e.h+2*grow));
    return{uid:'sh_'+e.uid+suffix,type:e.type,x:Math.round(e.x+dx+(e.w-gw)/2),y:Math.round(e.y+dy+(e.h-gh)/2),w:gw,h:gh,rot:e.rot||0,locked:false,p:sp}};
   /* soft edge: n stacked layers from +blur/2 (outer, faint) to -blur/2 (inner, solid); layer i has alpha 1/(n-i) so coverage rises evenly = no visible bands */
   const n=blur>0?Math.min(8,Math.max(4,Math.round(blur/1.5))):1;
   for(let i=0;i<n;i++){const g=n>1?blur/2-i*blur/(n-1):0;out.push(mk(i==n-1?'_shadow':'_shadow_h'+(n-1-i),g,op/(n-i)))}
   out.push(Object.assign({},e,{p:Object.assign({},e.p,{shadow_enabled:false})}));
  });
  return out};
 const wrapSh=fn=>function(){const o=S.els;if(!o.some(x=>x&&x.p&&SH_TYPES[x.type]&&isOn(x.p.shadow_enabled)))return fn.apply(this,arguments);S.els=window.shadowExpand(o);try{return fn.apply(this,arguments)}finally{S.els=o}};
 buildLayout=wrapSh(buildLayout);
 window.jsonPayload=wrapSh(window.jsonPayload);

 /* ---- v1.74: on Open, the exported shadow layers are merged back into the shape (Box Shadow property restored) ---- */
 window.shadowCollapse=function(els){
  if(!Array.isArray(els))return els;
  const RX=/^(.+)_shadow(?:_h\d+)?$/,idOf=e=>e&&e.p&&e.p.id!=null?String(e.p.id):'',byId=new Map(),lay=new Map(),drop=new Set();
  els.forEach(e=>{if(e&&e.p&&SH_TYPES[e.type]&&idOf(e)&&!RX.test(idOf(e)))byId.set(idOf(e),e)});
  els.forEach(e=>{if(!(e&&e.p&&SH_TYPES[e.type]))return;const m=RX.exec(idOf(e));if(!m)return;const par=byId.get(m[1]);if(!par||par.type!==e.type)return;
   drop.add(e);if(!lay.has(par))lay.set(par,[]);lay.get(par).push(e)});
  if(!drop.size)return els;
  lay.forEach((L,par)=>{const p=par.p,miss=k=>p[k]===undefined||p[k]===null||p[k]==='';
   const inner=L.find(x=>/_shadow$/.test(idOf(x)))||L[L.length-1];
   if(miss('shadow_color')&&inner.p.color1)p.shadow_color=inner.p.color1;
   if(miss('shadow_x')||miss('shadow_y')){const rad=(+par.rot||0)*Math.PI/180,dx=(inner.x+inner.w/2)-(par.x+par.w/2),dy=(inner.y+inner.h/2)-(par.y+par.h/2);
    if(miss('shadow_x'))p.shadow_x=Math.round(dx*Math.cos(rad)+dy*Math.sin(rad));if(miss('shadow_y'))p.shadow_y=Math.round(-dx*Math.sin(rad)+dy*Math.cos(rad))}
   if(miss('shadow_blur'))p.shadow_blur=L.length>1?Math.max(0,Math.round(Math.max(...L.map(x=>x.w))-par.w)):0;
   p.shadow_enabled=true});
  return els.filter(e=>!drop.has(e))};
 /* every open path (.rtpage, editor JSON, native IBMS JSON) ends in finishLoad, so merge the shadow layers there */
 {const _fl=finishLoad;finishLoad=function(){try{S.els=window.shadowCollapse(S.els)}catch(x){}return _fl.apply(this,arguments)};window.finishLoad=finishLoad}

 /* ---- Preview: the table cell takes the Color Rectangle state colour of its point ---- */
 function rectColor(cell){if(!(preview&&SIM.running)||!cell||!cell.rpt||!cell.rst||!cell.rst.length)return'';
  const v=String(simValue(cell.rpt)),m=cell.rst.find(s=>s&&String(s.state)===v&&s.color);return m?m.color:''}
 const _tH=tableHTML;
 tableHTML=function(e,edit){const h=_tH(e,edit);if(!(preview&&SIM.running))return h;const T=e.p.tcells;
  return h.replace(/<td data-r="(\d+)" data-c="(\d+)"([^>]*?) style="([^"]*)"/g,(m,r,c,mid,st)=>{const col=rectColor(T[r]&&T[r][c]);return col?`<td data-r="${r}" data-c="${c}"${mid} style="${st};background:${esc(col)}"`:m})};

 /* ---- Properties panel: Color Rectangle section for the selected table cell ---- */
 const curCell=()=>{const e=RT.tedit?byUid(RT.tedit):null;if(!e||e.type!=='table'||!RT.tsel)return null;const c=e.p.tcells[RT.tsel.ar]&&e.p.tcells[RT.tsel.ar][RT.tsel.ac];return c?{e,c}:null};
 const _tU=tableUI;
 tableUI=function(e){let h=_tU(e);const k=RT.tedit==e.uid&&RT.tsel?e.p.tcells[RT.tsel.ar][RT.tsel.ac]:null;
  h+=`<div class="sec" style="margin-top:8px">Cell colour (Color Rectangle)</div>`;
  if(!k)return h+`<div style="color:var(--mute);font-size:12px">Double-click the table and select a cell. On export every table cell becomes a Color Rectangle + Text Label.</div>`;
  const st=Array.isArray(k.rst)?k.rst:[];
  return h+`<div class="f"><label>Colour point</label><span class="cw"><input type="text" readonly value="${esc(k.rpt?k.rpt.name+' ('+(k.rpt.type||'')+')':'(not bound)')}"><button class="b mini" data-tx="rpt">…</button><button class="b mini" data-tx="rptx">×</button></span></div>
  ${st.map((s,i)=>`<div class="cw"><input type="text" data-txs="state" data-i="${i}" value="${esc(s.state)}" placeholder="State" style="width:60px"><input type="color" data-txs="color" data-i="${i}" value="${esc(/^#[0-9a-f]{6}$/i.test(s.color||'')?s.color:'#22c55e')}"><button class="b mini" data-tx="sdel" data-i="${i}">×</button></div>`).join('')}
  <div class="cw"><button class="b mini" data-tx="sadd">+ State colour</button><button class="b mini" data-tx="scopy" title="Copy these state colours to all selected cells">Copy to selection</button></div>
  <div style="color:var(--mute);font-size:12px;margin-top:4px">Default colour = Fill colour (Table tab). States: 0/1 for digital, value for multistate.</div>`};
 const pane=document.getElementById('pane');
 pane.addEventListener('click',ev=>{const b=ev.target.closest('[data-tx]');if(!b)return;const cc=curCell();if(!cc)return;const{e,c}=cc,a=b.dataset.tx,i=+b.dataset.i;
  const done=()=>{commit();renderCanvas();renderPane()};
  if(a==='rpt'){pickPoints({},pt=>{if(pt)c.rpt=pt;else delete c.rpt;done()});return}
  if(a==='rptx'){delete c.rpt;done();return}
  if(a==='sadd'){c.rst=c.rst||[];const n=c.rst.length;c.rst.push({state:String(n),color:['#94a3b8','#22c55e','#ef4444','#f59e0b','#3b82f6'][n%5]});done();return}
  if(a==='sdel'){c.rst.splice(i,1);done();return}
  if(a==='scopy'){const R=tr();if(!R)return;const src=JSON.stringify(c.rst||[]);eachSel(e,x=>{if(x!==c)x.rst=JSON.parse(src)});done();return}});
 pane.addEventListener('change',ev=>{const t=ev.target;if(!t.dataset||!t.dataset.txs)return;const cc=curCell();if(!cc)return;const s=cc.c.rst&&cc.c.rst[+t.dataset.i];if(!s)return;
  if(t.dataset.txs==='state')s.state=t.value.trim();else s.color=t.value;commit();renderCanvas();renderPane()});
 try{refresh()}catch(x){}
})();



/* ---- next script block ---- */
;

/* ===== v1.65: Toolbox "Table" now builds a real grid of Color Rectangle + Text Label cells ===== */
(function(){
 'use strict';
 window.addRectTable=function(x,y,rows,cols,cw,rh){rows=rows||5;cols=cols||4;cw=cw||110;rh=rh||32;
  const W=cols*cw,H=rows*rh,x0=Math.max(0,gs(x-W/2)),y0=Math.max(0,gs(y-H/2)),bt=1,gp=0,BC='#000000';/* v1.84: cell gap 0 + a 1px black border on every cell. Neighbouring cells overlap by exactly the border thickness, so each shared edge is ONE line of the same width as the outer edge */
  let n=1;const used=new Set(S.els.map(e=>e.p.id));while(used.has('Table'+n+'_r1c1_rect'))n++;
  const col=i=>{let s='',k=i+1;while(k>0){s=String.fromCharCode(65+(k-1)%26)+s;k=Math.floor((k-1)/26)}return s};
  const added=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const tag='Table'+n+'_r'+(r+1)+'c'+(c+1),hd=r===0;
   const rc=mkEl('multistaterectangle',0,0);rc.x=x0+c*cw;rc.y=y0+r*rh;rc.w=cw-gp+Math.max(bt,1);rc.h=rh-gp+Math.max(bt,1);
   Object.assign(rc.p,{id:tag+'_rect',color1:hd?'#1e40af':'#ffffff',color2:'',border_color:BC,border_thickness:bt,corner_radius:0,opacity:100});
   rc.p.digitaltransform=[{state:'',_nodata:true,color1:hd?'#1e40af':'#ffffff'}];
   const tl=mkEl('textlabel',0,0);tl.x=x0+c*cw;tl.y=y0+r*rh;tl.w=cw-gp;tl.h=rh-gp;
   Object.assign(tl.p,{id:tag+'_lbl',text:hd?'Column '+col(c):'Text',fontsize:13,fontcolor:hd?'#ffffff':'#111827',textalign:'Center',margin:8,has_border:false,is_label:hd,nodatatext:''});
   if(hd)tl.p.fontstyle='B';
   added.push(rc,tl)}
  added.forEach(e=>S.els.push(e));sel=added.map(e=>e.uid);commit();refresh();return added};
 const _add=addEl;
 try{refresh()}catch(e){}
})();



/* ---- next script block ---- */
;

/* ===== v1.66: "Table cells" tab - arrange a Color Rectangle + Text Label table as one group ===== */
(function(){
 'use strict';
 const RE=/^(.*)_r(\d+)c(\d+)_(rect|lbl)$/;
 /* v1.83: one-sided borders are thin Color Rectangles named <Table>_rRcC_bl / _bt / _br / _bb (left, top, right, bottom) */
 const LRE=/^(.*)_r(\d+)c(\d+)_b(f?[ltrb]|fa|x\d+)$/;
 function mkLine(color){const e=mkEl('multistaterectangle',0,0);Object.assign(e.p,{color1:color,color2:'',colorstyle:'solid',angle:0,corner_radius:0,opacity:100,border_thickness:0});
  e.p.digitaltransform=[{state:'',_nodata:true,color1:color}];return e}
 /* v1.80: the content layer (_lbl) of a table cell may be any of these types (Replace type) */
 const TBLT=new Set(['textlabel','analogtext','digitaltext','digitalimage','digitalanimation','togglebutton','navigationbutton','valuecommand','selectioncommand']);
 const selPrefix=()=>{for(const u of sel){const e=byUid(u);if(!e)continue;const m=RE.exec(e.p.id||'');if(m&&((m[4]==='rect'&&e.type==='multistaterectangle')||(m[4]==='lbl'&&TBLT.has(e.type))))return m[1]}return null};
 window.gtOn=()=>!preview&&selPrefix()!==null;
 function model(prefix){const rects=[],lb=new Map(),ln=new Map();
  S.els.forEach(e=>{const id=e.p.id||'',m=RE.exec(id);
   if(m){if(m[1]!==prefix)return;if(m[4]==='rect'&&e.type==='multistaterectangle')rects.push(e);else if(m[4]==='lbl'&&TBLT.has(e.type))lb.set('r'+m[2]+'c'+m[3],e);return}
   const q=LRE.exec(id);if(q&&q[1]===prefix&&(e.type==='multistaterectangle'||e.type==='rectangleframe')){const key='r'+q[2]+'c'+q[3];let o=ln.get(key);if(!o){o={};ln.set(key,o)}
    o[q[4]]={e,t:Math.max(1,Math.round(q[4]==='fa'?+e.p.border_thickness||1:(/^f?[lr]$/.test(q[4]))?e.w:e.h))}}});
  if(!rects.length)return null;
  const bo=r=>Math.max(0,+r.p.border_thickness||0),ex=r=>Math.max(bo(r),1),bt=bo(rects[0]);
  const cl=v=>{v.sort((a,b)=>a-b);const o=[];v.forEach(x=>{if(!o.length||x-o[o.length-1]>12)o.push(x)});return o};
  const idx=(a,v)=>{let b=0,d=1e9;a.forEach((x,i)=>{const t=Math.abs(x-v);if(t<d){d=t;b=i}});return b};
  /* v1.83: gap between neighbouring cells = distance from a cell's right / bottom edge to the next cell's start (most common value) */
  const sx0=cl(rects.map(r=>r.x)),sy0=cl(rects.map(r=>r.y)),near=(a,v)=>{let b=null;a.forEach(q=>{if(q>v-.5&&(b===null||q<b))b=q});return b},gc={};
  rects.forEach(r=>{const e1=r.x+r.w-ex(r),e2=r.y+r.h-ex(r),a=near(sx0,e1),b=near(sy0,e2);[a===null?null:a-e1,b===null?null:b-e2].forEach(g=>{if(g!==null&&g>=0&&g<=8){g=Math.round(g);gc[g]=(gc[g]||0)+1}})});
  let gap=0,gn=gc[0]||0;Object.keys(gc).forEach(g=>{if(gc[g]>gn){gn=gc[g];gap=+g}});
  const xs=cl(rects.flatMap(r=>[r.x,r.x+r.w-ex(r)+gap])),ys=cl(rects.flatMap(r=>[r.y,r.y+r.h-ex(r)+gap]));
  if(xs.length<2||ys.length<2)return null;
  const cells=rects.map(r=>{const m=RE.exec(r.p.id),b=ex(r),c=idx(xs,r.x),c2=idx(xs,r.x+r.w-b+gap),rr=idx(ys,r.y),r2=idx(ys,r.y+r.h-b+gap);
   const lbl=lb.get('r'+m[2]+'c'+m[3])||null;
    /* inset of the content cell inside its Color Rectangle (null = fills it); kept when rows / columns change */
    let ins=lbl?{l:Math.round(lbl.x-r.x),t:Math.round(lbl.y-r.y),r:Math.round((r.x+r.w-b)-(lbl.x+lbl.w)),b:Math.round((r.y+r.h-b)-(lbl.y+lbl.h))}:null;
    if(ins&&Math.abs(ins.l)<=2&&Math.abs(ins.t)<=2&&Math.abs(ins.r)<=2&&Math.abs(ins.b)<=2)ins=null;
    return{r:rr,c,rs:Math.max(1,r2-rr),cs:Math.max(1,c2-c),rect:r,lbl,ins,bt:bo(r),lines:ln.get('r'+m[2]+'c'+m[3])||{}}});
  return{prefix,bt,gap,x0:xs[0],y0:ys[0],cols:xs.slice(1).map((x,i)=>x-xs[i]),rows:ys.slice(1).map((y,i)=>y-ys[i]),cells}}
 const cover=M=>{const g=Array.from({length:M.rows.length},()=>Array(M.cols.length).fill(null));
  M.cells.forEach(k=>{for(let i=k.r;i<k.r+k.rs&&i<g.length;i++)for(let j=k.c;j<k.c+k.cs&&j<g[0].length;j++)g[i][j]=k});return g};
 const selCells=M=>M.cells.filter(k=>sel.includes(k.rect.uid)||(k.lbl&&sel.includes(k.lbl.uid)));
 function range(M){const L=selCells(M);if(!L.length)return null;
  return{r1:Math.min(...L.map(k=>k.r)),r2:Math.max(...L.map(k=>k.r+k.rs-1)),c1:Math.min(...L.map(k=>k.c)),c2:Math.max(...L.map(k=>k.c+k.cs-1))}}
 function newCell(r,c,tmpl){const rect=mkEl('multistaterectangle',0,0),lbl=mkEl('textlabel',0,0);
  if(tmpl){const rp={...tmpl.rect.p};delete rp.id;delete rp.property;Object.assign(rect.p,rp);
   rect.p.digitaltransform=[{state:'',_nodata:true,color1:tmpl.rect.p.color1}];
   if(tmpl.lbl){const lp={...tmpl.lbl.p};['id','property','text'].forEach(k=>delete lp[k]);Object.assign(lbl.p,lp)}}
  lbl.p.text='';lbl.p.is_label=r===0;const nk={r,c,rs:1,cs:1,rect,lbl,lines:{}};
  if(tmpl){nk.bt=tmpl.bt;Object.keys(tmpl.lines||{}).filter(sd=>sd[0]!=='f').forEach(sd=>{const o=tmpl.lines[sd],e=mkLine(o.e.p.color1);nk.lines[sd]={e,t:o.t}})}
  return nk}
 /* Table Radius: a Color Rectangle has ONE radius for all 4 corners, so the 3 inner corners of each table corner cell are squared off with small fillers (plus their border edges) */
 function squareInner(M,k,R){const old=k.lines||{},lines={},have=[],out=[];
  Object.keys(old).forEach(key=>{if(key[0]==='x')have.push(old[key].e);else lines[key]=old[key]});k.lines=lines;
  const top=k.r===0,bot=k.r+k.rs===M.rows.length,lf=k.c===0,rt=k.c+k.cs===M.cols.length;
  if(!R||!((top||bot)&&(lf||rt)))return out;
  const b=k.rect,p=b.p,bw=+p.border_thickness||0;
  /* the drawn corner is min(R, half width) wide and min(R, half height) tall, so fillers follow both */
  const fw=Math.ceil(Math.min(R+bw,b.w/2)),fh=Math.ceil(Math.min(R+bw,b.h/2));
  const add=(x,y,w,h,color)=>{const e=have[out.length]||mkLine(color);Object.assign(e,{x,y,w,h});
   Object.assign(e.p,{id:M.prefix+'_r'+(k.r+1)+'c'+(k.c+1)+'_bx'+(out.length+1),color1:color,border_color:color,border_thickness:0,corner_radius:0,opacity:p.opacity});
   lines['x'+(out.length+1)]={e,t:1};out.push(e)};
  /* no piece has a border of its own: a border-coloured square first, then the cell colour inset from the two table edges (no thin line pieces) */
  [[top&&lf,0,0],[top&&rt,1,0],[bot&&lf,0,1],[bot&&rt,1,1]].forEach(([round,right,low])=>{if(round)return;
   const x=right?b.x+b.w-fw:b.x,y=low?b.y+b.h-fh:b.y;
   if(!bw)return add(x,y,fw,fh,p.color1);
   add(x,y,fw,fh,p.border_color);
   add(right?x-1:x+bw,low?y-1:y+bw,fw-bw+1,fh-bw+1,p.color1)});
  return out}
 function emit(M,removed){const X=[0],Y=[0];M.cols.forEach(w=>X.push(X[X.length-1]+w));M.rows.forEach(h=>Y.push(Y[Y.length-1]+h));
  const live=new Set(),TR=tableRadius(M);
  /* table frame: M.frame when just edited, else read back from the existing pieces */
  let F=M.frame||null,old=null;
  M.cells.forEach(k=>['fa','fl','ft','fr','fb'].forEach(d=>{const o=(k.lines||{})[d];if(!o)return;if(!F)F={t:o.t,color:o.e.p.border_color||o.e.p.color1};if(d==='fa'&&!old)old=o.e;delete k.lines[d]}));
  if(F&&F.t>0){M.x0=Math.max(M.x0,F.t);M.y0=Math.max(M.y0,F.t)}
  const n0=M.rows.length-1,c0=M.cols.length-1,
   FR=Math.max(0,Math.min(Math.max(0,...cornerCells(M).map(radiusOf)),Math.floor(Math.min(M.rows[0],M.rows[n0],M.cols[0],M.cols[c0])/2)));
  /* with a Table Radius the outer border must run all the way round: corner cells take the table's border */
  /* each corner cell follows the border of the OTHER cells of its own section (header row / body rows), so a header and a body with different borders never leave thicker / thinner stubs at the corners */
  if(TR){const C=new Set(cornerCells(M)),th=k=>k.bt==null?+k.rect.p.border_thickness||0:k.bt,rest=M.cells.filter(k=>!C.has(k)),
   refOf=k=>{const hd=k.r===0,same=rest.filter(q=>(q.r===0)===hd);if(!same.length)return null;return same.sort((a,b)=>th(b)-th(a))[0]};
   C.forEach(k=>{const ref=refOf(k);if(!ref)return;const t=th(ref);
    if(t){if(th(k)!==t)k.ins=null;k.bt=t;k.rect.p.border_color=ref.rect.p.border_color}
    else if(th(k)){k.ins=null;k.bt=0;k.rect.p.border_color=ref.rect.p.border_color}})}
  M.cells.forEach(k=>{const g0=Math.max(0,M.gap||0),x=Math.round(M.x0+X[k.c]),y=Math.round(M.y0+Y[k.r]),w=Math.max(2,Math.round(M.x0+X[k.c+k.cs])-x-g0),h=Math.max(2,Math.round(M.y0+Y[k.r+k.rs])-y-g0),tag=M.prefix+'_r'+(k.r+1)+'c'+(k.c+1),kb=(k.bt==null?M.bt:k.bt),ext=Math.max(kb,1);
   Object.assign(k.rect,{x,y,w:w+ext,h:h+ext});k.rect.p.id=tag+'_rect';k.rect.p.border_thickness=kb;
   if(k.lbl){const q=k.ins;Object.assign(k.lbl,q?{x:x+q.l,y:y+q.t,w:Math.max(1,w-q.l-q.r),h:Math.max(1,h-q.t-q.b)}:{x,y,w,h});k.lbl.p.id=tag+'_lbl';if(!k.lbl.p.property&&k.lbl.p.nodatatext==='No Data')k.lbl.p.nodatatext=''}
   Object.keys(k.lines||{}).filter(sd=>sd[0]!=='x'&&sd[0]!=='f').forEach(sd=>{const o=k.lines[sd],t=o.t,lw=w+(!kb&&(!g0||k.c+k.cs===M.cols.length)?ext:0),lh=h+(!kb&&(!g0||k.r+k.rs===M.rows.length)?ext:0),g=sd==='l'?{x,y,w:t,h:lh}:sd==='r'?{x:x+lw-t,y,w:t,h:lh}:sd==='t'?{x,y,w:lw,h:t}:{x,y:y+lh-t,w:lw,h:t};/* v1.83: the line stays INSIDE its cell (thickness grows inward), no overhang */
    if(FR&&(sd==='t'||sd==='b')&&(sd==='t'?k.r===0:k.r+k.rs===M.rows.length)){const cut=FR;
     if(k.c===0){g.x+=cut;g.w-=cut}if(k.c+k.cs===M.cols.length)g.w-=cut}
    if(FR&&(sd==='l'||sd==='r')&&(sd==='l'?k.c===0:k.c+k.cs===M.cols.length)){const cut=FR;
     if(k.r===0){g.y+=cut;g.h-=cut}if(k.r+k.rs===M.rows.length)g.h-=cut}
    Object.assign(o.e,g);o.e.p.id=tag+'_b'+sd;o.e.p.border_thickness=0;live.add(o.e)});
   if(F&&F.t>0&&k.r===0&&k.c===0){const t=F.t,e=old&&old.type==='multistaterectangle'?old:mkLine(F.color),end=Math.max(kb,1)-Math.max(0,M.gap||0);
    /* the frame is one rounded Color Rectangle BEHIND the cells, t px larger on every side: only that ring stays visible */
    Object.assign(e,{x:x-t,y:y-t,w:Math.round(M.x0+X[M.cols.length])-x+end+2*t,h:Math.round(M.y0+Y[M.rows.length])-y+end+2*t});
    Object.assign(e.p,{id:tag+'_bfa',color1:F.color,border_color:F.color,border_thickness:t,corner_radius:FR?Math.round(FR+t/2):0,opacity:100});
    e.p.digitaltransform=[{state:'',_nodata:true,color1:F.color}];k.lines.fa={e,t};live.add(e)}
   const sec=M.cells.filter(q=>(q.r===0)===(k.r===0)),kr=cornerCells(M).includes(k)&&!(sec.length>cornerCells(M).filter(q=>(q.r===0)===(k.r===0)).length&&sec.every(q=>radiusOf(q)))?radiusOf(k):0;
   const fx=squareInner(M,k,kr);fx.forEach(e=>live.add(e));
   [k.rect,k.lbl,...Object.values(k.lines||{}).map(o=>o.e)].forEach(e=>{if(e&&!S.els.includes(e))S.els.push(e)});
   /* fillers sit directly above their Color Rectangle, below border lines and text */
   fx.forEach(e=>S.els.splice(S.els.indexOf(e),1));S.els.splice(S.els.indexOf(k.rect)+1,0,...fx)});
  /* side lines go above every cell of the table, so a neighbour cell never covers the 1px overlap (no seams between cells) */
  const top=[false,true].flatMap(fr=>M.cells.flatMap(k=>Object.keys(k.lines||{}).filter(sd=>sd[0]!=='x'&&sd!=='fa'&&(sd[0]==='f')===fr).map(sd=>k.lines[sd].e)));
  if(top.length){top.forEach(e=>{const i=S.els.indexOf(e);if(i>=0)S.els.splice(i,1)});
   const own=new Set(M.cells.flatMap(k=>[k.rect,k.lbl]));let at=0;S.els.forEach((e,i)=>{if(own.has(e))at=i+1});S.els.splice(at,0,...top)}
  {const fe=M.cells.map(k=>k.lines&&k.lines.fa&&k.lines.fa.e).find(Boolean);
   if(fe){S.els.splice(S.els.indexOf(fe),1);const own=new Set(M.cells.flatMap(k=>[k.rect,k.lbl]));S.els.splice(S.els.findIndex(e=>own.has(e)),0,fe)}}
  (removed||[]).forEach(e=>{const i=S.els.indexOf(e);if(i>=0)S.els.splice(i,1)});
  for(let i=S.els.length-1;i>=0;i--){const e=S.els[i],q=e&&e.p&&LRE.exec(e.p.id||'');if(q&&q[1]===M.prefix&&(e.type==='multistaterectangle'||e.type==='rectangleframe')&&!live.has(e))S.els.splice(i,1)}}
 const uids=L=>L.flatMap(k=>[k.rect.uid,k.lbl&&k.lbl.uid,...Object.values(k.lines||{}).map(o=>o.e.uid)]).filter(Boolean);
 /* Table Radius stays on the outer corner cells when rows / columns are added or deleted */
 const cornerCells=M=>M.cells.filter(k=>(k.r===0||k.r+k.rs===M.rows.length)&&(k.c===0||k.c+k.cs===M.cols.length));
 const radiusOf=k=>+k.rect.p.corner_radius||0;
 function tableRadius(M){const C=cornerCells(M),v=C.length?radiusOf(C[0]):0;
  if(!v||C.some(k=>radiusOf(k)!==v))return 0;
  return M.cells.length>C.length&&M.cells.every(k=>radiusOf(k)===v)?0:v}
 function keepRadius(M,v){if(!v)return;const C=new Set(cornerCells(M));
  M.cells.forEach(k=>{if(C.has(k))k.rect.p.corner_radius=v;else if(radiusOf(k)===v)k.rect.p.corner_radius=0})}
 function run(fn,needSel){const pf=selPrefix();if(!pf)return;const M=model(pf);if(!M)return toast('Table cells not found');
  const R=range(M);if(needSel!==false&&!R)return toast('Select a table cell first');
  const tr=tableRadius(M),removed=[],out=fn(M,R,removed);if(out===false)return;
  keepRadius(M,tr);emit(M,removed);const alive=new Set(S.els.map(e=>e.uid));
  sel=(out||sel).filter(u=>alive.has(u));commit();refresh()}
 const hit=(k,R)=>k.r<=R.r2&&k.r+k.rs-1>=R.r1&&k.c<=R.c2&&k.c+k.cs-1>=R.c1;
 function ask(title,label,val,cb){showDlg(`<h3>${title}</h3><div style="display:flex;gap:8px;align-items:center;margin:8px 0"><label for="gtN">${label}</label><input id="gtN" type="number" min="10" max="2000" value="${val}" style="width:90px"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="b" data-x="1">Cancel</button><button class="b" id="gtOk">OK</button></div>`);
  const i=document.getElementById('gtN'),go=()=>{const n=Math.round(+i.value);if(!(n>=10))return toast('Enter a size of 10 or more');hideDlg();cb(n)};
  document.getElementById('gtOk').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};setTimeout(()=>i.focus(),0)}
 const ops={
  gsel(){run(M=>uids(M.cells),false)},
  gria(){ops._insR(true)},grib(){ops._insR(false)},gcia(){ops._insC(true)},gcib(){ops._insC(false)},
  _insR(after){run((M,R)=>{const g=cover(M),at=after?R.r2+1:R.r1;let t=after?R.r2:R.r1;if(t===0&&after&&M.rows.length>1)t=1;const h=M.rows[t];
   M.cells.forEach(k=>{if(k.r>=at)k.r++;else if(k.r+k.rs>at)k.rs++});M.rows.splice(at,0,h);const g2=cover(M),add=[];
   for(let c=0;c<M.cols.length;c++){if(g2[at][c])continue;const tp=g[t][c];if(!tp)continue;const n=newCell(at,c,tp);if(at>0&&n.lbl)n.lbl.p.text='Text';M.cells.push(n);add.push(n)}
   return uids(add)})},
  _insC(after){run((M,R)=>{const g=cover(M),at=after?R.c2+1:R.c1,t=after?R.c2:R.c1,w=M.cols[t];
   M.cells.forEach(k=>{if(k.c>=at)k.c++;else if(k.c+k.cs>at)k.cs++});M.cols.splice(at,0,w);const g2=cover(M),add=[];
   for(let r=0;r<M.rows.length;r++){if(g2[r][at])continue;const tp=g[r][t];if(!tp)continue;const n=newCell(r,at,tp);if(r>0&&n.lbl)n.lbl.p.text='Text';M.cells.push(n);add.push(n)}
   /* header names follow the column position: empty and default "Column X" headers are (re)named, typed names are kept */
   const letter=i=>{let t='',k=i+1;while(k>0){t=String.fromCharCode(65+(k-1)%26)+t;k=Math.floor((k-1)/26)}return t};
   M.cells.forEach(k=>{const l=k.lbl;if(k.r===0&&l&&l.type==='textlabel'&&!l.p.property&&/^(Column [A-Z]+)?$/.test(String(l.p.text||'')))l.p.text='Column '+letter(k.c)});
   return uids(add)})},
  grd(){run((M,R,rm)=>{const n=R.r2-R.r1+1;if(M.rows.length<=n){toast('A table needs at least one row');return false}
   M.cells=M.cells.filter(k=>{const o=Math.max(0,Math.min(k.r+k.rs-1,R.r2)-Math.max(k.r,R.r1)+1),ns=k.rs-o;if(ns<=0){rm.push(k.rect,k.lbl);return false}
    k.r=k.r<R.r1?k.r:(k.r>R.r2?k.r-n:R.r1);k.rs=ns;return true});M.rows.splice(R.r1,n);return uids(M.cells)})},
  gcd(){run((M,R,rm)=>{const n=R.c2-R.c1+1;if(M.cols.length<=n){toast('A table needs at least one column');return false}
   M.cells=M.cells.filter(k=>{const o=Math.max(0,Math.min(k.c+k.cs-1,R.c2)-Math.max(k.c,R.c1)+1),ns=k.cs-o;if(ns<=0){rm.push(k.rect,k.lbl);return false}
    k.c=k.c<R.c1?k.c:(k.c>R.c2?k.c-n:R.c1);k.cs=ns;return true});M.cols.splice(R.c1,n);return uids(M.cells)})},
  gmg(){run((M,R,rm)=>{let ch=true;while(ch){ch=false;M.cells.forEach(k=>{if(!hit(k,R))return;
    const a=Math.min(R.r1,k.r),b=Math.max(R.r2,k.r+k.rs-1),c=Math.min(R.c1,k.c),d=Math.max(R.c2,k.c+k.cs-1);
    if(a!==R.r1||b!==R.r2||c!==R.c1||d!==R.c2){R.r1=a;R.r2=b;R.c1=c;R.c2=d;ch=true}})}
   const L=M.cells.filter(k=>hit(k,R));if(L.length<2){toast('Select 2 or more cells to merge');return false}
   const an=L.slice().sort((p,q)=>p.r-q.r||p.c-q.c)[0];
   L.forEach(k=>{if(k!==an){rm.push(k.rect,k.lbl);if(an.lbl&&!an.lbl.p.text&&!an.lbl.p.property&&k.lbl&&k.lbl.p.text)an.lbl.p.text=k.lbl.p.text}});
   M.cells=M.cells.filter(k=>k===an||!hit(k,R));an.r=R.r1;an.c=R.c1;an.rs=R.r2-R.r1+1;an.cs=R.c2-R.c1+1;an.ins=null;return uids([an])})},
  gum(){run((M,R)=>{const add=[];M.cells.slice().forEach(k=>{if(!hit(k,R)||(k.rs===1&&k.cs===1))return;
    const rs=k.rs,cs=k.cs;k.rs=1;k.cs=1;k.ins=null;for(let i=0;i<rs;i++)for(let j=0;j<cs;j++){if(!i&&!j)continue;const n=newCell(k.r+i,k.c+j,k);M.cells.push(n);add.push(n)}});
   if(!add.length){toast('No merged cell in the selection');return false}return uids(M.cells.filter(k=>hit(k,R)))})},
  gcw(){const pf=selPrefix(),M=pf&&model(pf),R=M&&range(M);if(!R)return toast('Select a table cell first');
   ask('Column width','Width (px)',M.cols[R.c1],n=>run((M2,R2)=>{for(let c=R2.c1;c<=R2.c2;c++)M2.cols[c]=n}))},
  grh(){const pf=selPrefix(),M=pf&&model(pf),R=M&&range(M);if(!R)return toast('Select a table cell first');
   ask('Row height','Height (px)',M.rows[R.r1],n=>run((M2,R2)=>{for(let r=R2.r1;r<=R2.r2;r++)M2.rows[r]=n}))},
  gce(){run((M,R)=>{const a=R.c1===R.c2?0:R.c1,b=R.c1===R.c2?M.cols.length-1:R.c2;let s=0;for(let c=a;c<=b;c++)s+=M.cols[c];const w=Math.round(s/(b-a+1));for(let c=a;c<=b;c++)M.cols[c]=w})},
  gre(){run((M,R)=>{const a=R.r1===R.r2?0:R.r1,b=R.r1===R.r2?M.rows.length-1:R.r2;let s=0;for(let r=a;r<=b;r++)s+=M.rows[r];const h=Math.round(s/(b-a+1));for(let r=a;r<=b;r++)M.rows[r]=h})},
  gbold(){ops._fs('B')},gital(){ops._fs('I')},gund(){ops._fs('U')},
  _fs(ch){run(M=>{const L=selCells(M).filter(k=>k.lbl),on=!L.every(k=>String(k.lbl.p.fontstyle||'').includes(ch));
   L.forEach(k=>{let s=String(k.lbl.p.fontstyle||'').replace(ch,'');if(on)s+=ch;k.lbl.p.fontstyle=s})})},
  gal(){ops._al('Left')},gac(){ops._al('Center')},gar(){ops._al('Right')},
  _al(v){run(M=>{selCells(M).forEach(k=>{if(k.lbl)k.lbl.p.textalign=v})})},
  gfp(){ops._sz(1)},gfm(){ops._sz(-1)},
  _sz(d){run(M=>{selCells(M).forEach(k=>{if(k.lbl)k.lbl.p.fontsize=Math.max(6,(+k.lbl.p.fontsize||13)+d)})})},
  ghd(){run(M=>{M.cells.filter(k=>k.r===0).forEach(k=>{k.rect.p.color1='#1e40af';const n=(k.rect.p.digitaltransform||[]).find&&(k.rect.p.digitaltransform||[]).find(s=>s&&s._nodata);if(n)n.color1='#1e40af';
    if(k.lbl){k.lbl.p.fontcolor='#ffffff';if(!String(k.lbl.p.fontstyle||'').includes('B'))k.lbl.p.fontstyle=String(k.lbl.p.fontstyle||'')+'B'}})})},
  gbp(){ops._bw(1)},gbm(){ops._bw(-1)},
  /* one step thicker / thinner for every cell: its side line (Left / Top / Right / Bottom) when it has one, else its own border */
  _bw(d){run(M=>{M.cells.forEach(k=>{const side=['l','t','r','b'].filter(x=>(k.lines||{})[x]);
    if(side.length){side.forEach(x=>{const o=k.lines[x],t=Math.min(20,o.t+d);if(t>0)o.t=t;else delete k.lines[x]})}
    else{const p=k.rect.p;if(d>0&&!k.bt&&String(p.border_color||'')===String(p.color1||''))p.border_color='#000000';k.bt=Math.max(0,Math.min(8,(k.bt||0)+d))}});
   M.bt=Math.max(0,Math.min(8,M.bt+d))},false)}};
 Object.assign(CMD,ops);
 window.__tbl={cornerCells,RE,LRE,mkLine,TBLT,selPrefix,model,emit,cover,range,hit,uids,selCells,newCell};
 RIB.gtable=[
  ['Rows',[['Row above','grib'],['Row below','gria'],['Delete row','grd'],['Height…','grh','Row height'],['Equal rows','gre']]],
  ['Columns',[['Col left','gcib'],['Col right','gcia'],['Delete col','gcd'],['Width…','gcw','Column width'],['Equal cols','gce']]],
  ['Merge',[['Merge','gmg','Merge selected cells'],['Unmerge','gum']]],
  ['Font',[['B','gbold','Bold'],['I','gital','Italic'],['U','gund','Underline'],['A+','gfp','Bigger text'],['A−','gfm','Smaller text'],['@color:gfont:A','x','Text color'],['@color:gfill:Fill','x','Cell fill']]],
  ['Align',[['⇤','gal','Left'],['↔','gac','Center'],['⇥','gar','Right']]],
  ['Border',[['Thicker','gbp'],['Thinner','gbm'],['@color:gbord:Color','x','Border color']]]];
 window.ribColorOf=key=>{if(!/^g(font|fill|bord)$/.test(key))return null;const pf=selPrefix();if(!pf)return null;const M=model(pf);if(!M)return null;
  const L=selCells(M),k=(L[0]||M.cells[0]);if(!k)return null;
  return key==='gfont'?(k.lbl&&k.lbl.p.fontcolor):key==='gfill'?k.rect.p.color1:k.rect.p.border_color};
 document.getElementById('rib').addEventListener('change',ev=>{const t=ev.target,c=t.dataset&&t.dataset.c;
  if(c==='gfont')run(M=>{selCells(M).forEach(k=>{if(k.lbl)k.lbl.p.fontcolor=t.value})});
  else if(c==='gfill')run(M=>{selCells(M).forEach(k=>{k.rect.p.color1=t.value;const n=Array.isArray(k.rect.p.digitaltransform)&&k.rect.p.digitaltransform.find(s=>s&&s._nodata);if(n)n.color1=t.value})});
  else if(c==='gbord')run(M=>{M.cells.forEach(k=>{k.rect.p.border_color=t.value})},false)});
 const _a=window.addRectTable;window.addRectTable=function(){const r=_a.apply(this,arguments);rtab='gtable';try{renderRibbon()}catch(e){}return r};
 try{refresh()}catch(e){}
})();



/* ---- next script block ---- */
;

/* ===== v1.67: Table tab - Colour point button ===== */
(function(){
 'use strict';
 const g=RIB.table.find(x=>x[0]==='Points');if(g)g[1].splice(1,0,['Colour pt','tcp','Bind a point to the Color Rectangle of the selected cell (state colours are set in the panel)']);
 CMD.tcp=()=>{const e=tcur();if(!e||!RT.tedit||!RT.tsel)return toast('Double-click the table and select a cell first');const{ar,ac}=RT.tsel;
  pickPoints({},pt=>{const c=e.p.tcells[ar][ac];if(pt)c.rpt=pt;else delete c.rpt;commit();renderCanvas();renderPane()})};
 try{refresh()}catch(x){}
})();


/* ---- next script block ---- */
;

/* ===== v1.68: canvas look of the Color Rectangle (body) / Text Label (header) table design ===== */
(function(){
 'use strict';
 const _t=tableHTML;
 tableHTML=function(e,edit){const h=_t(e,edit),p=e.p,T=p.tcells,
  grad=!edit&&p.rect_color2&&/gradient/i.test(p.colorstyle||''),
  g=/radial/i.test(p.colorstyle||'')?`radial-gradient(${esc(p.back_color||'#ffffff')},${esc(p.rect_color2)})`:`linear-gradient(${90+(+p.rect_angle||0)}deg,${esc(p.back_color||'#ffffff')},${esc(p.rect_color2||'#ffffff')})`;
  return h.replace(/<td data-r="(\d+)" data-c="(\d+)"([^>]*?) style="([^"]*)"/g,(m,r,c,mid,st)=>{r=+r;const cell=T[r]&&T[r][+c];if(!cell)return m;let x='';
   const hd=p.header_row&&r==0;
   if(hd){const fs=String(p.header_fontstyle||'');
    if(p.header_fontfamily)x+=`font-family:'${esc(p.header_fontfamily)}',sans-serif;`;
    if(+p.header_fontsize&&!+cell.fs)x+=`font-size:${+p.header_fontsize}px;`;
    if(/B/.test(fs)||/bold/i.test(fs))x+='font-weight:700;';
    if(/I/.test(fs)||/italic/i.test(fs))x+='font-style:italic;';
    if(/U/.test(fs)||/underline/i.test(fs))x+='text-decoration:underline;';
    if(p.header_textalign&&!cell.al)x+=`text-align:${String(p.header_textalign).toLowerCase()};`;
    if(p.header_margin!==undefined&&p.header_margin!=='')x+=`padding:0 ${+p.header_margin||0}px;`;
    if(p.header_frame)x+=`outline:1px solid ${esc(p.border_color||'#94a3b8')};outline-offset:-3px;`}
   else if(grad&&!cell.bg&&!(p.zebra&&r%2==(p.header_row?0:1)))x+=`background:${g};`;
   return x?`<td data-r="${r}" data-c="${c}"${mid} style="${st};${x}"`:m})};
 try{refresh()}catch(x){}
})();


/* ---- next script block ---- */
;

/* ===== Align keyboard shortcuts: Ctrl+4 Left, Ctrl+1 Center, Ctrl+6 Right, Ctrl+8 Top, Ctrl+3 Middle, Ctrl+2 Bottom ===== */
(function(){
 const MAP={Digit4:['l','Left'],Numpad4:['l','Left'],Digit1:['c','Center'],Numpad1:['c','Center'],Digit6:['r','Right'],Numpad6:['r','Right'],
            Digit8:['t','Top'],Numpad8:['t','Top'],Digit3:['m','Middle'],Numpad3:['m','Middle'],Digit2:['b','Bottom'],Numpad2:['b','Bottom']};
 addEventListener('keydown',ev=>{
  if(!(ev.ctrlKey||ev.metaKey)||ev.altKey||ev.shiftKey)return;
  const t=ev.target;if(t&&t.matches&&t.matches('input,textarea,select,[contenteditable="true"]'))return;
  if(dlg.style.display=='flex'||preview||(typeof RT!='undefined'&&RT.tedit))return;
  const m=MAP[ev.code];if(!m)return;
  ev.preventDefault();ev.stopPropagation();
  if(sel.length<2){toast('Select 2 or more cells to align');return}
  act.align(m[0]);toast('Align '+m[1]);
 },true);

})();


/* ---- next script block ---- */
;

/* Double-click a Text Value (textlabel) cell to type its text directly on the canvas.
   Enter = save, Esc = cancel, click elsewhere = save. Edits "Default Text" (p.text) and is undoable. */
(function(){
 function startTextEdit(e){
  const n=page.querySelector('.el[data-uid="'+e.uid+'"]'),f=n&&n.querySelector('.fld');if(!f)return;
  if(f.querySelector('input.tl-edit'))return;
  const al=String(e.p.textalign||'Left').toLowerCase();
  const inp=document.createElement('input');inp.type='text';inp.className='tl-edit';inp.value=(e.p.text==null?'':String(e.p.text));
  inp.style.cssText='width:100%;height:100%;box-sizing:border-box;margin:0;padding:0 4px;border:0;outline:2px solid #2563eb;outline-offset:-2px;background:#fff;color:#111827;font:inherit;text-align:'+(al=='center'?'center':al=='right'?'right':'left')+';';
  f.textContent='';f.appendChild(inp);inp.focus();inp.select();
  let done=false;
  const fin=save=>{if(done)return;done=true;
   if(save&&inp.value!==(e.p.text==null?'':String(e.p.text))){e.p.text=inp.value;commit()}
   refresh()};
  ['mousedown','mouseup','click','dblclick','contextmenu','dragstart','wheel'].forEach(t=>inp.addEventListener(t,ev=>ev.stopPropagation()));
  inp.addEventListener('keydown',ev=>{ev.stopPropagation();
   if(ev.key==='Enter'){ev.preventDefault();fin(true)}
   else if(ev.key==='Escape'){ev.preventDefault();fin(false)}});
  inp.addEventListener('blur',()=>fin(true));
 }
 page.addEventListener('dblclick',ev=>{
  try{
   if(preview||(typeof RT!=='undefined'&&RT.tedit))return;
   if(ev.target.closest&&ev.target.closest('input.tl-edit'))return;
   const n=ev.target.closest&&ev.target.closest('.el');if(!n)return;
   const e=byUid(n.dataset.uid);
   if(!e||e.type!=='textlabel'||e.locked)return;
   ev.preventDefault();ev.stopPropagation();
   sel=[e.uid];refresh();startTextEdit(e);
  }catch(err){try{__dbg(err)}catch(_e){}}
 });
})();


/* ---- next script block ---- */
;

/* ===== v1.80: Table = grid of Color Rectangle (+ content cell) with an Edit mode and a Select mode =====
   - Toolbox "Table" creates a real grid: one Color Rectangle + one Text Label per cell (<Table>_rRcC_rect / _lbl).
   - Select mode (default, like a spreadsheet): click / drag selects cells, no resize handles. Replace type changes the content cell
     (Text Label / Analog Text / State Text / Image Switch / Animation / Toggle Button / Navigation / Value Input / Selection).
   - Edit mode (double-click, Enter or "Edit table"): every cell has resize handles, the Properties panel shows the clicked cell.
     A click outside the table (or Esc) finishes editing. */
(function(){
 'use strict';
 const T=window.__tbl;if(!T)return;
 const TYPES=[['textlabel','Text Label'],['analogtext','Analog Text'],['digitaltext','State Text'],['digitalimage','Image Switch'],['digitalanimation','Animation'],['togglebutton','Toggle Button'],['navigationbutton','Navigation'],['valuecommand','Value Input'],['selectioncommand','Selection']];
 const TNAME=Object.fromEntries(TYPES),MINW=14,MINH=10;
 const TM={edit:null,view:null};window.TM=TM;
 const st=document.createElement('style');
 st.textContent=`#page.tm-edit .rh,#page.tm-edit .rl2{display:none!important}
body.tm-on #typebar{display:none!important}
#page.tm-view .h,#page.tm-view .he,#page.tm-view .rh,#page.tm-view .rl2,#page.tm-view .grp{display:none!important}
#page.tm-view .el.sel{outline:none!important;box-shadow:none!important}
.tm-ov{position:absolute;left:0;top:0;width:0;height:0;z-index:7;pointer-events:none}
.tm-ov>div{position:absolute;box-sizing:border-box;pointer-events:none}
.tm-ov .tm-line{border:1.5px solid var(--acc,#2563eb)}
.tm-ov .tm-dash{border:2px dashed var(--acc,#2563eb);background:transparent}
.tm-ov .tm-hl{background:rgba(59,130,246,.28)}
.tm-ov .tm-anc{border:2px solid var(--acc,#2563eb)}
.tm-ov .tm-tag{background:var(--acc,#2563eb);color:#fff;font:600 11px/16px system-ui,sans-serif;padding:0 8px;border-radius:3px 3px 0 0;white-space:nowrap}
.tm-ov .tm-grip{pointer-events:auto;cursor:move;width:18px;height:18px;background:#fff;border:1.5px solid var(--acc,#2563eb);border-radius:4px;font:700 12px/15px system-ui,sans-serif;text-align:center;color:var(--acc,#2563eb);user-select:none;box-shadow:0 1px 3px #0004}
.tm-bar{margin:0 0 10px;padding:8px;border:1px solid var(--acc,#2563eb);border-radius:6px;background:color-mix(in srgb,var(--acc,#2563eb) 8%,transparent)}
.tm-bar .tm-btns,.tm-rep{display:flex;flex-wrap:wrap;gap:6px}
.tm-bar small,.tm-hint{display:block;margin-top:6px;color:var(--mute);font-size:12px}
.tm-rep button{min-width:92px;padding:6px 4px}.tm-rep button i{display:block;font-style:normal;font-size:16px}
.tm-on{outline:2px solid var(--acc,#2563eb)}
.tm-ov .tm-th{pointer-events:auto;width:12px;height:12px;margin:-6px 0 0 -6px;background:#fff;border:2px solid var(--acc,#2563eb);border-radius:50%;z-index:2;box-shadow:0 1px 3px #0005}
.tm-ov .tm-th:hover{background:var(--acc,#2563eb)}`;
 document.head.appendChild(st);

 /* ---------- helpers ---------- */
 const prefixOf=e=>{if(!e||!e.p)return null;const m=T.RE.exec(String(e.p.id||''));if(!m){const q=T.LRE.exec(String(e.p.id||''));return q&&(e.type==='multistaterectangle'||e.type==='rectangleframe')?q[1]:null}
  return((m[4]==='rect'&&e.type==='multistaterectangle')||(m[4]==='lbl'&&T.TBLT.has(e.type)))?m[1]:null};
 const axes=M=>{const X=[M.x0],Y=[M.y0];M.cols.forEach(w=>X.push(X[X.length-1]+w));M.rows.forEach(h=>Y.push(Y[Y.length-1]+h));return{X,Y}};
 const cellAt=(M,x,y)=>{const{X,Y}=axes(M);let best=null;
  M.cells.forEach(k=>{if(x>=X[k.c]&&x<X[k.c+k.cs]&&y>=Y[k.r]&&y<Y[k.r+k.rs])best=k});return best};
 const cellBox=(M,k)=>{const{X,Y}=axes(M);return{x:X[k.c],y:Y[k.r],w:X[k.c+k.cs]-X[k.c],h:Y[k.r+k.rs]-Y[k.r]}};
 const rangeOf=(M,a,b)=>{const R={r1:Math.min(a.r,b.r),r2:Math.max(a.r,b.r),c1:Math.min(a.c,b.c),c2:Math.max(a.c,b.c)};
  let ch=true;while(ch){ch=false;M.cells.forEach(k=>{if(!T.hit(k,R))return;const r1=Math.min(R.r1,k.r),r2=Math.max(R.r2,k.r+k.rs-1),c1=Math.min(R.c1,k.c),c2=Math.max(R.c2,k.c+k.cs-1);
    if(r1!==R.r1||r2!==R.r2||c1!==R.c1||c2!==R.c2){R.r1=r1;R.r2=r2;R.c1=c1;R.c2=c2;ch=true}})}
  return R};
 const viewOK=()=>{const v=TM.view;if(!v||TM.edit||preview)return false;if(sel.length!==v.uids.length)return false;return v.uids.every(u=>sel.includes(u)&&byUid(u))};
 const activePrefix=()=>TM.edit||(viewOK()?TM.view.prefix:null);
 const elOf=(ev,t)=>{const n=t&&t.closest&&t.closest('.el');return n?byUid(n.dataset.uid):null};

 /* ---------- select mode ---------- */
 function applyView(pf,a,b){const M=T.model(pf);if(!M)return;const R=rangeOf(M,a,b),cells=M.cells.filter(k=>T.hit(k,R));
  const uids=T.uids(cells);sel=uids.slice();TM.edit=null;TM.view={prefix:pf,a:{r:a.r,c:a.c},b:{r:b.r,c:b.c},R,uids};rtab='gtable';
  renderCanvas();renderPane();renderRibbon();status()}
 function enterEdit(pf,k){const M=T.model(pf);if(!M)return;k=k||M.cells.slice().sort((p,q)=>p.r-q.r||p.c-q.c)[0];
  TM.edit=pf;TM.view=null;const e=k.lbl||k.rect;sel=[e.uid];rtab='gtable';refresh()}
 function exitEdit(keepView){if(!TM.edit)return;const pf=TM.edit,e=sel.length===1?byUid(sel[0]):null,m=e&&T.RE.exec(String(e.p.id||''));TM.edit=null;
  if(keepView&&m){const r=+m[2]-1,c=+m[3]-1,M=T.model(pf),k=M&&M.cells.find(x=>x.r===r&&x.c===c);if(k){applyView(pf,{r:k.r,c:k.c},{r:k.r,c:k.c});return}}
  refresh()}
 window.tblEnterEdit=enterEdit;window.tblExitEdit=exitEdit;window.tblApplyView=applyView;
  /* Undo / Redo keep the table in the mode it was in (Select mode range or Edit mode cell) */
  window.tblModeSave=()=>{if(preview)return null;
   if(TM.edit)return{edit:TM.edit,sel:sel.slice()};
   if(TM.view&&viewOK()){const v=TM.view;return{view:{prefix:v.prefix,a:{r:v.a.r,c:v.a.c},b:{r:v.b.r,c:v.b.c}}}}
   return null};
  window.tblModeLoad=m=>{if(!m)return;
   if(m.view){const M=T.model(m.view.prefix);if(!M)return;const mr=M.rows.length-1,mc=M.cols.length-1,cl=(v,x)=>Math.max(0,Math.min(x,v));
    const a={r:cl(m.view.a.r,mr),c:cl(m.view.a.c,mc)},b={r:cl(m.view.b.r,mr),c:cl(m.view.b.c,mc)};applyView(m.view.prefix,a,b);return}
   if(m.edit){const M=T.model(m.edit);if(!M)return;const mine=u=>{const e=byUid(u);return e&&prefixOf(e)===m.edit};
    let s2=(m.sel||[]).filter(mine);if(!s2.length)s2=sel.filter(mine);
    if(!s2.length){const k=M.cells.slice().sort((p,q)=>p.r-q.r||p.c-q.c)[0],e=k&&(k.lbl||k.rect);if(e)s2=[e.uid]}
    if(!s2.length)return;sel=s2.slice();TM.edit=m.edit;TM.view=null;rtab='gtable'}};

 /* ---------- overlay (selection fill, outline, move grip) ---------- */
 function paintOverlay(){let ov=page.querySelector('.tm-ov');const pf=activePrefix();
  if(!pf||preview){if(ov)ov.remove();return}
  const M=T.model(pf);if(!M){if(ov)ov.remove();return}
  const{X,Y}=axes(M),W=X[X.length-1]-X[0],H=Y[Y.length-1]-Y[0];let h='';
  if(TM.edit){h+=`<div class="tm-dash" style="left:${X[0]-1}px;top:${Y[0]-1}px;width:${W+2}px;height:${H+2}px"></div><div class="tm-tag" style="left:${X[0]-1}px;top:${Y[0]>=34?Y[0]-33:Y[0]+H+16}px">Editing table · Shift + click = add cells · Shift + arrows = range · click outside or Esc to finish</div>`}
  else{h+=`<div class="tm-line" style="left:${X[0]-1}px;top:${Y[0]-1}px;width:${W+2}px;height:${H+2}px"></div>`;
   const v=TM.view;M.cells.filter(k=>T.hit(k,v.R)).forEach(k=>{const b=cellBox(M,k);h+=`<div class="tm-hl" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"></div>`});
   const ak=cellAt(M,X[Math.min(v.a.c,X.length-2)]+1,Y[Math.min(v.a.r,Y.length-2)]+1);if(ak){const b=cellBox(M,ak);h+=`<div class="tm-anc" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"></div>`}}
  /* v1.82: handles around the whole table - dragging one scales every column / row (Shift = keep proportions). In Edit mode they sit just outside the outline so the cell handles stay usable. */
  {const ho=TM.edit?10:0;[[0,0,-1,-1],[.5,0,0,-1],[1,0,1,-1],[0,.5,-1,0],[1,.5,1,0],[0,1,-1,1],[.5,1,0,1],[1,1,1,1]].forEach(([fx,fy,sx,sy])=>{
    h+=`<div class="tm-th" data-th="${sx},${sy}" title="Drag to resize the whole table (Shift = keep proportions)" style="left:${X[0]+W*fx+sx*ho}px;top:${Y[0]+H*fy+sy*ho}px;cursor:${sx&&sy?(sx*sy>0?'nwse':'nesw'):sx?'ew':'ns'}-resize"></div>`})}
  const gx=X[0]>=28?X[0]-28:X[0],gy=Y[0]>=40&&TM.edit?Y[0]-40:(Y[0]>=28?Y[0]-28:Y[0]);
  h+=`<div class="tm-grip" title="Drag to move the whole table" style="left:${gx}px;top:${gy}px">✥</div>`;
  if(!ov){ov=document.createElement('div');ov.className='tm-ov';page.appendChild(ov)}ov.innerHTML=h}
 const _rc=renderCanvas;
 renderCanvas=function(){
  if(preview)TM.edit=null;
  if(TM.view&&!viewOK())TM.view=null;
  if(TM.edit){const ok=T.model(TM.edit)&&sel.every(u=>prefixOf(byUid(u))===TM.edit);if(!ok)TM.edit=null}
  const r=_rc.apply(this,arguments);
  try{S.els.forEach(e=>{if((e.type==='multistaterectangle'||e.type==='rectangleframe')&&e.p&&T.LRE.test(String(e.p.id||''))){const n=page.querySelector('.el[data-uid="'+e.uid+'"]');if(n)n.style.pointerEvents='none'}})}catch(x){}
  page.classList.toggle('tm-edit',!!TM.edit);page.classList.toggle('tm-view',!!(TM.view&&viewOK()));document.body.classList.toggle('tm-on',!!(TM.edit||(TM.view&&viewOK())));
  try{paintOverlay()}catch(x){try{__dbg(x)}catch(_){}}
  return r};
 const _st=status;
 status=function(){_st.apply(this,arguments);if(TM.edit){const s=$('#s1');if(s)s.textContent+=' · EDITING TABLE (Esc or click outside to finish)'}else if(viewOK()){const s=$('#s1');if(s)s.textContent+=' · TABLE CELLS selected (double-click to edit)'}};

 /* ---------- Replace type ---------- */
 /* Delete the content cell(s) (Text Label etc. above the Color Rectangle); the Color Rectangle and the grid stay */
  function delContent(){const pf=activePrefix();if(!pf)return;const M=T.model(pf);if(!M)return;
   const inEdit=!!TM.edit,v=TM.view;let L;
   if(inEdit)L=sel.map(byUid).filter(e=>e&&!e.locked&&/_lbl$/.test(String(e.p.id||''))&&prefixOf(e)===pf);
   else L=cellLbls();
   if(!L.length){toast(inEdit?'Select the content cell (Content button) to delete it':'No content cells to delete');return}
   const ks=M.cells.filter(k=>L.includes(k.lbl));
   L.forEach(e=>{const i=S.els.indexOf(e);if(i>=0)S.els.splice(i,1);try{delete RAWS[e.uid]}catch(_e){}try{delete rst[e.uid]}catch(_e){}});
   commit();
   if(inEdit){sel=ks.map(k=>k.rect.uid).slice(0,1);TM.edit=pf;TM.view=null;refresh()}
   else{applyView(pf,v.a,v.b);refresh()}
   toast(L.length+' content cell'+(L.length>1?'s':'')+' deleted (Color Rectangle kept)')}
  window.tblDelContent=delContent;
  function cellLbls(){const pf=activePrefix();if(!pf)return[];const M=T.model(pf);if(!M)return[];return T.selCells(M).map(k=>k.lbl).filter(e=>e&&!e.locked)}
 function replaceCells(t){{const pf=activePrefix(),M=pf&&T.model(pf);if(M){const miss=T.selCells(M).filter(k=>!k.lbl&&!k.rect.locked);
    if(miss.length){miss.forEach(k=>{const l=mkEl('textlabel',0,0);Object.assign(l.p,{text:'',fontsize:13,fontcolor:'#111827',textalign:'Center',margin:8,has_border:false,is_label:k.r===0,nodatatext:''});k.lbl=l});T.emit(M)}}}
   const L=cellLbls();if(!L.length){toast('Select table cells first');return}
  const n=L.length;replaceType(L,t);if(t==='valuecommand'){L.forEach(e=>{e.p.button_width=30});commit();refresh()}toast(n+' cell'+(n>1?'s':'')+' changed to '+(TNAME[t]||t));return true}
 window.tblReplaceDlg=function(){if(!activePrefix()){toast('Select table cells first');return}
  showDlg(`<h3>Replace cell type</h3><p style="margin:0 0 8px;color:var(--mute)">Changes what the selected table cells contain. Position, size, ID and the Color Rectangle behind the cell are kept.</p>
   <div class="tm-rep" style="justify-content:center">${TYPES.map(([t,n])=>`<button class="b" data-tmr="${t}"><i>${esc(ICON[t]||'▫')}</i>${esc(n)}</button>`).join('')}</div>
   <div class="acts"><button class="b" data-x="1">Cancel</button></div>`);
  box.querySelectorAll('[data-tmr]').forEach(b=>b.onclick=()=>{hideDlg();replaceCells(b.dataset.tmr)})};
 {const _r=CMD.rpt;CMD.rpt=function(){if(activePrefix())return window.tblReplaceDlg();return _r.apply(this,arguments)}}
 CMD.tbe=()=>{const pf=activePrefix()||selPrefixSafe();if(!pf)return;if(TM.edit)return exitEdit(true);const M=T.model(pf),k=M&&(viewOK()?M.cells.find(c=>c.r===TM.view.a.r&&c.c===TM.view.a.c):null);enterEdit(pf,k||undefined)};
 CMD.tbr=()=>window.tblReplaceDlg();
  CMD.tbd=()=>delContent();
 const selPrefixSafe=()=>{try{return T.selPrefix()}catch(x){return null}};
 RIB.gtable.unshift(['Cells',[['✎ Edit table','tbe','Edit cells: resize and change properties. Esc or a click outside finishes.'],['⇄ Replace type','tbr','Change what the selected cells contain (Text Label, Analog Text, State Text, Image Switch, Animation, Toggle Button, Navigation, Value Input, Selection)'],['🗑 Delete content','tbd','Delete the selected content cells (the cell above the Color Rectangle). The Color Rectangle stays. Same as the Delete key; Backspace only clears the text.']]]);

 /* ---------- Properties panel ---------- */
 const pane=document.getElementById('pane');
 const _rp=renderPane;
 renderPane=function(){
  if(tab==='p'&&viewOK()){const v=TM.view,n=T.model(v.prefix)?T.selCells(T.model(v.prefix)).length:0,st0=pane.scrollTop,PNL=window.tblPanelHTML?window.tblPanelHTML(v.prefix):'';
   pane.innerHTML=`<div class="tm-bar"><div class="sec" style="margin:0 0 4px">Table cells · ${esc(v.prefix)}</div>
    <div>${n} cell${n==1?'':'s'} selected</div>
    <div class="tm-btns" style="margin-top:6px"><button class="b" data-tmv="edit">✎ Edit table</button><button class="b" data-tmv="del" title="Delete the content cells of the selected cells (Delete key). The Color Rectangle stays.">🗑 Delete content</button></div>
    <small>Double-click the table (or press Enter) to edit: resize cells and change the properties of each cell.</small></div>
    ${PNL}
    <div class="sec">Replace cell type</div>
    <div class="tm-rep">${TYPES.map(([t,nm])=>`<button class="b" data-tmv="rep" data-t="${t}" title="${esc(nm)}"><i>${esc(ICON[t]||'▫')}</i>${esc(nm)}</button>`).join('')}</div>
    <span class="tm-hint">The Color Rectangle behind each cell stays. After replacing, double-click the table and click the cell to change its own properties.</span>`;
   pane.scrollTop=st0;return}
  const r=_rp.apply(this,arguments);
  try{if(tab==='p'&&TM.edit&&sel.length>=1){const els=sel.map(byUid).filter(x=>x&&prefixOf(x)===TM.edit);
    if(els.length===sel.length){const e=els[0],m=T.RE.exec(String(e.p.id||'')),isL=m[4]==='lbl',M=T.model(TM.edit),hasL=M&&els.every(x=>{const kk=cellOfEl(M,x);return kk&&kk.lbl}),multi=els.length>1;
     pane.insertAdjacentHTML('afterbegin',`<div class="tm-bar"><div class="sec" style="margin:0 0 4px">${multi?'Table cells · '+els.length+' selected · '+esc(isL?(TNAME[e.type]||e.type):'Color Rectangle'):'Table cell · row '+m[2]+', column '+m[3]}</div>
      <div class="tm-btns"><button class="b${isL?' tm-on':''}" data-tml="lbl"${hasL?'':' disabled'}>Content${isL?' · '+esc(TNAME[e.type]||e.type):''}</button><button class="b${isL?'':' tm-on'}" data-tml="rect">Color Rectangle</button><button class="b" data-tml="rep">⇄ Replace type</button><button class="b" data-tml="del"${hasL?'':' disabled'}>🗑 Delete content</button></div>
      <small>${multi?'The properties below change all selected cells together. ':''}Shift + click adds / removes the clicked cell, Shift + arrows selects a range. Content: the handles resize only the content cell (the Color Rectangle stays). Color Rectangle: the handles resize the column / row. Click outside the table or press Esc to finish.</small></div>`)}}}catch(x){try{__dbg(x)}catch(_){}}
  return r};
 pane.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-tmv],[data-tml]');if(!b||b.disabled)return;
  if(b.dataset.tmv==='edit'){CMD.tbe();return}
  if(b.dataset.tmv==='rep'){replaceCells(b.dataset.t);return}
   if(b.dataset.tmv==='del'){delContent();return}
   if(b.dataset.tml==='del'){delContent();return}
  if(b.dataset.tml==='rep'){window.tblReplaceDlg();return}
  if(b.dataset.tml&&TM.edit&&sel.length>=1){const M=T.model(TM.edit),out=[];
   if(M)sel.map(byUid).filter(Boolean).forEach(e=>{const kk=cellOfEl(M,e),t=kk&&(b.dataset.tml==='lbl'?kk.lbl:kk.rect);if(t)out.push(t)});
   if(out.length){const ty=out[0].type;sel=out.filter(x=>x.type===ty).map(x=>x.uid);if(TM.ea)TM.es=sel[0];refresh()}}});
 /* Replace type works on the cell currently selected while editing too */
 const _replaceCells=replaceCells;

 /* ---------- Edit mode: select several cells of the same kind (Shift + arrows / Shift + click) and edit them together ---------- */
  const eLayer=e=>/_lbl$/.test(String(e.p.id||''))?'lbl':'rect';
  const cellOfEl=(M,e)=>{const m=T.RE.exec(String(e.p.id||''));return m&&M.cells.find(c=>c.r===+m[2]-1&&c.c===+m[3]-1)||null};
  function eSelect(M,anchor,focus,layer,type){const R=rangeOf(M,anchor,focus),g=T.cover(M),ak=g[anchor.r]&&g[anchor.r][anchor.c];
   const list=M.cells.filter(k=>T.hit(k,R)).map(k=>({k,e:layer==='lbl'?k.lbl:k.rect})).filter(o=>o.e&&o.e.type===type&&!o.e.locked);
   list.sort((a,b)=>(b.k===ak)-(a.k===ak));if(!list.length)return;
   sel=list.map(o=>o.e.uid);TM.ea={r:anchor.r,c:anchor.c};TM.ef={r:focus.r,c:focus.c};TM.es=sel[0];refresh()}

  /* resize one or several content cells (each stays inside its own Color Rectangle; rectangles and grid stay) */
  function labelsResize(ev,M,els,sx,sy){
   const list=els.map(x=>{const kk=M.cells.find(c=>c.lbl===x);return kk?{e:x,box:cellBox(M,kk),o:{x:x.x,y:x.y,w:x.w,h:x.h}}:null}).filter(Boolean),start0=pt(ev);
   if(!list.length)return;ev.preventDefault();ev.stopImmediatePropagation();
   drag(m=>{const p=pt(m),dx=Math.round(p.x-start0.x),dy=Math.round(p.y-start0.y);
    list.forEach(a=>{const o=a.o,box=a.box;let x=o.x,y=o.y,r=o.x+o.w,b=o.y+o.h;
     if(sx<0)x=Math.max(box.x,Math.min(gs(o.x+dx),r-MINW));else if(sx>0)r=Math.min(box.x+box.w,Math.max(gs(r+dx),x+MINW));
     if(sy<0)y=Math.max(box.y,Math.min(gs(o.y+dy),b-MINH));else if(sy>0)b=Math.min(box.y+box.h,Math.max(gs(b+dy),y+MINH));
     a.e.x=x;a.e.y=y;a.e.w=r-x;a.e.h=b-y;liveUpdate(a.e)});paintOverlay();status()},()=>{commit();refresh()})}
  /* group handles of a multi-selection in Edit mode: resize the selected content cells together */
  function startGroupResize(ev,hs){const[sx,sy]=hs.split(',').map(Number),M=TM.edit&&T.model(TM.edit);if(!M)return;
   const els=sel.map(byUid).filter(Boolean);if(!els.length||!els.every(x=>eLayer(x)==='lbl'&&!x.locked)){ev.preventDefault();ev.stopImmediatePropagation();return}
   labelsResize(ev,M,els,sx,sy)}

  /* ---------- pointer handling ---------- */
 function border(M,ax,idx,d,o0){const A=ax==='c'?M.cols:M.rows,O=ax==='c'?o0.cols:o0.rows,min=ax==='c'?MINW:MINH,n=A.length,org=ax==='c'?o0.x0:o0.y0;
  let pos=org;for(let i=0;i<idx;i++)pos+=O[i];d=gs(pos+d)-pos;
  if(idx===0){d=Math.min(d,O[0]-min);d=Math.max(d,-org);A[0]=O[0]-d;if(ax==='c')M.x0=o0.x0+d;else M.y0=o0.y0+d}
  else if(idx===n){d=Math.max(d,min-O[n-1]);A[n-1]=O[n-1]+d}
  else{d=Math.max(min-O[idx-1],Math.min(O[idx]-min,d));A[idx-1]=O[idx-1]+d;A[idx]=O[idx]-d}}
 function startResize(ev,e,hs){const[sx,sy]=hs.split(',').map(Number),pf=prefixOf(e),M=pf&&T.model(pf);if(!M)return;
  const k=M.cells.find(c=>c.rect===e||c.lbl===e);if(!k)return;
   if(k.lbl===e){/* content cell (on top of the Color Rectangle): only it is resized, inside its rectangle; the rectangle and the grid stay. Several selected content cells are resized together */
    const tg=sel.map(byUid).filter(x=>x&&x.p&&/_lbl$/.test(String(x.p.id||''))&&prefixOf(x)===pf&&!x.locked);
    labelsResize(ev,M,tg.includes(e)?tg:[e],sx,sy);return}
  const o0={cols:M.cols.slice(),rows:M.rows.slice(),x0:M.x0,y0:M.y0},start=pt(ev);ev.preventDefault();ev.stopImmediatePropagation();
  drag(m=>{const p=pt(m);M.cols=o0.cols.slice();M.rows=o0.rows.slice();M.x0=o0.x0;M.y0=o0.y0;
   if(sx)border(M,'c',sx<0?k.c:k.c+k.cs,Math.round(p.x-start.x),o0);
   if(sy)border(M,'r',sy<0?k.r:k.r+k.rs,Math.round(p.y-start.y),o0);
   T.emit(M);M.cells.forEach(c=>{if(c.rect)liveUpdate(c.rect);if(c.lbl)liveUpdate(c.lbl)});paintOverlay();status()},
   ()=>{commit();refresh()})}
 /* v1.82: resize the WHOLE table - every column / row is scaled, merged cells and content insets follow */
 function startTableResize(ev,hs,pf){const isGrp=!!pf;pf=pf||activePrefix();const M=pf&&T.model(pf);if(!M)return;const[sx,sy]=hs.split(',').map(Number);
  ev.preventDefault();ev.stopImmediatePropagation();hideCm();
  const o0={cols:M.cols.slice(),rows:M.rows.slice(),x0:M.x0,y0:M.y0},W0=sum(o0.cols),H0=sum(o0.rows),ins0=M.cells.map(k=>k.ins?{...k.ins}:null),start=pt(ev),
   minFx=(MINW+1)/Math.min(...o0.cols),minFy=(MINH+1)/Math.min(...o0.rows),
   scl=(arr,f)=>{let acc=0,prev=0;return arr.map(v=>{acc+=v;const cur=Math.round(acc*f),w=cur-prev;prev=cur;return w})};
  drag(m=>{const p=pt(m),dx=p.x-start.x,dy=p.y-start.y;let nw=W0,nh=H0;
   if(sx>0)nw=gs(o0.x0+W0+dx)-o0.x0;else if(sx<0)nw=o0.x0+W0-Math.max(0,gs(o0.x0+dx));
   if(sy>0)nh=gs(o0.y0+H0+dy)-o0.y0;else if(sy<0)nh=o0.y0+H0-Math.max(0,gs(o0.y0+dy));
   let fx=sx?nw/W0:1,fy=sy?nh/H0:1;
   if(m.shiftKey){if(sx&&sy){const k=Math.max(fx,fy);fx=fy=k}else if(sx)fy=fx;else if(sy)fx=fy}
   fx=Math.max(minFx,fx);fy=Math.max(minFy,fy);
   M.cols=scl(o0.cols,fx);M.rows=scl(o0.rows,fy);
   M.x0=Math.max(0,sx<0?o0.x0+W0-sum(M.cols):o0.x0);M.y0=Math.max(0,sy<0?o0.y0+H0-sum(M.rows):o0.y0);
   M.cells.forEach((k,i)=>{const q=ins0[i];if(q)k.ins={l:Math.round(q.l*fx),r:Math.round(q.r*fx),t:Math.round(q.t*fy),b:Math.round(q.b*fy)}});
   T.emit(M);M.cells.forEach(c=>{if(c.rect)liveUpdate(c.rect);if(c.lbl)liveUpdate(c.lbl)});paintOverlay();if(isGrp)grpPaint();status()},
   ()=>{refresh();commit()})}  /* refresh first: the page grows to fit the table, so the history step must include that size or the first Undo would only undo the page growth */
 /* the table's own group handles (all cells selected, e.g. right after the table was created / "Select table") do the same */
 function wholeSelPrefix(){if(TM.edit||preview)return null;const L=sel.map(byUid).filter(Boolean);if(L.length<2)return null;const pf=prefixOf(L[0]);
  if(!pf||!L.every(e=>prefixOf(e)===pf&&!e.locked))return null;const M=T.model(pf);return M&&T.uids(M.cells).length===new Set(sel).size?pf:null}
 scroll.addEventListener('pointerdown',ev=>{if(ev.button||preview||RT.tedit)return;const n=ev.target;if(!n||!n.closest)return;
  const th=n.closest('.tm-th');if(th){startTableResize(ev,th.dataset.th);return}
  const gh=n.closest('[data-gh]');if(gh){const pf=wholeSelPrefix();if(pf)startTableResize(ev,gh.dataset.gh,pf)}},true);
 function startMove(ev){const pf=activePrefix();if(!pf)return;const M=T.model(pf);if(!M)return;ev.preventDefault();ev.stopImmediatePropagation();
  const els=M.cells.flatMap(k=>[k.rect,k.lbl,...Object.values(k.lines||{}).map(q=>q.e)]).filter(Boolean),o=els.map(e=>({e,x:e.x,y:e.y})),mx=Math.min(...o.map(a=>a.x)),my=Math.min(...o.map(a=>a.y)),start=pt(ev);let moved=false;
  drag(m=>{const p=pt(m);let dx=gs(mx+p.x-start.x)-mx,dy=gs(my+p.y-start.y)-my;dx=Math.max(dx,-mx);dy=Math.max(dy,-my);if(!moved&&!dx&&!dy)return;moved=true;
   o.forEach(a=>{a.e.x=a.x+dx;a.e.y=a.y+dy;liveUpdate(a.e)});paintOverlay();status()},()=>{if(moved)commit();refresh()})}
 page.addEventListener('pointerdown',ev=>{
  if(ev.button||preview||RT.tedit)return;
  if(ev.target.closest&&ev.target.closest('.tm-grip')){startMove(ev);return}
  const t=hiddenHandle(ev.clientX,ev.clientY)||ev.target,e=elOf(ev,t),pf=e&&!e.locked?prefixOf(e):null;
  if(TM.edit){
   {const gh=t.closest&&t.closest('[data-gh]');if(gh){ev.preventDefault();ev.stopImmediatePropagation();hideCm();startGroupResize(ev,gh.dataset.gh);return}}
   if(pf===TM.edit){
    ev.preventDefault();ev.stopImmediatePropagation();hideCm();
    if(t.dataset&&t.dataset.h&&sel.includes(e.uid)){startResize(ev,e,t.dataset.h);return}
    if(t.dataset&&t.dataset.rot)return;
    {const M0=T.model(pf),k1=M0&&cellOfEl(M0,e),cur=sel.length&&byUid(sel[0]);
     if((ev.shiftKey||ev.ctrlKey||ev.metaKey)&&M0&&k1&&cur&&prefixOf(cur)===pf){/* v1.82: Shift / Ctrl + click adds or removes exactly the clicked cell (any type); Shift + arrows still selects a range */
      const p0=pt(ev),kk=cellAt(M0,p0.x,p0.y)||k1,t2=(eLayer(cur)==='lbl'?kk.lbl:kk.rect)||e;
      if(sel.includes(t2.uid)){if(sel.length>1)sel=sel.filter(u=>u!==t2.uid)}else if(!t2.locked)sel=[...sel,t2.uid];
      TM.ea=TM.ef=TM.es=null;refresh()}
     else if(!(sel.length===1&&sel[0]===e.uid)){sel=[e.uid];TM.ea=TM.ef=TM.es=null;refresh()}}
    return}
   exitEdit(false)}               /* click outside the table: finish editing (saved) */
  if(!pf||ev.ctrlKey||ev.metaKey)return;
  const M=T.model(pf);if(!M)return;const p=pt(ev),k=cellAt(M,p.x,p.y);if(!k)return;
  ev.preventDefault();ev.stopImmediatePropagation();hideCm();
  let a={r:k.r,c:k.c};if(ev.shiftKey&&TM.view&&TM.view.prefix===pf&&viewOK())a={r:TM.view.a.r,c:TM.view.a.c};
  applyView(pf,a,{r:k.r,c:k.c});
  drag(m=>{const q=pt(m),kk=cellAt(M,q.x,q.y);if(kk&&(kk.r!==TM.view.b.r||kk.c!==TM.view.b.c))applyView(pf,a,{r:kk.r,c:kk.c})},()=>{})
 },true);
 scroll.addEventListener('pointerdown',ev=>{if(ev.button||!TM.edit)return;if(page.contains(ev.target)||ev.target===page)return;exitEdit(false)},true);
 page.addEventListener('dblclick',ev=>{if(preview||RT.tedit)return;const t=ev.target;if(t.closest&&t.closest('.tm-grip'))return;const e=elOf(ev,t),pf=e&&!e.locked?prefixOf(e):null;
  if(!pf||TM.edit===pf)return;const M=T.model(pf);if(!M)return;const p=pt(ev);
  ev.preventDefault();ev.stopImmediatePropagation();enterEdit(pf,cellAt(M,p.x,p.y)||undefined)},true);
 page.addEventListener('contextmenu',ev=>{if(preview||RT.tedit||TM.edit)return;const e=elOf(ev,ev.target),pf=e&&!e.locked?prefixOf(e):null;if(!pf)return;
  const M=T.model(pf);if(!M)return;const p=pt(ev),k=cellAt(M,p.x,p.y);if(!k)return;
  if(viewOK()&&TM.view.prefix===pf&&TM.view.uids.includes(k.rect.uid))return;applyView(pf,{r:k.r,c:k.c},{r:k.r,c:k.c})},true);

 /* ---------- keyboard ---------- */
 function stepCell(M,k,dr,dc){const g=T.cover(M),r=Math.max(0,Math.min(M.rows.length-1,(dr>0?k.r+k.rs-1:k.r)+dr)),c=Math.max(0,Math.min(M.cols.length-1,(dc>0?k.c+k.cs-1:k.c)+dc));return g[r]&&g[r][c]||k}
 function clearText(){const L=cellLbls().filter(e=>e.type==='textlabel');if(!L.length)return;L.forEach(e=>{e.p.text=''});commit();refresh()}
 document.addEventListener('keydown',ev=>{
  if(preview||RT.tedit)return;const t=ev.target;if(t&&t.matches&&t.matches('input,textarea,select,[contenteditable]'))return;if(dlg.style.display=='flex')return;
  const k=ev.key,eat=()=>{ev.preventDefault();ev.stopImmediatePropagation()};
  if(TM.edit){
   if(k==='Escape'){eat();exitEdit(true);return}
   if(k==='Delete'){eat();delContent();return}
    if(k==='Backspace'){eat();const L=sel.map(byUid).filter(e=>e&&e.type==='textlabel'&&!e.locked);if(L.length){L.forEach(e=>{e.p.text=''});commit();refresh()}else toast('Delete key removes the selected content cell; Table cells ▸ Delete row / Delete col removes rows / columns');return}
   if(/^Arrow/.test(k)&&!ev.ctrlKey&&!ev.metaKey){eat();const M=T.model(TM.edit),els=sel.map(byUid).filter(Boolean),e0=els[0],k0=M&&e0&&cellOfEl(M,e0);
     if(k0){const multi=TM.es===sel[0]&&TM.ea&&TM.ef,g=T.cover(M),fp=multi?TM.ef:{r:k0.r,c:k0.c},fk=(g[fp.r]&&g[fp.r][fp.c])||k0,
      n=stepCell(M,fk,k==='ArrowDown'?1:k==='ArrowUp'?-1:0,k==='ArrowRight'?1:k==='ArrowLeft'?-1:0),layer=eLayer(e0);
      if(ev.shiftKey){eSelect(M,multi?TM.ea:{r:k0.r,c:k0.c},{r:n.r,c:n.c},layer,e0.type)}
      else{const x=layer==='rect'?n.rect:(n.lbl||n.rect);sel=[x.uid];TM.ea=TM.ef=TM.es=null;refresh()}}return}
   return}
  if(!viewOK())return;
  const v=TM.view;
  if(k==='Enter'||k==='F2'){eat();CMD.tbe();return}
  if(k==='Escape'){eat();TM.view=null;sel=[];refresh();return}
  if(k==='Delete'){eat();delContent();return}
   if(k==='Backspace'){eat();clearText();return}
  if(/^Arrow/.test(k)&&!ev.ctrlKey&&!ev.metaKey){eat();const M=T.model(v.prefix);if(!M)return;const dr=k==='ArrowDown'?1:k==='ArrowUp'?-1:0,dc=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
   const g=T.cover(M),ref=ev.shiftKey?v.b:v.a,kk=g[ref.r]&&g[ref.r][ref.c];if(!kk)return;const n=stepCell(M,kk,dr,dc);
   if(ev.shiftKey)applyView(v.prefix,v.a,{r:n.r,c:n.c});else applyView(v.prefix,{r:n.r,c:n.c},{r:n.r,c:n.c})}
 },true);

 /* ---------- toolbox: Table builds the Color Rectangle grid; Open keeps the grid as real cells ---------- */
 {const _ae=addEl;addEl=function(type,x,y){if(type==='table'){tblAskSize(x,y);return null}return _ae.apply(this,arguments)}}
function tblAskSize(x,y){
  const stp=(id,lbl,hint,min,max,val)=>`<div class="tb-row"><div class="tb-lbl"><label for="${id}">${lbl}</label><span>${hint}</span></div><div class="tb-step"><button type="button" class="tb-sb" data-d="-1" data-for="${id}" aria-label="Decrease ${lbl.toLowerCase()}" tabindex="-1">&minus;</button><input id="${id}" type="number" min="${min}" max="${max}" value="${val}" inputmode="numeric"><button type="button" class="tb-sb" data-d="1" data-for="${id}" aria-label="Increase ${lbl.toLowerCase()}" tabindex="-1">+</button></div></div>`;
  showDlg(`<div class="tb-dlg"><div class="tb-head"><div class="tb-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/></svg></div><div><h3>Insert table</h3><div class="tb-sub">Choose the size of the new table.</div></div></div><div class="tb-fields">${stp('tbR','Rows','1 &ndash; 100',1,100,5)}${stp('tbC','Columns','1 &ndash; 50',1,50,4)}</div><div class="tb-prev-wrap"><div class="tb-prev-h"><span>Preview</span><b id="tbInfo"></b></div><div class="tb-prev" id="tbPrev"></div></div><div class="tb-foot"><span class="tb-keys"><kbd>Enter</kbd> create &nbsp;<kbd>Esc</kbd> cancel</span><span class="tb-btns"><button class="b" data-x="1">Cancel</button><button class="b on" id="tbOk">Create table</button></span></div></div>`);
  const R=document.getElementById('tbR'),C=document.getElementById('tbC'),P=document.getElementById('tbPrev'),I=document.getElementById('tbInfo'),OK=document.getElementById('tbOk');
  const val=(el,mx)=>{const n=Math.round(+el.value);return(el.value!==''&&n>=1&&n<=mx)?n:0};
  const draw=()=>{const r=val(R,100),c=val(C,50);R.classList.toggle('bad',!r);C.classList.toggle('bad',!c);OK.disabled=!(r&&c);
   if(!(r&&c)){I.textContent='Enter valid sizes';P.innerHTML='';return}
   const pr=Math.min(r,8),pc=Math.min(c,12);let h='';
   for(let i=0;i<pr;i++)for(let j=0;j<pc;j++)h+='<i'+(i===0?' class="h"':'')+'></i>';
   P.style.gridTemplateColumns='repeat('+pc+',1fr)';P.style.gridTemplateRows='repeat('+pr+',1fr)';P.innerHTML=h;
   I.textContent=r+' \u00d7 '+c+'  \u00b7  '+(r*c).toLocaleString()+' cells'+((r>pr||c>pc)?'  (preview trimmed)':'')};
  const go=()=>{const r=val(R,100),c=val(C,50);if(!(r&&c))return toast('Rows 1 - 100, columns 1 - 50');hideDlg();window.addRectTable(x,y,r,c)};
  box.querySelectorAll('.tb-sb').forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.for),mx=+el.max,n=Math.min(mx,Math.max(1,(Math.round(+el.value)||1)+(+b.dataset.d)));el.value=n;draw();el.focus()});
  [R,C].forEach(i=>{i.oninput=draw;i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};i.onfocus=()=>i.select()});
  OK.onclick=go;draw();setTimeout(()=>{R.focus();R.select()},0)}
 window.cellsToTables=()=>0;window.tblCollapse=els=>els;

 /* ---------- v1.82: alignment for table cells (Arrange > Align and the Table cells > Align group) ----------
    Left / Center / Right set the text alignment AND place the content cell inside its own cell; Top / Middle / Bottom place the content cell inside its own cell.
    The Color Rectangles and the grid never move (the normal Arrange > Align would pull cells out of the grid). */
 function alignCells(how){const pf=activePrefix();if(!pf)return false;const M=T.model(pf);if(!M)return false;
  const L=T.selCells(M).filter(k=>k.lbl&&!k.lbl.locked);if(!L.length){toast('Select table content cells first');return true}
  let moved=0;
  L.forEach(k=>{const b=cellBox(M,k),l=k.lbl,x0=l.x,y0=l.y;
   if(how==='l'||how==='c'||how==='r')l.p.textalign={l:'Left',c:'Center',r:'Right'}[how];
   if(how==='l')l.x=b.x;else if(how==='c')l.x=b.x+Math.round((b.w-l.w)/2);else if(how==='r')l.x=b.x+b.w-l.w;
   else if(how==='t')l.y=b.y;else if(how==='m')l.y=b.y+Math.round((b.h-l.h)/2);else if(how==='b')l.y=b.y+b.h-l.h;
   if(l.x!==x0||l.y!==y0)moved++;
   const q={l:Math.round(l.x-b.x),t:Math.round(l.y-b.y),r:Math.round(b.x+b.w-(l.x+l.w)),b:Math.round(b.y+b.h-(l.y+l.h))};
   k.ins=(Math.abs(q.l)<=2&&Math.abs(q.t)<=2&&Math.abs(q.r)<=2&&Math.abs(q.b)<=2)?null:q});
  if(!moved&&(how==='t'||how==='m'||how==='b')){toast('The content cell already fills its cell - make it smaller (Edit mode) to move it up / down');return true}
  T.emit(M);commit();refresh();return true}
 ['l','c','r','t','m','b'].forEach(h=>{const key='a'+h,o=CMD[key];CMD[key]=function(){if(activePrefix()&&alignCells(h))return;return o&&o.apply(this,arguments)}});
 CMD.gat=()=>alignCells('t');CMD.gam=()=>alignCells('m');CMD.gab=()=>alignCells('b');
 {const g=RIB.gtable.find(x=>x[0]==='Align');if(g)g[1].push(['⤒','gat','Content cell to the top of its cell'],['↕','gam','Content cell to the middle of its cell'],['⤓','gab','Content cell to the bottom of its cell'])}
 /* Arrange > Align is normally disabled for a single cell: enable it while table cells are selected */
 {const _rr=renderRibbon;renderRibbon=function(){const r=_rr.apply(this,arguments);try{if(activePrefix())['al','ac','ar','at','am','ab'].forEach(k=>{const b=document.querySelector('#rib [data-c="'+k+'"]');if(b)b.disabled=false})}catch(x){}return r}}
 /* ---------- v1.83: table-level Header / Body properties (click the table -> Properties panel) ----------
    Header = row 1, Body = the other rows. Every value is written to the Color Rectangle / content cells of that part, so the table stays a plain grid of native cells.
    Border Style: None / All (the Color Rectangle's own border) / Left / Top / Right / Bottom (a thin Color Rectangle of the chosen colour and thickness on that side of every cell). */
 OPEN.add('Header');OPEN.add('Body');OPEN.add('Table');
 const FMEM={},readFrame=M=>{for(const k of M.cells)for(const d of ['fa','fl','ft','fr','fb']){const o=(k.lines||{})[d];if(o)return{t:o.t,color:hx6(o.e.p.border_color||o.e.p.color1)}}return null};
 const SIDES={left:'l',top:'t',right:'r',bottom:'b'},SIDEN={l:'left',t:'top',r:'right',b:'bottom'},BMEM={},ZEB={};
 const secCells=(M,s)=>M.cells.filter(k=>s==='h'?k.r===0:k.r>0).sort((a,b)=>a.r-b.r||a.c-b.c);
 const hx6=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):'#000000';
 const csKey=v=>{const n=String(v||'').toLowerCase().replace(/[\s_-]+/g,'');return /linear/.test(n)?'lineargradient':/radial/.test(n)?'radialgradient':'solid'};
 function setC1(rect,col){rect.p.color1=col;if(!(+rect.p.border_thickness>0))rect.p.border_color=col;const L=rect.p.digitaltransform,n=Array.isArray(L)&&L.find(q=>q&&q._nodata);if(n)n.color1=col}
 function readBorder(k,mkey){const ls=k.lines||{},sd=['l','t','r','b'].filter(x=>ls[x]),mem=BMEM[mkey]||{};
  if(sd.length)return{style:SIDEN[sd[0]],color:hx6(ls[sd[0]].e.p.color1),t:ls[sd[0]].t};
  if(k.bt>0)return{style:'all',color:hx6(k.rect.p.border_color||'#94a3b8'),t:k.bt};
  return{style:'none',color:mem.color||hx6(k.rect.p.border_color||'#94a3b8'),t:mem.t||1}}
 function readSec(M,s,pf){const L=secCells(M,s),k=L[0];if(!k)return null;
  const p=k.rect.p,lb=(L.find(x=>x.lbl)||{}).lbl,lp=lb?lb.p:{},o={
   back:hx6(p.color1),c2:p.color2||'',cs:csKey(p.colorstyle),angle:+p.angle||0,radius:+p.corner_radius||0,opacity:(p.opacity===undefined||p.opacity==='')?100:+p.opacity,
   fcolor:hx6(lp.fontcolor||'#111827'),fsize:+lp.fontsize||13,bold:/B/.test(String(lp.fontstyle||'')),align:lp.textalign||'Center',bd:readBorder(k,pf+s),zebra:false,stripe:ZEB[pf]||'#f1f5f9'};
  if(s==='b'){const k2=L.find(x=>x.r===2);if(k2&&hx6(k2.rect.p.color1).toLowerCase()!==o.back.toLowerCase()){o.zebra=true;o.stripe=hx6(k2.rect.p.color1)}}
  return o}
 function applyBody(M,st,setR){secCells(M,'b').forEach(k=>{const p=k.rect.p,z=st.zebra&&k.r%2===0;
  setC1(k.rect,z?st.stripe:st.back);p.colorstyle=z?'solid':st.cs;p.color2=z?'':st.c2;p.angle=st.angle;if(setR)p.corner_radius=st.radius;p.opacity=st.opacity})}
 function setBorder(M,s,prop,v,pf){const L=secCells(M,s),cur=readBorder(L[0],pf+s),mem=BMEM[pf+s]||(BMEM[pf+s]={});
  let st=cur.style,color=cur.color,t=cur.t;
  if(prop==='style')st=v;else if(prop==='color')color=v;else if(prop==='t')t=Math.max(1,Math.min(20,Math.round(v)||1));
  mem.color=color;mem.t=t;
  L.forEach(k=>{const old=k.lines||{};k.lines={};Object.keys(old).forEach(d=>{if(d[0]==='f')k.lines[d]=old[d]});
   if(st==='all'){k.bt=t;k.rect.p.border_color=color;k.rect.p.border_thickness=t}
   else{k.bt=0;k.rect.p.border_thickness=0;k.rect.p.border_color=k.rect.p.color1;if(st!=='none'){const sd=SIDES[st],o=old[sd]||{e:T.mkLine(color)};o.t=t;setC1(o.e,color);k.lines[sd]=o}}})}
 function tblSet(key,v,done){const v0=TM.view;if(!v0)return;const pf=v0.prefix,M=T.model(pf);if(!M)return;
  const parts=key.split('.'),s=parts[0],prop=parts.slice(1).join('.');if(key==='t.gap')M.gap=Math.max(0,Math.min(20,Math.round(v)||0));
  if(key==='t.radius')T.cornerCells(M).forEach(k=>{k.rect.p.corner_radius=Math.max(0,Math.min(200,Math.round(v)||0))});
  if(key==='t.fw'||key==='t.fc'){const cur=readFrame(M)||{t:0,color:FMEM[pf]||'#1e293b'};
   if(key==='t.fw')cur.t=Math.max(0,Math.min(20,Math.round(v)||0));else{cur.color=v;if(!cur.t)cur.t=2}
   FMEM[pf]=cur.color;M.frame=cur}
  const L=s==='t'?[1]:secCells(M,s);if(!L.length)return;
  if(s==='t'){}
  else if(prop.indexOf('bd.')===0)setBorder(M,s,prop.slice(3),v,pf);
  else if(s==='b'&&/^(back|c2|cs|angle|radius|opacity|zebra|stripe)$/.test(prop)){const st=readSec(M,'b',pf);
   if(prop==='zebra'&&!v)ZEB[pf]=st.stripe;if(prop==='stripe')ZEB[pf]=v;
   st[prop]=v;if(prop==='cs'&&v!=='solid'&&!st.c2)st.c2='#16a34a';
   if(prop==='zebra'&&v&&!M.cells.some(k=>k.r===2)){toast('Add a second body row to see striped rows');st.zebra=false}
   applyBody(M,st,prop==='radius')}
  else if(prop==='back')L.forEach(k=>setC1(k.rect,v));
  else if(prop==='radius')L.forEach(k=>{k.rect.p.corner_radius=v});
  else L.forEach(k=>{const lb=k.lbl;if(!lb)return;const q=lb.p;
   if(prop==='fcolor')q.fontcolor=v;else if(prop==='fsize')q.fontsize=Math.max(6,v);else if(prop==='align')q.textalign=v;
   else if(prop==='bold'){let f=String(q.fontstyle||'').replace('B','');if(v)f+='B';q.fontstyle=f}});
  T.emit(M);
  {const M3=T.model(pf);if(M3){const fresh=T.uids(M3.cells);v0.uids=fresh;sel=fresh.slice()}}  /* border lines may have been added / removed: keep the selection in step so Select mode stays active */
  if(done){applyView(pf,v0.a,v0.b);commit()}else{renderCanvas();try{paintOverlay()}catch(x){}}}
 window.tblPanelHTML=function(pf){const M=T.model(pf);if(!M)return'';
  const fld=(l,h)=>`<div class="f"><label>${esc(l)}</label>${h}</div>`,
   col=(l,k,v)=>fld(l,`<span class="cw"><input type="color" data-tbp="${k}" value="${hx6(v)}"><input type="text" class="hex" data-tbp="${k}" value="${esc(v)}" placeholder="#RRGGBB"></span>`),
   num=(l,k,v,mn,mx)=>fld(l,`<input type="number" data-tbp="${k}" value="${v}" min="${mn}" max="${mx}">`),
   sel=(l,k,v,o)=>fld(l,`<select data-tbp="${k}">${o.map(q=>`<option value="${q[0]}"${q[0]===v?' selected':''}>${esc(q[1])}</option>`).join('')}</select>`),
   chk=(l,k,v)=>fld(l,`<input type="checkbox" data-tbp="${k}"${v?' checked':''}>`),
   rng=(l,k,v)=>fld(l,`<span class="cw" style="align-items:center"><input type="range" min="0" max="100" data-tbp="${k}" value="${v}" style="flex:1"><span style="min-width:28px;text-align:right">${v}</span></span>`),
   AL=[['Left','Left'],['Center','Center'],['Right','Right']],
   BS=[['none','None'],['all','All'],['left','Left'],['top','Top'],['right','Right'],['bottom','Bottom']],
   CS=[['solid','Solid'],['lineargradient','Linear Gradient'],['radialgradient','Radial Gradient']],
   bdr=(s,b)=>sel('Border Style',s+'.bd.style',b.style,BS)+col('Border Color',s+'.bd.color',b.color)+num('Border Thickness',s+'.bd.t',b.t,1,20),
   txt=(s,o)=>col('Font Color',s+'.fcolor',o.fcolor)+num('Font Size',s+'.fsize',o.fsize,6,200)+(s==='h'?chk('Bold',s+'.bold',o.bold):'')+sel('Text Alignment',s+'.align',o.align,AL),
   H=readSec(M,'h',pf),B=readSec(M,'b',pf);
  let h=`<details data-g="Table"${OPEN.has('Table')?' open':''}><summary>Table</summary><div>${num('Cell Gap (px)','t.gap',M.gap||0,0,20)}${num('Table Radius (px)','t.radius',+((T.cornerCells(M)[0]||{rect:{p:{}}}).rect.p.corner_radius)||0,0,200)}${num('Frame Thickness (px)','t.fw',(readFrame(M)||{t:0}).t,0,20)}${col('Frame Color','t.fc',(readFrame(M)||{color:FMEM[pf]||'#1e293b'}).color)}</div></details>`;
  if(H)h+=`<details data-g="Header"${OPEN.has('Header')?' open':''}><summary>Header</summary><div>${col('Header Background','h.back',H.back)}${txt('h',H)}${num('Corner Radius','h.radius',H.radius,0,200)}${bdr('h',H.bd)}</div></details>`;
  if(B)h+=`<details data-g="Body"${OPEN.has('Body')?' open':''}><summary>Body</summary><div>${col('Color 1 (Background)','b.back',B.back)}${col('Color 2 (gradient)','b.c2',B.c2||'#16a34a')}${sel('Color Style','b.cs',B.cs,CS)}${num('Gradient Angle','b.angle',B.angle,-360,360)}${num('Corner Radius','b.radius',B.radius,0,200)}${rng('Opacity','b.opacity',B.opacity)}${chk('Striped Rows','b.zebra',B.zebra)}${col('Stripe Color','b.stripe',B.stripe)}${txt('b',B)}${bdr('b',B.bd)}</div></details>`;
  return h}
 const onTbp=(ev,done)=>{const i=ev.target;if(!i||!i.dataset||!i.dataset.tbp||!viewOK())return;ev.stopPropagation();
  const key=i.dataset.tbp;let v=i.type==='checkbox'?i.checked:i.value;
  if(i.type==='color'){const t=i.parentElement.querySelector('.hex');if(t)t.value=v}
  else if(i.classList.contains('hex')){if(!/^#[0-9a-f]{6}$/i.test(v))return;const c=i.parentElement.querySelector('input[type=color]');if(c)c.value=v}
  else if(i.type==='number'||i.type==='range'){if(v===''||!isFinite(+v))return;v=+v;if(i.type==='range'&&i.nextElementSibling)i.nextElementSibling.textContent=v}
  tblSet(key,v,done)};
 pane.addEventListener('input',ev=>onTbp(ev,false),true);pane.addEventListener('change',ev=>onTbp(ev,true),true);
 try{refresh()}catch(x){}
})();


/* ---- next script block ---- */
;

/* =====================================================================
   MOBILE / TOUCH UI  (bottom dock, bottom sheets, selection bar, preview toggle)
   All layout is done in styles.css; this block only wires the extra controls.
   ===================================================================== */
(function(){
const MQ=matchMedia('(max-width:900px), (pointer:coarse) and (max-height:520px)'),B=document.body,R=document.documentElement;
const isMob=()=>MQ.matches,G=id=>document.getElementById(id);
B.insertAdjacentHTML('beforeend',
 '<div id="mdock"></div>'+
 '<div id="shead"><span class="st"></span><button class="b" id="shclose" aria-label="Close panel" title="Close">✕</button></div>'+
 '<div id="selbar" role="toolbar" aria-label="Selection actions"><button class="b" data-m="pp" aria-label="Properties">⚙ <span>Properties</span></button><button class="b" data-m="dup" aria-label="Duplicate">⧉ <span>Duplicate</span></button><button class="b dng" data-m="del" aria-label="Delete">🗑</button><button class="b" data-m="none" aria-label="Deselect">✕</button></div>'+
 '<button id="mprev" class="b" aria-label="Preview"></button>');
// dock buttons: icon + label (label is hidden on very narrow phones)
G('dr-tb').innerHTML='<span class="ic">☰</span><span class="tx">Cells</span>';
G('dr-pp').innerHTML='<span class="ic">⚙</span><span class="tx">Properties</span>';
// the three bottom controls live in the dock on mobile and go back to <body> on desktop
function place(){const d=G('mdock'),m=isMob();['dr-tb','zoombar','dr-pp'].forEach(id=>{const e=G(id);if(!e)return;if(m&&e.parentElement!==d)d.appendChild(e);else if(!m&&e.parentElement===d)B.appendChild(e)})}
place();
const sheet=()=>B.classList.contains('show-pp')?G('pp'):B.classList.contains('show-tb')?G('tb'):null;
const closeSheets=()=>B.classList.remove('show-tb','show-pp');
// keep the selected cell visible above the sheet
function reveal(){if(!isMob())return;const n=page.querySelector('.el.sel'),s=G('scroll');if(!n||!s)return;
 const r=s.getBoundingClientRect(),q=n.getBoundingClientRect(),m=28;let dx=0,dy=0;
 if(q.bottom>r.bottom-m)dy=q.bottom-r.bottom+m;if(q.top-dy<r.top+m)dy=q.top-r.top-m;
 if(q.right>r.right-m)dx=q.right-r.right+m;if(q.left-dx<r.left+m)dx=q.left-r.left-m;
 if(dx||dy)s.scrollBy({left:dx,top:dy,behavior:'smooth'})}
function sync(){
 const has=!!sel.length&&!preview;
 B.classList.toggle('has-sel',has);B.classList.toggle('is-prev',!!preview);
 const p=G('mprev');if(p){const t=preview?'✎':'▶';if(p.textContent!==t)p.textContent=t;p.title=preview?'Back to editing':'Preview';p.setAttribute('aria-label',p.title);p.classList.toggle('on',!!preview)}}
// selection bar + preview toggle + close
G('selbar').addEventListener('click',ev=>{const b=ev.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
 if(m=='pp'){B.classList.remove('show-tb');B.classList.add('show-pp')}else if(m=='dup')act.dup();else if(m=='del')act.del();else if(m=='none')act.none()});
G('mprev').addEventListener('click',()=>{act.prev()});
G('shclose').addEventListener('click',closeSheets);
// react to every UI refresh (selection / preview changes)
const _rf2=refresh;refresh=function(){const r=_rf2.apply(this,arguments);try{sync()}catch(e){__dbg(e)}return r};
// when a sheet opens or closes, make sure the selected cell is still on screen
new MutationObserver(()=>{setTimeout(reveal,260)}).observe(B,{attributes:true,attributeFilter:['class']});
// switching to desktop width: drop the sheets
MQ.addEventListener&&MQ.addEventListener('change',()=>{place();if(!isMob())closeSheets();sync()});
// drag the sheet header up / down to resize the sheet
(function(){const h=G('shead');let d=null;
 try{const v=+localStorage.getItem('syn_sheeth');if(v>=140)R.style.setProperty('--sheeth',v+'px')}catch(_e){}
 h.addEventListener('pointerdown',ev=>{if(ev.target.closest('button'))return;const s=sheet();d={y:ev.clientY,h:s?s.offsetHeight:300};try{h.setPointerCapture(ev.pointerId)}catch(_e){}});
 h.addEventListener('pointermove',ev=>{if(!d)return;const mx=Math.round(innerHeight*.78),nh=Math.max(150,Math.min(mx,d.h+(d.y-ev.clientY)));R.style.setProperty('--sheeth',nh+'px')});
 const end=()=>{if(!d)return;d=null;const s=sheet();try{if(s)localStorage.setItem('syn_sheeth',s.offsetHeight)}catch(_e){};reveal()};
 h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end)})();
// handle size follows the zoom so touch handles stay finger-sized
const _rc3=renderCanvas;renderCanvas=function(){const r=_rc3.apply(this,arguments);try{const z=S.zoom||1;page.style.setProperty('--hz',Math.min(4,1/z).toFixed(3));
  page.querySelectorAll('.el.sel').forEach(n=>{const e=byUid(n.dataset.uid);if(!e)return;n.classList.toggle('nsm',e.h*z<84);n.classList.toggle('nwm',e.w*z<84)})}catch(e){__dbg(e)}return r};
// one-time gesture hint
setTimeout(()=>{try{if(isMob()&&!localStorage.getItem('syn_mob_hint')){localStorage.setItem('syn_mob_hint','1');toast('Drag empty space to pan · pinch to zoom · tap a cell to select')}}catch(_e){}},1200);
try{sync();renderCanvas()}catch(e){__dbg(e)}
})();
