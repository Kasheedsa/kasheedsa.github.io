/* Kasheed site behaviour: language, page menu, reveal animations, hero colours, Kanaf picker. */
(function(){
  var root=document.documentElement, ar=document.getElementById('l-ar'), en=document.getElementById('l-en');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small=window.matchMedia('(max-width:760px)');
  var current=null;

  /* ---------- language (remembered; ?lang=en or ?lang=ar forces one) ---------- */
  var q=new URLSearchParams(location.search).get('lang'), saved=null;
  try{saved=localStorage.getItem('kasheed-lang')}catch(e){}
  var pickL=q||saved; if(pickL==='en'){en.checked=true}else if(pickL==='ar'){ar.checked=true}
  function syncLang(){var isEn=en.checked;root.lang=isEn?'en':'ar';root.dir=isEn?'ltr':'rtl';
    try{localStorage.setItem('kasheed-lang',isEn?'en':'ar')}catch(e){} if(pickerSync) pickerSync()}
  var pickerSync=null;
  ar.addEventListener('change',syncLang);en.addEventListener('change',syncLang);
  document.querySelectorAll('.tog label').forEach(function(l){l.tabIndex=0;l.setAttribute('role','button');
    l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();l.click()}})});
  var y=document.getElementById('yr'); if(y) y.textContent=new Date().getFullYear();

  /* ---------- intro curtain ---------- */
  var intro=document.querySelector('.intro');
  if(intro){setTimeout(function(){intro.classList.add('done')},still?0:1150)}

  /* ---------- header: solid after scrolling, hides while scrolling down ---------- */
  var hdr=document.getElementById('hdr'), sticky=document.getElementById('sticky'), lastY=0;
  function onScroll(){
    var yy=window.scrollY||0;
    if(hdr){hdr.classList.toggle('solid',yy>40);
      hdr.classList.toggle('hide',yy>lastY&&yy>420&&!document.body.classList.contains('menu-on'))}
    lastY=yy;
    if(sticky) sticky.classList.toggle('on',(current==='home'&&yy>window.innerHeight*.85)||(current==='kanaf'&&yy>window.innerHeight*1.1));
  }
  window.addEventListener('scroll',onScroll,{passive:true});

  /* ---------- full-screen menu (phones) ---------- */
  var burger=document.getElementById('burger'), menu=document.getElementById('menu');
  function setMenu(on){document.body.classList.toggle('menu-on',on);document.body.classList.toggle('lock',on);
    if(burger)burger.setAttribute('aria-expanded',on?'true':'false');if(menu)menu.setAttribute('aria-hidden',on?'false':'true')}
  function closeMenu(){setMenu(false)}
  if(burger) burger.addEventListener('click',function(e){e.preventDefault();setMenu(!document.body.classList.contains('menu-on'))});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});

  /* ---------- reveal on scroll ---------- */
  var io=('IntersectionObserver' in window)&&!still ? new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.08}) : null;
  function watch(scope){scope.querySelectorAll('[data-r]:not(.in)').forEach(function(el){if(io)io.observe(el);else el.classList.add('in')})}

  /* ---------- hero colours: tap a chip or swipe the photo ---------- */
  var hero=document.querySelector('.khero'), bgs=[].slice.call(document.querySelectorAll('.kbg')), chips=[].slice.call(document.querySelectorAll('.kchips button')), ci=1, auto=true;
  function heroPos(){
    if(!chips.length) return;
    var mob=small.matches, f=parseFloat(chips[ci].getAttribute(mob?'data-f':'data-fd'));
    var img=bgs.filter(function(i){return i.offsetParent!==null})[0]||bgs[0];
    var nw=img.naturalWidth||2600, nh=img.naturalHeight||(mob?1228:1386), cw=img.clientWidth||window.innerWidth, ch=img.clientHeight||window.innerHeight;
    var scale=Math.max(cw/nw,ch/nh), sw=nw*scale;
    if(mob){
      var p=sw>cw?(f*sw-cw/2)/(sw-cw):.5; p=Math.max(0,Math.min(1,p));
      bgs.forEach(function(i){i.style.objectPosition=(p*100).toFixed(2)+'% 0'});
    }else{
      bgs.forEach(function(i){i.style.objectPosition=''});
      var x=(cw-sw)/2+f*sw;
      if(hero) hero.style.setProperty('--sx',(x/cw*100).toFixed(1)+'%');
    }
  }
  function pickHero(i,user){ci=(i+3)%3;chips.forEach(function(b,j){b.classList.toggle('on',j===ci)});if(user&&hero)hero.classList.add('spot');heroPos()}
  chips.forEach(function(b,i){b.addEventListener('click',function(){auto=false;pickHero(i,true)})});
  bgs.forEach(function(img){img.addEventListener('load',heroPos)});
  window.addEventListener('resize',heroPos);
  if(hero){
    var sx=null, sy=null;
    hero.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
    hero.addEventListener('touchend',function(e){if(sx===null)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2){auto=false;pickHero(ci+(dx<0?1:-1),true)}},{passive:true});
  }
  if(chips.length){heroPos();setInterval(function(){if(auto&&small.matches&&!still&&!document.hidden&&current==='home')pickHero(ci+1)},3800)}

  /* ---------- Kanaf picker: colour + size go into the WhatsApp message ---------- */
  var imgs=[].slice.call(document.querySelectorAll('.pick .ph img')), sw=[].slice.call(document.querySelectorAll('.sws button')), sz=[].slice.call(document.querySelectorAll('.szs button')), go=document.getElementById('go'), cn=document.getElementById('cname');
  if(sw.length&&go){
    var col=sw.filter(function(b){return b.classList.contains('on')})[0]||sw[0], size='M';
    pickerSync=function(){
      imgs.forEach(function(i){i.classList.toggle('on',i.getAttribute('data-c')===col.getAttribute('data-c'))});
      sw.forEach(function(b){b.classList.toggle('on',b===col);b.setAttribute('aria-pressed',b===col?'true':'false')});
      sz.forEach(function(b){b.setAttribute('aria-pressed',b.textContent===size?'true':'false')});
      if(cn) cn.textContent=en.checked?col.getAttribute('data-en'):col.getAttribute('data-ar');
      go.href='https://wa.me/966511858997?text='+encodeURIComponent('السلام عليكم، أبي أطلب مسبقًا صخمة كَنَف K-03\nاللون: '+col.getAttribute('data-ar')+'\nالمقاس: '+size);
    };
    sw.forEach(function(b){b.addEventListener('click',function(){col=b;pickerSync()})});
    sz.forEach(function(b){b.addEventListener('click',function(){size=b.textContent;sz.forEach(function(x){x.classList.toggle('on',x===b)});pickerSync()})});
    /* swipe the picker photo too */
    var ph=document.querySelector('.pick .ph'), px=null;
    if(ph){ph.addEventListener('touchstart',function(e){px=e.touches[0].clientX},{passive:true});
      ph.addEventListener('touchend',function(e){if(px===null)return;var dx=e.changedTouches[0].clientX-px;px=null;
        if(Math.abs(dx)>40){var i=sw.indexOf(col);col=sw[(i+(dx<0?1:-1)+sw.length)%sw.length];pickerSync()}},{passive:true})}
  }

  /* ---------- pages: home, kanaf, collections, story, faq, contact (#name in the address) ---------- */
  var views={}; document.querySelectorAll('.view').forEach(function(v){views[v.getAttribute('data-view')]=v});
  var alias={top:'home',sizes:'kanaf',order:'kanaf',collection:'collections'};
  var titles={home:document.title,kanaf:'كَنَف · Kanaf | كشيد Kasheed',collections:'الكولكشنات · Collections | كشيد Kasheed',story:'قصتنا · Our story | كشيد Kasheed',faq:'الأسئلة · FAQ | كشيد Kasheed',contact:'موقعنا · Find us | كشيد Kasheed'};
  function nameFromHash(){var h=location.hash.replace('#','');h=alias[h]||h;return views[h]?h:'home'}
  function mark(name){document.querySelectorAll('[data-go]').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-go')===name)})}
  function scrollToSub(id){var el=document.getElementById(id);if(el)el.scrollIntoView({behavior:still?'auto':'smooth'})}
  function show(name,sub){
    closeMenu();
    if(name===current){if(sub)scrollToSub(sub);else window.scrollTo({top:0,behavior:still?'auto':'smooth'});return}
    var prev=current?views[current]:null; current=name; mark(name);
    var go2=function(){
      Object.keys(views).forEach(function(k){if(k!==name){views[k].hidden=true;views[k].classList.remove('out')}});
      var v=views[name]; v.hidden=false; v.style.animation='none'; void v.offsetHeight; v.style.animation='';
      window.scrollTo(0,0); watch(v); onScroll(); if(name==='home') heroPos();
      if(sub) setTimeout(function(){scrollToSub(sub)},350);
      document.title=titles[name]||titles.home;
    };
    if(prev&&!still){prev.classList.add('out');setTimeout(go2,380)}else go2();
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-go]'); if(!a) return;
    e.preventDefault(); var name=a.getAttribute('data-go'), sub=a.getAttribute('data-sub');
    var h=sub?'#'+sub:(name==='home'?'#top':'#'+name);
    if(location.hash!==h){try{history.pushState(null,'',h)}catch(err){}}
    show(name,sub);
  });
  function fromHash(){var h=location.hash.replace('#','');show(nameFromHash(),h==='sizes'?'sizes':null)}
  window.addEventListener('popstate',fromHash);
  window.addEventListener('hashchange',fromHash);

  /* start */
  syncLang();
  fromHash();
})();
