// Размеры в мм. Формат строки: стандарт, имя, отличие, применение, размеры, материал, покрытие.
// Шайбы: номинал, отверстие, наружный диаметр, толщина. Остальные: номинал, длина.
const categories = ['Болты','Гайки','Шайбы','Винты','Шпильки','Саморезы','Анкеры']
const groups = ['bolt','nut','washer','screw','stud','tapping','anchor']
const sources = [
  "https://www.obo.de/datasheet/de-de/3158306/HHS_M8x30_G-3158306-de_DE.pdf",
  "https://www.normreich.de/1x-Sechskantschraube-M8x30-DIN-931-88-VZ",
  "https://portal.reisser-screws.com/Schlossschraube-DIN-603-mit-Mutter-DIN-934--Stahl--verzinkt--blau-passiviert--variant-1163?page=5",
  "https://www.schrauben-seimatec.de/din-934-6-8-sechskantmutter-stahl-galvanisch-verzinkt",
  "https://www.schrauben-seimatec.de/media/pdf/28/67/70/DIN-1587-Sechskantmuttern-Hutmuttern-Stahl-schrauben-seimatec-Tabelle.pdf",
  "https://www.schrauben-seimatec.de/sicherungsmuttern-din-985-a2-stopmuttern-edelstahl",
  "https://www.fabory.com/en_GB/Standards/DIN-standards/DIN-125/c/DIN125",
  "https://www.schrauben-seimatec.de/media/pdf/a2/a0/23/DIN-9021-Stahl-blank-Beilagscheiben-schrauben-seimatec-Tabelle-neu.pdf#page=1",
  "https://www.schrauben-seimatec.de/media/pdf/b1/51/5f/DIN-127-B-schrauben-seimatec-Tabelle-neu.pdf#page=1",
  "https://www.schrauben-seimatec.de/media/pdf/bd/bf/f3/DIN-912-Zylinderschrauben-Innensechskantschrauben-1-4571-schrauben-seimatec.pdf#page=1",
  "https://portal.reisser-screws.com/Gewindeschraube-DIN-965---Flachsenkkopf--M-5-x-16-mm--Vollgewinde--PZD-2--Edelstahl-A2--gebeizt--passiviert--100-Stk---item-REISSER_000965V038-050016S-1",
  "https://portal.reisser-screws.com/Gewindeschraube-DIN-7985--Stahl--verzinkt--blau-passiviert--variant-1158",
  "https://portal.reisser-screws.com/Gewindestange-DIN-975---M-6-x-1000-mm--Edelstahl-A2--gebeizt--passiviert--1-Stk---item-REISSER_000975V038-0601001-1",
  "https://www.schrauben-seimatec.de/din-938-8.8-stiftschrauben-aus-stahl-verzinkt",
  "https://nl.rubix.com/nl/tapeind-inschroeflengte-1-25d-din-939-elektrolytisch-verzinkt-5-6-5-8/p-G1110023070",
  "https://www.schrauben-seimatec.de/din-7981-blechschrauben-linsenkopf-kreuzschlitz-ph-stahl-verzinkt",
  "https://portal.reisser-screws.com/Blechschraube-DIN-7982-C--Edelstahl-A2--blank--variant-1169",
  "https://www.schrauben-seimatec.de/media/pdf/c2/37/a1/7504-K-Bohrschrauben-mit-Sechskantkopf-schrauben-seimatec.pdf",
  "https://www.fischer.de/de-de/produkte/stahlanker/bolzenanker/bolzenanker-faz-ii-plus/bolzenanker-faz-ii-plus/faz-ii-plus-gvz-bolzenanker/40549-faz-ii-plus-8-10-e",
  "https://www.fischer.de/-/media/fixing-systems/rebrush/fide/service/informationsmaterial/documents/preisliste/preisliste2024.pdf#page=136",
  "https://www.fischer.de/-/media/fixing-systems/rebrush/fide/service/infos-und-updates/informationsmaterial/documents/kataloge/katalog-elektro.pdf#page=20"
]
const weightSource=sources[0] // OBO 3158306, 1,55 кг/100 шт.
const range = [
['DIN 933','Болт с полной резьбой','Шестигранная головка, резьба до головки.','Для соединений с гайкой и регулировки положения по длине стержня.',[[6,20],[8,30],[8,40],[10,50]]],
['DIN 931','Болт с частичной резьбой','Под шестигранной головкой остаётся гладкий участок.','Для соединений, где часть стержня проходит через отверстия без резьбы. Уточните длину гладкой части.',[[8,30],[8,50],[10,60]]],
['DIN 603','Болт мебельный','Полукруглая головка с квадратным подголовком.','Для сборки мебели и деревянных деталей. Подголовок препятствует проворачиванию.',[[6,40],[8,30],[8,50],[10,60]]],
['DIN 934','Гайка шестигранная','Сквозная резьба и шесть граней под ключ.','Для разъёмных соединений с болтом или шпилькой.',[[6],[8],[10]]],
['DIN 1587','Гайка колпачковая','Высокий закрытый колпачок.','Закрывает выступающий конец болта. Проверьте глубину колпачка.',[[6],[8],[10]],'Сталь','Хром'],
['DIN 985','Гайка самоконтрящаяся','В верхней части установлено полимерное кольцо.','Для соединений, где требуется сопротивление отвинчиванию. Условия работы вставки уточняют отдельно.',[[6],[8],[10]],'Нержавеющая сталь A2','Без покрытия'],
['DIN 125 A','Шайба плоская','Плоское кольцо обычного диаметра.','Распределяет усилие под головкой болта или гайкой.',[[6,6.4,12,1.6],[8,8.4,16,1.6],[10,10.5,20,2]]],
['DIN 9021','Шайба увеличенная','Широкая опорная поверхность.','Для распределения усилия по большей площади, например на листовом материале.',[[6,6.4,18,1.6],[8,8.4,24,2],[10,10.5,30,2.5]],'Сталь','Без покрытия'],
['DIN 127 B','Шайба пружинная','Разрезное кольцо с разведёнными концами.','Для узлов, в которых чертежом предусмотрена пружинная шайба. Указана толщина сечения.',[[6,6.1,11.8,1.6],[8,8.1,14.8,2],[10,10.2,18.1,2.2]],'Пружинная сталь','Без покрытия'],
['DIN 912','Винт с внутренним шестигранником','Цилиндрическая головка с шестигранным углублением.','Для сборки узлов с доступом к головке вдоль оси.',[[6,20],[8,30],[10,40]],'Нержавеющая сталь 1.4571','Без покрытия'],
['DIN 965','Винт с потайной головкой','Коническая головка с крестообразным шлицем.','Для установки заподлицо в отверстие с зенковкой.',[[4,16],[5,16],[5,20],[6,25]],'Нержавеющая сталь A2','Без покрытия'],
['DIN 7985','Винт с полукруглой головкой','Выпуклая головка с крестообразным шлицем.','Для крепления крышек и панелей без зенковки.',[[4,10],[5,25],[6,30]]],
['DIN 975','Шпилька резьбовая','Метровый стержень с резьбой по всей длине.','Для подвесов и стяжек с гайками на обоих концах.',[[6,1000],[8,1000],[10,1000]],'Нержавеющая сталь A2','Без покрытия'],
['DIN 938','Шпилька с концом 1d','Ввинчиваемый участок составляет примерно один диаметр резьбы.','Для соединения с резьбовым отверстием и гайкой. Длина указана без ввинчиваемого конца.',[[8,40],[8,50],[10,50]]],
['DIN 939','Шпилька с концом 1,25d','Ввинчиваемый участок составляет примерно 1,25 диаметра резьбы.','Для резьбовых гнёзд с большей глубиной зацепления. Длина указана без ввинчиваемого конца.',[[8,40],[8,50],[10,50]]],
['DIN 7981 C','Саморез с полукруглой головкой','Острый конец и выступающая головка с крестообразным шлицем.','Для крепления листовых деталей через подготовленное отверстие.',[[3.5,16],[4.2,19],[4.8,25]]],
['DIN 7982 C','Саморез с потайной головкой','Острый конец и коническая головка.','Для листовых деталей с углублением под головку.',[[3.5,16],[4.2,19],[4.8,25]],'Нержавеющая сталь A2','Без покрытия'],
['DIN 7504 K','Саморез со сверлом','Шестигранная головка с фланцем и сверлящий наконечник.','Для крепления металлических листов. Сверлящую способность уточняют по толщине металла.',[[4.2,16],[4.8,19],[5.5,25]]],
['FAZ II Plus','Анкер клиновой','Распорная обойма, шайба и гайка.','Для крепления конструкций к бетону. Исполнение серии /10. Подбор по нагрузке требует расчёта.',[[8,75],[10,95],[12,109]]],
['MS','Анкер латунный','Рифлёная втулка с внутренней резьбой и прорезями.','Для крепления лёгких элементов винтом с метрической резьбой.',[[6,22],[8,28],[10,32]],'Латунь','Без покрытия'],
['EA II','Анкер забивной','Стальная втулка с внутренней резьбой и распорным конусом.','Для крепления шпилек и болтов в бетонном основании. Условия применения зависят от исполнения.',[[8,30],[10,40],[12,50]]]
]
const decimal = x => String(x).replace('.',',')
const products=range.map(([standard,name,feature,use,dimensions,material='Сталь',finish='Цинк'],i)=>{
 const group=Math.floor(i/3), cat=groups[group], id=cat+'-'+standard.toLowerCase().replaceAll(' ','-')
 const variants=dimensions.map(([d,l,D,t],v)=>({
   d, length: D?null:l, hole:D?l:null, outer:D,t,
   size:(group===5?'ST':'М')+decimal(d)+(!D&&l?'×'+l:''),
   pitch:group<5&&group!==2?({4:0.7,5:0.8,6:1,8:1.25,10:1.5})[d]:null,
   mass:i===0&&d===8&&l===30?15.5:null, key:id+':'+v, v
 }))
 return {id,i,standard,name,feature,use,material,finish,variants,cat,group,category:categories[group],image:'products/'+i+'.jpg',source:sources[i]}
})


