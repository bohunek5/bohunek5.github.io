'use strict';
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const catalog=!!$('#flota');
const params=new URLSearchParams(location.search);
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date());
const asDate=s=>new Date(s+'T12:00:00Z');
const iso=d=>d.toISOString().slice(0,10);
const shift=(s,n)=>iso(new Date(asDate(s).getTime()+n*86400000));
function valid(s){
 return /^\d{4}-\d\d-\d\d$/.test(s) && s>=today && s<'9999-12-31' && Number.isFinite(+asDate(s)) && iso(asDate(s))===s;
}
const format=s=>s.split('-').reverse().join('.');
const notice='Dostępność potwierdza armator.';
const qFrom=params.get('od'),qTo=params.get('do');
const state={
 from:valid(qFrom)&&valid(qTo)&&qTo>qFrom?qFrom:'',
 to:valid(qFrom)&&valid(qTo)&&qTo>qFrom?qTo:'',
 crew:/^([1-9]|10)$/.test(params.get('osoby'))?params.get('osoby'):'',
 model:[...$('#request').elements.boat.options].find(o=>o.value===params.get('model'))?.value||'',
 filter:['small','large','fav'].includes(params.get('typ'))?params.get('typ'):'all'
};
function query(){
 const q=new URLSearchParams();
 for(const [k,v] of Object.entries({od:state.from,do:state.to,osoby:state.crew,model:state.model,typ:state.filter==='all'?'':state.filter})){
   if(v)q.set(k,v);
 }
 return q.size?'?'+q:'';
}
function syncLinks(){
 const suffix=query();
 all('a[href]:not([href^="#"])').forEach(a=>{
  const u=new URL(a.href);
  if(u.origin!==location.origin)return;
  u.search=suffix;
  const boat=$('[data-product]')?.dataset.product;
  if(boat&&['kontakt','cennik'].includes(a.dataset.section))u.searchParams.set('model',boat);
  a.href=u.href;
 });
}
function dateInfo(){
 const pieces=[];
 if(state.from)pieces.push(format(state.from)+' – '+format(state.to));
 if(state.crew)pieces.push($('#request').elements.crew.querySelector(`[value="${state.crew}"]`).text);
 return pieces.join(' · ');
}

// Menu nawigacji
function menus(){
 const toggle=$('#toggle'), nav=$('#nav'), open=$('#open-fleet'), list=$('#jump-fleet');
 function submenu(on){
  open.setAttribute('aria-expanded',on);
  list.hidden=!on;
 }
 function main(on){
  toggle.setAttribute('aria-expanded',on);
  nav.classList.toggle('expanded',on);
  if(!on)submenu(false);
 }
 toggle.onclick=()=>{
  const expanded=!nav.classList.contains('expanded');
  main(expanded);
  if(expanded)nav.querySelector('a').focus();
 };
 open.onclick=()=>submenu(list.hidden);
 document.addEventListener('click',e=>{
  if(!e.target.closest('.flyout'))submenu(false);
  if(!e.target.closest('header')||e.target.closest('a, [data-ask]'))main(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!list.hidden){submenu(false);open.focus()}
  else if(nav.classList.contains('expanded')){main(false);toggle.focus()}
 });
 document.addEventListener('focusin',e=>{
  if(!e.target.closest('.flyout'))submenu(false);
  if(!e.target.closest('header'))main(false);
 });
 matchMedia('(max-width:960px)').addEventListener('change',()=>main(false));
}

