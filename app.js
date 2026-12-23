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
function detail(i){
  const [name,info,photo,body]=items[i];
  display(`<img class="detail" src="assets/${photo}.webp" alt="${name}">
    <div class="inner"><div class="eyebrow">${brand}</div><h2>${name}</h2>
    <b>${info}</b><p>${body}</p><div class="row"><button class="action" data-inquire="${name}">${cta} ↗</button>
    <button class="pill" id="save">${saveLabel(i)}</button></div></div>`);
  $('#save').onclick=()=>{
    saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    $('#save').textContent=saveLabel(i);
  };
}
function shortlist(){
  display(`<div class="inner"><div class="eyebrow">${brand}</div><h2>Saved places</h2>`+
    (saved.length?saved.map(i=>`<p><button data-item="${i}">${items[i][0]} ↗</button></p>`).join(''):'<p>Open a property and select Save to keep it here on this device.</p>')+'</div>');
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
function runSearch(all=false){
  let count=0;
  $$('.tile').forEach((el,i)=>{
    const info=items[i][1];
    const rent=info.includes('/mo');
    const cost=Number(info.split('$')[1].replace(/[^0-9]/g,''));
    const low=cost<=(rent?9000:2000000);
    el.hidden=!all && (rent!==!!mode.selectedIndex || (area.selectedIndex && !info.startsWith(area.value)) || (price.selectedIndex && low!==(price.selectedIndex===1)));
    if(!el.hidden)count++;
  });
  $('#result').textContent=all?'Featured homes':count+' '+(count===1?'home':'homes')+(mode.selectedIndex?' for rent':' for sale');
  $('#reset').hidden=all;
  $('#empty').hidden=!!count;
}
$('#search').onsubmit=e=>{e.preventDefault();runSearch();$('#homes').scrollIntoView()};
$('#reset').onclick=()=>{$('#search').reset();prices();runSearch(true)};
