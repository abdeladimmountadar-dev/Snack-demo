const FIREBASE=window.FIREBASE_CONFIG||null;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},set=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const P=(c,e,n,p,d)=>({id:n,c,e,n,p,d,on:true});
let M={promo:'',extras:[{n:'Frites',p:5},{n:'Ketchup',p:0},{n:'Moutarde',p:0}],products:[
...[['Mixte',40,'Poulet, viande et fromage'],['Poulet',25,'Poulet mariné et sauce maison'],['Viande',30,'Viande hachée épicée']].map(a=>P('Tacos','🌮','Tacos '+a[0],[a[1]],a[2])),
...[['Thon',10,'Thon, salade et olives'],['Poulet',15,'Poulet grillé et crudités'],['Sauces',20,'Généreux en sauces']].map(a=>P('Sandwichs','🥪','Sandwich '+a[0],[a[1]],a[2])),
...['Fruits de Mer','Viande','Fromage'].map(n=>P('Pizza','🍕','Pizza '+n,[25,35,45],'Pâte fraîche, cuite à la commande')),
...[['Orange','🍊',10],['Fraise','🍓',10],['Avocat','🥑',15]].map(a=>P('Jus naturels',a[1],'Jus '+a[0],[a[2]],'Pressé à la commande')),
P('Eau','💧','Sidi Ali Petite',[2],'Eau minérale'),P('Eau','💧','Sidi Ali Grande',[5],'Eau minérale')]};
let fb=FIREBASE&&window.firebase,db;if(fb){firebase.initializeApp(FIREBASE);db=firebase.firestore()}
let exp=[],ex=['',''],orders=[],cart=get('cart',[]),mine=get('mine',[]),view=location.hash=='#admin'||document.body.dataset.admin?'admin':'home',cat='Tout',q='',note=get('note',''),logged=false,tab='Dashboard';
const S=['Nouvelle commande','En préparation','Prête','Servie','Annulée'];
const toast=t=>{$('#toast').textContent=t;setTimeout(()=>$('#toast').textContent='',2200)},fail=e=>toast('Erreur : '+e.message);
function saveMenu(){if(fb)db.doc('config/menu').set(M).catch(fail);else set('menu',M);render()}
function sync(){if(fb){db.doc('config/menu').onSnapshot(s=>{if(s.exists)M=s.data();mig();render()},fail);mine.forEach(watch);db.collection('reviews').onSnapshot(q=>{reviews=q.docs.map(d=>d.data());render()},fail)}else{M=get('menu',M);orders=get('orders',[]);exp=get('exp',[]);reviews=get('reviews',[])}if(!M.v){M.extras=M.extras.filter(e=>e.n!='Mayonnaise');M.v=2}mig()}
function mig(){IMG.offre=IMG['Tacos Mixte'];if((M.v||0)<3){if((M.promo||'').startsWith('Frites'))M.promo='';if(!M.products.some(p=>p.id=='offre'))M.products.push({id:'offre',c:'Offres',e:'🎁',n:'Offre Spéciale',p:[49],d:'Tacos Mixte + Frites + Jus Orange',on:true});M.v=3}const o=M.products.find(p=>p.id=='offre');if(o&&!o.items)o.items=['Tacos Mixte','Frites','Jus Orange']}

const got=o=>{orders=[...orders.filter(x=>x.id!=o.id),o];render()};
const watch=id=>db.doc('orders/'+id).onSnapshot(s=>s.exists&&got(s.data()),fail);
const stamp=status=>status==S[3]?{status,doneAt:Date.now()}:{status};
function update(o,status){if(fb)db.doc('orders/'+o.id).update(stamp(status)).catch(fail);else{orders=get('orders',orders);Object.assign(orders.find(x=>x.id==o.id)||o,stamp(status));set('orders',orders);render()}}

