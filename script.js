(function(){
  function getSpec(card,key){
    var all=card.querySelectorAll('.csp');
    for(var i=0;i<all.length;i++){
      var k=all[i].querySelector('.csp-k');
      var v=all[i].querySelector('.csp-v');
      if(k&&k.textContent.trim()===key&&v)return v.textContent.trim();
    }
    return '';
  }
  function getPrice(card){
    var el=card.querySelector('.car-price');
    if(!el)return 0;
    var t=el.textContent.replace(/[₹,\s]/g,'');
    var n=parseFloat(t.replace('L',''))*100000;
    return isNaN(n)?0:n;
  }
  function getYear(card){
    return parseInt(getSpec(card,'Year'))||0;
  }
  function getKilometers Driven(card){
    var t=getSpec(card,'Kilometers Driven').replace(/[^0-9]/g,'');
    return parseInt(t)||999999;
  }
  function isAuto(card){
    var name=(card.querySelector('.car-name')||{}).textContent||'';
    return /\bAT\b|automatic/i.test(name);
  }
  function updateCount(visible,total){
    var el=document.getElementById('inv-filter-count');
    if(el)el.textContent=visible===total?'Showing all '+total+' cars':'Showing '+visible+' of '+total+' cars';
  }
  window.applyInvFilters=function(){
    var grid=document.querySelector('.car-grid');
    if(!grid)return;
    var fuel=document.getElementById('inv-fuel').value;
    var price=document.getElementById('inv-price').value;
    var trans=document.getElementById('inv-trans').value;
    var sort=document.getElementById('inv-sort').value;
    var cards=Array.from(grid.querySelectorAll('.car-card'));
    var visible=0;
    cards.forEach(function(c){
      var show=true;
      if(fuel!=='all'&&getSpec(c,'Fuel').toLowerCase()!==fuel.toLowerCase())show=false;
      if(price!=='all'){
        var p=getPrice(c);
        if(price==='u5'&&p>=500000)show=false;
        else if(price==='5-10'&&(p<500000||p>=1000000))show=false;
        else if(price==='10-20'&&(p<1000000||p>=2000000))show=false;
        else if(price==='a20'&&p<2000000)show=false;
      }
      if(trans!=='all'){
        var a=isAuto(c);
        if(trans==='auto'&&!a)show=false;
        if(trans==='manual'&&a)show=false;
      }
      c.style.display=show?'':'none';
      if(show)visible++;
    });
    var shown=cards.filter(function(c){return c.style.display!=='none';});
    if(sort==='default'){
      shown.sort(function(a,b){
        var ta=parseInt(a.dataset.addedTs||'0');
        var tb=parseInt(b.dataset.addedTs||'0');
        return tb-ta;
      });
      shown.forEach(function(c){grid.appendChild(c);});
    }else{
      shown.sort(function(a,b){
        if(sort==='price-asc')return getPrice(a)-getPrice(b);
        if(sort==='price-desc')return getPrice(b)-getPrice(a);
        if(sort==='year-desc')return getYear(b)-getYear(a);
        if(sort==='mileage-asc')return getKilometersDriven(a)-getKilometersDriven(b);
        return 0;
      });
      shown.forEach(function(c){grid.appendChild(c);});
    }
    updateCount(visible,cards.length);
    /* ── Empty state ── */
    var emptyEl=document.getElementById('inv-empty-state');
    if(visible===0){
      if(!emptyEl){
        emptyEl=document.createElement('div');
        emptyEl.id='inv-empty-state';
        emptyEl.style.cssText='grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 24px;text-align:center;';
        emptyEl.innerHTML=
          '<div style="width:72px;height:72px;background:rgba(43,79,216,.08);border-radius:50%;display:flex;align-items:center;justify-content:center;margin-bottom:20px;">'
          +'<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2b4fd8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div>'
          +'<div style="font-size:18px;font-weight:800;color:#0e1525;margin-bottom:8px;">No cars match your filters</div>'
          +'<div style="font-size:14px;color:#64748b;max-width:320px;line-height:1.6;">Try adjusting or clearing the filters to see available inventory.</div>'
          +'<button onclick="document.getElementById(\'inv-clear-btn\').click()" style="margin-top:20px;padding:10px 24px;background:#2b4fd8;color:#fff;border:none;border-radius:10px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;transition:background .2s;" onmouseover="this.style.background=\'#3d62f5\'" onmouseout="this.style.background=\'#2b4fd8\'">Clear Filters</button>';
        grid.appendChild(emptyEl);
      } else {
        emptyEl.style.display='flex';
      }
    } else if(emptyEl){
      emptyEl.style.display='none';
    }
  };
  window.clearInvFilters=function(){
    ['inv-fuel','inv-price','inv-trans','inv-sort'].forEach(function(id){
      var el=document.getElementById(id);if(el)el.value=el.options[0].value;
    });
    window.applyInvFilters();
  };
  /* init sold-out overlays and move sold-out to bottom */
  window.initSoldOut=function initSoldOut(){
    var grid=document.querySelector('.car-grid');
    if(!grid)return;
    grid.querySelectorAll('.car-card.sold-out').forEach(function(card){
      /* Add overlay badge if not already present */
      var img=card.querySelector('.car-img');
      if(img&&!img.querySelector('.sold-out-overlay')){
        var ov=document.createElement('div');ov.className='sold-out-overlay';
        var badge=document.createElement('div');badge.className='sold-out-badge';badge.textContent='SOLD';
        ov.appendChild(badge);img.appendChild(ov);
      }
      /* Replace price with SOLD text */
      var footer=card.querySelector('.car-footer');
      if(footer&&!footer.querySelector('.sold-text')){
        var st=document.createElement('div');st.className='sold-text';st.textContent='SOLD';
        footer.insertBefore(st,footer.firstChild);
      }
      /* Move to bottom */
      grid.appendChild(card);
    });
  }
  /* init count on load */
  window.addEventListener('load',function(){
    window.initSoldOut();
    window.applyInvFilters();
    var grid=document.querySelector('.car-grid');
    if(grid){var n=grid.querySelectorAll('.car-card:not([style*="display: none"])').length;updateCount(n,grid.querySelectorAll('.car-card').length);}
  });
})();

/* ══════════════════════════════════════════════ */

function submitDealForm(){
          var name=document.getElementById('deal-name').value.trim();
          var phone=document.getElementById('deal-phone').value.trim();
          var email=document.getElementById('deal-email').value.trim();
          if(!name||!phone){alert('Please enter your name and phone number.');return;}
          var btn=document.getElementById('deal-btn');
          btn.textContent='Sending…';btn.disabled=true;btn.style.opacity='.7';
          var loan=(document.getElementById('emi-amount')||{}).value||'';
          var rate=(document.getElementById('emi-rate')||{}).value||'';
          var tenure=(document.getElementById('emi-tenure')||{}).value||'';
          var emi=(document.getElementById('emi-value')||{}).textContent||'';
          fetch('https://script.google.com/macros/s/AKfycbzzFDNnqmAptPxPVJVnPNCBjICHGmdzdE6MGMo4xTTChH4oJ0wPxULn5Rk_hnexcrQ1iA/exec',{
            method:'POST',
            body:JSON.stringify({
              name:name,phone:phone,email:email,
              interest:'EMI Callback Request',
              message:'Loan Amount: ₹'+loan+' | Rate: '+rate+'% | Tenure: '+tenure+' months | EMI: '+emi
            })
          })
          .then(function(){
            btn.textContent='Callback Requested ✓';btn.style.background='#10b981';btn.style.opacity='1';
            document.getElementById('deal-name').value='';
            document.getElementById('deal-phone').value='';
            document.getElementById('deal-email').value='';
            setTimeout(function(){btn.textContent='Request Callback';btn.style.background='';btn.disabled=false;},4000);
          })
          .catch(function(){
            btn.textContent='❌ Failed — Try Again';btn.style.background='#dc2626';btn.style.opacity='1';
            setTimeout(function(){btn.textContent='Request Callback';btn.style.background='';btn.disabled=false;},4000);
          });
        }

/* ══════════════════════════════════════════════ */

function submitContactForm(e){
        e.preventDefault();
        var btn=document.getElementById('cf-btn');
        btn.textContent='Sending…';btn.disabled=true;btn.style.opacity='.7';
        var payload={
          name:document.getElementById('cf-name').value.trim(),
          phone:document.getElementById('cf-phone').value.trim(),
          email:document.getElementById('cf-email').value.trim(),
          interest:document.getElementById('cf-interest').value,
          message:document.getElementById('cf-message').value.trim()
        };
        fetch('https://script.google.com/macros/s/AKfycbzzFDNnqmAptPxPVJVnPNCBjICHGmdzdE6MGMo4xTTChH4oJ0wPxULn5Rk_hnexcrQ1iA/exec',{
          method:'POST',
          body:JSON.stringify(payload)
        })
        .then(function(r){return r.json();})
        .then(function(res){
          btn.textContent='✅ Message Sent!';btn.style.background='#10b981';btn.style.opacity='1';
          document.getElementById('contact-form').reset();
          setTimeout(function(){btn.textContent='Send Message';btn.style.background='';btn.disabled=false;},4000);
        })
        .catch(function(){
          btn.textContent='❌ Failed — Try Again';btn.style.background='#dc2626';btn.style.opacity='1';
          setTimeout(function(){btn.textContent='Send Message';btn.style.background='';btn.disabled=false;},4000);
        });
      }

/* ══════════════════════════════════════════════ */

function toggleFaq(btn){
  var body=btn.nextElementSibling;
  var icon=btn.querySelector('.faq-icon');
  var item=btn.parentElement;
  var isOpen=body.style.display==='block';
  /* close all */
  document.querySelectorAll('.faq-body').forEach(function(b){b.style.display='none';});
  document.querySelectorAll('.faq-icon').forEach(function(i){i.textContent='+';i.style.transform='';});
  document.querySelectorAll('.faq-item').forEach(function(it){it.style.borderColor='var(--border)';});
  if(!isOpen){
    body.style.display='block';
    icon.textContent='−';
    icon.style.transform='rotate(0deg)';
    item.style.borderColor='rgba(43,79,216,.3)';
  }
}

/* ══════════════════════════════════════════════ */

