/* ===== Synoptix Export window: .json / Reflow / Loading (ReFlow tool V5 engine) ===== */
(function(){
 if(window.__rfxInstalled)return;window.__rfxInstalled=true;
 function RFEngine(D,CFG){
const $=s=>CFG[s]||(CFG[s]={value:'',checked:false,style:{},textContent:''});
const api={msg:''};const toast=m=>{api.msg=m};
function render(){}function apply(){}function panel(){}function nbShow(){}
let cells=D.cells,byId={},tabs=[],carrier=null,sel=new Set(),miss=new Set(),RID=new Set(),MPI=new Set();
const N=v=>parseFloat(v)||0,E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const P=(c,n)=>(c.properties.find(p=>p.name===n)||{}).value,pt=c=>{const v=P(c,'property');return v&&v.name?v.name:''};
function setP(c,n,v){const p=c.properties.find(x=>x.name===n);if(p)p.value=v;else c.properties.push({name:n,value:v,type:''})}
function parse(s){$('#ovn').checked=s.includes('rtspin');if(s.includes('rtspin')){const q=s.match(/tm=setTimeout\(fin,(\d+)\)/);if(q)$('#ovs').value=q[1];const mx=s.match(/setTimeout\(fin,(\d+)\);var T=/);if(mx)$('#ovx').value=Math.max(5,Math.round(mx[1]/1000));const k=s.match(/background:(#[0-9a-fA-F]{6})/);if(k)$('#ovc').value=k[1];const c=s.match(/border-top-color:(#[0-9a-fA-F]{6})/);if(c)$('#osc').value=c[1];const x=s.match(/tt\.textContent='([^']*)'/);$('#ovt').value=x?x[1].replace(/\\u([0-9a-fA-F]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16))):'';['ovc','osc'].forEach(i=>$('#'+i+'h').value=$('#'+i).value)}const m=s.match(/var (T|R)=(\[[\s\S]*?\]);function f/);if(!m)return;try{let a=JSON.parse(m[2].replace(/'((?:[^'\\]|\\.)*)'/g,(_,x)=>JSON.stringify(x.replace(/\\(.)/g,'$1'))));if(m[1]=='R')a=[a];
a.forEach(R=>tabs.push({name:'Table '+(tabs.length+1),rows:R.map(r=>({pitch:r[0],ids:r[1].filter(x=>byId[x]),key:r[1].map(x=>byId[x]&&pt(byId[x])).find(Boolean)||'row'}))}))}catch(e){toast('Existing script not parsed')}}
function mk(){const cs=[...sel].map(i=>byId[i]);if(!cs.length)return toast('Select cells');const g=[],bp={};cs.filter(pt).forEach(c=>(bp[pt(c)]=bp[pt(c)]||[]).push(c));Object.keys(bp).forEach(k=>{let cur=null,t0=0;bp[k].sort((x,y)=>N(x.top)-N(y.top)).forEach(c=>{if(!cur||N(c.top)-t0>30){cur={key:k,ids:[]};g.push(cur);t0=N(c.top)}cur.ids.push(c.id)})});
const rows=g,top=r=>Math.min(...r.ids.map(i=>N(byId[i].top)));if(!rows.length)return toast('No bound cells');rows.sort((a,b)=>top(a)-top(b));
if($('#ab').checked)cs.filter(c=>c.type=='textlabel').forEach(c=>{if(pt(c)){if(String(P(c,'text')||'').trim()!='Text')setP(c,'is_label','true');return}
const r=rows.reduce((a,b)=>Math.abs(top(b)-N(c.top))<Math.abs(top(a)-N(c.top))?b:a);if(Math.abs(top(r)-N(c.top))>60)return;
const v=P(byId[r.ids[0]],'property');setP(c,'property',JSON.parse(JSON.stringify(v)));setP(c,'is_label','true');r.ids.push(c.id)});
rows.forEach((r,i)=>r.pitch=+(i<rows.length-1?top(rows[i+1])-top(r):rows.length>1?rows[i-1].pitch:Math.max(...r.ids.map(x=>N(byId[x].height)))).toFixed(1));
if(!carrier){const c=cells.find(c=>c.type=='textlabel'&&!pt(c)&&!sel.has(c.id));if(c)carrier=c.id}
tabs.forEach(t=>{t.rows.forEach(r=>r.ids=r.ids.filter(i=>!sel.has(i)));t.rows=t.rows.filter(r=>r.ids.length)});tabs=tabs.filter(t=>t.rows.length);miss.clear();tabs.push({name:'Table '+(tabs.length+1),rows});render();toast(rows.length+' rows')}
const okc=c=>pt(c)&&/^(textlabel|digitaltext|valuecommand|selectioncommand|commandbutton|togglebutton|text|analogtext|multistaterectangle|multistateellipse|multistatetriangle|digitalimage|digitalanimation)$/.test(c.type);let autoNote='';
function auto(){if(!D)return toast('Open a file');tabs=[];miss.clear();autoNote='';const MS=()=>Math.max(1,parseInt($('#ms').value)||3);
const tx=c=>String(P(c,'text')||'').trim(),un=c=>c.type=='textlabel'&&!pt(c),col=c=>Math.round(N(c.left)/150);
const hn=cells.filter(c=>un(c)&&/^point\s*name$/i.test(tx(c))),hw=cells.filter(c=>un(c)&&/^point\s*values?$/i.test(tx(c))),G=[],grp=[];
hn.forEach(a=>{const v=hw.filter(b=>Math.abs(N(b.top)-N(a.top))<20&&N(b.left)>N(a.left)).sort((x,y)=>N(x.left)-N(y.left))[0];if(v)G.push({a,v})});
if(G.length){G.forEach(g=>{const x1=N(g.a.left)-15,x2=N(g.v.left)+N(g.v.width)+15,y0=N(g.a.top)+N(g.a.height)-5,nx=G.filter(o=>o!==g&&Math.abs(N(o.a.left)-N(g.a.left))<50&&N(o.a.top)>N(g.a.top)).map(o=>N(o.a.top)),y1=nx.length?Math.min(...nx)-5:1e12;
const inb=c=>c!==g.a&&c!==g.v&&N(c.top)>=y0&&N(c.top)<y1&&N(c.left)>=x1&&N(c.left)<x2,bd=cells.filter(c=>inb(c)&&okc(c));if(!bd.length)return;
const lb=cells.filter(c=>inb(c)&&un(c)&&N(c.left)<N(g.v.left)-5&&bd.some(o=>Math.abs(N(o.top)-N(c.top))<45));grp.push(bd.concat(lb))});
const cl=new Set(grp.flat().map(c=>c.id)),cnt={};cells.filter(okc).forEach(c=>cnt[col(c)]=(cnt[col(c)]||0)+1);const xlo=Math.min(...G.map(g=>N(g.a.left)))-100,xhi=Math.max(...G.map(g=>N(g.v.left)+N(g.v.width)))+100,ur=cells.filter(c=>okc(c)&&cnt[col(c)]>=MS()&&!cl.has(c.id)&&N(c.left)>=xlo&&N(c.left)<=xhi);
if(ur.length)autoNote=ur.length+' stacked bound cell(s) are outside every Point Name / Point Value table (e.g. '+pt(ur[0])+'), check them manually';
if(G.length<hn.length||G.length<hw.length)autoNote+=(autoNote?'. ':'')+'Some Point Name / Point Value headers could not be paired';}
else{const cnt={};cells.filter(okc).forEach(c=>cnt[col(c)]=(cnt[col(c)]||0)+1);const b=cells.filter(c=>okc(c)&&cnt[col(c)]>=MS());if(b.length>=3){
/* side-by-side blocks (label column + value cells, then another label column further right) become separate tables */
const tb=b.filter(o=>!/^(multistate|digitalimage|digitalanimation)/.test(o.type)),bl=c=>un(c)&&tb.some(o=>Math.abs(N(o.top)-N(c.top))<20&&N(o.left)>N(c.left)+N(c.width)*.4&&N(o.left)-N(c.left)<300),ls=cells.filter(bl).map(c=>N(c.left)).sort((p,q)=>p-q),cl=[];
ls.forEach(x=>{const l=cl[cl.length-1];if(l&&x-l.max<=15){l.max=x;l.n++}else cl.push({min:x,max:x,n:1})});const lc=cl.filter(k=>k.n>=MS());
if(lc.length>=2){lc.forEach((k,i)=>{const x1=k.min-20,x2=i<lc.length-1?lc[i+1].min-20:1e12,bd=b.filter(c=>N(c.left)>=x1&&N(c.left)<x2);if(!bd.length)return;const xl=Math.max(...bd.map(c=>N(c.left)));
grp.push(bd.concat(cells.filter(c=>un(c)&&N(c.left)>=x1&&N(c.left)<x2&&N(c.left)<xl&&bd.some(o=>!/^(multistate|digitalimage|digitalanimation)/.test(o.type)&&Math.abs(N(o.top)-N(c.top))<22))))});autoNote='No Point Name / Point Value headers found, split '+grp.length+' side-by-side column block(s) into separate tables'}
else{const tp=b.map(c=>N(c.top)),mn=Math.min(...tp)-45,mx=Math.max(...tp)+45,xl=Math.max(...b.map(c=>N(c.left)));
grp.push(b.concat(cells.filter(c=>un(c)&&N(c.top)>=mn&&N(c.top)<=mx&&N(c.left)<xl&&b.some(o=>Math.abs(N(o.top)-N(c.top))<45))));autoNote='No Point Name / Point Value headers found, used column grouping as a single table'}}}
if(!grp.length)return toast('No table found');
grp.forEach(ids=>{sel.clear();ids.forEach(c=>sel.add(c.id));mk()});sel.clear();apply();panel();
nbShow();toast(G.length?grp.length+' table(s) from '+G.length+' header pair(s)'+(autoNote?' (see Validate)':''):grp.length+' table(s) (no headers found)')}
let hv=null,VR=[],base=[],pbase=[],ord='',dbase='';
function snap(){base=cells.map(c=>{const{properties,bg,...r}=c;return JSON.stringify(r)+'|'+(bg?bg.length:0)});pbase=cells.map(c=>new Map((c.properties||[]).map(p=>[p.name,JSON.stringify(p)])));ord=cells.map(c=>c.id).join('\n');dbase=JSON.stringify(Object.fromEntries(Object.entries(D).filter(k=>k[0]!='cells')))}
function deep(){const o=[],A=(l,m,ids)=>o.push({l,m,ids:ids||[]});
if(!D||!Array.isArray(D.cells))return[{l:'error',m:'No cells array in JSON',ids:[]}];
const bd=cells.filter(c=>!c||!c.id||!Array.isArray(c.properties));
if(bd.length){A('error',bd.length+' cell(s) missing id or properties array (malformed JSON)');return o}
const cn={};cells.forEach(c=>cn[c.id]=(cn[c.id]||0)+1);const du=Object.keys(cn).filter(k=>cn[k]>1);if(du.length)A('error',du.length+' duplicate cell id(s)',du);
const nf=cells.filter(c=>['left','top','width','height'].some(k=>!isFinite(parseFloat(c[k]))));if(nf.length)A('warn',nf.length+' cell(s) with non-numeric position or size',nf.map(c=>c.id));
const seen={},inRow=new Set(),bands=[];
if(!tabs.length)A($('#ovn').checked?'info':'warn',$('#ovn').checked?'No tables: overlay-only export (no reflow)':'No tables defined: export will only remove old reflow scripts');
tabs.forEach((t,ti)=>{const nm=t.name,tops=t.rows.map(r=>r.ids.length?Math.min(...r.ids.map(i=>byId[i]?N(byId[i].top):0)):0);
if(t.rows.length<2)A('warn',nm+': only '+t.rows.length+' row(s), nothing to reflow');
t.rows.forEach((r,ri)=>{const lb=nm+' row '+(ri+1)+' ('+r.key+')';
if(!r.ids.length){A('error',lb+': empty row');return}
const cs=r.ids.map(i=>byId[i]);if(cs.some(c=>!c)){A('error',lb+': references a missing cell',r.ids);return}
r.ids.forEach(i=>{if(seen[i])A('error',lb+': cell already used in '+seen[i],[i]);seen[i]=nm+' row '+(ri+1);inRow.add(i);
if(/[%"\x00-\x1f\u2028\u2029]/.test(i))A('error',lb+': unsafe character in cell id',[i]);else if(i.indexOf('#')>=0)A('warn',lb+': # in cell id may cut the javascript: URL',[i])});
const un=cs.filter(c=>!pt(c));if(un.length)A('error',lb+': '+un.length+' cell(s) have no point binding, row will never collapse',un.map(c=>c.id));
const nm2=[...new Set(cs.map(pt).filter(Boolean))];if(nm2.length>1)A('error',lb+': cells bound to '+nm2.length+' different points, row collapses only when ALL are missing',r.ids);
const lb2=cs.filter(c=>c.type=='textlabel'&&pt(c)&&P(c,'is_label')!='true'&&String(P(c,'text')||'').trim()!='Text');if(lb2.length)A('error',lb+': bound label(s) without Act as a Label, they would show the point value',lb2.map(c=>c.id));
const pj=new Set(cs.filter(pt).map(c=>JSON.stringify(P(c,'property'))));if(pj.size>1&&nm2.length==1)A('warn',lb+': same point but property definitions differ between cells',r.ids);
const tp=cs.map(c=>N(c.top)),sp=Math.max(...tp)-Math.min(...tp);if(sp>30)A('warn',lb+': cells spread '+sp.toFixed(0)+'px vertically, one may belong to another row',r.ids);
if(cs.some(c=>P(c,'has_border')=='true'))A('warn',lb+': border will not move',r.ids);
if(!isFinite(r.pitch)||r.pitch<=0)A('error',lb+': invalid pitch '+r.pitch);
else{if(r.pitch>600)A('warn',lb+': very large pitch '+r.pitch);if(ri<t.rows.length-1){const g=tops[ri+1]-tops[ri];if(Math.abs(g-r.pitch)>2)A('warn',lb+': pitch '+r.pitch+' differs from real gap '+g.toFixed(1)+'px to next row',r.ids)}}
if(ri&&tops[ri]<tops[ri-1])A('error',lb+': rows are not in top-to-bottom order')});
const pc={};t.rows.forEach(r=>(pc[r.key]=pc[r.key]||[]).push(r));Object.keys(pc).forEach(k=>{if(pc[k].length>1){const nmz=pc[k].map(r=>{const c=r.ids.map(i=>byId[i]).find(c=>c&&c.type=='textlabel'&&P(c,'text')&&String(P(c,'text')).trim()!='Text');return c?String(P(c,'text')).trim():'(no label)'});A('warn',nm+': point "'+k+'" is bound on '+pc[k].length+' different rows ('+nmz.join(', ')+'), likely a copy/paste binding, rebind the wrong ones in RT Editor',pc[k].flatMap(r=>r.ids))}});const all=t.rows.flatMap(r=>r.ids.map(i=>byId[i])).filter(Boolean);
if(all.length)bands.push([Math.min(...all.map(c=>N(c.left))),Math.max(...all.map(c=>N(c.left)+N(c.width))),Math.min(...all.map(c=>N(c.top))),Math.max(...all.map(c=>N(c.top)+N(c.height))),nm])});
for(let a=0;a<bands.length;a++)for(let b=a+1;b<bands.length;b++){const p=bands[a],q=bands[b];if(p[0]<q[1]&&q[0]<p[1]&&p[2]<q[3]&&q[2]<p[3])A('warn',p[4]+' and '+q[4]+' overlap, rows may collide when shifted')}
const sr=cells.filter(c=>!inRow.has(c.id)&&c.id!==carrier&&bands.some(b=>N(c.left)>=b[0]-10&&N(c.left)+N(c.width)<=b[1]+10&&N(c.top)>=b[2]-5&&N(c.top)+N(c.height)<=b[3]+5));
if(sr.length){const ty={};sr.forEach(c=>ty[c.type]=(ty[c.type]||0)+1);A('warn',sr.length+' cell(s) inside a table area are not in any row and will NOT move ('+Object.keys(ty).map(k=>k+' x'+ty[k]).join(', ')+')',sr.map(c=>c.id))}
const nb=cells.filter(c=>!inRow.has(c.id)&&c.type=='textlabel'&&P(c,'is_label')=='true'&&!pt(c));if(nb.length)A('info',nb.length+' label(s) outside tables have Act as a Label but no point (they never hide)',nb.map(c=>c.id));
if(tabs.some(t=>t.rows.length)){
if(!carrier)A('error','No carrier set: select a static unbound cell and click Set carrier');
else{const c=byId[carrier];if(!c)A('error','Carrier cell not found in page');else{
if(pt(c))A('error','Carrier is bound to a point: the viewer hides it when the point is missing and the script would not run',[carrier]);
if(inRow.has(carrier))A('error','Carrier is also a table cell',[carrier]);
const ip=c.properties.find(p=>p.name=='initcmd');if(ip&&ip.value&&String(ip.value).indexOf('__rtr')<0)A('warn','Carrier already has an Init Command: export will ask before overwriting',[carrier])}}
let sc='';try{sc=script()}catch(x){A('error','Script generation failed: '+x.message)}
if(sc){if(sc.indexOf('javascript:')!==0)A('error','Script does not start with javascript:');if(!/;void 0$/.test(sc))A('error','Script does not end with ;void 0');
if(sc.indexOf('%')>=0)A('error','Script contains a percent sign');if(sc.indexOf('"')>=0)A('error','Script contains a double quote');if(/[\r\n\u2028\u2029]/.test(sc))A('error','Script is not a single line');
if(sc.length>20000)A('error','Script over 20k chars ('+sc.length+')');else A('info','Script size '+sc.length+' chars');
try{new Function(sc.slice(11).replace(/;void 0$/,''))}catch(x){A('error','Script syntax error: '+x.message)}
try{const m=sc.match(/var T=(\[[\s\S]*?\]);function f/),a=JSON.parse(m[1].replace(/'((?:[^'\\]|\\.)*)'/g,(_,x)=>JSON.stringify(x.replace(/\\(.)/g,'$1')))),want=tabs.map(t=>t.rows.filter(r=>r.ids.length).map(r=>[r.pitch,r.ids]));if(JSON.stringify(a)!=JSON.stringify(want))A('error','Script data does not match the tables (round-trip mismatch)');else A('ok','Script data round-trips exactly to the tables')}catch(x){A('error','Script data could not be re-read: '+x.message)}}}
if(autoNote)A('warn',autoNote);const stl=cells.filter(c=>c.id!==carrier&&String(P(c,'initcmd')||'').indexOf('__rtr')>=0);if(stl.length)A('info',stl.length+' old reflow script(s) on other cells will be removed on export',stl.map(c=>c.id));
if(dbase!==JSON.stringify(Object.fromEntries(Object.entries(D).filter(k=>k[0]!='cells'))))A('error','Top-level page fields changed vs original');
if(ord!==cells.map(c=>c.id).join('\n'))A('error','Cell order or count changed vs original (layer order would change)');
else{const ch=[],ux=[],md={};cells.forEach((c,i)=>{const{properties,bg,...r}=c;if(base[i]!==JSON.stringify(r)+'|'+(bg?bg.length:0))ch.push(c.id);const m=new Map(c.properties.map(p=>[p.name,JSON.stringify(p)])),b0=pbase[i];new Set([...m.keys(),...b0.keys()]).forEach(n=>{if(m.get(n)!==b0.get(n)){(md[c.id]=md[c.id]||[]).push(n);if(['property','is_label','initcmd'].indexOf(n)<0)ux.push(c.id)}})});
if(ch.length)A('error',ch.length+' cell(s) changed position, size, type or layer fields vs original',ch);else A('ok','All '+cells.length+' cells keep identical position, size, type and layer order');
if(ux.length)A('error',ux.length+' cell(s) have unexpected property changes',ux);
const mk2=Object.keys(md),sy=mk2.filter(k=>!inRow.has(k)&&k!==carrier&&!RID.has(k)&&!MPI.has(k)&&md[k].some(n=>n!='initcmd'));
if(sy.length)A('warn',sy.length+' cell(s) were bound or modified but are in no table (left over from a deleted table), they will export changed',sy);
A('info',mk2.length+' cell(s) differ from the original so far ('+mk2.filter(k=>md[k].indexOf('is_label')>=0||md[k].indexOf('property')>=0).length+' bound labels/cells, '+mk2.filter(k=>md[k].indexOf('initcmd')>=0).length+' script changes)')}
try{const s=JSON.stringify(D,null,2);JSON.parse(s);A('ok','Export JSON re-parses OK ('+(s.length/1048576).toFixed(1)+' MB)')}catch(x){A('error','Export JSON invalid: '+x.message)}
if(!o.some(x=>x.l=='error'||x.l=='warn'))o.unshift({l:'ok',m:'No issues found',ids:[]});
const rk={error:0,warn:1,ok:2,info:3};o.sort((p,q)=>rk[p.l]-rk[q.l]);return o}
function lp(c,n){const a=c.properties.filter(p=>p.name===n&&p.value);return a.length?a[a.length-1].value:''}
function du(b){if(typeof b!='string'||b.length<40)return '';if(b.indexOf('data:')==0)return b;const m=b.indexOf('iVBOR')==0?'png':b.indexOf('R0lGOD')==0?'gif':b.indexOf('/9j/')==0?'jpeg':(b.indexOf('PHN2Zy')==0||b.indexOf('PD94')==0)?'svg+xml':'png';return 'data:image/'+m+';base64,'+b}
function gimg(c){const R=D.resources||{},f=x=>x&&(R['resources/images/'+x]||R['resources/animations/'+x]||R[x]),t=c.type;let v='';
if(t=='digitalimage')v=f(lp(c,'default_image'));
else if(t=='digitalanimation'){const a=lp(c,'animated_image');v=(typeof a=='string'&&a.length>=40)?a:f(lp(c,'default_image'))}
else v=lp(c,'shape_image')||lp(c,'control_image');
return du(v)}
function fixKeys(){tabs.forEach(t=>t.rows.forEach(r=>{r.key=r.ids.map(i=>byId[i]&&pt(byId[i])).find(Boolean)||'row'}))}
function mapIss(){const o=[],lab=r=>{const c=r.ids.map(i=>byId[i]).find(c=>c&&c.type=='textlabel'&&P(c,'text')&&String(P(c,'text')).trim()!='Text');return c?String(P(c,'text')).trim():'no label'};
tabs.forEach(t=>{const pc={};t.rows.forEach(r=>(pc[r.key]=pc[r.key]||[]).push(r));Object.keys(pc).forEach(k=>{if(pc[k].length>1)o.push({m:t.name+': "'+k+'" is mapped to '+pc[k].length+' different rows ('+pc[k].map(lab).join(', ')+'), the wrong ones need their own point',ids:pc[k].flatMap(r=>r.ids)})});
t.rows.forEach(r=>{const ps=[...new Set(r.ids.map(i=>pt(byId[i])).filter(Boolean))];if(ps.length>1)o.push({m:t.name+': row "'+lab(r)+'" mixes '+ps.length+' different points ('+ps.join(' / ')+')',ids:r.ids})})});return o}
function selRow(id){const k=pt(byId[id]);if(!k)return;cells.forEach(c=>{if(pt(c)==k)sel.add(c.id)});apply();panel()}
const esc=s=>s.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
function hs(t){let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return(h>>>0).toString(36)}
function script(){const T=$('#oom').checked?'':tabs.filter(t=>t.rows.length).map(t=>'['+t.rows.filter(r=>r.ids.length).map(r=>'['+r.pitch+',['+r.ids.map(i=>"'"+esc(i)+"'").join(',')+']]').join(',')+']').join(','),O=ov(),K=hs(T+'|'+O);
return "javascript:(function(){var K='"+K+"';if(window.__rtr&&window.__rtr.k===K)return;if(window.__rtr&&window.__rtr.s)try{window.__rtr.s()}catch(e){}window.__rtr={k:K};"+O+"var T=["+T+"];function f(){var m={};[].forEach.call(document.querySelectorAll('[cellid]'),function(e){m[e.getAttribute('cellid')]=e});T.forEach(function(R){var s=0;R.forEach(function(r){var es=r[1].map(function(i){return m[i]}).filter(Boolean);if(!es.length)return;if(es.every(function(e){return e.classList.contains('hidecell')})){s+=r[0];return}es.forEach(function(e){e.style.transform=s?'translateY(-'+s+'px)':''})})})}var t,iv,mo=new MutationObserver(g);function g(){clearTimeout(t);t=setTimeout(f,60)}mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});g();iv=setInterval(f,3000);window.__rtr.s=function(){mo.disconnect();clearInterval(iv);clearTimeout(t)}})();void 0"}
function ov(){if(!$('#ovn').checked&&!$('#oom').checked)return '';const s=Math.max(100,parseInt($('#ovs').value)||300),x=Math.max(5,parseInt($('#ovx').value)||30)*1000,c=/^#[0-9a-fA-F]{3,8}$/.test($('#ovc').value)?$('#ovc').value:'#ffffff',k=/^#[0-9a-fA-F]{3,8}$/.test($('#osc').value)?$('#osc').value:'#1a6bff',tx=ovTxJ(),pw=Math.max(0,Math.round(parseFloat($('#opw').value))||0),ph=Math.max(0,Math.round(parseFloat($('#oph').value))||0);
return "var o=document.createElement('div'),sp=document.createElement('div'),st=document.createElement('style'),tm,pi,got=0,fd=0,mt,ob,el,pos=function(){if(!el||!el.isConnected)el=document.querySelector('[id^=rtmaincontainer],[id^=rtfullcontainer]');if(!el){o.style.display='none';return}o.style.display='flex';var r=el.getBoundingClientRect(),k=el.offsetWidth?r.width/el.offsetWidth:1;o.style.left=r.left+'px';o.style.top=r.top+'px';o.style.width=("+pw+"?"+pw+"*k:r.width)+'px';o.style.height=("+ph+"?"+ph+"*k:r.height)+'px'},fin=function(){if(fd)return;fd=1;clearTimeout(tm);clearTimeout(mt);f();o.style.opacity=0;setTimeout(function(){clearInterval(pi);if(ob)ob.disconnect();removeEventListener('resize',pos);o.remove()},450)},ck=function(l){if(!el)pos();for(var i=0;i<l.length;i++){var n=l[i].target;if(n.nodeType==3)n=n.parentNode;if(n&&n.closest&&n.closest('[cellid]')){got=1;break}}if(got){clearTimeout(tm);tm=setTimeout(fin,"+s+")}};st.textContent='@keyframes rtspin{to{transform:rotate(360deg)}}';o.style.cssText='position:fixed;display:none;left:0;top:0;width:0;height:0;background:"+c+";z-index:100;align-items:center;justify-content:center;flex-direction:column;transition:opacity .4s';sp.style.cssText='width:44px;height:44px;border:4px solid rgba(128,128,128,.25);border-top-color:"+k+";border-radius:50px;animation:rtspin .8s linear infinite';o.appendChild(st);o.appendChild(sp);"+(tx?"var tt=document.createElement('div'),dd=document.createElement('span'),n=0,iv;tt.style.cssText='margin-top:14px;font:600 15px sans-serif;letter-spacing:.5px;color:"+k+"';tt.textContent='"+tx+"';dd.style.cssText='display:inline-block;width:20px;text-align:left';tt.appendChild(dd);o.appendChild(tt);iv=setInterval(function(){if(!o.isConnected){clearInterval(iv);return}n=n>2?0:n+1;dd.textContent='...'.slice(0,n)},400);":"")+"document.documentElement.appendChild(o);pos();pi=setInterval(pos,250);addEventListener('resize',pos);ob=new MutationObserver(ck);ob.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class'],childList:true,characterData:true});mt=setTimeout(fin,"+x+");"}
function pick(){if(!carrier){const c0=cells.find(c=>c.type=='textlabel'&&!pt(c));if(c0)carrier=c0.id}return carrier}
function odeep(){const o=[],A=(l,m,ids)=>o.push({l,m,ids:ids||[]});if(!D||!Array.isArray(D.cells))return[{l:'error',m:'No cells array in JSON',ids:[]}];const k=pick();if(!k)A('error','No unbound label found to carry the script. Select a static label and click Set carrier');else{const c=byId[k];if(pt(c))A('error','Carrier is bound to a point, pick an unbound label',[k]);const p=P(c,'initcmd');if(p&&String(p).indexOf('__rtr')<0)A('warn','Carrier already has an Init Command: export will ask before overwriting',[k])}
const s=script();if(/[%"\x00-\x1f]/.test(s))A('error','Script contains a forbidden character (percent, double quote or control character)');if(s.length>20000)A('warn','Script is over 20k chars');
const st=cells.filter(c=>c.id!==k&&String(P(c,'initcmd')||'').indexOf('__rtr')>=0);if(st.length)A('info',st.length+' old reflow/overlay script(s) on other cells will be removed',st.map(c=>c.id));
A('info','Overlay-only mode: no reflow, '+s.length+' chars, carrier '+(k?k.slice(0,40):'none'));
if(!o.some(x=>x.l=='error'||x.l=='warn'))o.unshift({l:'ok',m:'No issues found',ids:[]});return o}
function ovTx(){return Array.from($('#ovt').value||'').filter(c=>!/[\x00-\x1f\x7f-\x9f\u2028\u2029'"%\\<>&]/.test(c)).slice(0,40).join('').trim()}
function ovTxJ(){return ovTx().replace(/[^\x20-\x7E]/g,c=>'\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4))}
cells.forEach(c=>byId[c.id]=c);snap();
cells.forEach(c=>{const s=P(c,'initcmd');if(s&&String(s).includes('__rtr')){carrier=c.id;parse(s)}});
function build(oo,ask){
 const sc=(oo||tabs.some(t=>t.rows.length)||$('#ovn').checked)?script():null;
 if(sc&&!carrier)pick();if(sc&&!carrier)return{err:'No unbound Text Label found to carry the script'};
 cells.forEach(c=>{const p=c.properties.find(x=>x.name=='initcmd');if(p&&String(p.value).includes('__rtr')&&(!sc||c.id!==carrier))c.properties.splice(c.properties.indexOf(p),1)});
 if(sc){const c=byId[carrier],p=c.properties.find(x=>x.name=='initcmd');if(p&&p.value&&!String(p.value).includes('__rtr')&&!ask('Carrier has an Init Command. Overwrite?'))return{cancel:1};if(p)p.value=sc;else c.properties.push({name:'initcmd',value:sc,type:'string'})}
 return{text:JSON.stringify(D,null,2)}}
return{D,cells,byId,sel,miss,CFG,auto,mk,script,deep,odeep,pick,selRow,fixKeys,mapIss,ovTx,gimg,pt,P,N,E,build,
 get tabs(){return tabs},get carrier(){return carrier},set carrier(v){carrier=v},get msg(){return api.msg},set msg(v){api.msg=v},removeTab(i){tabs.splice(i,1)}}}

 const SK='synoptix_reflow_cfg',DEF={'#ms':{value:3},'#ab':{checked:true},'#ovn':{checked:true},'#ovs':{value:300},'#ovx':{value:30},'#ovc':{value:'#ffffff'},'#osc':{value:'#1a6bff'},'#ovt':{value:'Loading'},'#oom':{checked:false},'#gx':{checked:true},'#opw':{value:0},'#oph':{value:0},'#oaz':{checked:true}};
 const H=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const css=document.createElement('style');css.textContent=`
#rfx{display:grid;grid-template-columns:330px 1fr;gap:12px;height:min(66vh,640px)}
#rfx .rfx-side{overflow:auto;display:flex;flex-direction:column;gap:10px;padding-right:4px;min-width:0}
#rfx .rfx-modes{display:flex;flex-direction:column;gap:6px}
#rfx .rfx-m{display:grid;grid-template-columns:18px 1fr;gap:2px 8px;align-items:start;border:1px solid var(--line);border-radius:10px;padding:8px 10px;cursor:pointer;background:var(--surface,var(--bg))}
#rfx .rfx-m:hover{border-color:var(--acc)}#rfx .rfx-m.on{border-color:var(--acc);background:var(--accbg)}
#rfx .rfx-m input{grid-row:1/3;margin-top:3px}#rfx .rfx-m b{font-size:13px}#rfx .rfx-m span{font-size:11.5px;color:var(--mute);grid-column:2}
#rfx .rfx-sec{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface,var(--bg))}
#rfx .rfx-sec h4{margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:var(--mute);display:flex;justify-content:space-between;align-items:center}
#rfx .rfx-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}
#rfx .rfx-row label{font-size:12px;color:var(--mute);display:flex;gap:5px;align-items:center}
#rfx .rfx-row input[type=number]{width:62px}#rfx .rfx-row input[type=text]{width:130px}#rfx .rfx-row input.rfx-hex{width:86px;font-family:ui-monospace,monospace;text-transform:lowercase}#rfx input.rfx-hex.bad{outline:2px solid #e8590c}#rfx-go:disabled{opacity:.45;cursor:not-allowed}
#rfx input[type=color]{width:34px;height:26px;padding:1px;border:1px solid var(--line);border-radius:6px;background:none}
#rfx .rfx-r{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 6px;border:1px solid var(--line);border-radius:6px;margin:3px 0;cursor:pointer;font-size:12px;background:var(--panel)}
#rfx .rfx-r:hover{border-color:var(--acc)}#rfx .rfx-r.x{opacity:.45;text-decoration:line-through}
#rfx .rfx-r span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#rfx .rfx-r input{width:58px!important;min-height:22px!important;padding:2px 4px!important}
#rfx .rfx-w{font-size:12px;border-left:3px solid #e8590c;background:#e8590c18;border-radius:6px;padding:4px 8px;margin:3px 0;cursor:pointer}
#rfx .rfx-v{font-size:12px;display:flex;gap:6px;padding:3px 6px;margin:2px 0;border-radius:6px;background:var(--hov);cursor:pointer}
#rfx .rfx-v i{font-style:normal;font-weight:700;min-width:46px}.rfx-v.error i{color:#e03131}.rfx-v.warn i{color:#e8590c}.rfx-v.ok i{color:#2f9e44}.rfx-v.info i{color:var(--mute)}
#rfx .rfx-mu{font-size:12px;color:var(--mute);word-break:break-all}
#rfx .rfx-sub{font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:var(--mute);margin:12px 0 6px;font-weight:600}
#rfx .rfx-fld{margin:8px 0}#rfx .rfx-fld>label{display:block;font-size:12px;color:var(--text,inherit);font-weight:600;margin-bottom:4px}
#rfx .rfx-hint{font-size:11px;color:var(--mute);line-height:1.35;margin-top:3px}
#rfx .rfx-seg{display:flex;gap:4px;flex-wrap:wrap;align-items:center}
#rfx .rfx-chip{border:1px solid var(--line);background:var(--panel);color:inherit;border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer}
#rfx .rfx-chip:hover{border-color:var(--acc)}#rfx .rfx-chip.on{background:var(--accbg);border-color:var(--acc);font-weight:600}
#rfx .rfx-unit{font-size:12px;color:var(--mute)}
#rfx .rfx-pl{display:flex;flex-direction:column;gap:4px;max-height:168px;overflow:auto;margin:4px 0 8px}
#rfx .rfx-pi{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--panel);cursor:pointer;min-width:0}
#rfx .rfx-pi:hover{border-color:var(--acc)}#rfx .rfx-pi.on{border-color:var(--acc);background:var(--accbg)}
#rfx .rfx-pi .sw{position:relative;width:34px;height:22px;flex:none}
#rfx .rfx-pi .sw i{position:absolute;top:0;width:22px;height:22px;border-radius:50%;border:2px solid var(--panel);box-shadow:0 0 0 1px var(--line)}
#rfx .rfx-pi .sw i:first-child{left:0}#rfx .rfx-pi .sw i:last-child{left:12px}
#rfx .rfx-pi .nm{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}
#rfx .rfx-pi .nm b{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rfx .rfx-pi .nm em{font-style:normal;font-size:10.5px;color:var(--mute);font-family:ui-monospace,monospace}
#rfx .rfx-pi .ck{color:var(--acc);font-weight:700;width:14px;text-align:center;flex:none}
#rfx .rfx-pi .dx{flex:none;border:0;background:none;color:var(--mute);width:22px;height:22px;border-radius:6px;cursor:pointer;font-size:15px;line-height:1}
#rfx .rfx-pi .dx:hover{background:#e0313122;color:#e03131}
#rfx .rfx-dd{margin:4px 0 8px}#rfx .rfx-ddb{width:100%;font:inherit;color:inherit;text-align:left}#rfx .rfx-ddb .ar{flex:none;color:var(--mute);font-size:12px;transition:transform .15s}#rfx .rfx-dd.open .rfx-ddb .ar{transform:rotate(180deg)}#rfx .rfx-dd.open .rfx-ddb{border-color:var(--acc)}#rfx .rfx-ddl{margin:4px 0 0}
#rfx .rfx-pe{font-size:12px;color:var(--mute);border:1px dashed var(--line);border-radius:8px;padding:10px;text-align:center;margin:4px 0 8px}
#rfx .rfx-view{display:flex;flex-direction:column;min-width:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
#rfx .rfx-bar{display:flex;gap:6px;align-items:center;padding:6px 8px;border-bottom:1px solid var(--line);background:var(--surface,var(--bg));flex-wrap:wrap}
#rfx .rfx-bar .t{font-weight:700;margin-right:auto}
#rfx-cv{position:relative;flex:1;overflow:hidden;background:var(--bg);cursor:grab;min-height:240px}
#rfx-st{position:absolute;left:0;top:0;transform-origin:0 0}
#rfx-st .c{position:absolute;overflow:hidden;white-space:nowrap;border:1px solid rgba(130,140,160,.35);background-size:100% 100%;background-repeat:no-repeat;transition:opacity .25s,transform .35s cubic-bezier(.3,1.3,.5,1);pointer-events:none}
#rfx-st .t-textlabel{background-color:rgba(59,108,255,.07)}#rfx-st .t-digitaltext{background-color:rgba(47,179,107,.12)}
#rfx-st .c.in{border:3px solid #2fb36b}#rfx-st .c.sel{outline:6px solid #2563ff;box-shadow:0 0 24px rgba(37,99,255,.7)}#rfx-st .c.hid{opacity:.08}
#rfx-st.gx .c:not(.in){border-color:transparent}
#rfx-bx{position:absolute;display:none;border:2px dashed #2563ff;background:rgba(37,99,255,.14);pointer-events:none}
#rfx-ov{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;z-index:5;transition:opacity .4s}
#rfx-ov i{width:44px;height:44px;border:4px solid rgba(128,128,128,.25);border-radius:50%;animation:rfxspin .8s linear infinite}
#rfx-ov div{margin-top:14px;font:600 15px sans-serif;letter-spacing:.5px}#rfx-ov span{display:inline-block;width:20px;text-align:left}
@keyframes rfxspin{to{transform:rotate(360deg)}}
#rfx-foot{display:flex;align-items:center;gap:8px;margin-top:10px}#rfx-foot .rfx-mu{margin-right:auto}
@media(max-width:820px){#rfx{grid-template-columns:1fr;height:auto}#rfx-cv{height:320px;flex:none}}
`;document.head.appendChild(css);

 let prevExport=window.dlgExport,RF=null;
 const PK='synoptix_reflow_presets';
 function getPre(){try{const a=JSON.parse(localStorage.getItem(PK)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x.n=='string'&&/^#[0-9a-f]{6}$/i.test(x.bg)&&/^#[0-9a-f]{6}$/i.test(x.sp)):[]}catch(e){return[]}}
 function setPre(a){try{localStorage.setItem(PK,JSON.stringify(a))}catch(e){toast('Could not save (browser storage blocked)')}}
 function loadCfg(){const C=JSON.parse(JSON.stringify(DEF));try{const s=JSON.parse(localStorage.getItem(SK)||'null');if(s){if(typeof s.ovn=='boolean')C['#ovn'].checked=s.ovn;['ovs','ovx'].forEach(k=>{const n=parseInt(s[k]);if(n>0)C['#'+k].value=n});['ovc','osc'].forEach(k=>{if(/^#[0-9a-fA-F]{6}$/.test(s[k]))C['#'+k].value=s[k]});if(typeof s.ovt=='string')C['#ovt'].value=s.ovt;if(typeof s.oaz=='boolean')C['#oaz'].checked=s.oaz;if(s.oaz===false){['opw','oph'].forEach(k=>{const n=parseInt(s[k]);if(n>0)C['#'+k].value=n})}}}catch(e){}return C}
 function saveCfg(C){try{localStorage.setItem(SK,JSON.stringify({ovn:C['#ovn'].checked,ovs:C['#ovs'].value,ovx:C['#ovx'].value,ovc:C['#ovc'].value,osc:C['#osc'].value,ovt:C['#ovt'].value,oaz:C['#oaz'].checked,opw:C['#opw'].value,oph:C['#oph'].value}))}catch(e){}}

 function autoSize(){ /* max width/height of the page = furthest cell edge (runtime coordinates), else the page size */
  try{if(typeof S==='undefined'||!S.page)return{w:0,h:0};const ox=+S.page.ox||0,oy=+S.page.oy||0;let mx=0,my=0;(S.els||[]).forEach(e=>{if(!e)return;mx=Math.max(mx,(+e.x||0)+ox+(+e.w||0));my=Math.max(my,(+e.y||0)+oy+(+e.h||0))});
   if(!mx||!my)return{w:Math.round(+S.page.w)||0,h:Math.round(+S.page.h)||0};
   if(S.page.fillarea===false){mx=Math.max(mx,+S.page.w||0);my=Math.max(my,+S.page.h||0)}
   return{w:Math.ceil(mx),h:Math.ceil(my)}}catch(e){return{w:0,h:0}}}
 async function openExport(){
  try{if(typeof window.prepareOfficialAssets==='function')await window.prepareOfficialAssets()}catch(e){console.warn('[export] asset preparation failed',e)}
  const check=window.validateNativeExport();
  if(!check.ok){showDlg(`<h3>JSON validation failed</h3><div class="pro-ai-result">${esc(check.errors.join('\n'))}</div><div class="acts"><button class="b" data-x="1">Close</button></div>`);return}
  let CFG=loadCfg(),En;if(CFG['#oaz'].checked){const z=autoSize();CFG['#opw'].value=z.w;CFG['#oph'].value=z.h}
  try{En=RFEngine(JSON.parse(JSON.stringify(check.data)),CFG)}catch(err){console.warn('[reflow] engine failed',err);return prevExport.call(window)}
  RF={En,CFG,mode:'json',V:{x:0,y:0,k:.2},nodes:{},drag:null,pvT:[],vr:[]};
  const MODES=[['json','.json','Plain JSON, exactly as before'],['reflow','Reflow','Detect tables: rows slide up when a point is missing (loading overlay optional)'],['overlay','Loading','Loading overlay only, no reflow']];
  showDlg(`<h3>Export</h3><div id="rfx"><div class="rfx-side"><div class="rfx-modes">${MODES.map(m=>`<label class="rfx-m" data-m="${m[0]}"><input type="radio" name="rfm" value="${m[0]}"><b>${m[1]}</b><span>${m[2]}</span></label>`).join('')}</div><div id="rfx-opts"></div></div><div class="rfx-view"><div class="rfx-bar"><span class="t" id="rfx-title">Preview</span><button class="b" data-a="clrsel" id="rfx-cs" style="display:none" title="Unselect all cells (Esc)">Clear selection</button><button class="b" data-a="fit">Fit</button><label class="rfx-mu"><input type="checkbox" id="rfx-gx" checked> Graphics</label><button class="b" data-a="pv" id="rfx-pv">&#9654; Preview loading</button></div><div id="rfx-cv"><div id="rfx-st"></div><div id="rfx-bx"></div><div id="rfx-ov"></div></div></div></div><div id="rfx-foot"><span class="rfx-mu" id="rfx-sum"></span><button class="b" id="rfx-vb">&#10003; Validate</button><button class="b on" id="rfx-go">Export</button><button class="b" data-x="1">Cancel</button></div>`);
  box.style.width='min(1200px,96vw)';box.style.maxHeight='94vh';
  const mo=new MutationObserver(()=>{if(dlg.style.display==='none'||!box.querySelector('#rfx')){box.style.width='';box.style.maxHeight='';mo.disconnect();clearPv();RF=null}});mo.observe(box,{childList:true});mo.observe(dlg,{attributes:true,attributeFilter:['style']});
  wire();render();setMode('json');autoFit();
 }

 /* ---------- preview canvas ---------- */
 const $r=s=>document.querySelector(s);
 function render(){const S=$r('#rfx-st');if(!S)return;const En=RF.En;S.innerHTML='';RF.nodes={};S.classList.toggle('gx',$r('#rfx-gx').checked);const N=En.N,P=En.P;
  En.cells.forEach(c=>{const d=document.createElement('div'),s=d.style;d.className='c t-'+c.type;d.dataset.id=c.id;s.left=N(c.left)+'px';s.top=N(c.top)+'px';s.width=N(c.width)+'px';s.height=N(c.height)+'px';
   if(c.bg)s.backgroundImage='url(data:image/png;base64,'+c.bg+')';else if($r('#rfx-gx').checked){const u=En.gimg(c);if(u)s.backgroundImage='url('+u+')'}
   const tx=P(c,'text');if(tx){d.textContent=tx;s.fontSize=(N(P(c,'fontsize'))||20)+'px';s.fontFamily=P(c,'fontfamily')||'sans-serif';s.lineHeight=N(c.height)+'px';s.color=P(c,'fontcolor')||'#000';s.textAlign=String(P(c,'textalign')||'left').toLowerCase();if(String(P(c,'fontstyle')).includes('B'))s.fontWeight='bold'}
   S.appendChild(d);RF.nodes[c.id]=d});apply()}
 function apply(){if(!RF)return;const En=RF.En,sh={},hid=new Set(),inT=new Set(),N=En.N;
  if(RF.mode==='reflow')En.tabs.forEach((t,ti)=>{let s=0;t.rows.forEach((r,ri)=>{const h=En.miss.has(ti+':'+ri);r.ids.forEach(i=>{inT.add(i);if(h)hid.add(i);else sh[i]=s});if(h)s+=N(r.pitch)})});
  Object.keys(RF.nodes).forEach(i=>{const d=RF.nodes[i];d.classList.toggle('sel',En.sel.has(i));d.classList.toggle('hid',hid.has(i));d.classList.toggle('in',inT.has(i));d.style.transform=sh[i]?'translateY('+(-sh[i])+'px)':''});const cs=$r('#rfx-cs');if(cs){cs.style.display=En.sel.size?'':'none';cs.textContent='Clear selection ('+En.sel.size+')'}}
 function inRow(id){return RF.En.tabs.some(t=>t.rows.some(r=>r.ids.includes(id)))}
 function rmSnap(){(RF.rm=RF.rm||[]).push(JSON.stringify(RF.En.tabs));if(RF.rm.length>50)RF.rm.shift()}
 function rmCell(id){const En=RF.En;rmSnap();{const rec={sibs:[],tn:null,ti:-1,ri:-1,pitch:0,key:'row'};En.tabs.forEach((t,ti)=>t.rows.forEach((r,ri)=>{if(r.ids.includes(id)){rec.sibs=r.ids.filter(i=>i!==id);rec.tn=t.name;rec.ti=ti;rec.ri=ri;rec.pitch=r.pitch;rec.key=r.key}}));(RF.removed=RF.removed||{})[id]=rec}En.tabs.forEach(t=>{t.rows.forEach(r=>{r.ids=r.ids.filter(i=>i!==id)});t.rows=t.rows.filter(r=>r.ids.length)});for(let i=En.tabs.length-1;i>=0;i--)if(!En.tabs[i].rows.length)En.removeTab(i);En.sel.delete(id);En.miss.clear();try{En.fixKeys()}catch(e){}dirty()}
 /* v3.10: click a cell that was removed from reflow to put it back (it turns green again) */
 function rmAdd(id){const En=RF.En,rec=(RF.removed||{})[id];if(!rec||inRow(id))return false;rmSnap();
  let row=null;for(const t of En.tabs){row=t.rows.find(r=>r.ids.some(i=>rec.sibs.includes(i)));if(row)break}
  if(row)row.ids.push(id);else{let t=En.tabs.find(x=>x.name===rec.tn)||En.tabs[rec.ti];if(!t){t={name:rec.tn||'Table '+(En.tabs.length+1),rows:[]};En.tabs.push(t)}t.rows.splice(Math.min(Math.max(rec.ri,0),t.rows.length),0,{pitch:rec.pitch,ids:[id],key:rec.key})}
  delete RF.removed[id];En.sel.delete(id);En.miss.clear();try{En.fixKeys()}catch(e){}dirty();return true}
 function rmUndo(){const En=RF.En,x=(RF.rm||[]).pop();if(!x)return;En.tabs.splice(0,En.tabs.length,...JSON.parse(x));En.miss.clear();dirty()}
 function tf(){const V=RF.V;$r('#rfx-st').style.transform=`translate(${V.x}px,${V.y}px) scale(${V.k})`}
 function fit(){if(!RF)return;const En=RF.En,N=En.N,cv=$r('#rfx-cv');if(!cv||!En.cells.length)return;let x1=1e9,y1=1e9,x2=0,y2=0;En.cells.forEach(c=>{x1=Math.min(x1,N(c.left));y1=Math.min(y1,N(c.top));x2=Math.max(x2,N(c.left)+N(c.width));y2=Math.max(y2,N(c.top)+N(c.height))});
  const r=cv.getBoundingClientRect(),V=RF.V;if(r.width<60||r.height<60)return false;const pad=28,bw=Math.max(1,x2-x1),bh=Math.max(1,y2-y1);V.k=Math.max(.01,Math.min(1,(r.width-2*pad)/bw,(r.height-2*pad)/bh));V.x=(r.width-bw*V.k)/2-x1*V.k;V.y=(r.height-bh*V.k)/2-y1*V.k;tf();return true}
 /* v3.10: keep the whole design in view while the dialog is still laying out / resizing, until the user zooms or pans */
 function autoFit(){const cv=$r('#rfx-cv');if(!cv||!RF)return;RF.touched=false;const stop=()=>{RF.touched=true};['wheel','pointerdown','keydown'].forEach(t=>cv.addEventListener(t,stop,{once:true,passive:true}));
  let n=0;const tick=()=>{if(!RF||RF.touched)return;if(!fit()&&n++<20)requestAnimationFrame(tick)};requestAnimationFrame(tick);
  if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(RF&&!RF.touched)fit()});ro.observe(cv);RF.ro=ro}}
 function hit(px,py){const En=RF.En,V=RF.V,N=En.N,x=(px-V.x)/V.k,y=(py-V.y)/V.k;let b=null,s=1e18;En.cells.forEach(c=>{const l=N(c.left),t=N(c.top),w=N(c.width),h=N(c.height);if(x>=l&&x<=l+w&&y>=t&&y<=t+h){const a=Math.max(w*h,1)+((En.pt(c)||En.P(c,'text'))?0:1e12);if(a<=s){s=a;b=c}}});return b}
 function focusIds(ids){const En=RF.En,N=En.N;if(!ids.length)return;En.sel.clear();ids.forEach(i=>En.sel.add(i));apply();side();const c=En.byId[ids[0]];if(c){const r=$r('#rfx-cv').getBoundingClientRect(),V=RF.V;V.x=r.width/2-(N(c.left)+N(c.width)/2)*V.k;V.y=r.height/2-(N(c.top)+N(c.height)/2)*V.k;tf()}}
 function wireCanvas(){const cv=$r('#rfx-cv');
  cv.onwheel=e=>{e.preventDefault();const V=RF.V,r=cv.getBoundingClientRect(),k=V.k*(e.deltaY<0?1.15:1/1.15),mx=e.clientX-r.left,my=e.clientY-r.top;V.x=mx-(mx-V.x)*k/V.k;V.y=my-(my-V.y)*k/V.k;V.k=k;tf()};
  cv.onmousedown=e=>{clearTimeout(RF.rmT);RF.rmT=0;const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,V=RF.V;if(e.shiftKey){RF.drag={t:'b',px,py,rm:e.ctrlKey||e.metaKey||e.altKey};return}RF.drag={t:'p',px,py,x0:V.x,y0:V.y,mv:0,ct:e.ctrlKey||e.metaKey,h:hit(px,py)};cv.style.cursor='grabbing'};
  const mv=e=>{const d=RF&&RF.drag;if(!d)return;const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,V=RF.V;
   if(d.t=='p'){if(d.mv||Math.abs(px-d.px)+Math.abs(py-d.py)>4){d.mv=1;V.x=d.x0+px-d.px;V.y=d.y0+py-d.py;tf()}}
   else{d.cx=px;d.cy=py;const b=$r('#rfx-bx').style;b.display='block';b.left=Math.min(px,d.px)+'px';b.top=Math.min(py,d.py)+'px';b.width=Math.abs(px-d.px)+'px';b.height=Math.abs(py-d.py)+'px'}};
  const up=()=>{const d=RF&&RF.drag;if(!d)return;const En=RF.En,V=RF.V,N=En.N;
   if(d.t=='b'&&d.cx!=null){const X1=(Math.min(d.px,d.cx)-V.x)/V.k,X2=(Math.max(d.px,d.cx)-V.x)/V.k,Y1=(Math.min(d.py,d.cy)-V.y)/V.k,Y2=(Math.max(d.py,d.cy)-V.y)/V.k;
    En.cells.forEach(c=>{const cx=N(c.left)+N(c.width)/2,cy=N(c.top)+N(c.height)/2;if(cx>=X1&&cx<=X2&&cy>=Y1&&cy<=Y2)d.rm?En.sel.delete(c.id):En.sel.add(c.id)});apply();side()}
   else if(d.t=='p'&&!d.mv){const h=d.h;if(h&&!d.ct&&RF.mode==='reflow'&&inRow(h.id)){const id=h.id;clearTimeout(RF.rmT);RF.rmT=setTimeout(()=>{RF.rmT=0;if(!RF||!inRow(id))return;rmCell(id);apply();side();toast('Removed from reflow - it will not move. Use Undo remove to bring it back')},300)}else if(h&&!d.ct&&RF.mode==='reflow'&&RF.removed&&RF.removed[h.id]&&!inRow(h.id)){const id=h.id;clearTimeout(RF.rmT);RF.rmT=setTimeout(()=>{RF.rmT=0;if(!RF||inRow(id))return;if(rmAdd(id)){apply();side();toast('Added back to reflow (green)')}},300)}else if(h){if(d.ct){En.sel.has(h.id)?En.sel.delete(h.id):En.sel.add(h.id)}else if(En.sel.size===1&&En.sel.has(h.id))En.sel.clear();else{En.sel.clear();En.sel.add(h.id)}}else if(!d.ct)En.sel.clear();apply();side()}
   cv.style.cursor='grab';RF.drag=null;$r('#rfx-bx').style.display='none'};
  const esc=e=>{if(e.key==='Escape'&&RF&&RF.En.sel.size&&!(e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))){e.stopImmediatePropagation();e.preventDefault();RF.En.sel.clear();apply();side()}};
   document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);document.addEventListener('keydown',esc,true);
  RF.off=()=>{document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);document.removeEventListener('keydown',esc,true)};
  cv.ondblclick=e=>{clearTimeout(RF.rmT);RF.rmT=0;const r=cv.getBoundingClientRect(),h=hit(e.clientX-r.left,e.clientY-r.top);if(h&&RF.mode==='reflow'){RF.En.selRow(h.id);apply();side()}}}

 /* ---------- loading preview ---------- */
 function clearPv(){if(!RF)return;(RF.pvT||[]).forEach(clearTimeout);RF.pvT=[];if(RF.off){RF.off();RF.off=null}const o=$r('#rfx-ov');if(o){o.style.display='none';o.innerHTML=''}}
 function pvSize(){if(!RF)return;const o=$r('#rfx-ov');if(!o)return;const V=RF.V,C=RF.CFG,w=parseInt(C['#opw'].value)||0,h=parseInt(C['#oph'].value)||0;if(w&&h){o.style.inset='auto';o.style.left=V.x+'px';o.style.top=V.y+'px';o.style.width=w*V.k+'px';o.style.height=h*V.k+'px'}else{o.style.inset='0';o.style.width='';o.style.height=''}}
 function pvLoad(){const En=RF.En,C=RF.CFG,o=$r('#rfx-ov'),T=t=>RF.pvT.push(t);if(RF.pv)return;
  const settle=Math.max(100,parseInt(C['#ovs'].value)||300),tx=En.ovTx();let saved=[...En.miss],demo=false;
  if(RF.mode==='reflow'&&!saved.length&&En.tabs.length){const t=En.tabs[0];t.rows.slice(0,Math.min(2,Math.max(1,t.rows.length-1))).forEach((r,i)=>saved.push('0:'+i));demo=true}
  RF.pv=1;En.miss.clear();apply();pvSize();
  o.style.background=C['#ovc'].value;o.style.opacity=1;o.style.display='flex';o.innerHTML='<i style="border-top-color:'+C['#osc'].value+'"></i>'+(tx?'<div style="color:'+C['#osc'].value+'">'+H(tx)+'<span></span></div>':'');
  let n=0;const dd=o.querySelector('span');if(dd){const iv=setInterval(()=>{if(!RF||!RF.pv){clearInterval(iv);return}n=n>2?0:n+1;dd.textContent='...'.slice(0,n)},400)}
  T(setTimeout(()=>{saved.forEach(k=>En.miss.add(k));apply();if(RF.mode==='reflow')side()},1500));
  T(setTimeout(()=>{o.style.opacity=0},1500+settle));
  T(setTimeout(()=>{o.style.display='none';o.innerHTML='';RF.pv=0;if(demo){En.miss.clear();apply();side()}},1950+settle))}

 /* ---------- side panel ---------- */
 function dirty(){if(!RF)return;RF.vok=0;RF.vr=[];updGo()}
 function updGo(){const g=$r('#rfx-go'),vb=$r('#rfx-vb');if(!g)return;const m=RF.mode,txt=m==='json'?'Export .json':m==='reflow'?'Export reflow .json':'Export loading .json';vb.style.display=m==='json'?'none':'';if(m==='json'){g.disabled=false;g.textContent=txt;g.title='';return}
  if(!RF.vok){g.disabled=true;g.textContent=txt;g.title='Press Validate first';vb.classList.add('on')}else{const er=(RF.vr||[]).filter(x=>x.l==='error').length;g.disabled=false;g.textContent=er?'Export anyway ('+er+' error'+(er>1?'s':'')+')':txt;g.title='';vb.classList.remove('on')}}
 function stopPv(){if(!RF)return;(RF.pvT||[]).forEach(clearTimeout);RF.pvT=[];RF.pv=0;clearTimeout(RF.rmT);RF.rmT=0;const o=$r('#rfx-ov');if(o){o.style.display='none';o.innerHTML=''}}
 function setMode(m){stopPv();RF.mode=m;RF.vok=0;RF.vr=[];const En=RF.En;document.querySelectorAll('#rfx .rfx-m').forEach(l=>{const on=l.dataset.m===m;l.classList.toggle('on',on);l.querySelector('input').checked=on});
  if(m==='reflow'&&!En.tabs.length&&!RF.autoDone){RF.autoDone=1;En.msg='';En.auto();if(En.msg)toast(En.msg)}
  En.miss.clear();$r('#rfx-title').textContent=m==='json'?'Preview':m==='reflow'?'Reflow preview (click a row to simulate a missing point)':'Loading preview';
  render();side()}
 function ovBlock(){const C=RF.CFG;return `<div class="rfx-sec"><h4>Loading overlay</h4><div class="rfx-row"><label>Text <input type="text" data-c="#ovt" maxlength="40" value="${H(C['#ovt'].value)}" placeholder="none"></label></div><div class="rfx-row"><label>Background <input type="color" data-c="#ovc" value="${C['#ovc'].value}"><input type="text" class="rfx-hex" data-hex="#ovc" maxlength="7" spellcheck="false" value="${C['#ovc'].value}"></label></div><div class="rfx-row"><label>Spinner <input type="color" data-c="#osc" value="${C['#osc'].value}"><input type="text" class="rfx-hex" data-hex="#osc" maxlength="7" spellcheck="false" value="${C['#osc'].value}"></label></div><div class="rfx-sub">When to hide</div><div class="rfx-fld"><label>Hide after data stops updating</label><div class="rfx-seg">${[[300,'Fast'],[1000,'Normal'],[2000,'Slow']].map(x=>`<button type="button" class="rfx-chip${+C['#ovs'].value===x[0]?' on':''}" data-a="ovs" data-v="${x[0]}">${x[1]}</button>`).join('')}<input type="number" data-c="#ovs" min="100" step="100" value="${C['#ovs'].value}"><span class="rfx-unit">ms</span></div><div class="rfx-hint">How long the page must stay quiet before the loading screen fades out. Fast = 0.3 s, Normal = 1 s (recommended), Slow = 2 s for pages that load points in several batches.</div></div><div class="rfx-fld"><label>Never show longer than</label><div class="rfx-seg"><input type="number" data-c="#ovx" min="5" step="5" value="${C['#ovx'].value}"><span class="rfx-unit">seconds</span></div><div class="rfx-hint">Safety limit. If data never arrives, the loading screen is removed after this time (minimum 5 s).</div></div><div class="rfx-sub">Size</div><div class="rfx-row"><label><input type="checkbox" data-cc="#oaz" ${C['#oaz'].checked?'checked':''}> Auto size (max page width / height)</label></div><div class="rfx-row"><label>Size W <input type="number" data-c="#opw" min="0" step="10" value="${C['#opw'].value}" ${C['#oaz'].checked?'readonly':''}></label><label>H <input type="number" data-c="#oph" min="0" step="10" value="${C['#oph'].value}" ${C['#oaz'].checked?'readonly':''}></label><span class="rfx-unit">px</span></div><div class="rfx-hint">Auto = the furthest cell edge of the page. Untick to type your own size (0 = cover the whole viewer).</div>${preBlock()}</div>`}
 function preBlock(){const P=getPre(),C=RF.CFG,eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();let cur=RF.preSel&&P.some(x=>x.n===RF.preSel)?RF.preSel:'';if(!cur){const m=P.find(x=>eq(x.bg,C['#ovc'].value)&&eq(x.sp,C['#osc'].value));cur=m?m.n:''}RF.preSel=cur;
  const sw=x=>`<span class="sw"><i style="background:${x.bg}"></i><i style="background:${x.sp}"></i></span>`,nm=x=>`<span class="nm"><b>${H(x.n)}</b><em>${x.bg.toUpperCase()} &middot; ${x.sp.toUpperCase()}</em></span>`,ci=P.find(x=>x.n===cur),open=RF.preOpen&&P.length;
  const list=P.length?`<div class="rfx-dd${open?' open':''}"><button type="button" class="rfx-pi rfx-ddb" data-a="preToggle" aria-haspopup="listbox" aria-expanded="${open?'true':'false'}">${ci?sw(ci)+nm(ci):'<span class="nm"><b>Select saved colours</b><em>'+P.length+' saved</em></span>'}<span class="ar">&#9662;</span></button>${open?`<div class="rfx-pl rfx-ddl" role="listbox">${P.map(x=>`<div class="rfx-pi${x.n===cur?' on':''}" role="option" data-a="prePick" data-n="${H(x.n)}" title="Click to use these colours">${sw(x)}${nm(x)}<span class="ck">${x.n===cur?'&#10003;':''}</span><button type="button" class="dx" data-a="preDel" data-n="${H(x.n)}" title="Delete" aria-label="Delete ${H(x.n)}">&times;</button></div>`).join('')}</div>`:''}</div>`:'<div class="rfx-pe">No saved colour sets yet.<br>Pick the Background and Spinner colours above, then save them here.</div>';
  return `<div class="rfx-sub">Saved colour sets</div>${list}<div class="rfx-row"><input type="text" data-pre="name" placeholder="Name for the current colours" maxlength="30" style="flex:1;min-width:0"><button class="b" data-a="preSave">Save</button></div>`}
 function side(){if(!RF)return;const En=RF.En,C=RF.CFG,m=RF.mode,o=$r('#rfx-opts');let h='';
  $r('#rfx-pv').style.display=(m==='overlay'||(m==='reflow'&&C['#ovn'].checked))?'':'none';
  if(m==='json')h='<div class="rfx-mu">Exports the design as a normal JSON file (same as the old Export).</div>';
  else{
   const sel=[...En.sel];
   if(m==='reflow'){
    h+=`<div class="rfx-sec"><h4>Tables</h4><div class="rfx-row"><button class="b on" data-a="auto">&#9889; Auto-detect</button><button class="b" data-a="mk">Create from selection</button><button class="b" data-a="rmundo"${(RF.rm&&RF.rm.length)?'':' disabled'} title="Bring back the last cell removed from reflow">&#8630; Undo remove${(RF.rm&&RF.rm.length)?' ('+RF.rm.length+')':''}</button></div><div class="rfx-row"><label>Min stack <input type="number" data-c="#ms" min="1" value="${C['#ms'].value}"></label><label><input type="checkbox" data-cc="#ab" ${C['#ab'].checked?'checked':''}> Auto-bind labels</label></div><div class="rfx-mu">Click a green (reflow) cell = remove it from reflow so it no longer moves; click a removed cell again = put it back (green) (Undo remove also brings it back), Click another cell = select it (click again to unselect), Ctrl+click = select / unselect one even if it is green, Shift+drag = box add, Shift+Ctrl+drag = box remove, click empty space or Esc = unselect all, double-click = select row, drag = pan, wheel = zoom.</div>`;
    En.tabs.forEach((t,ti)=>{h+=`<h4 style="margin-top:8px">${H(t.name)}<a data-a="del" data-i="${ti}" style="cursor:pointer" title="Remove table">&#10005;</a></h4>`+t.rows.map((r,ri)=>`<div class="rfx-r ${En.miss.has(ti+':'+ri)?'x':''}" data-a="row" data-t="${ti}" data-r="${ri}"><span>${H(r.key)}</span><input type="number" value="${r.pitch}" data-pitch="${ti}:${ri}"></div>`).join('')});
    if(!En.tabs.length)h+='<div class="rfx-mu">No tables yet. Click Auto-detect or select cells and Create from selection.</div>';
    const mi=En.mapIss();RF.mi=mi;if(mi.length)h+=mi.slice(0,4).map((x,i)=>`<div class="rfx-w" data-a="mi" data-i="${i}">&#9888; ${H(x.m)}</div>`).join('')+(mi.length>4?`<div class="rfx-mu">+${mi.length-4} more</div>`:'');
    h+=`</div><div class="rfx-sec"><h4>Carrier cell</h4><div class="rfx-mu">${En.carrier?H(String(En.carrier).slice(0,50)):'none (first unbound Text Label is used)'}</div><div class="rfx-row"><button class="b" data-a="carrier">Set carrier = selected</button><button class="b" data-a="reset">Reset simulation</button></div></div>`;
    h+=`<div class="rfx-sec"><div class="rfx-row"><label><input type="checkbox" data-cc="#ovn" ${C['#ovn'].checked?'checked':''}> Add loading overlay</label></div></div>`;
    if(C['#ovn'].checked)h+=ovBlock();
   }else{
    h+=ovBlock()+`<div class="rfx-sec"><h4>Carrier cell</h4><div class="rfx-mu">${En.carrier?H(String(En.carrier).slice(0,50)):'none (first unbound Text Label is used)'}</div><div class="rfx-row"><button class="b" data-a="carrier">Set carrier = selected</button></div></div>`;
   }
   h+=`<div class="rfx-sec"><h4>Validation <a data-a="val" style="cursor:pointer">Validate</a></h4><div id="rfx-vl">${(RF.vr||[]).slice(0,10).map((x,i)=>`<div class="rfx-v ${x.l}" data-a="vsel" data-i="${i}"><i>${x.l.toUpperCase()}</i><span>${H(x.m)}${x.ids&&x.ids.length?' ['+x.ids.length+' cell(s)]':''}</span></div>`).join('')||'<div class="rfx-mu">Press Validate to check before export.</div>'}</div></div>`;
  }
  o.innerHTML=h;
  const parts=[En.cells.length+(En.cells.length==1?' cell':' cells')];if(m==='reflow')parts.push(En.tabs.length+' table(s)');$r('#rfx-sum').textContent=parts.join(' · ')+(En.sel.size?' · '+En.sel.size+' selected':'');updGo()}

 function validate(){const En=RF.En,m=RF.mode;if(m==='json')return[];En.CFG['#oom'].checked=m==='overlay';RF.vr=m==='overlay'?En.odeep():En.deep();return RF.vr}
 function runVal(){if(RF.mode==='json')return;validate();RF.vok=1;side();const v=$r('#rfx-vl');if(v&&v.scrollIntoView)v.scrollIntoView({block:'nearest'});const er=RF.vr.filter(x=>x.l==='error').length,w=RF.vr.filter(x=>x.l==='warn').length;toast(er?er+' error(s), '+w+' warning(s)':w?'Valid, '+w+' warning(s)':'Validation passed')}
 async function doExport(){
  if(RF.mode==='json'){hideDlg();return prevExport.call(window)}
  const En=RF.En,C=RF.CFG,m=RF.mode;saveCfg(C);if(!RF.vok){runVal();return}
  const er=(RF.vr||[]).filter(x=>x.l==='error').length;if(er&&!confirm(er+' error(s) found in validation (see the list). Export anyway?'))return;
  C['#oom'].checked=m==='overlay';
  const b=En.build(m==='overlay',confirm);if(b.err){toast(b.err);return}if(b.cancel)return;
  const nm=(typeof baseName==='function'?baseName():'design').replace(/_reflow$/i,'')+'_reflow.json';
  const ok=await saveFile(nm,b.text);if(ok){hideDlg();toast('Exported '+nm)}}

 function wire(){const root=$r('#rfx');wireCanvas();
  root.addEventListener('change',e=>{const t=e.target;if(t.name==='rfm'){setMode(t.value);return}
   
   if(t.id==='rfx-gx'){render();return}
   if(t.dataset.cc){RF.CFG[t.dataset.cc].checked=t.checked;if(t.dataset.cc==='#oaz'&&t.checked){const z=autoSize();RF.CFG['#opw'].value=z.w;RF.CFG['#oph'].value=z.h;pvSize()}saveCfg(RF.CFG);dirty();side();return}
   if(t.dataset.c){const k=t.dataset.c;const MN={'#ovs':100,'#ovx':5};if(MN[k]){const n=Math.max(MN[k],parseInt(t.value)||0);t.value=n;RF.CFG[k].value=n;if(k==='#ovs')root.querySelectorAll('[data-a=ovs]').forEach(c=>c.classList.toggle('on',+c.dataset.v===n))}else RF.CFG[k].value=(k==='#opw'||k==='#oph')?(RF.CFG['#oaz'].checked||!(parseInt(t.value)>=0)?RF.CFG[k].value:Math.max(0,parseInt(t.value)||0)):t.type==='number'?(parseInt(t.value)||RF.CFG[k].value):t.value;pvSize();saveCfg(RF.CFG);dirty();return}
   if(t.dataset.pitch){const[a,b]=t.dataset.pitch.split(':').map(Number);RF.En.tabs[a].rows[b].pitch=+t.value;dirty();apply()}});
  const hexOf=v=>{v=String(v).trim().toLowerCase();if(v&&v[0]!='#')v='#'+v;if(/^#[0-9a-f]{3}$/.test(v))v='#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3];return /^#[0-9a-f]{6}$/.test(v)?v:''};
  const setHex=(k,v)=>{RF.CFG[k].value=v;saveCfg(RF.CFG);dirty();const c=root.querySelector('input[type=color][data-c="'+k+'"]'),x=root.querySelector('input[data-hex="'+k+'"]');if(c)c.value=v;if(x){x.value=v;x.classList.remove('bad')}};
  root.addEventListener('input',e=>{const t=e.target;
   if(t.dataset.hex){const v=hexOf(t.value);t.classList.toggle('bad',!v&&t.value.length>=4);if(v&&t.value.trim().length>=7){RF.CFG[t.dataset.hex].value=v;saveCfg(RF.CFG);dirty();const c=root.querySelector('input[type=color][data-c="'+t.dataset.hex+'"]');if(c)c.value=v}return}
   if(t.dataset.c&&t.type==='color'){setHex(t.dataset.c,t.value);return}
   if(t.dataset.c&&t.type!=='number'){RF.CFG[t.dataset.c].value=t.value;saveCfg(RF.CFG);dirty()}});
  root.addEventListener('focusout',e=>{const t=e.target;if(t.dataset&&t.dataset.hex){const v=hexOf(t.value);if(v)setHex(t.dataset.hex,v);else{t.value=RF.CFG[t.dataset.hex].value;t.classList.remove('bad')}}});
  root.addEventListener('click',e=>{if(RF.preOpen&&!e.target.closest('.rfx-dd')){RF.preOpen=false;side()}const t=e.target.closest('[data-a]');if(!t||e.target.tagName==='INPUT')return;const En=RF.En,a=t.dataset.a;
   if(a==='fit')fit();
   else if(a==='rmundo'){rmUndo();apply();side()}
   else if(a==='clrsel'){RF.En.sel.clear();apply();side()}
   else if(a==='ovs'){const n=+t.dataset.v;RF.CFG['#ovs'].value=n;saveCfg(RF.CFG);dirty();side()}
   else if(a==='prePick'){const x=getPre().find(p=>p.n===t.dataset.n);if(x){RF.preSel=x.n;RF.preOpen=false;setHex('#ovc',x.bg.toLowerCase());setHex('#osc',x.sp.toLowerCase());side()}}
   else if(a==='pv')pvLoad();
   else if(a==='auto'){dirty();RF.rm=[];En.msg='';En.auto();render();side();if(En.msg)toast(En.msg)}
   else if(a==='mk'){dirty();RF.rm=[];En.msg='';En.mk();render();side();if(En.msg)toast(En.msg)}
   else if(a==='del'){dirty();En.removeTab(+t.dataset.i);En.miss.clear();apply();side()}
   else if(a==='row'){const k=t.dataset.t+':'+t.dataset.r;En.miss.has(k)?En.miss.delete(k):En.miss.add(k);apply();side()}
   else if(a==='carrier'){if(En.sel.size!==1)return toast('Select 1 cell');dirty();En.carrier=[...En.sel][0];side()}
   else if(a==='reset'){En.miss.clear();apply();side()}
   else if(a==='mi'){const x=RF.mi[+t.dataset.i];if(x)focusIds(x.ids)}
   else if(a==='preSave'){const ni=root.querySelector('[data-pre=name]'),n=(ni.value||'').trim().replace(/\s+/g,' ').slice(0,30);if(!n){ni.focus();return toast('Type a name first')}const P=getPre(),i=P.findIndex(x=>x.n.toLowerCase()===n.toLowerCase()),rec={n:i>=0?P[i].n:n,bg:RF.CFG['#ovc'].value,sp:RF.CFG['#osc'].value};if(i>=0){if(!confirm('"'+P[i].n+'" already exists. Replace it?'))return;P[i]=rec}else P.push(rec);setPre(P);RF.preSel=rec.n;side();toast('Saved "'+rec.n+'"')}
   else if(a==='preDel'){const n=t.dataset.n;if(!n)return;setPre(getPre().filter(x=>x.n!==n));if(RF.preSel===n)RF.preSel='';side();toast('Deleted "'+n+'"')}
   else if(a==='preToggle'){RF.preOpen=!RF.preOpen;side()}
   else if(a==='val')runVal()
   else if(a==='vsel'){const x=RF.vr[+t.dataset.i];if(x&&x.ids&&x.ids.length)focusIds(x.ids)}});
  root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.pre==='name'){e.preventDefault();e.stopPropagation();root.querySelector('[data-a=preSave]').click()}});
  $r('#rfx-go').onclick=doExport;$r('#rfx-vb').onclick=runVal;
  RF.CFG['#ovn'];}

 window.dlgExport=function(){return openExport().catch(err=>{console.warn('[export window]',err);hideDlg();return prevExport.call(window)})};
 window.__rfxEngineBuild=1;
})();
