/* Local-currency prices. No network calls: country comes from navigator.languages, then the time zone. Default USD. Nov 5 (audit W-030): keep locale guess; currency picker must show in the first screen of every price block. */
if (window.MesoGymPrices) {} else (function(){
var P={USD:['$',14,80,34,200],GBP:['£',10,60,25,150],AUD:['A$',20,115,48,290],CAD:['C$',19,113,47,285],NZD:['NZ$',24,145,59,360]};
/* Website prices (app.mesogym.com/subscribe): Individual m/y, Family m/y, PT from. Keep in sync with functions/src/plans.ts in the app repo. */
var W={"USD":[12,72,30,180,35],"GBP":[9,54,23,135,25],"AUD":[18,103,43,261,50],"CAD":[17,101,42,256,48],"NZD":[21,130,53,324,60]},WK={im:0,iy:1,fm:2,fy:3,pt:4};
var PT={"USD":{"pt_starter":[35,210],"pt_pro":[67,403],"pt_studio":[126,756],"small_gym":[251,1506],"large_gym":[363,2178],"corporate":[489,2934],"corporate_site":[244,1464]},"GBP":{"pt_starter":[25,150],"pt_pro":[48,288],"pt_studio":[90,540],"small_gym":[180,1080],"large_gym":[260,1560],"corporate":[350,2100],"corporate_site":[175,1050]},"AUD":{"pt_starter":[50,300],"pt_pro":[96,576],"pt_studio":[180,1081],"small_gym":[360,2160],"large_gym":[520,3120],"corporate":[700,4200],"corporate_site":[350,2100]},"CAD":{"pt_starter":[48,285],"pt_pro":[91,547],"pt_studio":[171,1026],"small_gym":[341,2046],"large_gym":[493,2958],"corporate":[664,3984],"corporate_site":[332,1992]},"NZD":{"pt_starter":[60,360],"pt_pro":[115,692],"pt_studio":[216,1297],"small_gym":[431,2586],"large_gym":[623,3738],"corporate":[839,5034],"corporate_site":[419,2514]}};
/* Jan 1 2027: these yearly in-app prices differ between Google Play and the App Store. P holds the lower Google Play price. */
var STORE_VARIES={CAD:['py','fy'],AUD:['py'],NZD:['py','fy']};
/* App Store yearly prices where the stores differ. Direct comparisons show both store prices without "from". */
var APPLE_PRICES={CAD:{py:119,fy:289},AUD:{py:119},NZD:{py:149,fy:369}};
function varies(cur,k){return !!STORE_VARIES[cur]&&STORE_VARIES[cur].indexOf(k)>=0}
function startsPriceLine(el){
  var n=el;
  while(n&&n.nodeType===1){
    var parent=n.parentElement;
    var display=window.getComputedStyle?getComputedStyle(n).display:'inline';
    var parentDisplay=parent&&window.getComputedStyle?getComputedStyle(parent).display:'';
    if(/(^|-)(flex|grid)$/.test(parentDisplay))return true;
    if(display!=='inline'&&display!=='contents'&&display!=='none')return true;
    if(/^(P|DIV|TD|TH|LI|DD|DT|H[1-6])$/.test(n.tagName))return true;
    for(var prev=n.previousSibling;prev;prev=prev.previousSibling){
      if(prev.nodeType===3&&prev.textContent.trim())return false;
      if(prev.nodeType===1){
        if(prev.tagName==='BR')return true;
        if(prev.tagName.toLowerCase()==='svg'||prev.getAttribute('aria-hidden')==='true')continue;
        if(prev.textContent.trim())return false;
      }
    }
    n=parent;
  }
  return true;
}
var K={pm:1,py:2,fm:3,fy:4},C={US:'USD',GB:'GBP',UK:'GBP',AU:'AUD',CA:'CAD',NZ:'NZD'};
var CA=['Toronto','Vancouver','Edmonton','Winnipeg','Halifax','Regina','St_Johns'];
/* Competitor prices per currency, from each app's App Store listing (checked 29 Oct 2026). [monthly, yearly]; null = not verified. Missing currency = not verified: [data-comp-block] hides, [data-comp-none] shows. */
/* Nov 26 2026: rn Runna (runna.com/pricing, support.runna.com UK), pl Peloton App+ and plo App One (Peloton support), tr TrainerRoad (trainerroad.com/pricing), tz Trainerize Pro 5, Pro 50, Studio Plus (trainerize.com/pricing), tc TrueCoach Starter, Standard, Pro billed annually (truecoach.co/pricing), ef Everfit Pro 5, Pro 20, Studio 50 (everfit.io/pricing). */
var CP={rp:{USD:[34.99,299.99],GBP:[34.99,299.99],AUD:[59.99,499.99],CAD:[49.99,399.99],NZD:[59.99,499.99]},ap:{USD:[12.99,79.99],GBP:[null,69.99],AUD:[19.99,119.99],CAD:[16.99,99.99],NZD:[19.99,129.99]},ms:{USD:[19,171]},msp:{USD:[29,259]},rn:{USD:[19.99,119.99],GBP:[17.99,109.99]},pl:{USD:[28.99,289]},plo:{USD:[12.99]},tr:{USD:[21.99,209.99]},tz:{USD:[25,135,248]},tc:{USD:[26.34,57.99,136.99]},ef:{USD:[19,49,105]}};
/* Nov 2 2026: whole-number prices show without pence (q35/t88). */
function money(n){return n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function fm(n){return n%1?n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):String(n)}
function detect(){
  var L=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];
  for(var i=0;i<L.length;i++){var m=/^[a-z]{2,3}(?:-[A-Za-z]{4})?-([A-Za-z]{2})\b/.exec(L[i]||'');if(m){var c=m[1].toUpperCase();return C[c]||(i===0?'USD':null)||'USD';}}
  var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  if(tz==='Europe/London')return'GBP';if(tz==='Pacific/Auckland')return'NZD';if(tz.indexOf('Australia/')===0)return'AUD';
  if(tz.indexOf('America/')===0)return CA.indexOf(tz.slice(8))>=0?'CAD':'USD';
  return'USD';}
/* Nov 27 2026: key renamed from mesolab-currency; an old saved choice is moved across once. */
function get(){try{var s=localStorage.getItem('mesogym-currency');if(!s){s=localStorage.getItem('mesolab-currency');if(s){localStorage.setItem('mesogym-currency',s);localStorage.removeItem('mesolab-currency')}}if(P[s])return s}catch(e){}return detect();}
function apply(cur){var p=P[cur];
  document.querySelectorAll('[data-price-connector]').forEach(function(el){
    var price=el.nextElementSibling;
    var k=price&&price.getAttribute('data-price');
    el.textContent=k&&varies(cur,k)?', ':' for ';
  });
  document.querySelectorAll('[data-price]').forEach(function(el){
    var k=el.getAttribute('data-price'),prefix=varies(cur,k)?(startsPriceLine(el)?'From\u00a0':'from\u00a0'):'',value=p[0]+money(p[K[k]]);
    /* Keep "from" readable before a struck-through app price. */
    if(el.hasAttribute('data-price-compare')){
      var stores=el.nextElementSibling;
      if(stores&&!stores.hasAttribute('data-price-stores'))stores=null;
      if(stores){
        var original=stores.hasAttribute('data-price-original')?stores.getAttribute('data-price-original'):null;
        if(original===null){original=stores.textContent;stores.setAttribute('data-price-original',original);}
      }
      if(varies(cur,k)){
        var apple=p[0]+money(APPLE_PRICES[cur][k]);
        if(stores){
          el.textContent=value;
          stores.textContent=original+' on Google Play and '+apple+' on the App Store';
        }else el.textContent=value+' on Google Play and '+apple+' on the App Store';
      }else{
        el.textContent=value;
        if(stores)stores.textContent=original;
      }
      if(stores&&stores.hasAttribute('data-price-stores-comma')){
        var join=stores.nextElementSibling;
        if(join)join.textContent=varies(cur,k)?', and ':' and ';
      }
    }else if(el.tagName==='S'&&el.parentNode){
      var prev=el.previousSibling;
      if(prev&&prev.nodeType===1&&prev.getAttribute('data-price-prefix')!==null)el.parentNode.removeChild(prev);
      el.textContent=value;
      if(prefix){var span=document.createElement('span');span.setAttribute('data-price-prefix','');span.textContent=prefix;el.parentNode.insertBefore(span,el);}
    }else el.textContent=prefix+value;
  });
  document.querySelectorAll('[data-web]').forEach(function(el){el.textContent=p[0]+money(W[cur][WK[el.getAttribute('data-web')]])});
  document.querySelectorAll('[data-save]').forEach(function(el){var k=el.getAttribute('data-save'),w=W[cur][WK[k]],a=p[{im:1,iy:2,fm:3,fy:4}[k]];el.textContent='Save '+Math.floor(100*(1-w/a)+1e-9)+'%'});
  document.querySelectorAll('[data-pt]').forEach(function(el){var k=el.getAttribute('data-pt').split(':');el.textContent=p[0]+money(PT[cur][k[0]][+k[1]])});
  document.querySelectorAll('[data-comp]').forEach(function(el){var k=el.getAttribute('data-comp').split(':'),c=CP[k[0]][cur];el.textContent=c&&c[+k[1]]!=null?p[0]+fm(c[+k[1]]):(el.getAttribute('data-comp-alt')||'')});
  document.querySelectorAll('[data-comp-save]').forEach(function(el){var c=CP[el.getAttribute('data-comp-save')][cur];el.textContent=c?p[0]+fm(Math.round(c[1]-p[2])):(el.getAttribute('data-comp-alt')||'')});
  document.querySelectorAll('[data-comp-block]').forEach(function(el){el.hidden=!CP[el.getAttribute('data-comp-block')][cur]});
  document.querySelectorAll('[data-comp-none]').forEach(function(el){el.hidden=!!CP[el.getAttribute('data-comp-none')][cur]});
  document.querySelectorAll('[data-sub-link]').forEach(function(a){var pl=a.getAttribute('data-plan');document.documentElement.setAttribute('data-currency',cur);a.href='https://app.mesogym.com/subscribe?cur='+cur+(pl?'&plan='+pl:'')});
  document.querySelectorAll('[data-cur]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-cur')===cur)});
  /* Nov 26 2026 (owner t6195u/t6196u): every price mention follows the browser. Symbol, code, coach-tier symbol, and GBP-only amounts (no real price in other currencies yet). */
  document.querySelectorAll('[data-sym]').forEach(function(el){el.textContent=p[0]});
  document.querySelectorAll('[data-cur-code]').forEach(function(el){el.textContent=cur});
  document.querySelectorAll('[data-coach-sym]').forEach(function(el){el.textContent=cur==='GBP'?'£':'$'});
  document.querySelectorAll('[data-show-cur]').forEach(function(el){el.hidden=el.getAttribute('data-show-cur').split(',').indexOf(cur)<0});
  document.querySelectorAll('[data-hide-cur]').forEach(function(el){el.hidden=el.getAttribute('data-hide-cur').split(',').indexOf(cur)>=0});
  document.documentElement.setAttribute('data-currency',cur);}
