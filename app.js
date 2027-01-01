const books=[
 [
  "달러구트 꿈 백화점",
  "이미예",
  "판타지",
  "몰입",
  "잠이 들면 찾아갈 수 있는 꿈 백화점이 있다면, 오늘 밤엔 어떤 꿈을 고르시겠어요? 신입 사원 페니를 따라, 손님마다 다른 사연이 담긴 꿈들을 만나 보세요. 현실에서 한 발짝 떨어져 상상 속에 푹 빠지고 싶은 밤에 추천해요.",
  "꿈 상상 판타지 마법 모험 재미 현실 도피"
 ],
 [
  "불편한 편의점",
  "김호연",
  "소설",
  "위로",
  "잠깐 들른 편의점에서 뜻밖의 위로를 받은 적이 있나요? 서울의 작은 편의점에서 야간 근무를 시작한 독고가 손님들의 이야기를 들어 줍니다. 오늘 하루를 누군가 알아주면 좋겠다는 마음이 들 때, 이 책을 펼쳐 보세요.",
  "따뜻 위로 힘들 지친 지쳤 피곤 쉬고 힐링 편안 사람 우울 슬픈 취업"
 ],
 [
  "모순",
  "양귀자",
  "소설",
  "사색",
  "어떤 선택이 더 행복한 삶으로 이어질까요? 주인공 안진진은 서로 다른 삶을 살아온 어머니와 이모를 바라보며 자신의 선택을 고민합니다. 쉽게 답이 나오지 않는 질문을 천천히 들여다보고 싶다면 이 소설을 추천해요.",
  "철학 생각 고민 인생 사색 선택 가족 깊은"
 ],
 [
  "어린 왕자",
  "앙투안 드 생텍쥐페리",
  "고전",
  "설렘",
  "작은 별을 떠나온 어린 왕자와 사막에 불시착한 조종사가 만납니다. 장미와 여우의 이야기를 따라가다 보면, 평범한 누군가가 나에게 특별해지는 순간을 떠올리게 돼요. 잊고 있던 설렘을 다시 느끼고 싶은 밤에 잘 어울려요.",
  "설렘 사랑 로맨스 관계 고전 동화 짧은 가벼운"
 ],
 [
  "아주 작은 습관의 힘",
  "제임스 클리어",
  "자기계발",
  "성장",
  "거창한 계획을 세우고 며칠 만에 지쳐 버린 적 있나요? 이 책은 작은 행동을 반복하기 쉬운 환경을 만드는 법을 알려 줍니다. 내일부터 다시 시작하고 싶은 일이 있다면, 오늘 밤에는 첫 단계를 작게 만들어 보세요.",
  "목표 습관 성장 동기 공부 자기계발 실용 시작 노력"
 ],
 [
  "여행의 이유",
  "김영하",
  "에세이",
  "사색",
  "여행이 계획대로 되지 않았던 순간이 오히려 더 오래 기억나기도 하죠. 김영하 작가가 낯선 곳에서 겪었던 경험을 꺼내며, 우리가 왜 떠나는지 묻습니다. 멀리 떠날 수 없는 오늘, 짧은 글 한 편으로 기분을 바꿔 보세요.",
  "여행 에세이 산문 떠나 휴식 자유 환기 작가"
 ]
].map(([title,author,genre,mood,text,keywords],id)=>({title,author,genre,mood,text,keywords,id}))
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const audio=$('#audio'), main=$('#main'), modal=$('#modal'), mini=$('#mini')
const paths={
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',search:'M20 20l-5-5M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0',heart:'M20 5C17 2 14 3 12 6 10 3 7 2 4 5S2 12 5 15L12 21 19 15Q25 9 20 5Z',
books:'M4 4V20M9 4V20M14 6L19 20',spark:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2V8M16 5H22',
go:'M4 12H20M13 5L20 12 13 19',next:'M9 6L15 12 9 18',play:'M7 4 20 12 7 20Z',pause:'M6 5H9V19H6ZM15 5H18V19H15Z',close:'M5 5 19 19M5 19 19 5',back:'M20 12H4M11 5L4 12 11 19',audio:'M3 10V14M8 5V19M13 3V21M18 7V17M22 10V14',moon:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',refresh:'M21 5V11H15M21 11A9 9 0 1 0 20 16',help:'M12 17V11M12 7V7.2M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12'}
function icon(k,n=20){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function button(act,k,label,cls='circle',id=''){return `<button type="button" class="${cls}" data-act="${act}" data-id="${id}" aria-label="${label}" title="${label}">${icon(k)}</button>`}
function cover(i){return `<img src="assets/${i}.svg" alt="${books[i].title} 시안용 표지">`}
const moods=[['위로','마음이 지친 날','#ffb8c4','M10 34C0 31 3 17 12 17C12 4 31 4 32 17C44 15 48 33 36 34Z'],['몰입','다른 세계로','#f1cc75','M22 2L29 13 43 15 34 26 36 39 22 33 9 39 11 26 2 15 16 13Z'],['설렘','두근거리고 싶을 때','#ffa279',paths.heart],['성장','한 걸음 더','#b6dc9d','M22 10C34 -5 51 18 34 22C49 38 26 48 22 34C7 49 -3 26 10 22C-5 9 14 -3 22 10'],['사색','생각이 많은 밤','#92caff','M19 3A19 19 0 1 0 41 26Q20 30 19 3']]
function face(i){return `<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><path fill="${moods[i][2]}" transform="${i===2?'scale(1.83)':''}" d="${moods[i][3]}"/><path d="M${i===4?12:18} 21v4m7-4v4" stroke="#30291c" stroke-width="3" stroke-linecap="round"/></svg>`}
let page='home',daily=0,current=-1,selected='',query='',result=0,timer
const reader=JSON.parse(document.querySelector('#state').content.querySelector('script')?.textContent || 'null')
async function persist(samples,imports){
  if(!reader){
    localStorage.setItem('readioShelf',JSON.stringify(samples))
    localStorage.setItem('readioImports',JSON.stringify(imports))
    return
  }
  const response=await fetch('/shelf/',{method:'POST',
    headers:{'Content-Type':'application/json','X-CSRFToken':document.body.dataset.csrf},
    body:JSON.stringify({samples,books:imports,revision:reader.revision})})
  if(!response.ok) throw Error('shelf')
  reader.revision=(await response.json()).revision
}
let saved=reader?.samples ?? JSON.parse(localStorage.getItem('readioShelf')||'[]'),nameText=reader?.name || localStorage.getItem('readioName')||'소현'
// Hand-drawn navigation marks scoped to the four tabs.
function navSketch(key){
  const drawings={
    home: '<path d="M6 14 5 26Q5 28 8 28L25 27Q27 27 26 24L25 13 16 6Z"/><path d="M2 16Q7 10 15 4Q16 3 18 5L29 14M23 8L23 5" fill="none" stroke="currentColor" stroke-width="3.2"/>',
    spark: '<path d="M15 3Q17 3 19 11Q27 10 28 12Q29 14 23 19Q26 28 24 29Q22 30 15 25Q8 30 6 28Q5 27 8 19Q1 15 2 13Q2 11 11 11Q13 3 15 3Z"/><path d="M24 6L26 3M28 8L30 7" fill="none" stroke="currentColor" stroke-width="2.3"/>',
    search: '<path d="M13 2C28 1 30 23 15 25C-1 27 -3 4 13 2ZM13 5C2 6 3 23 15 22C26 21 24 4 13 5Z" fill-rule="evenodd"/><path d="M21 21Q24 24 28 28" stroke="currentColor" stroke-width="5"/>',
    books: '<path d="M2 7Q8 6 15 10L15 28Q10 24 3 25ZM17 10Q22 6 30 6L29 24Q23 24 17 28Z"/><path d="M6 3Q12 3 16 7Q21 3 26 2" stroke="currentColor" stroke-width="2.2" fill="none"/>'
  }
  const [x,y,d]=({home:[13,17,7],spark:[13,16,6],search:[11,13,7],books:[11,16,10]})[key]
  const eyes=[x,x+d].map(cx=>`<ellipse cx="${cx}" cy="${y}" rx="2.65" ry="3.65" fill="${key==='search'?'currentColor':'#191916'}"/><ellipse cx="${cx+.8}" cy="${y+.5}" rx="1.2" ry="1.8" fill="${key==='search'?'#191916':'currentColor'}"/>`).join('')
  return `<svg class="nav-sketch" viewBox="0 0 32 32" width="27" height="27" aria-hidden="true" fill="currentColor" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${key==='spark'?6:-4} 16 16)">${drawings[key]}${eyes}</g></svg>`
}
const nav=[['home','home','홈'],['recommend','spark','맞춤 추천'],['browse','search','둘러보기'],['library','books','나의 서재']]
function save(i){return button('save','heart',saved.includes(i)?'서재에서 빼기':'서재에 담기','circle save'+(saved.includes(i)?' saved':''),i)}
function grid(list,slide=false){return list.length?`<div class="grid ${slide?'shelf':''}">${list.map(i=>`<article class="book"><button data-act="open" data-id="${i}">${cover(i)}<b>${books[i].title}</b><small>${books[i].author}</small></button>${save(i)}</article>`).join('')}</div>`:`<div class="blank">${page==='library'?'아직 담아 둔 책이 없어요. 하트를 눌러 첫 책을 담아 보세요.':'조건에 맞는 책이 없어요.'}<button class="btn" data-act="browse">모든 책 보기</button></div>`}
function cardSketch(key){
  const star=key==='spark'
  const shape=star
    ? '<path d="M14 3Q16 1 19 10Q33 9 23 18Q29 32 15 24Q2 33 8 19Q-5 12 11 11Z"/><path d="M24 6l2-4m1 6 4-2" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>'
    : '<path d="M14 2C2 4 -2 22 10 28Q24 35 30 19Q31 17 28 18C17 22 11 12 15 4Q16 2 14 2Z"/><path d="M24 3Q24 8 19 9Q24 9 25 14Q25 9 30 8Q25 8 24 3"/>'
  const eyes=(star?[12,19]:[9,16]).map(x=>`<ellipse cx="${x}" cy="${star?16:19}" rx="3" ry="4" fill="${star?'#ffda82':'#191916'}"/><ellipse cx="${x+.85}" cy="${star?16:19}" rx="1.4" ry="2.1"/>`).join('')
  return `<svg aria-hidden="true" width="23" height="23" viewBox="0 0 32 32" fill="currentColor">${shape}${eyes}</svg>`
}
function ask(){return `<form class="ask" id="ask"><div class="notch">${button('help','help','추천 방식 알아보기')}</div><img class="dream" src="assets/walker.svg" alt=""><div class="eyebrow">${cardSketch('spark')} 리디오 맞춤 추천</div><h2>오늘은 무슨 책?</h2><div class="inputbox"><input id="prompt" name="request_text" required maxlength="300" aria-label="취향 또는 기분" placeholder="오늘의 기분이나 취향을 들려주세요" value="${esc(query)}"><button type="submit" class="circle" aria-label="추천 받기">${icon('go')}</button></div></form>`}
function sampleToday(){let b=books[daily];return `<div class="row"><span class="eyebrow">${cardSketch('moon')} 오늘의 한 권</span>${button('refresh','refresh','다른 책 보기')}</div><div class="dailybody"><button data-act="open" data-id="${daily}">${cover(daily)}</button><div><h2>${b.title}</h2><p class="sub">${b.author} · ${b.genre}</p><button class="btn" data-act="listen" data-id="${daily}">${icon('play',16)}추천 듣기</button></div></div>`}
function moodSection(){return `<section class="section"><div class="row"><h2>어떤 기분이세요?</h2></div><div class="moods">${moods.map(([m,desc],i)=>`<button class="mood ${selected===m?'active':''}" data-act="mood" data-id="${m}">${face(i)}<span><b>${m}</b><small>${desc}</small></span>${icon('next',16)}</button>`).join('')}</div></section>`}
let ids=books.map(b=>b.id)
function audioShelf(){return `<section class="section"><div class="row"><h2>추천 음성으로 듣는 여섯 권</h2></div>${grid([1,3,2,5,4,0],true)}</section>`}

// External searches only run after explicit submission.
const searchEndpoint = document.body.dataset.bookUrl
let catalogue = [], remoteShelf = reader?.books ?? JSON.parse(localStorage.getItem('readioImports') || '[]')
let searchRun = 0, searchPage = 1
const identity = b => b.isbn?.trim().split(/\s+/).pop() || b.url || b.title
function browsePanel() {
  const enabled = searchEndpoint?.startsWith('/')
  return `<h1>둘러보기</h1>
  <form id="bookSearch" class="book-search">
    <input class="query" id="search" aria-label="도서 검색" maxlength="100" required placeholder="책 제목, 작가, ISBN">
    ${enabled?'<button class="btn" type="submit">카카오 책 검색</button>':''}
  </form>
  <p class="sub">${enabled?'입력 중에는 리디오 도서를 필터링해요. Enter로 카카오에서 검색하세요.':'실제 도서 검색은 Django 서버에서 이용할 수 있어요.'}</p>
  <div id="external" aria-live="polite"></div>
  <div class="actions" id="genres">${genres()}</div>
  <div id="list">${grid(ids)}</div>`
}
function remoteCover(b) {
  const src = b.thumbnail || ''
  return /^https:\/\/[\w.-]+\.kakaocdn\.net\//i.test(src)
    ? `<img loading="lazy" referrerpolicy="no-referrer" alt="${esc(b.title)} 표지" src="${esc(src)}">`
    : '<span class="no-cover">표지 없음</span>'
}
function cards(list, source) {
  return '<div class="grid external-grid">'+list.map((b,i)=>`<article class="book">
    <button data-act="${source}" data-id="${i}">${remoteCover(b)}
    <b>${esc(b.title)}</b><small>${esc(b.authors?.join(', ')||'저자 미상')}</small></button>
    </article>`).join('')+'</div>'
}
function libraryPanel(){
  return `<h1>나의 서재 <em>${saved.length + remoteShelf.length}</em></h1>
    <div class="section">${remoteShelf.length ? cards(remoteShelf,'shelf-detail'):''}
    ${saved.length||!remoteShelf.length?grid(saved):''}</div>`
}
function localVoice(){
  return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ko/i.test(v.lang))
}
window.speechSynthesis?.getVoices()
modal.addEventListener('close',()=>{if($('#readIntro'))window.speechSynthesis?.cancel()})
function remoteDetail(b){
  const savedAlready = remoteShelf.some(v=>identity(v)===identity(b))
  const link = /^https?:\/\/([\w-]+\.)*(daum\.net|kakao\.com)\//i.test(b.url)
    ? `<a class="btn dim" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">다음 책에서 보기 ↗</a>`:''
  form('카카오 책 검색',`<div class="detail">${remoteCover(b)}<div><h2>${esc(b.title)}</h2>
    <p class="sub">${esc([b.authors?.join(', '),b.publisher,b.datetime?.slice(0,10)].filter(Boolean).join(' · '))}</p>
    <p class="story">${esc(b.contents||'등록된 책 소개가 없어요.')}</p>
    <small>ISBN ${esc(b.isbn || '미등록')}</small>
    <div class="actions"><button id="remoteSave"  class="btn">${savedAlready?'서재에서 빼기':'서재에 담기'}</button>${link}${b.contents&&localVoice()?'<button class="btn dim" id="readIntro">책 소개 듣기</button>':''}</div></div></div>`)
  const read=$('#readIntro')
  if(read)read.onclick=()=>{
    const synth=window.speechSynthesis
    if(synth.speaking){synth.cancel();read.textContent='책 소개 듣기';return}
    const voice=localVoice()
    if(!voice)return
    audio.pause()
    const line=new SpeechSynthesisUtterance(b.title+'. '+b.contents)
    line.voice=voice
    line.lang=voice.lang
    line.onend=()=>read.textContent='책 소개 듣기'
    line.onerror=()=>read.textContent='다시 듣기'
    read.textContent='듣기 중지'
    synth.speak(line)
  }
  $('#remoteSave').onclick=async()=>{
    const next = remoteShelf.filter(v=>identity(v)!==identity(b))
    if(!savedAlready) next.unshift(b)
    try { await persist(saved,next) }
    catch { $('#remoteSave').textContent='새로고침 후 다시 시도해 주세요';return }
    remoteShelf=next
    refreshHearts()
    modal.close()
    if(page==='library') view(page)
    toast(savedAlready?'서재에서 뺐어요':'나의 서재에 담았어요')
  }
}
function resetSearch(){
  searchRun++
  if($('#bookSearch button'))$('#bookSearch button').disabled=false
  $('#external').replaceChildren()
  $('#genres').hidden=$('#list').hidden=false
  filter()
}
async function findBooks(next=1){
  const term=$('#search').value.trim()
  if(!term || !searchEndpoint?.startsWith('/')) return
  const target=$('#external'),run=++searchRun
  const submit=$('#bookSearch button')
  submit.disabled=true
  $('#genres').hidden=$('#list').hidden=true
  target.innerHTML='<p class="section">도서를 찾고 있어요…</p>'
  try {
    const response=await fetch(searchEndpoint,{
      method:'POST',headers:{'X-CSRFToken':document.body.dataset.csrf},
      body:new URLSearchParams({query:term,page:next})
    })
    const data=await response.json()
    if(run!==searchRun||!target.isConnected)return
    if(!response.ok){target.textContent=data.error||'다시 검색해 주세요.';return}
    catalogue=data.books
    searchPage=next
    target.innerHTML=`<div class="row section"><h2>검색 결과</h2><button class="small" data-act="reset-search">목록으로</button></div>
      ${catalogue.length?cards(catalogue,'book-detail'):'<p class="section">일치하는 책이 없어요. 다른 제목이나 작가로 검색해 보세요.</p>'}
      <div class="actions">${next>1?'<button class="chip" data-act="prev-books">이전</button>':''}
      <span>${next} 페이지</span>${data.more?'<button class="chip" data-act="next-books">다음</button>':''}</div>`
    window.scrollTo(0,0)
  } catch {
    if(run===searchRun) target.textContent='서버에 연결할 수 없어요. 새로고침 후 다시 시도해 주세요.'
  } finally {if(run===searchRun)submit.disabled=false}
}
document.addEventListener('submit',e=>{
  if(e.target.id==='bookSearch'){e.preventDefault();findBooks()}
})
document.addEventListener('error',e=>{
  if(e.target.matches?.('.external-grid img,.detail img,.live-daily img,.live-result img'))e.target.outerHTML='<span class="no-cover">표지 없음</span>'
},true)


// Discovery lives in memory. Bookmarks use ISBN, never a changing row index.
const discoveryURL = document.body.dataset.discoverUrl
const online = discoveryURL?.startsWith('/')
const todayKey = Math.floor((Date.now() - new Date().getTimezoneOffset()*60000)/86400000)
let collection=[], visibleCount=24, dayIndex=0, loadingBooks=false, partial=false
const themeTerms = {위로:'위로 따뜻 휴식 힐링 편안',몰입:'모험 상상 집중 재미 추리',설렘:'사랑 연애 설렘 관계',성장:'목표 공부 습관 시작 동기',사색:'철학 고민 생각 인생'}
function asChoice(b,i){
  return {id:books.length+i,title:b.title,author:b.authors.join(', '),genre:b.genre,mood:b.mood,
          keywords:themeTerms[b.mood]+' '+b.topic,remote:b}
}
function discoverGrid(list, slide=false){
  return '<div class="grid external-grid discovery'+(slide?' shelf':'')+'">'+list.map(b=>{
    const i=collection.indexOf(b)
    const liked=remoteShelf.some(v=>identity(v)===identity(b))
    return `<article class="book"><button data-act="discover-detail" data-id="${i}">${remoteCover(b)}
      <b title="${esc(b.title)}">${esc(b.title)}</b><small>${esc(b.authors.join(', '))}</small></button>
      ${button('discover-save','heart',liked?'서재에서 빼기':'서재에 담기','circle save'+(liked?' saved':''),i)}</article>`
  }).join('')+'</div>'
}
function discoveryStatus(){
  if(!online)return '<a class="sub" href="http://127.0.0.1:8080/">실제 도서 목록은 리디오 서버에서 보기 ↗</a>'
  if(loadingBooks)return '<p role="status" class="sub">카카오에서 책을 불러오고 있어요…</p>'
  if(!collection.length||partial)return '<button class="chip" data-act="retry-books">일부 도서를 불러오지 못했어요 · 다시 시도</button>'
  return ''
}
function standalone(b){
  return b.title.length<=23 && !/\d|잡지|워크북|노트|교재|중고생|어린이|그림책|영어회화|초등|작법|연구|영성|시리즈/.test(b.title)
}
function homeLists(){
  if(!collection.length)return discoveryStatus()
  const rotated=collection.slice(dayIndex+1).concat(collection.slice(0,dayIndex)).sort((a,b)=>Number(standalone(b))-Number(standalone(a)))
  const chosen=new Set([identity(collection[dayIndex])])
  return discoveryStatus()+[
    [esc(nameText)+'님을 위한 책장',null],['잠들기 전, 마음을 다독이는 책','위로'],['이야기에 푹 빠지고 싶을 때','몰입']
  ].map(([title,mood])=>{
    const items=rotated.filter(b=>(!mood||b.mood===mood)&&!chosen.has(identity(b))).slice(0,6)
    if(!items.length)return ''
    items.forEach(b=>chosen.add(identity(b)))
    return `<section class="section"><div class="row"><h2>${title}</h2><button class="small" data-act="browse">전체 보기 ${icon('next',16)}</button></div>${discoverGrid(items,true)}</section>`
  }).join('')+'<p class="sub">도서 정보 · 카카오 책 검색</p>'
}
function today(){
  if(!collection.length)return sampleToday()
  const b=collection[dayIndex]
  return `<div class="row"><span class="eyebrow">${cardSketch('moon')} 오늘의 한 권</span>${button('refresh','refresh','다른 책 보기')}</div>
    <div class="dailybody live-daily"><button data-act="discover-detail" data-id="${dayIndex}">${remoteCover(b)}</button>
    <div><h2>${esc(b.title)}</h2><p class="sub">${esc(b.authors.join(', '))} · ${b.genre}</p>
    <button class="btn" data-act="discover-detail" data-id="${dayIndex}">책 소개 ${icon('next',16)}</button></div></div>`
}
function genres(){
  return ['전체',...new Set((collection.length?collection:books).map(b=>b.genre))].map((g,i)=>`<button class="chip ${!i?'on':''}" data-act="genre">${esc(g)}</button>`).join('')
}
function filter(reset=true){
  if(reset)visibleCount=24
  const g=$('#genres .on')?.textContent||'전체', term=compact($('#search').value)
  const list=(collection.length?collection:books).filter(b=>(g==='전체'||g===b.genre)&&compact([b.title,b.author,b.authors,b.genre,b.isbn].join(' ')).includes(term))
  const output=collection.length?discoverGrid(list.slice(0,visibleCount)):grid(list.map(b=>b.id))
  $('#list').innerHTML=discoveryStatus()+`<p class="sub">총 ${list.length}권 · ${collection.length?'카카오 책 검색 기반 테마':'미리보기'}</p>`+
    (list.length?output:'<p class="section">책장에 일치하는 도서가 없어요. 위에서 카카오 책 검색을 이용해 보세요.</p>')+
    (list.length>visibleCount?'<button class="btn more-books" data-act="load-books">더 보기 · '+visibleCount+' / '+list.length+'</button>':'')
}
async function loadCollection(){
  if(!online||loadingBooks)return
  loadingBooks=true
  try{
    const response=await fetch(discoveryURL,{method:'POST',headers:{'X-CSRFToken':document.body.dataset.csrf}})
    if(!response.ok)throw Error()
    const data=await response.json()
    const usable=data.books.filter(b=>b.title&&b.authors?.length&&b.isbn?.trim()&&b.thumbnail&&!/소설 쓰는 법|작법|수험서|모의고사|기출문제/.test(b.title))
    if(!usable.length)throw Error()
    collection=usable
    partial=data.partial
    const dailyPool=collection.filter(standalone)
    dayIndex=dailyPool.length ? collection.indexOf(dailyPool[todayKey%dailyPool.length]) : todayKey%collection.length
  }catch{partial=true}
  finally{
    loadingBooks=false
    if($('.daily'))$('.daily').innerHTML=today()
    if($('#homeLists'))$('#homeLists').innerHTML=homeLists()
    if($('#genres')){const prev=$('#genres .on')?.textContent;$('#genres').innerHTML=genres()
      const match=all('#genres .chip');if([...match].some(x=>x.textContent===prev)) match.forEach(x=>x.classList.toggle('on',x.textContent===prev))
      filter()}
    if(page==='recommend'&&query&&collection.length)recommend(query)
  }
}
function discoveryResult(b){
  const i=collection.indexOf(b)
  return `<div class="result live-result">${remoteCover(b)}<div><em></em><h2>${esc(b.title)}</h2>${esc(b.authors.join(', '))} · ${esc(b.genre)}
    <p>${esc(b.contents)}</p><div class="actions"><button class="btn" data-act="discover-detail" data-id="${i}">책 소개 · 서재</button>
    <button class="btn dim" data-act="more">다른 책 추천</button></div></div></div>`
}
async function saveDiscovery(i){
  const b=collection[i], key=identity(b)
  const next=remoteShelf.filter(o=>identity(o)!==key)
  const add=next.length===remoteShelf.length
  if(add)next.unshift(b)
  try{await persist(saved,next)}catch{toast('새로고침 후 다시 시도해 주세요.');return}
  remoteShelf=next
  refreshHearts()
  toast(add?'나의 서재에 담았어요':'서재에서 뺐어요')
}
function refreshHearts(){
  all('[data-act="discover-save"]').forEach(el=>{
    const liked=remoteShelf.some(b=>identity(b)===identity(collection[+el.dataset.id]))
    el.classList.toggle('saved',liked)
    el.title=liked?'서재에서 빼기':'서재에 담기'
    el.setAttribute('aria-label',el.title)
  })
}

const aiProvider = {openai:'OpenAI',gemini:'Gemini'}[document.body.dataset.ai]

async function aiRequest(action, body, btn, status) {
  btn.disabled = true
  status.textContent = '처리 중이에요…'
  try {
    const response = await fetch('/ai/'+action+'/', {
      method:'POST', headers:{'X-CSRFToken':document.body.dataset.csrf}, body
    })
    const data = await response.json()
    if (!response.ok) {
      status.textContent = data.error || '잠시 후 다시 시도해 주세요.'
      return
    }
    status.textContent = ''
    return data
  } catch {
    status.textContent = '연결을 확인해 주세요. 기본 추천은 계속 사용할 수 있어요.'
  } finally {
    btn.disabled = false
  }
}

function analysisPanel() {
  const box = document.createElement('details')
  box.className = 'ai-tools'
  box.innerHTML = '<summary>책 표지로 알아보기 · AI</summary>'+
    '<p>개인정보가 없는 표지만 선택해 주세요. 분석 버튼을 누르면 '+aiProvider+'에 이미지가 전송되며 비용이 발생할 수 있어요.</p>'+
    '<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="책 표지 이미지">'+
    '<button class="btn dim">표지 분석</button><p role="status"></p>'
  const btn = box.querySelector('button'), status = box.querySelector('[role=status]')
  btn.onclick = async () => {
    const file = box.querySelector('input').files[0]
    if (!file || file.size > 3145728) {
      status.textContent = '3MB 이하 JPEG, PNG, WebP 파일을 선택해 주세요.'
      return
    }
    const body = new FormData()
    body.append('cover',file)
    const data = await aiRequest('analyze',body,btn,status)
    if (data) status.textContent = data.analysis
  }
  main.querySelector('.hero')?.after(box)
}

function aiPanel(panel) {
  const choices = new Map(recommendations.slice(0,5).map(({id})=>{
    const book = books[id] || collection[id-books.length]
    return [books[id] ? 'sample-'+id : identity(book), {book,id}]
  }))
  const body = new URLSearchParams({text:query})
  choices.forEach((_,key)=>body.append('id',key))
  const box = document.createElement('section')
  box.className = 'ai-tools'
  box.innerHTML = '<button class="btn">AI로 한 권 고르기</button>'+
    '<p>'+aiProvider+'에 이번 요청과 상위 후보 정보를 보냅니다. AI 기능은 누를 때마다 비용이 발생할 수 있어요.</p>'+
    '<p role="status"></p><div class="ai-output"></div>'
  panel.before(box)
  const btn = box.querySelector('button'), status = box.querySelector('[role=status]')
  btn.onclick = async () => {
    const data = await aiRequest('pick',body,btn,status)
    if (!data || !box.isConnected) return
    const choice = choices.get(data.id)
    if (!choice) return
    btn.hidden = true
    const output = box.querySelector('.ai-output')
    output.innerHTML = '<h2></h2><p></p><div class="actions">'+
      '<button class="btn dim">책 정보</button><button class="btn dim">AI 음성 듣기</button>'+
      '<button class="btn dim">AI 표지 만들기</button></div>'
    output.querySelector('h2').textContent = 'AI 추천 · '+choice.book.title
    output.querySelector('p').textContent = data.reason
    const [detail,voice,coverBtn] = output.querySelectorAll('button')
    detail.dataset.act = books[choice.id] ? 'open' : 'discover-detail'
    detail.dataset.id = books[choice.id] ? choice.id : choice.id-books.length
    for (const [control,action] of [[voice,'speech'],[coverBtn,'cover']]) {
      const note = document.createElement('p')
      note.setAttribute('role','status')
      output.append(note)
      control.onclick = async () => {
        const media = await aiRequest(action,new URLSearchParams({token:data.token}),control,note)
        if (!media || !box.isConnected) return
        control.hidden = true
        if (media.audio) {
          const player = document.createElement('audio')
          player.controls = true
          player.src = 'data:audio/wav;base64,'+media.audio
          player.onplay = ()=>audio.pause()
          output.append(player)
          player.play().catch(()=>{note.textContent='재생 버튼을 눌러 주세요.'})
        } else {
          const img = new Image()
          img.alt = 'AI 생성 표지 시안'
          img.src = 'data:image/jpeg;base64,'+media.image
          note.textContent = 'AI로 만든 표지 시안이에요.'
          output.append(img)
        }
      }
    }
  }
}

function view(to){
page=to
$('.avatar span').textContent=Array.from(nameText)[0]
$('.avatar').setAttribute('aria-label',reader?'내 계정 및 최근 추천':'로그인 및 닉네임 설정')
$('nav').innerHTML=nav.map(([p,k,t])=>`<button class="${p===page?'on':''}" data-act="${p}">${navSketch(k)}${t}</button>`).join('')
if(page==='home')main.innerHTML=`<h1 class="greet">${esc(nameText)}님, <span>오늘은 <em>어떤 책</em>을 만나볼까요?</span></h1><div class="hero">${ask()}<aside class="daily">${today()}</aside></div>${moodSection()}<div id="homeLists">${homeLists()}</div>${audioShelf()}`
if(page==='recommend'){let b=books[result];main.innerHTML=`<h1>맞춤 추천</h1><div class="hero section">${ask()}<aside class="daily">${today()}</aside></div>${query&&!b?discoveryResult(collection[result-books.length]):query?`<div class="result">${cover(result)}<div><em>‘${esc(query)}’ 추천 결과 · ${b.mood}</em><h2>${b.title}</h2>${b.author} · ${b.genre}<p>${b.text}</p><div class="actions"><button class="btn" data-act="listen" data-id="${result}">${icon('audio')} 추천 듣기</button><button class="btn dim" data-act="more">다른 책 추천</button><button class="btn dim" data-act="save" data-id="${result}">${saved.includes(result)?'서재에서 빼기':'서재에 담기'}</button></div></div></div>`:''}${moodSection()}`}
if(page==='browse'){main.innerHTML=browsePanel();filter()}
if(page==='library')main.innerHTML=libraryPanel()
if(aiProvider)analysisPanel()
window.scrollTo(0,0)
}
let submitting = false
async function requestBook(value) {
  const field = $('#prompt')
  const text = value.trim()
  if (!text) {
    field.setCustomValidity('기분이나 읽고 싶은 책을 입력해 주세요.')
    field.reportValidity()
    return
  }
  const endpoint = document.body.dataset.inputUrl
  if (!endpoint?.startsWith('/')) return recommend(text)
  if (submitting) return
  submitting = true
  const send = $('#ask [type=submit]')
  send.disabled = true
  try {
    await initialDiscovery
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Accept':'application/json','X-CSRFToken':document.body.dataset.csrf},
      body: new URLSearchParams({request_text:text,rank:'1'})
    })
    if (!field.isConnected) return
    if (response.status === 400) {
      const data = await response.json()
      field.setCustomValidity(data.errors.request_text?.[0] || '입력을 확인해 주세요.')
      field.reportValidity()
      return
    }
    if (!response.ok) throw new Error('request failed')
    const data = await response.json()
    if (field.isConnected) {
      recommend(data.request_text,false,data.ranking)
      if (!data.ranking) toast('지금은 개인화 없이 기본 추천을 보여드려요.')
    }
  } catch {
    if (field.isConnected) toast('저장에 실패했어요. 서버 연결을 확인해 주세요.')
  } finally {
    send.disabled = false
    submitting = false
  }
}

