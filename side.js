// Interruptible spring (damping and response parameters) with projected fling motion.
(function(){
  document.documentElement.classList.add('js');
  var ro=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fjaer(s){
    s=Object.assign({x:0,v:0,mal:0,demp:1,resp:.4,paa:function(){}},s);var id=0,forrige=0;
    function steg(t){
      var dt=Math.min((t-forrige)/1000,.05);forrige=t;var k=Math.pow(2*Math.PI/s.resp,2),c=4*Math.PI*s.demp/s.resp,n=Math.ceil(dt/.004)||1,h=dt/n;
      for(var i=0;i<n;i++){s.v+=(-k*(s.x-s.mal)-c*s.v)*h;s.x+=s.v*h}
      s.paa(s.x);
      if(Math.abs(s.x-s.mal)<.02&&Math.abs(s.v)<.5){s.x=s.mal;s.v=0;s.paa(s.x);id=0;return}
      id=requestAnimationFrame(steg)}
    s.til=function(m,v){s.mal=m;if(v!=null)s.v=v;if(ro){s.x=m;s.v=0;s.paa(m);return}if(!id){forrige=performance.now();id=requestAnimationFrame(steg)}};
    s.stopp=function(){if(id)cancelAnimationFrame(id);id=0;s.v=0};
    return s}
  function prosjekter(v,d){return v/1000*d/(1-d)}
  function gummi(o,dim){var c=.55;return o*dim*c/(dim+c*Math.abs(o))}
  function fart(h){if(h.length<2)return 0;var a=h[0],b=h[h.length-1],dt=(b.t-a.t)/1000;if(performance.now()-b.t>140)return 0;return dt>0?(b.v-a.v)/dt:0}
  function spor(h,v){var t=performance.now();h.push({t:t,v:v});while(h.length>2&&t-h[0].t>90)h.shift()}
  function takt(){if(navigator.vibrate&&!ro)try{navigator.vibrate(6)}catch(e){}}

  // Menu
  var mk=document.getElementById('menyknapp'),mn=document.getElementById('meny');
  if(mk&&mn){mk.addEventListener('click',function(){var a=mn.classList.toggle('apen');mk.setAttribute('aria-expanded',a);mk.textContent=a?'Lukk':'Meny'});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mn.classList.contains('apen')){mn.classList.remove('apen');mk.setAttribute('aria-expanded',false);mk.textContent='Meny';mk.focus()}})}

  // Demo forms (data-demo) send nothing. In Shopify, use real forms without data-demo.
  document.querySelectorAll('form.felt[data-demo]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var s=f.querySelector('.svar');if(s)s.textContent='Takk! Dette er en demo, så ingenting er sendt.'})});

  // Demo cart, stored in sessionStorage
  var tall=document.getElementById('kurvtall');
  function les(){try{return JSON.parse(sessionStorage.getItem('dasj-kurv')||'[]')}catch(e){return[]}}
  function skriv(l){try{sessionStorage.setItem('dasj-kurv',JSON.stringify(l))}catch(e){}}
  var sprett=tall&&fjaer({x:1,mal:1,demp:.55,resp:.3,paa:function(s){tall.style.transform='scale('+s+')'}});
  if(tall&&tall.dataset.demo!==undefined)tall.textContent=les().length;
  document.querySelectorAll('[data-legg]').forEach(function(b){b.addEventListener('click',function(){var l=les();l.push(b.dataset.legg);skriv(l);tall.textContent=l.length;sprett.v=9;sprett.til(1);takt();var s=document.getElementById('kjopsvar');if(s)s.textContent='Lagt i kurven.'})});
  var kl=document.getElementById('kurvliste');
  if(kl){var l=les();kl.innerHTML=l.length?l.map(function(n){return'<li>'+n.replace(/[<&]/g,'')+'</li>'}).join(''):'<li>Kurven er tom.</li>'}

  // Entrance animation
  if('IntersectionObserver'in window&&!ro){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('synlig');io.unobserve(x.target)}})},{threshold:.12});document.querySelectorAll('.inn').forEach(function(e){io.observe(e)})}else document.querySelectorAll('.inn').forEach(function(e){e.classList.add('synlig')});

  // Jar: the label is drawn on a canvas and wrapped around the jar in 3D.
  // CHILI CRISP logo comes from window.DAESJ_LOGO. Only recolour it; keep the shapes unchanged.
  var RODFARGE='#B10C03';  // label red, sampled from inside the lettering
  var ETIKETT_LOGOFARGE=RODFARGE;
  function farget(img,farge){var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;var g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=farge;g.fillRect(0,0,c.width,c.height);return c}
  var ROD=RODFARGE,ROSA='#F2A6B4',SANS='"Helvetica Neue",Helvetica,Arial,sans-serif';
  function etikett(W,H,olje,logo){
    var c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.fillStyle='#3A0A04';g.fillRect(0,0,W,H);
    if(olje){var ow=H*olje.width/olje.height;for(var x=0;x<W;x+=ow)g.drawImage(olje,x,0,ow,H);g.globalCompositeOperation='lighter';g.fillStyle='rgb(62 16 0)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
    var U=function(d){return (d+180)/360*W},t=H*.2,b=H*.89,R=b-t;
    g.fillStyle=ROSA;g.fillRect(0,t,W,R);
    // Lettering
    var bx=U(-50),bb=U(50)-bx,by=t+R*.09;
    if(logo){var ls=bb/logo.naturalWidth;g.imageSmoothingQuality='high';g.drawImage(farget(logo,ETIKETT_LOGOFARGE),bx,by,bb,logo.naturalHeight*ls)}
    // White text
    g.fillStyle='#FFF8F6';g.textAlign='left';g.textBaseline='alphabetic';
    var lh=logo?bb*logo.naturalHeight/logo.naturalWidth:bb*.4155,hs=bb*.038;g.font='italic '+hs+'px '+SANS;hs=hs*(bb*.41)/g.measureText('Håndlaget lokalt i Oslo').width;g.font='italic '+hs+'px '+SANS;g.fillText('Håndlaget lokalt i Oslo',bx+bb*.07,by+lh*.76+lh*.07+hs*.75);
    g.font=H*.044+'px '+SANS;['NAM TIL TACO, PIZZA,','NUDLER, DUMPLINGS','OG DRESSINGER'].forEach(function(l,i){g.fillText(l,U(-4),t+R*(.77+i*.085))});
    // Other sides of the jar
    var q=W/4,hode='"Dela Gothic One"',tekst='Prompt';
    var side=function(cx){g.fillStyle=ROD;g.textBaseline='middle';
      var bu=q*.1;for(var ry=0;ry<9;ry++)for(var rx=0;rx<3;rx++){g.beginPath();g.arc(cx-q*.4+rx*bu*1.15+bu/2,t+(ry+.7)*R/9.6,bu*.5,Math.PI,0);g.fill()}
      g.textAlign='left';g.font=H*.066+'px '+hode;g.fillText('MEDIUM',cx,t+R*.33);g.fillText('STYRKE',cx,t+R*.46);g.font='500 '+H*.042+'px '+tekst;g.fillText('Digg og crunchy',cx,t+R*.62)};
    var bruk=function(cx){g.fillStyle=ROD;g.textBaseline='middle';g.textAlign='center';['NAM TIL','TACO, PIZZA,','NUDLER,','DUMPLINGS','OG DRESSINGER'].forEach(function(l,i){g.font=(i==4?H*.052:H*.068)+'px '+hode;g.fillText(l,cx,t+R*(.2+i*.15))})};
    var drop=function(cx){g.fillStyle=ROD;g.textBaseline='middle';g.textAlign='center';g.font=H*.092+'px '+hode;g.fillText('NESTE',cx,t+R*.27);g.fillText('DROP',cx,t+R*.43);g.font='500 '+H*.046+'px '+tekst;g.fillText('Dato kommer',cx,t+R*.63);g.fillText('Crew først',cx,t+R*.72)};
    side(U(90));bruk(U(180));bruk(U(-180));drop(U(-90));
    return c}
  var jar=document.getElementById('jar');
  if(jar){
    var syl=document.getElementById('syl'),tekst=document.getElementById('jar-tekst'),FL=['Håndlaget lokalt i Oslo','Medium styrke, digg og crunchy','Nam til taco, pizza og nudler','Neste drop: dato kommer'],akt=0,tex=null,pix=syl.getContext('2d'),dpr=1;
    // Each screen column samples its label strip by angle. No extra scaling, so text stays sharp.
    function tegnGlass(x){if(!tex)return;var cw=syl.width,ch=syl.height,r=cw/2,W=tex.width,G=W/360,R2D=180/Math.PI;pix.imageSmoothingEnabled=true;pix.imageSmoothingQuality='high';
      for(var c=0;c<cw;c++){var t0=(c-r)/r,t1=(c+1-r)/r,a0=Math.asin(Math.max(-1,t0))*R2D,a1=Math.asin(Math.min(1,t1))*R2D,u=(((a0-x+180)*G)%W+W)%W,du=Math.max(.5,(a1-a0)*G);if(u+du>W)du=W-u;pix.drawImage(tex,u,0,du,tex.height,c,0,1,ch)}}
    var sv=fjaer({demp:.8,resp:.5,paa:function(x){tegnGlass(x);var f=((Math.round(-x/90)%4)+4)%4;if(f!==akt){akt=f;tekst.textContent=FL[f];takt();if(ro){tekst.classList.remove('fade');void tekst.offsetWidth;tekst.classList.add('fade')}}}});
    var olje=null,logo=null,bygg=function(){var gl=jar.querySelector('.glass'),d=gl.clientWidth,h=gl.clientHeight;dpr=Math.min(3,window.devicePixelRatio||1);
      syl.width=Math.round(d*dpr);syl.height=Math.round(h*dpr);syl.style.width=(syl.width/dpr)+'px';syl.style.height=(syl.height/dpr)+'px';
      // Label texture: 1:1 with screen pixels at the centre of the jar
      tex=etikett(Math.round(Math.PI*syl.width),syl.height,olje,logo);sv.paa(sv.x)};
    var last=function(src){return new Promise(function(ok){if(!src)return ok(null);var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})};
    Promise.all([last(window.DAESJ_OLJE),last(window.DAESJ_LOGO),document.fonts&&document.fonts.load?Promise.all([document.fonts.load('40px "Dela Gothic One"'),document.fonts.load('500 20px Prompt')]).catch(function(){}):0]).then(function(r){olje=r[0];logo=r[1];bygg();var bredde=jar.clientWidth,ventR;addEventListener('resize',function(){clearTimeout(ventR);ventR=setTimeout(function(){if(jar.clientWidth!==bredde){bredde=jar.clientWidth;bygg()}},150)})});
    var dr=null,h=[];
    jar.addEventListener('pointerdown',function(e){jar.setPointerCapture(e.pointerId);sv.stopp();h=[];dr={x:e.clientX,s:sv.x,g:360/(Math.PI*jar.clientWidth)};spor(h,sv.x)});
    jar.addEventListener('pointermove',function(e){if(!dr)return;sv.x=dr.s+(e.clientX-dr.x)*dr.g;sv.paa(sv.x);spor(h,sv.x)});
    var sl=function(){if(!dr)return;dr=null;var v=Math.max(-1600,Math.min(1600,fart(h)));sv.til(Math.round((sv.x+prosjekter(v,.995))/90)*90,v)};
    jar.addEventListener('pointerup',sl);jar.addEventListener('pointercancel',sl);
    var snu=function(r){sv.til(Math.round(sv.mal/90)*90+r*90)};
    document.getElementById('jar-v').onclick=function(){snu(1)};document.getElementById('jar-h').onclick=function(){snu(-1)};
    jar.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();snu(1)}if(e.key==='ArrowRight'){e.preventDefault();snu(-1)}});
    if(!ro&&'IntersectionObserver'in window){var i2=new IntersectionObserver(function(en){if(en[0].isIntersecting){i2.disconnect();setTimeout(function(){if(!dr&&sv.mal===0)sv.til(0,-150)},600)}},{threshold:.6});i2.observe(jar)}
  }

  // Crew card: separate X and Y springs (damping 0.8, response 0.4); dragging also spins it vertically.
  var kort=document.getElementById('kort');
  if(kort){
    var kf=document.getElementById('kortfor'),kb=document.getElementById('kortbak'),info=document.getElementById('kortinfo'),dl=document.getElementById('kortdasjlinje'),
      fNavn=document.getElementById('kort-felt-navn'),fDasj=document.getElementById('kort-felt-dasj'),fEpost=document.getElementById('kort-felt-epost'),fFeil=document.getElementById('kort-feil'),svar=document.getElementById('kortsvar'),vNavn=document.getElementById('kortnavn'),vDasj=document.getElementById('kortdasj'),skj=kort.querySelector('.kort-skjema'),tags=document.getElementById('korttags');
    var vis=function(){kort.style.transform='perspective(1400px) translate('+kx.x+'px,'+ky.x+'px) rotate('+kx.x*.05+'deg) rotateY('+ka.x+'deg)'};
    var kx=fjaer({demp:.8,resp:.4,paa:vis}),ky=fjaer({demp:.8,resp:.4,paa:vis}),ka=fjaer({demp:.8,resp:.4,paa:vis}),paBak=false;
    var settSide=function(bak){var ble=bak!==paBak;paBak=bak;kf.inert=bak;kb.inert=!bak;if(ble){takt();if(ro){kort.classList.remove('fade');void kort.offsetWidth;kort.classList.add('fade')}}};
    var tilVinkel=function(m,v){ka.til(m,v);settSide(((Math.round(m/180)%2)+2)%2===1)};
    var kd=null,ha=[],hx=[],hy=[],TERSKEL=8,GRENSE=40;
    kort.addEventListener('pointerdown',function(e){if(e.button||e.target.closest('select')||e.target===document.activeElement)return;kd={px:e.clientX,py:e.clientY,b:ka.mal,g:180/kort.clientWidth,aktiv:false,id:e.pointerId,mus:e.pointerType==='mouse'};ha=[];hx=[];hy=[]});
    kort.addEventListener('pointermove',function(e){if(!kd||e.pointerId!==kd.id)return;var dx=e.clientX-kd.px,dy=e.clientY-kd.py;
      if(!kd.aktiv){if(Math.abs(dx)<TERSKEL&&!(kd.mus&&Math.abs(dy)>=TERSKEL))return;kd.aktiv=true;kd.px=e.clientX;kd.py=e.clientY;kd.s=ka.x;kd.ox=kx.x;kd.oy=ky.x;ka.stopp();kx.stopp();ky.stopp();kort.setPointerCapture(e.pointerId);dx=0;dy=0}
      ka.x=kd.s+dx*kd.g;kx.x=gummi(kd.ox+dx,320);ky.x=gummi(kd.oy+dy,320);vis();spor(ha,ka.x);spor(hx,kx.x);spor(hy,ky.x)});
    var kSlipp=function(e){if(!kd)return;var d=kd;kd=null;if(!d.aktiv)return;kx.til(0,fart(hx));ky.til(0,fart(hy));if(e.type==='pointercancel'){tilVinkel(d.b,0);return}
      var v=Math.max(-1400,Math.min(1400,fart(ha))),rel=ka.x+prosjekter(v,.99)-d.b;tilVinkel(d.b+(Math.abs(rel)>GRENSE?(rel<0?-180:180):0),v)};
    kort.addEventListener('pointerup',kSlipp);kort.addEventListener('pointercancel',kSlipp);
    // The front stays unchanged until something is filled in on the back.
    var dasjValgt=false,oppdater=function(){var n=fNavn.value.trim();vNavn.textContent=n;vNavn.hidden=!n;vDasj.textContent=fDasj.value.toLowerCase();dl.hidden=!dasjValgt;info.hidden=!n&&!dasjValgt;if(tags)tags.value='newsletter,crunchy-crew'+(dasjValgt?',dasj-pa-'+fDasj.value.toLowerCase().replace('ø','o'):'')};
    fNavn.addEventListener('input',oppdater);fDasj.addEventListener('change',function(){dasjValgt=true;oppdater()});
    skj.addEventListener('submit',function(e){var feil=!fEpost.value.trim()?'Skriv e-posten din, så kan du bli med.':(!fEpost.validity.valid?'Det ser ikke ut som en e-postadresse.':'');fFeil.textContent=feil;fEpost.setAttribute('aria-invalid',feil?'true':'false');
      if(feil){e.preventDefault();fEpost.focus();return}
      if(skj.hasAttribute('data-demo')){e.preventDefault();svar.textContent='Takk'+(fNavn.value.trim()?', '+fNavn.value.trim():'')+'! Dette er en demo, så ingenting er sendt.'}});
    fEpost.addEventListener('input',function(){if(fEpost.getAttribute('aria-invalid')==='true'&&fEpost.validity.valid&&fEpost.value){fFeil.textContent='';fEpost.setAttribute('aria-invalid','false')}});
    if(svar.textContent.trim()||fFeil.textContent.trim()){ka.x=ka.mal=180;vis();settSide(true)}
    // Save the front as an image. Includes name and choices, never the email address.
    var tegnKort=function(){return Promise.all([document.fonts.load('60px "Dela Gothic One"'),document.fonts.load('600 40px Prompt'),document.fonts.load('500 40px Prompt')]).then(function(){
      var c=document.createElement('canvas');c.width=1200;c.height=830;var g=c.getContext('2d');g.fillStyle='#FF7FA8';g.fillRect(0,0,1200,830);
      g.fillStyle='#FFFFFF';g.beginPath();g.roundRect(100,100,1000,630,50);g.fill();
      g.textBaseline='alphabetic';g.fillStyle='#E0120A';g.font='92px "Dela Gothic One"';g.fillText('CRUNCHY',160,235);g.fillText('CREW',160,329);
      var n=fNavn.value.trim(),s=66;g.fillStyle='#160504';if(n){do{g.font=s+'px "Dela Gothic One"';s-=3}while(g.measureText(n).width>880&&s>30);g.fillText(n,160,475)}
      if(dasjValgt){g.font='500 42px Prompt';g.fillStyle='#160504';var fp='Dæsj på: ';g.fillText(fp,160,540);var x=160+g.measureText(fp).width;g.font='600 42px Prompt';g.fillStyle='#E0120A';g.fillText(fDasj.value.toLowerCase(),x,540)}
      g.font='500 36px Prompt';g.fillStyle='#160504';g.fillText('Du er invitert.',160,668);
      return new Promise(function(ok){c.toBlob(ok,'image/png')})})};
    document.getElementById('kortlagre').addEventListener('click',function(){tegnKort().then(function(blob){var fil=new File([blob],'crunchy-crew-kort.png',{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[fil]})&&matchMedia('(pointer: coarse)').matches)return navigator.share({files:[fil],title:'Crunchy Crew'}).then(function(){svar.textContent='Kortet er klart til å deles.'},function(){});
      var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='crunchy-crew-kort.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);svar.textContent='Kortet er lagret som bilde.'}).catch(function(){svar.textContent='Fikk ikke lagret bildet. Prøv igjen.'})});
  }
  
  (function(){
    var bord=document.getElementById('bord');if(!bord)return;
    var uts=document.getElementById('bordut'),ordEl=document.getElementById('dasj-ord'),lenke=document.getElementById('dasj-lenke'),plater=[].slice.call(bord.querySelectorAll('.tall')),valgt=0,bas=lenke.getAttribute('href').split('#')[0];
    function merk(){plater.forEach(function(t,i){t.classList.toggle('aktiv',i===valgt)});lenke.href=bas+'#'+plater[valgt].dataset.id;lenke.setAttribute('aria-label','Se oppskriften på '+plater[valgt].dataset.rett)}
    var ordV=fjaer({x:1,mal:1,demp:.6,resp:.3,paa:function(s){ordEl.style.transform='scale('+s+')'}});
    var sc=fjaer({demp:.8,resp:.55,paa:function(a){bord.style.setProperty('--a',a+'deg');var f=((Math.round(-a/60)%6)+6)%6;if(f!==valgt){valgt=f;ordEl.textContent=plater[f].dataset.rett;merk();takt();ordV.v=Math.min(ordV.v+.9,1.6);ordV.til(1);if(ro){ordEl.classList.remove('fade');void ordEl.offsetWidth;ordEl.classList.add('fade')}}}});
    merk();
    function vinkel(e){var r=uts.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI}
    var hc=[],dc=null;
    uts.addEventListener('pointerdown',function(e){var t=e.target.closest('.tall');uts.setPointerCapture(e.pointerId);sc.stopp();hc=[];dc={a:vinkel(e),s:sc.x,t:t,x:e.clientX,y:e.clientY,f:0};spor(hc,sc.x)});
    uts.addEventListener('pointermove',function(e){if(!dc)return;dc.f=Math.max(dc.f,Math.hypot(e.clientX-dc.x,e.clientY-dc.y));var a=vinkel(e),d=a-dc.a;if(d>180)d-=360;if(d<-180)d+=360;dc.a=a;dc.s+=d;sc.x=dc.s;sc.paa(sc.x);spor(hc,sc.x)});
    function slipp(){if(!dc)return;var tp=dc.f<6&&dc.t;if(tp){var m=-plater.indexOf(dc.t)*60,ek=Math.round((sc.x-m)/360)*360;dc=null;sc.til(m+ek,0);return}dc=null;var v=Math.max(-1800,Math.min(1800,fart(hc)));sc.til(Math.round((sc.x+prosjekter(v,.995))/60)*60,v)}
    uts.addEventListener('pointerup',slipp);uts.addEventListener('pointercancel',slipp);
    uts.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();sc.til(Math.round(sc.mal/60)*60+60)}if(e.key==='ArrowRight'){e.preventDefault();sc.til(Math.round(sc.mal/60)*60-60)}});
  })();

  // Open the matching item on the recipe page when linked by hash (e.g. from the dial)
  if(location.hash.length>1){var rett=document.getElementById(location.hash.slice(1));if(rett&&rett.tagName==='DETAILS')rett.open=true}
})();
