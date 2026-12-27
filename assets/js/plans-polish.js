/* Plans and site video controller: lazy-play muted videos in view, exclusive mute/unmute toggle, monthly/yearly toggle. */
(function(){
  var ICON_OFF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  var ICON_ON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/><path d="M19.07 4.93a10 10 0 010 14.14"/></svg>';

  var vids=Array.prototype.slice.call(document.querySelectorAll('video.pp-lazyvid'));
  function isVisible(v){return !!(v.offsetWidth||v.offsetHeight||v.getClientRects().length)}
  function load(v){
    if(v.dataset.ppLoaded)return;
    v.dataset.ppLoaded='1';
    v.querySelectorAll('source[data-src]').forEach(function(s){s.src=s.dataset.src});
    v.load();
  }
  function play(v){
    if(!isVisible(v)||v._mgUserPaused)return;
    load(v);
    var p=v.play();
    if(p&&p.catch)p.catch(function(){});
  }
  function syncBtn(v,btn){
    if(!btn)return;
    var on=!v.muted;
    btn.setAttribute('aria-pressed',on?'true':'false');
    btn.setAttribute('aria-label',on?'Mute video':'Unmute video');
    btn.innerHTML=(on?ICON_ON:ICON_OFF)+'<span>'+(on?'Sound on':'Sound off')+'</span>';
  }
  function getBtn(v){
    var wrap=v.closest('.mg-vid-wrap');
    if(!wrap){
      wrap=document.createElement('div');
      wrap.className='mg-vid-wrap';
      v.parentNode.insertBefore(wrap,v);
      wrap.appendChild(v);
    }
    var btn=wrap.querySelector('.mg-mute-btn');
    if(!btn){
      btn=document.createElement('button');
      btn.type='button';
      btn.className='mg-mute-btn';
      btn.setAttribute('data-testid','video-mute-btn');
      wrap.appendChild(btn);
    }
    return btn;
  }
  function muteAllExcept(keep){
    vids.forEach(function(other){
      if(other===keep)return;
      if(!other.muted){
        other.muted=true;
        syncBtn(other,other._mgMuteBtn);
      }
    });
  }

  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  vids.forEach(function(v){
    v.muted=true;
    var btn=getBtn(v);
    v._mgMuteBtn=btn;
    syncBtn(v,btn);
    btn.addEventListener('click',function(ev){
      ev.preventDefault();
      ev.stopPropagation();
      load(v);
      if(v.muted){
        v._mgUserPaused=false;
        muteAllExcept(v);
        v.muted=false;
        v.volume=1;
        var p=v.play();
        if(p&&p.catch)p.catch(function(){});
      }else{
        v.muted=true;
      }
      syncBtn(v,btn);
    });
    if(reduce){
      if(isVisible(v))load(v);
      return;
    }
    if(!('IntersectionObserver' in window)){
      play(v);
      return;
    }
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting&&isVisible(v)){
          play(v);
        }else if(!v.paused){
          v.pause();
        }
      });
    },{rootMargin:'200px 0px'}).observe(v);
  });

  vids.forEach(function(v){
    if(!v.classList.contains('mg-walk-video'))return;
    var wrap=v.closest('.mg-vid-wrap');
    var toggle=wrap.querySelector('.mg-walk-play');
    var seek=wrap.querySelector('.mg-walk-seek');
    var time=wrap.querySelector('.mg-walk-time');
    function fmt(n){
      n=Math.max(0,Math.floor(n||0));
      return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
    }
    function syncPlay(){
      var playing=!v.paused&&!v.ended;
      toggle.textContent=playing?'Pause':'Play';
      toggle.setAttribute('aria-label',playing?'Pause video':'Play video');
    }
    function syncTime(){
      var d=isFinite(v.duration)&&v.duration>0?v.duration:187;
      seek.max=String(Math.floor(d));
      seek.value=String(Math.floor(v.currentTime||0));
      var label=fmt(v.currentTime)+' / '+fmt(d);
      time.textContent=label;
      seek.setAttribute('aria-valuetext',fmt(v.currentTime)+' of '+fmt(d));
    }
    toggle.addEventListener('click',function(){
      if(!v.paused&&!v.ended){
        v._mgUserPaused=true;
        v.pause();
      }else{
        v._mgUserPaused=false;
        play(v);
      }
      syncPlay();
    });
    seek.addEventListener('input',function(){
      var target=Number(seek.value);
      load(v);
      if(v.readyState>=1){v.currentTime=target;syncTime();}
      else{v.addEventListener('loadedmetadata',function(){v.currentTime=target;syncTime();},{once:true});}
    });
    ['play','playing','pause','ended'].forEach(function(ev){v.addEventListener(ev,syncPlay)});
    ['timeupdate','loadedmetadata','durationchange','seeked'].forEach(function(ev){v.addEventListener(ev,syncTime)});
    v.addEventListener('volumechange',function(){
      if(!v.muted)muteAllExcept(v);
      syncBtn(v,v._mgMuteBtn);
    });
    syncPlay();
    syncTime();
  });

  if(window.matchMedia&&vids.length){
    var mq=matchMedia('(min-width: 640px)');
    var onBreak=function(){
      vids.forEach(function(v){
        if(!isVisible(v)){
          if(!v.paused)v.pause();
          if(!v.muted){v.muted=true;syncBtn(v,v._mgMuteBtn)}
        }else if(!reduce){
          var r=v.getBoundingClientRect();
          if(r.top<window.innerHeight+200&&r.bottom>-200)play(v);
        }
      });
    };
    if(mq.addEventListener)mq.addEventListener('change',onBreak);
    else if(mq.addListener)mq.addListener(onBreak);
  }

  document.querySelectorAll('[data-pp-toggle]').forEach(function(g){
    var scope=document.querySelector(g.getAttribute('data-pp-toggle'));if(!scope)return;
    var bs=g.querySelectorAll('button[data-period]');
    document.documentElement.classList.add('pp-js');
    var on=g.querySelector('button[aria-pressed="true"]');if(on)scope.setAttribute('data-period',on.getAttribute('data-period'));
    bs.forEach(function(b){b.addEventListener('click',function(){
      bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      scope.setAttribute('data-period',b.getAttribute('data-period'));
    })});
  });
})();

/* Family value per person: follows the live [data-web] price set by prices.js (any currency) */
(function () {
  var outs = document.querySelectorAll('[data-pp]');
  if (!outs.length) return;
  function calc() {
    outs.forEach(function (o) {
      var k = o.getAttribute('data-pp'), mult = 1, src = k;
      if (/5$/.test(k)) { src = k.slice(0, -1); mult = 5; }
      var el = document.querySelector('[data-web="' + src + '"]');
      if (!el) return;
      var t = el.textContent.trim(), m = t.match(/^([^\d]*)([\d.,]+)(.*)$/);
      if (!m) return;
      var n = parseFloat(m[2].replace(/,/g, ''));
      var v = mult === 5 ? n * 5 : n / 5;
      // Audit: whole pounds only — per-person lines round up (Under £5 …).
      var whole = mult === 5 ? Math.round(v) : Math.ceil(v - 1e-9);
      var s = String(whole);
      var txt = m[1] + s + m[3];
      if (o.textContent !== txt) o.textContent = txt;
    });
  }
  var mo = new MutationObserver(calc);
  document.querySelectorAll('[data-web]').forEach(function (el) { mo.observe(el, { childList: true, characterData: true, subtree: true }); });
  calc();
})();