// Local recommender. No model credentials, network requests or remote fallback.
const themes = [
  ['몰입', '몰입|판타지|환상|마법|상상|모험|현실.{0,5}(벗어|도피)|빠져|푹 빠|재밌|재미있'],
  ['위로', '위로|힘들|힘든|지친|지쳤|지치|지쳐|피곤|힐링|편안|따뜻|따듯|마음이 무거|울적|번아웃|우울|토닥|다독|취업|스트레스|쉬고|쉬어'],
  ['설렘', '설렘|설레|설렌|두근|사랑|로맨스|동화|짧은|가벼운'],
  ['성장', '성장|습관|목표|꾸준|자기 ?[계개]발|동기|실천|공부|작심|새로운 시작|루틴|계획'],
  ['사색', '사색|생각|곱씹|철학|고민|인생|깊이|깊은|돌아보'],
]
const compact = value => value.normalize('NFC').replace(/\s+/g,'').toLowerCase()
function localPicks(value) {
  const text = value.normalize('NFC').trim()
  const flat = compact(text)
  const omitted = /^(은|는|이|가|을|를|도)?(말고|말구|말아|빼|제외|싫|아닌|아니라|빼고|대신|안읽|별로|원하지않)/
  const excluded = term => {
    const word = compact(term)
    const pos = flat.indexOf(word)
    return pos >= 0 && omitted.exec(flat.slice(pos + word.length))?.index === 0
  }
  const picks = []
  for (const b of collection.length ? collection.map(asChoice) : books) {
    const words = [...new Set([b.genre,b.mood,...b.keywords.split(' ')])]
    if ([b.title,b.author,...words].some(excluded)) continue
    let score = 0
    const reasons = new Set()
    function match(label,weight) { score += weight; reasons.add(label) }
    if(flat.includes(compact(b.title))) match('제목 일치',40)
    if(flat.includes(compact(b.author))) match(b.author,30)
    if(flat.includes(b.genre)||b.remote?.topic.includes('소설')&&flat.includes('소설')) match(flat.includes(b.genre)?b.genre:'소설',10)
    if(b.remote?.topic.includes('소설') && excluded('소설')) continue
    if(b.remote && !standalone(b) && score===0) score=-1
    const pattern = themes.find(([label])=>label===b.mood)[1]
    if(new RegExp(pattern).test(text)) match(b.mood,6)
    for(const word of words) {
      if(word===b.genre || word===b.mood || !flat.includes(word)) continue
      if(!reasons.size || (reasons.size < 2 && !new RegExp(pattern).test(word))) reasons.add(word)
      score += 2
    }
    if(b.remote){
      const terms=text.split(/\s+/).filter(t=>t.length>=2&&!/^(좋은|추천|싶어|읽고|말고|제외)/.test(t))
      const keyword=terms.find(t=>b.title.includes(t)||b.remote.contents.includes(t))
      if(keyword)match(keyword,3)
    }
    picks.push({id:b.id,score:Math.max(0,score),tags:[...reasons]})
  }
  return picks.sort((a,b)=>b.score-a.score || (a.id+collection.length-dayIndex)%Math.max(collection.length,1)-(b.id+collection.length-dayIndex)%Math.max(collection.length,1))
}

