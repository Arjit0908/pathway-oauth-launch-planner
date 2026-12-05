module.exports = async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({error:'Use GET.'});
  try{
    const {get}=await import('@vercel/blob');
    const blob=await get('pathway/monitor/latest.json',{access:'private',useCache:false});
    if(!blob||blob.statusCode!==200)return res.status(200).json({checkedAt:null,providers:[]});
    const chunks=[];const reader=blob.stream.getReader();while(true){const {done,value}=await reader.read();if(done)break;chunks.push(Buffer.from(value));}
    return res.status(200).json(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  }catch{return res.status(503).json({error:'Scheduled source checks are not available.'});}
};