window.addEventListener('scroll',()=>{
  document.getElementById('nav').classList.toggle('scrolled',window.scrollY>10);
});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.08});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* ── HERO CAROUSEL ── */
(function(){
  function getSpecText(card,label){
    var items=card.querySelectorAll('.csp');
    for(var i=0;i<items.length;i++){
      var k=items[i].querySelector('.csp-k');
      var v=items[i].querySelector('.csp-v');
      if(k&&v&&k.textContent.toLowerCase()===label.toLowerCase())return v.textContent;
    }
    return '';
  }

  /* Mobile card (original glassmorphism style) */
  function buildMobileSlide(make,name,price,emi,year,mileage,fuel,owners,badgeText,imgHTML,idx){
    return '<div class="hero-car-card" style="width:100%;box-sizing:border-box;">'+
      '<div class="hcc-label"><div class="hcc-badge">'+badgeText+'</div></div>'+
      '<div class="hcc-img" style="margin-bottom:20px;">'+imgHTML+'</div>'+
      '<div class="hcc-info">'+
        '<div><div class="hcc-make">'+make+'</div><div class="hcc-name">'+name+'</div></div>'+
        '<div class="hcc-price"><div class="hcc-amount">'+price+'</div>'+(emi?'<div class="hcc-emi">EMI '+emi+'</div>':'')+'</div>'+
      '</div>'+
      '<div class="hcc-specs">'+
        (year?'<div class="hcc-spec"><span class="hcc-spec-v">'+year+'</span><span class="hcc-spec-k">Year</span></div>':'')+
        (mileage?'<div class="hcc-spec"><span class="hcc-spec-v">'+mileage+'</span><span class="hcc-spec-k">KM</span></div>':'')+
        (fuel?'<div class="hcc-spec"><span class="hcc-spec-v">'+fuel+'</span><span class="hcc-spec-k">Fuel</span></div>':'')+
        (owners?'<div class="hcc-spec"><span class="hcc-spec-v">'+owners+'</span><span class="hcc-spec-k">Owner</span></div>':'')+
      '</div>'+
      '<button class="hcc-cta" data-car-id="'+idx+'">View Full Details &#8594;</button>'+
    '</div>';
  }

  /* Desktop card (clean white professional card) */
  function buildDesktopSlide(make,name,price,emi,year,mileage,fuel,owners,badgeText,imgSrc,idx){
    var imgInner=imgSrc
      ?'<img src="'+imgSrc+'" alt="'+make+' '+name+'" style="width:100%;height:100%;object-fit:cover;display:block;">'
      :'<div class="hcp-img-ph"><svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#93a3c8" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="8" width="22" height="10" rx="3"/><path d="M5 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2"/><circle cx="7.5" cy="13" r="1.5" fill="#93a3c8" stroke="none"/><circle cx="16.5" cy="13" r="1.5" fill="#93a3c8" stroke="none"/></svg></div>';
    return '<div class="hcp-card">'+
      '<div class="hcp-img">'+imgInner+'<div class="hcp-badge">'+badgeText+'</div></div>'+
      '<div class="hcp-body">'+
        '<div class="hcp-make">'+make+'</div>'+
        '<div class="hcp-name">'+name+'</div>'+
        '<div class="hcp-pills">'+
          (year?'<span class="hcp-pill">'+year+'</span>':'')+
          (mileage?'<span class="hcp-pill">'+mileage+'</span>':'')+
          (fuel?'<span class="hcp-pill">'+fuel+'</span>':'')+
          (owners?'<span class="hcp-pill">'+owners+'</span>':'')+
        '</div>'+
        '<div class="hcp-footer">'+
          '<div><div class="hcp-price">'+price+'</div>'+(emi?'<div class="hcp-emi">EMI '+emi+'</div>':'')+'</div>'+
          '<button class="hcp-btn" data-car-id="'+idx+'">Details &#8594;</button>'+
        '</div>'+
      '</div>'+
    '</div>';
  }

  function buildHeroCarousel(){
    var track=document.getElementById('hc-track');
    var dotsWrap=document.getElementById('hc-dots');
    if(!track||!dotsWrap)return;
    /* Prefer user-selected cars (data-in-hero="1"); fall back to first 5 */
    var picked=Array.from(document.querySelectorAll('.car-card[data-in-hero="1"]:not(.sold-out)'));
    var cars=picked.length?picked.slice(0,5):Array.from(document.querySelectorAll('.car-card:not(.sold-out)')).slice(0,5);
    if(!cars.length)return;
    track.innerHTML='';dotsWrap.innerHTML='';

    /* Collect slide data */
    var slides=[];
    cars.forEach(function(card,idx){
      var make=(card.querySelector('.car-make')||{}).textContent||'';
      var name=(card.querySelector('.car-name')||{}).textContent||'';
      var price=(card.querySelector('.car-price')||{}).textContent||'—';
      var emi=((card.querySelector('.car-emi')||{}).textContent||'').replace(/^EMI\s*/i,'');
      var year=getSpecText(card,'Year');
      var mileage=getSpecText(card,'Kilometers Driven');
      var fuel=getSpecText(card,'Fuel');
      var owners=getSpecText(card,'Owners')||getSpecText(card,'Trans');
      var badgeText=((card.querySelector('.car-badge')||{}).textContent||'New Arrival').trim();
      var photos=[];
      try{photos=JSON.parse(((card.querySelector('.car-img')||{}).dataset.photos)||'[]');}catch(e){}
      var realImg=card.querySelector('.car-real-img');
      var photoSrc=(realImg&&realImg.src&&!realImg.src.endsWith('/'))?realImg.src:(photos[0]||'');
      var imgHTML=photoSrc
        ?'<img src="'+photoSrc+'" alt="'+make+' '+name+'" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:12px;">'
        :'<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;opacity:.18;font-size:44px;">&#x1F697;</div>';
      var carId=card.getAttribute('data-car-id');
      slides.push({make:make,name:name,price:price,emi:emi,year:year,mileage:mileage,fuel:fuel,owners:owners,badge:badgeText,imgHTML:imgHTML,photoSrc:photoSrc,idx:carId,card:card});
    });

    /* ── Single-card carousel (same behaviour on all screen sizes) ── */
    {
      var current=0;var autoTimer;
      slides.forEach(function(s,idx){
        var slide=document.createElement('div');
        slide.className='hc-slide';
        slide.innerHTML=buildMobileSlide(s.make,s.name,s.price,s.emi,s.year,s.mileage,s.fuel,s.owners,s.badge,s.imgHTML,s.idx);
        slide.querySelector('.hcc-cta').addEventListener('click',function(){
          var b=s.card.querySelector('.car-cta');if(b)b.click();
        });
        track.appendChild(slide);

        var dot=document.createElement('div');
        dot.className='hc-dot';
        dot.style.cssText='height:8px;border-radius:4px;cursor:pointer;transition:width .3s,background .3s;'+(idx===0?'width:22px;background:rgba(255,255,255,.9);':'width:8px;background:rgba(255,255,255,.35);');
        (function(i){dot.addEventListener('click',function(){clearInterval(autoTimer);goTo(i);startAuto();});})(idx);
        dotsWrap.appendChild(dot);
      });

      function goTo(n){
        var next=((n%slides.length)+slides.length)%slides.length;
        var dist=Math.abs(next-current);
        var wrap=dist>1; /* wrapping last→first or first→last */
        if(wrap){
          /* instant jump, no animation */
          track.style.transition='none';
          track.style.transform='translateX('+(-(next*100))+'%)';
          track.offsetHeight; /* force reflow */
          track.style.transition='transform .7s linear';
        } else {
          track.style.transition='transform .7s linear';
          track.style.transform='translateX('+(-(next*100))+'%)';
        }
        current=next;
        dotsWrap.querySelectorAll('.hc-dot').forEach(function(d,i){
          d.style.background=i===current?'rgba(255,255,255,.9)':'rgba(255,255,255,.35)';
          d.style.width=i===current?'22px':'8px';
        });
      }
      function startAuto(){autoTimer=setInterval(function(){goTo(current+1);},4500);}
      startAuto();
      document.getElementById('hc-prev').addEventListener('click',function(){clearInterval(autoTimer);goTo(current-1);startAuto();});
      document.getElementById('hc-next').addEventListener('click',function(){clearInterval(autoTimer);goTo(current+1);startAuto();});
      var carousel=document.getElementById('hero-carousel');
      carousel.addEventListener('mouseenter',function(){clearInterval(autoTimer);});
      carousel.addEventListener('mouseleave',startAuto);
    }
  }

  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',buildHeroCarousel);}
  else{buildHeroCarousel();}
  window._rebuildHeroCarousel=buildHeroCarousel;
})();

/* ══════════════════════════════════════════════ */

var _taRating=5;
function setTaRating(v){
  _taRating=v;
  document.querySelectorAll('#ta-rating span').forEach(function(s){
    s.style.opacity=parseInt(s.dataset.v)<=v?'1':'.3';
    s.style.color=parseInt(s.dataset.v)<=v?'var(--orange)':'';
  });
}
setTaRating(5);
function addTestimonial(){
  var name=document.getElementById('ta-name').value.trim();
  var text=document.getElementById('ta-text').value.trim();
  var carSel=document.getElementById('ta-car');
  var carLabel=carSel.options[carSel.selectedIndex]?carSel.options[carSel.selectedIndex].text:'';
  var carCardId=carSel.value;
  var photo=document.getElementById('ta-photo').value.trim();
  if(!name||!text){alert('Please fill in customer name and review text.');return;}
  if(!carCardId){alert('Please select the car this customer purchased.');return;}
  var stars='★'.repeat(_taRating)+'☆'.repeat(5-_taRating);
  var photoHTML=photo?'<img src="'+photo+'" alt="'+name+'">':'👤';
  var card=document.createElement('div');
  card.className='testi-card';
  card.innerHTML='<div class="testi-left"><div class="testi-head"><div class="testi-stars" style="color:var(--orange)">'+stars+'</div><div class="testi-quote-mark">"</div></div><p class="testi-text">'+text+'</p><div class="testi-author"><div><div class="testi-name">'+name+'</div><div class="testi-sub">'+carLabel+'</div></div></div></div><div class="testi-photo">'+photoHTML+'</div>';
  var track=document.getElementById('testi-track');
  if(track){
    var half=Math.floor(track.children.length/2);
    track.insertBefore(card,track.children[half]);
    var cardClone=card.cloneNode(true);
    track.appendChild(cardClone);
  }
  /* Auto-mark the car as sold */
  var targetCard=document.querySelector('.car-card[data-car-id="'+carCardId+'"]');
  if(targetCard&&!targetCard.classList.contains('sold-out')){
    targetCard.classList.add('sold-out');
    if(typeof initSoldOut==='function')initSoldOut();
    /* sync the sold button state if that card is currently open in the detail panel */
    var soldBtn=document.getElementById('cd-sold-toggle');
    if(soldBtn&&window._editingCard===targetCard){
      soldBtn.textContent='✓ Marked Sold';
      soldBtn.style.background='rgba(220,38,38,.15)';
      soldBtn.style.borderColor='rgba(220,38,38,.4)';
      soldBtn.style.color='#dc2626';
    }
    /* Remove from dropdown so it can't be selected again */
    carSel.remove(carSel.selectedIndex);
  }
  document.getElementById('testi-admin-modal').style.display='none';
  document.getElementById('ta-name').value='';
  document.getElementById('ta-text').value='';
  document.getElementById('ta-photo').value='';
  document.getElementById('ta-photo-preview').style.display='none';
  setTaRating(5);
}
/* Populate car dropdown from inventory (non-sold cars only) */
function populateCarDropdown(){
  var sel=document.getElementById('ta-car');
  if(!sel)return;
  sel.innerHTML='<option value="">— Select a car from inventory —</option>';
  document.querySelectorAll('.car-card:not(.sold-out)').forEach(function(card){
    var id=card.getAttribute('data-car-id');
    var make=(card.querySelector('.car-make')||{}).textContent||'';
    var name=(card.querySelector('.car-name')||{}).textContent||'';
    if(!id||!name)return;
    var opt=document.createElement('option');
    opt.value=id;
    opt.textContent=make+' '+name;
    sel.appendChild(opt);
  });
}
/* Wire the Add Review button */
document.addEventListener('DOMContentLoaded',function(){
  var btn=document.getElementById('add-testimonial-btn');
  if(btn)btn.addEventListener('click',function(){
    populateCarDropdown();
    document.getElementById('testi-admin-modal').style.display='flex';
  });
});

/* ══════════════════════════════════════════════ */