let recommendations = []
function recommend(s, more=false, ranking) {
  query = s.trim()
  if(!query) return $('#prompt').focus()
  if (!more) {
    const ids = new Map(collection.map((b,i)=>[identity(b),books.length+i]))
    const ranked = ranking?.filter(p=>ids.has(p.isbn)).map(p=>({...p,id:ids.get(p.isbn),server:true}))
    recommendations = ranked && (ranked.length || !ranking.length) ? ranked : localPicks(query)
  }
  const offset = more ? recommendations.findIndex(p=>p.id===result)+1 : 0
  const pick = recommendations.length ? recommendations[offset % recommendations.length] : null
  result = pick?.id ?? 0
  selected = pick ? (books[result] || collection[result-books.length]).mood : ''
  view('recommend')
  const panel = $('.result')
  if (!pick) {
    panel.innerHTML = '<div><h2>조건에 맞는 책이 없어요.</h2><p>제외할 조건을 줄이거나 다른 기분을 골라 보세요.</p></div>'
  } else {
    panel.querySelector('em').textContent = pick.score
      ? (pick.server ? '적합도 '+pick.score+'점 · ' : '추천 기준 · ')+pick.tags.join(' · ')
      : recommendations[0].score ? '다른 취향도 만나 보세요 · '+selected : '일치하는 키워드가 없어 다른 책을 소개해요.'
    const moreButton = panel.querySelector('[data-act="more"]')
    if(recommendations.length < 2) moreButton.remove()
  }
  if (pick && aiProvider) aiPanel(panel)
  panel.scrollIntoView({block:'nearest'})
}

