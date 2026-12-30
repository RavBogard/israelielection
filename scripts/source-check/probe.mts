/* temporary */
const B="https://knesset.gov.il/OdataV4/ParliamentInfo/";
const get=async(p:string)=>{const r=await fetch(B+p,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(30000)});if(!r.ok)return {err:r.status,p,t:(await r.text()).slice(0,300)};return r.json()};
const today=new Date().toISOString().slice(0,10);
const s:any=await get(`KNS_CommitteeSession?$filter=${encodeURIComponent(`KnessetNum eq 26 and StartDate ge ${today}T00:00:00Z`)}&$orderby=StartDate&$count=true`);
console.log("SESS",s["@odata.count"],s.value?.length,s.err??"",s.t??"");
const cs:any=await get(`KNS_Committee?$filter=${encodeURIComponent("KnessetNum eq 26")}&$count=true`);
console.log("COMM",JSON.stringify((cs.value??[cs]).map((c:any)=>[c.Id,c.Name,c.CommitteeTypeDesc,c.IsCurrent])));
for(const x of s.value??[]){const it:any=await get(`KNS_CmtSessionItem?$filter=${encodeURIComponent(`CommitteeSessionID eq ${x.Id}`)}&$orderby=Ordinal`);
console.log(JSON.stringify([x.Id,x.CommitteeID,x.StartDate,x.TypeDesc,x.StatusDesc,x.StatusID,x.Note,x.SessionUrl,(it.value??[]).map((i:any)=>[i.Id,i.ItemID,i.ItemTypeID,i.Name])]));}
const p:any=await get(`KNS_PlenumSession?$filter=${encodeURIComponent(`KnessetNum eq 26 and StartDate ge ${today}T00:00:00Z`)}&$orderby=StartDate`);
console.log("PLEN",JSON.stringify(p).slice(0,3000));
for(const [name,path,body] of [["signup","/api/subscriptions","{}"],["catalog","/api/subscriptions/catalog?kind=issue",null]] as const){const r=await fetch("https://www.israelvotes.org"+path,{method:body?"POST":"GET",body:body??undefined,headers:{"Content-Type":"application/json"}});console.log("LIVE",name,r.status,(await r.text()).slice(0,120));}
