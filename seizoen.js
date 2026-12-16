/* Seizoensthema's op de homepage: de dennenappel met een seizoensaccessoire en versiering in de hero.
   Datums staan in data/seizoen.js en zijn aan te passen in beheer (tab Seizoenen).
   Testen kan met ?thema=kerst (of sinterklaas, carnaval, pasen, zomer, geen) achter het adres. */
(function(){
var SZ=window.SZ={};
var NAMEN=SZ.NAMEN={halloween:'Halloween',sinterklaas:'Sinterklaas',kerst:'Kerst',carnaval:'Carnaval',pasen:'Pasen',zomer:'Zomer'};
function p2(n){return(n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function plus(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
/* Paaszondag (gregoriaanse kalender) */
function pasen(j){var a=j%19,b=Math.floor(j/100),c=j%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mnd=Math.floor((h+l-7*m+114)/31),dag=(h+l-7*m+114)%31+1;return new Date(j,mnd-1,dag)}
SZ.pasen=pasen;
/* Alle perioden die in jaar j beginnen: [{id,van,tot,auto}] met van/tot als 'jjjj-mm-dd' */
SZ.perioden=function(D,j){D=D||{};var r=[],t;
 t=D.halloween;if(t&&t.aan!==false){var hv=t.van||'10-24',ht=t.tot||'11-01';r.push({id:'halloween',van:j+'-'+hv,tot:(ht<hv?j+1:j)+'-'+ht})}
 t=D.sinterklaas;if(t&&t.aan!==false){var it=(t.jaren||{})[j];if(it)r.push({id:'sinterklaas',van:it,tot:j+'-'+(t.tot||'12-05')})}
 t=D.kerst;if(t&&t.aan!==false){var kv=t.van||'12-07',kt=t.tot||'01-01';r.push({id:'kerst',van:j+'-'+kv,tot:(kt<kv?j+1:j)+'-'+kt})}
 var P=pasen(j);
 t=D.carnaval;if(t&&t.aan!==false){var c=(t.jaren||{})[j];r.push(c&&c.van&&c.tot?{id:'carnaval',van:c.van,tot:c.tot}:{id:'carnaval',van:iso(plus(P,-51)),tot:iso(plus(P,-46)),auto:1})}
 t=D.pasen;if(t&&t.aan!==false){var q=(t.jaren||{})[j];r.push(q&&q.van&&q.tot?{id:'pasen',van:q.van,tot:q.tot}:{id:'pasen',van:iso(plus(P,-7)),tot:iso(plus(P,1)),auto:1})}
 t=D.zomer;if(t&&t.aan!==false){var z=(t.jaren||{})[j];if(z){var rg=t.regio||'alle',v,w;
  if(rg=='eigen'&&z.eigen){v=z.eigen[0];w=z.eigen[1]}
  else if(rg!='alle'&&z[rg]){v=z[rg][0];w=z[rg][1]}
  else['noord','midden','zuid'].forEach(function(k){if(z[k]&&z[k][0]){if(!v||z[k][0]<v)v=z[k][0];if(!w||z[k][1]>w)w=z[k][1]}});
  if(v&&w)r.push({id:'zomer',van:v,tot:w})}}
 return r.sort(function(a,b){return a.van<b.van?-1:1})};
/* Het thema van vandaag (of van datum d) */
SZ.actief=function(D,d){d=d||new Date();var s=iso(d),j=d.getFullYear(),L=SZ.perioden(D,j-1).concat(SZ.perioden(D,j));
 for(var i=0;i<L.length;i++)if(L[i].van<=s&&s<=L[i].tot)return L[i];return null};

/* ---------- Versiering ---------- */
function src(p){return(SZ.BEELD&&SZ.BEELD[p])||p}
/* Dingen die aan een draadje hangen en zachtjes zwaaien: [links%, extra draad, breedte, ...] */
function hang(L,pos,top,beeld,draad){pos.forEach(function(p,i){var g=p[2],len=top+p[1];
  L.insertAdjacentHTML('beforeend','<div class="sz-bal" style="left:calc('+p[0]+'% - '+g/2+'px);width:'+g+'px;animation-duration:'+(2.8+(i%5)*.45)+'s;animation-delay:-'+((i*0.7)%3).toFixed(1)+'s"><i style="height:'+len+'px'+(draad?';background:'+draad:'')+'"></i><img src="'+src(beeld(i))+'" alt=""></div>')})}
/* Kerst: dennentakken, glimmende kerstballen en gouden sterretjes */
function kerst(L,w){var m=w<700,P='img/seizoen/kerst/';
 L.insertAdjacentHTML('beforeend','<div class="sz-slinger" style="background-image:url(\''+src(P+'slinger.webp')+'\')"></div>');
 var B=['bal-rood','bal-streep','bal-goud','bal-donkerrood'],
  pos=m?[[4,30,44,0],[17,8,30,2],[30,46,36,1],[70,40,34,3],[84,10,30,1],[96,32,44,0]]
       :[[2,40,60,0],[7,12,40,2],[12,58,48,1],[19,20,34,3],[26,64,44,0],[33,26,36,1],[40,8,28,2],[47,50,38,3],[54,22,32,1],[61,60,44,0],[68,14,36,2],[75,44,40,1],[82,18,34,3],[88,56,50,0],[94,24,40,1],[98.5,62,56,2]],
  top=m?54:84;
 hang(L,pos,top,function(i){return P+B[pos[i][3]]+'.webp'});
 (m?[[8,36,18],[92,40,16],[50,18,12]]:[[3,30,26],[23,42,18],[45,30,14],[66,40,20],[90,32,24],[97,46,16],[14,34,14]]).forEach(function(p,i){
  L.insertAdjacentHTML('beforeend','<svg class="sz-ster" viewBox="-50 -50 100 100" style="left:'+p[0]+'%;top:'+p[1]+'%;width:'+p[2]*2+'px;animation-delay:-'+(i*.8).toFixed(1)+'s" aria-hidden="true"><defs><radialGradient id="szg'+i+'"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset=".35" stop-color="#ffd54a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd54a" stop-opacity="0"/></radialGradient></defs><circle r="50" fill="url(#szg'+i+')"/><path d="M0-46C3-8 8-3 46 0C8 3 3 8 0 46C-3 8-8 3-46 0C-8-3-3-8 0-46Z" fill="#ffe680"/><path d="M0-26C2-5 5-2 26 0C5 2 2 5 0 26C-2 5-5 2-26 0C-5-2-2-5 0-26Z" fill="#fff"/></svg>')})}
/* Strooigoed, sneeuw, confetti en bloesem op een canvas */
function regen(h,soort){var cv=document.createElement('canvas');cv.className='sz-regen';h.appendChild(cv);var x=cv.getContext('2d'),W,H,dpr,P=[],aan=true,zicht=true;
 var KL={confetti:['#d91a1f','#fff','#f6c31c','#3cae22','#59b7ff','#ff8adf','#f08a3c'],bloesem:['#ffd6e2','#fff','#ffc1d4','#fbe3ff'],sint:['#8a5226','#7a4520','#9b5d2c','#8a5226','#ffc1d4','#fff']};
 function maak(top){var p={x:Math.random()*W,y:top?-20-Math.random()*H*.3:Math.random()*H,r:Math.random()*Math.PI*2,vr:(Math.random()-.5)*.08,f:Math.random()*Math.PI*2};
  if(soort=='sneeuw'){p.s=1+Math.random()*2.6;p.vy=.3+p.s*.25;p.a=.5+Math.random()*.45}
  else if(soort=='confetti'){p.s=4+Math.random()*3;p.vy=.9+Math.random()*1.1;p.k=KL.confetti[Math.floor(Math.random()*7)];p.vr=(Math.random()-.5)*.2}
  else if(soort=='herfst'){p.s=6+Math.random()*5;p.vy=.5+Math.random()*.7;p.k=['#c8551b','#e07b1f','#a8431a','#d9a02a','#7a3b12'][Math.floor(Math.random()*5)];p.vr=(Math.random()-.5)*.06}
  else if(soort=='bloesem'){p.s=4+Math.random()*3;p.vy=.4+Math.random()*.5;p.k=KL.bloesem[Math.floor(Math.random()*4)]}
  else{p.s=4+Math.random()*3;p.vy=1+Math.random()*1.2;p.k=KL.sint[Math.floor(Math.random()*6)];p.rond=p.k.charAt(1)!='f'||Math.random()<.5}
  return p}
 function maat(){dpr=Math.min(2,window.devicePixelRatio||1);W=h.clientWidth;H=h.clientHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);var n=Math.min(soort=='sneeuw'?90:60,Math.round(W*H/(soort=='sneeuw'?11000:soort=='confetti'?16000:soort=='herfst'?30000:26000)));while(P.length<n)P.push(maak(false));P.length=n}
 function teken(){x.clearRect(0,0,W,H);for(var i=0;i<P.length;i++){var p=P[i];p.y+=p.vy;p.f+=.02;p.x+=Math.sin(p.f)*(soort=='sneeuw'?.4:.6);p.r+=p.vr;if(p.y>H+20||p.x<-30||p.x>W+30){P[i]=maak(true);continue}
  x.save();x.translate(p.x,p.y);
  if(soort=='sneeuw'){x.globalAlpha=p.a;x.fillStyle='#fff';x.beginPath();x.arc(0,0,p.s,0,7);x.fill()}
  else if(soort=='confetti'){x.rotate(p.r);x.scale(1,Math.cos(p.f*3));x.fillStyle=p.k;x.fillRect(-p.s/2,-p.s,p.s,p.s*2)}
  else if(soort=='herfst'){x.rotate(p.r);x.scale(1,Math.cos(p.f*2)*.5+.6);x.fillStyle=p.k;x.beginPath();x.moveTo(0,-p.s);x.quadraticCurveTo(p.s*.8,-p.s*.2,0,p.s);x.quadraticCurveTo(-p.s*.8,-p.s*.2,0,-p.s);x.fill();x.strokeStyle='rgba(60,25,5,.5)';x.lineWidth=.8;x.beginPath();x.moveTo(0,-p.s);x.lineTo(0,p.s*1.2);x.stroke()}
  else if(soort=='bloesem'){x.rotate(p.r);x.fillStyle=p.k;x.globalAlpha=.9;x.beginPath();x.ellipse(0,0,p.s,p.s*.6,0,0,7);x.fill()}
  else{x.rotate(p.r);x.fillStyle=p.k;x.beginPath();if(p.rond&&p.k.charAt(1)!='f'){x.arc(0,0,p.s,0,7);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(-p.s*.35,-p.s*.35,p.s*.35,0,7)}else{x.ellipse(0,0,p.s,p.s*.75,0,0,7)}x.fill()}
  x.restore()}}
 function lus(){if(!cv.isConnected)return;if(aan&&zicht&&!document.hidden)teken();requestAnimationFrame(lus)}
 maat();if('ResizeObserver'in window)new ResizeObserver(maat).observe(h);else window.addEventListener('resize',maat);
 if('IntersectionObserver'in window)new IntersectionObserver(function(e){zicht=e[0].isIntersecting}).observe(h);
 requestAnimationFrame(lus)}

var CSS='.hero .sz-laag{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}.hero.sz-aan .wrap{z-index:2}'+
'.hero .sz-regen{position:absolute;inset:0;width:100%;height:100%}'+
'.hero .sz-slinger,.hero .sz-strook{position:absolute;left:0;right:0;top:-6px;background-repeat:repeat-x;background-size:auto 100%;z-index:2}.hero .sz-slinger{height:clamp(80px,11vw,150px)}'+
'.hero .sz-carnaval{height:clamp(90px,14vw,190px)}.hero .sz-sinterklaas{top:-10px;height:clamp(80px,12vw,160px)}'+
'.hero .sz-gras{position:absolute;left:0;right:0;bottom:0;height:clamp(90px,12vw,170px);background-repeat:repeat-x;background-size:auto 100%;background-position:bottom}'+
'.hero .sz-z{position:absolute;height:auto;filter:drop-shadow(0 8px 10px rgba(0,0,0,.4))}'+
'.hero .sz-blad{transform-origin:0 0;animation:szblad 7s ease-in-out infinite}@keyframes szblad{0%,100%{transform:rotate(0)}50%{transform:rotate(1.2deg)}}'+
'.hero .sz-lb{left:-8px;top:-8px;width:clamp(150px,25vw,370px)}.hero .sz-rb{right:-8px;top:-8px;width:clamp(200px,38vw,560px);transform-origin:100% 0;animation-delay:-3s}'+
'.hero .sz-r{right:-6px;top:30%;width:clamp(60px,11vw,160px);transform-origin:100% 50%;animation-delay:-5s}.hero .sz-lo{left:-8px;bottom:-8px;width:clamp(130px,22vw,320px);transform-origin:0 100%;animation-delay:-2s}'+
'@media(min-width:701px){.hero.sz-zomer img.logo{position:relative;top:-40px;left:1vw}.hero.sz-halloween img.logo{position:relative;top:-60px;left:-3vw}}'+
'.hero .sz-zon{left:calc(43% - clamp(40px,6vw,90px));top:4%;width:clamp(80px,12vw,180px);animation:szzon 5s ease-in-out infinite}@keyframes szzon{0%,100%{transform:rotate(-6deg) scale(1)}50%{transform:rotate(6deg) scale(1.05)}}'+
'.hero .sz-margriet{left:-10px;bottom:-6px;width:clamp(110px,15vw,220px);transform-origin:50% 100%;animation:szwip 4s ease-in-out infinite}@keyframes szwip{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}'+
'.hero .sz-stoel{left:53%;bottom:2%;width:clamp(90px,11vw,160px)}.hero .sz-glas{left:calc(53% + clamp(80px,10vw,150px));bottom:2%;width:clamp(34px,4vw,58px)}'+
'.hero .sz-strandbal{left:calc(53% + clamp(118px,14.5vw,212px));bottom:1%;width:clamp(44px,5vw,76px);animation:szstuit .8s cubic-bezier(.5,0,.5,1) infinite alternate}@keyframes szstuit{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-34px) rotate(30deg)}}'+
'.hero .sz-bloembak{right:-6px;bottom:-4px;width:clamp(110px,14vw,210px)}.hero .sz-wijzer{right:calc(clamp(110px,14vw,210px)*.06);bottom:calc(clamp(110px,14vw,210px)*.5);width:clamp(54px,6.5vw,100px)}'+
'@media(max-width:700px){.hero .sz-zon{left:auto;right:6%;top:13%}.hero .sz-stoel,.hero .sz-glas{display:none}.hero .sz-strandbal{left:46%;bottom:auto;top:21%}}'+
'.hero .sz-bal{position:absolute;top:0;transform-origin:50% 0;animation:szzwaai 3s ease-in-out infinite;z-index:1}@keyframes szzwaai{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}.hero .sz-bal i{display:block;width:1px;margin:0 auto;background:linear-gradient(#ddd,#999)}.hero .sz-bal img{display:block;width:100%;height:auto;margin-top:-2px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}'+
'.hero .sz-ster{position:absolute;overflow:visible;transform:translate(-50%,-50%);animation:szster 3s ease-in-out infinite;mix-blend-mode:screen}@keyframes szster{0%,100%{opacity:.15;transform:translate(-50%,-50%) scale(.5) rotate(0)}50%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(25deg)}}'+
'.hero .sz-h{position:absolute;height:auto}'+
'.hero .sz-maan{left:50%;top:5%;width:clamp(70px,9vw,140px);filter:drop-shadow(0 0 30px rgba(255,220,120,.55))}'+
'.hero .sz-web{left:-4px;top:-4px;width:clamp(140px,22vw,330px);opacity:.9}'+
'.hero .sz-htak{right:-10px;top:clamp(-90px,-6vw,-30px);width:clamp(170px,30vw,440px);transform-origin:100% 0;animation:sztak 6s ease-in-out infinite}@keyframes sztak{0%,100%{transform:rotate(0)}50%{transform:rotate(-2deg)}}'+
'.hero .sz-mist{position:absolute;left:-10%;right:-10%;bottom:0;height:28%;background:radial-gradient(ellipse at 30% 100%,rgba(200,210,230,.28),transparent 60%),radial-gradient(ellipse at 75% 100%,rgba(200,210,230,.22),transparent 55%);animation:szmist 14s ease-in-out infinite alternate}@keyframes szmist{to{transform:translateX(6%)}}'+
'.hero .sz-pompoen{right:-1%;bottom:-4px;width:clamp(120px,14vw,210px);filter:drop-shadow(0 0 18px rgba(255,140,20,.45));animation:szgloed 3s ease-in-out infinite}@keyframes szgloed{50%{filter:drop-shadow(0 0 32px rgba(255,160,40,.8))}}'+
'.hero .sz-lantaarn{left:54%;bottom:2%;width:clamp(38px,4.5vw,66px);filter:drop-shadow(0 0 22px rgba(255,180,60,.7));animation:szgloed 2.2s ease-in-out infinite}.hero .sz-snoep{left:calc(54% + clamp(46px,5.5vw,80px));bottom:2%;width:clamp(46px,5vw,76px)}'+
'.hero .sz-spin{position:absolute;top:0;width:clamp(44px,5vw,72px);animation:szspin 4s ease-in-out infinite}.hero .sz-spin i{display:block;width:1px;margin:0 auto;background:rgba(255,255,255,.6)}.hero .sz-spin img{display:block;width:100%;margin-top:-4px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.5))}@keyframes szspin{0%,100%{transform:translateY(0)}50%{transform:translateY(30px)}}'+
'.hero .sz-vleer{position:absolute;left:-200px;width:clamp(110px,12vw,190px);animation:szvlieg 16s linear infinite}@keyframes szvlieg{0%{transform:translate(0,0) rotate(3deg)}25%{transform:translate(30vw,-30px) rotate(1deg)}50%{transform:translate(60vw,20px) rotate(3deg)}75%{transform:translate(90vw,-20px) rotate(1deg)}100%{transform:translate(calc(100vw + 360px),10px) rotate(3deg)}}.hero .sz-vleer.sz-terug{left:auto;right:-180px;animation-name:szterug}@keyframes szterug{0%{transform:translate(0,0) rotate(-3deg)}25%{transform:translate(-30vw,25px) rotate(-1deg)}50%{transform:translate(-60vw,-20px) rotate(-3deg)}75%{transform:translate(-90vw,15px) rotate(-1deg)}100%{transform:translate(calc(-100vw - 360px),-10px) rotate(-3deg)}}'+
'.hero .sz-vleer img{display:block;width:100%;filter:drop-shadow(0 0 6px rgba(255,190,120,.5))}.hero .sz-vleer.sz-terug img{transform:scaleX(-1)}'+
'@media(max-width:700px){.hero .sz-pompoen{width:105px}.hero .sz-maan{left:44%;top:16%}.hero .sz-lantaarn,.hero .sz-snoep{display:none}}'+
'@media (prefers-reduced-motion:reduce){.hero .sz-htak,.hero .sz-lantaarn,.hero .sz-mist,.hero .sz-spin,.hero .sz-vleer,.hero .sz-vleer img,.hero .sz-pompoen,.hero .sz-zon,.hero .sz-strandbal,.hero .sz-margriet,.hero .sz-blad,.hero .sz-bal,.hero .sz-ster{animation:none!important}.hero .sz-regen{display:none}}';
SZ.wis=function(){var h=document.querySelector('.hero');if(!h)return;[].forEach.call(h.querySelectorAll('.sz-laag'),function(e){e.remove()});h.className=h.className.replace(/\bsz-\S+/g,'').trim();var img=h.querySelector('img.logo');if(img&&img.dataset.szOrig){img.src=img.dataset.szOrig;delete img.dataset.szOrig}};
SZ.toon=function(id){var h=document.querySelector('#p-home .hero')||document.querySelector('.hero');if(!h||!NAMEN[id])return;
 if(!h.clientWidth){if('ResizeObserver'in window){var ro=new ResizeObserver(function(){if(h.clientWidth){ro.disconnect();SZ.toon(id)}});ro.observe(h)}else setTimeout(function(){SZ.toon(id)},300);return}
 SZ.wis();h.classList.add('sz-aan','sz-'+id);
 if(!document.getElementById('sz-css')){var st=document.createElement('style');st.id='sz-css';st.textContent=CSS;document.head.appendChild(st)}
 /* de dennenappel met het seizoensaccessoire */
 var img=h.querySelector('img.logo');if(img){var nw=new Image();nw.onload=function(){img.dataset.szOrig=img.getAttribute('src');img.src=nw.src};nw.src=src('img/seizoen/logo-'+id+'.webp')}
 var L=document.createElement('div');L.className='sz-laag';h.insertBefore(L,h.firstChild);
 var w=h.clientWidth;
 if(id=='kerst')kerst(L,w);
 var P='img/seizoen/'+id+'/';
 if(id=='carnaval'||id=='sinterklaas')L.insertAdjacentHTML('beforeend','<div class="sz-strook sz-'+id+'" style="background-image:url(\''+src(P+'slinger.webp')+'\')"></div>');
 if(id=='pasen')L.insertAdjacentHTML('beforeend','<div class="sz-gras" style="background-image:url(\''+src(P+'gras.webp')+'\')"></div>');
 if(id=='pasen'){var ep=w<700?[[6,20,34],[22,50,28],[50,26,26],[78,44,30],[94,16,36]]:[[3,30,44],[10,70,34],[18,20,30],[27,90,38],[45,40,32],[56,96,38],[73,80,36],[82,24,30],[90,64,36],[97,26,44]];hang(L,ep,0,function(i){return P+'ei-'+(i%6)+'.webp'},'linear-gradient(#f7c6dd,#d79ac0)')}
 if(id=='halloween'){var m=w<700;
  [['maan','sz-maan'],['web','sz-web'],['tak','sz-htak'],['lantaarn','sz-lantaarn'],['snoep','sz-snoep']].forEach(function(z){L.insertAdjacentHTML('beforeend','<img class="sz-h '+z[1]+'" src="'+src(P+z[0]+'.webp')+'" alt="">')});
  L.insertAdjacentHTML('beforeend','<div class="sz-mist"></div><img class="sz-h sz-pompoen" src="'+src(P+'pompoenen.webp')+'" alt="">');
  (m?[[12,60],[90,90]]:[[8,120],[19,50],[88,150]]).forEach(function(p,i){L.insertAdjacentHTML('beforeend','<div class="sz-spin" style="left:'+p[0]+'%;animation-delay:-'+(i*1.3)+'s;animation-duration:'+(4+i*.7)+'s"><i style="height:'+p[1]+'px"></i><img src="'+src(P+'spin.webp')+'" alt=""></div>')});
  (m?[[22,0],[34,-8]]:[[14,0],[26,-6],[38,-11]]).forEach(function(p,i){L.insertAdjacentHTML('beforeend','<div class="sz-vleer'+(i%2?' sz-terug':'')+'" style="top:'+p[0]+'%;animation-delay:'+p[1]+'s;animation-duration:'+(15+i*3)+'s"><img src="'+src(P+'vleermuis-vlieg.webp')+'" alt=""></div>')})}
 if(id=='zomer')[['blad-lo','sz-blad sz-lo'],['blad-r','sz-blad sz-r'],['blad-lb','sz-blad sz-lb'],['blad-rb','sz-blad sz-rb'],['zon','sz-zon'],['margrieten','sz-margriet'],['stoel','sz-stoel'],['glas','sz-glas'],['bal','sz-strandbal'],['wegwijzer','sz-wijzer'],['bloembak','sz-bloembak']].forEach(function(z){L.insertAdjacentHTML('beforeend','<img class="sz-z '+z[1]+'" src="'+src(P+z[0]+'.webp')+'" alt="">')});
 var R={halloween:'herfst',kerst:'sneeuw',carnaval:'confetti',pasen:'bloesem',sinterklaas:'sint'}[id];
 if(R){var mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  if(!mq||!mq.matches)regen(L,R);
  else if(mq.addEventListener)mq.addEventListener('change',function x(){if(!mq.matches&&L.isConnected){mq.removeEventListener('change',x);regen(L,R)}})}};

/* Automatisch starten op de homepage */
SZ.start=function(){var q=(location.search.match(/[?&]thema=([a-z]+)/)||[])[1],id;
 if(q)id=q=='geen'?null:q;else{var a=SZ.actief(typeof SEIZOEN!='undefined'?SEIZOEN:null);id=a&&a.id}
 if(id)SZ.toon(id)};
if(document.querySelector('#p-home .hero'))SZ.start();
})();
