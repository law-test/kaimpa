(() => {
 const form=document.querySelector('.law-search'), input=document.querySelector('#law-q');
 const groups=Array.from(document.querySelectorAll('.law-section'));
 const items=Array.from(document.querySelectorAll('.law-record'));
 const normalize=v=>v.normalize('NFKC').toLowerCase().replace(/[^0-9a-z가-힣]/g,'');
 const idx=items.map(el=>normalize(el.textContent+' '+(el.dataset.alias||'')));
 const update=()=>{
  const terms=input.value.trim().split(/\s+/).map(normalize);
  let count=0;
  items.forEach((el,i)=>{ el.hidden=!terms.every(t=>idx[i].includes(t));if(!el.hidden)count++; });
  groups.forEach(el=>{
   const num=el.querySelectorAll('article:not([hidden])').length;
   el.hidden=!num;el.querySelector('h2 span').textContent=num;
  });
  form.querySelector('output').textContent=count?'검색 결과 '+count+'건':'일치하는 자료가 없습니다. 다른 검색어를 입력하세요.';
 };
 form.hidden=false;form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('reset',()=>{input.value='';update()});
 input.addEventListener('input',update);
 document.querySelectorAll('a[href*="#"]').forEach(a=>a.addEventListener('click',()=>{
  if(groups.some(g=>a.hash==='#'+g.id)){input.value='';update()}
 }));
 update();
})();
