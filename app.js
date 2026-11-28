const WA='2347032182981',$=s=>document.querySelector(s),naira=n=>'₦'+Number(n).toLocaleString('en-NG');
let P=[],cart=JSON.parse(localStorage.getItem('og_cart')||'[]'),F={cat:'all',brand:'All',cond:'All',q:'',sort:'pop',stock:false};
const cls={'Brand New':'b-new','UK Used':'b-uk','Naija Used':'b-ng','Used':'b-ng'},MAX=5,CATS={all:'All gadgets',deals:'Deals this week',phones:'Phones',laptops:'Laptops',consoles:'Consoles & VR',gadgets:'Smart gadgets'};
const wa=t=>window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(t),'_blank');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1800)}
const G={phones:'<svg viewBox="0 0 60 100"><rect x="8" y="4" width="44" height="92" rx="9"/><rect x="22" y="10" width="16" height="5" rx="2.5"/><circle cx="38" cy="34" r="4"/><circle cx="26" cy="34" r="4"/></svg>',
laptops:'<svg viewBox="0 0 120 80"><rect x="22" y="8" width="76" height="50" rx="4"/><path d="M8 66h104l-8 6H16z"/></svg>',
consoles:'<svg viewBox="0 0 120 80"><rect x="14" y="22" width="92" height="38" rx="14"/><path d="M36 41h14M43 34v14"/><circle cx="76" cy="38" r="3"/><circle cx="86" cy="45" r="3"/></svg>',
gadgets:'<svg viewBox="0 0 80 100"><rect x="22" y="26" width="36" height="48" rx="12"/><path d="M30 26l3-18h14l3 18M30 74l3 18h14l3-18"/><path d="M40 44v8l5 3"/></svg>'};
async function load(){try{const r=await fetch('/api/products');if(!r.ok)throw 0;P=await r.json()}catch{try{P=await(await fetch('products.json')).json()}catch{if(window.__P)P=window.__P;else $('#grid').innerHTML='<p class="empty">Could not load devices. Please refresh.</p>'}}tidy();filters();render();renderCart()}
const inCat=()=>P.filter(p=>F.cat==='all'||(F.cat==='deals'?p.deal:p.cat===F.cat));
function tidy(){const has=c=>P.some(p=>c==='deals'?p.deal:p.cat===c),only=P.length>0&&new Set(P.map(p=>p.cat)).size<2;document.querySelectorAll('#catNav button[data-cat]').forEach(b=>{const c=b.dataset.cat;b.hidden=c==='all'?false:only?true:c==='deals'?P.every(p=>p.deal):!has(c)});if(only)$('#catNav button[data-cat=all]').textContent='All gadgets'}
function filters(){const L=inCat(),cnt=(k,v)=>v==='All'?L.length:L.filter(p=>p[k]===v).length;
const mk=(k,vals,sel,a)=>vals.map(v=>`<button data-${a}="${esc(v)}" class="${sel===v?'on':''}"><span>${esc(v)}</span><span>${cnt(k,v)}</span></button>`).join('');
const bs=['All',...new Set(L.map(p=>p.brand))],cs=['All',...new Set(L.map(p=>p.cond))];$('#brandChips').hidden=$('#brandChips').previousElementSibling.hidden=bs.length<3;$('#condChips').hidden=$('#condChips').previousElementSibling.hidden=cs.length<3;
$('#brandChips').innerHTML=mk('brand',bs,F.brand,'b');$('#condChips').innerHTML=mk('cond',cs,F.cond,'c')}
function render(){let L=inCat().filter(p=>(F.brand==='All'||p.brand===F.brand)&&(F.cond==='All'||p.cond===F.cond)&&(!F.stock||p.stock)&&(p.name+' '+p.brand).toLowerCase().includes(F.q));
if(F.sort==='lo')L.sort((a,b)=>a.price-b.price);else if(F.sort==='hi')L.sort((a,b)=>b.price-a.price);else L.sort((a,b)=>a.pop-b.pop);
$('#shopTitle').textContent=CATS[F.cat];$('#count').textContent=L.length+' devices';$('#empty').hidden=L.length>0;
$('#grid').innerHTML=L.map((p,i)=>`<article class="card ${p.stock?'':'sold'}" style="--i:${Math.min(i,12)}">${p.images&&p.images.length?`<button class="art has" data-view="${p.id}" aria-label="View photos of ${esc(p.name)}"><img src="${esc(p.images[0])}" alt="${esc(p.name)}" loading="lazy">${p.images.length>1?`<em>${p.images.length} photos</em>`:''}</button>`:`<div class="art">${G[p.cat]||G.gadgets}</div>`}
<span class="br">${esc(p.brand)}</span><h3>${esc(p.name)}</h3><span class="sp">${esc(p.storage)}</span>${p.note?`<span class="note">${esc(p.note)}</span>`:''}<div class="bd"><span class="badge ${cls[p.cond]}">${p.cond}</span>${p.deal?'<span class="badge b-deal">Deal this week</span>':''}</div><div class="price">${p.stock?naira(p.price):'Sold out'}</div>${p.stock?`<button class="eb" data-eb="${p.id}">${p.easy?'Easy buy: '+naira(p.easy):'Easy buy available'}</button>`:''}
<div class="row">${p.stock?`<button class="go" data-add="${p.id}">Add to cart</button><button class="ghost" data-now="${p.id}">Order</button>`:`<button class="ghost" data-ask="${p.id}" style="flex:1">Ask when it is back</button>`}</div></article>`).join('')}
let VW=null;
function openView(id){const p=P.find(x=>x.id==id);if(!p||!(p.images||[]).length)return;VW={p,i:0};const v=$('#viewer');v.hidden=false;requestAnimationFrame(()=>v.classList.add('on'));drawView()}
function closeView(){const v=$('#viewer');VW=null;v.classList.remove('on');setTimeout(()=>{if(!VW)v.hidden=true},300)}
function drawView(){const{p,i}=VW;$('#viewer').innerHTML=`<div class="vbox"><div class="vmain"><img src="${esc(p.images[i])}" alt="${esc(p.name)}"></div><div class="vth">${p.images.map((m,k)=>`<button data-vi="${k}" class="${k===i?'on':''}" aria-label="Photo ${k+1}"><img src="${esc(m)}" alt=""></button>`).join('')}</div><div class="vinfo"><div><b>${esc(p.name)}</b><br><span class="muted">${p.cond} · ${esc(p.storage)}</span></div><div style="text-align:right"><b>${p.stock?naira(p.price):'Sold out'}</b>${p.stock?`<br><button class="eb" data-eb="${p.id}">${p.easy?'Easy buy: '+naira(p.easy):'Easy buy available'}</button>`:''}</div></div><div class="row">${p.stock?`<button class="go" data-addv="${p.id}">Add to cart</button>`:''}<button class="ghost" data-vx>Close</button></div></div>`}
$('#viewer').onclick=e=>{if(e.target.id==='viewer')closeView()};
function save(){localStorage.setItem('og_cart',JSON.stringify(cart))}
function add(id,go){const p=P.find(x=>x.id==id);if(!p||!p.stock)return;const l=cart.find(c=>c.id==id);if(l){if(l.q>=MAX)return toast('Maximum of '+MAX+' per device');l.q++}else cart.push({id:+id,q:1});save();renderCart();const b=$('#cartBtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');if(go)openCart();else toast('Added to cart')}
function lines(){return cart.map(c=>({c,p:P.find(x=>x.id===c.id)})).filter(x=>x.p&&x.p.stock)}
function renderCart(){const L=lines();cart=L.map(x=>x.c);save();$('#cartCount').textContent=cart.reduce((s,c)=>s+c.q,0);
$('#lines').innerHTML=L.length?L.map(({c,p})=>`<div class="ln"><div><b>${esc(p.name)}</b><br><small>${p.cond} · ${esc(p.storage)}</small></div><b>${naira(p.price*c.q)}</b>
<div class="qty"><button data-m="${p.id}" aria-label="Less">−</button><span>${c.q}</span><button data-p="${p.id}" aria-label="More">+</button><button class="rm" data-r="${p.id}">Remove</button></div></div>`).join(''):'<p class="empty">Your cart is empty.</p>';
$('#total').textContent=naira(L.reduce((s,x)=>s+x.p.price*x.c.q,0));$('#order').disabled=!L.length}
const openCart=()=>{$('#drawer').classList.add('on');$('#shade').classList.add('on')},closeCart=()=>{$('#drawer').classList.remove('on');$('#shade').classList.remove('on')};
$('#cartBtn').onclick=openCart;$('#closeCart').onclick=closeCart;$('#shade').onclick=closeCart;document.onkeydown=e=>{if(e.key==='Escape'){closeCart();closeView()}else if(VW&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){VW.i=(VW.i+(e.key==='ArrowRight'?1:-1)+VW.p.images.length)%VW.p.images.length;drawView()}};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
if(d.view)openView(d.view);else if(d.eb){const p=P.find(x=>x.id==d.eb);wa(`Hello OG Gadget, I want to know about Easy Buy for the ${p.name} (${p.storage}) at ${naira(p.price)}${p.easy?', Easy buy '+naira(p.easy):''}.`)}else if(d.vi){VW.i=+d.vi;drawView()}else if(d.vx!==undefined)closeView();else if(d.addv){add(d.addv);closeView()}else if(d.add)add(d.add);else if(d.now)add(d.now,true);else if(d.ask){const p=P.find(x=>x.id==d.ask);wa(`Hello OG Gadget, please let me know when the ${p.name} (${p.cond}, ${p.storage}) is available.`)}
else if(d.m||d.p||d.r){const id=+(d.m||d.p||d.r),l=cart.find(c=>c.id===id);if(d.p&&l.q<MAX)l.q++;if(d.m)l.q--;if(d.r||l.q<1)cart=cart.filter(c=>c.id!==id);renderCart()}
else if(d.cat){F.cat=d.cat;F.brand='All';document.querySelectorAll('#catNav button').forEach(b=>b.classList.toggle('on',b===t));filters();render();$('#shop').scrollIntoView()}
else if(d.b){F.brand=d.b;filters();render()}else if(d.c){F.cond=d.c;filters();render()}});
$('#q').oninput=e=>{F.q=e.target.value.toLowerCase().trim();render();if(F.q)$('#shop').scrollIntoView()};$('#sort').onchange=e=>{F.sort=e.target.value;render()};$('#stockOnly').onchange=e=>{F.stock=e.target.checked;render()};
$('#order').onclick=()=>{const n=$('#cName').value.trim(),ph=$('#cPhone').value.trim(),m=$('#cMode').value,a=$('#cAddr').value.trim();
if(!n||!ph)return toast('Enter your name and phone number');if(m==='Delivery'&&!a)return toast('Enter your delivery address');
const L=lines(),tot=L.reduce((s,x)=>s+x.p.price*x.c.q,0);
wa(`Hello OG Gadget, I want to order:\n${L.map(({c,p})=>`- ${p.name} (${p.cond}, ${p.storage}) x${c.q} = ${naira(p.price*c.q)}`).join('\n')}\nTotal: ${naira(tot)}\nName: ${n}\nPhone: ${ph}\n${m}${a?': '+a:''}`)};
for(const [id,title] of [['sellForm','SELL request (I want to sell my gadget)'],['repairForm','REPAIR request']])document.getElementById(id).onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
wa(`Hello OG Gadget, ${title}.
Name: ${f.name}
Gadget: ${f.have}
`+(f.issue?`Problem: ${f.issue}${f.more?' - '+f.more:''}`:`Condition: ${f.cond}
Asking price: ${f.ask?naira(f.ask):'open to offers'}`))};
load();
// ---- liquid glass motion ----
(()=>{const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,GS='.dock,.act,.card,.panel,.steps li,.filters,.faq details';
document.addEventListener('pointermove',e=>{const g=e.target.closest&&e.target.closest(GS);if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')});
if(rm||!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('show');io.unobserve(x.target)}}),{threshold:.12});
document.querySelectorAll('.lede,.cta,.act,.ticker,.wrap>h2,.shophead,.steps li,.two .panel,.three .panel,.faq details').forEach((el,i)=>{el.classList.add('rv');el.style.setProperty('--d',(i%4)*.08+'s');io.observe(el)});
})();
