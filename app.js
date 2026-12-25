const D={"P": {"mireia": {"corte": 62, "raiz": 58, "balayage": 190, "matiz": 45, "peinar": 38}, "aina": {"corte": 52, "raiz": 49, "balayage": 160, "matiz": 38, "peinar": 32}, "jordi": {"corte": 42, "raiz": 42, "balayage": 135, "matiz": 32, "peinar": 27}}, "T": {"corte": 60, "raiz": 90, "balayage": 180, "matiz": 45, "peinar": 45}};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)],R=document.body.dataset.r,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,E='cubic-bezier(.6,0,.1,1)',tex=t=>`url(${R}img/m-${t}${innerWidth<701?'-m':''}.webp)`;
// ---------- el mechón: enseña la misma textura, a la misma escala, que la que luego llena la pantalla
const vent=g=>{const r=g.getBoundingClientRect(),c=(g.closest('.hero')||document.documentElement).getBoundingClientRect(),W=c.width,H=g.closest('.hero')?c.height:innerHeight,T=g.closest('.hero')?c.top:0;return{r,W,H,t:r.top-T,l:r.left-c.left}};
const pinta=g=>{const{W,H,t,l}=vent(g),i=$('i',g),k=Math.max(W/1500,H/900);i.style.backgroundImage=tex(g.dataset.t);i.style.backgroundSize=`${1500*k}px ${900*k}px`;i.style.backgroundPosition=`${(W-1500*k)/2-l}px ${(H-900*k)/2-t}px`};
const inset=g=>{const{r,W,H,t,l}=vent(g);return`inset(${t}px ${W-l-r.width}px ${H-t-r.height}px ${l}px)`};
$$('.mch').forEach(m=>m.pon=()=>m.style.backgroundImage=tex(m.dataset.t));const G=$$('.guion'),repinta=()=>G.forEach(pinta),trae=()=>{repinta();$$('.mch').forEach(m=>m.pon());$$('[data-src],[data-srcset]').forEach(x=>{for(const k of['srcset','src'])if(x.dataset[k]){x[k]=x.dataset[k];delete x.dataset[k]}})};document.readyState=='complete'?trae():addEventListener('load',trae);addEventListener('resize',repinta);
setTimeout(()=>document.documentElement.classList.remove('ent'),1900);
// ---------- portada
const hero=$('.hero');
if(hero){const S=$$('.s',hero),T=$$('.tit',hero),bar=$('.bar',hero);let n=0,ocu=false,quedan=3,rel=0;
 const abre=async k=>{if(ocu||k==n)return;ocu=true;const a=S[n],b=S[k],ta=T[n],tb=T[k],g=$('.guion',ta),img=$('img',b);trae();if(!quieto)await Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  bar.style.transform=`translateX(${k*100}%)`;ta.inert=true;
  if(!quieto){const m=document.createElement('div');m.className='mecha';m.style.backgroundImage=tex(g.dataset.t);b.append(m);b.classList.add('va');
   const de=inset(g);
   const w=b.animate([{clipPath:de},{clipPath:'inset(0px 0px 0px 0px)'}],{duration:1150,easing:E,fill:'both'});m.animate([{opacity:1},{opacity:1,offset:.38},{opacity:0}],{duration:1500,easing:'linear',fill:'forwards'});
   $$('b',ta).forEach(x=>x.animate([{transform:'none'},{transform:'translateY(-105%)'}],{duration:520,easing:E,fill:'forwards'}));$('.guion',ta).style.opacity=0;
   tb.classList.add('sa');const i=$('.guion i',tb);i.style.transform='scaleX(0)';const bs=$$('b',tb);bs.forEach(x=>x.style.transform='translateY(105%)');
   await new Promise(r=>setTimeout(r,620));
   bs.forEach((x,j)=>{x.style.transform='';x.animate([{transform:'translateY(105%)'},{transform:'none'}],{duration:760,delay:j*70,easing:E,fill:'backwards'})});i.style.transform='';i.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:760,delay:160,easing:E,fill:'backwards'});
   await new Promise(r=>setTimeout(r,900));
   w.cancel();m.remove();b.classList.remove('va');$$('b',ta).forEach(x=>x.getAnimations().forEach(y=>y.cancel()));$('.guion',ta).style.opacity='';tb.classList.remove('sa')}
  a.classList.remove('on');b.classList.add('on');ta.classList.remove('on');tb.classList.add('on');tb.inert=false;n=k;ocu=false;pinta($('.guion',tb))};
 const sig=()=>abre((n+1)%S.length),mano=()=>{quedan=0;clearTimeout(rel)};
 $$('.guion',hero).forEach(g=>g.addEventListener('click',async e=>{mano();const f=e.detail==0;await sig();if(f)$('.guion',T[n]).focus({preventScroll:true})}));
 // sola da una vuelta y para; si tocas, manda quien mira
 const vuelta=()=>{rel=setTimeout(async()=>{if(quedan>0){if(!document.hidden&&scrollY<innerHeight*.4){quedan--;await sig()}if(quedan>0)vuelta()}},4200)};if(!quieto)vuelta();
 let x0=null;hero.addEventListener('pointerdown',e=>{x0=[e.clientX,e.clientY]});addEventListener('pointerup',e=>{if(x0&&Math.abs(e.clientX-x0[0])>50&&Math.abs(e.clientY-x0[1])<60){mano();sig()}x0=null});addEventListener('pointercancel',()=>x0=null);hero.style.touchAction='pan-y'}
