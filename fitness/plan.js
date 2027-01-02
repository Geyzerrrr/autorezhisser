(function(g){
const DAY=86400000, iso=d=>d.toISOString().slice(0,10), dt=s=>new Date(s+'T12:00:00Z'), add=(s,n)=>iso(new Date(+dt(s)+n*DAY)), diff=(a,b)=>Math.round((dt(a)-dt(b))/DAY), today=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const exercises={
 squat:['Присед до стула','Без штанги. Сядь назад к устойчивому стулу, стопы полностью на полу, колени в направлении носков. Встань без рывка.','Вставание со стула с опорой руками.'],
 dead:['Становая тяга','17 кг только если легко контролируется. Начинай с высоты середины голени на устойчивой опоре, стопы под тазом, спина нейтральная, штанга близко к ногам.','Наклон с пустыми руками или лёгким рюкзаком.'],
 row:['Тяга в наклоне','17 кг только если подход комфортен. Мягкие колени, таз назад, спина ровная, тяни к нижним рёбрам. Не дёргай корпусом.','Тяга лёгкого рюкзака одной рукой с опорой.'],
 push:['Отжимания от стены / опоры','Ладони чуть шире плеч, корпус прямой, локти под углом к телу. Выбери устойчивую опору.','От стены, меньшая амплитуда.'],
 bridge:['Ягодичный мост','На коврике, без штанги. Стопы на полу, поднимай таз без прогиба поясницы.','Небольшая амплитуда.'],
 rdl:['Румынская тяга','17 кг, если обычная тяга уже комфортна. Начать стоя, колени мягкие, таз назад, опустить гриф только до комфортной высоты, вернуться.','Наклон без веса.'],
 split:['Обратный выпад с опорой','Без штанги, шаг назад, держись за устойчивую опору. Неглубокое движение.','Присед до стула.'],
 bird:['Птица-собака','На четвереньках вытянуть противоположные руку и ногу, не поворачивать таз.','По одной конечности.'],
 core:['Мёртвый жук','Лёжа на коврике, поочерёдно опускай пятку и противоположную руку, поясница спокойна.','Поочерёдно двигай только ногами.']
};
const names={walk:'Дорожка',strength:'Штанга + тело',yoga:'Йога',dance:'Зумба',rest:'Восстановление'};
const quotes=['Дорожка опять работает вешалкой? Не сегодня.','Планы сами себя не выполнят. Даже очень красивые планы.','Диван переживёт разлуку. Вставай.','Штанга сама себя не поднимет. У неё нет планов на праздник.','Пять минут — уже лучше, чем ещё один гениальный повод не начинать.','Не торгуемся с будильником. Начни с малого.','Твой сериал подождёт. Тренировка — тоже мини-серия.'];
const defaults=()=>({start:today(),goal:add(today(),110),period:'',cycle:28,rest:5,time:'11:00',periods:[],override:{},done:{}});
function periodStatus(s,date){
 let dates=[...(s.periods||[])];if(s.period&&!dates.some(p=>p.start===s.period))dates.push({start:s.period});
 dates=dates.filter(p=>p.start&&p.start<=date).sort((a,b)=>b.start.localeCompare(a.start));
 const p=dates[0];if(!p)return null;
 let d=diff(date,p.start), n=Math.max(21,Math.min(45,+s.cycle||28)), length=+s.rest||5;
 if(p.end&&date<=p.end)return {kind:'actual',day:d+1};
 if(d<n){if(p.end)return null;return d<length?{kind:'estimate',day:d+1}:null}
 return d%n<length?{kind:'estimate',day:d%n+1}:null;
}
function phase(day){return day<21?0:day<49?1:day<77?2:3}
function plan(s,date){
 const n=diff(date,s.start), p=periodStatus(s,date), o=s.override?.[date], w=Math.max(0,n), stage=phase(w), dow=w%7, walk=[15,22,28,32][stage], sets=stage===0?1:2, reps=stage===0?'6–8':stage===1?'8–10':'8–12';
 const out={date,n,stage,period:p,quote:quotes[w%quotes.length],blocks:[]};
 const push=(kind,min,detail,ex)=>out.blocks.push({kind,title:names[kind],min,detail,ex:ex||[]});
 if(n<0||date>s.goal||o==='rest'||(p&&o!=='resume')){push('rest',0,'Сегодня без обязательной нагрузки. Отдых — часть плана.');out.quote='Отдых по плану. Не надо изображать героя.';return out}
 if(o==='easy'){push('walk',10,'Спокойный темп, только если комфортно; можно заменить отдыхом.');return out}
 const strength=(b)=>{let ids=b?['rdl','split','row','push','core']:['dead','squat','row','push','bridge'];if(stage===0&&b)ids=['dead','squat','push','bridge','bird'];push('strength',stage===0?22:32,'Разминка 5–7 мин, паузы 90–120 сек, заминка 3–5 мин. Оставляй 2–4 повтора в запасе.',ids.map(id=>({id,name:exercises[id][0],how:exercises[id][1],alt:exercises[id][2],dose:sets+' × '+(['bird','core','split'].includes(id)?'6–8 / сторона':reps)})))};
 if(dow===0||dow===3){strength(dow===3);if(stage>0)push('walk',stage===1?12:20,'Лёгкая ходьба после силовой или отдельным подходом.')}
 if(dow===1||dow===4){push('walk',walk,'Умеренная ходьба, RPE 3–5/10: можно говорить фразами. При необходимости разбей на части.');if(dow===4)push('yoga',stage===0?15:20,'Твоя привычная практика, без перегрузки.')}
 if(dow===2){push('yoga',stage===0?20:25,'Твоя собственная практика, комфортная интенсивность.');push('walk',stage===0?10:walk,'Лёгкая или умеренная ходьба.')}
 if(dow===5){push('walk',stage===0?18:walk,'Умеренный темп. Можно разделить на 2 подхода.');push('dance',[5,8,10,15][stage],'По желанию, без прыжков. 1–2 мин движения, пауза по необходимости. Можно пропустить.')}
 if(dow===6){push('rest',0,'Отдых. Никаких догоняющих тренировок. По желанию — совсем лёгкая прогулка.');out.quote='Отдых по расписанию — тоже дисциплина.'}
 return out;
}
function days(s){let n=Math.max(0,Math.min(365,diff(s.goal,s.start)));return Array.from({length:n+1},(_,i)=>plan(s,add(s.start,i)))}
function calendar(s){const esc=v=>String(v).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');let stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//V Forme//Training//RU','CALSCALE:GREGORIAN','X-WR-CALNAME:В форме'];for(let d of days(s)){if(d.date<today()||d.blocks.every(b=>b.kind==='rest'))continue;let t=d.date.replace(/-/g,'')+'T'+s.time.replace(':','')+'00', desc=d.blocks.map(b=>b.title+' · '+b.min+' мин').join('\n');lines.push('BEGIN:VEVENT','UID:fitness-'+d.date+'@vforme.local','DTSTAMP:'+stamp,'DTSTART:'+t,'DURATION:PT'+Math.max(5,d.blocks.reduce((a,b)=>a+b.min,0))+'M','SUMMARY:'+esc(d.quote),'DESCRIPTION:'+esc(desc),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+esc(d.quote),'END:VALARM','END:VEVENT')}lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n'}
g.Fit={today,add,diff,defaults,plan,days,calendar,periodStatus,exercises};
})(globalThis);