(function(){
var CAR_DETAIL_MARKER='CD_SYSTEM_v1';

var defaults = [
  {
    "transmission": "Automatic",
    "engine": "1.5 Alpha Smart Hybrid",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "16 Inch Alloy Wheels",
      "Tyres 80%",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Push start button",
      "2 Keys Available",
      "Bluetooth",
      "USB",
      "AUX",
      "Android Auto",
      "Apple Car play",
      "Cruise Control",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.0 LXI CNG",
    "color": "Silver",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2  Airbags",
      "Leather Seats",
      "Seat Adjustment",
      "Tyres 70%",
      "14 Inch Mag Wheels",
      "Reverse Parking Sensors",
      "4 Power Windows",
      "Bluetooth",
      "USB",
      "AUX",
      "1 Key  Available"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 S (I DTEC)",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "7 Seater",
      "Seat Adjustment",
      "Central A/C",
      "Tyres 80%",
      "16 Inch Mag wheels",
      "Reverse  Parking Sensors",
      "Leather Seats"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "2.2 LX Hard Top",
    "color": "Black",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "4×4 FWD AT",
      "2 Airbags",
      "Tyres 80%",
      "18 Inch Alloy Wheels",
      "Leather Seats",
      "Seat Adjustment",
      "Touch Screen with Reverse Parking Camera and Sensors",
      "Apple Car play",
      "USB",
      "Android Auto",
      "Bluetooth",
      "2 Power Windows"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 SV I DTEC",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "94,000 kilometres Drive",
      "2 Airbags",
      "Tyres 80%",
      "Full Insurance",
      "16 Inch Mag Wheels",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Parking Sensors",
      "Cruise Control",
      "USB",
      "Bluetooth",
      "Power Side Mirrors",
      "4 Power Windows"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "Grand I10",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "14 Inch Mag Wheels",
      "Tyres 70%",
      "Reverse Camera and Parking Sensors",
      "Seat Adjustment",
      "Leather Seats"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.3 VDI SHVS",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "16 Inch Mag Wheels",
      "Tyres 80%",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Parking Sensors",
      "Key start button",
      "1 Key Available",
      "Bluetooth",
      "USB",
      "AUX",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "2.0 Longitude (O)",
    "color": "White  with Dual Tone",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "Tyres 70%",
      "18 Inch Alloy Wheels",
      "Leather Seats",
      "Power Seat Adjustment",
      "Push Start Button",
      "Android & Apple Car Play",
      "Bluetooth",
      "Touch Screen with reverse Camera & Parking Sencers",
      "Steering Controls"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "2.2 W11 FWD AT",
    "color": "White",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "8 Airbags",
      "Tyres 80%",
      "17 Inch Alloy Wheels",
      "Sunroof",
      "Leather Seats",
      "Power Steering",
      "Power Seat Adjustment",
      "Push Start Button",
      "Power Mirrors and Windows",
      "Touch Screen with",
      "Reverse Parking Sensors and Camera",
      "USB",
      "Bluetooth",
      "Apple Car Play",
      "Android Auto",
      "Cruise Control"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.2 XZA+ DCT",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Air bags",
      "Push Start Button",
      "Touch Screen with Reverse Parking Camera and Sensors",
      "Steering Adjustment",
      "Seat Adjustment",
      "Bluetooth",
      "USB",
      "15 Inch Alloy Wheel",
      "70% Tyres"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "5 STR (O) A/C",
    "color": "Sliver",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Air condition available. Exchange Available. Slightly negotiable. Finance Available.",
    "features": [
      "Tyres 75%",
      "2 Airbags",
      "13 Inch Mag wheels",
      "Manual Windows",
      "Music Player",
      "USB",
      "AUX",
      "Reverse Parking Sensors",
      "Leather Seats",
      "1 Key Available"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.3 Alpha SHVS",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable.",
    "features": [
      "2 Airbags",
      "Tyres 70%",
      "Cruise Control",
      "15 Inch Alloy wheels wheels",
      "Leather Seats",
      "Touch Screen with reverse",
      "Parking Camera and Parking Sensors",
      "Push Start button",
      "Seat Adjustment",
      "Power Steering",
      "USB",
      "Bluetooth",
      "AUX"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.0 RS",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "15 Inch Alloy Wheels",
      "Tyres 70%",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Touch Screen with",
      "Reverse Parking camera and Parking Sensors",
      "Push start button",
      "1 Key Available",
      "Bluetooth",
      "USB",
      "AUX",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.5 CRDI",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "6 Airbags",
      "Leather Seats",
      "18 Inch Alloy wheels",
      "80% Tyres",
      "Ventilated Seats",
      "Sunroof",
      "Boss Speakers 🔊",
      "Touch screen with reverse parking camera and Sensors",
      "Bluetooth",
      "USB",
      "Apple Car play",
      "Android Auto",
      "Wireless charging",
      "Power Seat Adjustment",
      "Power Steering",
      "Push Start Button",
      "360 Degree Camera"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 HTX  CRDI",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange 9,00,000 lakhs. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "Leather Seats",
      "Sunroof",
      "16 Inch Alloy wheels",
      "Tyres 80%",
      "Touch Screen with reverse Parking Sensors and Camera",
      "Bluetooth",
      "USB",
      "Apple Car Play",
      "Cruise Control",
      "Push Start Button",
      "Seat Adjustment"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.2 Delta",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "15 Inch Mag Wheels",
      "Tyres 70%",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Parking Sensors",
      "Key  start button",
      "1 Key Available",
      "Bluetooth",
      "USB",
      "AUX",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "2.2 W10 FWD",
    "color": "White",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "8 Airbags",
      "Tyres 80%",
      "17 Inch Alloy Wheels",
      "Sunroof",
      "Leather Seats",
      "Power Steering",
      "Seat Adjustment",
      "Push Start Button",
      "Power Mirrors and Windows",
      "Touch Screen with",
      "Reverse Parking Sensors and Camera",
      "USB",
      "Bluetooth",
      "Apple Car Play",
      "Android Auto",
      "Cruise Control"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "2.2 VX 4×2",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "7 Seater",
      "2 Airbags",
      "Seat Adjustment",
      "Leather Seats",
      "Steering Adjustment",
      "Tyres 70%",
      "2 Keys Available",
      "16 Inch Alloy Wheels"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.3 Zeta",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "15 Inch Alloy Wheels",
      "Tyres 70%",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Parking Sensors",
      "Key start button",
      "1 Key Available",
      "Bluetooth",
      "USB",
      "AUX",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "2.2 LX Hard Top",
    "color": "White",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "4×4 FWD MT",
      "2 Airbags",
      "Tyres 80%",
      "18 Inch Alloy Wheels",
      "Leather Seats",
      "Seat Adjustment",
      "Touch Screen with Reverse Parking Camera and Sensors",
      "Apple Car play",
      "USB",
      "Android Auto",
      "Bluetooth",
      "2 Power Windows"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 SX CRDI",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "Tyres 80%",
      "17 Inch Alloy wheels",
      "Leather Seats",
      "Paranomic sunroof",
      "Power Steering",
      "Seat Adjustment",
      "Reverse Camera and",
      "Parking Sensors",
      "Seat Adjustment",
      "Bluetooth",
      "Android Auto",
      "And Apply Car Play",
      "2 Keys Available"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 Prestige",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "7 Seater",
      "6 Airbags",
      "Tyres 80%",
      "17 Inch Alloys Wheels",
      "Leather Seats",
      "Power Steering",
      "Seat Adjustment",
      "Paranormal Sunroof",
      "Touch Screen with Reverse Parking Camera and Sensors",
      "Bluetooth",
      "USB",
      "Apple Car Play",
      "Cruise Control",
      "Central A/C",
      "Push Start Button"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.2 ZXI",
    "color": "Grey",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "1 Single Airbag",
      "Leather Seats",
      "Seat Adjustment",
      "Tyres 80%",
      "14 Inch Alloy Wheels",
      "Reverse Parking Sensors",
      "4 Power Windows",
      "Touch screen with reverse parking camera",
      "Bluetooth",
      "USB",
      "AUX",
      "1 Key  Available"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 LX Hard Top",
    "color": "Grey",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "4×2 RWD MT",
      "2 Airbags",
      "Tyres 80%",
      "18 Inch Alloy Wheels",
      "Leather Seats",
      "Seat Adjustment",
      "Touch Screen with Reverse Parking Camera and Sensors",
      "Apple Car play",
      "USB",
      "Android Auto",
      "Bluetooth",
      "2 Power Windows"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.5 XZA+",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "Dark Edition",
      "2 Airbags",
      "Push Start Button",
      "16 Inch Alloy wheels",
      "80% Tyres",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steering",
      "Bluetooth",
      "Apple Car Play",
      "Android Auto",
      "USB",
      "Touch Screen with reverse Parking Sensors and Camera",
      "Full Insurance Till",
      "24/06/2026"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.2 Delta",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "15 Inch Mag Wheels",
      "Tyres 70%",
      "Leather Seats",
      "Seat Adjustment",
      "Power Steerin",
      "Touch Screen with reverse Parking camera and",
      "Parking Sensors",
      "Key  start button",
      "2 Keys Available",
      "Bluetooth",
      "USB",
      "AUX",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.0 Visia Plus PH2",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "Tyres 95%",
      "15 Inch Mag Wheel",
      "Seat Adjustment",
      "Touch Screen with",
      "Parking sensors & Camera",
      "Bluetooth",
      "USB",
      "4 Power Windows",
      "2 Keys Available"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 SX(O) CRDI",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "6 Airbags",
      "Tyres 80%",
      "18 Inch Alloy wheels",
      "Leather Seats",
      "Paranomic sunroof",
      "Ventilated Seats",
      "Boss Speakers 🔊",
      "Power Steering",
      "Power Seat Adjustment",
      "Reverse Camera and",
      "Parking Sensors",
      "Seat Adjustment",
      "Bluetooth",
      "Android Auto",
      "And Apply Car Play"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.5 SX (AT) CRDI",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly negotiable. Finance Available.",
    "features": [
      "74,000 Kilometres drive",
      "2 Airbags",
      "Push Start Button",
      "Touch Screen with reverse Parking Sensors",
      "Power Steering and Steering Adjustment",
      "Leather Seats",
      "Seat Adjustment",
      "USB",
      "Bluetooth",
      "Apple Car Play",
      "Android Auto",
      "Power Mirrors and Windows",
      "Sunroof"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.2 XZA+ BS VI",
    "color": "Blue",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "Leather Seats",
      "Power Window",
      "15 Inch Alloy Wheels",
      "80% Tyres",
      "Reverse camera with Parking Sensors",
      "Bluetooth",
      "USB",
      "Apple Car Play",
      "Seat Adjustment",
      "Power Steering and Steering Adjustment",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 V (I DTEC)",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "7 Seater",
      "Seat Adjustment",
      "Central A/C",
      "Tyres 80%",
      "16 Inch Alloy wheels",
      "Reverse  Parking Sensors",
      "Leather Seats"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "Sigma 4",
    "color": "Black",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent Condition. Exchange Available. Slightly Negotiable. Finance Available.",
    "features": [
      "6 Airbags",
      "Leather Seats",
      "Ventilated Seats",
      "Crush Control",
      "Power Seat Adjustment",
      "Push Start Button",
      "Steering Controls",
      "Power Steering",
      "Touch Screen with",
      "Reverse Camera & Parking Sensors",
      "Bluetooth",
      "USB",
      "Apple Car Play",
      "Power Windows",
      "7 Seater",
      "Tyres 80%",
      "17 Inch Alloy Wheels"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.5 ZXI+ Smart Hybrid",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "16 Inch Alloy Wheels",
      "Tyres 80%",
      "Cruise Control",
      "Seat Adjustment",
      "Power Steering",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Push Start Button",
      "1 Key Available",
      "Bluetooth",
      "USB",
      "AUX",
      "Android Auto",
      "Apple Car Play",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.5 VXI",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "16 Inch Alloy Wheels",
      "Tyres 80%",
      "Seat Adjustment",
      "Power Steering",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Push Start Button",
      "1 Key Available",
      "Bluetooth",
      "USB",
      "AUX",
      "Android Auto",
      "Apple Car Play",
      "4 Power Windows",
      "Power Side Mirrors"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "1.5 CRDI Luxury+",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "6 Airbags",
      "Leather Seats",
      "16 Inch Alloy Wheels",
      "Tyres 70%",
      "Sunroof",
      "Ventilated Seats",
      "Seat Adjustment",
      "Power Steering",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Bluetooth",
      "USB",
      "AUX",
      "Apple Car Play",
      "Android Auto",
      "2 Keys Available"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "VXI+",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "Tyres 70%",
      "13 Inch Mag Wheels",
      "2 Power Windows",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Music Player",
      "USB",
      "AUX",
      "Leather Seats"
    ]
  },
  {
    "transmission": "Automatic",
    "engine": "2.2 XTA",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "8 Airbags",
      "Tyres 80%",
      "19 Inch Alloy Wheels",
      "Leather Seats",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Bluetooth",
      "USB",
      "AUX",
      "Seat Adjustment",
      "JBL Speakers"
    ]
  },
  {
    "transmission": "Manual",
    "engine": "1.6 CRDI SX",
    "color": "N/A",
    "regState": "N/A",
    "accidentFree": true,
    "serviceHistory": true,
    "desc": "Excellent condition. Exchange available. Slightly Negotiable. Finance Available.",
    "features": [
      "2 Airbags",
      "16 Inch Alloy Wheels",
      "Tyres 80%",
      "Leather Seats",
      "Seat Adjustment",
      "Cruise Control",
      "Touch Screen with Reverse Camera and Parking Sensors",
      "Power Steering",
      "Steering Adjustment",
      "Auto AC Climate Control",
      "Ventilated Seats"
    ]
  }
];

var carDB={};
var editingCard=null;
var isAddMode=false;
var currentPhotos=[];
var photoIdx=0;

/* ─── INIT: assign IDs, wire up ─── */
var grid=document.querySelector('.car-grid');
document.querySelectorAll('.car-card').forEach(function(card,i){
  card.dataset.carId=i;
  var photos=[];
  var realImg=card.querySelector('.car-real-img');
  if(realImg) photos.push(realImg.src);
  var cimg=card.querySelector('.car-img');
  try{var dp=(cimg&&cimg.dataset.photos)||card.dataset.photos;if(dp)photos=JSON.parse(dp);}catch(ex){}
  carDB[i]=Object.assign({photos:photos},defaults[i]||{transmission:'Automatic',engine:'N/A',color:'N/A',regState:'N/A',insurance:'Valid',warranty:'3 Months',accidentFree:true,serviceHistory:true,desc:'',features:[]});
});



/* ─── Wire Details buttons (delegation) ─── */
document.addEventListener('click',function(e){
  var btn=e.target.closest('.car-cta');
  if(!btn)return;
  var card=btn.closest('.car-card');
  if(card)openDetail(card);
});
/* ─── Hero "View Full Details" button ─── */
document.addEventListener('click',function(e){
  var btn=e.target.closest('.hcc-cta, .hcp-btn');
  if(!btn)return;
  e.stopPropagation();
  var cid=btn.getAttribute('data-car-id');
  var card=cid!=null?document.querySelector('.car-card[data-car-id="'+cid+'"]'):null;
  if(!card)card=document.querySelector('.car-card');
  if(card)openDetail(card);
});

/* ─── OPEN DETAIL ─── */
function openDetail(card){
  isAddMode=false;
  editingCard=card;
  window._editingCard=card;
  /* Update sold toggle state */
  var soldBtn=document.getElementById('cd-sold-toggle');
  if(soldBtn){
    var isSold=card.classList.contains('sold-out');
    soldBtn.textContent=isSold?'✓ Marked Sold':'Mark as Sold';
    soldBtn.style.background=isSold?'rgba(220,38,38,.15)':'';
    soldBtn.style.borderColor=isSold?'rgba(220,38,38,.4)':'';
    soldBtn.style.color=isSold?'#dc2626':'';
  }
  /* Update hero toggle state */
  var heroBtn=document.getElementById('cd-hero-toggle');
  if(heroBtn){
    var inHero=card.getAttribute('data-in-hero')==='1';
    heroBtn.textContent=inHero?'★ In Hero Carousel':'☆ Show in Hero';
    heroBtn.style.background=inHero?'rgba(247,107,28,.12)':'';
    heroBtn.style.borderColor=inHero?'rgba(247,107,28,.5)':'';
    heroBtn.style.color=inHero?'#f76b1c':'';
  }
  var id=parseInt(card.dataset.carId);
  var db=carDB[id]||{};
  var _ambar=document.getElementById('cd-add-mode-bar');if(_ambar)_ambar.classList.remove('visible');
  var _atgb=document.getElementById('cd-add-to-grid-btn');if(_atgb)_atgb.classList.remove('visible');

  /* Build photos array */
  var photos=db.photos||[];
  if(!photos.length){
    var ri=card.querySelector('.car-real-img');
    if(ri&&ri.src)photos=[ri.src];
  }
  currentPhotos=photos.slice();

  /* Populate gallery */
  photoIdx=0;
  renderGallery(card);

  /* Badge */
  var badgeEl=card.querySelector('.car-badge');
  var badgeTxt=badgeEl?badgeEl.textContent:'Featured';
  var badgeCls=badgeEl?badgeEl.className.replace('car-badge','').trim():'';
  document.getElementById('cd-badge-display').textContent=badgeTxt;
  document.getElementById('cd-badge-display').className='';
  if(badgeCls)document.getElementById('cd-badge-display').classList.add(badgeCls);
  document.getElementById('cd-badge-sel').value=badgeTxt.indexOf('Hot')>-1?'Hot Deal 🔥':badgeTxt;

  /* Make / Name */
  setText('cd-make-lbl',card.querySelector('.car-make'));
  setText('cd-car-name',card.querySelector('.car-name'));

  /* Price / EMI */
  setText('cd-price',card.querySelector('.car-price'));
  setText('cd-emi',card.querySelector('.car-emi'));

  /* Specs */
  var specs=card.querySelectorAll('.csp');
  var specData=[];
  specs.forEach(function(s){
    specData.push({k:q(s,'.csp-k'),v:q(s,'.csp-v')});
  });
  /* Extended specs from DB */
  specData.push({k:'Transmission',v:db.transmission||'–'});
  specData.push({k:'Engine',v:db.engine||'–'});
  specData.push({k:'Colour',v:db.color||'–'});
  specData.push({k:'Reg. State',v:db.regState||'–'});
  renderSpecs(specData);

  /* Description */
  document.getElementById('cd-desc').textContent=db.desc||'No description added yet.';

  /* Features */
  renderFeatures(db.features||[]);

  /* Highlights */
  renderHighlights(db);

  /* Show Set Hero button, highlight if already linked */
  var _heroBtn=document.getElementById('cd-set-hero-btn');
  if(_heroBtn){
    _heroBtn.style.display='flex';
    var _hcc=document.querySelector('.hero-car-card');
    var _linkedId=_hcc?(_hcc.dataset.linkedCarId||''):'';
    _heroBtn.textContent=_linkedId===card.dataset.carId?'⭐ Hero Car (linked)':'⭐ Set as Hero Car';
    _heroBtn.style.background=_linkedId===card.dataset.carId?'rgba(247,107,28,.22)':'rgba(247,107,28,.1)';
  }

  exitEditMode();
  showPanel();
}

/* ─── OPEN ADD MODE ─── */
function openAddMode(){
  isAddMode=true;
  editingCard=null;
  currentPhotos=[];photoIdx=0;
  renderGallery(null);
  document.getElementById('cd-add-mode-bar').classList.add('visible');
  document.getElementById('cd-add-to-grid-btn').classList.add('visible');
  document.getElementById('cd-badge-display').textContent='Featured';
  document.getElementById('cd-badge-display').className='';
  document.getElementById('cd-badge-sel').value='Featured';
  document.getElementById('cd-make-lbl').textContent='Make / Brand';
  document.getElementById('cd-car-name').textContent='Model Name';
  document.getElementById('cd-price').textContent='₹00.0L';
  document.getElementById('cd-emi').textContent='EMI from ₹0/mo';
  var blankSpecs=[
    {k:'Year',v:'2024'},{k:'Kilometers Driven',v:'0 km'},
    {k:'Fuel',v:'Petrol'},{k:'Owners',v:'1st Owner'},
    {k:'Transmission',v:'Automatic'},{k:'Engine',v:'2.0L'},
    {k:'Colour',v:'White'},{k:'Reg. State',v:'MH'}
  ];
  renderSpecs(blankSpecs);
  document.getElementById('cd-desc').textContent='Add a description for this car...';
  renderFeatures(['ABS','Airbags']);
  renderHighlights({accidentFree:true,serviceHistory:true,insurance:'Valid',warranty:'3 Months'});
  enterEditMode();
  showPanel();
}
window.openAddMode=openAddMode;

/* ─── GALLERY ─── */
function renderGallery(card){
  var inner=document.getElementById('cd-photo-inner');
  var thumbs=document.getElementById('cd-thumbs-inner');
  inner.innerHTML='';thumbs.innerHTML='';

  if(!currentPhotos.length){
    /* show SVG from card */
    var svgWrap=document.createElement('div');
    svgWrap.className='cd-svg-ph';
    if(card){
      var svgEl=card.querySelector('svg');
      if(svgEl)svgWrap.innerHTML=svgEl.outerHTML;
      else svgWrap.innerHTML='<div style="color:rgba(255,255,255,.3);font-size:48px">🚗</div>';
    }else{
      svgWrap.innerHTML='<div style="color:rgba(255,255,255,.3);font-size:64px">🚗</div>';
    }
    inner.appendChild(svgWrap);
    document.getElementById('cd-photo-count').textContent='No photos';
    /* thumb placeholder */
    var t=document.createElement('div');
    t.className='cd-thumb active';
    t.style.cssText='display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.3);font-size:20px';
    t.textContent='🚗';
    thumbs.appendChild(t);
  }else{
    showPhotoAt(photoIdx);
    var dragSrcIdx=null;
    currentPhotos.forEach(function(src,i){
      var t=document.createElement('div');
      t.className='cd-thumb'+(i===photoIdx?' active':'');
      t.dataset.idx=i;
      t.style.position='relative';
      t.draggable=true;
      var img=document.createElement('img');
      img.src=(typeof _cdpBlobURLMap!=='undefined'&&_cdpBlobURLMap[src]?_cdpBlobURLMap[src]:src);
      img.alt='';
      img.onerror=function(){
        this.style.display='none';
        var ph=document.createElement('div');
        ph.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#1e2d4a;gap:2px;padding:3px;';
        var ic=document.createElement('div');ic.style.cssText='font-size:13px;line-height:1;';ic.textContent='🖼';
        var nm=document.createElement('div');
        var parts=src.split('/');nm.textContent=parts[parts.length-1];
        nm.style.cssText='font-size:8px;color:rgba(255,255,255,.55);font-family:Outfit,sans-serif;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;width:100%;text-align:center;';
        ph.appendChild(ic);ph.appendChild(nm);
        t.appendChild(ph);
      };
      t.appendChild(img);
      t.addEventListener('click',function(){
        photoIdx=i;showPhotoAt(i);
        document.querySelectorAll('.cd-thumb').forEach(function(x){x.classList.remove('active');});
        t.classList.add('active');
      });
      /* drag-and-drop reorder */
      t.addEventListener('dragstart',function(e){
        dragSrcIdx=i;
        e.dataTransfer.effectAllowed='move';
        setTimeout(function(){t.style.opacity='.4';},0);
      });
      t.addEventListener('dragend',function(){
        t.style.opacity='';
        thumbs.querySelectorAll('.cd-thumb').forEach(function(x){x.classList.remove('drag-over');});
      });
      t.addEventListener('dragover',function(e){
        e.preventDefault();
        e.dataTransfer.dropEffect='move';
        thumbs.querySelectorAll('.cd-thumb').forEach(function(x){x.classList.remove('drag-over');});
        t.classList.add('drag-over');
      });
      t.addEventListener('dragleave',function(){t.classList.remove('drag-over');});
      t.addEventListener('drop',function(e){
        e.preventDefault();
        t.classList.remove('drag-over');
        if(dragSrcIdx===null||dragSrcIdx===i)return;
        var moved=currentPhotos.splice(dragSrcIdx,1)[0];
        currentPhotos.splice(i,0,moved);
        photoIdx=i;
        /* persist reorder immediately */
        if(editingCard){
          var cimg=editingCard.querySelector('.car-img');
          if(cimg){
            cimg.dataset.photos=JSON.stringify(currentPhotos);
            var cid=parseInt(editingCard.dataset.carId);
            if(window.carDB&&carDB[cid])carDB[cid].photos=currentPhotos.slice();
            var ri=cimg.querySelector('.car-real-img');
            if(ri)ri.src=currentPhotos[0];
          }
        }
        renderGallery(editingCard);
      });
      thumbs.appendChild(t);
    });
  }

  /* Prev/Next */
  document.getElementById('cd-prev').style.display=currentPhotos.length>1?'flex':'none';
  document.getElementById('cd-next').style.display=currentPhotos.length>1?'flex':'none';
}

function showPhotoAt(idx){
  if(!currentPhotos.length)return;
  idx=((idx%currentPhotos.length)+currentPhotos.length)%currentPhotos.length;
  photoIdx=idx;
  var inner=document.getElementById('cd-photo-inner');
  inner.innerHTML='';
  var img=document.createElement('img');
  img.src=(_cdpBlobURLMap[currentPhotos[idx]]||currentPhotos[idx]);img.alt='Car photo';
  img.style.cssText='width:100%;height:100%;object-fit:cover;';
  inner.appendChild(img);
  document.getElementById('cd-photo-count').textContent=(idx+1)+' / '+currentPhotos.length;
  document.querySelectorAll('.cd-thumb').forEach(function(t,i){
    t.classList.toggle('active',parseInt(t.dataset.idx)===idx);
  });
}

document.getElementById('cd-prev').addEventListener('click',function(){showPhotoAt(photoIdx-1);});
document.getElementById('cd-next').addEventListener('click',function(){showPhotoAt(photoIdx+1);});
(function(){
  var strip=document.getElementById('cd-thumb-strip');
  document.getElementById('cd-strip-prev').addEventListener('click',function(){strip.scrollBy({left:-220,behavior:'smooth'});});
  document.getElementById('cd-strip-next').addEventListener('click',function(){strip.scrollBy({left:220,behavior:'smooth'});});
})();
var _cdAddPhotoThumb=document.getElementById('cd-add-photo-thumb');
if(_cdAddPhotoThumb){_cdAddPhotoThumb.addEventListener('click',function(){
  _cdpPendingFiles=[];_cdpFolderPaths=[];
  var pending=document.getElementById('cdp-pending');
  if(pending){pending.style.display='none';pending.textContent='';}
  document.getElementById('cdp-url').value='';
  document.getElementById('cdp-imgpath').value='';
  document.getElementById('cdp-file').value='';
  document.getElementById('cdp-folder-status').style.display='none';
  document.getElementById('cdp-modal').classList.add('open');
});}

/* Photo modal */
var _cdpPendingFiles=[];
var _cdpFolderPaths=[];
var _cdpBlobURLMap={}; /* maps relative path → blob URL for in-editor preview */
document.getElementById('cdp-up').addEventListener('click',function(){document.getElementById('cdp-file').click();});
document.getElementById('cdp-file').addEventListener('change',function(){
  var files=Array.from(this.files);
  if(!files.length)return;
  _cdpPendingFiles=[];
  document.getElementById('cdp-url').value='';
  var pending=document.getElementById('cdp-pending');
  pending.textContent='Loading '+files.length+' file'+(files.length>1?'s':'')+'…';
  pending.style.display='block';
  var loaded=0;
  files.forEach(function(f){
    var rd=new FileReader();
    rd.onload=function(ev){
      _cdpPendingFiles.push(ev.target.result);
      loaded++;
      pending.textContent=loaded+' / '+files.length+' file'+(files.length>1?'s':'')+' ready — click Add Photos';
    };
    rd.readAsDataURL(f);
  });
});
/* Folder picker — links all images as paths, no upload */
document.getElementById('cdp-folder-btn').addEventListener('click',function(){
  document.getElementById('cdp-folder-input').value='';
  document.getElementById('cdp-folder-input').click();
});
document.getElementById('cdp-folder-input').addEventListener('change',function(){
  var files=Array.from(this.files).filter(function(f){return f.type.startsWith('image/');});
  if(!files.length){document.getElementById('cdp-folder-status').style.display='none';return;}
  var status=document.getElementById('cdp-folder-status');
  var folderName=files[0].webkitRelativePath?files[0].webkitRelativePath.split('/')[0]:'folder';
  status.textContent='Reading '+files.length+' images…';
  status.style.display='block';
  _cdpFolderPaths=[];
  _cdpBlobURLMap={};
  _cdpPendingFiles=[];
  document.getElementById('cdp-pending').style.display='none';
  document.getElementById('cdp-url').value='';
  document.getElementById('cdp-imgpath').value='';
  var loaded=0;
  files.forEach(function(f){
    var rel=f.webkitRelativePath||f.name;
    var path=rel.startsWith('images/')?rel:'images/'+rel;
    _cdpFolderPaths.push(path);
    var rd=new FileReader();
    rd.onload=function(ev){
      _cdpBlobURLMap[path]=ev.target.result; /* data URL for in-editor display */
      loaded++;
      if(loaded===files.length){
        status.textContent='✓ '+files.length+' images from "'+folderName+'" ready — click Add Photos';
      }
    };
    rd.readAsDataURL(f);
  });
});
document.getElementById('cdp-cancel').addEventListener('click',function(){
  _cdpPendingFiles=[];
  _cdpFolderPaths=[];
  document.getElementById('cdp-pending').style.display='none';
  document.getElementById('cdp-folder-status').style.display='none';
  document.getElementById('cdp-imgpath').value='';
  document.getElementById('cdp-modal').classList.remove('open');
});
document.getElementById('cdp-modal').addEventListener('click',function(e){
  if(e.target===this){
    _cdpPendingFiles=[];_cdpFolderPaths=[];
    document.getElementById('cdp-pending').style.display='none';
    document.getElementById('cdp-folder-status').style.display='none';
    document.getElementById('cdp-imgpath').value='';
    this.classList.remove('open');
  }
});
function _cdpCommitPhotos(srcs){
  srcs.forEach(function(src){
    currentPhotos.push(src);
  });
  photoIdx=currentPhotos.length-1;
  renderGallery(editingCard);
  /* immediately persist to data-photos so auto-save captures it */
  if(editingCard){
    var _cimg=editingCard.querySelector('.car-img');
    if(_cimg)_cimg.dataset.photos=JSON.stringify(currentPhotos);
    /* update visible card image if this is the first photo */
    if(currentPhotos.length<=srcs.length){
      var ri=editingCard.querySelector('.car-real-img');
      if(!ri){
        ri=document.createElement('img');
        ri.className='car-real-img';ri.alt='Car photo';
        _cimg.appendChild(ri);
        var svg=editingCard.querySelector('.car-img svg');
        if(svg)svg.style.visibility='hidden';
      }
      ri.src=currentPhotos[0];
    }
    var rw=editingCard.querySelector('.svg-rep-wrap');
    if(rw)rw.parentNode.appendChild(rw);
  }
}
document.getElementById('cdp-apply').addEventListener('click',function(){
  var pending=document.getElementById('cdp-pending');
  /* folder pick — link all images as paths */
  if(_cdpFolderPaths.length){
    _cdpCommitPhotos(_cdpFolderPaths.slice());
    _cdpFolderPaths=[];
    document.getElementById('cdp-folder-status').style.display='none';
    document.getElementById('cdp-modal').classList.remove('open');
    return;
  }
  if(_cdpPendingFiles.length){
    _cdpCommitPhotos(_cdpPendingFiles.slice());
    _cdpPendingFiles=[];
    pending.style.display='none';
    document.getElementById('cdp-imgpath').value='';
    document.getElementById('cdp-modal').classList.remove('open');
    return;
  }
  /* images/ folder path — comma-separated filenames */
  var pathVal=(document.getElementById('cdp-imgpath').value||'').trim();
  if(pathVal){
    var srcs=pathVal.split(',').map(function(f){
      var name=f.trim();
      if(!name)return null;
      /* if user already typed the folder prefix, don't double it */
      if(name.startsWith('images/')||name.startsWith('./images/'))return name;
      return 'images/'+name;
    }).filter(Boolean);
    if(srcs.length){
      _cdpCommitPhotos(srcs);
      pending.style.display='none';
      document.getElementById('cdp-imgpath').value='';
      document.getElementById('cdp-modal').classList.remove('open');
      return;
    }
  }
  /* plain URL */
  var src=(document.getElementById('cdp-url').value||'').trim();
  if(!src)return;
  _cdpCommitPhotos([src]);
  pending.style.display='none';
  document.getElementById('cdp-modal').classList.remove('open');
});
document.getElementById('cdp-url').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('cdp-apply').click();});

/* ─── SPECS ─── */
function renderSpecs(data){
  var grid=document.getElementById('cd-specs-grid');
  grid.innerHTML='';
  data.forEach(function(s){
    var box=document.createElement('div');
    box.className='cd-spec-box';
    box.dataset.key=s.k;
    box.innerHTML='<div class="cd-sk">'+s.k+'</div><div class="cd-sv" contenteditable="false">'+s.v+'</div>';
    grid.appendChild(box);
  });
}

/* ─── FEATURES ─── */
function renderFeatures(list){
  var wrap=document.getElementById('cd-feat-wrap');
  wrap.innerHTML='';
  list.forEach(function(f){addFeatPill(f);});
}
function addFeatPill(text){
  var wrap=document.getElementById('cd-feat-wrap');
  var pill=document.createElement('div');
  pill.className='cd-feat-pill';
  pill.innerHTML='✓ '+text+'<button class="cd-feat-rm" title="Remove">×</button>';
  pill.querySelector('.cd-feat-rm').addEventListener('click',function(){pill.remove();});
  wrap.appendChild(pill);
}

document.getElementById('cd-add-feat-btn').addEventListener('click',function(){
  document.getElementById('cdf-modal').classList.add('open');
  document.getElementById('cdf-inp').value='';
  setTimeout(function(){document.getElementById('cdf-inp').focus();},80);
});
document.getElementById('cdf-cancel').addEventListener('click',function(){document.getElementById('cdf-modal').classList.remove('open');});
document.getElementById('cdf-modal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('open');});
document.getElementById('cdf-apply').addEventListener('click',function(){
  var v=(document.getElementById('cdf-inp').value||'').trim();
  if(v){addFeatPill(v);}
  document.getElementById('cdf-modal').classList.remove('open');
});
document.getElementById('cdf-inp').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('cdf-apply').click();});

/* ─── HIGHLIGHTS ─── */
function renderHighlights(db){
  var wrap=document.getElementById('cd-highlights');
  wrap.innerHTML='';
  var rows=[
    {icon:db.accidentFree?'✅':'⚠️',title:db.accidentFree?'Accident Free':'Minor Accident History',sub:db.accidentFree?'No accident history on record':'Previous minor incident reported',toggleFn:function(){db.accidentFree=!db.accidentFree;renderHighlights(db);}},
    {icon:db.serviceHistory?'📋':'⚠️',title:db.serviceHistory?'Full Service History':'Partial Service History',sub:db.serviceHistory?'All services done at authorised centre':'Some service records available',toggleFn:function(){db.serviceHistory=!db.serviceHistory;renderHighlights(db);}},
    {icon:'🛡️',title:'Warranty: '+(db.warranty||'3 Months'),sub:'Covered under dealer warranty',toggleFn:null,editKey:'warranty',editVal:db.warranty||'3 Months'},
    {icon:'📄',title:'Insurance: '+(db.insurance||'Valid'),sub:'Comprehensive insurance on vehicle',toggleFn:null,editKey:'insurance',editVal:db.insurance||'Valid'}
  ];
  rows.forEach(function(r){
    var row=document.createElement('div');
    row.className='cd-hl-row';
    row.innerHTML='<div class="cd-hl-icon">'+r.icon+'</div><div class="cd-hl-info"><div class="cd-hl-title">'+r.title+'</div><div class="cd-hl-sub">'+r.sub+'</div></div>';
    if(r.toggleFn){
      var btn=document.createElement('button');
      btn.className='cd-hl-toggle';
      btn.textContent='Toggle';
      btn.addEventListener('click',r.toggleFn);
      row.appendChild(btn);
    }else if(r.editKey){
      var btn=document.createElement('button');
      btn.className='cd-hl-toggle';
      btn.textContent='Edit';
      btn.addEventListener('click',function(){
        var val=prompt('Enter value:',r.editVal);
        if(val!==null){db[r.editKey]=val;renderHighlights(db);}
      });
      row.appendChild(btn);
    }
    wrap.appendChild(row);
  });
}

/* ─── EDIT MODE ─── */
var _cdEditBtn=document.getElementById('cd-edit-btn');
if(_cdEditBtn){_cdEditBtn.addEventListener('click',function(){
  if(document.body.classList.contains('cd-editing')){exitEditMode();}
  else{enterEditMode();}
});}

function enterEditMode(){
  document.body.classList.add('cd-editing');
  var _eb=document.getElementById('cd-edit-btn');
  if(_eb){_eb.textContent='👁 View Mode';_eb.classList.add('active');}
  var _sb=document.getElementById('cd-save-card-btn');
  if(_sb){_sb.classList.add('visible');}
  /* make editable fields active */
  ['cd-make-lbl','cd-car-name','cd-price','cd-emi','cd-desc'].forEach(function(id){
    var el=document.getElementById(id);
    if(el)el.setAttribute('contenteditable','true');
  });
  document.querySelectorAll('#cd-specs-grid .cd-sv').forEach(function(el){el.setAttribute('contenteditable','true');});
}

function exitEditMode(){
  document.body.classList.remove('cd-editing');
  var _eb=document.getElementById('cd-edit-btn');
  if(_eb){_eb.textContent='✏️ Edit Details';_eb.classList.remove('active');}
  var _sb=document.getElementById('cd-save-card-btn');
  if(_sb){_sb.classList.remove('visible');}
  ['cd-make-lbl','cd-car-name','cd-price','cd-emi','cd-desc'].forEach(function(id){
    var el=document.getElementById(id);
    if(el)el.removeAttribute('contenteditable');
  });
  document.querySelectorAll('#cd-specs-grid .cd-sv').forEach(function(el){el.removeAttribute('contenteditable');});
}

/* ─── SAVE CHANGES ─── */
var _cdSaveCardBtn=document.getElementById('cd-save-card-btn');
if(_cdSaveCardBtn){_cdSaveCardBtn.addEventListener('click',function(){
  if(isAddMode){
    addCardToGrid();return;
  }
  if(!editingCard)return;
  var id=parseInt(editingCard.dataset.carId);
  var db=carDB[id];

  /* Update card HTML from modal */
  setCard(editingCard,'.car-make','cd-make-lbl');
  setCard(editingCard,'.car-name','cd-car-name');
  setCard(editingCard,'.car-price','cd-price');
  setCard(editingCard,'.car-emi','cd-emi');

  /* Update badge */
  var badgeTxt=document.getElementById('cd-badge-display').textContent;
  var badgeEl=editingCard.querySelector('.car-badge');
  if(badgeEl){
    badgeEl.textContent=badgeTxt;
    badgeEl.className='car-badge';
    if(badgeTxt.indexOf('Certified')>-1)badgeEl.classList.add('green');
    if(badgeTxt.indexOf('Hot')>-1)badgeEl.classList.add('orange');
  }

  /* Update spec boxes on card */
  var specBoxes=editingCard.querySelectorAll('.csp');
  var modalSpecs=document.querySelectorAll('#cd-specs-grid .cd-spec-box');
  specBoxes.forEach(function(s,i){
    if(modalSpecs[i]){
      s.querySelector('.csp-v').textContent=modalSpecs[i].querySelector('.cd-sv').textContent;
    }
  });

  /* Save extended data */
  db.photos=currentPhotos.slice();
  db.desc=document.getElementById('cd-desc').textContent;
  db.transmission=getSpecVal('Transmission');
  db.engine=getSpecVal('Engine');
  db.color=getSpecVal('Colour');
  db.regState=getSpecVal('Reg. State');
  db.features=[];
  document.querySelectorAll('#cd-feat-wrap .cd-feat-pill').forEach(function(p){
    db.features.push(p.textContent.replace('×','').replace('✓','').trim());
  });

  /* Persist photos to data attr + refresh slider */
  var _cimg=editingCard.querySelector('.car-img');
  _cimg.dataset.photos=JSON.stringify(currentPhotos);
  delete _cimg.dataset.sliderInit;
  _cimg.querySelectorAll('.car-img-nav,.car-img-dots,.cim-remove-btn,.cim-add-btn').forEach(function(x){x.remove();});
  if(typeof initCardSliders==='function')initCardSliders();

  /* update first photo on card */
  if(currentPhotos.length){
    var ri=_cimg.querySelector('.car-real-img');
    if(!ri){ri=document.createElement('img');ri.className='car-real-img';ri.alt='Car photo';_cimg.appendChild(ri);}
    var sv=_cimg.querySelector('svg');if(sv)sv.style.visibility='hidden';
    ri.src=currentPhotos[0];
  }

  /* Sync to hero card if this car is linked */
  var _hcc=document.querySelector('.hero-car-card');
  if(_hcc&&_hcc.dataset.linkedCarId===editingCard.dataset.carId){
    syncHeroFromCard(editingCard);
  }

  exitEditMode();
  alert('✅ Changes saved to this car card!');
});}

/* ─── ADD NEW CARD ─── */
var _cdAddToGridBtn=document.getElementById('cd-add-to-grid-btn');
if(_cdAddToGridBtn){_cdAddToGridBtn.addEventListener('click',addCardToGrid);}

function addCardToGrid(){
  var newId=document.querySelectorAll('.car-card').length;
  var make=document.getElementById('cd-make-lbl').textContent.trim();
  var name=document.getElementById('cd-car-name').textContent.trim();
  var price=document.getElementById('cd-price').textContent.trim();
  var emi=document.getElementById('cd-emi').textContent.trim();
  var badgeTxt=document.getElementById('cd-badge-display').textContent.trim();
  var badgeCls='';
  if(badgeTxt.indexOf('Certified')>-1)badgeCls='green';
  if(badgeTxt.indexOf('Hot')>-1)badgeCls='orange';

  /* Collect specs from modal */
  var specKeys=['Year','Kilometers Driven','Fuel','Owners'];
  var specVals={};
  document.querySelectorAll('#cd-specs-grid .cd-spec-box').forEach(function(b){
    specVals[b.dataset.key]=b.querySelector('.cd-sv').textContent;
  });

  var card=document.createElement('div');
  card.className='car-card rv';
  card.dataset.carId=newId;

  var photoHTML='';
  if(currentPhotos.length){
    photoHTML='<img class="car-real-img" src="'+currentPhotos[0]+'" alt="Car photo">';
  }

  card.innerHTML=
    '<div class="car-img" data-photos=\''+JSON.stringify(currentPhotos)+'\'>'
    +'<svg viewBox="0 0 480 270" fill="none" style="background:linear-gradient(135deg,#eef2ff,#e8ecf8)'+(currentPhotos.length?';visibility:hidden':'')+'"><ellipse cx="240" cy="234" rx="192" ry="17" fill="rgba(43,79,216,.07)"/><path d="M62 215 C62 215 96 160 148 142 C192 127 250 122 304 124 C356 126 396 140 420 164 L432 215 Z" fill="#dde4f8"/><path d="M170 215 C170 215 190 158 224 144 C254 132 296 128 334 140 C366 150 374 178 374 215 Z" fill="#e8ecfc" stroke="#d0d8f0" stroke-width="1"/><circle cx="360" cy="233" r="29" fill="#cdd6ec" stroke="#b8c4de" stroke-width="1.5"/><circle cx="360" cy="233" r="20" fill="#dde5f4"/><circle cx="360" cy="233" r="9" fill="#edf0f9"/><circle cx="138" cy="233" r="29" fill="#cdd6ec" stroke="#b8c4de" stroke-width="1.5"/><circle cx="138" cy="233" r="20" fill="#dde5f4"/><circle cx="138" cy="233" r="9" fill="#edf0f9"/><text x="240" y="88" font-size="11" fill="rgba(43,79,216,.2)" font-family="sans-serif" text-anchor="middle" letter-spacing="8" font-weight="800">'+make.toUpperCase()+'</text></svg>'
    +photoHTML
    +'<div class="car-badge '+badgeCls+'">'+badgeTxt+'</div>'
    +'<button class="svg-rep-wrap" type="button"><span class="svg-rep-pill"><span class="svg-rep-icon">📷</span> Replace Image</span></button>'
    +'</div>'
    +'<div class="car-body">'
    +'<div class="car-make">'+make+'</div>'
    +'<div class="car-name">'+name+'</div>'
    +'<div class="car-specs">'
    +'<div class="csp"><div class="csp-k">Year</div><div class="csp-v">'+(specVals['Year']||'–')+'</div></div>'
    +'<div class="csp"><div class="csp-k">Kilometers Driven</div><div class="csp-v">'+(specVals['Kilometers Driven']||'–')+'</div></div>'
    +'<div class="csp"><div class="csp-k">Fuel</div><div class="csp-v">'+(specVals['Fuel']||'–')+'</div></div>'
    +'<div class="csp"><div class="csp-k">Owners</div><div class="csp-v">'+(specVals['Owners']||'–')+'</div></div>'
    +'</div>'
    +'<div class="car-footer">'
    +'<div><div class="car-price">'+price+'</div><div class="car-emi">'+emi+'</div></div>'
    +'<button class="car-cta">Details →</button>'
    +'</div></div>';

  var feats=[];
  document.querySelectorAll('#cd-feat-wrap .cd-feat-pill').forEach(function(p){
    feats.push(p.textContent.replace('×','').replace('✓','').trim());
  });
  carDB[newId]={
    photos:currentPhotos.slice(),
    transmission:getSpecVal('Transmission'),
    engine:getSpecVal('Engine'),
    color:getSpecVal('Colour'),
    regState:getSpecVal('Reg. State'),
    insurance:getSpecVal('Insurance')||'Valid',
    warranty:'3 Months',
    accidentFree:true,serviceHistory:true,
    desc:document.getElementById('cd-desc').textContent,
    features:feats
  };

  card.dataset.addedTs=Date.now().toString();
  if(grid){
    grid.appendChild(card);
    /* wire up svg replace btn */
    var rw=card.querySelector('.svg-rep-wrap');
    if(rw){
      rw.addEventListener('click',function(e){
        e.stopPropagation();e.preventDefault();
        var c=card.querySelector('.car-img');
        window._svrContainer=c;
        document.getElementById('srb-url').value='';
        document.getElementById('srb-file').value='';
        document.getElementById('svg-rep-modal').classList.add('open');
      });
    }
    /* trigger reveal animation */
    requestAnimationFrame(function(){card.classList.add('in');});
  }

  closePanel();
}

/* ─── BADGE SELECT ─── */
document.getElementById('cd-badge-sel').addEventListener('change',function(){
  var val=this.value;
  var disp=document.getElementById('cd-badge-display');
  disp.textContent=val;
  disp.className='';
  if(val.indexOf('Certified')>-1)disp.classList.add('green');
  if(val.indexOf('Hot')>-1)disp.classList.add('orange');
});

/* ─── CTA BUTTONS ─── */
document.querySelector('.cd-cta-call').addEventListener('click',function(){window.location.href='tel:+919876543210';});
document.querySelector('.cd-cta-wa').addEventListener('click',function(){window.open('https://wa.me/919966939406','_blank');});
document.querySelector('.cd-cta-td').addEventListener('click',function(){closePanel();setTimeout(function(){document.getElementById('contact').scrollIntoView({behavior:'smooth'});},300);});

/* ─── CLOSE ─── */
document.getElementById('cd-close-btn').addEventListener('click',closePanel);
document.getElementById('cd-back-btn').addEventListener('click',closePanel);
document.getElementById('cd-overlay').addEventListener('click',function(e){
  if(e.target===this)closePanel();
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&document.getElementById('cd-overlay').classList.contains('open'))closePanel();
});