// Lista ulubionych pozostaje tylko w tej przeglądarce.
const favKey='lik-oferta-favorites';
let favorites=new Set();
try{favorites=new Set(JSON.parse(localStorage.getItem(favKey)||'[]').filter(id=>typeof id==='string'))}catch{}
function paintHearts(){
 all('[data-fav]').forEach(button=>button.setAttribute('aria-pressed',favorites.has(button.dataset.fav)));
 if(catalog)$('#saved').textContent=favorites.size?'('+favorites.size+')':'';
}
all('[data-fav]').forEach(button=>button.onclick=()=>{
 const id=button.dataset.fav;
 if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 try{localStorage.setItem(favKey,JSON.stringify([...favorites]))}catch{}
 paintHearts();
 if(catalog&&state.filter==='fav')filterFleet();
});
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 try{favorites=new Set(JSON.parse(localStorage.getItem(favKey)||'[]'))}catch{}
 paintHearts();
 if(catalog)filterFleet();
});
function updateFinder(){
 $('#date0').textContent=state.from?format(state.from):'Wybierz datę';
 $('#date1').textContent=state.to?format(state.to):'Wybierz datę';
 syncLinks();
}
function filterFleet(jump=false){
 updateFinder();
 if(!catalog)return;
 const cards=all('.card');
 let total=0;
 for(const el of cards){
  const b=el.dataset;
  const match=(!state.model||state.model===b.id)&&Number(state.crew)<=Number(b.capacity);
  const tab=state.filter==='all'||(state.filter==='small'&&+b.length<=7.5)||(state.filter==='large'&&+b.length>7.5)||(state.filter==='fav'&&favorites.has(b.id));
  el.hidden=!(match&&tab);
  if(!el.hidden)total++;
 }
 all('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.filter===state.filter));
 const onlyFav=state.filter==='fav'&&!favorites.size;
 $('.empty').hidden=total>0;
 $('.empty h3').textContent=onlyFav?'Nie masz jeszcze ulubionych jachtów':'Nie znaleźliśmy takiego jachtu';
 $('.empty p').textContent=onlyFav?'Kliknij serce przy wybranym modelu, aby zapisać go na później.':'Zmień liczbę osób lub pokaż wszystkie modele. Możesz też zadzwonić do nas i poprosić o pomoc w wyborze.';
 $('#results').hidden=!query();
 const summary=[`Pasujące modele: ${total} z ${cards.length}`,dateInfo(),state.model?$('#model').selectedOptions[0].text:''].filter(Boolean).join(' · ');
 $('#count').textContent=summary+(state.from?' · '+notice:'');
 const hash=jump?'#flota':location.hash;
 history.replaceState(null,'',location.pathname+query()+hash);
 if(jump)$('#flota').scrollIntoView();
}
function mountFinder(){
 const model=$('#model'),crew=$('#crew');
 model.value=state.model;
 crew.value=state.crew;
 function read(){
  state.crew=crew.value;
  state.model=model.value;
 }
 model.onchange=crew.onchange=()=>{read();syncLinks()};
 $('#search').onsubmit=e=>{
  e.preventDefault();read();state.filter='all';
  if(catalog)filterFleet(true);
  else location.assign(e.currentTarget.action+query());
 };
 all('.field:has(select)').forEach(field=>field.addEventListener('click',event=>{
  const select=field.querySelector('select');
  if(event.target===select||!select.showPicker)return;
  try{select.focus();select.showPicker();event.preventDefault()}catch{}
 }));
 all('[data-filter]').forEach(btn=>btn.onclick=()=>{
  read();
  state.filter=btn.dataset.filter;
  filterFleet();
 });
 if(catalog)$('#reset').onclick=$('.empty button').onclick=()=>{
  state.filter='all';
  state.crew=crew.value=state.model=model.value=state.from=state.to='';
  filterFleet();
  $('[data-filter=all]').focus({preventScroll:true});
 };

 filterFleet();
 calendar();
}
function compass(){
 const rose=$('.rose'),answer=$('.course-info'),northText=answer.textContent;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 all('[data-dir]').forEach(button=>button.onclick=()=>{
  const south=button.dataset.dir==='south';
  rose.classList.toggle('south',south);
  answer.textContent=south?'Na południe popłyniesz przez Niegocin, a dalej szlakiem kanałów w stronę Mikołajek i jeziora Śniardwy.':northText;
  all('[data-dir]').forEach(b=>b.setAttribute('aria-pressed',b===button));
 });
 rose.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  const box=rose.getBoundingClientRect();
  rose.style.setProperty('--tilt',((e.clientX-box.left)/box.width-.5)*24+'deg');
  rose.style.setProperty('--pitch',(1-(e.clientY-box.top)/box.height)*22+'deg');
 });
 rose.onpointerleave=()=>{rose.style.removeProperty('--tilt');rose.style.removeProperty('--pitch')};
}
function film(){
 const video=$('#film'),toggle=$('#pause'),cues=all('[data-cue]');
 const scenes=['Na Mazurach','Niegocin','Śniardwy'], times=[0,10.36,16.36,23];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let active=-1,visible=true,automatic=!motion.matches&&!navigator.connection?.saveData;
 if(!video||!toggle)return;
 video.muted=true;
 const portrait=matchMedia('(max-width:600px)');
 let stream=portrait.matches?'rejs-small.mp4':'rejs.mp4', URLForSeek, pending;
 video.poster=portrait.matches?'zagiel-m.webp':'zagiel.webp';
 portrait.addEventListener('change',()=>{
  stream=portrait.matches?'rejs-small.mp4':'rejs.mp4';
  video.poster=portrait.matches?'zagiel-m.webp':'zagiel.webp';
  if(URLForSeek)URL.revokeObjectURL(URLForSeek);
  URLForSeek=pending=null;
  if(video.hasAttribute('src')){video.src=stream;resume()}
 });
 function update(){
  const t=video.currentTime;
  const i=t<times[1]?0:t<times[2]?1:2;
  if(i!==active){
   active=i;
   $('#lake').textContent=scenes[i];
   cues.forEach((cue,n)=>{
    cue.setAttribute('aria-pressed',n===i);
    cue.style.setProperty('--played',n<i?1:0);
   });
  }
  cues[i].style.setProperty('--played',Math.min(1,(t-times[i])/(times[i+1]-times[i])));
 }
 function status(){
  toggle.classList.toggle('playing',!video.paused);
  toggle.setAttribute('aria-label',video.paused?'Odtwórz film':'Wstrzymaj film');
 }
 function play(){
  if(!video.hasAttribute('src'))video.src=stream;
  video.play().catch(status);
 }
 function resume(){
  if(automatic&&visible&&!document.hidden)play();else video.pause();
 }
 toggle.onclick=()=>{
  automatic=video.paused;
  resume();
 };
 video.onplay=video.onpause=status;
 video.ontimeupdate=update;
 video.onerror=()=>{$('.reel-play').hidden=true};
 // Lokalny serwer Pythona nie zawsze obsługuje żądania zakresowe.
 // Dociągnij pełny plik tylko na żądanie przewinięcia poza dostępny bufor.
 cues.forEach((cue,i)=>cue.onclick=async()=>{
  const target=times[i]+(i ? 0.4 : 0);
  automatic=true;
  const src=stream;
  if(!video.seekable.length || target>video.seekable.end(video.seekable.length-1)){
   try{
    pending??=fetch(src).then(r=>{if(!r.ok)throw Error('video');return r.blob()});
    const blob=await pending;
    if(src!==stream)return;
    if(!URLForSeek){URLForSeek=URL.createObjectURL(blob);video.src=URLForSeek}
   }catch{pending=null;play();return}
  }
  video.currentTime=target;resume();update();
 });
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(video);
 document.addEventListener('visibilitychange',resume);
 motion.addEventListener('change',()=>{automatic=!motion.matches;resume()});
 if(!motion.matches){
  let queued=false;
  window.addEventListener('scroll',()=>{
   if(queued||!visible||motion.matches)return;
   queued=true;
   requestAnimationFrame(()=>{
    const scroll=Math.min(scrollY,$('.hero').offsetHeight);
    $('.panorama').style.transform='translate3d(0,'+scroll*.2+'px,0)';
    $('.copy').style.transform='translate3d(0,'+scroll*.075+'px,0)';
    queued=false;
   });
  },{passive:true});
 }
 update();
}
function calendar(){
 const cal=$('#calendar'),start=$('#start'),end=$('#end'),days=$('#days'),confirm=$('#set-dates');
 let month,selectEnd=false;
 const firstMonth=today.slice(0,8)+'01';
 const monthName=new Intl.DateTimeFormat('pl-PL',{month:'long',year:'numeric',timeZone:'UTC'});
 const dayName=new Intl.DateTimeFormat('pl-PL',{dateStyle:'long',timeZone:'UTC'});
 function initialMonth(){
  const m=+today.slice(5,7);
  const y=+today.slice(0,4);
  return m>=10?(y+1)+'-05-01':m<4?y+'-05-01':firstMonth;
 }
 function setFocus(){
  start.classList.toggle('active',!selectEnd);
  end.classList.toggle('active',selectEnd);
 }
 function paint(){
  const from=start.value,to=end.value;
  start.min=today;
  end.min=valid(from)?shift(from,1):shift(today,1);
  const ready=valid(from)&&valid(to)&&to>from;
  confirm.disabled=!ready;
  $('#cal-note').textContent=ready?'Termin do zapytania. '+notice:!valid(from)?'Wybierz datę odbioru jachtu.':'Wybierz zwrot po '+format(from)+'.';
  $('#earlier').disabled=month<=firstMonth;
  $('#later').disabled=month>='9999-12-01';
  $('#month').textContent=monthName.format(asDate(month));
  const pad=(asDate(month).getUTCDay()+6)%7;
  days.replaceChildren();
  for(const name of ['Pn','Wt','Śr','Cz','Pt','So','Nd']) {
   const tag=document.createElement('span');tag.textContent=name;days.append(tag);
  }
  for(let i=0;i<31;i++){
   const date=shift(month,i);
   if(date.slice(0,7)!==month.slice(0,7))break;
   const d=document.createElement('button');
   d.textContent=i+1;d.dataset.day=date;
   d.disabled=!valid(date);
   if(i===0)d.style.gridColumnStart=pad+1;
   d.setAttribute('aria-label',dayName.format(asDate(date)));
   const edge=date===from||date===to;
   d.setAttribute('aria-pressed',edge);
   if(edge)d.className='edge';
   else if(from&&to&&date>from&&date<to)d.className='between';
   days.append(d);
  }
  setFocus();
 }
 all('[data-date]').forEach(btn=>btn.onclick=()=>{
  start.value=state.from;end.value=state.to;
  selectEnd=btn.dataset.date==='1'&&!!state.from;
  const date=selectEnd&&state.to?state.to:state.from;
  month=date?date.slice(0,8)+'01':initialMonth();
  paint();cal.showModal();
  (days.querySelector('.edge')||days.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
 });
 function changeMonth(n){
  const d=asDate(month);d.setUTCMonth(d.getUTCMonth()+n);month=iso(d);paint();
 }
 $('#earlier').onclick=()=>changeMonth(-1);
 $('#later').onclick=()=>changeMonth(1);
 days.onclick=e=>{
  const day=e.target.dataset.day;
  if(!day||!valid(day))return;
  if(selectEnd&&valid(start.value)&&day>start.value){end.value=day;selectEnd=false}
  else {start.value=day;end.value='';selectEnd=true}
  paint();days.querySelector(`[data-day="${day}"]`).focus({preventScroll:true});
 };
 for(const el of [start,end]){
  el.onfocus=()=>{selectEnd=el===end;setFocus()};
  el.oninput=()=>{
   if(valid(el.value))month=el.value.slice(0,8)+'01';
   if(el===start&&end.value<=start.value)end.value='';
   paint();
  };
  el.onchange=()=>{selectEnd=valid(start.value)&&!end.value;setFocus()};
 }
 $('#clear-dates').onclick=()=>{
  state.from=state.to='';cal.close();filterFleet();
 };
 confirm.onclick=()=>{
  if(confirm.disabled)return;
  state.from=start.value;state.to=end.value;
  cal.close();filterFleet();
 };
}
// Użytkownik przegląda szkic, a wysyłkę zatwierdza w swojej poczcie.
function inquiries(){
 const ask=$('#ask'),form=$('#request'),fields=form.elements;
 const {boat,crew,from,to,extra}=fields;
 const draft=$('#draft'),letter=$('#letter'),error=$('.error'),mail=$('#mailto');
 const openForm=()=>{
  form.hidden=false;draft.hidden=true;error.textContent='';$('#copied').textContent='';
 };
 function setMin(){
  from.min=today;
  to.min=valid(from.value)?shift(from.value,1):shift(today,1);
 }
 from.onchange=()=>{
  setMin();
  if(to.value<=from.value)to.value='';
 };
 form.oninput=()=>error.textContent='';
 const inline=ask.tagName!=='DIALOG';
 function prefill(id){
  boat.value=id||$('#model')?.value||state.model;
  crew.value=$('#crew')?.value||state.crew;
  from.value=state.from;to.value=state.to;setMin();
 }
 if(inline)prefill();
 all('[data-ask]').forEach(btn=>btn.onclick=()=>{
  openForm();
  if(inline)ask.scrollIntoView({block:'center'});
  else {prefill(btn.dataset.ask);ask.showModal()}
  boat.focus({preventScroll:true});
 });
 form.onsubmit=e=>{
  e.preventDefault();
  const max=boat.selectedOptions[0].dataset.max;
  if(max&&+crew.value>+max){
   error.textContent=`Ten model mieści do ${max} osób. Wybierz inny jacht lub poproś o propozycję.`;
   boat.focus();return;
  }
  if((from.value||to.value)&&(!valid(from.value)||!valid(to.value)||to.value<=from.value)){
   error.textContent='Podaj obie daty w przyszłości lub pozostaw je puste. Zwrot musi wypadać po odbiorze.';
   (!valid(from.value)?from:to).focus();return;
  }
  const yacht=boat.value?boat.selectedOptions[0].text:'proszę o pomoc w wyborze';
  const when=from.value?format(from.value)+' – '+format(to.value):'do ustalenia';
  const subject='Zapytanie o czarter'+(boat.value?' – '+yacht:'')+(from.value?' – '+when:'');
  letter.value=['Dzień dobry,','proszę o sprawdzenie dostępności jachtu i podanie ceny czarteru wraz z opłatami.','','Jacht: '+yacht,'Termin: '+when,'Liczba osób: '+(crew.value||'do ustalenia'),...(extra.value.trim()?['',extra.value.trim()]:[]),'','Pozdrawiam'].join('\n');
  mail.href='mailto:biuro@lik-czarter.pl?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(letter.value);
  draft.hidden=false;form.hidden=true;if(inline)ask.scrollIntoView({block:'center'});else ask.scrollTop=0;
  mail.focus({preventScroll:true});
 };
 $('#edit').onclick=()=>{openForm();boat.focus()};
 $('#copy').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(letter.value);
   $('#copied').textContent='Treść skopiowana.';
  }catch{
   letter.focus();letter.select();
   $('#copied').textContent='Zaznaczyliśmy tekst. Użyj opcji Kopiuj.';
  }
 };
}
function gallery(){
 const viewer=$('#zoom'),big=$('#zoom img'),stage=$('#photo'),thumbs=all('[data-show]');
 let index=0;
 function show(n){
  index=(n+thumbs.length)%thumbs.length;
  thumbs.forEach((t,i)=>t.setAttribute('aria-pressed',i===index));
  const thumb=thumbs[index];
  big.src=stage.src=thumb.querySelector('img').src;
  big.alt=stage.alt=thumb.getAttribute('aria-label');
 }
 thumbs.forEach((btn,i)=>btn.onclick=()=>show(i));
 $('.stage').onclick=()=>{show(index);viewer.showModal()};
 all('[data-step]').forEach(btn=>btn.onclick=()=>show(index+Number(btn.dataset.step)));
 viewer.onkeydown=e=>{
  if(e.key==='ArrowRight')show(index+1);
  if(e.key==='ArrowLeft')show(index-1);
 };
 if(dateInfo()){
  $('#chosen').hidden=false;
  $('#chosen').textContent=dateInfo()+'. '+notice;
 }
}
// Dawne odnośniki do sekcji przekierowują do ich nowych stron.
if($('.landing')&&location.hash){
 const target=all('#nav a[data-section]').find(a=>a.dataset.section===location.hash.slice(1));
 if(target)location.replace(target.href+location.search);
}
menus();paintHearts();inquiries();
if($('#search'))mountFinder();else syncLinks();
if($('#film'))film();
if($('.rose'))compass();
if($('.product'))gallery();
if($('#season'))$('#season').onchange=e=>all('[data-rates]').forEach(el=>{
 el.textContent=el.dataset.rates.split(',')[Number(e.target.value)]+' zł';
});

