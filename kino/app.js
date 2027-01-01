'use strict'
const $=s=>document.querySelector(s), main=$('#main'),modal=$('#modal')
const icons={
search:'<circle cx="10.7" cy="10.7" r="7.5"/><path d="m16 16 5 5"/>',
save:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.8L5 21V4a1 1 0 0 1 1-1Z"/>',
refresh:'<path d="M20.4 9A8.7 8.7 0 0 0 5 6.5L3 9m0-6v6h6m-5.4 6A8.7 8.7 0 0 0 19 17.5l2-2.5m0 6v-6h-6"/>',
check:'<path d="m4 12 5 5L20 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
home:'<path d="M3 10 12 3l9 7v10H3zM9 20v-7h6v7"/>',
star:'<path d="M10 2c0 6-3 10-9 10 6 0 9 3 9 10 0-7 3-10 9-10-6 0-9-4-9-10ZM19 2v6m-3-3h6"/>',
history:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v5l4 2"/>',
filter:'<path d="M3 7h3m6 0h9M3 17h10m5 0h3"/><circle cx="9" cy="7" r="2.7"/><circle cx="15" cy="17" r="2.7"/>',
shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3"/>',
moon:'<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/>',
smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0m-7-5h.2m5.6 0h.2"/>',
heart:'<path d="M12 21 4 13C-2 7 6-1 12 6c6-7 14 1 8 7Z"/>',
ghost:'<path d="M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3zM9 10v1m6-1v1"/>',
film:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10"/>',
more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
}
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=x=>Number(x).toLocaleString('ru-RU'), norm=x=>String(x).toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\d]+/gu,'')
const key='kinopwa-picks-v1',list=new Map,historyMap=new Map
let state={saved:[],hidden:[],watched:{}},page='home',mood=0,hero=0,limit=18,filters=['','','',''],draft=[],focusId=0,query='',order='all',toastTimer,ranked=[],savedOK=true
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{savedOK=false}
let slides=[],seeds=[],comments={},media={},cached=new Set,blocked=new Set,profileId,username,active=false
const moods=[['Всё',''],['Пощекотать нервы','ghost'],['Посмеяться','smile'],['Поломать голову','search'],['Помечтать','moon'],['Влюбиться','heart']]
const btn=(act,label,style='btn',icon='',id='')=>`<button class="${style}" data-act="${act}" data-id="${id}">${icon?ico(icon):''}${esc(label)}</button>`
const addr=(id,series)=>`https://www.kinopoisk.ru/${series?'series':'film'}/${id}/`
const img=m=>media['p'+m[0]]||m[10]
const ep=m=>m[18]+(m[18]<5?' серии':' серий')
const dur=m=>m[8]?m[7]+' мин / серия':(m[7]>=60?Math.floor(m[7]/60)+' ч ':'')+(m[7]%60?m[7]%60+' мин':'')
const info=m=>`<div class="meta">${[m[2],m[8]?'1 сезон · '+ep(m):'Фильм',m[0]===1236583?'Триллер':m[3][0][0].toUpperCase()+m[3][0].slice(1),dur(m)].map(esc).join('<i></i>')}</div>`
const seen=id=>Object.hasOwn(state.watched,id)
const excluded=id=>seen(id)||state.hidden.includes(id)
const saved=id=>state.saved.includes(id)
const isOk=m=>{
let [type,time,era,genre]=filters
return (!type||m[8]===+type)&&(!time||m[7]<=+time)&&(!era||(era=='old'?m[2]<2000:era=='00'?m[2]>=2000&&m[2]<2010:era=='10'?m[2]>=2010&&m[2]<2020:m[2]>=2020))&&(!genre||m[3].includes(genre))&&[true,m[3].some(x=>['ужасы','триллер'].includes(x)),m[3].includes('комедия')&&!m[3].includes('ужасы'),m[3].includes('детектив')||m[3].includes('фантастика')&&m[3].includes('триллер'),m[3].some(x=>['фэнтези','приключения'].includes(x))&&!m[3].includes('ужасы'),m[3].includes('мелодрама')][mood]
}
function explain(m){
if(comments[m[0]])return comments[m[0]]
let [d,sim,actor,kind]=m.slice(13,17),h=id=>historyMap.get(id),t=id=>'«'+h(id)[1]+'» ('+h(id)[3]+'/10)'
if(sim.length&&kind==='похож')return 'Среди похожих фильмов '+(sim.length>1?'есть два твоих фаворита — '+sim.slice(0,2).map(t).join(' и '):'есть твой фаворит '+t(sim[0]))+'.'
if(d.length)return m[5]+' — режиссёр '+t(d[0])+'. Возможно, тебе понравится и эта работа.'
if(actor.length)return m[6][0]+' играет и здесь, и в '+t(actor[0])+'.'
if(sim.length)return 'Общие жанры с '+t(sim[0])+' — '+m[3].filter(x=>h(sim[0])[4].includes(x)).join(', ')+'.'
return 'Для разнообразия попробуй другой сюжет в жанре «'+m[3][0]+'».'
}
function toast(t){let el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2400)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));savedOK=true}catch{savedOK=false;toast('Браузер не сохранил изменения')}}
function openBox(s){modal.innerHTML=`<div class="padded"><button class="close" data-act="close" aria-label="Закрыть">${ico('close')}</button>${s}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function updateRank(){
let adjust=new Map,neighbors=new Map
for(let [id,r] of [...Object.entries(state.watched),...state.hidden.map(id=>[id,-1]),...state.saved.map(id=>[id,7.4])]){
let x=list.get(+id);if(!x||!r)continue
let rel=r===-1?-.6:(r-6.38)/3
for(let g of x[3])adjust.set(g,(adjust.get(g)||0)+rel*.24)
adjust.set(x[5],(adjust.get(x[5])||0)+rel)
for(let k of x[17])neighbors.set(k,(neighbors.get(k)||0)+rel*2)
}
let f=historyMap.get(focusId), scores=new Map
ranked=[...list.values()].filter(m=>!excluded(m[0])&&isOk(m)).filter(m=>!f||m[17].includes(focusId)||m[14].includes(focusId)||m[13].includes(focusId)||m[3].some(g=>f[4].includes(g)))
for(let m of ranked){
let id=m[0],idx=seeds.indexOf(id),n=m[9]+(idx>=0?11-idx*.48-m[9]*.55:0)+(cached.has(id)?.35:0)
n+=(neighbors.get(id)||0)+(adjust.get(m[5])||0)+m[3].reduce((a,b)=>a+Math.max(-1.2,Math.min(1.2,adjust.get(b)||0)),0)
if(f)n+=25*(m[17].includes(focusId)||m[14].includes(focusId))+11*m[13].includes(focusId)+m[3].filter(g=>f[4].includes(g)).length*3-Math.abs(m[2]-f[2])*.03
scores.set(id,n)
}
ranked.sort((a,b)=>scores.get(b[0])-scores.get(a[0]))
}
function mark(id){return `<button class="mark ${saved(id)?'on':''}" data-act="save" data-id="${id}" aria-pressed="${saved(id)}" aria-label="${saved(id)?'Убрать из закладок':'Отложить'}">${ico('save')}</button>`}
const saveBtn=id=>btn('save',saved(id)?'В закладках':'Отложить','btn '+(saved(id)?'checked':''),saved(id)?'check':'save',id)
function card(m){let id=m[0];return `<article><div class="poster"><button class="cover" aria-label="${esc(m[1])}" data-act="detail" data-id="${id}"><img loading="lazy" src="${esc(img(m))}" alt="${esc(m[1])}"></button>${mark(id)}${m[8]?'<span class="minilabel">1 сезон</span>':''}</div>${btn('detail',m[1],'cardname','',id)}<p class="sub">${m[2]} · ${m[8]?ep(m)+' × '+m[7]+' мин':(m[0]===1236583?'триллер':esc(m[3][0]))+' · '+dur(m)}</p></article>`}
function feature(){
 let avail=slides.filter(k=>!excluded(k)),m=list.get(hero)
 if(!m||excluded(hero)){hero=avail[0]||ranked[0]?.[0];m=list.get(hero)}
 if(!m)return ''
 let wide=slides.includes(hero)
 return `<div class="hero ${wide?'':'generic'}"><img class="still" src="${wide?media['b'+hero]:esc(img(m))}" alt=""><section>
 <div class="badge">${ico('star')}Выбор для тебя</div>
 <h1 class="${m[1].length>28?'long':''}">${btn('detail',m[1],'','',hero)}</h1>${info(m)}
 <p class="reason">${esc(explain(m))}</p><div class="btns">${btn('detail','Подробнее','btn hot','film',hero)}${saveBtn(hero)}<button data-act="other" class="btn" aria-label="Другой вариант" title="Другой вариант">${ico('shuffle')}</button></div></section>
 <div class="dots">${avail.slice(Math.max(0,avail.indexOf(hero)-4),Math.max(5,avail.indexOf(hero)+1)).map((k,i)=>`<button aria-label="Вариант ${i+1}" class="${k===hero?'on':''}" data-act="slide" data-id="${k}"><b></b></button>`).join('')}</div></div>`
}
function grid(arr,msg='По этим условиям ничего нет'){
 return arr.length?`<div class="grid">${arr.slice(0,limit).map(card).join('')}</div>${arr.length>limit?'<div class="more">'+btn('more','Показать ещё')+'</div>':''}`:`<div class="empty"><h3>${msg}</h3><p>${page==='saved'?'Нажми на закладку на постере, чтобы сохранить фильм.':'Попробуй другое настроение или убери часть фильтров.'}</p>${btn('reset',page==='saved'?'Выбрать фильм':'Сбросить фильтры','btn hot')}</div>`
}
function controls(){return `<div class="controls"><div class="pills">${moods.map(([t,k],i)=>btn('mood',t,'chip '+(mood===i&&(i!==0||!filters[0])?'on':''),k,i)+(i?'':btn('mini','Мини-сериалы','chip mini '+(filters[0]==='1'?'on':'')))).join('')}</div>${btn('filters','Фильтры'+(filters.some(Boolean)?' · '+filters.filter(Boolean).length:''),'chip filter '+(filters.some(Boolean)?'active':''),'filter').replace('<button','<button aria-label="Фильтры"')}</div>`}
function render(){
 $('nav').innerHTML=[['home','Для тебя','home'],['saved','Закладки','save'],['history','Просмотрено','history']].map(([p,l,i])=>btn(p,l,page===p?'on':'',i)).join('')
 let sc=$('.pills')?.scrollLeft||0
 if(page==='history'||page==='search'){searchPage();return}
 if(page==='saved'){let arr=state.saved.map(id=>list.get(id)).filter(Boolean);main.innerHTML=`<div class="row"><h2>Закладки <span class="count">${arr.length}</span></h2>${arr.length?btn('random','Выбрать за меня','textbtn','shuffle'):''}</div>`+grid(arr,'Здесь будут фильмы на потом');return}
 updateRank()
 let filtered=focusId||mood||filters.some(Boolean);if(!filtered&&excluded(hero))hero=slides.find(k=>!excluded(k))||ranked[0]?.[0];let cur=filtered?ranked:ranked.filter(x=>x[0]!==hero)
 main.innerHTML=(filtered?'':feature())+`<div class="row"><h2>${focusId?'Похоже на «'+esc(historyMap.get(focusId)[1])+'»':filtered?'Твоя подборка':'Что посмотреть?'}</h2>${filtered?btn('reset','Сбросить','textbtn','close'):btn('random','Выбрать за меня','textbtn','shuffle')}</div>`+controls()+(filters.some(Boolean)?`<div class="jump small">${filters.map((v,i)=>v?esc(options[i][v]):'').filter(Boolean).join(' · ')} · ${cur.length}</div>`:'')+grid(cur)
 $('.pills').scrollLeft=sc
}

const options=[{'':'Фильмы и мини-сериалы',0:'Фильмы',1:'Мини-сериалы'},{'':'Любая длительность',90:'До 1 ч 30 мин',120:'До 2 часов',150:'До 2 ч 30 мин',45:'До 45 минут'},{'':'Все годы',old:'До 2000 года','00':'2000–2009','10':'2010–2019','20':'С 2020 года'},{}]
const select=(obj,v)=>['',...Object.keys(obj).filter(Boolean)].map(k=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(obj[k])}</option>`).join('')
function filterBox(){
 openBox(`<h2 id="title">Фильтры</h2><form class="filters">${['Формат','Длительность фильма или серии','Год выхода','Жанр'].map((l,i)=>`<label>${l}<select class="line">${select(options[i],filters[i])}</select></label>`).join('')}<div class="btns"><button type="button" class="textbtn" data-act="clear">Очистить</button><button class="btn hot" type="submit">Применить</button></div></form>`)
 $('.filters').onsubmit=e=>{e.preventDefault();filters=Array.from(modal.querySelectorAll('select'),x=>x.value);modal.close();limit=18;render();scrollTo(0,0)}
}
function detail(id,random=false){
 let m=list.get(id);if(!m)return
 openBox(`<div class="detail"><img src="${esc(img(m))}" alt="${esc(m[1])}"><div><h2 id="title">${esc(m[1])}</h2>${info(m)}<div class="small">${esc(m[4].join(', '))} · ${esc(m[5])}</div></div></div>
 <p>${esc(m[12])}</p><div class="small">${esc(m[3].join(' · '))}<br>${esc(m[6].join(', '))}</div>
 <div class="reason"><strong>Почему тебе</strong><br>${esc(explain(m))}</div>
 <div class="btns"><a class="btn hot" href="${addr(id,m[8])}" target="_blank" rel="noopener">На Кинопоиск</a>${!seen(id)?saveBtn(id):''}</div>
 <div class="btns">${btn('rate',seen(id)?'Изменить оценку':'Уже смотрела','textbtn','check',id)}${!seen(id)?btn(state.hidden.includes(id)?'unhide':'hide',state.hidden.includes(id)?'Вернуть':'Не моё','textbtn','close',id):''}</div>
 ${random?'<p>'+btn('random','Другой вариант','btn full','shuffle',id)+'</p>':''}`)
}
function rate(id){
 let m=list.get(id)
 openBox(`<h2 id="title">${esc(m[1])}</h2><p>Как тебе ${m[8]?'мини-сериал':'фильм'}?</p><div class="rates">${Array.from({length:10},(_,i)=>`<button data-act="score" data-id="${id}" data-score="${i+1}" class="${state.watched[id]===i+1?'on':''}">${i+1}</button>`).join('')}</div><button class="btn full" data-act="score" data-id="${id}" data-score="0">Смотрела без оценки</button><p class="small">Отметка останется в этом браузере. На Кинопоиске ничего не изменится.</p>${seen(id)?btn('undoSeen','Убрать из просмотренных','textbtn','',id):''}`)
}
function histDetail(id){
 let h=historyMap.get(id)
 if(!h)return detail(id)
 let related=!blocked.has(id)&&[...list.values()].some(m=>m[17].includes(id)||m[14].includes(id)||m[13].includes(id)||m[3].some(g=>h[4].includes(g)))
 openBox(`<h2 id="title">${esc(h[1])}</h2><p>${h[2]||''} · ${h[5]?'Сериал':'Фильм'} · ${h[3]?h[3]+'/10':'Без оценки'}</p><p class="small">${esc(h[4].join(' · '))}</p>${related?btn('like','Подобрать похожее','btn hot full','star',id):'<p>Для этого фильма пока нет данных о похожих.</p>'}<a class="link" target="_blank" rel="noopener" href="${addr(id,h[5])}">На Кинопоиск</a>`)
}
function searchPage(){
 let hist=page==='history'
 main.innerHTML=`<div class="row"><h2>${hist?'Просмотрено':'Поиск'} <span class="count" id="total"></span></h2>${hist?btn('profile','Мой вкус','textbtn','star'):btn('home','Закрыть','textbtn','close')}</div><div class="jump"><input type="search" aria-label="Название" class="line" placeholder="${hist?'Название фильма или сериала':'Фильм, режиссёр или актёр'}" value="${esc(query)}">${hist?'<select aria-label="Оценка" class="line" id="order">'+Object.entries({all:'Все оценки',top:'9 и 10',perfect:'Только 10',low:'От 1 до 4',none:'Без оценки',me:'Отмечено здесь',hidden:'Не моё'}).map(([v,l])=>'<option value="'+v+'" '+(v===order?'selected':'')+'>'+l+'</option>').join('')+'</select>':''}</div><div id="results"></div>`
 let input=$('input[type=search]')
 input.oninput=()=>{query=input.value;limit=18;results()}
 if(hist)$('#order').onchange=e=>{order=e.target.value;limit=18;results()}
 results()
}
function results(){
 let q=norm(query),hist=page==='history',arr
 if(hist){
 let extras=Object.entries(state.watched).reverse().map(([k,r])=>{let m=list.get(+k);return [+k,m[1],m[2],r,m[3],m[8]]})
 arr=(order==='hidden'?state.hidden.map(k=>{let m=list.get(k);return [k,m[1],m[2],0,m[3],m[8]]}):[...extras,...historyMap.values()]).filter(([k,t,y,r])=>norm(t).includes(q)&&({all:true,top:r>=9,perfect:r===10,low:r>0&&r<=4,none:r===0,me:seen(k),hidden:true})[order])
 $('#results').innerHTML=arr.length?arr.slice(0,limit*2).map(([k,t,y,r,g,s])=>`<button class="item" data-act="histDetail" data-id="${k}"><span>${esc(t)}<small>${[y,s?'Сериал':'Фильм',...g.slice(0,2)].filter(Boolean).map(esc).join(' · ')}</small></span><em>${order==='hidden'?'Скрыто':r?r+'/10':'Без оценки'}</em></button>`).join('')+(arr.length>limit*2?'<div class="more">'+btn('more','Показать ещё')+'</div>':''):'<p class="small">Здесь пока пусто.</p>'
 }else{
 arr=[...list.values()].filter(m=>!excluded(m[0])&&norm([m[1],m[11],m[5],...m[6]].join(' ')).includes(q))
 let old=q?[...historyMap.values()].filter(h=>norm(h[1]).includes(q)):[]
 $('#results').innerHTML=(old.length?'<h3>Уже смотрела</h3>'+old.slice(0,6).map(h=>btn('histDetail',h[1]+' · '+(h[2]||'')+(h[3]?' · '+h[3]+'/10':''),'item','',h[0])).join('')+'<h3>В каталоге</h3>':'')+(arr.length?grid(arr):'<p>Совпадений в подборке нет. Попробуй другое название.</p>')
 }
 $('#total').textContent=num(arr.length)
}
function profile(){
 let extra=Object.entries(state.watched).map(([id,r])=>[+id,'',0,r,list.get(+id)[3]])
 let rated=[...historyMap.values(),...extra].filter(h=>h[3]), g=new Map()
 for(let h of rated)for(let genre of h[4]){let x=g.get(genre)||[0,0];g.set(genre,[x[0]+1,x[1]+h[3]])}
 let rows=[...g].sort((a,b)=>b[1][0]-a[1][0]).slice(0,7)
 openBox(`<h2 id="title">${esc(username)} · Мой вкус</h2><p class="small">История Кинопоиска от 1 января 2027 и твои отметки</p><div class="stats">${[['Просмотрено',historyMap.size+extra.length],['С оценкой',rated.length],['Десяток',rated.filter(h=>h[3]===10).length]].map(([t,v])=>'<div><b>'+num(v)+'</b>'+t+'</div>').join('')}</div>
 ${btn('perfect','Мои любимые фильмы','btn hot full','star')}<h3>Что ты смотришь чаще</h3>
 <p class="small">Жанр · число оценок и средний балл</p>
 ${rows.map(([t,[n,sum]])=>`<button class="item" data-act="genre" data-genre="${esc(t)}"><b>${esc(t)}</b><em>${n} · ${(sum/n).toFixed(1).replace('.',',')}/10</em></button>`).join('')}
 <p class="small">В статистике жанров учтены ${num(rated.filter(h=>h[4].length).length)} оценок с известным жанром. Один фильм может быть в нескольких жанрах.</p>
 <h3>Как устроен подбор</h3><p class="small">В каталоге ${num(list.size)} вариантов по 2025 год, включая ${[...list.values()].filter(m=>m[8]).length} мини-сериалов. У каждого один сезон. Фильмы с твоей страницы исключены по номерам Кинопоиска. На порядок влияют похожие картины, режиссёры, актёры, жанры и твои новые оценки.</p>
 <p class="small">История загружена один раз. Новые отметки и закладки хранятся в этом браузере. При очистке данных сайта они исчезнут.</p>
 <a class="link" target="_blank" rel="noopener" href="https://www.kinopoisk.ru/user/${profileId}/">Открыть профиль Кинопоиска</a><p>${btn('backup','Сохранить копию с оценками','btn full','save')}</p><p>${btn('import','Открыть другой файл','textbtn','refresh')}</p><p class="small">Данные и постеры · Кинопоиск, <a href="https://huggingface.co/datasets/opex792/kinopoisk" target="_blank" rel="noopener">opex792</a>. Кадры · TMDB. Приложение не связано с TMDB.</p>`)
}
function reset(){mood=0;filters=['','','',''];focusId=0}
function go(p){page=p;limit=18;order='all';query='';reset();modal.close();render();scrollTo(0,0);if(p==='search')$('input[type=search]').focus()}
function refresh(){save();modal.close();render()}
document.addEventListener('click',e=>{
 if(!active)return;let b=e.target.closest('[data-act]');if(!b)return
 let a=b.dataset.act,id=Number(b.dataset.id)
 if(['home','history','saved','search'].includes(a))return go(a)
 switch(a){
 case 'close':modal.close();break
 case 'reset':go('home');break
 case 'profile':profile();break
 case 'slide':hero=id;render();break
 case 'other':{let all=slides.filter(k=>!excluded(k)&&k!==hero);if(!all.length)all=ranked.map(x=>x[0]).filter(k=>k!==hero);if(all.length){hero=all[Math.floor(Math.random()*all.length)];render()}break}
 case 'backup':exportLocal();break
 case 'import':$('#picker').click();break
 case 'filters':filterBox();break
 case 'clear':modal.querySelectorAll('select').forEach(el=>el.value='');break
 case 'more':{let y=scrollY;limit+=18;if(page==='search'||page==='history')results();else render();scrollTo(0,y);break}
 case 'mini':filters[0]=filters[0]==='1'?'':'1';limit=18;render();scrollTo(0,0);break
 case 'mood':mood=id;if(!id)filters[0]='';limit=18;render();scrollTo(0,0);break
 case 'perfect':go('history');order='perfect';searchPage();break
 case 'genre':go('home');filters[3]=b.dataset.genre;render();break
 case 'like':go('home');focusId=id;render();break
 case 'detail':detail(id);break
 case 'histDetail':histDetail(id);break
 case 'random':{let ids=page==='saved'?state.saved:ranked.slice(0,90).map(m=>m[0]);let arr=ids.filter(k=>k!==id);if(arr.length)detail(arr[Math.floor(Math.random()*arr.length)],true);else if(id)detail(id);break}
 case 'save':{
 if(state.hidden.includes(id))state.hidden=state.hidden.filter(k=>k!==id)
 let was=saved(id)
 state.saved=was?state.saved.filter(k=>k!==id):[id,...state.saved]
 save();render()
 if(modal.open){b.outerHTML=saveBtn(id);if($('#order')?.value==='hidden')modal.close()}else if(savedOK)toast(was?'Убрала из закладок':'В закладках')
 break}
 case 'rate':rate(id);break
 case 'score':case 'hide':
 if(a==='score')state.watched[id]=+b.dataset.score;else state.hidden.unshift(id)
 state.saved=state.saved.filter(k=>k!==id);if(a==='score')state.hidden=state.hidden.filter(k=>k!==id)
 refresh();if(savedOK)toast(a==='score'?'Добавлено в просмотренные':'Больше не покажу. Отмена в «Просмотрено» → «Не моё».');break
 case 'unhide':state.hidden=state.hidden.filter(k=>k!==id);refresh();break
 case 'undoSeen':delete state.watched[id];refresh();break
 }
})
modal.onclick=e=>{if(e.target===modal)modal.close()}
document.addEventListener('error',e=>{let im=e.target;if(im.tagName!=='IMG'||im.classList.contains('still'))return;let b=im.closest('.cover');if(b&&!im.dataset.retry){im.dataset.retry='1';im.src='https://st.kp.yandex.net/images/film_big/'+b.dataset.id+'.jpg'}else if(b){b.innerHTML='<span class="blank">'+esc(im.alt)+'</span>'}else im.style.visibility='hidden'},true)
let localData
function exportLocal(){
 const a=document.createElement('a')
 const url=URL.createObjectURL(new Blob([JSON.stringify({...localData,progress:state})],{type:'application/json'}))
 a.href=url;a.download='Kino-'+new Date().toISOString().slice(0,10)+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function database(value){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('kino-pwa-local-1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('profile')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{
 const db=req.result,tx=db.transaction('profile',value?'readwrite':'readonly'),obj=tx.objectStore('profile')
 const x=value?obj.put(value,'current'):obj.get('current')
 tx.oncomplete=()=>{db.close();resolve(x.result)}
 tx.onabort=()=>{db.close();reject(tx.error)}
 }
 })
}
function check(data){
 if(data?.format!=='KINO-1'||!Array.isArray(data.films)||!data.films.length||!Array.isArray(data.watched)||!Number.isInteger(data.profile)||!data.media||!data.comments)throw Error()
 for(let x of data.films){
  if(!Array.isArray(x)||typeof x[1]!=='string'||typeof x[5]!=='string'||typeof x[9]!=='number'||!Array.isArray(x[3])||!x[3].every(g=>typeof g==='string'&&g.length>0)||!Number.isInteger(x[0])||!Number.isInteger(x[7])||!Number.isInteger(x[2])||![0,1].includes(x[8])||(x[8]&&(!Number.isInteger(x[18])||x[18]<2||x[18]>12))||![3,4,6,13,14,15,17].every(i=>Array.isArray(x[i]))||!x[3].length)throw Error()
 }
 if(!data.watched.every(h=>Number.isInteger(h[0])&&Number.isInteger(h[2])&&Number.isInteger(h[3])&&Array.isArray(h[4])))throw Error()
 if(data.progress){
  const p=data.progress
  if(!Array.isArray(p.saved)||!Array.isArray(p.hidden)||!p.saved.concat(p.hidden).every(Number.isInteger)||!p.watched||!Object.entries(p.watched).every(([k,v])=>/^\d+$/.test(k)&&Number.isInteger(v)&&v>=0&&v<=10))throw Error()
 }
 for(let a of [data.slides,data.seeds,data.blocked])if(!Array.isArray(a)||!a.every(Number.isInteger))throw Error()
 if(!Object.values(data.media).every(u=>/^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(u)))throw Error()
}
function start(data){
 localData=data;const {films,watched}=data
 historyMap.clear();list.clear()
 for(let h of watched)historyMap.set(h[0],h)
 for(let f of films)if(!historyMap.has(f[0]))list.set(f[0],f)
 blocked=new Set(data.blocked);profileId=data.profile;username=data.user;comments=data.comments;media=data.media
 cached=new Set(films.filter(x=>media['p'+x[0]]).map(x=>x[0]))
 slides=data.slides.filter(id=>list.has(id)&&media['b'+id]);seeds=data.seeds;hero=slides[0]||films[0][0]
 state.saved=state.saved.filter(k=>list.has(k));state.hidden=state.hidden.filter(k=>list.has(k))
 for(const id of Object.keys(state.watched))if(!list.has(+id))delete state.watched[id]
 options[3]={'':'Все жанры',...Object.fromEntries([...new Set(films.flatMap(x=>x[3]))].sort().map(x=>[x,x]))}
 $('#searchBtn').innerHTML=ico('search')
 $('.account').textContent=username?.[0]||'Я'
 document.body.classList.remove('start')
 active=true;go('home')
 if(!savedOK)toast('Сохранение в браузере недоступно')
}
function welcome(){
 main.innerHTML=`<div class="entry"><div class="brand"><img src="mark.svg" alt="">Кино на вечер</div>
 <section class="invite"><div class="badge">${ico('star')}Личная подборка</div><h1>Что посмотрим<br>сегодня?</h1><p>Открой свой файл с оценками и подборкой фильмов и мини-сериалов на один сезон.</p>
 <button class="btn hot" id="pick">${ico('film')}Открыть мой файл</button><div id="error" role="alert"></div></section>
 <h3>Сначала добавь иконку</h3><p class="small">На iPhone открой эту страницу в Safari. Нажми «Поделиться», выбери «На экран „Домой“» и нажми «Добавить».</p>
 <p class="small">Запусти «Кино» с иконки и выбери <b>Kino‑profile.json</b> в «Файлах». Профиль и новые оценки сохранятся на этом устройстве.</p></div>`
 $('#pick').onclick=()=>$('#picker').click()
}
$('#picker').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 let data
 try{
  if(file.size>25e6)throw Error()
  data=JSON.parse(await file.text());check(data)
 }catch{
  let msg='Нужен файл Kino-profile.json. Скачай его и выбери снова.'
  if(active)toast(msg);else $('#error').textContent=msg
  return
 }
 if(data.progress){
  if((state.saved.length||state.hidden.length||Object.keys(state.watched).length)&&!confirm('Заменить местные закладки, скрытые фильмы и оценки данными из файла?'))return
  state={saved:data.progress.saved,hidden:data.progress.hidden,watched:data.progress.watched}
  delete data.progress;save()
 }
 let persisted=true
 try{await database(data)}catch{persisted=false}
 start(data)
 if(!persisted)toast('Для следующего запуска понадобится файл')
}
async function init(){
 let data
 try{data=await database();check(data)}catch{return welcome()}
 start(data)
}
init().catch(welcome)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
