import crypto from 'node:crypto';
export default async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).end();
 try{const {action,name,pin,token,data}=req.body||{};const secret=process.env.GAS_SECRET,url=process.env.GAS_URL;if(!secret||!url)throw Error();
 const payload={action,name,token,data};
 if(['register','login'].includes(action)){if(typeof name!=='string'||!name.trim()||name.length>40||typeof pin!=='string'||!/^\d{4}$/.test(pin))return res.status(400).json({error:'이름과 숫자 4자리를 확인하세요.'});payload.name=name.trim();payload.proof=crypto.createHmac('sha256',secret).update(JSON.stringify([payload.name,pin])).digest('hex');}
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,secret}),redirect:'follow'});const j=await r.json();return res.status(j.error?400:200).json(j);
 }catch{return res.status(502).json({error:'서버 연결 실패: GAS_URL 및 배포 설정을 확인하세요.'});}
}
