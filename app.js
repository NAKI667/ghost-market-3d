const $=s=>document.querySelector(s), main=$('main'),box=$('dialog')
function get(k,v){try{return localStorage.getItem(k)||v}catch{return v}}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
let en=get('pk-lang','tr')==='en',light=get('pk-theme','dark')==='light',current=0,uid=0
const t=(a,b)=>en?b:a, view=()=>['#A','#B','#C'].includes(location.hash)?location.hash[1]:'A'
function readCounts(key, initial, limit) {
  try {
    const values=JSON.parse(get(key,'null'))
    if(Array.isArray(values) && values.length===4 &&
      values.every(n=>Number.isSafeInteger(n) && n>=0 && n<=limit))return values
  } catch {}
  return initial
}
const cart=readCounts('ghost-cart',[0,0,0,0],999)
const kit=readCounts('ghost-kit',[1,0,1,0],1)
const prices=[45,89,19,35]
const money=n=>new Intl.NumberFormat(en?'en-US':'tr-TR',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)
const name=i=>['Echo','Vault','Blink','Veil'][i],info=i=>[t('Hesaplarına tek dokunuşla erişmek için USB-C güvenlik anahtarı.','A USB-C security key for one-touch access to your accounts.'),t('Özel dosyaların için şifreli, taşınabilir bir disk.','An encrypted portable drive for your private files.'),t('Kameranı tek hareketle kapatan ince sürgü.','A slim webcam cover that slides shut in one move.'),t('Temassız kartların için sinyal korumalı kılıf.','A signal-blocking sleeve for contactless cards.')][i]
const icon=(d,w=20)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
function art(i){
const u='g'+uid++,paint=k=>'url(#'+u+k+')',metal=paint(0),edge=paint(1),ink=paint(2),purple=paint(3)
const defs=['#fafafa #b5b5bc #f6f6f8 #c1c1c9 #888894','#54545d #ebebed #6a6a72 #222227 #9999a4 #27272f','#535359 #303034 #18181c #29292f','#d3bcff #9560fc #6D28D9 #39156f'].map((s,k)=>{let c=s.split(' ');return '<linearGradient id="'+u+k+'" x2="'+(k===1?'100%':'28%')+'" y2="'+(k===1?'0%':'100%')+'">'+c.map((v,j)=>'<stop offset="'+j/(c.length-1)+'" stop-color="'+v+'"/>').join('')+'</linearGradient>'}).join('')
const r=(x,y,w,h,b,f,s='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" fill="${f}" stroke="${s}"/>`
const c=(x,y,b,f,s='none')=>`<circle cx="${x}" cy="${y}" r="${b}" fill="${f}" stroke="${s}"/>`
const logo=(x,y,f)=>`<g transform="translate(${x} ${y})" fill="${f}"><path fill-rule="evenodd" d="M-13 12V0a13 13 0 0 1 26 0v12l-6-4-7 5-7-5ZM-6-3v6h4v-6ZM2-3v6h4v-6Z"/></g>`
const rep=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
let shape=[
r(31,191,108,69,15,edge)+r(31,184,112,64,14,metal)+r(30,186,21,64,10,edge)+r(33,191,13,55,7,'#17161b')+r(38,197,4,42,2,'#817c89')+r(108,149,392,154,69,edge)+r(108,138,392,152,69,metal,'#f3f3f6')+r(116,142,381,143,66,ink,'#777780')+logo(174,214,'#ededf0')+c(307,214,58,'#121116','#59575f')+c(307,214,52,purple)+c(307,214,46,ink,'#c3a5ff')+rep(6,j=>c(307,214,8+j*6,'none','#76747f'))+c(441,214,31,edge)+c(441,214,26,'var(--bg)'),
r(71,95,378,266,42,edge)+r(71,80,378,266,42,metal,'#eee')+r(81,89,358,248,35,ink)+rep(29,j=>r(103+j*7,105,4,217,2,edge))+r(321,108,98,210,24,ink,'#55555d')+logo(370,160,'white')+r(345,276,50,8,4,purple)+r(353,278,34,2,1,'#cfb4ff'),
r(30,139,460,180,90,edge)+r(30,126,460,180,90,metal,'white')+r(39,134,442,164,82,ink)+c(128,216,67,'#111115','#676771')+c(128,216,53,edge)+c(128,216,49,'#09090c')+c(128,216,34,'#21193a')+c(128,216,22,'#09080e')+c(115,202,8,'#ae93ff')+r(200,142,272,149,76,purple)+logo(283,216,'#fff')+rep(7,j=>r(355+j*10,178,5,76,3,'#472085')),
r(119,101,292,283,27,edge)+r(123,47,281,313,24,purple)+r(117,74,282,287,24,metal)+r(117,99,286,281,22,ink)+r(118,110,284,268,20,'#16161b')+'<path d="M119 192L400 118V356Q400 378 376 378H143Q119 378 119 356Z" fill="'+ink+'" stroke="#53535c"/><path d="M128 199L392 130V351Q392 369 374 369H145Q128 369 128 351Z" fill="none" stroke="#777781" stroke-dasharray="5 5"/>'+logo(166,323,'#cccbd0')][i]
return `<svg class="art" viewBox="0 0 520 440" aria-hidden="true"><defs>${defs}</defs><g transform="rotate(${[-32,16,-20,14][i]} 260 220)">${shape}</g></svg>`
}
const add=(i,short=false)=>`<button class="${short?'circle':'primary'}" data-add="${i}" aria-label="${name(i)} · ${t('Sepete ekle','Add to bag')}">${short?'':t('Sepete ekle','Add to bag')}<span>＋</span></button>`
function head(){
save('ghost-cart',JSON.stringify(cart))
save('ghost-kit',JSON.stringify(kit))
$('#cart').innerHTML=icon('M4 7h16l1 14H3L4 7M8 9V6a4 4 0 0 1 8 0v3')+t('Sepet','Bag')+'<span class="count">'+cart.reduce((a,b)=>a+b,0)+'</span>'
}
// CSS 3D model. Each product has a front, a core and a rear shell.
let pitch = 0, yaw = 0, expanded = false, drag = null
const geometry = [
  [108,138,392,154,70,-32],
  [71,80,378,266,42,16],
  [30,126,460,180,90,-20],
  [117,99,286,281,22,14]
]

function layer(i, type) {
  const [x,y,w,h,r,a] = geometry[i]
  const center = h/2
  const rect = (inset, fill, stroke) =>
    `<rect x="${inset}" y="${inset}" width="${w-2*inset}" height="${h-2*inset}" rx="${Math.max(4,r-inset)}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
  const series = (n, draw) => Array.from({length:n}, (_,j)=>draw(j)).join('')
  const connector = i===0 ? '<rect x="-77" y="46" width="97" height="67" rx="14" fill="#909099"/>' : ''
  const circuit = rect(9,'#272039','#936bdc') +
    series(9,j=>`<path d="M${w/2} ${center-40+j*10} h46 l23 ${j*3-11} H${w-35} M${w/2} ${center-40+j*10} h-48 l-21 ${j*3-11} H35" fill="none" stroke="#ad8aed" stroke-width="2"/>`) +
    `<rect x="${w/2-48}" y="${center-48}" width="96" height="96" rx="7" fill="#121215" stroke="#b5b5c2"/>
    <rect x="${w/2-24}" y="${center-24}" width="48" height="48" rx="4" fill="#6D28D9"/>`+
    series(8,j=>`<circle cx="39" cy="${center-36+10*j}" r="3" fill="#ecc997"/>`)
  const core = [
    circuit,
    circuit+series(3,j=>`<rect x="${76+j*80}" y="25" width="66" height="47" rx="5" fill="#16151e" stroke="#746990"/>`),
    rect(8,'#797883','#bebcc5')+rect(19,'#19191e','#393942')+'<circle cx="92" cy="90" r="54" fill="#060608" stroke="#874cdf" stroke-width="6"/><path d="M190 90H390" stroke="#aaaab1" stroke-width="9" stroke-linecap="round"/>',
    rect(6,'#93929c','#e6e4f1')+series(28,j=>`<path d="M20 ${20+j*9}h246M${20+j*9} 20v241" stroke="#4e4d55" stroke-width="3"/>`)
  ][i]
  const rear = rect(0,'#242429','#95959e')+rect(9,'#303038','#111114')+
    series(5,j=>`<rect x="${w/2-27+j*12}" y="${center-18}" width="5" height="36" rx="2" fill="${j===2?'#965cf9':'#939499'}"/>`)
  const shell = rect(0,'#595961','#95959e')
  return `<svg viewBox="0 0 520 440" aria-hidden="true"><g transform="rotate(${a} 260 220) translate(${x} ${y})">${connector}${type==='core'?core:type==='rear'?rear:shell}</g></svg>`
}
function model(i) {
  const label=t('Sürükle veya ok tuşlarıyla döndür. Home ile sıfırla.','Drag or use arrow keys to rotate. Home to reset.')
  const edge=layer(i,'edge')
  const stack = Array.from({length:13},(_,j)=>`<div class="edge" style="transform:translateZ(${j-6}px)">${edge}</div>`).join('')
  return `<div class="stage">
    <div class="orbit" tabindex="0" role="group" aria-label="${name(i)}. ${label}" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home">
      <div class="object" aria-hidden="true">
        <div class="rear">${layer(i,'rear')}</div>${stack}
        <div class="core">${layer(i,'core')}</div>
        <div class="front">${art(i)}</div>
      </div>
    </div>
    <div class="inspect">
      <button id="left" aria-label="${t('Sola döndür','Rotate left')}">${icon('M4 11a8 8 0 1 1 2 7M4 5v6h6')}</button>
      <button id="split" aria-pressed="${expanded}">${icon('M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',17)}<span></span></button>
      <button id="right" aria-label="${t('Sağa döndür','Rotate right')}">${icon('M20 11a8 8 0 1 0-2 7M20 5v6h-6')}</button>
      <button id="reset" aria-label="${t('Sıfırla','Reset')}">${icon('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 12h6')}</button>
    </div>
    <p class="hint"></p>
  </div>`
}
function orient() {
  const obj=$('.object')
  window.updateGhostStudio?.($('.orbit'),current,pitch,yaw,expanded,!!drag)
  if (!obj) return
  obj.classList.toggle('expanded',expanded)
  obj.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${expanded ? .56 : 1})`
  $('#split').setAttribute('aria-pressed',expanded)
  $('#split span').textContent=expanded?t('Birleştir','Assemble'):t('Katmanlar','Layers')
  const core=[t('Güvenlik çipi','Security chip'),t('Bellek','Memory'),t('Kızak','Slide rail'),t('Koruyucu örgü','Shield mesh')][current]
  $('.hint').textContent=expanded?t('Kapak · '+core+' · Taban','Cover · '+core+' · Base'):t('Sürükleyerek veya ok tuşlarıyla döndür','Drag or use arrow keys to rotate')
}
function resetPose() {
  pitch=0
  yaw=0
  expanded=false
  drag=null
  orient()
}
main.addEventListener('pointerdown',e=>{
  const area=e.target.closest('.orbit')
  if(!area || !e.isPrimary || e.button!==0)return
  area.focus({preventScroll:true})
  area.setPointerCapture(e.pointerId)
  area.classList.add('dragging')
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,pitch,yaw}
})
main.addEventListener('pointermove',e=>{
  if(!drag || drag.id!==e.pointerId)return
  yaw=drag.yaw+(e.clientX-drag.x)*.72
  pitch=drag.pitch-(e.clientY-drag.y)*.72
  orient()
})
main.addEventListener('lostpointercapture',e=>{
  if(drag?.id===e.pointerId){
    drag=null
    e.target.classList.remove('dragging')
  }
})
main.addEventListener('keydown',e=>{
  if(!e.target.matches('.orbit'))return
  switch(e.key){
    case 'ArrowRight': yaw+=15;break
    case 'ArrowLeft': yaw-=15;break
    case 'ArrowUp': pitch+=15;break
    case 'ArrowDown': pitch-=15;break
    case 'Home': resetPose();break
    default:return
  }
  e.preventDefault()
  orient()
})

