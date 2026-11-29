// 기존 setupSheets()와 함께 사용. 스크립트 속성: SHEET_ID, GAS_SECRET
function doPost(e){
 const out=x=>ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
 const lock=LockService.getScriptLock();
 try{
 const p=JSON.parse(e.postData.contents), props=PropertiesService.getScriptProperties(), secret=props.getProperty('GAS_SECRET');
 if(!secret||secret.length<32||p.secret!==secret)return out({error:'접근 거부'});
 lock.waitLock(20000);
 const ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
 const rows=n=>{const s=ss.getSheetByName(n);return s.getLastRow()>1?s.getRange(2,1,s.getLastRow()-1,s.getLastColumn()).getValues():[]};
 const put=(n,r,i)=>{const s=ss.getSheetByName(n);s.getRange(i<0?s.getLastRow()+1:i+2,1,1,r.length).setValues([r.map(v=>typeof v==='string'&&/^[=+\-@']/.test(v)?"'"+v:v)]);};
 const now=new Date().toISOString(), users=rows('Users');
 const hash=(v,s)=>Utilities.computeHmacSha256Signature(v,s+secret).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
 if(['register','login'].includes(p.action)){
 if(typeof p.name!=='string'||!p.name.trim()||p.name.length>40||!/^[a-f0-9]{64}$/.test(p.proof))return out({error:'입력 오류'});
 const i=users.findIndex(r=>r[1]===p.name),u=users[i];
 if(p.action==='register'){if(u)return out({error:'이미 등록된 이름'});const salt=Utilities.getUuid();put('Users',[Utilities.getUuid(),p.name,salt,hash(p.proof,salt),0,0,now],-1);return out({ok:true});}
 if(!u)return out({error:'로그인 실패'});if(Number(u[5])>Date.now())return out({error:'15분 후 다시 시도하세요.'});
 if(hash(p.proof,u[2])!==u[3]){const n=Number(u[4])+1;u[4]=n>=5?0:n;u[5]=n>=5?Date.now()+900000:0;put('Users',u,i);return out({error:'로그인 실패'});}
 u[4]=0;u[5]=0;put('Users',u,i);const payload=u[0]+'.'+(Date.now()+86400000);return out({name:u[1],token:payload+'.'+hash(payload,'session')});
 }
 const [id,expiry,sig]=String(p.token||'').split('.');if(!sig||!/^\d+$/.test(expiry)||Number(expiry)<Date.now()||sig!==hash(id+'.'+expiry,'session')||!users.some(r=>r[0]===id))return out({error:'다시 로그인하세요.'});
 const categories={'심층면접':['구상형','즉답형 1번','즉답형 2번'],'수업실연':['수업실연','반성적 성찰 1번','반성적 성찰 2번'],'영어':['영어 수업실연','영어 면접 1번','영어 면접 2번']};
 const parts=['수업자 의도','도입','전개','정리'];const db={};
 const ar=rows('Answers'),nr=rows('ErrorNotes'),ir=rows('AIAnalysis'),vr=rows('Vocabulary'),tr=rows('Templates');
 const key=r=>[r[2],r[3],r[4]].join('|');
 if(p.action==='load'){
 ar.filter(r=>r[1]===id).forEach(r=>{db[key(r)]={answer:r[5],revision:r[6],parts:Object.fromEntries(parts.map((x,i)=>[x,r[7+i]])),revisedParts:Object.fromEntries(parts.map((x,i)=>[x,r[11+i]])),question:r[15]};});
 nr.filter(r=>r[1]===id).forEach(r=>Object.assign(db[[r[3],r[4],r[5]].join('|')]??={}, {note:r[6],tags:r[7],review:r[8]===true}));
 db.reports={};ir.filter(r=>r[1]===id).forEach(r=>{if(r[4]==='문항') (db[r[10]]??={}).feedback=r[8];else db.reports['약점|'+r[3]]=r[8];});
 tr.filter(r=>r[1]===id).forEach(r=>db.reports['만능틀|'+r[2]]=r[5]);
 db.vocab=vr.filter(r=>r[1]===id).map(r=>({word:r[2],meaning:r[3],example:r[5],source:r[6],learned:r[9]===true}));return out({data:db});}
 if(p.action!=='save'||!p.data||typeof p.data!=='object')return out({error:'요청 오류'});
 const d=p.data;const str=x=>{const s=String(x??'');if(s.length>45000)throw Error('입력 길이 초과');return s;};
 const up=(n,rs,row)=>put(n,row,rs.findIndex(r=>r[0]===row[0]&&r[1]===id));
 for(const [k,o] of Object.entries(d)){const [a,r,t]=k.split('|');if(!categories[a]?.includes(t)||!/^([1-9]|1[0-2])$/.test(r))continue;const aid=id+'|'+k, old=ar.find(x=>x[0]===aid);up('Answers',ar,[aid,id,a,Number(r),t,str(o.answer),str(o.revision),...parts.map(x=>str(o.parts?.[x])),...parts.map(x=>str(o.revisedParts?.[x])),str(o.question),!!(o.answer||o.note||Object.values(o.parts||{}).some(Boolean)),old?.[17]||now,now]);up('ErrorNotes',nr,[aid,id,aid,a,Number(r),t,str(o.note),str(o.tags),!!o.review,nr.find(x=>x[0]===aid)?.[9]||now,now]);if(o.feedback)up('AIAnalysis',ir,[aid,id,aid,a,'문항','규칙 또는 수동','','',str(o.feedback),'',k,now]);}
 for(const [k,v] of Object.entries(d.reports||{})){const [type,a]=k.split('|');if(!categories[a])continue;const rid=id+'|'+k;if(type==='약점')up('AIAnalysis',ir,[rid,id,'',a,type,'규칙 또는 수동','','',str(v),'','',now]);if(type==='만능틀')up('Templates',tr,[rid,id,a,type,'개인 만능틀',str(v),'',1,now,now]);}
 // 단어장은 현재 사용자 행만 교체
 if(Array.isArray(d.vocab)){const s=ss.getSheetByName('Vocabulary');for(let i=vr.length-1;i>=0;i--)if(vr[i][1]===id)s.deleteRow(i+2);for(const v of d.vocab.slice(0,1000))put('Vocabulary',[Utilities.getUuid(),id,str(v.word),str(v.meaning),'',str(v.example),str(v.source),'',1,!!v.learned,false,now],-1);}
 SpreadsheetApp.flush();return out({ok:true});
 }catch(err){return out({error:'저장 또는 설정 오류. 입력 길이와 시트 설정을 확인하세요.'});}finally{if(lock.hasLock())lock.releaseLock();}
}