const unit=l=>{const p=M.products.find(p=>p.id==l.id);return p?(p.p[l.s]??p.p[0])+M.extras.filter(e=>l.x.includes(e.n)).reduce((a,e)=>a+e.p,0):0};
const total=()=>cart.reduce((a,l)=>a+unit(l)*l.q,0),size=(p,s)=>p.p.length>1?['Petite','Moyenne','Grande'][s]:'';
const pic=p=>`<div class="plate">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.n)}">`:IMG[p.id]?`<img class="std" src="${IMG[p.id]}" alt="${esc(p.n)}">`:esc(p.e||'🍽️')}</div>`;
const xi=n=>IMG[n]?`<img class="xi" src="${IMG[n]}" alt="">`:'';
const art=i=>`<div class="item">${pic(M.products.find(p=>p.n==i.n)||{})}<span><b>${+i.q}×</b> ${esc(i.n)} ${esc(i.s)}<br><small>${i.x.map(n=>xi(n)+esc(n)).join(' ')} ${esc(i.t)}</small></span></div>`;
function go(v){if(v=='menu'&&!asked&&!logged&&Date.now()-get('reviewed',0)>864e5){asked=true;setTimeout(askReview,4000)}view=v;render();scrollTo(0,0)}
let wiped=false;
async function discover(btn){if($('.wipe'))return;if(wiped||matchMedia('(prefers-reduced-motion:reduce)').matches)return go('menu');wiped=true;
const r=btn.getBoundingClientRect(),w=document.createElement('div');w.className='wipe';
w.innerHTML=`<div>${pic(M.products.find(p=>p.n=='Pizza Viande')||{})}<h2>Bon appétit !</h2></div>`+[...'🌮🍕🥪🥤🍟🍓🥑🍊🌮🍕🥤🍟'].map(e=>`<i>${e}</i>`).join('');
const clip=(a,b)=>w.animate([{clipPath:a},{clipPath:b}],{duration:550,fill:'both',easing:'cubic-bezier(.7,0,.3,1)'}).finished,at=`at ${r.x+r.width/2}px ${r.y+r.height/2}px`;
const open=clip(`circle(0px ${at})`,`circle(150% ${at})`);document.body.append(w);
w.querySelectorAll('i').forEach((e,i,a)=>{const g=i/a.length*6.283;e.animate([{transform:'translate(-50%,-50%) scale(0)'},{transform:`translate(calc(-50% + ${Math.cos(g)*40}vmin),calc(-50% + ${Math.sin(g)*40}vmin)) scale(1.2) rotate(360deg)`}],{duration:900,delay:300,fill:'both',easing:'cubic-bezier(.2,.8,.2,1)'})});
await open;go('menu');await new Promise(f=>setTimeout(f,800));
document.querySelectorAll('#app>:not(nav):not(#list),#list>.card').forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(40px) scale(.9)'},{opacity:1,transform:'none'}],{duration:550,delay:200+i*70,fill:'backwards',easing:'cubic-bezier(.2,1.4,.4,1)'}));
await clip('circle(150% at 50% 0)','circle(0px at 50% 0)');w.remove()}
let L,edit;
function open_(id,i){edit=i;L=i==null?{id,q:1,s:0,x:[],t:''}:structuredClone(cart[i]);const p=M.products.find(p=>p.id==L.id);if(p&&drink(p))L.x=[];sheet()}
const drink=p=>['Jus naturels','Eau'].includes(p.c);
function sheet(){const p=M.products.find(p=>p.id==L.id);$('#sheet').innerHTML=`<div class="sheet"><button style="position:absolute;top:14px;left:14px" onclick="close_()">Retour</button>${pic(p)}<section>
<div class="row"><h2>${esc(p.n)}</h2><b class="price">${unit(L)*L.q} DH</b></div><p>${esc(p.d)}</p>
<div class="row q"><span>Quantité</span><span><button onclick="L.q=Math.max(1,L.q-1);sheet()">−</button>${L.q}<button onclick="L.q++;sheet()">+</button></span></div>
${p.p.length>1?`<div class="cats">${p.p.map((v,s)=>`<button class="${s==L.s?'on':''}" onclick="L.s=${s};sheet()">${size(p,s)}<br>${v} DH</button>`).join('')}</div>`:''}
${drink(p)?'':`<h3>Suppléments</h3><div class="cats">${M.extras.map((e,i)=>`<button class="${L.x.includes(e.n)?'on':''}" onclick="extra(${i})">${xi(e.n)?xi(e.n).replace('xi','xb')+'<br>':''}${esc(e.n)}<br>${e.p?'+'+e.p+' DH':'Gratuit'}</button>`).join('')}</div>
`}<textarea placeholder="Instructions spéciales" oninput="L.t=this.value">${esc(L.t)}</textarea><button class="btn" onclick="add()">${edit==null?'Ajouter au panier':'Enregistrer'}</button></section></div>`}
const extra=i=>{const n=M.extras[i].n;L.x=L.x.includes(n)?L.x.filter(a=>a!=n):[...L.x,n];sheet()},close_=()=>$('#sheet').innerHTML='';
function add(){edit==null?cart.push(L):cart[edit]=L;close_();render();toast('Panier mis à jour');$('nav button:nth-child(3)')?.animate([{transform:'scale(1)'},{transform:'scale(1.4) rotate(-8deg)'},{transform:'scale(1)'}],600)}
const qty=(i,d)=>{cart[i].q+=d;if(cart[i].q<1)cart.splice(i,1);render()};
let busy=false;
async function order(){if(busy)return;const ok=cart.filter(l=>M.products.some(p=>p.id==l.id&&p.on));if(ok.length<cart.length){cart=ok;render();return toast('Produit indisponible retiré')}busy=true;
const id=fb?db.collection('orders').doc().id:String(Date.now());
const o={id,num:'CMD-'+Date.now().toString(36).slice(-5).toUpperCase(),time:Date.now(),status:S[0],note,total:total(),items:cart.map(l=>{const p=M.products.find(p=>p.id==l.id);return{n:p.n,q:l.q,s:size(p,l.s),x:l.x,t:p.items?[alive(p.items).join(' + '),l.t].filter(Boolean).join(' · '):l.t,u:unit(l)}})};
try{if(fb){await db.doc('orders/'+id).set(o);watch(id)}else{orders=get('orders',orders);orders.push(o);set('orders',orders)}mine.push(id);set('mine',mine);cart=[];note='';go('orders');toast('Commande '+o.num+' envoyée')}catch(e){fail(e)}busy=false}
const card=o=>`<div class="box"><div class="row"><b style="font-size:20px">${esc(o.num)}</b><b class="price">${+o.total} DH</b></div><small>${new Date(o.time).toLocaleString('fr-MA')}</small>${o.items.map(art).join('')}<small>${esc(o.note)}</small><p><b>${esc(o.status)}</b></p>`;
function list(){const l=M.products.filter(p=>(cat=='Tout'||p.c==cat)&&(p.n+' '+T(p.n)).toLowerCase().includes(q.toLowerCase()));$('#list').innerHTML=l.map(p=>`<div class="card" onclick="${p.on?`open_(M.products[${M.products.indexOf(p)}].id)`:''}">${pic(p)}<p>${esc(p.n)}</p><small>${esc(p.d)}</small><div class="row"><span class="price">${p.p[0]} DH</span>${p.on?'<button class="plus" aria-label="Ajouter">+</button>':'<small>Épuisé</small>'}</div></div>`).join('')||'Aucun produit trouvé'}
function render(){const a=$('#app');a.className=view=='admin'?'wide':'';if(view=='admin')return admin();
let h='';
if(view=='home')h=`<div class="hero"><div class="bh"><h2>Snack</h2><small>Tacos · Sandwichs · Pizza · Jus</small></div><div class="orbit"><div class="plate big"><img class="std" src="${IMG['Tacos Mixte']}" alt="Tacos"></div>${['Pizza Viande','Jus Orange','Frites','Sandwich Poulet'].map((n,i)=>`<img class="sat s${i}" src="${IMG[n]}" alt="">`).join('')}</div><h1>Bienvenue dans notre Snack</h1><p>Commandez vos plats préférés en quelques secondes.</p><div class="chips">${[['🔥','Préparé à la commande'],['🍊','Jus pressés minute'],['📱','Commande rapide']].map(c=>`<span>${c[0]}<b>${c[1]}</b></span>`).join('')}</div><button class="btn" onclick="pickLang()">Découvrir le menu</button></div>`;
if(view=='menu'){const c=['Tout',...new Set(M.products.map(p=>p.c))];h=`<div class="row"><h1>Menu</h1><button aria-label="Langue" onclick="pickLang()">🌐</button></div><input id="q" placeholder="Rechercher" value="${esc(q)}" oninput="q=this.value;list()"><div class="cats">${c.map((n,i)=>`<button class="${n==cat?'on':''}" onclick="cat=[...new Set(['Tout',...M.products.map(p=>p.c)])][${i}];render()">${esc(n)}</button>`).join('')}</div>${offer()}${M.promo?`<div class="promo">${esc(M.promo)}</div>`:''}<h3>${cat=='Tout'?'Populaires et tous nos plats':esc(cat)}</h3><div class="grid" id="list"></div>`}
if(view=='cart')h=`<h2>Panier (${cart.length})</h2>${cart.map((l,i)=>{const p=M.products.find(p=>p.id==l.id);return p?`<div class="box">${pic(p)}<div class="row"><b>${esc(p.n)} ${size(p,l.s)}</b><button onclick="cart.splice(${i},1);render()">Retirer</button></div><small>${l.x.map(n=>xi(n)+esc(n)).join(' ')} ${esc(l.t)}</small><div class="row q"><b class="price">${unit(l)*l.q} DH</b><span><button onclick="qty(${i},-1)">−</button>${l.q}<button onclick="qty(${i},1)">+</button></span></div><button onclick="open_(0,${i})">Modifier</button></div>`:''}).join('')}${cart.length?`<textarea placeholder="Instructions pour la commande" oninput="note=this.value;set('note',note)">${esc(note)}</textarea><div class="row"><b>Total</b><b class="price">${total()} DH</b></div><button class="btn" onclick="order()">Confirmer la commande</button>`:'<p>Votre panier est vide.</p>'}<button class="btn" onclick="go('menu')">Continuer mes achats</button>`;
if(view=='reviews')h=`<h2>Avis clients</h2><button class="btn" onclick="askReview()">Donner mon avis</button>${revs()}`;
if(view=='orders')h='<h2>Mes commandes</h2>'+([...orders].reverse().filter(o=>mine.includes(o.id)).map(o=>card(o)+(o.status==S[3]?'<button onclick="askReview()">⭐ Donner mon avis</button>':'')+'</div>').join('')||'<p>Aucune commande pour le moment.</p>');
h=h.replace(/^$/,'');
a.innerHTML=h+(view=='home'?'':`<nav>${[['home','🏠','Home'],['menu','📖','Menu'],['cart','🛒','Panier'],['orders','🧾','Mes commandes'],['reviews','⭐','Avis']].map(n=>`<button class="${view==n[0]?'on':''}" onclick="go('${n[0]}')">${n[1]}<br>${n[2]}${n[0]=='cart'&&cart.length?' ('+cart.reduce((s,l)=>s+l.q,0)+')':''}</button>`).join('')}</nav>`)+(logged?`<button class="back" onclick="go('admin')">⬅ Retour à l’admin</button>`:'');
set('cart',cart);if(view=='menu')list()}
// ADMIN
let day='',mc='';const ymd=t=>new Date(t).toLocaleDateString('en-CA'),hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
function move(n){const d=new Date((day||ymd(Date.now()))+'T12:00');d.setDate(d.getDate()+n);day=ymd(d);find='';render()}
function ask(msg,fn){$('#sheet').innerHTML=`<div class="pop"><div><h3>${msg}</h3><button class="btn" id="yes">Oui, confirmer</button><button onclick="close_()">Annuler</button></div></div>`;$('#yes').onclick=()=>{close_();fn()}}
let reviews=[],R={s:0,n:'',c:''},asked=false,np={n:'',c:'Tacos',p:''};
function addP(){const p=np.p.split(/[,\/ ]+/).map(Number).filter(x=>x>0);if(!np.n.trim()||!p.length)return toast('Écrivez le nom et le prix');M.products.push({id:'p'+Date.now(),n:np.n.trim(),c:np.c.trim()||'Autres',d:'',p,on:true});np={n:'',c:np.c,p:''};saveMenu();toast('Produit ajouté')}
function askReview(){$('#sheet').innerHTML=`<div class="pop"><div><h3>Donnez votre avis</h3><div class="stars">${[1,2,3,4,5].map(i=>`<button aria-label="${i} étoiles" class="${i<=R.s?'on':''}" onclick="R.s=${i};askReview()">★</button>`).join('')}</div><input maxlength="30" placeholder="Votre nom" value="${esc(R.n)}" oninput="R.n=this.value"><textarea maxlength="300" placeholder="Votre commentaire" oninput="R.c=this.value">${esc(R.c)}</textarea><button class="btn" onclick="sendReview()">Envoyer</button><button onclick="close_()">Plus tard</button></div></div>`}
function sendReview(){if(!R.s||!R.n.trim())return toast('Choisissez les étoiles et écrivez votre nom');const v={id:String(Date.now()),name:R.n.trim(),stars:R.s,text:R.c.trim(),buyer:mine.length>0,time:Date.now()};if(fb)db.doc('reviews/'+v.id).set(v).catch(fail);else{reviews=get('reviews',reviews);reviews.push(v);set('reviews',reviews)}set('reviewed',Date.now());R={s:0,n:'',c:''};close_();go('reviews');toast('Merci pour votre avis !')}
function delReview(id){ask('Supprimer cet avis ?',()=>{if(fb)db.doc('reviews/'+id).delete().catch(fail);else{reviews=reviews.filter(v=>v.id!=id);set('reviews',reviews);render()}})}
const revs=()=>[...reviews].sort((a,b)=>b.time-a.time).map(v=>{const n=Math.max(1,Math.min(5,v.stars|0));return `<div class="box"><div class="row"><b>${esc(v.name)}</b><span class="st">${'★'.repeat(n)+'☆'.repeat(5-n)}</span></div><p>${esc(v.text)}</p><small>${new Date(v.time).toLocaleDateString('fr-MA')}${v.buyer?' ✔ a commandé':''}</small>${view=='admin'?` <button onclick="delReview('${esc(v.id)}')">Supprimer</button>`:''}</div>`}).join('')||'<p>Aucun avis pour le moment.</p>';
function spend(){const a=+ex[1];if(!ex[0].trim()||!(a>0))return toast('Nom et montant obligatoires');const x={id:Date.now(),n:ex[0],a};ex=['',''];if(fb)db.doc('expenses/'+x.id).set(x).catch(fail);else{exp.push(x);set('exp',exp)}render()}
function delExp(id){ask('Retirer cette dépense ?',()=>{if(fb)db.doc('expenses/'+id).delete().catch(fail);else{exp=exp.filter(x=>x.id!=id);set('exp',exp)}render()})}
function login(){if(!fb){if($('#pw').value!='admin123')return toast('Mot de passe incorrect');logged=true;return render()}firebase.auth().signInWithEmailAndPassword($('#em').value,$('#pw').value).then(()=>{logged=true;db.collection('orders').orderBy('time','desc').onSnapshot(s=>{orders=s.docs.map(d=>d.data()).reverse();render()},fail);db.collection('expenses').onSnapshot(s=>{exp=s.docs.map(d=>d.data());render()},fail)}).catch(fail)}
function del(id){ask('Supprimer cette commande ?',()=>{orders=(fb?orders:get('orders',orders)).filter(o=>o.id!=id);fb?db.doc('orders/'+id).delete().catch(fail):set('orders',orders);render()})}
let find='',filter='',per={s:0,r:1,m:0},seen='',seenNw=0;
const sum=l=>add_(l,o=>o.total),srv=()=>orders.filter(o=>o.status==S[3]),add_=(l,f)=>l.reduce((s,x)=>s+f(x),0),start=k=>new Date().setHours(0,0,0,0)-[0,6,29][k]*864e5;
const pt=k=>`<span class="pt">${['Jour','Semaine','Mois'].map((n,i)=>`<button class="${per[k]==i?'on':''}" onclick="per.${k}=${i};render()">${n}</button>`).join('')}</span>`;
function signin(){if(!fb&&$('#pw').value!='admin123'){$('.lc').animate([0,-18,16,-10,8,0].map(x=>({transform:`translateX(${x}px)`})),500);return toast('Mot de passe incorrect')}login()}
function chart(){const k=per.r,n=[8,7,30][k],w=[108e5,864e5,864e5][k],t0=start(k);
const [inn,out]=[[srv(),o=>o.time,o=>o.total],[exp,x=>x.id,x=>x.a]].map(([l,t,v])=>[...Array(n)].map((_,i)=>add_(l.filter(x=>t(x)>=t0+i*w&&t(x)<t0+(i+1)*w),v)));
const mx=Math.max(...inn,10),top=Math.max(...inn),tot=inn.reduce((a,b)=>a+b,0),X=i=>25+i*550/(n-1),Y=v=>190-v/mx*140;
const path=a=>a.reduce((d,v,i)=>i?d+`C${X(i-.5)} ${Y(a[i-1])} ${X(i-.5)} ${Y(v)} ${X(i)} ${Y(v)}`:`M${X(0)} ${Y(v)}`,'');
const lab=i=>k==0?i*3+'h':new Date(t0+i*w+432e5).toLocaleDateString('fr-FR',k==1?{weekday:'short'}:{day:'numeric'});
return `<div class="row"><div class="big2">${tot?tot+' DH':'—'}</div></div><svg class="gchart" viewBox="0 0 600 225"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff6b00" stop-opacity=".45"/><stop offset="1" stop-color="#ffc300" stop-opacity="0"/></linearGradient></defs>
${[50,120,190].map(y=>`<path d="M25 ${y}H575" stroke="#8883" stroke-dasharray="3 7"/>`).join('')}
<path class="area" d="${path(inn)}L575 190L25 190Z" fill="url(#g)"/><path class="ln glow" pathLength="1" d="${path(inn)}" fill="none" stroke="#ff6b00" stroke-width="6" stroke-linecap="round"/>
${inn.map((v,i)=>v?`<g class="dot ${v==top?'best':''}" tabindex="0" style="animation-delay:${.3+i*.8/n}s"><circle cx="${X(i)}" cy="${Y(v)}" r="16" fill="transparent"/><circle cx="${X(i)}" cy="${Y(v)}" r="7" fill="#fff" stroke="#ff6b00" stroke-width="4"/><text x="${Math.min(550,Math.max(50,X(i)))}" y="${Y(v)-18}" text-anchor="middle">${v} DH</text></g>`:'').join('')}
${inn.map((_,i)=>n<9||i%5==0?`<text x="${X(i)}" y="217" text-anchor="middle">${lab(i)}</text>`:'').join('')}</svg>
`}
function accept(id){update(orders.find(o=>o.id==id),S[1]);toast('Commande acceptée')}
function done(id){update(orders.find(o=>o.id==id),S[3]);party()}
function cancel(id){ask('Refuser cette commande ?',()=>update(orders.find(o=>o.id==id),S[4]))}
function party(){for(let i=0;i<18;i++){const e=document.createElement('i');e.textContent=['💰','🎉','✨','🍟'][i%4];e.style.cssText=`position:fixed;z-index:9;left:${Math.random()*92}%;top:100%;font-size:30px;pointer-events:none`;document.body.append(e);e.animate([{transform:'none'},{transform:`translateY(-${50+Math.random()*50}vh) rotate(360deg)`,opacity:0}],1500).onfinish=()=>e.remove()}toast('💰 Argent ajouté !')}
function ding(){try{const c=new AudioContext(),o=c.createOscillator();o.connect(c.destination);o.frequency.value=880;o.start();o.stop(c.currentTime+.25)}catch{}}
function dash(){const st=l=>orders.filter(o=>l.includes(o.status)),P=orders.filter(o=>o.time>=start(per.s)),v=l=>sum(P.filter(o=>l.includes(o.status)));
const g=v([S[3]]);
const box=o=>`<div class="box oc c${S.indexOf(o.status)}"><div class="row"><h3>${esc(o.num)}</h3><b class="price">${+o.total} DH</b></div><small>il y a ${Math.max(0,Math.round((Date.now()-o.time)/6e4))} min</small>${o.items.map(art).join('')}<small>${esc(o.note)}</small>${o.status==S[0]?`<button class="btn" onclick="accept('${esc(o.id)}')">✅ Accepter</button><button onclick="cancel('${esc(o.id)}')">Refuser</button>`:o.status==S[3]?`<p><b style="color:#16a34a">✔ Terminée ${o.doneAt?'à '+hm(o.doneAt):''}</b></p>`:`<button class="btn go" onclick="done('${esc(o.id)}')">💰 Terminé</button>`}<button onclick="del('${esc(o.id)}')">🗑 Supprimer</button></div>`;
const col=(c,t,l,e)=>`<div><h3 style="background:${c}">${t}<span>${l.length||''}</span></h3>${l.map(box).join('')||`<section>${e}</section>`}</div>`;
return `${overview()}<div class="dg3">${col('#dc2626','🔴 Nouvelles',st([S[0]]),'Aucune nouvelle commande')}${col('#2563eb','🔵 En cours',st([S[1],S[2]]),'Rien en cours')}${col('#16a34a','🟢 Terminées aujourd’hui',st([S[3]]).filter(o=>o.time>=start(0)).reverse().slice(0,8),'Aucune pour le moment')}</div>`}
function inv(id){const w=open('');w.document.write('<meta charset="utf-8"><style>img{width:40px}</style><h2>Snack</h2>'+card(orders.find(o=>o.id==id)));w.document.close();w.print()}
function admin(){const a=$('#app');if(!logged){a.innerHTML=`<div class="lg">${[...'🌮🍕🥪🥤🍟🌮🍕'].map((e,i)=>`<i style="left:${i*14+3}%;animation-delay:${-i*1.7}s">${e}</i>`).join('')}<div class="lc"><div class="logo">👨‍🍳</div><h2>Espace admin</h2>${fb?'<input id="em" type="email" placeholder="Email">':''}<input id="pw" type="password" placeholder="Mot de passe" onkeydown="if(event.key=='Enter')signin()"><button class="btn" onclick="signin()">Se connecter</button><button onclick="go('menu')">Retour au menu</button></div></div>`;return}
let h='';
if(tab=='Dashboard')h=dash();
if(tab=='Commandes'){const d=day||ymd(Date.now()),of=o=>ymd(o.doneAt||o.time),q=find.toLowerCase();
const l=[...orders].reverse().filter(o=>q?o.num.toLowerCase().includes(q):of(o)==d),ok=l.filter(o=>o.status==S[3]),inn=sum(ok),dep=add_(exp.filter(x=>ymd(x.id)==d),x=>x.a),det={};
ok.forEach(o=>o.items.forEach(i=>{const k=(i.n+' '+i.s).trim(),v=det[k]||(det[k]=[0,0]);v[0]+=i.q;v[1]+=(i.u||0)*i.q}));
h=`<section><h3>Historique ${q?'(recherche)':''}</h3><div class="hb"><button aria-label="Jour précédent" onclick="move(-1)">◀</button><input type="date" aria-label="Choisir le jour" value="${d}" onchange="day=this.value;find='';render()"><button aria-label="Jour suivant" onclick="move(1)">▶</button><button onclick="day='';find='';render()">Aujourd’hui</button></div>
<table class="tbl"><tr class="hd"><th>Commande<th>Articles<th>Total<th>Terminée à<th>Statut<th></tr>${l.map(o=>`<tr><td><b>${esc(o.num)}</b><td>${o.items.map(art).join('')}<small>${esc(o.note)}</small><td><b>${+o.total} DH</b><td>${o.doneAt?'🕒 '+hm(o.doneAt):'—'}<td><select class="sc c${S.indexOf(o.status)}" onchange="update(orders.find(x=>x.id=='${esc(o.id)}'),this.value)">${S.map(x=>`<option ${x==o.status?'selected':''}>${x}</option>`).join('')}</select><td><button aria-label="Supprimer" onclick="del('${esc(o.id)}')">🗑</button>`).join('')}</table>${l.length?'':'<p>Aucune commande ce jour-là.</p>'}</section>`;
if(!q)h+=`<section><h3>Revenu du ${new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</h3><table class="tbl">${Object.entries(det).map(([k,v])=>`<tr><td>${esc(k)}<td>× ${v[0]}<td><b>${v[1]?v[1]+' DH':'—'}</b>`).join('')}<tr class="tot"><td>Revenu (${ok.length} terminées)<td><td style="color:#15803d">${inn} DH<tr><td>Dépenses<td><td style="color:#b91c1c">${dep} DH<tr class="tot"><td>Bénéfice net<td><td>${inn-dep} DH</table></section>`}
if(tab=='Factures'){const inn=sum(srv()),out=exp.reduce((t,x)=>t+x.a,0);h=`<div class="stats"><section>Entrées<h2>${inn} DH</h2></section><section>Sorties<h2>${out} DH</h2></section><section>Solde<h2>${inn-out} DH</h2></section></div><section><h3>Ajouter une dépense</h3><div class="frm"><input placeholder="Dépense (pain, gaz…)" value="${esc(ex[0])}" oninput="ex[0]=this.value"><input type="number" placeholder="Montant DH" value="${esc(ex[1])}" oninput="ex[1]=this.value"><button class="btn" onclick="spend()">Ajouter</button></div><table class="tbl">${[...exp].sort((a,b)=>b.id-a.id).map(x=>`<tr><td>${new Date(x.id).toLocaleDateString('fr-MA')}<td>${esc(x.n)}<td><b>${+x.a} DH</b><td><button onclick="delExp(${+x.id})">🗑</button>`).join('')}</table></section>`}
if(tab=='Factures')h+=`<section><h3>Factures</h3><table class="tbl">${srv().reverse().map(o=>`<tr><td><b>${esc(o.num)}</b><td>${new Date(o.time).toLocaleDateString('fr-MA')}<td><b>${+o.total} DH</b><td><button onclick="inv('${esc(o.id)}')">Imprimer</button>`).join('')}</table></section>`;
if(tab=='Avis')h=revs();
if(tab=='Menu')h=menuTab();
if(tab=='Offre')h=offerTab();
if(tab=='Tables')h=`<section style="text-align:center"><h3 style="justify-content:center">Un seul QR code pour tous les clients</h3><div id="qr0" style="display:flex;justify-content:center;margin:14px"></div><button onclick="qr(0)">Télécharger</button> <button onclick="printQr(0)">Imprimer</button>${location.protocol=='https:'?'':'<p>Le QR marchera après la mise en ligne du site.</p>'}</section>`;
if(tab=='Tables')h+=`<button class="btn" onclick="logged=false;render()">Se déconnecter</button>`;
const nw=orders.filter(o=>o.status==S[0]).length;if(nw>seenNw)ding();seenNw=nw;
a.innerHTML=`<aside><b class="brand">🌮 Snack</b>${[['Dashboard','▦','Dashboard'],['Commandes','🛍','Historique'],['Menu','📋','Menu'],['Offre','🎁','Offre'],['Factures','💰','Argent'],['Avis','💬','Avis'],['Tables','📱','QR code']].map(n=>`<button class="${tab==n[0]?'on':''}" onclick="tab='${n[0]}';render()">${n[1]} ${n[2]}</button>`).join('')}</aside><div class="mn ${seen!=tab?'in':''}"><header><input placeholder="Chercher une commande, puis Entrée" value="${esc(find)}" onchange="find=this.value;tab='Commandes';render()"><button aria-label="Thème" onclick="document.body.classList.toggle('dark')">☀️</button><button aria-label="Nouvelles commandes" onclick="tab='Commandes';filter=S[0];render()">🔔 ${nw}</button><b>👤 Admin</b></header>${h}</div>`;seen=tab;
if(tab=='Tables'&&window.QRCode)new QRCode($('#qr0'),{text:location.href.split(/[?#]/)[0].replace(/admin(\.html)?$/,'index.html'),width:220,height:220})}
const qrData=i=>$('#qr'+i+' canvas').toDataURL();
function qr(i){const a=document.createElement('a');a.href=qrData(i);a.download='qr-snack.png';a.click()}
function printQr(i){const w=open('');w.document.write(`<h1>Scannez pour commander</h1><img src="${qrData(i)}" width="300" onload="print()">`)}
function price(i,v){const p=v.split(',').map(Number).filter(n=>n>=0);if(p.length){M.products[i].p=p;saveMenu()}}
function photo(i,f){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=260;const m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,260,260);M.products[i].img=c.toDataURL('image/jpeg',.7);saveMenu()};im.src=URL.createObjectURL(f)}
let lang=get('lang','fr');
const DIC=Object.fromEntries(`Bienvenue dans notre Snack|مرحبا بكم في مطعمنا|مرحبا بيكم فالسناك ديالنا|Welcome to our Snack
Commandez vos plats préférés en quelques secondes.|اطلب أطباقك المفضلة في ثوانٍ.|كوموندي الماكلة اللي كتبغي فثواني.|Order your favourites in seconds.
Découvrir le menu|اكتشف القائمة|شوف المونيو|Discover the menu
Préparé à la commande|يُحضَّر عند الطلب|كيتوجد ملي تطلب|Made to order
Jus pressés minute|عصير طازج|عصير فريش|Fresh juices
Commande rapide|طلب سريع|كوموند دغيا|Quick ordering
Tacos · Sandwichs · Pizza · Jus|تاكوس · سندويتش · بيتزا · عصير|طاكوس · ساندويتش · بيتزا · عصير|Tacos · Sandwiches · Pizza · Juice
Home|الرئيسية|الرئيسية|Home
Menu|القائمة|المونيو|Menu
Panier|السلة|السلة|Cart
Mes commandes|طلباتي|الكوموندات ديالي|My orders
Avis|الآراء|الآراء|Reviews
Rechercher|ابحث|قلب|Search
Tout|الكل|كلشي|All
Tacos|تاكوس|طاكوس|Tacos
Sandwichs|سندويتشات|ساندويتشات|Sandwiches
Pizza|بيتزا|بيتزا|Pizza
Jus naturels|عصائر طبيعية|العصير|Fresh juice
Eau|ماء|الما|Water
Frites croustillantes : +5 DH seulement|بطاطس مقرمشة بـ 5 دراهم فقط|فريت مقرمشة غير بـ 5 دراهم|Crispy fries: only +5 DH
Populaires et tous nos plats|الأكثر طلباً وكل أطباقنا|المشهورين وكلشي|Popular and all dishes
Épuisé|نفد|سالا|Sold out
Aucun produit trouvé|لا يوجد منتج|ما لقينا والو|No product found
Tacos Mixte|تاكوس مشكل|طاكوس ميكس|Mixed Tacos
Tacos Poulet|تاكوس دجاج|طاكوس دجاج|Chicken Tacos
Tacos Viande|تاكوس لحم|طاكوس كفتة|Meat Tacos
Sandwich Thon|سندويتش تونة|ساندويتش طون|Tuna Sandwich
Sandwich Poulet|سندويتش دجاج|ساندويتش دجاج|Chicken Sandwich
Sandwich Sauces|سندويتش بالصلصات|ساندويتش بالصوصات|Saucy Sandwich
Pizza Fruits de Mer|بيتزا فواكه البحر|بيتزا فروي دو مير|Seafood Pizza
Pizza Viande|بيتزا لحم|بيتزا كفتة|Meat Pizza
Pizza Fromage|بيتزا جبن|بيتزا فرماج|Cheese Pizza
Jus Orange|عصير برتقال|عصير ليمون|Orange Juice
Jus Fraise|عصير فراولة|عصير الفريز|Strawberry Juice
Jus Avocat|عصير أفوكادو|عصير لافوكا|Avocado Juice
Sidi Ali Petite|سيدي علي صغيرة|سيدي علي صغيرة|Sidi Ali small
Sidi Ali Grande|سيدي علي كبيرة|سيدي علي كبيرة|Sidi Ali large
Poulet, viande et fromage|دجاج ولحم وجبن|دجاج وكفتة وفرماج|Chicken, meat and cheese
Poulet mariné et sauce maison|دجاج متبل وصلصة البيت|دجاج مشرمل وصوص ديال الدار|Marinated chicken, house sauce
Viande hachée épicée|لحم مفروم متبل|كفتة حارة|Spiced minced meat
Thon, salade et olives|تونة وسلطة وزيتون|طون وشلاضة وزيتون|Tuna, salad and olives
Poulet grillé et crudités|دجاج مشوي وخضر|دجاج مشوي وخضرة|Grilled chicken and veg
Généreux en sauces|غني بالصلصات|عامر صوصات|Loaded with sauces
Pâte fraîche, cuite à la commande|عجين طازج يُخبز عند الطلب|عجينة طرية كطيب ملي تطلب|Fresh dough, baked to order
Pressé à la commande|يُعصر عند الطلب|كيتعصر ملي تطلب|Pressed to order
Eau minérale|ماء معدني|ما معدني|Mineral water
Frites|بطاطس|فريت|Fries
Ketchup|كاتشب|كيتشاب|Ketchup
Moutarde|خردل|موطارد|Mustard
Retour|رجوع|رجع|Back
Quantité|الكمية|شحال|Quantity
Petite|صغير|صغيرة|Small
Moyenne|متوسط|متوسطة|Medium
Grande|كبير|كبيرة|Large
Suppléments|الإضافات|الزيادات|Extras
Gratuit|مجاناً|فابور|Free
Instructions spéciales|تعليمات خاصة|شي ملاحظة؟|Special instructions
Ajouter au panier|أضف إلى السلة|زيد للسلة|Add to cart
Enregistrer|حفظ|سجل|Save
Retirer|إزالة|حيد|Remove
Modifier|تعديل|بدل|Edit
Instructions pour la commande|ملاحظات على الطلب|ملاحظة على الكوموند|Order notes
Total|المجموع|المجموع|Total
Confirmer la commande|تأكيد الطلب|أكد الكوموند|Confirm order
Votre panier est vide.|سلتك فارغة.|السلة خاوية.|Your cart is empty.
Continuer mes achats|متابعة التسوق|زيد ختار|Keep browsing
Aucune commande pour le moment.|لا توجد طلبات حالياً.|مازال ما كاين حتى كوموند.|No orders yet.
Nouvelle commande|طلب جديد|كوموند جديدة|New order
En préparation|قيد التحضير|كتوجد|Preparing
Prête|جاهز|واجدة|Ready
Servie|تم التقديم|تعطات|Served
Annulée|ملغى|تلغات|Cancelled
Avis clients|آراء الزبناء|آش قالو الكليان|Customer reviews
Donner mon avis|أضف رأيك|عطي رأيك|Leave a review
⭐ Donner mon avis|⭐ أضف رأيك|⭐ عطي رأيك|⭐ Leave a review
Donnez votre avis|شاركنا رأيك|قول لينا رأيك|Give your review
Votre nom|اسمك|سميتك|Your name
Votre commentaire|تعليقك|التعليق ديالك|Your comment
Envoyer|إرسال|صيفط|Send
Plus tard|لاحقاً|من بعد|Later
Aucun avis pour le moment.|لا توجد آراء بعد.|مازال ما كاين حتى رأي.|No reviews yet.
a commandé|طلب من عندنا|كوموندا من عندنا|ordered
Panier mis à jour|تم تحديث السلة|تبدلات السلة|Cart updated
Produit indisponible retiré|تمت إزالة منتج غير متوفر|حيدنا منتوج سالا|Unavailable item removed
Choisissez les étoiles et écrivez votre nom|اختر النجوم واكتب اسمك|ختار النجوم وكتب سميتك|Pick stars and enter your name
Merci pour votre avis !|شكراً على رأيك!|شكراً على رأيك!|Thanks for your review!
Commande|الطلب|الكوموند|Order
envoyée|تم إرساله|تصيفطات|sent
Offre Spéciale|عرض خاص|العرض الخاص|Special offer
Offres|العروض|العروض|Offers
Tacos Mixte + Frites + Jus Orange|تاكوس مشكل + بطاطس + عصير برتقال|طاكوس ميكس + فريت + عصير ليمون|Mixed Tacos + Fries + Orange Juice
Commander|اطلب|كوموندي|Order now
Bon appétit !|بالهناء والشفاء!|بالصحة والراحة!|Enjoy your meal!`.split('\n').map(l=>{const[k,...v]=l.split('|');return[k,v]}));
function T(s){if(lang=='fr')return s;const h=x=>DIC[x]?.[{ar:0,da:1,en:2}[lang]],k=s.trim();let r=h(k),m;
if(!r){if(m=k.match(/^(.+?)( \(\d+\))$/))r=h(m[1])&&h(m[1])+m[2];else if(m=k.match(/^Commande (\S+) envoyée$/))r=`${h('Commande')} ${m[1]} ${h('envoyée')}`;else if(m=k.match(/^(.+) (Petite|Moyenne|Grande)$/))r=h(m[1])&&h(m[1])+' '+h(m[2]);else if(k.includes('a commandé'))r=k.replace('a commandé',h('a commandé'))}
return r?s.replace(k,()=>r):s}
function tr(){const off=view=='admin';document.documentElement.dir=!off&&(lang=='ar'||lang=='da')?'rtl':'ltr';if(off||lang=='fr')return;
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.tagName))continue;const v=T(n.nodeValue);if(v!=n.nodeValue)n.nodeValue=v}
document.querySelectorAll('[placeholder]').forEach(e=>e.placeholder=T(e.placeholder))}
new MutationObserver(tr).observe(document.body,{childList:true,subtree:true});
function pickLang(){$('#sheet').innerHTML=`<div class="pop"><div><h3 style="justify-content:center">🌐 اللغة · Langue · Language</h3>${[['ar','العربية'],['da','الدارجة'],['fr','Français'],['en','English']].map(([k,n])=>`<button class="btn" onclick="setLang('${k}',this)">${n}</button>`).join('')}</div></div>`}
function setLang(k,b){lang=k;set('lang',k);if(view=='home'){discover(b);close_()}else{close_();render()}}
setTimeout(()=>document.body.classList.add('still'),2600);
let dr=null,od=null;
const alive=l=>(l||[]).filter(n=>M.products.some(p=>p.id!='offre'&&p.n==n)||M.extras.some(e=>e.n==n));
const imgOf=n=>{const p=M.products.find(p=>p.n==n);return p?(p.img||IMG[p.id]||''):IMG[n]||''};
const priceOf=n=>M.products.find(p=>p.n==n)?.p[0]??M.extras.find(e=>e.n==n)?.p??0;
const choices=()=>[...M.products.filter(p=>p.id!='offre'),...M.extras];
function offer(){const p=M.products.find(p=>p.id=='offre');if(!p||!p.on)return'';const c=alive(p.items);if(!c.length)return'';IMG.offre=imgOf(c[0]);const old=c.reduce((s,n)=>s+priceOf(n),0),less=old-p.p[0];
return`<div class="deal" onclick="open_('offre')">${less>0?`<span class="less">-${less} DH</span>`:''}<h3>${esc(p.n)}</h3><div class="imgs">${c.map(n=>imgOf(n)?`<img src="${imgOf(n)}" alt="">`:'<span>🍽️</span>').join('<b>+</b>')}</div><p>${c.map(n=>`<span>${esc(n)}</span>`).join(' + ')}</p><div class="row"><span>${less>0?`<s>${old} DH</s> `:''}<strong>${p.p[0]} DH</strong></span><button>Commander</button></div></div>`}
function editItem(i){const p=M.products[i];dr=i<0?{i,n:'',c:'Tacos',p:'',d:'',img:''}:{i,n:p.n,c:p.c,p:p.p.join(','),d:p.d||'',img:p.img||''};render();scrollTo(0,0)}
function pickImg(f){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d'),m=Math.min(im.width,im.height);x.fillStyle='#fff';x.fillRect(0,0,260,260);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,260,260);dr.img=c.toDataURL('image/jpeg',.7);render()};im.src=URL.createObjectURL(f)}
function saveItem(){const p=dr.p.split(/[,\/ ]+/).map(Number).filter(x=>x>0),n=dr.n.trim();if(!n||!p.length)return toast('Écrivez le nom et le prix');const v={n,c:dr.c.trim()||'Autres',p,d:dr.d,img:dr.img};
if(dr.i<0)M.products.push({id:'p'+Date.now(),on:true,...v});else{const old=M.products[dr.i],o=M.products.find(x=>x.id=='offre');if(o)o.items=o.items.map(x=>x==old.n?n:x);Object.assign(old,v)}dr=null;saveMenu();toast('✅ Article sauvegardé')}
function delItem(i){ask('Supprimer cet article ?',()=>{M.products.splice(i,1);dr=null;saveMenu()})}
function menuTab(){const cs=[...new Set(M.products.filter(p=>p.id!='offre').map(p=>p.c))];
const f=(k,t,a='')=>`<label>${t}<input value="${esc(dr[k])}" oninput="dr.${k}=this.value" ${a}></label>`;
let h=dr?`<section><h3>${dr.i<0?'➕ Nouvel article':'✏️ Modifier l’article'}</h3><div class="form">${f('n','Nom')}${f('c','Catégorie','list="cs"')}${f('p','Prix DH (tailles : 25,35,45)')}${f('d','Description')}<label>Photo<input type="file" accept="image/*" onchange="pickImg(this.files[0])"></label></div>${dr.img?`<div class="pe"><img src="${dr.img}" alt=""></div>`:''}<datalist id="cs">${cs.map(x=>`<option>${esc(x)}</option>`).join('')}</datalist><div class="acts"><button class="save" onclick="saveItem()">💾 Sauvegarder</button><button onclick="dr=null;render()">Annuler</button></div></section>`:`<button class="btn" onclick="editItem(-1)">➕ Ajouter un article</button><br>`;
h+=cs.map(c=>`<section><h3>${esc(c)}</h3><div class="mg">${M.products.map((p,i)=>p.c!=c||p.id=='offre'?'':`<div class="box pe">${pic(p)}<div class="row"><b>${esc(p.n)}</b><b class="price">${p.p.join(' / ')} DH</b></div><button class="av ${p.on?'':'off'}" onclick="M.products[${i}].on=!M.products[${i}].on;saveMenu()">${p.on?'✅ Disponible':'⛔ Épuisé'}</button><div class="acts"><button class="edit" onclick="editItem(${i})">✏️ Modifier</button><button class="rm" onclick="delItem(${i})">🗑 Supprimer</button></div></div>`).join('')}</div></section>`).join('');
return h+`<section><h3>Suppléments</h3><table class="tbl"><tr class="hd"><th>Nom<th>Prix (DH)<th></tr>${M.extras.map((e,i)=>`<tr><td><input aria-label="Nom" value="${esc(e.n)}" onchange="M.extras[${i}].n=this.value;saveMenu()"><td><input aria-label="Prix" type="number" value="${+e.p}" onchange="M.extras[${i}].p=+this.value;saveMenu()"><td><button onclick="ask('Supprimer ce supplément ?',()=>{M.extras.splice(${i},1);saveMenu()})">🗑</button>`).join('')}</table><button onclick="M.extras.push({n:'Nouvelle sauce',p:0});saveMenu()">Ajouter un supplément</button></section>`}
function editOffer(){const o=M.products.find(p=>p.id=='offre');od=o?{n:o.n,p:o.p[0],items:alive(o.items)}:{n:'Offre Spéciale',p:'',items:[]};render()}
function pick(i){const n=choices()[i].n;od.items=od.items.includes(n)?od.items.filter(x=>x!=n):[...od.items,n];render()}
function saveOffer(){if(!od.n.trim()||!(od.p>0)||!od.items.length)return toast('Titre, prix et au moins un article');M.products=[...M.products.filter(p=>p.id!='offre'),{id:'offre',c:'Offres',e:'🎁',n:od.n.trim(),p:[+od.p],items:od.items,d:od.items.join(' + '),on:true}];od=null;saveMenu();toast('✅ Offre sauvegardée')}
function delOffer(){ask('Supprimer l’offre ?',()=>{M.products=M.products.filter(p=>p.id!='offre');saveMenu()})}
function offerTab(){const o=M.products.find(p=>p.id=='offre');
if(!od)return o?`<section style="max-width:480px"><h3>🎁 Offre actuelle</h3><div style="pointer-events:none">${offer()||'<p>Offre masquée.</p>'}</div><div class="acts"><button class="edit" onclick="editOffer()">✏️ Modifier</button><button class="rm" onclick="delOffer()">🗑 Supprimer</button></div></section>`:`<button class="btn" onclick="editOffer()">➕ Créer une offre</button>`;
return`<section><h3>🎁 Composer l’offre</h3><div class="form"><label>Titre<input value="${esc(od.n)}" oninput="od.n=this.value"></label><label>Prix de l’offre (DH)<input type="number" min="1" value="${esc(od.p)}" oninput="od.p=this.value"></label></div><p>Choisissez les articles :</p><div class="pick">${choices().map((x,i)=>`<button class="${od.items.includes(x.n)?'on':''}" onclick="pick(${i})">${imgOf(x.n)?`<img src="${imgOf(x.n)}" alt="">`:''}${esc(x.n)}</button>`).join('')}</div><div class="acts"><button class="save" onclick="saveOffer()">💾 Sauvegarder</button><button onclick="od=null;render()">Annuler</button></div></section>`}
function overview(){const P=orders.filter(o=>o.time>=start(per.s)&&o.status!=S[4]),ok=P.filter(o=>o.status==S[3]),g=sum(ok),by={};P.forEach(o=>o.items.forEach(i=>by[i.n]=(by[i.n]||0)+i.q));
const top=Object.entries(by).sort((a,b)=>b[1]-a[1]),parts=top.slice(0,4),rest=add_(top.slice(4),x=>x[1]);if(rest)parts.push(['Autres',rest]);
const tot=add_(parts,x=>x[1]),cl=['#ff6b00','#ffc300','#16a34a','#2563eb','#a855f7'];let a=0;const seg=parts.map((x,i)=>`${cl[i]} ${a/tot*100}% ${(a+=x[1])/tot*100}%`).join()||'#eee 0 100%';
return`<div class="row"><h2>Tableau de bord</h2>${pt('s')}</div><div class="kpis">${[['💰','Revenu',g+' DH','#15803d,#22c55e'],['🧾','Commandes',P.length,'#ea580c,#ffa200'],['⏳','En attente',orders.filter(o=>o.status==S[0]).length,'#b91c1c,#f43f5e'],['🛒','Panier moyen',(ok.length?Math.round(g/ok.length):0)+' DH','#1d4ed8,#3b82f6']].map(k=>`<div style="background:linear-gradient(135deg,${k[3]})"><i>${k[0]}</i><small>${k[1]}</small><b>${k[2]}</b></div>`).join('')}</div>
<div class="dg"><section><h3>Progression des revenus ${pt('r')}</h3>${chart()}</section><section><h3>Articles les plus vendus</h3><div class="ring" style="background:conic-gradient(${seg})"><div><b>${tot}</b><small>articles</small></div></div>${parts.map((x,i)=>`<div class="row"><span><span class="dt" style="background:${cl[i]}"></span>${esc(x[0])}</span><b>${Math.round(x[1]/tot*100)}%</b></div>`).join('')||'<p>Aucune vente pour le moment.</p>'}</section></div>`}
let last;const snap=()=>{try{return localStorage.orders+localStorage.menu+localStorage.reviews}catch{return ''}};
sync();render();last=snap();
setInterval(()=>{if(fb||snap()===last)return;last=snap();const n=orders.length;sync();if(view=='admin'&&!logged||view=='cart'&&/INPUT|TEXTAREA/.test(document.activeElement?.tagName))return;render();if(view=='admin'&&orders.length>n)toast('🔔 Nouvelle commande')},1000);