document.querySelectorAll('[data-cur]').forEach(function(b){b.addEventListener('click',function(){var c=b.getAttribute('data-cur');try{localStorage.setItem('mesogym-currency',c)}catch(e){}apply(c)})});

function snapshot(cur){
  cur=P[cur]?cur:get();
  var p=P[cur],w=W[cur],pt=PT[cur];
  return {
    currency:cur,
    symbol:p[0],
    store:{individualMonthly:p[1],individualYearly:p[2],familyMonthly:p[3],familyYearly:p[4]},
    storeVaries:{individualYearly:varies(cur,'py'),familyYearly:varies(cur,'fy')},
    website:{individualMonthly:w[0],individualYearly:w[1],familyMonthly:w[2],familyYearly:w[3],trainerFrom:w[4]},
    trainer:{
      pt_starter:{monthly:pt.pt_starter[0],yearly:pt.pt_starter[1]},
      pt_pro:{monthly:pt.pt_pro[0],yearly:pt.pt_pro[1]},
      pt_studio:{monthly:pt.pt_studio[0],yearly:pt.pt_studio[1]},
      small_gym:{monthly:pt.small_gym[0],yearly:pt.small_gym[1]},
      large_gym:{monthly:pt.large_gym[0],yearly:pt.large_gym[1]},
      corporate:{monthly:pt.corporate[0],yearly:pt.corporate[1]},
      corporate_site:{monthly:pt.corporate_site[0],yearly:pt.corporate_site[1]}
    },
    competitor:{rp:CP.rp[cur]||null}
  };
}
function format(n,cur){cur=P[cur]?cur:get();return P[cur][0]+money(n)}
window.MesoGymPrices={get:get,detect:detect,apply:apply,money:money,format:format,snapshot:snapshot,currencies:Object.keys(P)};
apply(get());
})();
