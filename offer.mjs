import { weeks, days, resumes, cv, example, city } from './offer-data.mjs';

const topics = ['Старт и первые отклики', 'Ручное тестирование', 'Запросы к API', 'Практика SQL', 'Основы Python', 'База заказов', 'Свой API', 'Интеграция', 'Тесты на Python', 'Playwright', 'Портфолио', 'Интервью'];
const events = [
  {event_id:'e1', order_id:'A', status:'new'}, {event_id:'e2', order_id:'B', status:'new'},
  {event_id:'e3', order_id:'A', status:'paid'}, {event_id:'e1', order_id:'A', status:'new'},
  {event_id:'e4', order_id:'', status:'paid'}, {event_id:'e5', order_id:'C'},
  {event_id:'e6', order_id:'B', status:'cancelled'}, {event_id:'e7', order_id:'D', status:'new'},
];
const count = (data, i) => days.filter((_, j) => data['task'+i+'-'+j]).length;
const total = data => weeks.reduce((n, _, i) => n + count(data,i), 0);
const next = data => weeks.findIndex((_,i) => count(data,i) < days.length);
const current = (n, max, fallback) => Number.isInteger(+n) && +n >= 1 && +n <= max ? +n-1 : fallback;

export function offerSummary({offer}) {
  const i = next(offer);
  return `<section class="offer-summary"><div><span class="kicker">Первый оффер · ${total(offer)} из 60 занятий</span>
    <h2>${i < 0 ? '12 недель пройдены' : 'Неделя '+(i+1)+'. '+topics[i]}</h2></div>
    <div class="cluster"><a href="#offer/cv">Резюме и письма</a>
    <a class="button" href="#offer/${i < 0 ? 'work' : 'week/'+(i+1)}">${i < 0 ? 'Итоги поиска' : 'Открыть план'}</a></div></section>`;
}

export function updateProgress(main, offer) {
  const value = total(offer);
  main.querySelector('progress').value = value;
  main.querySelector('[data-total]').textContent = value+' из 60 занятий';
  main.querySelectorAll('[data-week-score]').forEach(el => {
    const n = count(offer, Number(el.dataset.weekScore));
    el.textContent = n+'/5';
    el.classList.toggle('complete', n === 5);
  });
}

