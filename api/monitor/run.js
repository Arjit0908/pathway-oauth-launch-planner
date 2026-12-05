const research = require('../research');
const sources = [
  {provider:'Google Drive',url:'https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification'},
  {provider:'Google Drive',url:'https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification'},
  {provider:'Slack',url:'https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/'},
  {provider:'Slack',url:'https://docs.slack.dev/authentication/installing-with-oauth/'},
  {provider:'Notion',url:'https://developers.notion.com/guides/authorization/overview'},
  {provider:'Notion',url:'https://developers.notion.com/guides/connections-and-tokens/public-integrations/marketplace-listing'},
  {provider:'Asana',url:'https://developers.asana.com/docs/oauth-scopes'},
  {provider:'Asana',url:'https://developers.asana.com/docs/publish-your-app'},
  {provider:'Trello',url:'https://developer.atlassian.com/cloud/trello/guides/rest-api/oauth-2-client-configuration/'},
  {provider:'Trello',url:'https://developer.atlassian.com/platform/marketplace/app-approval-guidelines/'}
];
async function writeLatest(report){
  const {get,put}=await import('@vercel/blob');
  const old=await get('pathway/monitor/latest.json',{access:'private',useCache:false});
  return put('pathway/monitor/latest.json',JSON.stringify(report),{access:'private',addRandomSuffix:false,allowOverwrite:true,ifMatch:old?.etag,contentType:'application/json'});
}
module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({error:'Use GET.'});
  const secret=process.env.CRON_SECRET;
  if(!secret||req.headers.authorization!==`Bearer ${secret}`)return res.status(401).json({error:'Unauthorized scheduled check.'});
  try{
    const batches=[];for(let i=0;i<sources.length;i+=8)batches.push(sources.slice(i,i+8));
    const checked=[];
    for(const batch of batches){
      let result;
      const fakeRes={setHeader(){return this;},status(code){this.code=code;return this;},json(value){this.value=value;return this;}};
      await research({method:'POST',body:{mode:'check',urls:batch.map(s=>s.url)}},fakeRes);
      result=fakeRes.value?.sources||[];
      for(const row of result){const source=sources.find(s=>s.url===row.url);if(source)checked.push({...source,...row});}
    }
    const priorBlob=await (await import('@vercel/blob')).get('pathway/monitor/latest.json',{access:'private',useCache:false});
    let prior={sources:[]};if(priorBlob?.statusCode===200){const chunks=[];const reader=priorBlob.stream.getReader();while(true){const {done,value}=await reader.read();if(done)break;chunks.push(Buffer.from(value));}prior=JSON.parse(Buffer.concat(chunks).toString('utf8'));}
    const priorByUrl=new Map((prior.sources||[]).map(s=>[s.url,s]));
    const rows=checked.map(s=>{const before=priorByUrl.get(s.url);return {...s,changed:!!(before&&s.status==='checked'&&before.hash!==s.hash),firstSeen:!before};});
    const report={checkedAt:new Date().toISOString(),providers:[...new Set(rows.map(r=>r.provider))].map(provider=>{const items=rows.filter(r=>r.provider===provider);return {provider,checked:items.filter(r=>r.status==='checked').length,changed:items.filter(r=>r.changed).length,unavailable:items.filter(r=>r.status!=='checked').length};}),sources:rows.map(({provider,url,status,hash,checkedAt,error,changed,firstSeen})=>({provider,url,status,hash,checkedAt,error,changed,firstSeen}))};
    await writeLatest(report);
    return res.status(200).json({checkedAt:report.checkedAt,providers:report.providers,total:rows.length});
  }catch(error){return res.status(503).json({error:'Could not complete the source check.'});}
};
