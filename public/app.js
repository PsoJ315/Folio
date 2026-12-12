'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const e=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const icon=(id,n=18)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[id]||''}</svg>`;
const drive=(n=18)=>`<svg aria-hidden="true" height="${n}" width="${n}" viewBox="0 0 36 32"><path d="M12 1h12L12 22H0z" fill="#18a567"/><path d="m12 1 12 21h12L24 1z" fill="#ffbd12"/><path d="m12 1 6 10 6-10" fill="#008748"/><path d="M0 22h36l-6 10H6" fill="#4385ee"/><path d="m24 22 6 10 6-10" fill="#ea4335"/><path d="M0 22h12L6 32" fill="#1566d5"/></svg>`;
const fileIcon=(kind,w=29)=>{
  const [color,mark]=({__proto__:null,Docs:['#437dee','line'],Sheets:['#19a36c','sheet'],Slides:['#f5ad27','slide'],PDF:['#ee5a50','PDF'],XLSX:['#14925f','XLS'],DOCX:['#3976db','DOC'],PPTX:['#df653b','PPT'],EPUB:['#8260da','EPUB']})[kind]||['#8691a6',String(kind||'REF').slice(0,4)];
  return `<svg class="ficon" aria-label="${e(kind)}" width="${w}" height="${w*1.16}" viewBox="0 0 30 35"><path d="M5 1h13l10 10v20a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3" fill="${color}"/><path d="M18 1v7a3 3 0 0 0 3 3h7z" fill="white" opacity=".5"/><g fill="none" stroke="white" stroke-width="1.6">${mark==='line'?'<path d="M8 16h14M8 20h14M8 24h10"/>':mark==='sheet'?'<path d="M8 15h14v11H8zM8 19h14M8 22.5h14M13 15v11"/>':mark==='slide'?'<rect x="8" y="15" width="14" height="10" stroke-width="2.6" rx="1"/>':`<text x="15" y="24" text-anchor="middle" stroke="none" fill="white" font-weight="800" font-size="${mark.length>3?7:8}">${e(mark)}</text>`}</g></svg>`;
};
const groups={doc:'연구 문서',book:'교과서',ref:'참고문헌'};
const types={doc:['연구계획서','연구일지','기술보고서','회의록','설계문서','시험계획서','데이터시트','발표자료','논문 초안','일반 문서'],book:['전공 교재','입문서','전문서적','핸드북','강의 교재'],ref:['학술논문','학위논문','학회자료','기술문헌','표준·규격','매뉴얼','웹 자료']};
const outlines={'연구계획서':['연구 질문','연구 배경과 선행연구','연구 방법','검증 계획','일정 및 산출물'],'연구일지':['오늘의 목표','수행 내용','관찰 결과','결정 및 근거','다음 작업'],'기술보고서':['개요','가정과 적용 범위','방법','결과 및 고찰','결론과 한계','참고문헌'],'회의록':['참석자','안건','논의 내용','결정 사항','후속 작업'],'시험계획서':['목적','시험 조건','절차','판정 기준'],'설계문서':['요구사항','설계안','검토 결과','변경 이력'],'논문 초안':['초록','서론','연구 방법','결과','논의','참고문헌']};
const colors=['#5478eb','#21a482','#9670db','#dd9550','#c15d7c'];
const sampleCols=['우주망원경 관측','시스템 엔지니어링','유체역학','행성과학'];
const samples=[
 ['Roman 관측 데이터 분석 계획','Docs','doc','연구계획서',0,1,1,'관측 필터별 보정 수준과 데이터 제품의 차이를 정리한다.','WFI, 관측 데이터'],
 ['비행 시스템 통합 검토 회의','Docs','doc','회의록',1,0,0,'인터페이스 문서의 변경 이력과 다음 검토 일정을 기록한다.','통합, 검증'],
 ['압축성 유동과 경계층 이론','PDF','book','전공 교재',2,1,0,'경계층 두께의 정의와 가정 정리. 4장부터 이어 읽기.','경계층, 유체역학'],
 ['화성 지표의 분광 관측 연구','PDF','ref','학술논문',3,0,1,'분광 자료의 공간 해상도와 파장 범위 비교.','분광학, Mars'],
 ['관측 필터별 데이터 목록','Sheets','doc','데이터시트',0,0,0,'필터와 관측 대상별 자료 현황을 함께 기록한다.','WFI, 데이터'],
 ['탐사 임무 아키텍처 개념 연구','Slides','doc','발표자료',1,1,1,'과학 질문에서 시스템 요구사항까지 연결하는 사례를 정리한다.','탐사, 아키텍처'],
 ['망원경 영상 전처리 기록','Docs','doc','연구일지',0,0,0,'전처리 단계별 입력 파일과 처리 결과를 남긴다.','영상 처리'],
 ['행성 대기와 복사 전달','EPUB','book','전문서적',3,0,0,'대기 모델의 근사 조건과 적용 범위.','대기, 복사'],
 ['관측 장비 사용자 안내서','PDF','ref','매뉴얼',0,0,0,'검출기 특성과 보정 자료를 확인한다.','매뉴얼'],
 ['수치해석 결과 검토서','Docs','doc','기술보고서',2,0,0,'격자별 차이와 오차 원인 검토.','수치해석'],
 ['시스템 공학 입문','PDF','book','입문서',1,0,0,'생명주기와 검증 흐름.','시스템'],
 ['물리량 및 단위 표기 기준','PDF','ref','표준·규격',1,0,0,'기호와 단위를 대조한다.','단위']
].map(([title,kind,group,type,c,pin,star,note,tags],i)=>({id:'ex-'+i,title,kind,group,type,collection:sampleCols[c],pin:!!pin,star:!!star,note,tags,updated:new Date(Date.now()-86400000*i).toISOString(),example:true,source:[2,6,7,11].includes(i)?'local':'drive'}));
let db={items:[],collections:[],missing:[]}, view='all', collection='', purpose='', locationFilter='', order='recent', layout='list', pinned=true;
let showExamples=localStorage.folioExample!=='no', dialog=$('#dialog'),staged=[],pendingRestore=null, drivePage='',timer,reqSerial=0;
const all=()=>showExamples?[...db.items,...samples]:db.items;
const cols=()=>[...new Set([...db.collections,...(showExamples?sampleCols:[])])];
const get=id=>all().find(x=>x.id===id);
const options=(values,v)=>values.map(x=>`<option ${x===v?'selected':''} value="${e(x)}">${e(x)}</option>`).join('');
const btn=(act,ic,label,cl='',id='')=>`<button type="button" class="${cl}" data-act="${act}" data-id="${e(id)}" title="${e(label)}" aria-label="${e(label)}">${ic?icon(ic,17):''}${cl.includes('only')?'':e(label)}</button>`;
function note(msg){clearTimeout(timer);const n=$('#notice');n.textContent=msg;n.showPopover?.();n.classList.add('show');timer=setTimeout(()=>{n.classList.remove('show');n.hidePopover?.()},3400)}
function fail(err){const x=$('#err');if(x){x.textContent=err.message;x.hidden=false;x.scrollIntoView({block:'nearest'})}else note(err.message)}
async function api(p,data={}){const r=await fetch('/api/'+p,{method:'POST',headers:{'X-Folio':'1'},body:data instanceof File?data:JSON.stringify(data)});const x=await r.json();if(!r.ok)throw Error(x.error||'작업을 완료하지 못했습니다.');return x}
async function save(items,collections=db.collections){db=await api('save',{schema:'folio-1',rev:db.rev,items,collections});render()}
function gInfo(str){
  try{const url=new URL(str);if(!['drive.google.com','docs.google.com','sheets.google.com','slides.google.com'].includes(url.hostname))return null;
    const id=url.pathname.match(/\/d\/([\w-]+)/)?.[1]||url.searchParams.get('id');
    return {id,kind:url.pathname.includes('/document/')?'Docs':url.pathname.includes('/spreadsheets/')?'Sheets':url.pathname.includes('/presentation/')?'Slides':''};
  }catch{return null}
}
const src=x=>x.example?x.source:x.file?'local':gInfo(x.url)?'drive':x.url?'web':'record';
const locations={drive:'Google Drive',local:'로컬',web:'웹',record:'서지 정보'};
const loc=x=>`<span class="loc">${src(x)==='drive'?drive(16):icon(({web:'link',local:'monitor',record:'book-open'})[src(x)],16)}${locations[src(x)]}${db.missing.includes(x.file)?' · 재연결':''}</span>`;
const colorFor=x=>colors[Math.max(0,cols().indexOf(x.collection))%colors.length];
const date=x=>{const d=new Date(x);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('. ')};
const tag=x=>`<span class="pill ${x.group} ${['회의록','발표자료','데이터시트'].includes(x.type)?'misc':''}">${e(x.type)}</span>`;
function art(i){
  let shape='';
  if(i%3===0){
    for(let j=0;j<8;j++)shape+=`<ellipse cx="140" cy="99" rx="${54+j*9}" ry="${18+j*4}" transform="rotate(-42 140 99)"/>`;
    shape+='<circle cx="140" cy="99" r="32" fill="#d8e6ff"/><circle cx="140" cy="99" r="30" stroke-dasharray="1 3"/><ellipse cx="140" cy="99" rx="32" ry="12" transform="rotate(48 140 99)"/><path d="M104 62l75 74M115 73l-8 2m63 48 5-5"/><circle cx="173" cy="40" r="4" fill="currentColor"/><circle cx="100" cy="120" r="3" fill="currentColor"/>';
  }else if(i%3===1){
    for(let j=0;j<28;j++)shape+=`<path d="M${5+j*2} 170 Q${43+j*4} ${128-j*5} ${111+j*2} ${106-j*1.6} T246 ${16+j*5}"/>`;
  }else{
    for(let j=0;j<22;j++)shape+=`<path d="M${-18+j*3} 162 C${160-j*4} ${132-j*2} ${90+j*6} ${45-j*2} 243 ${52+j*5}"/>`;
    for(let j=0;j<8;j++)shape+=`<path opacity=".6" d="M${39+j*23} 155 Q${87+j*19} 95 ${63+j*22} ${76-j*5}"/>`;
  }
  return `<svg aria-hidden="true" class="art" viewBox="0 0 230 150" preserveAspectRatio="xMaxYMax slice"><g fill="none" stroke="currentColor" stroke-width=".88">${shape}</g></svg>`;
}
function card(x,i){
  return `<article class="card tint${i%3}" data-act="show" data-id="${x.id}" tabindex="0" role="button">${art(i)}<div class="ctop">${fileIcon(x.kind,25)}<span>${e(x.type)}</span>${btn('pin','pin','고정 해제','only pinned',x.id)}</div><h3>${e(x.title)}</h3><span class="sub">${e(x.collection||groups[x.group])}</span></article>`;
}
function star(x){return btn('star','star',x.star?'즐겨찾기 해제':'즐겨찾기에 추가','only star '+(x.star?'on':''),x.id)}
function row(x){
  return `<article class="tr" tabindex="0" role="button" data-act="show" data-id="${x.id}"><div class="cell title">${fileIcon(x.kind,26)}<div class="min"><strong>${e(x.title)}</strong><small>${e([x.author,x.year].filter(Boolean).join(' · ')||x.collection||groups[x.group])}</small></div></div><div class="cell">${tag(x)}</div><div class="cell">${loc(x)}</div><div class="cell date">${date(x.updated)}</div><div class="actions">${star(x)}${btn('show','ellipsis','상세 보기','only',x.id)}</div></article>`;
}
function tile(x){return `<article tabindex="0" role="button" data-act="show" data-id="${x.id}" class="tile"><div class="between">${fileIcon(x.kind,34)}${star(x)}</div><h3>${e(x.title)}</h3><small>${e(x.author||x.collection||groups[x.group])}</small><div class="between">${tag(x)}${loc(x)}</div></article>`}
const navigation=[['all','library-big','전체 자료'],['doc','files','연구 문서'],['book','book-open','교과서'],['ref','book-marked','참고문헌'],['star','star','즐겨찾기']];
const baseItems=v=>all().filter(x=>v==='all'||(v==='collection'?x.collection===collection:v==='star'?x.star:x.group===v));
function render(){
  const items=baseItems(view),header=collection||navigation.find(n=>n[0]===view)?.[2]||'전체 자료';
  $('#side').innerHTML=`<button class="brand" data-act="nav" data-id="all"><img src="/mark.svg" width="36" alt="">Folio</button><div class="sideScroll"><div class="section">자료실</div>${navigation.map(([key,ic,name])=>`<button class="nav ${view===key?'active':''}" data-act="nav" data-id="${key}">${icon(ic,19)}${name}<small>${baseItems(key).length}</small></button>`).join('')}
   <hr><div class="section between">컬렉션${btn('newCol','plus','컬렉션 추가','only')}</div>${cols().map((name,i)=>`<button class="nav ${collection===name?'active':''}" data-act="col" data-id="${i}"><i style="--c:${colors[i%5]}"></i><span class="truncate">${e(name)}</span></button>`).join('')||'<button class="nav faint" data-act="newCol">+ 새 컬렉션</button>'}</div>
   <div class="foot"><button class="nav toggle" data-act="sample">${icon('eye',17)}예시 자료 표시<span class="switch ${showExamples?'checked':''}"></span></button><button data-act="settings" class="nav">${icon('settings',18)}설정 및 백업</button></div>`;
  $('#sicon').innerHTML=icon('search',18);
  $('#crumb').innerHTML=`${btn('menu','menu','메뉴','only menu')}${icon('library-big',18)}<span>자료실</span>${icon('chevron-right',14)}<b>${e(header)}</b>`;
  $('#account').innerHTML=`<button class="btn drive" data-act="connect">${drive()}<span>${db.connected?'Drive 연결됨':'Drive 연결'}</span>${db.connected?'<i class="dot"></i>':''}</button>`;
  const q=$('#search').value.toLocaleLowerCase().trim();
  let rows=items.filter(x=>(!purpose||x.type===purpose)&&(!locationFilter||src(x)===locationFilter)&&q.split(/\s+/).every(t=>[x.title,x.type,x.kind,x.note,x.author,x.year,x.pub,x.tags,x.ident,x.collection,x.filename,groups[x.group]].join(' ').toLocaleLowerCase().includes(t)));
  rows.sort((a,b)=>order==='title'?a.title.localeCompare(b.title,'ko'):order==='old'?Date.parse(a.updated)-Date.parse(b.updated):Date.parse(b.updated)-Date.parse(a.updated));
  const pins=items.filter(x=>x.pin),hasFilters=!!(q||purpose||locationFilter),isGrid=layout==='grid';
  const select=(id,label,ic,choices,sel)=>`<label class="ctrl ${sel?'set':''}">${ic?icon(ic,15):''}${e(choices[sel]||label)}${icon('chevron-down',14)}<select id="${id}" aria-label="${label}">${Object.entries(choices).map(([k,v])=>`<option value="${e(k)}" ${k===sel?'selected':''}>${e(v)}</option>`).join('')}</select></label>`;
  $('#main').innerHTML=`<div class="between headline"><h1>${e(header)} <span>${rows.length}</span></h1>${btn('add','plus','자료 추가','btn primary')}</div>
    ${pins.length&&!hasFilters?`<section class="pinnedarea"><button class="subhead" data-act="collapse">${icon('pin',16)}고정한 자료 ${icon(pinned?'chevron-down':'chevron-right',15)}</button>${pinned?`<div class="cards">${pins.map(card).join('')}</div>`:''}</section>`:''}
    <div class="bar"><div class="filters">${select('typeFilter','문서 성격','list-filter',Object.fromEntries([['','문서 성격'],...[...new Set([...items.map(x=>x.type),...(purpose?[purpose]:[])])].map(t=>[t,t])]),purpose)}${select('srcFilter','저장 위치','',{ '':'저장 위치',...locations},locationFilter)}
    ${hasFilters?btn('reset','x','필터 해제','only'):''}</div>
    <div class="filters">${select('sort','정렬','arrow-up-down',{recent:'최근 수정순',old:'오래된순',title:'제목순'},order)}<div class="modes">${btn('list','list','목록으로 보기','only '+(!isGrid?'sel':''))}${btn('grid','layout-grid','카드로 보기','only '+(isGrid?'sel':''))}</div></div></div>
    ${rows.length?(isGrid?`<div class="tiles">${rows.map(tile).join('')}</div>`:`<div class="table"><div class="tr th"><span>자료명</span><span>문서 성격</span><span>저장 위치</span><span>수정일</span><span></span></div>${rows.map(row).join('')}</div>`):`<div class="empty">${icon(hasFilters?'file-search':'library-big',34)}<h3>${hasFilters?'일치하는 자료가 없어요':view==='star'?'별표로 자주 쓰는 자료를 모아보세요':'아직 등록된 자료가 없어요'}</h3>${hasFilters?btn('reset','','검색과 필터 초기화','btn'):btn('add','plus','자료 추가','btn')}</div>`}
    ${showExamples?'<div class="hint">예시 자료가 포함되어 있습니다. 사이드바에서 숨길 수 있습니다.</div>':''}`;
  $('#typeFilter').onchange=ev=>{purpose=ev.target.value;render()};$('#srcFilter').onchange=ev=>{locationFilter=ev.target.value;render()};$('#sort').onchange=ev=>{order=ev.target.value;render()};
}
function close(){dialog.close();dialog.innerHTML='';reqSerial++}
function modal(title,body,large=false){
  dialog.className=large?'wide':'';
  dialog.innerHTML=`<div class="between dtop"><h2>${e(title)}</h2>${btn('close','x','닫기','only')}</div><div class="dcontent">${body}<p id="err" role="alert" hidden></p></div>`;
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function viewRecord(x){
  const info=[['자료 분류',groups[x.group]],['문서 성격',x.type],['형식',x.kind],['컬렉션',x.collection],['저자',x.author],['발행 연도',x.year],['출판사 / 학술지',x.pub],['DOI / ISBN',x.ident],['태그',x.tags],['파일명',x.filename],['자료 수정일',date(x.updated)]];
  modal('자료 상세',`<div class="between detailtop">${loc(x)}<div class="actions">${star(x)}${btn('pin',x.pin?'pin-off':'pin',x.pin?'고정 해제':'상단 고정','only',x.id)}</div></div>
  <div class="dtit">${fileIcon(x.kind,34)}<h2>${e(x.title)}</h2></div>
  ${x.example?'<p class="callout">화면 확인용 예시입니다. 실제 원문과 연결되어 있지 않습니다.</p>':''}
  ${db.missing.includes(x.file)?'<p class="callout">이 기기에 복사본이 없습니다. 정보 수정에서 파일을 연결하세요.</p>':''}
  <dl>${info.filter(([k,v])=>!!v).map(([k,v])=>`<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>
  ${x.note?`<div class="memo">${e(x.note)}</div>`:''}
  <div class="footbtn wrap">${x.example?btn('add','plus','내 자료 추가','btn primary'):btn('remove','trash-2','목록에서 제거','only danger',x.id)+btn('edit','pencil','정보 수정','btn',x.id)}
  ${x.group!=='doc'?btn('cite','quote','서지 복사','btn',x.id):''}
  ${x.url?`<a class="btn primary" href="${e(x.url)}" target="_blank" rel="noopener noreferrer">${icon('arrow-up-right')}원문 열기</a>`:''}
  ${x.file&&!db.missing.includes(x.file)?`<a class="btn primary" target="_blank" rel="noopener" href="/local/${x.id}">${icon('file-text')}${['PDF','TXT','MD','PNG','JPG','JPEG'].includes(x.kind)?'파일 열기':'파일 받기'}</a>`:''}</div>`);
}
function add(){
  const actions=[['link','link-2','링크로 등록','Google 문서, Drive 공유 링크 또는 웹 주소'],['local','file-up','로컬 파일 가져오기','PDF, EPUB, Office, 한글 문서 등 여러 파일 선택'],['browse','cloud','Drive에서 찾기','Google Drive에 있는 기존 자료 검색 및 등록'],['new','file-plus-2','새 Google 문서 만들기','Docs · Sheets · Slides'],['record','book-open','서지 정보만 등록','종이책이나 원문 파일이 없는 문헌']];
  modal('자료 추가',`<div class="choices">${actions.map(([a,i,t,d])=>`<button class="choice" data-act="${a}"><span class="ico">${a==='browse'?drive(22):icon(i,21)}</span><span><b>${t}</b><small>${d}</small></span>${icon('chevron-right',17)}</button>`).join('')}</div>`);
}
const input=(id,label,value='',extra='')=>`<label>${label}<input name="${id}" id="${id}" value="${e(value)}" ${extra}></label>`;
const footer=(label,back='close')=>`<div class="footbtn">${btn(back,'','취소','btn')}<button id="submit" class="btn primary" type="submit">${e(label)}</button></div>`;
function submit(fn){
  $('#form').onsubmit=async ev=>{ev.preventDefault();const button=$('#submit');if(button.disabled)return;button.disabled=true;const data=Object.fromEntries(new FormData(ev.target));
    $('#err').hidden=true;try{await fn(data)}catch(err){fail(err)}finally{button.disabled=false}};
}
const defaultGroup=()=>groups[view]?view:'doc';
const extOf=name=>name.split('.').pop().toUpperCase().slice(-6);
const fileTypes='.pdf,.epub,.txt,.doc,.docx,.xlsx,.xls,.ppt,.pptx,.csv,.md,.hwp,.hwpx,.odt,.ods,.odp,.rtf,.bib,.ris,.djvu,.tex,.png,.jpg,.jpeg';
const uniqueKey=x=>x.file||gInfo(x.url)?.id||x.url||'';
function form(mode,x={},batch=[]){
  const edit=mode==='edit',local=mode==='local',create=mode==='new',multi=batch.length>1;
  const group=x.group||(mode==='record'&&!groups[view]?'ref':defaultGroup()), t=x.type||types[group][0];
  const items=mode==='drive'?batch:[];
  const urlField=mode==='link'||(edit&&!x.file);
  modal(edit?'자료 정보 수정':create?'새 Google 문서':mode==='record'?'서지 정보 등록':'자료 등록',`<form id="form">
  ${local||edit&&x.file?`<label>${edit?'파일 교체 (선택)':'로컬 파일 선택'}<input type="file" id="files" accept="${fileTypes}" ${edit?'':'required multiple'}></label><small>파일당 최대 512 MB · 이 기기에 사본을 저장합니다. 원본은 유지됩니다.</small>`:''}
  ${mode==='drive'?`<p class="callout">Drive에서 선택한 자료 ${batch.length}건${multi?'에 같은 분류와 태그를 적용합니다.':` · ${e(x.kind)}`}</p>`:''}
  ${urlField?input('url',edit?'원문 링크':'Google Drive 또는 웹 링크',x.url,`type="url" maxlength="4000" placeholder="https://docs.google.com/…" ${edit?'':'required'}`):''}
  ${create?'<label>Google 형식<select name="kind" id="kind">'+options(['Docs','Sheets','Slides'],'Docs')+'</select></label>':''}
  <div id="titlewrap">${input('title','자료명',x.title,'required maxlength="400" placeholder="자료 제목을 입력하세요"')}</div>
  <div class="grid2"><label>자료 분류<select id="group" name="group">${Object.entries(groups).map(([k,v])=>`<option value="${k}" ${group===k?'selected':''}>${v}</option>`).join('')}</select></label>
  <label>문서 성격<select id="type" name="type"></select></label></div>
  <div id="customwrap" hidden>${input('custom','새 문서 성격','','placeholder="예: 실험 기록지" maxlength="70"')}</div>
  <div class="grid2">${input('collection','컬렉션',x.collection??collection,'list="cols" maxlength="100" placeholder="선택 또는 직접 입력"')}${input('tags','태그',x.tags,'placeholder="쉼표로 구분" maxlength="1000"')}</div><datalist id="cols">${options(cols())}</datalist>
  <div id="bib">
  <div class="grid2">${input('author','저자 / 기관',x.author,'maxlength="500"')}${input('year','발행 연도',x.year,'maxlength="16" placeholder="YYYY"')}</div>
  <div class="grid2">${input('pub','출판사 / 학술지',x.pub,'maxlength="500"')}${input('ident','DOI / ISBN',x.ident,'maxlength="500"')}</div></div>
  <label>메모<textarea name="note" rows="2" maxlength="20000" placeholder="관련 페이지, 인용 위치, 검토할 내용 등">${e(x.note)}</textarea></label>
  ${create?'<label class="check" id="outlineWrap"><input type="checkbox" id="outline" checked>문서 성격에 맞는 기본 목차 넣기</label><small>내 드라이브 최상위에 실제 Google 파일을 생성합니다.</small>':''}
  ${edit?'<small>제목과 분류 변경은 Folio 목록에만 반영됩니다.</small>':''}
  ${footer(create?'생성 및 등록':edit?'변경 저장':'등록하기',edit?'close':'add')}</form>`,true);
  const syncTypes=(first=false)=>{
    const g=$('#group').value;
    const vals=[...new Set([...types[g],...db.items.filter(r=>r.group===g).map(r=>r.type)])];
    $('#type').innerHTML=options(vals,first?t:vals[0])+'<option value="">+ 직접 입력</option>';
    if(first&&!vals.includes(t)){$('#type').value='';$('#custom').value=t}
    $('#bib').hidden=g==='doc'&&!x.author&&!x.ident&&!x.year&&!x.pub;
    $('#type').onchange();
  };
  $('#type').onchange=()=>{$('#customwrap').hidden=!!$('#type').value;$('#custom').required=!$('#type').value};
  $('#group').onchange=()=>syncTypes();syncTypes(true);
  if(create)$('#kind').onchange=()=>$('#outlineWrap').hidden=$('#kind').value!=='Docs';
  const batchTitle=n=>{$('#titlewrap').hidden=n>1;$('#title').required=n<=1;$('#submit').textContent=n>1?`${n}건 등록`:'등록하기'};
  if(multi)batchTitle(batch.length);
  if(local)$('#files').onchange=()=>{const f=$('#files').files;batchTitle(f.length);if(f.length===1)$('#title').value=f[0].name.replace(/\.[^.]+$/,'')};
  submit(async d=>{
    let warning='';
    const files=Array.from($('#files')?.files||[]);
    const many=multi||files.length>1;
    const type=(d.type||d.custom).trim(), title=d.title.trim();
    if(d.group==='doc'&&$('#bib').hidden){d.author=d.year=d.pub=d.ident=''}
    if(!type||(!many&&!title))throw Error('자료명과 문서 성격을 입력하세요.');
    if(d.url&&!/^https?:\/\//i.test(d.url))throw Error('http 또는 https 주소를 입력하세요.');
    const data={...x,...d,title,type,collection:d.collection.trim(),updated:new Date().toISOString(),star:x.star||(!edit&&view==='star')};
    delete data.custom;
    if(!edit){data.created=data.updated;delete data.id}
    let incoming=[data];
    if(create){
      const outline=$('#outline').checked&&d.kind==='Docs'?[title,'',...(outlines[type]||['개요','내용','참고 자료']).map((v,i)=>`${i+1}. ${v}\n`)].join('\n'):'';
      const o=await api('create',{title,kind:d.kind,outline});data.url=o.url;warning=o.warning;
    }else if(files.length){
      if(files.some(f=>!f.size||f.size>536870912||!fileTypes.split(',').includes('.'+extOf(f.name).toLowerCase())))throw Error('파일 크기 또는 형식을 확인하세요. 빈 파일과 512 MB 초과 파일은 등록할 수 없습니다.');
      incoming=[];
      for(const f of files){
        $('#submit').textContent=`복사 중 ${incoming.length+1}/${files.length}`;
        const result=await api('upload?ext='+encodeURIComponent(extOf(f.name).toLowerCase()),f);
        incoming.push({...data,file:result.file,filename:f.name,kind:extOf(f.name),title:many?f.name.replace(/\.[^.]+$/,''):title});
      }
    }else if(items.length)incoming=items.map(r=>({...data,url:r.url,title:many?r.title:title,kind:r.kind}));
    else if(urlField||mode==='record')data.kind=gInfo(d.url)?.kind||((!edit||x.url!==d.url)?(d.url?(/\.pdf(\?|#|$)/i.test(d.url)?'PDF':gInfo(d.url)?'Drive':'URL'):'REF'):x.kind);
    const saved=db.items.filter(r=>!edit||r.id!==x.id),keys=new Set(saved.map(uniqueKey).filter(Boolean));
    let count=0,added;
    for(const r of incoming){
      const k=uniqueKey(r);if(k&&keys.has(k))continue;
      if(k)keys.add(k);
      added={...r,id:edit?x.id:crypto.randomUUID()};saved.unshift(added);count++;
    }
    if(!count)throw Error('이미 등록한 자료입니다. 기존 자료에서 정보를 수정하세요.');
    await save(saved);
    if(!edit){showExamples=false;localStorage.folioExample='no';go('all')}
    close();
    if(count===1)viewRecord(get(added.id));
    note(warning||(edit?'자료 정보를 저장했습니다.':`${count}건 등록 완료${count<incoming.length?' · 중복 '+(incoming.length-count)+'건 제외':''}`));
  });
}
function newCollection(){
  modal('컬렉션 추가',`<form id="form">${input('name','컬렉션 이름','','required maxlength="100" placeholder="예: 행성 대기 연구"')}${footer('추가')}</form>`);
  submit(async d=>{let name=d.name.trim();if(!name||db.collections.includes(name))throw Error('다른 컬렉션 이름을 입력하세요.');await save(db.items,[...db.collections,name]);close();go('collection',name)});
}
function connect(){
  modal('Google Drive',db.connected?`<p class="callout">연결됨 · ${db.metadata?'기존 자료 검색 허용':'앱에서 만든 파일만 조회'}<br>서버가 종료되면 로그인 정보가 사라집니다.</p><div class="stack">${btn('browse','search','Drive에서 찾기','btn')}${btn('new','file-plus-2','새 Google 문서 만들기','btn')}${btn('settings','cloud-upload','목록 백업 및 복원','btn')}${btn('logout','log-out','연결 해제','btn')}</div>`:
  `<form id="form"><p class="help">개인 Google Cloud 프로젝트의 데스크톱 앱용 OAuth 파일을 선택하세요. 로그인 정보는 현재 서버의 메모리에만 보관합니다.</p>
  <details><summary>처음 연결하는 방법</summary><ol><li><a target="_blank" rel="noopener" href="https://console.cloud.google.com/">Google Cloud 콘솔 ↗</a>에서 프로젝트를 만들고 Drive API와 Docs API를 사용 설정합니다.</li><li>Google Auth Platform에서 동의 화면을 설정합니다. 외부 테스트 상태라면 본인 이메일을 테스트 사용자로 추가합니다.</li><li>클라이언트에서 ‘데스크톱 앱’을 만들고 JSON을 다운로드합니다.</li></ol></details>
  <label>OAuth 클라이언트 JSON<input id="creds" type="file" accept=".json" required></label>
  <label class="check"><input id="meta" type="checkbox">기존 Drive 파일 검색 허용 (선택)</label><small>선택하면 Drive 전체의 파일 이름 등 메타데이터 읽기 권한을 요청합니다. 기본 권한은 이 앱에서 생성하거나 승인한 파일의 관리입니다.</small>
  ${footer('Google로 연결')}</form><button class="textlink" data-act="link">연결 없이 문서 링크 등록</button>`);
  if(!db.connected)submit(async()=>{
    const f=$('#creds').files[0];if(f.size>50000)throw Error('OAuth 클라이언트 JSON 파일을 확인하세요.');
    const {installed}=JSON.parse(await f.text());
    const r=await api('auth',{installed,metadata:$('#meta').checked});
    window.location.assign(r.url);
  });
}
async function browse(backup=false){
  if(!db.connected)return connect();
  modal(backup?'Drive 목록 복원':'Drive에서 찾기',`${!backup?'<form id="find"><input id="term" aria-label="파일명" placeholder="파일 이름으로 검색"><button class="btn primary">검색</button></form>':''}<p class="help">${backup?'가져올 목록 백업을 선택하세요.':db.metadata?'기존 문서와 전자책을 선택하세요. 원본은 Drive에 유지됩니다.':'앱에서 생성한 자료만 표시됩니다. 전체 검색은 연결 해제 후 검색 권한을 허용하세요.'}</p><div id="results"></div><div class="footbtn">${btn('more','plus','더 보기','btn')}${backup?'':btn('selectDrive','check','선택 자료 등록','btn primary')}</div>`,true);
  staged=[];drivePage='';
  const serial=++reqSerial;
  async function load(more=false){
    const q=$('#term')?.value||'';const box=$('#results'), b=$('[data-act="more"]');b.hidden=true;
    if(!more){box.innerHTML='조회 중…';staged=[];drivePage=''}
    const result=await api('drive',{term:q,backups:backup,page:drivePage});
    if(serial!==reqSerial||!box.isConnected)return;
    if(!more)box.innerHTML='';
    const start=staged.length;staged.push(...result.files);
    box.insertAdjacentHTML('beforeend',result.files.map((x,i)=>backup?`<button data-act="snapshot" data-id="${i+start}" class="choice">${icon('cloud-download')}${e(x.title)}</button>`:`<label class="result"><input type="checkbox" value="${i+start}">${fileIcon(x.kind,21)}<span>${e(x.title)}</span></label>`).join(''));
    if(!staged.length)box.textContent='검색된 자료가 없습니다.';
    drivePage=result.page;b.hidden=!drivePage;
  }
  if(!backup)$('#find').onsubmit=ev=>{ev.preventDefault();load().catch(fail)};
  $('[data-act="more"]').onclick=()=>load(true).catch(fail);
  await load();
}
const snapshot=()=>({schema:'folio-1',items:db.items,collections:db.collections});
function settings(){
  modal('설정 및 백업',`<div class="settings"><h3>Google Drive</h3><div class="between"><span>${db.connected?'현재 세션에 연결됨':'연결하지 않음'}</span>${btn('connect','','연결 설정','btn')}</div>
  <hr><h3>자료 목록 · ${db.items.length}건</h3><p class="help">분류, 메모, 링크와 서지 정보를 한 파일로 저장합니다. 예시와 로컬 파일 본문은 포함하지 않습니다. 각 백업은 새 파일로 만들어집니다.</p>
  <div class="grid2">${btn('export','download','JSON 내보내기','btn')}${btn('import','upload','JSON 가져오기','btn')}${btn('backup','cloud-upload','Drive에 백업','btn')}${btn('restore','cloud-download','Drive에서 복원','btn')}</div>
  <input type="file" id="jsonfile" accept=".json" hidden>
  <hr><h3>로컬 자료 보관</h3><p class="help">사용자 홈의 <code>.folio-research</code> 폴더에 목록과 파일 사본을 보관합니다. 기기 이전 시 서버 종료 후 이 폴더 전체를 복사하세요.</p><small>Folio 0.1 · 개인 연구 자료실</small></div>`);
  $('#jsonfile').onchange=async ev=>{try{const f=ev.target.files[0];if(!f)return;if(f.size>12000000)throw Error('목록 크기를 확인하세요.');prepareRestore(await api('validate',JSON.parse(await f.text())))}catch(err){fail(err)}};
}
function prepareRestore(r){
  const ids=new Set(db.items.map(x=>x.id)),keys=new Set(db.items.map(uniqueKey).filter(Boolean));
  const extra=r.items.filter(x=>{const k=uniqueKey(x);if(ids.has(x.id)||k&&keys.has(k))return false;if(k)keys.add(k);return true});
  pendingRestore={items:extra,collections:r.collections};
  modal('목록 가져오기',`<p class="help">자료 ${r.items.length}건 중 ${extra.length}건을 추가합니다. 기존 항목과 동일한 ID, 파일, 링크는 건너뜁니다. 다른 기기에서 등록한 로컬 파일은 다시 연결해야 합니다.</p><div class="footbtn">${btn('settings','','취소','btn')}${btn('merge','plus','기존 목록에 추가','btn primary')}</div>`);
}
function go(key,name=''){view=key;collection=name;locationFilter='';purpose='';$('#search').value='';document.body.classList.remove('mobile');render();window.scrollTo(0,0)}
async function act(a,id){
  const x=get(id);
  switch(a){
    case 'nav':return go(id);
    case 'col':return go('collection',cols()[Number(id)]);
    case 'menu':document.body.classList.toggle('mobile');break;
    case 'sample':showExamples=!showExamples;localStorage.folioExample=showExamples?'yes':'no';go('all');break;
    case 'collapse':pinned=!pinned;render();break;
    case 'newCol':return newCollection();
    case 'grid':case 'list':layout=a;render();break;
    case 'reset':return go(view,collection);
    case 'show':return viewRecord(x);
    case 'close':return close();
    case 'add':return add();
    case 'record':case 'local':case 'link':return form(a);
    case 'edit':return form('edit',x);
    case 'remove':return modal('목록에서 제거',`<p class="help">‘${e(x.title)}’의 등록 정보와 메모를 제거합니다. 원본과 로컬 사본은 삭제하지 않습니다.</p><div class="footbtn">${btn('show','','취소','btn',id)}${btn('confirmRemove','trash-2','제거','btn danger',id)}</div>`);
    case 'confirmRemove':await save(db.items.filter(r=>r.id!==id));close();note('목록에서 제거했습니다.');break;
    case 'star':case 'pin':
      if(x.example){x[a]=!x[a];render();note('예시 변경은 이번 화면에서만 유지됩니다.')}
      else await save(db.items.map(r=>r.id!==id?r:{...r,[a]:!r[a]}));
      if(dialog.open)viewRecord(get(id));break;
    case 'cite':await navigator.clipboard.writeText([x.author,x.year?'('+x.year+')':'',x.title,x.pub,x.ident,x.url].filter(Boolean).join('. '));note('서지 정보를 복사했습니다.');break;
    case 'settings':return settings();
    case 'export':{
      const url='/download/catalog';
      const anchor=document.createElement('a');anchor.href=url;anchor.download='Folio-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(anchor);anchor.click();anchor.remove();break;
    }
    case 'import':$('#jsonfile').click();break;
    case 'connect':return connect();
    case 'logout':await api('logout');db=await api('state');close();render();note('현재 세션의 Google 연결을 해제했습니다.');break;
    case 'new':return db.connected?form(a):connect();
    case 'browse':return browse();
    case 'selectDrive':{
      const sel=$$('#results input:checked').map(z=>staged[Number(z.value)]);
      if(!sel.length)throw Error('자료를 선택하세요.');
      return form('drive',{title:sel[0].title,kind:sel[0].kind},sel);
    }
    case 'backup':if(!db.connected)return connect();return modal('Drive에 목록 백업',`<p class="help">자료 ${db.items.length}건의 제목, 메모, 링크와 서지 정보를 Google 내 드라이브에 새 JSON 파일로 저장합니다. 로컬 파일의 본문은 전송하지 않습니다.</p><div class="footbtn">${btn('settings','','취소','btn')}${btn('doBackup','cloud-upload','지금 백업','btn primary')}</div>`);
    case 'doBackup':await api('backup');close();note('목록을 Drive에 백업했습니다.');break;
    case 'restore':return browse(true);
    case 'snapshot':return prepareRestore(await api('restore',{id:staged[Number(id)].id}));
    case 'merge':await save([...pendingRestore.items,...db.items],[...db.collections,...pendingRestore.collections]);close();showExamples=false;localStorage.folioExample='no';go('all');note('새 자료를 추가했습니다.');break;
  }
}
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-act]');if(!b||b.disabled)return;
  const a=b.dataset.act;if(a==='more')return;
  try{if(b.tagName==='BUTTON')b.disabled=true;await act(a,b.dataset.id)}catch(err){fail(err)}finally{if(b.tagName==='BUTTON')b.disabled=false}
});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Enter'&&ev.target.matches('article[tabindex]'))ev.target.click();
  if(dialog.open)return;
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();$('#search').focus();$('#search').select()}
  if(ev.key==='Escape'){document.body.classList.remove('mobile');if($('#search')===ev.target){ev.target.value='';render()}}
});
dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()});
$('#search').oninput=()=>render();
api('state').then(data=>{db=data;render()}).catch(()=>{$('#main').innerHTML='<h2>로컬 서버에 연결할 수 없습니다.</h2><p>Folio의 실행 파일을 열고 브라우저에서 접속하세요.</p>'});
