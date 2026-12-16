'use strict'
;(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const main=$('#main'), page=document.body.dataset.page, params=new URLSearchParams(location.search)
const notice='<p class="note">Демонстрационный ассортимент. Возможность поставки, цены и наличие уточняйте у компании.</p>'
const list=products.flatMap(p=>p.variants.map(v=>({...v,p})))
const byKey=k=>list.find(x=>x.key===k)
const url=x=>`product.html?id=${x.p.id}&v=${x.v}`
const catLink=g=>'catalog.html?cat='+groups[g]
const crumb=(title,extra='')=>`<div class="crumb"><a href="index.html">Главная</a> / ${extra}<span>${title}</span></div>`
const num=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:5})
const go='<a class="btn" href="catalog.html">Открыть каталог</a>'
const valid=q=>Number.isSafeInteger(q)&&q>0&&q<=999999999
function quantity(q=1){return `<label class="qty">Количество, шт.<input type="number" inputmode="numeric" min="1" max="999999999" step="1" required value="${q}"></label>`}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.size){
 const item=b.closest('.item'),v=byKey(b.dataset.size)
 item.querySelector('.itemlink').href=url(v)
 item.querySelectorAll('[data-size]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
 }
})
function card(x,choices=[x]){
 let p=x.p
 return `<article class="item"><a class="itemlink" href="${url(x)}"><img width="900" height="600" src="${p.image}" alt=""><span>${p.standard}</span><h3>${p.name}</h3></a>
 <div class="sizes">${choices.map(v=>`<button type="button" aria-pressed="${x.key===v.key}" data-size="${v.key}">${v.size}</button>`).join('')}</div>
 </article>`
}
if(page==='index'){
 $('#groups').innerHTML=categories.map((c,g)=>`<a href="${catLink(g)}"><img src="${products[g*3].image}" alt="">${c}</a>`).join('')
}
function normalize(s){
 return s.toLowerCase().replaceAll('ё','е').replace(/м(?=\s*\d)/g,'m').replace(/(\d)\s*[xх×*]\s*/g,'$1x').replaceAll(',','.').replace(/(din|st|m)\s+(?=\d)/g,'$1').replace(/\s+/g,' ').trim()
}
const filters={cat:['Категория',groups.map((g,i)=>[g,categories[i]])],d:['Номинал, мм'],length:['Длина, мм'],standard:['Стандарт или серия'],material:['Материал'],finish:['Покрытие']}
function catalog(){
 for(const [key,f] of Object.entries(filters)){
 if(!f[1])f[1]=[...new Set(list.map(x=>x[key]??x.p[key]).filter(Boolean))].sort((a,b)=>(''+a).localeCompare(''+b,'ru',{numeric:true})).map(v=>[v,decimal(v)])
 }
 main.innerHTML=crumb('Каталог')+`<h1>Каталог крепежа</h1>${notice}
 <div class="finder"><input id="q" type="search" aria-label="Поиск по названию, размеру или стандарту" placeholder="М8×30 или DIN 933"><button class="btn" id="search">Найти</button></div>
 <div class="catalog"><div><button id="panel" class="outline" aria-controls="filters" aria-expanded="false">Фильтры</button>
 <div id="filters">${Object.entries(filters).map(([k,[name,opts]])=>`<label>${name}<select id="${k}"><option value="">Все</option>${opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`).join('')}<button class="link" data-reset>Сбросить фильтры</button></div></div>
 <div><div class="results"><span id="found" role="status"></span><select id="sort" aria-label="Сортировка"><option value="">По категориям</option><option value="name">По названию</option><option value="size">По размеру ↑</option><option value="desc">По размеру ↓</option></select></div><div id="items" class="tiles"></div></div></div>`
 const controls=$$('main input, main select')
 for(const c of controls){
 c.value=params.get(c.id)||''
 if(c.selectedIndex===-1)c.selectedIndex=0
 c.addEventListener('input',show)
 }
 function show(){
 const q=new URLSearchParams
 controls.forEach(c=>{if(c.value)q.set(c.id,c.value)})
 const words=normalize($('#q').value).split(' ')
 const matched=list.filter(x=>{
 if(!Object.keys(filters).every(k=>!q.has(k)||String(x[k]??x.p[k])===q.get(k)))return false
 const p=x.p,fields=normalize([p.name,p.category,p.standard,x.size,p.feature,p.material,p.finish].join(' '))
 return words.every(w=>/^(m|st)?\d+(\.\d+)?(x\d+)?$/.test(w)?[normalize(x.size),normalize(x.size).replace(/^(m|st)/,''),'m'+x.d,''+x.d,...p.standard.split(' ')].includes(w)&&!(w==='m'+x.d&&p.group===5):fields.includes(w))
 })
 const order=q.get('sort')
 if(order==='name')matched.sort((a,b)=>a.p.name.localeCompare(b.p.name,'ru'))
 if(['size','desc'].includes(order))matched.sort((a,b)=>(a.d-b.d||a.length-b.length)*(order==='desc'?-1:1))
 const grouped=new Map
 for(const x of matched){if(!grouped.has(x.p))grouped.set(x.p,[]);grouped.get(x.p).push(x)}
 $('#found').textContent='Видов: '+grouped.size+' · Размеров: '+matched.length
 $('#items').innerHTML=Array.from(grouped.values(),xs=>card(xs[0],xs)).join('')||'<div class="empty"><h3>Нет подходящих изделий</h3><p>Проверьте размер или уберите часть условий.</p><button class="link" data-reset>Сбросить всё</button></div>'
 try{history.replaceState(null,'',location.pathname+(q.size?'?'+q:''))}catch{}
 }
 $('#panel').onclick=()=>$('#panel').setAttribute('aria-expanded',String($('#panel').getAttribute('aria-expanded')!=='true'))
 main.onclick=e=>{if(e.target.hasAttribute('data-reset')){controls.forEach(c=>c.value='');show();$('#q').focus()}}
 $('#search').onclick=()=>{show();$('#found').tabIndex=-1;$('#found').focus()}
 main.onkeydown=e=>{if(e.key==='Escape'&&$('#panel').getAttribute('aria-expanded')==='true'){$('#panel').click();$('#panel').focus()}}
 show()
}
if(page==='catalog')catalog()
function props(x){
 const p=x.p
 return { [p.group===6?'Серия fischer':'Стандарт']:p.standard,'Исполнение':p.feature,
 [x.hole?'Под крепёж':'Размер']:x.size,'Материал':p.material,'Покрытие':p.finish,
 ...(x.pitch?{'Шаг резьбы':decimal(x.pitch)+' мм'}:{}),
 ...(x.length?{'Длина':x.length+' мм'}:{}),
 ...(x.hole?{'Отверстие':decimal(x.hole)+' мм','Наружный диаметр':decimal(x.outer)+' мм','Толщина':decimal(x.t)+' мм'}:{})}
}
function diagram(x){
 const {i,group:g}=x.p
 let flat=[10,16].includes(i),nut=g===1,washer=g===2,stud=g===4,tip=g===5,internal=i>=19
 let x1=i===14?178:stud&&i!==12?158:flat||stud||internal||i===18?78:154
 let body=`<rect x="154" y="146" width="344" height="78"/><rect x="${[1,2].includes(i)?270:154}" y="146" width="${[1,2].includes(i)?228:344}" height="78" fill="url(#threads)"/><rect x="78" y="109" width="76" height="152"/><path d="M78 141H154 M78 229H154"/>`
 if(i===2)body=body.split('<rect x="78"')[0]+'<path d="M154 97Q33 185 154 273Z"/><rect x="154" y="138" width="43" height="94"/>'
 if(g===3||tip){
 body=`<path fill="url(#threads)" d="M148 146H${tip?428:498}L498 185L${tip?428:498} 224H148Z"/>`
 if(i===17)body+='<path d="M429 155H470L498 185L470 215H429Z M430 155L470 215"/>'
 body+=flat?'<path d="M78 75L158 146V224L78 295Z"/>':i===9||i===17?'<rect x="78" y="116" width="76" height="138"/><path d="M78 153H154 M78 217H154"/>':'<path d="M154 100C50 100 50 270 154 270Z"/>'
 }
 if(stud)body=`<rect x="78" y="146" width="420" height="78" fill="url(#threads)"/>${i===12?'':`<rect x="${x1}" y="146" width="155" height="78"/>`}`
 if(i===18)body='<rect x="78" y="146" width="420" height="78"/><rect x="78" y="146" width="142" height="78" fill="url(#threads)"/><rect x="120" y="118" width="60" height="134"/><rect x="180" y="99" width="16" height="172"/><path d="M395 136H475L498 150V220L475 234H395Z M395 185H475"/>'
 if(internal)body=`<rect x="78" y="118" width="420" height="134" fill="${i===19?'url(#threads)':'white'}"/><path d="M78 146H273V224H78" fill="white"/><path d="M498 178H316V192H498"/>`
 if(nut||washer)body=`${nut?'<path d="M174 185L231 86H345L402 185L345 284H231Z"/>':'<circle cx="288" cy="185" r="103"/>'}<circle cx="288" cy="185" r="${i===7?37:56}"/>${i===8?'<path d="M340 173L392 160V180L344 188Z"/>':nut?'<circle cx="288" cy="185" r="68" stroke-dasharray="310 120"/>':''}`
 const measure=(a,b,y,z,t)=>`<path d="M${a} ${y}H${b} M${a} ${y+(y>z?9:-9)}V${z} M${b} ${y+(y>z?9:-9)}V${z} M${a+9} ${y-4}l-9 4 9 4 M${b-9} ${y-4}l9 4 -9 4" fill="none"/><text x="${(a+b)/2}" y="${y-10}">${t}</text>`
 if(i===5)body+='<circle cx="288" cy="185" r="77" fill="none" stroke-width="8"/>'
 if(i===4)body+='<circle cx="288" cy="185" r="92" fill="none"/>'
 if(i===12)body+='<path d="M265 135l-17 33 17 40-17 30H305L322 208 305 168 322 135" fill="white" stroke="none"/><path d="M265 135l-17 33 17 40-17 30M322 135l-17 33 17 40-17 30" fill="none"/>'
 let dims=nut||washer?measure(288-(i===7?37:56),288+(i===7?37:56),61,180,washer?'d₁':'d')+(washer?measure(185,391,332,185,'D'):''):measure(x1,498,61,141,'L')+'<path d="M500 146H550M500 224H550M540 146V224" fill="none"/><text x="560" y="193">d</text>'
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 370" role="img" aria-label="Схема размеров ${x.size}"><defs><pattern id="threads" width="14" height="14" patternTransform="rotate(18)" patternUnits="userSpaceOnUse"><path d="M1 0V14" stroke="#719ccd" stroke-width="2"/></pattern></defs><g stroke="#1056cd" stroke-width="2.5" fill="white">${body}<path d="M34 185H523" stroke-dasharray="16 4 2 4"/><g stroke-width="1.3" font-family="Arial" font-size="24" text-anchor="middle" fill="#1056cd">${dims}</g></g></svg>`
}
function product(){
 const p=products.find(p=>p.id===params.get('id'))
 if(!p){main.innerHTML='<h1>Изделие не найдено</h1>'+go;return}
 const cat=`<a href="catalog.html">Каталог</a> / <a href="${catLink(p.group)}">${p.category}</a> / `
 main.innerHTML=crumb(p.standard,cat)+`<div class="detail"><div>
 <div class="bar tabs"><button aria-pressed="true" id="view">Внешний вид</button><button aria-pressed="false" id="plan">Чертёж</button></div>
 <button id="enlarge" aria-label="Увеличить изображение"></button><p class="note" id="legend"></p>
 </div><div><h1>${p.name}</h1><p class="lead" id="designation"></p><p>${p.feature} ${p.use}</p>
 <div class="bar choices"><label>Типоразмер<select id="variant">${p.variants.map(x=>`<option value="${x.v}">${x.size}</option>`).join('')}</select></label>${quantity()}</div>
 <p id="weight" aria-live="polite"></p><a class="btn" href="contacts.html">Уточнить цену и наличие</a>${notice}
 <table><caption>Характеристики</caption><tbody></tbody></table>
</div></div>
 <section class="band"><h2>Подбор к изделию</h2><div id="related"></div></section>
 <dialog><button id="close">Закрыть ×</button><div></div></dialog>`
 const sel=$('#variant'),input=$('.qty input'),modal=$('dialog')
 sel.value=p.variants[Number(params.get('v'))]?.v??0
 let x,plan=false
 function picture(){
 $('#plan').setAttribute('aria-pressed',String(plan));$('#view').setAttribute('aria-pressed',String(!plan))
 $('#enlarge').innerHTML=plan?diagram(x):`<img src="${p.image}" alt="${p.name}">`
 $('#legend').textContent=plan?((x.hole?`d₁ — отверстие ${decimal(x.hole)} мм, D — наружный диаметр ${decimal(x.outer)} мм`:`d — номинал ${decimal(x.d)} мм`+(x.length?', L — длина '+x.length+' мм':''))+'. Схема без масштаба.'):(p.i===18?'На фото — анкер серии FAZ II. ':p.i===12?'На фото — короткий образец с полной резьбой (DIN 976). Длина шпильки в каталоге — 1 м. ':'')+'Нажмите на изображение, чтобы увеличить. Размер и покрытие на фото могут отличаться.'
 }
 function mass(){
 const q=input.valueAsNumber
 $('#weight').innerHTML=!valid(q)?'Введите целое число от 1 до 999 999 999.':x.mass?`<strong>≈ ${num(x.mass*q/1000)} кг</strong> за ${num(q)} шт. · ${decimal(x.mass)} кг на 1 000 шт.`:'Массу партии можно уточнить у компании.'
 }
 function update(){
 x=byKey(p.id+':'+sel.value)
 try{history.replaceState(null,'',url(x))}catch{}
 document.title=p.name+' '+p.standard+' '+x.size+' | ДАНТА-Трейд'
 $('#designation').textContent=p.standard+' · '+x.size+(p.i===18?' ('+x.d+'/10)':'')
 $('tbody').innerHTML=Object.entries(props(x)).map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join('')
 const partner=({0:[3,6,7],1:[0,6,7],2:[0,3],3:[3,6],4:[3,6]})[p.group]||[]
 const related=partner.map(i=>list.find(y=>y.p.i===i&&y.d===x.d&&(!x.pitch||!y.pitch||x.pitch===y.pitch))).filter(Boolean)
 $('#related').innerHTML='<p class="note">'+(related.length?'Подбор по номиналу и, для резьбовых пар, шагу резьбы. Уточните длину и требования к соединению перед заказом.':'Для проверки совместимости сообщите условия монтажа и материал основания.')+'</p>'+(related.length?'<div class="tiles">'+related.map(y=>card(y)).join('')+'</div>':'<a class="link" href="contacts.html">Уточнить совместимость</a>')
 input.closest('label').hidden=!x.mass; $('#weight').hidden=!x.mass; picture();mass()
 }
 input.oninput=mass;sel.onchange=update
 $('#plan').onclick=()=>{plan=true;picture()};$('#view').onclick=()=>{plan=false;picture()}
 $('#enlarge').onclick=()=>{$('dialog div').innerHTML=$('#enlarge').innerHTML.replaceAll('threads','bigthreads')+'<p>'+$('#legend').textContent.replace('Нажмите на изображение, чтобы увеличить.','')+'</p>';modal.showModal()}
 $('#close').onclick=()=>modal.close()
 update()
}
if(page==='product')product()
})()
