import test from 'node:test';
import assert from 'node:assert/strict';
import {googleSession} from '../google.mjs';
const base='http://127.0.0.1:48621',installed={client_id:'example.apps.googleusercontent.com',client_secret:'fake-for-test'};
function mock(){
  const requests=[];
  const g=googleSession(base,async (url,opt)=>{
    requests.push({url,opt});
    const send=x=>Response.json(x);
    if(url.includes('oauth2.googleapis.com'))return send({access_token:'xyz',expires_in:3600,scope:'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.metadata.readonly'});
    assert.equal(opt.headers.Authorization,'Bearer xyz');
    if(url.includes('batchUpdate'))return send({});
    if(url.includes('/upload/'))return send({id:'backup-id',name:'list.json'});
    if(url.includes('/backup-id'))return send(url.includes('alt=media')?{schema:'folio-1'}:{appProperties:{folioIndex:'v1'},size:'25'});
    if(opt.method==='POST'){
      const m=JSON.parse(opt.body);
      return send({...m,id:'test-file',webViewLink:'https://docs.google.com/document/d/test-file/edit'});
    }
    return send({files:[{id:'abcdef1',mimeType:'application/pdf',name:'book.pdf'}],nextPageToken:'p2'});
  });
  return {g,requests};
}
async function login(g){
  const q=new URL(g.start({installed,metadata:true}).url).searchParams;
  assert.equal(q.get('redirect_uri'),base+'/oauth/callback');
  assert.equal(q.get('code_challenge_method'),'S256');
  assert.match(q.get('scope'),/drive.metadata.readonly/);
  const cb=new URLSearchParams({code:'fake',state:q.get('state')});
  await g.finish(cb);
  assert.equal(g.status().connected,true);return cb;
}
test('OAuth state and single use, logout',async()=>{
  const {g}=mock();
  assert.throws(()=>g.start({}));
  const q=new URL(g.start({installed}).url).searchParams;
  assert.equal(q.get('scope'),'https://www.googleapis.com/auth/drive.file');
  await assert.rejects(g.finish(new URLSearchParams('state=bad&code=wrong')));
  const cb=await login(g);await assert.rejects(g.finish(cb));g.stop();await assert.rejects(g.list({}));
});
test('Drive query, creation of all three native types and Docs outline',async()=>{
  const {g,requests}=mock();await login(g);
  const ls=await g.list({term:"author's"});
  assert.equal(ls.files[0].kind,'PDF');assert.equal(ls.page,'p2');
  assert.match(new URL(requests.at(-1).url).searchParams.get('q'),/author\\'s/);
  for(const kind of ['Docs','Sheets','Slides']){
    const f=await g.create({kind,title:'보고서',outline:'본문'});
    assert.equal(f.kind,kind);
  }
  assert.equal(requests.filter(r=>r.url.includes('batchUpdate')).length,1);
  await assert.rejects(g.create({title:'test',kind:'arbitrary'}));
});
test('backup multipart encoding, restricted restore',async()=>{
  const {g,requests}=mock();await login(g);
  await g.backup({schema:'folio-1',items:[]});
  assert.match(requests.at(-1).opt.body,/folioIndex/);
  assert.equal((await g.restore({id:'backup-id'})).schema,'folio-1');
  await assert.rejects(g.restore({id:'../../'}));
});