function showPanel(){document.getElementById('cd-overlay').classList.add('open');document.body.style.overflow='hidden';}
function closePanel(){
  document.getElementById('cd-overlay').classList.remove('open');
  document.body.style.overflow='';
  exitEditMode();
  isAddMode=false;editingCard=null;
}

/* ─── SET AS HERO ─── */
var _setHeroBtn=document.getElementById('cd-set-hero-btn');
if(_setHeroBtn){_setHeroBtn.addEventListener('click',function(){
  if(!editingCard)return;
  var hcc=document.querySelector('.hero-car-card');
  if(!hcc)return;
  hcc.dataset.linkedCarId=editingCard.dataset.carId;
  syncHeroFromCard(editingCard);
  _setHeroBtn.textContent='⭐ Hero Car (linked)';
  _setHeroBtn.style.background='rgba(247,107,28,.22)';
  alert('✅ Hero card is now linked to this car. Any time you save this car, the hero updates too.');
});}

/* Sync hero card fields from an inventory card */
function syncHeroFromCard(card){
  var hcc=document.querySelector('.hero-car-card');
  if(!hcc)return;
  /* make / name */
  var make=card.querySelector('.car-make');
  var name=card.querySelector('.car-name');
  var price=card.querySelector('.car-price');
  var emi=card.querySelector('.car-emi');
  if(make){var hm=hcc.querySelector('.hcc-make');if(hm)hm.textContent=make.textContent;}
  if(name){var hn=hcc.querySelector('.hcc-name');if(hn)hn.innerHTML=name.innerHTML||name.textContent;}
  if(price){var hp=hcc.querySelector('.hcc-amount');if(hp)hp.textContent=price.textContent;}
  if(emi){
    var rawEmi=emi.textContent.replace('EMI from','').replace('EMI','').trim();
    var he=hcc.querySelector('.hcc-emi');if(he)he.textContent='EMI '+rawEmi;
  }
  /* specs: Year, Kilometers Driven→KM, Fuel, Transmission */
  var specMap={};
  card.querySelectorAll('.csp').forEach(function(s){
    var k=s.querySelector('.csp-k');var v=s.querySelector('.csp-v');
    if(k&&v)specMap[k.textContent.trim()]=v.textContent.trim();
  });
  var id=parseInt(card.dataset.carId);
  var db=carDB[id]||{};
  if(db.transmission)specMap['Transmission']=db.transmission;
  var specFields=hcc.querySelectorAll('.hcc-spec');
  var specOrder=['Year','Kilometers Driven','Fuel','Transmission'];
  specOrder.forEach(function(key,i){
    if(specFields[i]&&specMap[key]){
      var vEl=specFields[i].querySelector('.hcc-spec-v');
      var kEl=specFields[i].querySelector('.hcc-spec-k');
      if(vEl)vEl.textContent=specMap[key].replace(/\,000 km/,'K').replace(/ km/,'K');
      if(kEl)kEl.textContent=key==='Kilometers Driven'?'KM':key==='Transmission'?'Trans':key;
    }
  });
  /* badge */
  var badgeEl=card.querySelector('.car-badge');
  var heroBadge=hcc.querySelector('.hcc-badge');
  if(badgeEl&&heroBadge)heroBadge.textContent=badgeEl.textContent;
  /* photo */
  var photos=[];
  try{photos=JSON.parse(card.querySelector('.car-img').dataset.photos||'[]');}catch(e){}
  if(!photos.length){var ri=card.querySelector('.car-real-img');if(ri&&ri.src)photos=[ri.src];}
  var hccImg=hcc.querySelector('.hcc-img');
  if(hccImg){
    var existReal=hccImg.querySelector('.car-real-img,.hcc-real-img');
    if(photos.length){
      if(!existReal){existReal=document.createElement('img');existReal.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:16px;';hccImg.style.position='relative';hccImg.appendChild(existReal);}
      existReal.src=photos[0];
      var hSvg=hccImg.querySelector('svg');if(hSvg)hSvg.style.display='none';
    }else{
      if(existReal)existReal.remove();
      var hSvg2=hccImg.querySelector('svg');if(hSvg2)hSvg2.style.display='';
    }
  }
}

/* ─── HELPERS ─── */
function q(el,sel){var r=el.querySelector(sel);return r?r.textContent:'';}
function setText(id,srcEl){var el=document.getElementById(id);if(el&&srcEl)el.textContent=srcEl.textContent;}
function setCard(card,cardSel,modalId){var t=card.querySelector(cardSel);var m=document.getElementById(modalId);if(t&&m)t.textContent=m.textContent;}
function getSpecVal(key){
  var boxes=document.querySelectorAll('#cd-specs-grid .cd-spec-box');
  for(var i=0;i<boxes.length;i++){if(boxes[i].dataset.key===key)return boxes[i].querySelector('.cd-sv').textContent;}
  return '';
}
})();

