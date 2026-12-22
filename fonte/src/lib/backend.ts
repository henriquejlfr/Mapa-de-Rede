import {createClient} from '@supabase/supabase-js';
declare global {interface Window {REDE_CONFIG?:{supabaseUrl:string;supabaseKey:string}}}
const cfg=window.REDE_CONFIG;
let configError='';
if(!cfg||!cfg.supabaseUrl||!cfg.supabaseKey||/SEU-PROJETO|SUBSTITUA/.test(JSON.stringify(cfg)))configError='Preencha a URL e a chave publicável do Supabase no arquivo config.js.';
else if(!/^https:\/\/[a-z0-9.-]+\/?$/i.test(cfg.supabaseUrl))configError='A URL do Supabase deve começar com https:// e conter somente o endereço do projeto.';
else if(!cfg.supabaseKey.startsWith('sb_publishable_'))configError='Use a chave publicável sb_publishable_ no config.js. Nunca use uma chave secreta.';
export const configurationError=configError;
export const supabase=configError?null:createClient(cfg!.supabaseUrl,cfg!.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
type ObsEvent={id:string;record_id:string;action:'criada'|'excluida';actor:string;reason:string;fields:Record<string,unknown>;created_at:string};
export async function loadNetwork(){
 const [snapshot,obs]=await Promise.all([supabase!.rpc('rede_snapshot'),supabase!.rpc('rede_obs_events_list')]);
 if(snapshot.error)throw new Error(snapshot.error.message);
 // PGRST202: 04_observacoes.sql ainda não foi executado. O site funciona como antes, sem adicionar/excluir.
 const canManageObs=obs.error?.code!=='PGRST202';
 if(obs.error&&canManageObs)throw new Error(obs.error.message);
 const events:ObsEvent[]=obs.data??[],removed=new Set(events.filter(e=>e.action==='excluida').map(e=>e.record_id));
 const history=[...snapshot.data.history.map((h:any)=>({...h,before:JSON.stringify(h.before),after:JSON.stringify(h.after)})),
  ...events.map(e=>{const empty=Object.fromEntries(Object.keys(e.fields).map(k=>[k,null]));return {id:e.id,record_id:e.record_id,actor:e.actor,reason:e.reason,created_at:e.created_at,action:e.action,before:JSON.stringify(e.action==='criada'?empty:e.fields),after:JSON.stringify(e.action==='criada'?e.fields:empty)}})
 ].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 return {allRecords:snapshot.data.records,records:snapshot.data.records.filter((r:any)=>!removed.has(r.id)),history,events,canManageObs};
}
export async function createObservation(input:{group:string;text:string;requestId:string}){
 const {error}=await supabase!.rpc('rede_obs_create',{p_group:input.group,p_text:input.text,p_request_id:input.requestId});
 if(error)throw new Error(error.message);
}
export async function deleteObservation(input:{id:string;version:number;reason:string;requestId:string}){
 const {error}=await supabase!.rpc('rede_obs_delete',{p_id:input.id,p_expected_version:input.version,p_reason:input.reason,p_request_id:input.requestId});
 if(error)throw new Error(error.message);
}
export async function updateRecord(input:{id:string;version:number;fields:Record<string,unknown>;reason:string;requestId:string}){
 const {data,error}=await supabase!.rpc('rede_update_record',{p_id:input.id,p_expected_version:input.version,p_fields:input.fields,p_reason:input.reason,p_request_id:input.requestId});
 if(error)throw new Error(error.message);return data;
}
