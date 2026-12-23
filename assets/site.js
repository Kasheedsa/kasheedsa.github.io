/* Kasheed site behaviour: language, page menu, reveal animations, Kanaf picker. */
(function(){
  var root=document.documentElement, ar=document.getElementById('l-ar'), en=document.getElementById('l-en');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* language (remembered; ?lang=en or ?lang=ar forces one) */
  var q=new URLSearchParams(location.search).get('lang'), saved=null;
  try{saved=localStorage.getItem('kasheed-lang')}catch(e){}
  var pickL=q||saved; if(pickL==='en'){en.checked=true}else if(pickL==='ar'){ar.checked=true}
  function syncLang(){var isEn=en.checked;root.lang=isEn?'en':'ar';root.dir=isEn?'ltr':'rtl';
    try{localStorage.setItem('kasheed-lang',isEn?'en':'ar')}catch(e){} if(window.kasheedPickSync) window.kasheedPickSync()}
  ar.addEventListener('change',syncLang);en.addEventListener('change',syncLang);syncLang();
  document.querySelectorAll('.tog label').forEach(function(l){l.tabIndex=0;l.setAttribute('role','button');
    l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();l.click()}})});
  var y=document.getElementById('yr'); if(y) y.textContent=new Date().getFullYear();

  /* intro curtain */
  var intro=document.querySelector('.intro');
  if(intro){setTimeout(function(){intro.classList.add('done')},still?0:1150)}

  /* reveal on scroll */
  var io='IntersectionObserver' in window ? new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.12}) : null;
  function watch(scope){scope.querySelectorAll('[data-r]:not(.in)').forEach(function(el){if(io&&!still)io.observe(el);else el.classList.add('in')})}

  /* pages: home, kanaf, collection, story, order (#name in the address) */
  var views={}; document.querySelectorAll('.view').forEach(function(v){views[v.getAttribute('data-view')]=v});
  var current=null, alias={top:'home',sizes:'order'};
  function nameFromHash(){var h=location.hash.replace('#','');h=alias[h]||h;return views[h]?h:'home'}
  function mark(name){document.querySelectorAll('[data-go]').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-go')===name)})}
  function show(name,sub){
    closeMenu();
    if(name===current){if(sub)scrollToSub(sub);else window.scrollTo({top:0,behavior:still?'auto':'smooth'});return}
    var prev=current?views[current]:null; current=name; mark(name);
    var go=function(){
      if(prev){prev.hidden=true;prev.classList.remove('out')}
      var v=views[name]; v.hidden=false; v.style.animation='none'; v.offsetHeight; v.style.animation='';
      window.scrollTo(0,0); watch(v); onScroll();
      if(sub) setTimeout(function(){scrollToSub(sub)},350);
      document.title=titles[name]||titles.home;
    };
    if(prev&&!still){prev.classList.add('out');setTimeout(go,380)}else go();
  }
  function scrollToSub(id){var el=document.getElementById(id);if(el)el.scrollIntoView({behavior:still?'auto':'smooth'})}
  var titles={home:document.title,kanaf:'كَنَف · Kanaf | كشيد Kasheed',collection:'مجموعة شِيَم · Shiyam | كشيد Kasheed',story:'قصتنا · Our story | كشيد Kasheed',order:'الطلب · Ordering | كشيد Kasheed'};
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-go]'); if(!a) return;
    e.preventDefault(); var name=a.getAttribute('data-go'), sub=a.getAttribute('data-sub');
    var h=name==='home'?'#top':'#'+name;
    if(location.hash!==h){try{history.pushState(null,'',h)}catch(err){location.hash=h}}
    show(name,sub);
  });
  window.addEventListener('popstate',function(){show(nameFromHash())});
  window.addEventListener('hashchange',function(){show(nameFromHash())});
  var startHash=location.hash.replace('#','');
  show(nameFromHash(), startHash==='sizes'?'sizes':null);

  /* header: solid after scrolling, hides while scrolling down */
  var hdr=document.getElementById('hdr'), sticky=document.getElementById('sticky'), lastY=0, band=null;
  function onScroll(){
    var yy=window.scrollY||0;
    hdr.classList.toggle('solid',yy>40);
    hdr.classList.toggle('hide',yy>lastY&&yy>420&&!document.body.classList.contains('menu-on'));
    lastY=yy;
    if(sticky) sticky.classList.toggle('on',(current==='home'&&yy>window.innerHeight*.85)||(current==='kanaf'&&yy>window.innerHeight*1.1));
    if(!still){band=band||document.querySelector('.band picture img');
      if(band&&current==='home'&&window.innerWidth>760){var r=band.parentNode.parentNode.getBoundingClientRect();var p=(r.top+r.height/2-window.innerHeight/2)/window.innerHeight;
        band.style.transform=(en.checked?'scaleX(-1) ':'')+'translateY('+(p*-40).toFixed(1)+'px)'}}
  }
  window.addEventListener('scroll',onScroll,{passive:true});

  /* full-screen menu on phones */
  var burger=document.getElementById('burger'), menu=document.getElementById('menu');
  function closeMenu(){document.body.classList.remove('menu-on','lock');if(burger)burger.setAttribute('aria-expanded','false');if(menu)menu.setAttribute('aria-hidden','true')}
  if(burger) burger.addEventListener('click',function(){var on=!document.body.classList.contains('menu-on');
    document.body.classList.toggle('menu-on',on);document.body.classList.toggle('lock',on);burger.setAttribute('aria-expanded',on);menu.setAttribute('aria-hidden',!on)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});

  /* hero colour chips: slide the photo on phones */
  var bgs=[].slice.call(document.querySelectorAll('.kbg')), chips=[].slice.call(document.querySelectorAll('.kchips button')), ci=1, auto=true;
  function pickHero(i){ci=i;chips.forEach(function(b,j){b.classList.toggle('on',j===i)});bgs.forEach(function(b){b.style.objectPosition=chips[i].getAttribute('data-p')+'% 50%'})}
  chips.forEach(function(b,i){b.addEventListener('click',function(){auto=false;pickHero(i)})});
  var small=window.matchMedia('(max-width:760px)');
  if(chips.length) setInterval(function(){if(auto&&small.matches&&!still&&!document.hidden&&current==='home')pickHero((ci+1)%3)},3600);

  /* Kanaf picker: colour + size go into the WhatsApp message */
  var imgs=[].slice.call(document.querySelectorAll('.pick .ph img')), sw=[].slice.call(document.querySelectorAll('.sws button')), sz=[].slice.call(document.querySelectorAll('.szs button')), go=document.getElementById('go'), cn=document.getElementById('cname');
  if(sw.length&&go){
    var col=sw.filter(function(b){return b.classList.contains('on')})[0]||sw[0], size='M';
    var upd=function(){
      imgs.forEach(function(i){i.classList.toggle('on',i.getAttribute('data-c')===col.getAttribute('data-c'))});
      sw.forEach(function(b){b.classList.toggle('on',b===col)});
      cn.textContent=en.checked?col.getAttribute('data-en'):col.getAttribute('data-ar');
      go.href='https://wa.me/966511858997?text='+encodeURIComponent('السلام عليكم، أبي أطلب مسبقًا صخمة كَنَف K-03\nاللون: '+col.getAttribute('data-ar')+'\nالمقاس: '+size);
    };
    sw.forEach(function(b){b.addEventListener('click',function(){col=b;upd()})});
    sz.forEach(function(b){b.addEventListener('click',function(){size=b.textContent;sz.forEach(function(x){x.classList.toggle('on',x===b)});upd()})});
    window.kasheedPickSync=upd; upd();
  }
})();