/* ══════════════════════════════════════════════ */

(function(){

/* ── helpers ── */
function getCardThumb(card){
  var ri=card.querySelector('.car-real-img');
  if(ri&&ri.src&&!ri.src.endsWith('/'))return ri.src;
  try{var p=JSON.parse((card.querySelector('.car-img')||{}).dataset.photos||'[]');if(p[0])return p[0];}catch(e){}
  return '';
}
function getCardMake(card){return(card.querySelector('.car-make')||{}).textContent||'';}
function getCardName(card){return(card.querySelector('.car-name')||{}).textContent||'';}
function getCardPrice(card){return(card.querySelector('.car-price')||{}).textContent||'';}

/* ── count badge ── */
function updateHeroCount(){
  var n=document.querySelectorAll('.car-card[data-in-hero="1"]').length;
  var badge=document.getElementById('ed-hero-count');
  if(badge)badge.textContent=n;
}
window._updateHeroCount=updateHeroCount;

/* ── refresh the ⭐ star on every grid card ── */
function refreshHeroStars(){
  document.querySelectorAll('.car-card').forEach(function(card){
    var star=card.querySelector('.car-hero-star');
    if(!star)return;
    var inHero=card.getAttribute('data-in-hero')==='1';
    star.textContent=inHero?'⭐':'☆';
    star.title=inHero?'Remove from Hero Carousel':'Add to Hero Carousel';
    star.classList.toggle('active',inHero);
  });
  updateHeroCount();
}
window._refreshHeroStars=refreshHeroStars;

/* ── inject ⭐ star button on every car card ── */
function injectStars(){
  document.querySelectorAll('.car-card').forEach(function(card){
    if(card.querySelector('.car-hero-star'))return;
    var btn=document.createElement('button');
    btn.className='car-hero-star';
    btn.type='button';
    var inHero=card.getAttribute('data-in-hero')==='1';
    btn.textContent=inHero?'⭐':'☆';
    btn.title=inHero?'Remove from Hero Carousel':'Add to Hero Carousel';
    if(inHero)btn.classList.add('active');
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      var nowIn=card.getAttribute('data-in-hero')==='1';
      if(nowIn){
        card.removeAttribute('data-in-hero');
      }else{
        card.setAttribute('data-in-hero','1');
      }
      refreshHeroStars();
      if(window._rebuildHeroCarousel)window._rebuildHeroCarousel();
      /* also sync the detail panel toggle if this card is open */
      var heroToggle=document.getElementById('cd-hero-toggle');
      if(heroToggle&&window._editingCard===card){
        var isNowIn=card.getAttribute('data-in-hero')==='1';
        heroToggle.textContent=isNowIn?'★ In Hero Carousel':'☆ Show in Hero';
        heroToggle.style.background=isNowIn?'rgba(247,107,28,.12)':'';
        heroToggle.style.borderColor=isNowIn?'rgba(247,107,28,.5)':'';
        heroToggle.style.color=isNowIn?'#f76b1c':'';
      }
    });
    var imgWrap=card.querySelector('.car-img');
    if(imgWrap)imgWrap.appendChild(btn);
  });
  updateHeroCount();
}