// ---------- de un color a otro
const irA=(a,de)=>a.addEventListener('click',e=>{if(quieto||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const t=a.dataset.t||$('.mch',a).dataset.t,m=document.createElement('div');m.className='abierto';m.style.backgroundImage=tex(t);document.body.append(m);sessionStorage.abre=t;
 m.animate([{clipPath:de(a)},{clipPath:'inset(0px 0px 0px 0px)'}],{duration:760,easing:E,fill:'both'}).finished.then(()=>location.href=a.href)});
$$('a.guion').forEach(a=>irA(a,inset));$$('.c').forEach(a=>irA(a,x=>inset($('.mch',x))));$$('.sig').forEach(a=>irA(a,x=>{const r=x.getBoundingClientRect();return`inset(${Math.max(0,r.top)}px 0px ${Math.max(0,innerHeight-r.bottom)}px 0px)`}));
if(sessionStorage.abre){delete sessionStorage.abre;setTimeout(()=>document.documentElement.classList.remove('abre'),1000)}
addEventListener('pageshow',e=>{if(e.persisted)$$('.abierto').forEach(x=>x.remove())});
// ---------- pestaña de pedir hora: fuera de la portada y de la propia sección
const lado=$('.lado'),tapa=new Set,ob=new IntersectionObserver(L=>{L.forEach(e=>e.isIntersecting?tapa.add(e.target):tapa.delete(e.target));lado.classList.toggle('ya',!tapa.size)},{threshold:.12});[hero,$('.t'),$('.hora'),$('footer')].forEach(x=>x&&ob.observe(x));
// ---------- fila de trabajos
const f=$('.fila');if(f){const[a,b]=$$('.fl button'),p=d=>f.scrollBy({left:d*(f.children[0].offsetWidth+20),behavior:quieto?'auto':'smooth'}),v=()=>{a.disabled=f.scrollLeft<8;b.disabled=f.scrollLeft>f.scrollWidth-f.clientWidth-8};a.onclick=()=>p(-1);b.onclick=()=>p(1);f.addEventListener('scroll',v,{passive:true});v()}
addEventListener('load',()=>setTimeout(()=>document.documentElement.classList.add('suave'),300));
// ---------- precios en móvil: tres retratos, se abre el que tocas y la lista cambia
const eqp=$$('.t article');$$('.cara').forEach((b,i)=>b.addEventListener('click',()=>{const a=eqp[i],ya=eqp.find(x=>x.classList.contains('on'));if(a==ya)return;const s=eqp.indexOf(ya)<i?1:-1;eqp.forEach((x,j)=>{x.classList.toggle('on',x==a);$('.cara',x).setAttribute('aria-pressed',x==a)});
 if(quieto)return;$('.mch',a).animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:620,easing:E});$('h3 span',a).animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:520,easing:E});$$('dd span',a).forEach((d,j)=>d.animate([{transform:`translateY(${s*100}%)`},{transform:'none'}],{duration:420,delay:j*35,easing:E,fill:'backwards'}))}));
// ---------- menú
const menu=$('.menu');$('.men').onclick=()=>{menu.showModal();if(!quieto)menu.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:520,easing:E})};
const cierra=()=>{if(quieto)return menu.close();menu.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:340,easing:E}).finished.then(()=>menu.close())};$('.cer').onclick=cierra;menu.addEventListener('cancel',e=>{e.preventDefault();cierra()});$$('.menu a').forEach(a=>a.addEventListener('click',()=>menu.close()));
// ---------- pedir hora
const fo=$('.hora form');if(fo){const q=new URLSearchParams(location.search),m=document.createElement('span');m.style.cssText='position:absolute;visibility:hidden;white-space:pre;left:0;top:0';$('.frase').append(m);
 // un trabajo con dos servicios llega como corte+balayage
 const L=(q.get('que')||'').split('+').filter(x=>D.T[x]);if(L.length>1){const o=new Option(L.map(x=>({corte:'corte',raiz:'raíz',balayage:'balayage',matiz:'matiz',peinar:'peinado'})[x]).join(' y '),L.join('+'));fo.que.add(o,0)}
 const mide=()=>$$('select',fo).forEach(s=>{m.textContent=s.selectedOptions[0].text;s.style.width=Math.ceil(m.getBoundingClientRect().width+2)+'px'});
 const ve=()=>{const v=n=>fo[n].value,t=n=>fo[n].selectedOptions[0].text;mide();$('[data-eur]').textContent=(/balayage/.test(v('que'))?'desde ':'')+v('que').split('+').reduce((s,x)=>s+D.P[v('con')][x],0)+' €';const mi=v('que').split('+').reduce((s,x)=>s+D.T[x],0);$('[data-min]').textContent=mi<60?mi+' min':(mi/60|0)+' h'+(mi%60?' '+mi%60:'');
  $('[data-wa]').href='https://wa.me/?text='+encodeURIComponent(`Hola, quiero pedir hora para ${t('que')} con ${t('con')}, ${t('dia')} ${t('franja')}.`)};
 for(const k of['que','con'])if([...fo[k].options].some(o=>o.value==q.get(k)))fo[k].value=q.get(k);
 fo.addEventListener('change',ve);fo.addEventListener('submit',e=>e.preventDefault());$$('[data-con]').forEach(a=>a.addEventListener('click',()=>{fo.con.value=a.dataset.con;ve()}));ve();addEventListener('resize',mide);document.fonts?.ready.then(mide)}
