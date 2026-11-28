// OG Gadget server (no dependencies). Run:  ADMIN_PASSWORD=YourPassword node server.js
// Store: /      Owner panel (hidden, password only): /owner
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000;
const DATA=path.join(__dirname,'data'),OWN=path.join(DATA,'owner.json');fs.mkdirSync(DATA,{recursive:true});
if(process.argv.includes('--reset-owner')){try{fs.unlinkSync(OWN);console.log('Owner password removed. Start the server and create a new one at /owner.')}catch{console.log('No owner password was set.')}process.exit()}
const hash=(p,s)=>crypto.scryptSync(String(p),s,32).toString('hex'),same=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const owner=()=>{try{return JSON.parse(fs.readFileSync(OWN))}catch{return null}},rcn=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const SETUP=(process.env.SETUP_KEY||crypto.randomBytes(4).toString('hex')).toUpperCase();
function saveOwner(pw){const s=crypto.randomBytes(16).toString('hex'),rs=crypto.randomBytes(16).toString('hex'),rc=crypto.randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g).join('-');
 fs.writeFileSync(OWN,JSON.stringify({s,h:hash(pw,s),rs,rh:hash(rcn(rc),rs)}));return rc}
const issue=()=>{const t=crypto.randomBytes(24).toString('hex');tokens.set(t,Date.now()+864e5);return t};
const tooMany=ip=>{const f=fails.get(ip);return !!f&&f.n>=5&&f.until>Date.now()},bad=ip=>{const f=fails.get(ip)||{n:0,until:0};f.n++;f.until=Date.now()+6e5;fails.set(ip,f)};
const jbody=async q=>{try{return JSON.parse((await raw(q,5e3)).toString())}catch{return{}}};
const PUB=path.join(__dirname,'public'),DB=path.join(PUB,'products.json'),UP=path.join(PUB,'images','uploads');
fs.mkdirSync(UP,{recursive:true});
const tokens=new Map(),fails=new Map();
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'};
const send=(r,c,b,t='application/json',h={})=>{r.writeHead(c,{'Content-Type':t,'Cache-Control':'no-store',...h});r.end(typeof b==='string'||Buffer.isBuffer(b)?b:JSON.stringify(b))};
const raw=(q,max)=>new Promise((ok,no)=>{const a=[];let n=0;q.on('data',c=>{n+=c.length;if(n>max){no(new Error('big'));q.destroy()}else a.push(c)});q.on('end',()=>ok(Buffer.concat(a)));q.on('error',no)});
const authed=q=>{const e=tokens.get((q.headers.authorization||'').replace('Bearer ',''));return !!e&&e>Date.now()};
const okImg=x=>typeof x==='string'&&/^(images\/[\w\-\/\.]+|https:\/\/\S+)$/.test(x)&&!x.includes('..');
http.createServer(async(q,r)=>{try{
 const u=decodeURIComponent(q.url.split('?')[0]),ip=q.socket.remoteAddress;
 if(u==='/api/products'&&q.method==='GET')return send(r,200,fs.readFileSync(DB));

 if(u==='/api/owner/status'&&q.method==='GET')return send(r,200,{setup:!!owner()});
 if(u==='/api/owner/create'&&q.method==='POST'){if(owner())return send(r,409,{error:'A password is already set. Sign in instead.'});
  if(tooMany(ip))return send(r,429,{error:'Too many tries. Wait 10 minutes.'});const j=await jbody(q);
  if(rcn(j.setupKey)!==rcn(SETUP)){bad(ip);return send(r,401,{error:'Wrong setup key'})}
  if(String(j.password||'').length<8)return send(r,400,{error:'Use at least 8 characters.'});
  const rc=saveOwner(j.password);fails.delete(ip);return send(r,200,{token:issue(),recovery:rc})}
 if(u==='/api/login'&&q.method==='POST'){const o=owner();if(!o)return send(r,409,{error:'Create a password first.'});
  if(tooMany(ip))return send(r,429,{error:'Too many tries. Wait 10 minutes.'});const j=await jbody(q);
  if(!same(hash(j.password||'',o.s),o.h)){bad(ip);return send(r,401,{error:'Wrong password'})}fails.delete(ip);return send(r,200,{token:issue()})}
 if(u==='/api/owner/forgot'&&q.method==='POST'){const o=owner();if(!o)return send(r,409,{error:'Create a password first.'});
  if(tooMany(ip))return send(r,429,{error:'Too many tries. Wait 10 minutes.'});const j=await jbody(q);
  if(!same(hash(rcn(j.recovery),o.rs),o.rh)){bad(ip);return send(r,401,{error:'Wrong recovery code'})}
  if(String(j.password||'').length<8)return send(r,400,{error:'Use at least 8 characters.'});
  const rc=saveOwner(j.password);tokens.clear();fails.delete(ip);return send(r,200,{token:issue(),recovery:rc})}
 if(u==='/api/products'&&q.method==='PUT'){if(!authed(q))return send(r,401,{error:'Not allowed'});
  const a=JSON.parse((await raw(q,2e6)).toString());if(!Array.isArray(a))throw 0;
  const clean=a.map((p,i)=>({id:+p.id||i+1,cat:['phones','laptops','consoles','gadgets'].includes(p.cat)?p.cat:'phones',brand:String(p.brand||'Others').slice(0,30),name:String(p.name||'').slice(0,80),cond:['Brand New','UK Used','Naija Used','Used'].includes(p.cond)?p.cond:'Used',storage:String(p.storage||'').slice(0,30),price:Math.max(0,+p.price||0),stock:!!p.stock,easy:Math.max(0,+p.easy||0),note:String(p.note||'').slice(0,120),deal:!!p.deal,pop:i,images:(Array.isArray(p.images)?p.images:[]).filter(okImg).slice(0,12)}));
  fs.writeFileSync(DB,JSON.stringify(clean,null,1));fs.writeFileSync(path.join(PUB,'products-data.js'),'window.__P='+JSON.stringify(clean)+';');return send(r,200,{ok:true})}
 if(u==='/api/upload'&&q.method==='POST'){if(!authed(q))return send(r,401,{error:'Not allowed'});
  const ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[q.headers['content-type']];if(!ext)return send(r,400,{error:'Use JPG, PNG or WebP'});
  const buf=await raw(q,8e6),n=crypto.randomBytes(8).toString('hex')+ext;fs.writeFileSync(path.join(UP,n),buf);return send(r,200,{path:'images/uploads/'+n})}
 if(u==='/owner')return send(r,200,fs.readFileSync(path.join(PUB,'admin.html')),T['.html'],{'X-Robots-Tag':'noindex, nofollow'});
 if(u==='/admin.html'||u==='/server.js')return send(r,404,'Not found','text/plain');
 const f=path.join(PUB,u==='/'?'index.html':u);if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return send(r,404,'Not found','text/plain');
 const ext=path.extname(f);send(r,200,fs.readFileSync(f),T[ext]||'application/octet-stream',ext==='.webp'||ext==='.png'||ext==='.jpg'?{'Cache-Control':'public, max-age=86400'}:{});
}catch(e){send(r,400,{error:'Bad request'})}}).listen(PORT,()=>{if(!owner())console.log('FIRST-TIME SETUP: open /owner and use this setup key: '+SETUP);console.log('OG Gadget running: http://localhost:'+PORT+'  Owner panel: http://localhost:'+PORT+'/owner')});
