(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣ㄱ-ㅎ]/g, '');
  const title = $('m-results-title'), input = $('term'), pages = $('pages');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const exams = Array.from($('catalog').children, el => ({
    el, category: el.dataset.c, name: normalize(el.querySelector('h3').textContent),
    terms: normalize([el.querySelector('h3').textContent,el.dataset.q,el.querySelector('small').textContent,
      el.querySelector('p').textContent,filters.find(f=>f.dataset.filter===el.dataset.c).firstChild.textContent].join(' '))
  }));
  const narrow=$('narrow');
  const groups={
    4:['기술사','기능장','기사','산업기사','기능사','서비스·기타'],
    1:['큐넷 시행','보건·의료','국방 분야 자격','자료 기준 미운영','채용 후 교육','기관 전형','선발 전형','그 외 자격'],
    6:['공인민간자격','부분공인']
  };
  for(const x of exams){
    const name=x.el.querySelector('h3').textContent.replace(/\(.+\)$/,''), label=x.el.querySelector('small').textContent;
    let part='';
    if(x.category==='4'){
      part=/산업기사$/.test(name)?'산업기사':/기술사$/.test(name)?'기술사':/기사$/.test(name)?'기사':
        /기능장$|^미용장$|^이용장$/.test(name)?'기능장':/기능사$|^미용사|^이용사$/.test(name)?'기능사':'서비스·기타';
    } else if(x.category==='1') {
      part=x.el.querySelector('p').textContent.includes('큐넷')?'큐넷 시행':groups[1].includes(label)?label:'그 외 자격';
    } else if(x.category==='6')part=label;
    x.part=part;
    if(part)x.terms+=normalize(part);
  }
  function narrowOptions(val='') {
    const category=groups[filter];
    narrow.hidden=!category;
    narrow.replaceChildren(new Option('세부 분류 전체',''));
    if(!category)return;
    for(const part of category){
      const size=exams.filter(x=>x.category===filter&&x.part===part).length;
      if(size)narrow.add(new Option(part+' ('+size+')',part));
    }
    narrow.value=category.includes(val)?val:'';
  }
  const pageSize = 12;
  let filter = 'all', page = 1;
  const ui = document.querySelector('.m-filters');
  function jump() {
    title.focus({preventScroll:true});
    $('results').scrollIntoView({block:'start',behavior:'instant'});
  }
  function setURL(hash = '') {
    const u = new URL(location.href);
    u.hash = hash;
    for (const [k,v] of Object.entries({q:input.value.trim(),field:filter==='all'?'':filter,group:narrow.value,page:page===1?'':page})) {
      if(v) u.searchParams.set(k,v); else u.searchParams.delete(k);
    }
    if (location.protocol !== 'file:') history.replaceState(null,'',u);
  }
  function render(dest, write=true) {
    const q = normalize(input.value);
    const exact = Object.assign(Object.create(null),{리트:'leet',변시:'bar',sat:'sat',act:'act',ap:'ap',lsat:'lsat'})[q];
    const tokens = input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const list = exams.filter(x => (filter==='all'||x.category===filter) && (!narrow.value||x.part===narrow.value) && (exact ? x.el.id===exact : !q || x.terms.includes(q) || tokens.every(t=>x.terms.includes(t))));
    if (q) {
      const rank = x=>x.name===q?0:x.name.startsWith(q)?1:x.name.includes(q)?2:3;
      list.sort((a,b)=>rank(a)-rank(b));
    }
    const last = Math.max(1,Math.ceil(list.length/pageSize));
    if (dest) {
      const index = list.findIndex(x=>x.el.id===dest);
      if (index>=0) page = Math.floor(index/pageSize)+1;
    }
    page = Math.max(1,Math.min(page,last));
    const selected = list.slice((page-1)*pageSize,page*pageSize);
    const ids = new Set(selected);
    for (const x of exams) if(x.el.hidden===ids.has(x)) x.el.hidden=!x.el.hidden;
    selected.forEach((x,i)=>{x.el.style.order=i;});
    for(const f of filters) f.setAttribute('aria-pressed',String(filter===f.dataset.filter));
    title.firstChild.textContent = q?'검색 결과 ':'시험·자격 ';
    title.querySelector('strong').textContent = list.length+'건';
    $('empty').hidden=list.length!==0;
    $('m-clear').hidden=!input.value && filter==='all' && page===1;
    pages.hidden=last<2;
    pages.replaceChildren();
    function go(text,n,desc) {
      const b=document.createElement('button');
      b.type='button'; b.textContent=text; b.setAttribute('aria-label',desc || n+'페이지');
      b.disabled=n<1||n>last;
      if(n===page)b.setAttribute('aria-current','page');
      b.addEventListener('click',()=>{page=n;render();jump();});
      pages.append(b);
    }
    if(last>1) {
      go('‹',page-1,'이전 페이지');
      const start=Math.max(1,Math.min(page-1,last-2));
      if(start>1) go('1',1);
      if(start>2) pages.append('…');
      for(let n=start;n<=Math.min(start+2,last);n++)go(String(n),n);
      if(start+2<last-1)pages.append('…');
      if(start+2<last)go(String(last),last);
      go('›',page+1,'다음 페이지');
    }
    if(write)setURL();
  }
  function reset() { input.value=''; page=1; filter='all';narrowOptions();render();input.focus(); }
  input.addEventListener('input',()=>{page=1;render();});
  $('finder').addEventListener('submit',ev=>{ev.preventDefault();page=1;render();jump();});
  for(const button of filters)button.addEventListener('click',()=>{filter=button.dataset.filter;narrowOptions();page=1;render();jump();});
  for(const b of document.querySelectorAll('[data-key]'))b.addEventListener('click',()=>{input.value=b.dataset.key;filter='all';narrowOptions();page=1;render();jump();});
  narrow.addEventListener('change',()=>{page=1;render();});
  $('m-clear').addEventListener('click',reset);
  document.querySelector('#empty button').addEventListener('click',reset);
  const areas=Array.from(document.querySelectorAll('[data-area]'));
  const select=$('region');
  function showArea(code) {
    if(!areas.some(a=>a.dataset.area===code))return;
    select.value=code;
    for(const a of areas) {
      if(a.dataset.area===code)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
      $('area-'+a.dataset.area).hidden=a.dataset.area!==code;
    }
  }
  function adjust(code,move) {
    showArea(code); setURL('area-'+code);
    if(move && matchMedia('(max-width: 820px)').matches) {
      select.focus({preventScroll:true});select.parentElement.scrollIntoView({block:'start'});
    }
  }
  select.addEventListener('change',()=>adjust(select.value,false));
  for(const a of areas)a.addEventListener('click',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();adjust(a.dataset.area,true);
  });
  $('m-uncheck').addEventListener('click',()=>document.querySelectorAll('.m-checks input').forEach(c=>{c.checked=false;}));
  function restore() {
    const params=new URLSearchParams(location.search),target=location.hash.slice(1);
    filter=filters.some(f=>f.dataset.filter===params.get('field'))?params.get('field'):'all';
    input.value=(params.get('q')||'').slice(0,72);
    page=parseInt(params.get('page'),10)||1;
    const exam=exams.some(x=>x.el.id===target);
    if(exam){filter='all';input.value='';}
    narrowOptions(params.get('group'));
    showArea(target.startsWith('area-')?target.slice(5):select.value);
    if(['sources','supervision'].includes(target))$(target).open=true;
    render(target,false);
    if(exam||target.startsWith('area-'))requestAnimationFrame(()=>$(target)?.scrollIntoView({block:'start',behavior:'instant'}));
  }
  for(const item of [$('finder'),ui,document.querySelector('.m-chips'),select.parentElement,$('m-uncheck')])item.hidden=false;
  window.addEventListener('hashchange',restore);
  restore();
})();