function render(){
document.body.classList.toggle('light',light)
document.documentElement.lang=en?'en':'tr'
$('#theme').innerHTML=icon(light?'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z':'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',17)
$('#theme').ariaLabel=light?t('Koyu tema','Dark theme'):t('Açık tema','Light theme')
$('#lang').textContent=t('EN','TR')
document.querySelectorAll('[data-view]').forEach((b,j)=>{b.setAttribute('aria-pressed',b.dataset.view===view());b.textContent=[t('Vitrin','Spotlight'),t('Koleksiyon','Collection'),t('Set','Kit')][j]})
head()
$('footer').innerHTML=t('Kurgusal mağaza · Sipariş ve ödeme kapalı.','Fictional store · Orders and payments disabled.')+'<small>GHOST MARKET / USD</small>'
let i=current
if(view()==='A')main.innerHTML=`<div class="feature"><section class="copy"><div class="label">0${i+1} / 04 &nbsp; ${[t('Kimlik','Identity'),t('Depolama','Storage'),t('Gizlilik','Privacy'),t('Koruma','Protection')][i]}</div><h1>${name(i)}</h1><p class="desc">${info(i)}</p><div class="actions"><strong class="price">${money(prices[i])}</strong>${add(i)}</div></section>${model(i)}</div><div class="strip">${prices.map((_,j)=>`<button class="pick" data-pick="${j}" aria-pressed="${j===i}">${art(j)}<span><small>0${j+1}</small>${name(j)}</span></button>`).join('')}<button class="circle" id="next" aria-label="${t('Sonraki ürün','Next product')}">${icon('M4 12h16m-7-7 7 7-7 7')}</button></div>`
if(view()==='B')main.innerHTML='<div class="row ed"><h1>'+t('Koleksiyon','Collection')+'</h1><small>'+t('04 ÜRÜN','04 OBJECTS')+'</small></div>'+prices.map((p,j)=>`<article class="entry"><small>0${j+1}</small><h2><button data-detail="${j}">${name(j)}</button></h2>${art(j)}<p>${info(j)}</p><div class="actions"><span class="price">${money(p)}</span>${add(j,true)}</div></article>`).join('')
if(view()==='C')main.innerHTML=`<div class="builder"><div class="case"><strong>GHOST / KIT</strong>${kit.map((k,j)=>`<button class="slot" aria-pressed="${!!k}" data-kit="${j}" aria-label="${name(j)}">${art(j)}</button>`).join('')}</div><section><div class="label">${kit.reduce((a,b)=>a+b,0)} / 4 ${t('SEÇİLDİ','SELECTED')}</div><h1>${t('Setini kur','Build your kit')}</h1>${kit.map((k,j)=>`<button class="choose" data-kit="${j}" aria-pressed="${!!k}"><span class="check">${k?icon('M5 12l5 5L20 7',16):''}</span>${name(j)}<span>${money(prices[j])}</span></button>`).join('')}<div class="actions"><span class="price">${money(total(kit))}</span><button class="primary" id="addSet" ${kit.some(Boolean)?'':'disabled'}>${t('Seti sepete ekle','Add kit to bag')} <span>＋</span></button></div></section></div>`
orient()
}
function total(a){return a.reduce((sum,n,i)=>sum+n*prices[i],0)}
function show(){
head()
box.innerHTML=`<div class="row"><h2 id="title">${t('Sepet','Bag')}</h2><button id="close" class="circle" aria-label="${t('Kapat','Close')}">${icon('M6 6l12 12M18 6L6 18')}</button></div>`+(cart.some(Boolean)?cart.map((n,i)=>n?`<div class="line row">${art(i)}<div><strong>${name(i)}</strong><div class="qty"><button data-minus="${i}" aria-label="${name(i)} −">−</button>${n}<button data-plus="${i}" ${n>=999?"disabled":""} aria-label="${name(i)} +">+</button></div><button class="remove" data-remove="${i}" aria-label="${name(i)} · ${t('Kaldır','Remove')}">${t('Kaldır','Remove')}</button></div>${money(n*prices[i])}</div>`:'').join(''):'<p>'+t('Sepetin boş.','Your bag is empty.')+'</p>')+'<div class="row sum" role="status">'+t('Toplam','Total')+'<strong>'+money(total(cart))+'</strong></div><p>'+t('Demo mağaza · Ödeme kapalı.','Demo store · Checkout disabled.')+'</p>'
if(!box.open)box.showModal()
}
let focusProduct = false
document.addEventListener('click',e=>{
const b=e.target.closest('button')
if(!b)return
const d=b.dataset
if('detail' in d){current=+d.detail;focusProduct=true;resetPose();location.hash='A';return}
if(b.id==='left'||b.id==='right'){yaw+=b.id==='left'?-30:30;orient();return}
if(b.id==='reset'){resetPose();return}
if(b.id==='split'){
  if(expanded)resetPose()
  else {expanded=true;pitch=-50;yaw=24;orient()}
  return
}
if('pick' in d||b.id==='next')resetPose()
if('remove' in d){cart[d.remove]=0;show();$('#close').focus();return}
if(d.view){location.hash=d.view;return}
if(b.id==='close'){box.close();return}
if(b.id==='cart'){show();return}
if('add'in d||b.id==='addSet'){cart.forEach((n,i)=>cart[i]=Math.min(999,n+(b.id==='addSet'?kit[i]:Number(i===+d.add))));show();return}
if('minus' in d || 'plus' in d){
  const i=d.minus ?? d.plus
  cart[i]+=d.minus ? -1 : 1
  show()
  const action=d.minus || cart[i]===999 ? 'minus' : 'plus'
  const next=box.querySelector('[data-'+action+'="'+i+'"]')
  ;(next || $('#close')).focus()
  return
}
if(b.id==='theme'){light=!light;save('pk-theme',light?'light':'dark')}
if(b.id==='lang'){en=!en;save('pk-lang',en?'en':'tr')}
if('pick'in d)current=+d.pick
if(b.id==='next')current=(current+1)%4
if('kit'in d)kit[d.kit]=1-kit[d.kit]
const focus=main.contains(b)?Array.from(main.querySelectorAll('button')).indexOf(b):-1
render()
if('kit' in d && kit[d.kit])$('.slot[data-kit="'+d.kit+'"]').classList.add('placed')
if(focus>=0)main.querySelectorAll('button')[focus]?.focus({preventScroll:true})
})
window.onhashchange=()=>{
  box.close();drag=null;render();window.scrollTo(0,0)
  if(focusProduct && view()==='A')$('.orbit').focus({preventScroll:true})
  focusProduct=false
}
render()
