import http from 'node:http';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {Transform} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {googleSession} from './google.mjs';

const port=Number(process.env.FOLIO_PORT||48621);
const host='127.0.0.1', base=`http://${host}:${port}`;
const root=path.resolve(process.env.FOLIO_HOME||path.join(os.homedir(),'.folio-research'));
const assets=fileURLToPath(new URL('./public/',import.meta.url));
const catalog=path.join(root,'catalog.json'),files=path.join(root,'files');
const google=googleSession(base);
fs.mkdirSync(files,{recursive:true,mode:0o700});
const ext=/^(pdf|epub|txt|docx?|xlsx?|pptx?|csv|md|hwp|hwpx|odt|ods|odp|rtf|bib|ris|djvu|tex|png|jpg|jpeg)$/;
const validFile=x=>/^[a-f0-9]{64}\.[a-z0-9]{1,5}$/.test(x)&&ext.test(x.split('.').pop());
const text=(x,n=500)=>typeof x==='string'?x.trim().slice(0,n):'';
function clean(obj) {
  if(obj?.schema!=='folio-1'||!Array.isArray(obj.items)||!Array.isArray(obj.collections))throw Error('Folio 목록 파일을 확인하세요.');
  const ids=new Set();
  const items=obj.items.map(x=>{
    if(typeof x.id!=='string'||!/^[0-9a-f-]{36}$/.test(x.id)||ids.has(x.id)||!['doc','book','ref'].includes(x.group)||!text(x.title,400)||!text(x.type,70))throw Error('분류나 제목, 고유 번호가 올바르지 않습니다.');
    ids.add(x.id);
    const item={id:x.id,group:x.group,title:text(x.title,400),type:text(x.type,70),kind:text(x.kind,20),url:text(x.url,4000),file:text(x.file,90),filename:text(x.filename),author:text(x.author),year:text(x.year,16),pub:text(x.pub),ident:text(x.ident),tags:text(x.tags,1000),collection:text(x.collection,100),note:text(x.note,20000),pin:!!x.pin,star:!!x.star,updated:text(x.updated,35),created:text(x.created,35)};
    if(item.url&&!/^https?:\/\/[^\s]+$/i.test(item.url))throw Error('http 또는 https 링크만 사용할 수 있습니다.');
    if(item.url)new URL(item.url);
    if(item.file&&!validFile(item.file))throw Error('잘못된 파일입니다.');
    if(!Number.isFinite(Date.parse(item.updated)))item.updated=new Date().toISOString();
    return item;
  });
  return {schema:'folio-1',collections:[...new Set([...obj.collections,...items.map(x=>x.collection)].map(x=>text(x,100)).filter(Boolean))],items};
}
const original=fs.existsSync(catalog)?JSON.parse(fs.readFileSync(catalog,'utf8')):{schema:'folio-1',rev:0,items:[],collections:[]};
let db={...clean(original),rev:Number.isSafeInteger(original.rev)?original.rev:0};
function state(){
  return {...db,missing:[...new Set(db.items.filter(x=>x.file&&!fs.existsSync(path.join(files,x.file))).map(x=>x.file))],...google.status()};
}
function save(body){
  if(body.rev!==db.rev)throw Error('다른 탭에서 수정했습니다. 페이지를 새로고침하세요.');
  const next={...clean(body),rev:db.rev+1};
  const tmp=catalog+'.'+randomUUID()+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(next,null,2),{mode:0o600,flush:true});
  if(fs.existsSync(catalog))fs.copyFileSync(catalog,catalog+'.previous');
  fs.renameSync(tmp,catalog);db=next;return state();
}
async function bodyOf(req){
  const parts=[];let n=0;
  for await(const part of req){n+=part.length;if(n>12000000)throw Error('요청 용량이 너무 큽니다.');parts.push(part);}
  return JSON.parse(Buffer.concat(parts).toString()||'{}');
}
async function upload(req,suffix){
  if(!ext.test(suffix))throw Error('지원하지 않는 문서 확장자입니다.');
  const tmp=path.join(files,'.'+randomUUID());
  const h=createHash('sha256');let n=0;
  try{
    await pipeline(req,new Transform({transform(chunk,enc,done){
      n+=chunk.length;
      if(n>536870912)return done(Error('파일당 512 MB까지 지원합니다.'));
      h.update(chunk);done(null,chunk);
    }}),fs.createWriteStream(tmp,{flags:'wx',mode:0o600}));
    if(!n)throw Error('빈 파일입니다.');
    let key=h.digest('hex')+'.'+suffix;
    const dst=path.join(files,key);
    if(!fs.existsSync(dst))fs.renameSync(tmp,dst);
    return {file:key};
  } finally {if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
}
function stream(req,res,file){
  const size=fs.statSync(file).size;
  let start=0,end=size-1;
  const r=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  if(r){
    start=Number(r[1]);if(r[2])end=Math.min(end,Number(r[2]));
    if(start>end){res.writeHead(416);res.end();return}
    res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
  }
  res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',end-start+1);
  const input=fs.createReadStream(file,{start,end});input.on('error',()=>res.destroy());res.on('close',()=>input.destroy());input.pipe(res);
}
const publicFiles={'/':'text/html','/index.html':'text/html','/app.js':'application/javascript','/icons.js':'application/javascript','/style.css':'text/css','/font.woff2':'font/woff2','/mark.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const send=(data,status=200,type='application/json')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});res.end(type==='application/json'?JSON.stringify(data):data)};
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try {
    if(req.headers.host!==`${host}:${port}`)return send({},403);
    const u=new URL(req.url,base),p=u.pathname;
    if(p==='/favicon.ico'){res.writeHead(204);return res.end()}
    if(req.method==='GET'&&Object.hasOwn(publicFiles,p)){
      res.setHeader('Content-Type',publicFiles[p]+(p.endsWith('woff2')?'':'; charset=utf-8'));
      return stream(req,res,path.join(assets,p==='/'?'index.html':p.slice(1)));
    }
    if(req.method==='GET'&&p==='/oauth/callback'){
      let ok=true;
      try{await google.finish(u.searchParams)}catch{ok=false}
      return send(`<!doctype html><html lang="ko"><meta charset="utf-8"><title>Folio</title><body style="font:18px system-ui;padding:12vw"><h1>Folio</h1><p>${ok?'Google Drive에 연결했습니다.':'연결하지 못했습니다. 동의 화면과 OAuth 설정을 확인하세요.'}</p><a href="/">자료실로 돌아가기</a></body></html>`,200,'text/html');
    }
    if(req.method==='GET'&&p==='/download/catalog'&&req.headers['sec-fetch-site']==='same-origin'){
      res.setHeader('Content-Disposition','attachment; filename="Folio-'+new Date().toISOString().slice(0,10)+'.json"');
      return send(clean(db));
    }
    if(req.method==='GET'&&p.startsWith('/local/')){
      if(req.headers['sec-fetch-site']==='cross-site')return send({},403);
      const x=db.items.find(r=>r.id===p.slice(7));
      if(!x?.file||!validFile(x.file)||!fs.existsSync(path.join(files,x.file)))return send({error:'이 기기에서 파일을 다시 연결하세요.'},404);
      const suffix=x.file.split('.').pop();
      const type=({pdf:'application/pdf',txt:'text/plain; charset=utf-8',md:'text/plain; charset=utf-8',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg'})[suffix];
      res.setHeader('Content-Type',type||'application/octet-stream');
      res.setHeader('Content-Disposition',(type?'inline':'attachment')+"; filename*=UTF-8''"+encodeURIComponent((x.filename||'file').replace(/\.[^.]+$/,'')+'.'+suffix).replaceAll("'","%27"));
      return stream(req,res,path.join(files,x.file));
    }
    if(req.method!=='POST'||req.headers.origin!==base||req.headers['x-folio']!=='1')return send({},403);
    if(p==='/api/upload')return send(await upload(req,u.searchParams.get('ext')||''));
    const body=await bodyOf(req);
    switch(p){
      case '/api/state':return send(state());
      case '/api/save':return send(save(body));
      case '/api/auth':return send(google.start(body));
      case '/api/logout':return send(google.stop());
      case '/api/drive':return send(await google.list(body));
      case '/api/create':return send(await google.create(body));
      case '/api/backup':return send(await google.backup(clean(db)));
      case '/api/restore':return send(clean(await google.restore(body)));
      case '/api/validate':return send(clean(body));
      default:return send({},404);
    }
  }catch(e){if(!res.headersSent)send({error:e.message||'작업에 실패했습니다.'},400);else res.destroy()}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`Folio port in use: ${base}`:e.message);process.exitCode=1});
server.listen(port,host,()=>{
  console.log('Folio is ready  '+base+'  ·  Ctrl+C to exit.');
  if(process.argv.includes('--open')){
    const [app,...args]=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',base]:[process.platform==='darwin'?'open':'xdg-open',base];
    const child=spawn(app,args,{stdio:'ignore',windowsHide:true});
    child.on('error',()=>console.log('Open '+base+' in your browser.'));child.unref();
  }
});
