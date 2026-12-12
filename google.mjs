import {randomBytes,createHash} from 'node:crypto';
const drive = 'https://www.googleapis.com/drive/v3/files';
const tokenURI = 'https://oauth2.googleapis.com/token';
const prefix = 'https://www.googleapis.com/auth/';
const formats = {Docs:'document',Sheets:'spreadsheet',Slides:'presentation'};
const mime = 'application/vnd.google-apps.';
const props = 'id,name,webViewLink,mimeType,modifiedTime,resourceKey';
const random=()=>randomBytes(40).toString('base64url');
async function checked(r) {
  const data=await r.json().catch(()=>null);
  if(!r.ok||!data) throw new Error('Google 요청 실패. '+(data?.error?.message||data?.error_description||r.status));
  return data;
}
export function googleSession(base, request=globalThis.fetch) {
  let pending=null, auth=null;
  const redirect_uri=base+'/oauth/callback';
  function start({installed,metadata}) {
    const client_id=installed?.client_id, client_secret=installed?.client_secret;
    if(typeof client_id!=='string'||!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(client_id)||typeof client_secret!=='string'||!client_secret) throw Error('Google Cloud 데스크톱 앱 유형의 OAuth JSON 파일을 선택하세요.');
    const state=random(),code_verifier=random();
    pending={state,client_id,client_secret,code_verifier,metadata:!!metadata,until:Date.now()+600000};
    const params=new URLSearchParams({client_id,redirect_uri,response_type:'code',scope:prefix+'drive.file'+(metadata?' '+prefix+'drive.metadata.readonly':''),state,
      code_challenge_method:'S256',code_challenge:createHash('sha256').update(code_verifier).digest('base64url'),access_type:'offline',prompt:'select_account consent'});
    return {url:'https://accounts.google.com/o/oauth2/v2/auth?'+params};
  }
  const exchange=async data=>checked(await request(tokenURI,{method:'POST',body:new URLSearchParams(data),signal:AbortSignal.timeout(25000)}));
  async function finish(query) {
    if(!pending||query.get('state')!==pending.state||pending.until<Date.now()) throw Error('연결 요청이 만료되었습니다.');
    const {client_id,client_secret,code_verifier,metadata}=pending;
    pending=null;
    const code=query.get('code');
    if(!code)throw Error('인증이 취소되었습니다.');
    const a=await exchange({code,client_id,client_secret,redirect_uri,code_verifier,grant_type:'authorization_code'});
    if(!a.access_token||a.scope&&!a.scope.split(' ').includes(prefix+'drive.file')) throw Error('앱이 만든 파일의 관리 권한이 필요합니다.');
    auth={client_id,client_secret,metadata:metadata&&!!a.scope?.includes(prefix+'drive.metadata.readonly'),access_token:a.access_token,refresh_token:a.refresh_token,until:Date.now()+a.expires_in*1000};
  }
  async function call(url,init={}) {
    const a=auth;
    if(!a)throw Error('먼저 Google Drive에 연결하세요.');
    if(a.until<Date.now()+45000){
      if(!a.refresh_token) throw Error('인증이 만료되었습니다. 다시 연결하세요.');
      const next=await exchange({client_id:a.client_id,client_secret:a.client_secret,grant_type:'refresh_token',refresh_token:a.refresh_token});
      a.access_token=next.access_token;a.until=Date.now()+next.expires_in*1000;
    }
    return checked(await request(url,{...init,headers:{...init.headers,Authorization:'Bearer '+a.access_token},signal:AbortSignal.timeout(30000)}));
  }
  function map(f){
    const kind=Object.keys(formats).find(k=>mime+formats[k]===f.mimeType)||f.name.split('.').pop().slice(-6).toUpperCase();
    return {title:f.name,kind,url:f.webViewLink||'https://drive.google.com/open?id='+encodeURIComponent(f.id),id:f.id,modified:f.modifiedTime};
  }
  async function list({term='',page='',backups=false}){
    const t=String(term).slice(0,240).replaceAll('\\','\\\\').replaceAll("'","\\'");
    const types=[...Object.values(formats).map(x=>mime+x),'application/pdf','application/epub+zip','text/plain','text/markdown','application/rtf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','text/csv'];
    let q=backups?"appProperties has { key='folioIndex' and value='v1' }":'('+types.map(v=>`mimeType='${v}'`).join(' or ')+')'+(t?` and name contains '${t}'`:'');
    const params=new URLSearchParams({q:'trashed=false and '+q,fields:`nextPageToken,files(${props})`,pageSize:'60',orderBy:'modifiedTime desc',spaces:'drive',includeItemsFromAllDrives:'true',supportsAllDrives:'true'});
    if(page)params.set('pageToken',page);
    const r=await call(drive+'?'+params);
    return {files:r.files.map(map),page:r.nextPageToken||''};
  }
  async function create({title,kind,outline}) {
    if(!Object.hasOwn(formats,kind)||!title?.trim())throw Error('문서 형식과 제목을 확인하세요.');
    const f=await call(drive+'?fields='+props,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:title.trim().slice(0,400),mimeType:mime+formats[kind]})});
    const doc=map(f);
    if(kind==='Docs'&&outline) {
      try{await call(`https://docs.googleapis.com/v1/documents/${f.id}:batchUpdate`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requests:[{insertText:{location:{index:1},text:String(outline).slice(0,4000)}}]})});}
      catch {doc.warning='문서는 생성됐지만 본문 입력이 실패했습니다. Docs API 설정을 확인하세요.';}
    }
    return doc;
  }
  async function backup(catalog){
    const body=JSON.stringify(catalog);
    if(Buffer.byteLength(body)>4500000)throw Error('목록이 너무 큽니다. JSON 내보내기를 사용하세요.');
    const boundary='folio_'+random();
    const meta={name:'Folio-'+new Date().toISOString().replaceAll(':','-')+'.json',mimeType:'application/json',appProperties:{folioIndex:'v1'}};
    const data=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n--${boundary}--`;
    return map(await call('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields='+props,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:data}));
  }
  async function restore({id}) {
    if(!/^[\w-]{6,240}$/.test(id))throw Error('올바른 백업을 지정하세요.');
    const f=await call(drive+'/'+id+'?fields=appProperties,size');
    if(f.appProperties?.folioIndex!=='v1'||Number(f.size)>5000000)throw Error('이 앱에서 만든 백업만 열 수 있습니다.');
    return call(drive+'/'+id+'?alt=media');
  }
  return {start,finish,list,create,backup,restore,status:()=>({connected:!!auth,metadata:!!auth?.metadata}),stop:()=>{pending=null;auth=null;return {}}};
}
