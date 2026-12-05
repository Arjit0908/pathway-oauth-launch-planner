const { createHash, randomBytes, timingSafeEqual } = require('node:crypto');
const ROOM_PREFIX = 'pathway/rooms/';
const sha = value => createHash('sha256').update(value).digest('hex');
const json = (res, code, body) => { res.setHeader('Cache-Control','no-store'); return res.status(code).json(body); };

async function blobSdk() { return import('@vercel/blob'); }
async function readRoom(path) {
  const { get } = await blobSdk();
  const result = await get(path, { access:'private', useCache:false });
  if (!result || result.statusCode !== 200) return null;
  const chunks=[]; let size=0;
  const reader=result.stream.getReader();
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>120000)throw new Error('Stored workspace is too large.');chunks.push(Buffer.from(value));}
  return { record:JSON.parse(Buffer.concat(chunks).toString('utf8')), etag:result.etag };
}
function safeId(value){return typeof value==='string'&&/^[a-zA-Z0-9_-]{20,60}$/.test(value)}
function cleanState(value){
  if(!value||typeof value!=='object')throw new Error('Workspace state is required.');
  const done=Array.isArray(value.done)?value.done.filter(n=>Number.isInteger(n)&&n>=0&&n<30).slice(0,30):[];
  const edge=Array.isArray(value.edge)?value.edge.filter(s=>typeof s==='string'&&s.length<80).slice(0,30):[];
  const owners={};
  if(value.owners&&typeof value.owners==='object')for(const [k,v] of Object.entries(value.owners).slice(0,30))if(/^\d{1,2}$/.test(k)&&typeof v==='string')owners[k]=v.slice(0,40);
  return { done:[...new Set(done)], edge:[...new Set(edge)], owners };
}
async function save(path, record, etag) {
  const { put } = await blobSdk();
  return put(path, JSON.stringify(record), { access:'private', addRandomSuffix:false, allowOverwrite:true, ifMatch:etag, contentType:'application/json' });
}

module.exports = async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method==='POST'){
    try{
      const guideId=String(req.body?.guideId||'').slice(0,100);
      if(!guideId) return json(res,400,{error:'Choose a guide before making a team room.'});
      const key=randomBytes(32).toString('base64url'), id=randomBytes(18).toString('base64url'), state=cleanState(req.body?.state||{});
      const record={id,guideId,guideName:String(req.body?.guideName||'OAuth guide').slice(0,100),keyHash:sha(key),state,revision:1,updatedAt:new Date().toISOString()};
      const { put }=await blobSdk();
      const blob=await put(`${ROOM_PREFIX}${id}.json`,JSON.stringify(record),{access:'private',addRandomSuffix:false,contentType:'application/json'});
      return json(res,201,{id,key,guideId,guideName:record.guideName,state,revision:record.revision,etag:blob.etag,updatedAt:record.updatedAt});
    }catch(error){return json(res,503,{error:'Team rooms are unavailable. Check that private Vercel Blob storage is connected.'});}
  }
  if(!['GET','PUT'].includes(req.method))return json(res,405,{error:'Use GET, POST, or PUT.'});
  const id=String(req.query?.id||req.body?.id||'');
  const supplied=String(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  if(!safeId(id)||!supplied)return json(res,401,{error:'This team-room link is incomplete.'});
  try{
    const path=`${ROOM_PREFIX}${id}.json`, current=await readRoom(path);
    if(!current)return json(res,404,{error:'This team room no longer exists.'});
    const a=Buffer.from(sha(supplied),'hex'),b=Buffer.from(current.record.keyHash,'hex');
    if(a.length!==b.length||!timingSafeEqual(a,b))return json(res,403,{error:'This team-room link is not valid.'});
    if(req.method==='GET')return json(res,200,{id,guideId:current.record.guideId,guideName:current.record.guideName,state:current.record.state,revision:current.record.revision,etag:current.etag,updatedAt:current.record.updatedAt});
    if(String(req.body?.etag||'')!==current.etag)return json(res,409,{error:'Another teammate updated this room. Reload and merge your changes.',state:current.record.state,revision:current.record.revision,etag:current.etag,updatedAt:current.record.updatedAt});
    const record={...current.record,state:cleanState(req.body?.state),revision:current.record.revision+1,updatedAt:new Date().toISOString()};
    const blob=await save(path,record,current.etag);
    return json(res,200,{id,guideId:record.guideId,guideName:record.guideName,state:record.state,revision:record.revision,etag:blob.etag,updatedAt:record.updatedAt});
  }catch(error){
    if(error.name==='BlobPreconditionFailedError')return json(res,409,{error:'Another teammate updated this room. Reload and merge your changes.'});
    return json(res,503,{error:'Could not reach private team storage.'});
  }
};