/* ── render the manager modal ── */
function renderHeroManager(){
  var allCards=Array.from(document.querySelectorAll('.car-card'));

  /* Selected section */
  var selList=document.getElementById('hmgr-selected-list');
  if(!selList)return;
  selList.innerHTML='';
  var heroCars=allCards.filter(function(c){return c.getAttribute('data-in-hero')==='1';});
  if(!heroCars.length){
    selList.innerHTML='<div class="hmgr-empty">No cars selected — click ☆ below to add cars.</div>';
  }else{
    heroCars.forEach(function(card){
      var thumb=getCardThumb(card);
      var make=getCardMake(card);
      var name=getCardName(card);
      var price=getCardPrice(card);
      var row=document.createElement('div');
      row.className='hmgr-hero-row';
      row.innerHTML=(thumb
        ?'<img class="hmgr-thumb" src="'+thumb+'" alt="">'
        :'<div class="hmgr-thumb-ph">🚗</div>'
      )+'<div class="hmgr-info">'
        +'<div class="hmgr-info-make">'+make+'</div>'
        +'<div class="hmgr-info-name">'+name+'</div>'
        +'<div class="hmgr-info-price">'+price+'</div>'
      +'</div>'
      +'<button class="hmgr-rm" title="Remove from Hero">✕ Remove</button>';
      row.querySelector('.hmgr-rm').addEventListener('click',function(){
        card.removeAttribute('data-in-hero');
        refreshHeroStars();
        if(window._rebuildHeroCarousel)window._rebuildHeroCarousel();
        renderHeroManager();
      });
      selList.appendChild(row);
    });
  }

  /* All cars section */
  var allWrap=document.getElementById('hero-mgr-all');
  if(!allWrap)return;
  allWrap.innerHTML='';
  var available=allCards.filter(function(c){return !c.classList.contains('sold-out');});
  available.forEach(function(card){
    var thumb=getCardThumb(card);
    var name=getCardName(card);
    var price=getCardPrice(card);
    var inHero=card.getAttribute('data-in-hero')==='1';
    var row=document.createElement('div');
    row.className='hmgr-pick-row'+(inHero?' in-hero':'');
    row.title=inHero?'Click to remove from Hero':'Click to add to Hero';
    row.innerHTML=(thumb
      ?'<img class="hmgr-pick-thumb" src="'+thumb+'" alt="">'
      :'<div class="hmgr-pick-ph">🚗</div>'
    )+'<div class="hmgr-pick-info">'
      +'<div class="hmgr-pick-name">'+name+'</div>'
      +'<div class="hmgr-pick-price">'+price+'</div>'
    +'</div>'
    +'<span class="hmgr-pick-star">'+(inHero?'⭐':'☆')+'</span>';
    row.addEventListener('click',function(){
      var nowIn=card.getAttribute('data-in-hero')==='1';
      if(nowIn){card.removeAttribute('data-in-hero');}
      else{card.setAttribute('data-in-hero','1');}
      refreshHeroStars();
      if(window._rebuildHeroCarousel)window._rebuildHeroCarousel();
      renderHeroManager();
    });
    allWrap.appendChild(row);
  });
}

