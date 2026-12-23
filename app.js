const brand = "Havenly";
const items = [
  [
    "Cove House",
    "Malibu · $3,850,000",
    "p0",
    "4 bedrooms · 3 baths · 3,260 ft². Limestone terraces step down to a private pool above the Pacific."
  ],
  [
    "Cedar Fold",
    "Topanga · $1,740,000",
    "p1",
    "3 bedrooms · 2 baths · 2,120 ft². A timber hideaway with a covered deck tucked among the oaks."
  ],
  [
    "Vista Lofts",
    "Santa Monica · $6,200/mo",
    "p2",
    "2 bedrooms · 2 baths · 1,390 ft². Floor-to-ceiling windows frame the hills from this corner apartment."
  ],
  [
    "Orchard Lane",
    "Topanga · $8,900/mo",
    "p3",
    "3 bedrooms · 3 baths · 2,430 ft². A private garden, vaulted living room and studio on a quiet lane."
  ],
  [
    "Ocean Avenue",
    "Santa Monica · $1,580,000",
    "p4",
    "2 bedrooms · 2 baths · 1,260 ft². Bespoke oak cabinetry and a sunny kitchen close to the promenade."
  ],
  [
    "West Beach",
    "Malibu · $12,500/mo",
    "p5",
    "3 bedrooms · 2 baths · 2,200 ft². A sunlit beach house with a secluded deck and a short path to the water."
  ]
];
const cta = "Plan a tour";
const choice = [
  "Tour type",
  "In person",
  "Video call"
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const panel = $('dialog');
const menu = $('.menu');
const nav = $('header nav');
function toggleMenu(open){
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
function display(html){
  $('#content').innerHTML = html;
  panel.setAttribute('aria-label', $('#content h2')?.textContent || brand);
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && (e.clientX<panel.getBoundingClientRect().left || e.clientX>panel.getBoundingClientRect().right || e.clientY<panel.getBoundingClientRect().top || e.clientY>panel.getBoundingClientRect().bottom))panel.close()};
const key=document.title+'-saved';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function saveLabel(i){return saved.includes(i)?'♥ Saved':'♡ Save'}
function markSaved(){
  for (const tile of $$('.tile[data-item]')) tile.classList.toggle('is-kept',saved.includes(Number(tile.dataset.item)));
  for (const button of $$('[data-saved]')) {
    if (!button.dataset.caption) button.dataset.caption=button.textContent.trim();
    button.setAttribute('aria-label',button.dataset.caption+' ('+saved.length+')');
  }
}
saved=Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&items[i]):[];
markSaved();
function detail(i,focus){
  const [name,info,photo,body]=items[i];
  const visible=$$('.tile[data-item]').filter(el=>!el.hidden).map(el=>Number(el.dataset.item));
  const choices=visible.includes(i)?visible:items.map((_,j)=>j);
  const index=choices.indexOf(i);
  display(`<img class="detail" src="assets/${photo}.webp" alt="${name}">
    <div class="inner"><div class="switches" ${choices.length===1?'hidden':''}>
    <button aria-label="Previous property" id="prev-property">←</button>
    <span aria-live="polite">${brand} &nbsp; / &nbsp; ${index+1} of ${choices.length}</span>
    <button aria-label="Next property" id="next-property">→</button></div>
    <h2>${name}</h2><b>${info}</b><p>${body}</p><div class="row">
    <button class="action" data-inquire="${name}">${cta} ↗</button>
    <button class="pill" id="save" aria-pressed="${saved.includes(i)}">${saveLabel(i)}</button></div></div>`);
  panel.setAttribute('aria-label',name);
  const change=(step)=>{
    if(choices.length>1)detail(choices[(index+step+choices.length)%choices.length],step>0?'#next-property':'#prev-property');
  };
  $('#next-property').onclick=()=>change(1);
  $('#prev-property').onclick=()=>change(-1);
  if (focus) $(focus).focus({preventScroll:true});
  const picture=$('dialog .detail');
  if(!motion.matches) picture.animate([{opacity:.35},{opacity:1}],{duration:245});
  let start;
  picture.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  picture.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1);
    start=null;
  },{passive:true});
  $('#save').onclick=()=>{
    saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    $('#save').textContent=saveLabel(i);
    $('#save').setAttribute('aria-pressed',saved.includes(i));
    markSaved();
  };
}
panel.addEventListener('keydown',e=>{
  if(!$('#next-property')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    $(e.key==='ArrowLeft'?'#prev-property':'#next-property').click();
  }
});
function shortlist(){
  display(`<div class="inner"><div class="eyebrow">${brand}</div><h2>Saved places</h2>`+
    (saved.length?saved.map(i=>`<button class="saved-line" data-item="${i}"><img alt="" src="assets/${items[i][2]}.webp"><span>${items[i][0]}<small>${items[i][1]}</small></span>↗</button>`).join(''):'<p>Open a property and select Save to keep it here on this device.</p><button class="action" data-item="0">Browse the collection ↗</button>')+'</div>');
}
function inquiry(topic){
  const today=new Date();
  today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  const min=today.toISOString().slice(0,10);
  display(`<form class="inner" id="request"><div class="eyebrow">${brand}</div><h2>${topic}</h2><p>Prepare a personal request.</p>
    <label>Your name<input required maxlength="80" name="guest" autocomplete="name" placeholder="Full name"></label>
    <div class="row"><label>Preferred date<input type="date" name="date" required min="${min}"></label>
    <label>${choice[0]}<select name="preference">${choice.slice(1).map(t=>'<option>'+t+'</option>').join('')}</select></label></div>
    <label>Notes<textarea name="notes" maxlength="1200" placeholder="What would you like to know?"></textarea></label>
    <button class="action">Prepare request ↗</button><p class="note">Concept site. You can copy or download your draft. Nothing is sent or booked.</p></form>`);
  $('#request').onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(e.target);
    const draft=[brand+' — '+topic,data.get('guest'), 'Preferred date: '+data.get('date'),choice[0]+': '+data.get('preference'),data.get('notes')].join('\n');
    display('<div class="inner"><div class="eyebrow">Private draft</div><h2>Your request</h2><textarea aria-label="Your request" readonly></textarea><p class="note">Save this draft for your records. No request has been sent.</p><div class="row"><a class="action" download="request.txt">Download draft ↓</a><button id="copy" class="pill">Copy text</button></div></div>');
    $('.inner textarea').value=draft;
    $('.inner a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(draft);
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(draft);$('#copy').textContent='Copied'}
      catch{$('.inner textarea').select();$('#copy').textContent='Select and copy'}
    };
  };
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.menu'))toggleMenu(false);
  const el=e.target.closest('button,a');
  if(!el)return;
  if(el.hasAttribute('data-item'))detail(+el.dataset.item);
  if(el.dataset.inquire)inquiry(el.dataset.inquire);
  if(el.hasAttribute('data-saved'))shortlist();
});
const {mode,price,area}=$('#search').elements;
function prices(){
  const rent=mode.selectedIndex;
  price.innerHTML='<option>Any price</option>'+(rent?'<option>Up to $9k/mo</option><option>Over $9k/mo</option>':'<option>Up to $2M</option><option>Over $2M</option>');
  $$('[data-mode]').forEach((b,i)=>b.classList.toggle('active',i===rent));
}
prices();
mode.onchange=prices;
$$('[data-mode]').forEach((b,i)=>b.onclick=()=>{mode.selectedIndex=i;prices();area.selectedIndex=0;$('#search').requestSubmit()});
const listingCards=$$('#homes .tile');
const pricesInUSD=[3850000,1740000,6200,8900,1580000,12500];
const rental=i=>items[i][1].includes('/mo');
listingCards.forEach((el,i)=>{
  el.querySelector('figure').dataset.badge=rental(i)?'For rent':'For sale';
  const stats=document.createElement('span');
  stats.className='stats';
  stats.textContent=items[i][3].split('. ')[0];
  el.append(stats);
});
let activeMode=null;
function runSearch(all=false, regionOnly=false){
  activeMode=all||regionOnly?null:mode.selectedIndex;
  if(all) {area.selectedIndex=0;price.selectedIndex=0;$('#sort').selectedIndex=0}
  const list=$('#homes .grid'),sort=$('#sort').value;
  const ordered=listingCards.map((_,i)=>i);
  if(sort!=='default')ordered.sort((i,j)=>Number(rental(i))-Number(rental(j))||(pricesInUSD[i]-pricesInUSD[j])*(sort==='asc'?1:-1));
  let count=0;
  for(const i of ordered){
    const el=listingCards[i],info=items[i][1];
    const low=pricesInUSD[i]<=(rental(i)?9000:2000000);
    el.hidden=!!((activeMode!==null && rental(i)!==Boolean(activeMode)) ||
      (area.selectedIndex && !info.startsWith(area.value)) ||
      (price.selectedIndex && low!==(price.selectedIndex===1)));
    list.append(el);
    if(!el.hidden)count++;
  }
  const filters=$('#chips');
  filters.replaceChildren();
  const addFilter=(el,fn)=>{
    const b=document.createElement('button');
    b.textContent=el.selectedOptions[0].text+'  ×';
    b.setAttribute('aria-label','Remove '+el.selectedOptions[0].text);
    b.onclick=fn;
    filters.append(b);
  };
  if(activeMode!==null)addFilter(mode,()=>{price.selectedIndex=0;runSearch(false,true)});
  if(area.selectedIndex)addFilter(area,()=>{area.selectedIndex=0;runSearch(false,activeMode===null)});
  if(price.selectedIndex)addFilter(price,()=>{price.selectedIndex=0;runSearch()});
  if(!filters.childElementCount && sort!=='default')filters.textContent='Sale prices first, then monthly rents.';
  $('#result').textContent=count===items.length?'Featured homes':count+' '+(count===1?'home':'homes')+(activeMode===null?'':activeMode?' for rent':' for sale');
  $('#reset').hidden=!filters.childElementCount && sort==='default';
  $('#empty').hidden=!!count;
}
$('#search').onsubmit=e=>{e.preventDefault();runSearch();$('#homes').scrollIntoView()};
$('#sort').onchange=()=>runSearch(false,activeMode===null);
$('#reset').onclick=()=>{$('#search').reset();prices();runSearch(true)};
const districts=[
 ['coast','Pacific Coast Highway at Malibu',$('#area-description').textContent],
 ['p1','A cabin under the oaks in Topanga','Canyon trails weave between oak trees and hillside studios. Look for a shaded deck and a little space between neighbors.'],
 ['p2','An open lounge in Santa Monica','Bike to the farmers market and take the long way back along the beach. These apartments keep the city close at hand.']
];
let district=0;
function swapView(img,src,alt){
  const loader=new Image();
  img.dataset.wanted=src;
  loader.onload=()=>{
    if(img.dataset.wanted!==src)return;
    img.src=src;img.alt=alt;
    if (!motion.matches) img.animate([{opacity:.25,transform:'scale(1.09)'},{opacity:1,transform:'scale(1)'}],{duration:800,easing:'cubic-bezier(.16,.75,.2,1)'});
  };
  loader.src=src;
}
$$('.tour-tabs button').forEach((b,i)=>b.onclick=()=>{
  $$('.tour-tabs button').forEach(el=>el.setAttribute('aria-pressed',b===el));
  swapView($('.hero>.cover'),'assets/'+b.dataset.scene+'.webp',i?districts[0][1]:'Poolside at sunset');
});
$$('.area-select button').forEach((button,i)=>button.onclick=()=>{
  if(i===district)return;
  district=i;
  $$('.area-select button').forEach(b=>b.setAttribute('aria-pressed',b===button));
  const [photo,alt,desc]=districts[i];
  swapView($('#area-image'),'assets/'+photo+'.webp',alt);
  $('#area-name').textContent=button.textContent;
  $('#area-count').textContent='0'+(i+1)+' – 03';
  $('#area-description').textContent=desc;
  $('#area-find').textContent='See '+button.textContent+' homes ↗';
  if(!motion.matches) $('.area-copy').animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:360});
});
$('#area-find').onclick=()=>{
  area.selectedIndex=district+1;
  price.selectedIndex=0;
  runSearch(false,true);
  $('#homes').scrollIntoView();
};