const clock=s=>Math.floor((s||0)/60)+':'+String(Math.floor((s||0)%60)).padStart(2,'0')
function sync(){all('.timeline').forEach(x=>x.value=audio.duration?1000*audio.currentTime/audio.duration:0);all('.now').forEach(x=>x.textContent=clock(audio.currentTime));all('.dur').forEach(x=>x.textContent=clock(audio.duration));all('.play').forEach(x=>{x.innerHTML=icon(audio.paused?'play':'pause');x.setAttribute('aria-label',audio.paused?'재생':'일시정지')})}
const bar='<input type="range" class="timeline" min="0" max="1000" value="0" aria-label="재생 구간 이동">'
function player(i,play=false){let b=books[i]
if(current!==i){audio.pause();current=i;audio.src='assets/'+i+'.wav';audio.playbackRate=1}
mini.innerHTML=`<div class="miniwrap wrap"><button class="meta" data-act="open" data-id="${i}">${cover(i)}${b.title}</button>${button('toggle','play','재생','circle play')}<span class="time now"></span>${bar}<span class="time dur"></span>${button('stop','close','플레이어 종료')}</div>`
modal.innerHTML=`<div class="player" style="--tint:${['#615132','#376284','#704342','#325380','#6c522c','#305b56'][i]}">${button('close','back','뒤로','circle close')}<div class="poster">${cover(i)}</div><div class="info"><div class="eyebrow">${icon('audio')} 리디오 · 추천 이야기</div><div class="row"><div><h2>${b.title}</h2><p class="sub">${b.author} · ${b.genre}</p></div>${save(i).replace('circle save','circle fixedsave')}</div><p class="story">${b.text}</p><div class="controls"><button class="speed" data-act="speed" aria-label="재생 속도">${audio.playbackRate}×</button><button data-act="skip" data-id="-5" aria-label="5초 뒤로">↶ 5</button>${button('toggle','play','재생','circle play')}<button data-act="skip" data-id="5" aria-label="5초 앞으로">5 ↷</button>${button('next','next','다음 책')}</div>${bar}<div class="row time"><span class="now"></span><span class="dur"></span></div></div></div>`
modal.showModal();sync();if(play)start()}
function start(){audio.play().catch(()=>{if(modal.open)$('.story').textContent='음성 파일을 열 수 없어요. '+books[current].text})}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').className='show';timer=setTimeout(()=>$('#toast').className='',1700)}
function form(title,html){modal.innerHTML=`<div class="form"><div class="row"><h2>${title}</h2>${button('close','close','닫기')}</div>${html}</div>`;modal.showModal()}
document.addEventListener('click',async e=>{
let el=e.target.closest('[data-act]');if(!el){if(e.target===modal)modal.close();return}
let {act,id}=el.dataset,i=Number(id)
if(nav.some(n=>n[0]===act)){query=selected='';view(act);return}
switch(act){
case 'help':form('추천 방식','<p class="story">기본 추천은 외부 AI를 호출하지 않고 현재 불러온 책장에서 기분·장르·작가·제목을 비교해요. “소설 말고 에세이”처럼 빼고 싶은 장르도 적어 보세요. 로그인하면 서재의 작가·장르·기분과 최근 요청 10개를 참고해요. 담아 둔 책은 같은 조건에서 뒤로 보내요. 추천 기준이 없으면 다른 책을 안내해요. 카카오 검색어로 묶은 테마는 실제 분류와 다를 수 있어요. 녹음된 추천은 홈 하단 여섯 권에서 들을 수 있어요.</p>');break
case 'profile':if(reader){location.href='/account/';break}form('닉네임 설정',`${document.body.dataset.inputUrl?.startsWith('/')?'<a class="btn" href="/account/">로그인 · 회원가입</a>':''}<form id="name"><input class="query" required maxlength="10" aria-label="닉네임" value="${esc(nameText)}"><p class="sub">닉네임과 서재는 이 브라우저에 저장됩니다.</p><button class="btn">저장하기</button></form>`);break
case 'book-detail':remoteDetail(catalogue[i]);break
case 'shelf-detail':remoteDetail(remoteShelf[i]);break
case 'prev-books':findBooks(searchPage-1);break
case 'next-books':findBooks(searchPage+1);break
case 'reset-search':view('browse');break
case 'search':view('browse');$('#search').focus();break
case 'genre':$('.chip.on').classList.remove('on');el.classList.add('on');filter();break
case 'mood':requestBook(id);break
case 'discover-detail':remoteDetail(collection[i]);break
case 'discover-save':saveDiscovery(i);break
case 'load-books':visibleCount+=24;filter(false);break
case 'retry-books':loadCollection();break
case 'refresh':if(collection.length){dayIndex=(dayIndex+1)%collection.length;$('.daily').innerHTML=today();break}daily=(daily+1)%books.length;$('.daily').innerHTML=today();break
case 'more':recommend(query,true);break
case 'open':case 'listen':player(i,act==='listen');break
case 'next':player((current+1)%books.length,true);break
case 'close':modal.close();break
case 'stop':audio.pause();audio.currentTime=0;mini.innerHTML='';current=-1;break
case 'toggle':audio.paused?start():audio.pause();break
case 'skip':audio.currentTime=Math.max(0,Math.min(audio.duration||0,audio.currentTime+i));break
case 'speed':let rates=[1,1.25,1.5,0.8];audio.playbackRate=rates[(rates.indexOf(audio.playbackRate)+1)%rates.length];el.textContent=audio.playbackRate+'×';break
case 'save':let add=!saved.includes(i);const nextSamples=add?[i,...saved]:saved.filter(v=>v!==i);try{await persist(nextSamples,remoteShelf)}catch{toast('새로고침 후 다시 시도해 주세요.');break}saved=nextSamples;all('[data-act="save"][data-id="'+i+'"]').forEach(x=>{let label=add?'서재에서 빼기':'서재에 담기';if(x.classList.contains('btn'))x.textContent=label;else{x.classList.toggle('saved',add);x.title=label;x.setAttribute('aria-label',label)}});if(page==='library')view(page);if(!modal.open)toast(add?'나의 서재에 담았어요':'서재에서 뺐어요');break
}})
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='ask')requestBook($('#prompt').value);if(e.target.id==='name'){nameText=$('#name input').value.trim()||'소현';localStorage.setItem('readioName',nameText);modal.close();if(page==='recommend'&&query)recommend(query);else view(page)}})
document.addEventListener('input',e=>{if(e.target.id==='prompt')e.target.setCustomValidity('');if(e.target.id==='search')resetSearch();if(e.target.matches('.timeline')&&audio.duration)audio.currentTime=audio.duration*e.target.value/1000})
for(let event of ['loadedmetadata','timeupdate','pause','play','ended'])audio.addEventListener(event,sync)
all('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
view('home')
const initialDiscovery=loadCollection()