/* ── wire up manager open/close ── */
function openHeroManager(){
  renderHeroManager();
  document.getElementById('hero-mgr-overlay').classList.add('open');
}
document.getElementById('hero-mgr-close').addEventListener('click',function(){
  document.getElementById('hero-mgr-overlay').classList.remove('open');
});
document.getElementById('hero-mgr-overlay').addEventListener('click',function(e){
  if(e.target===this)this.classList.remove('open');
});
var mgrBtn=document.getElementById('ed-hero-mgr-btn');
if(mgrBtn)mgrBtn.addEventListener('click',openHeroManager);

/* ── init: inject stars and set count on load ── */
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',function(){injectStars();updateHeroCount();});
}else{
  injectStars();updateHeroCount();
}

/* ── re-inject stars when new cards are added to grid (MutationObserver) ── */
var gridObs=new MutationObserver(function(){injectStars();updateHeroCount();});
var g=document.querySelector('.car-grid');
if(g)gridObs.observe(g,{childList:true});

})();

/* ══════════════════════════════════════════════ */

// EMI Calculator
function calcEMI() {
  const P = parseFloat(document.getElementById('emi-amount').value) || 0;
  const rate = parseFloat(document.getElementById('emi-rate').value) || 0;
  const n = parseFloat(document.getElementById('emi-tenure').value) || 1;
  const r = rate / 12 / 100;
  let emi = 0;
  if (r === 0) {
    emi = P / n;
  } else {
    emi = (P * r * Math.pow(1+r, n)) / (Math.pow(1+r, n) - 1);
  }
  const total = emi * n;
  const interest = total - P;
  const fmt = v => '₹' + Math.round(v).toLocaleString('en-IN');
  document.getElementById('emi-value').textContent = fmt(emi);
  document.getElementById('emi-interest').textContent = fmt(interest);
  document.getElementById('emi-total').textContent = fmt(total);
}
calcEMI();

/* ═══ CAR VALUATION ENGINE ═══ */
var CARS={
 "Maruti Suzuki":{"Swift":{"LXi":649000,"VXi":724000,"ZXi":834000,"ZXi+":899000},"Baleno":{"Sigma":661000,"Delta":735000,"Zeta":884000,"Alpha":988000},"Brezza":{"LXi":834000,"VXi":1004000,"ZXi":1175000,"ZXi+":1413000},"Grand Vitara":{"Sigma":1070000,"Delta":1210000,"Zeta":1399000,"Alpha":1599000,"Zeta+":1749000,"Alpha+":1999000},"Fronx":{"Sigma":751000,"Delta":859000,"Zeta":1032000,"Alpha":1332000},"Ertiga":{"LXi":869000,"VXi":1010000,"ZXi":1174000,"ZXi+":1307000},"XL6":{"Zeta":1161000,"Alpha":1456000},"Jimny":{"Zeta":1274000,"Alpha":1505000},"Dzire":{"LXi":679000,"VXi":779000,"ZXi":901000,"ZXi+":989000},"Wagon R":{"LXi":554000,"VXi":615000,"ZXi":704000,"ZXi+(1.2)":743000},"Alto K10":{"Std":399000,"LXi":455000,"VXi":524000,"VXi+":583000},"Celerio":{"LXi":536000,"VXi":603000,"ZXi":686000,"ZXi+":719000},"Ciaz":{"Sigma":941000,"Delta":1009000,"Zeta":1100000,"Alpha":1165000},"S-Presso":{"Std":441000,"LXi":496000,"VXi":542000,"VXi+":576000},"Ignis":{"Sigma":577000,"Delta":659000,"Zeta":768000,"Alpha":836000}},
 "Hyundai":{"Creta":{"E":1100000,"EX":1250000,"S":1380000,"S(O)":1480000,"SX":1655000,"SX Tech":1755000,"SX(O)":2015000},"Venue":{"E":794000,"S":899000,"S+":1000000,"SX":1210000,"SX(O)":1340000},"i20":{"Era":704000,"Magna":840000,"Sportz":1046000,"Asta":1200000,"Asta(O)":1346000},"Verna":{"EX":1090000,"S":1239000,"SX":1459000,"SX Tech":1629000,"SX(O)":1739000},"Alcazar":{"E":1677000,"EX":1837000,"S":1937000,"S(O)":2037000,"SX":2037000,"SX(O)":2152000},"Grand i10 Nios":{"Era":592000,"Magna":684000,"Sportz":798000,"Asta":898000},"Exter":{"EX":600000,"S":704000,"SX":870000,"SX(O)":1000000},"Aura":{"E":630000,"S":748000,"SX":868000,"SX AMT":909000},"Tucson":{"Platinum":2902000,"Signature":3578000},"Creta N-Line":{"N6":1985000,"N8":2185000}},
 "Honda":{"City":{"V":1189000,"VX":1389000,"ZX":1589000,"e:HEV V":1969000,"e:HEV ZX":2169000},"Amaze":{"E":729000,"S":859000,"V":1009000,"VX":1159000},"Elevate":{"V":1169000,"SV":1269000,"VX":1469000,"ZX":1599000},"Jazz":{"V":975000,"VX":1076000,"ZX":1227000},"WR-V":{"S":850000,"SV":979000,"VX":1079000}},
 "Tata":{"Nexon":{"Creative":810000,"Pure":925000,"Smart":1020000,"Smart+":1130000,"Fearless":1340000,"Fearless Dark Edition":1440000,"Fearless+":1550000,"Fearless+ Dark Edition":1650000},"Harrier":{"Smart":1549000,"Smart+":1749000,"Creative":1949000,"Creative Dark Edition":2099000,"Creative+":2049000,"Creative+ Dark Edition":2199000,"Accomplished":2249000,"Accomplished Dark Edition":2399000,"Accomplished+":2399000,"Accomplished+ Dark Edition":2549000,"Adventure":2644000,"Adventure Dark Edition":2794000},"Safari":{"Smart":1619000,"Smart+":1819000,"Creative":2019000,"Creative Dark Edition":2169000,"Accomplished":2334000,"Accomplished Dark Edition":2534000,"Adventure":2734000,"Adventure Dark Edition":2934000},"Punch":{"Pure":600000,"Adventure":699000,"Creative":800000,"Creative Dark Edition":900000,"Accomplished":949000,"Accomplished Dark Edition":1049000},"Punch EV":{"Smart":1099000,"Smart+":1299000,"Empowered":1499000,"Empowered+":1699000},"Altroz":{"XE":659000,"XM":749000,"XM+":829000,"XT":929000,"XZ":1029000,"XZ+":1079000,"XZ+(S)":1179000,"XZ+ Dark Edition":1299000},"Tiago":{"XE":560000,"XM":629000,"XT":703000,"XZ":805000,"XZ+":855000},"Tigor":{"XE":799000,"XM":869000,"XT":939000,"XZ":1009000,"XZ+":1049000},"Curvv":{"Creative+":1100000,"Accomplished":1200000,"Accomplished+":1350000,"Empowered+":1500000},"Curvv EV":{"Creative+":1700000,"Accomplished":1900000,"Accomplished+":2100000,"Empowered":2300000,"Empowered+":2500000},"Nexon EV":{"Creative":1489000,"Creative+":1689000,"Fearless":1889000,"Fearless+":2089000},"Tiago EV":{"XT":1199000,"XZ":1299000,"XZ+":1399000}},
 "Mahindra":{"XUV700":{"MX 5-str":1419000,"AX3 5-str":1600000,"AX5 5-str":1800000,"AX5 7-str":1900000,"AX7 5-str":2190000,"AX7 7-str":2350000,"AX7 Luxury":2690000},"Scorpio N":{"S1":1349000,"S3":1449000,"S5":1599000,"S7":1749000,"S9":1949000,"S11":2249000,"S11 4WD":2449000},"Thar":{"AX Petrol MT":1135000,"AX Diesel MT":1184000,"LX Petrol MT":1380000,"LX Diesel MT":1429000,"LX Petrol AT":1580000,"LX Diesel AT":1630000,"LX Hard Top":1760000},"XUV300":{"W4":799000,"W6":999000,"W8":1195000,"W8(O)":1395000},"Bolero":{"B2":949000,"B4":1038000,"B6":1098000},"Scorpio Classic":{"S3":1342000,"S5":1442000,"S7":1542000,"S9":1649000,"S11":1749000},"BE 6e":{"Pack 1":1869000,"Pack 2":2169000,"Pack 3":2469000},"XEV 9e":{"Pack 1":2189000,"Pack 2":2489000,"Pack 3":2789000},"XUV 3XO":{"MX1":799000,"MX2":900000,"MX2 Pro":1000000,"MX3":1100000,"MX3 Pro":1200000}},
 "Toyota":{"Fortuner":{"4x2 MT":3343000,"4x2 AT":3543000,"4x4 AT":4217000,"Legender 4x2":4217000,"Legender 4x4":5017000},"Innova Crysta":{"GX MT":1977000,"GX AT":2077000,"VX AT":2354000,"ZX AT":2654000},"Innova HyCross":{"G MT":1870000,"G AT":1980000,"GX AT":2190000,"VX":2530000,"ZX":2730000,"ZX HEV":2890000},"Urban Cruiser Hyryder":{"E":1048000,"S":1168000,"G":1368000,"V":1568000,"G Hybrid":1968000,"V Hybrid":2025000},"Glanza":{"E":673000,"S":740000,"V":863000,"G":973000},"Camry":{"Hybrid":4617000},"Vellfire":{"Executive Lounge":1320000},"Land Cruiser":{"ZX":2110000}},
 "Kia":{"Seltos":{"HTE":1089000,"HTK":1189000,"HTK+":1339000,"HTX":1489000,"HTX+":1639000,"GTX+":2015000},"Sonet":{"HTE":799000,"HTK":899000,"HTK+":1000000,"HTX":1159000,"HTX+":1309000,"GTX+":1509000},"Carens":{"Premium":1049000,"Prestige":1249000,"Prestige+":1399000,"Luxury":1699000,"Luxury+":1909000},"EV6":{"Base":6097000,"GT-Line":6597000},"Carnival":{"Premium":2999000,"Prestige":3299000,"Limousine+":3699000}},
 "Jeep":{"Compass":{"Sport":2049000,"Longitude":2299000,"Limited":2699000,"Night Eagle":2799000,"Limited 4x4":2999000},"Meridian":{"Longitude":2990000,"Limited":3290000,"4WD":3645000},"Wrangler":{"Unlimited":6999000}},
 "MG":{"Hector":{"Style":1473000,"Smart":1673000,"Sharp":1873000,"Savvy":2073000,"Sharp Pro":2173000},"Astor":{"Style":1048000,"Smart":1248000,"Sharp":1648000,"Sharp Pro":1853000},"ZS EV":{"Excite":2258000,"Exclusive":2588000},"Gloster":{"Super":3458000,"Smart":3758000,"Sharp":4046000},"Windsor EV":{"Excite":1399000,"Exclusive":1499000,"Essence":1649000}},
 "Skoda":{"Slavia":{"Active":1069000,"Ambition":1419000,"Style":1729000},"Kushaq":{"Active":1089000,"Ambition":1469000,"Style":1729000},"Octavia":{"Style":2999000},"Kodiaq":{"L&K":4600000},"Superb":{"L&K":4999000}},
 "Volkswagen":{"Virtus":{"Comfortline":1156000,"Highline":1456000,"Topline":1780000,"GT":1980000},"Taigun":{"Comfortline":1289000,"Highline":1589000,"Topline":1842000,"GT":2042000},"Tiguan":{"Life":3199000,"Style":3599000}},
 "Renault":{"Kwid":{"RXE":450000,"RXL":521000,"RXT":590000,"Climber":697000},"Triber":{"RXE":599000,"RXL":689000,"RXT":789000,"Techno":889000},"Kiger":{"RXE":599000,"RXL":699000,"RXT":799000,"RXZ":999000,"Techno":1099000}},
 "Nissan":{"Magnite":{"XE":590000,"XL":690000,"XV":800000,"XV Premium":900000,"XV Premium AT":1000000},"Kicks":{"XL":955000,"XV":1055000,"XV Premium":1155000}},
 "BMW":{"3 Series":{"320d":4699000,"330i M Sport":5499000,"320d M Sport":5299000},"5 Series":{"520d":6599000,"530d":7599000},"X1":{"xDrive20d":4599000,"xDrive20d M Sport":5199000},"X3":{"xDrive20d":6999000,"xDrive30d":7999000},"X5":{"xDrive40i":9999000,"xDrive30d":9599000},"X7":{"xDrive40i":12499000},"2 Series":{"220d Gran Coupe":3999000}},
 "Mercedes-Benz":{"C-Class":{"C200":5799000,"C220d":6299000,"C300d":7299000},"E-Class":{"E200":6999000,"E220d":7499000},"GLA":{"GLA200d":4899000,"GLA220d":5299000},"GLC":{"GLC200":6799000,"GLC220d":7299000},"GLE":{"GLE300d":9699000,"GLE400d":10999000},"S-Class":{"S350d":16999000}},
 "Audi":{"A4":{"40 TFSI":4499000,"45 TFSI":5199000,"40 TDI":4699000},"Q3":{"40 TFSI":4599000,"45 TFSI":5099000},"Q5":{"40 TDI":6999000,"45 TFSI":7499000},"Q7":{"45 TFSI":8999000,"50 TDI":9999000},"e-tron":{"50 quattro":11599000}},
 "Volvo":{"XC40":{"B4 Inscription":4999000,"Recharge Pure Electric":5999000},"XC60":{"B4 Momentum":6899000,"B5 Inscription":7699000},"XC90":{"B5 Inscription":9699000}},
 "Land Rover":{"Defender":{"90 S":8299000,"110 SE":9299000},"Range Rover Evoque":{"S":6799000,"SE":7299000},"Discovery Sport":{"S":6299000,"SE":6799000}},
 "Porsche":{"Cayenne":{"E-Hybrid":15299000,"Coupe":13999000},"Macan":{"S":9699000,"GTS":10999000}},
 "Isuzu":{"D-Max":{"S":1759000,"V-Cross":2099000},"MU-X":{"V":3499000}}
};