export function offerView({offer}, page, number, esc) {
  const section = ['cv','work','pace'].includes(page) ? page : 'week';
  const i = current(section === 'week' ? number : null, 12, current(offer.tab,12,next(offer)<0 ? 11 : next(offer)));
  const role = current(section === 'cv' ? number : null, 6, current(offer.role,6,0));
  const tabs = [['week','План','/'+(i+1)],['cv','Резюме','/'+(role+1)],['work','Поиск',''],['pace','Ритм','']];
  const field = (id,label,rows,initial='') => `<div class="field"><label for="${id}">${label}</label>
    <textarea id="${id}" name="${id}" rows="${rows}" data-offer maxlength="12000" autocomplete="off">${esc(offer[id] ?? initial)}</textarea></div>`;
  const title = `<div class="offer-head"><h1>Первый оффер</h1><nav class="tabs" aria-label="Первый оффер">${tabs.map(([id,label,suffix])=>
    `<a href="#offer/${id}${suffix}"${section===id?' aria-current="page"':''}>${label}</a>`).join('')}</nav></div>`;
  if (section === 'pace') return title + `<section class="panel stack"><h2>6 часов в неделю</h2>
    <p>Понедельник, вторник и пятница по часу. Четверг и суббота по полтора. Среда и воскресенье свободны. Время на отклики входит в эти шесть часов.</p>
    <h3>Как провести занятие</h3><p>10 минут на повторение, 35 на практику, 10 на проверку и 5 на заметки. В длинном занятии добавь перерыв на 10 минут и вторую попытку на 20 минут.</p>
    <p>Первые 15 минут решай самостоятельно. Если застрял, попроси одну подсказку. Закрой ответ и повтори шаг с другими данными.</p>
    <h3>Если неделя загружена</h3><p>Два занятия по 45 минут и полчаса на один подходящий отклик. Продолжай с той же недели, без ночных марафонов.</p>
    <h3>Как сохранить прогресс</h3><p>В <a href="#data">разделе «Данные»</a> одна копия хранит уроки, отметки плана, заметки, правки черновиков и отклики. Для переноса из отдельного HTML выбери там его JSON-копию.</p>
    <div><a class="button" href="#offer/week/${i+1}">К занятиям</a></div></section>`;
  if (section === 'work') return title + `<section class="panel"><h2>Выбрать следующие отклики</h2>
    <p>Начни с поддержки и внедрения ПО. Параллельно пробуй QA и автоматизацию. Выбирай 4–6 подходящих вакансий в спокойную неделю, в загруженную хватит одной.</p>
    <p>Подборки для старта без опыта. Проверь фиксированную зарплату, график и обучение. Спроси о первой задаче. Пропускай продажи под видом поддержки.</p>
    ${resumes.map((r,k)=>`<div class="offer-search"><a href="#offer/cv/${k+1}">${esc(r[0])}</a>
    ${[['Удалённо','work_format=REMOTE'],city ? [city[0],'area='+city[1]] : ['Все форматы','']].map(([label,filter])=>
      `<a href="https://hh.ru/search/vacancy?text=${encodeURIComponent(r[8])}&amp;experience=noExperience&amp;${filter}" target="_blank" rel="noreferrer">${esc(label)} ↗</a>`).join('')}</div>`).join('')}</section>
    <section class="panel stack"><h2>Пересмотр раз в две недели</h2>
    <p>Запиши отклики в <a href="#career">журнал</a>. Сравни содержательные ответы и приглашения для каждой роли. Если после 10–15 подходящих откликов ответов нет, измени заголовок или первый пример. Если труднее всего пройти интервью, разбери два повторяющихся вопроса.</p>
    ${field('journal','Роль, период, отклики, ответы, интервью и одно изменение',5)}</section>`;
  const isWeek = section === 'week';
  const selected = isWeek ? i : role;
  const labels = isWeek ? topics : resumes.map(r=>r[0]);
  const score = k => `<strong data-week-score="${k}">${count(offer,k)}/5</strong>`;
  const rail = `<aside class="offer-rail">${isWeek?`<div class="offer-meter"><b>12 недель</b><span data-total aria-live="polite">${total(offer)} из 60 занятий</span>
    <progress max="60" value="${total(offer)}" aria-label="Прогресс по плану"></progress></div>`:''}
    <nav aria-label="${isWeek?'Недели':'Профили'}">${labels.map((name,k)=>`<a href="#offer/${section}/${k+1}"${k===selected?' aria-current="page"':''}>
      <span>${String(k+1).padStart(2,'0')}</span>${esc(name)}${isWeek?score(k):''}</a>`).join('')}</nav>
    <select data-offer-select aria-label="${isWeek?'Неделя':'Резюме'}">${labels.map((name,k)=>`<option value="offer/${section}/${k+1}"${k===selected?' selected':''}>${k+1}. ${esc(name)}</option>`).join('')}</select></aside>`;
  const layout = body => title+`<div class="offer-grid">${rail}<div class="offer-content">${body}</div></div>`;
  if (!isWeek) {
    const r=resumes[role];
    return layout(`<h2>${esc(r[1])}</h2><p>${esc(r[7])} Правки сохраняются в браузере. На HH ничего не отправляется.</p>
      <section class="panel stack">${field('draft'+role,city?'Черновик резюме':'Текст резюме для этой роли',14,cv(role))}
      <div class="cluster"><button class="button" data-action="offer-copy" data-field="draft${role}">Скопировать резюме</button>
      <button class="button secondary" data-action="offer-txt" data-field="draft${role}">Скачать TXT</button></div>
      ${field('letter'+role,'Сопроводительное письмо',6,r[5])}
      <p>Назови одну задачу из вакансии и свяжи её с примером. Оставь только то, что сможешь показать.</p>
      <div class="cluster"><button class="button" data-action="offer-copy" data-field="letter${role}">Скопировать письмо</button>
      <a href="#offer/work">К поиску вакансий</a></div></section>`);
  }
  const w=weeks[i];
  const exercise = `<section class="offer-case"><span>Первая задача · 15 минут без ИИ</span>
    <h3>Почему счётчик показывает 0 из 25?</h3><p>${esc(example)} Сервер вернул <code>wroteToday = 4</code>, а в открытом окне по-прежнему ноль. Допустим, после перезапуска видно четыре.</p>
    ${field('answer','Что проверишь первым и почему?',3)}
    <details><summary>Сверить ход решения</summary><p>Сравни время запроса с моментом четвёртой отметки. Убедись, что окно получило свежий ответ за тот же день.</p>
    <p>Если запроса нет, проверь момент обновления. Если ответ пришёл с четвёркой, сравни состояние интерфейса и текст на экране. Проверь, не перезаписал ли их более старый ответ.</p>
    <p>Повтори четвёртую отметку и смени день. Ожидаемые значения по шагам — 4, 4 и 0.</p></details></section>`;
  const kit=`<section class="panel stack"><h3>События заказов</h3><p>Проверь поля event_id, order_id и status. Пропусти неполные записи, отметь ошибки. Прими каждое событие один раз, сохрани последний принятый статус заказа.</p>
    <div><button class="button secondary" data-action="offer-json">Скачать events.json</button></div>
    <details><summary>Проверить свой результат</summary><p>Приняты пять из восьми событий. Один дубль, две ошибки. A — paid, B — cancelled, D — new. Заказ C не создан. При повторном запуске новых записей нет.</p></details></section>`;
  return layout(`<div class="kicker">Неделя ${i+1} из 12 · 6 часов · 2 дня отдыха</div><h2>${esc(w[0])}</h2><p>${esc(w[1])}</p>
    ${i===0?exercise:i>=4&&i<=8?kit:''}
    <section class="panel"><div class="offer-plan"><h3>План на неделю</h3>${score(i)}</div>
    ${days.map((day,j)=>`<label class="offer-task"><input type="checkbox" data-offer id="task${i}-${j}" ${offer['task'+i+'-'+j]?'checked':''}>
      <span><b>${day}</b>${esc(w[4+j])}</span></label>`).join('')}
    <div class="callout"><b>Как проверить результат</b><p>${esc(w[9])}</p></div>
    <div class="cluster"><a href="#${w[2]}">${esc(w[3])}</a><a href="./stand.html">Учебный стенд</a><a href="#career">Журнал откликов</a></div>
    ${field('note'+i,'Что получилось самостоятельно и что повторить?',3)}
    <div class="cluster"><a class="button secondary" href="#offer/${i?'week/'+i:'cv'}">${i?'Назад':'Открыть резюме'}</a>
    <a class="button" href="#offer/${i===11?'work':'week/'+(i+2)}">${i===11?'Оценить поиск':'Неделя '+(i+2)}</a></div></section>`);
}

export async function offerAction(button, tell) {
  const field = document.getElementById(button.dataset.field);
  if (button.dataset.action === 'offer-copy') {
    try {
      await navigator.clipboard.writeText(field.value);
      tell('Скопировано');
    } catch {
      field.select();
      tell('Текст выделен. Нажми Ctrl+C.');
    }
    return;
  }
  const json = button.dataset.action === 'offer-json';
  const a = document.createElement('a');
  a.download = json ? 'events.json' : resumes[Number(field.id.slice(5))][0]+'.txt';
  a.href = URL.createObjectURL(new Blob([json ? JSON.stringify(events,null,2) : field.value], {type:json?'application/json':'text/plain;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