/* Populate year dropdown */
(function(){
  var yr=document.getElementById('val-year');
  if(!yr)return;
  var cy=new Date().getFullYear();
  for(var y=cy;y>=2000;y--){var o=document.createElement('option');o.value=y;o.textContent=y;yr.appendChild(o);}
  /* Populate make dropdown */
  var mk=document.getElementById('val-make');
  if(!mk)return;
  Object.keys(CARS).sort().forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m;mk.appendChild(o);});
})();

function valOnMake(make){
  var mdl=document.getElementById('val-model');
  var vrt=document.getElementById('val-variant');
  mdl.innerHTML='<option value="">Select Model</option>';
  vrt.innerHTML='<option value="">Select Variant</option>';
  mdl.disabled=!make;vrt.disabled=true;
  if(!make)return;
  Object.keys(CARS[make]||{}).sort().forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m;mdl.appendChild(o);});
}

function valOnModel(model){
  var make=document.getElementById('val-make').value;
  var vrt=document.getElementById('val-variant');
  vrt.innerHTML='<option value="">Select Variant</option>';
  vrt.disabled=!model;
  if(!model||!make)return;
  var variants=CARS[make]&&CARS[make][model];
  if(!variants)return;
  Object.keys(variants).forEach(function(v){var o=document.createElement('option');o.value=v;o.textContent=v+' — ₹'+(variants[v]/100000).toFixed(2)+'L (ex-showroom)';vrt.appendChild(o);});
}

function valDepreciation(age){
  var d=[1,0.82,0.70,0.61,0.54,0.48,0.43,0.39,0.35,0.32,0.29];
  if(age<=0)return 0.88;
  if(age<d.length)return d[age];
  return Math.max(0.14,0.29-(age-10)*0.022);
}

function valueMyCarSubmit(){
  var name=document.getElementById('val-name').value.trim();
  var make=document.getElementById('val-make').value;
  var model=document.getElementById('val-model').value;
  var variant=document.getElementById('val-variant').value;
  var year=parseInt(document.getElementById('val-year').value);
  var km=parseInt(document.getElementById('val-km').value);
  var fuel=document.getElementById('val-fuel').value;
  var owners=parseInt(document.getElementById('val-owners').value);
  var condition=document.getElementById('val-condition').value;
  var phone=document.getElementById('val-phone').value.trim();
  if(!name||!phone||!make||!model||!variant||!year||!km||!fuel||!owners||!condition){
    alert('Please fill in all fields (including your name and phone) to get your car valuation.');return;
  }
  var basePrice=CARS[make]&&CARS[make][model]&&CARS[make][model][variant];
  if(!basePrice){alert('Car data not found. Please check your selection.');return;}
  var age=new Date().getFullYear()-year;
  var dep=valDepreciation(age);
  /* KM factor vs expected (13,000 km/year) */
  var expKm=Math.max(age*13000,1);
  var kmRatio=km/expKm;
  var kmF=kmRatio<=0.6?1.06:kmRatio<=1.0?1.0:kmRatio<=1.4?0.94:kmRatio<=1.8?0.87:0.80;
  /* Owner penalty */
  var ownerF={1:1.0,2:0.88,3:0.78,4:0.68}[owners]||0.68;
  /* Condition */
  var condF={excellent:1.08,good:1.0,fair:0.86,poor:0.72}[condition]||1.0;
  /* Fuel */
  var fuelF=fuel==='Electric'?1.12:fuel==='Hybrid'?1.08:fuel==='Diesel'?(km>80000?0.97:1.02):fuel==='CNG'?0.94:1.0;
  var val=basePrice*dep*kmF*ownerF*condF*fuelF;
  var lo=Math.round(val*0.92/10000)*10000;
  var hi=Math.round(val*1.08/10000)*10000;
  function fmt(v){return v>=100000?(v/100000).toFixed(2)+' Lakh':(v/1000).toFixed(0)+'K';}
  document.getElementById('val-price').textContent='₹'+fmt(lo)+' – ₹'+fmt(hi);
  document.getElementById('val-result').style.display='block';
  document.getElementById('val-result').scrollIntoView({behavior:'smooth',block:'center'});
  /* Send lead to Google Sheet */
  fetch('https://script.google.com/macros/s/AKfycbzzFDNnqmAptPxPVJVnPNCBjICHGmdzdE6MGMo4xTTChH4oJ0wPxULn5Rk_hnexcrQ1iA/exec',{
    method:'POST',
    body:JSON.stringify({
      name:name,
      phone:phone,
      email:'',
      interest:'Car Valuation: '+make+' '+model+' ('+year+')',
      message:'Variant: '+variant+' | KM: '+km+' | Fuel: '+fuel+' | Owners: '+owners+' | Condition: '+condition+' | Estimated Value: ₹'+fmt(lo)+' – ₹'+fmt(hi)
    })
  }).catch(function(){});
}

/* ══════════════════════════════════════════════ */

/* ═══════════════ CARD IMAGE SLIDER ═══════════════ */
(function(){

function initCardSliders(){
  document.querySelectorAll('.car-img').forEach(function(img){
    if(img.dataset.sliderInit)return;
    img.dataset.sliderInit='1';

    var photos=[];
    try{photos=JSON.parse(img.dataset.photos||'[]');}catch(e){return;}
    if(!photos.length){
      /* check for a real img already in the card */
      var existing=img.querySelector('.car-real-img');
      if(existing&&existing.src)photos=[existing.src];
    }
    if(!photos.length)return;

    /* make sure first photo is displayed */
    var realImg=img.querySelector('.car-real-img');
    if(!realImg){
      realImg=document.createElement('img');
      realImg.className='car-real-img';
      realImg.alt='Car photo';
      img.appendChild(realImg);
      var svg=img.querySelector('svg');
      if(svg)svg.style.visibility='hidden';
    }
    realImg.src=photos[0];
    img.dataset.photos=JSON.stringify(photos);

    var idx=0;

    /* Prev / Next buttons */
    var prevBtn=document.createElement('button');
    prevBtn.type='button';prevBtn.className='car-img-nav cim-prev';prevBtn.innerHTML='<svg width="8" height="13" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 1 2 6.5 6 12"/></svg>';
    var nextBtn=document.createElement('button');
    nextBtn.type='button';nextBtn.className='car-img-nav cim-next';nextBtn.innerHTML='<svg width="8" height="13" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 1 6 6.5 2 12"/></svg>';

    /* Dots */
    var dotsWrap=document.createElement('div');
    dotsWrap.className='car-img-dots';

    /* Remove button */
    var rmBtn=document.createElement('button');
    rmBtn.type='button';rmBtn.className='cim-remove-btn';rmBtn.textContent='✕ Remove';

    /* Add button */
    var addBtn=document.createElement('button');
    addBtn.type='button';addBtn.className='cim-add-btn';addBtn.textContent='＋ Add Photo';

    function buildDots(){
      dotsWrap.innerHTML='';
      if(photos.length<2)return;
      photos.forEach(function(_,i){
        var d=document.createElement('span');
        d.className='car-img-dot'+(i===idx?' active':'');
        dotsWrap.appendChild(d);
      });
    }

    function goTo(n){
      idx=((n%photos.length)+photos.length)%photos.length;
      realImg.src=photos[idx];
      dotsWrap.querySelectorAll('.car-img-dot').forEach(function(d,i){d.classList.toggle('active',i===idx);});
      prevBtn.style.display=photos.length>1?'flex':'none';
      nextBtn.style.display=photos.length>1?'flex':'none';
    }

    prevBtn.addEventListener('click',function(e){e.stopPropagation();goTo(idx-1);});
    nextBtn.addEventListener('click',function(e){e.stopPropagation();goTo(idx+1);});

    rmBtn.addEventListener('click',function(e){
      e.stopPropagation();
      if(!photos.length)return;
      photos.splice(idx,1);
      img.dataset.photos=JSON.stringify(photos);
      /* update carDB if possible */
      var card=img.closest('.car-card');
      if(card){var id=parseInt(card.dataset.carId);if(window.carDB&&carDB[id])carDB[id].photos=photos.slice();}
      if(!photos.length){
        realImg.src='';realImg.style.display='none';
        var svgEl=img.querySelector('svg');if(svgEl)svgEl.style.visibility='visible';
        prevBtn.style.display='none';nextBtn.style.display='none';
        dotsWrap.innerHTML='';
        return;
      }
      idx=Math.min(idx,photos.length-1);
      realImg.style.display='';
      goTo(idx);
      buildDots();
    });

    addBtn.addEventListener('click',function(e){
      e.stopPropagation();
      /* open upload modal */
      var modal=document.getElementById('svg-rep-modal');
      if(!modal)return;
      window._cimAddTarget=img;
      modal.classList.add('open');
      var urlInput=document.getElementById('srb-url');
      if(urlInput){urlInput.value='';setTimeout(function(){urlInput.focus();},80);}
      /* patch apply button to append instead of replace */
      var applyBtn=document.getElementById('srb-apply');
      if(applyBtn&&!applyBtn.dataset.cimPatched){
        applyBtn.dataset.cimPatched='1';
        var origClick=applyBtn.onclick;
        applyBtn.addEventListener('click',function(){
          if(!window._cimAddTarget)return;
          var src=(document.getElementById('srb-url').value||'').trim();
          if(!src)return;
          var target=window._cimAddTarget;
          var ps=[];
          try{ps=JSON.parse(target.dataset.photos||'[]');}catch(e){}
          ps.push(src);
          target.dataset.photos=JSON.stringify(ps);
          var ri=target.querySelector('.car-real-img');
          if(!ri){ri=document.createElement('img');ri.className='car-real-img';ri.alt='Car photo';target.appendChild(ri);var sv=target.querySelector('svg');if(sv)sv.style.visibility='hidden';}
          ri.src=ps[0];
          /* re-init slider */
          delete target.dataset.sliderInit;
          target.querySelectorAll('.car-img-nav,.car-img-dots,.cim-remove-btn,.cim-add-btn').forEach(function(x){x.remove();});
          initCardSliders();
          var card=target.closest('.car-card');
          if(card){var id=parseInt(card.dataset.carId);if(window.carDB&&carDB[id])carDB[id].photos=ps.slice();}
          window._cimAddTarget=null;
          modal.classList.remove('open');
        },true);
      }
    });

    img.appendChild(prevBtn);
    img.appendChild(nextBtn);
    img.appendChild(dotsWrap);
    img.appendChild(rmBtn);
    img.appendChild(addBtn);
    buildDots();
    prevBtn.style.display=photos.length>1?'flex':'none';
    nextBtn.style.display=photos.length>1?'flex':'none';
  });
}

/* Run on load */
initCardSliders();

/* Re-run when new cards are added */
var sliderObs=new MutationObserver(function(){clearTimeout(sliderObs._t);sliderObs._t=setTimeout(initCardSliders,350);});
sliderObs.observe(document.body,{childList:true,subtree:true});

})();

/* ══════════════════════════════════════════════ */

(function(){
  var btn=document.getElementById('btt-btn');
  if(!btn)return;
  window.addEventListener('scroll',function(){
    var show=window.scrollY>400;
    btn.style.opacity=show?'1':'0';
    btn.style.pointerEvents=show?'auto':'none';
    btn.style.transform=show?'translateY(0)':'translateY(12px)';
  },{passive:true});
})();

/* ══════════════════════════════════════════════ */

(function(){function initSliders(){document.querySelectorAll(".car-img").forEach(function(img){if(img.dataset.sliderInit)return;img.dataset.sliderInit="1";var photos=[];try{photos=JSON.parse(img.dataset.photos||"[]");}catch(e){return;}if(!photos.length){var ex=img.querySelector(".car-real-img");if(ex&&ex.src)photos=[ex.src];}if(!photos.length)return;var ri=img.querySelector(".car-real-img");if(!ri){ri=document.createElement("img");ri.className="car-real-img";ri.alt="Car photo";img.appendChild(ri);var sv=img.querySelector("svg");if(sv)sv.style.visibility="hidden";}ri.src=photos[0];if(photos.length<2)return;var idx=0;var pBtn=document.createElement("button");pBtn.type="button";pBtn.className="car-img-nav cim-prev";pBtn.innerHTML="&#8249;";var nBtn=document.createElement("button");nBtn.type="button";nBtn.className="car-img-nav cim-next";nBtn.innerHTML="&#8250;";var dots=document.createElement("div");dots.className="car-img-dots";function buildDots(){dots.innerHTML="";photos.forEach(function(_,i){var d=document.createElement("span");d.className="car-img-dot"+(i===idx?" active":"");dots.appendChild(d);});}function goTo(n){idx=((n%photos.length)+photos.length)%photos.length;ri.src=photos[idx];dots.querySelectorAll(".car-img-dot").forEach(function(d,i){d.classList.toggle("active",i===idx);});}pBtn.addEventListener("click",function(e){e.stopPropagation();goTo(idx-1);});nBtn.addEventListener("click",function(e){e.stopPropagation();goTo(idx+1);});img.appendChild(pBtn);img.appendChild(nBtn);img.appendChild(dots);buildDots();});}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initSliders);}else{initSliders();}})();