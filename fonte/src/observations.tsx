import {useRef,useState} from 'react';
import {createObservation,deleteObservation} from './lib/backend';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import type {Rec} from './page';
type Common={userName:string;onClose:()=>void;onDone:()=>void};
// Reenviar os mesmos valores reutiliza o ID do pedido, para o banco não gravar duas vezes.
function useSubmit(onDone:()=>void){
 const request=useRef<{key:string;id:string}|null>(null),[saving,setSaving]=useState(false),[error,setError]=useState('');
 async function submit(key:string,send:(requestId:string)=>Promise<void>){
  setSaving(true);setError('');
  if(request.current?.key!==key)request.current={key,id:crypto.randomUUID()};
  try{await send(request.current.id);onDone()}catch(e){setError(e instanceof Error?e.message:'Falha ao salvar.');setSaving(false)}
 }
 return {saving,error,submit};
}
export function NewObservation({groups,userName,onClose,onDone}:Common&{groups:string[]}){
 const [group,setGroup]=useState(''),[text,setText]=useState(''),{saving,error,submit}=useSubmit(onDone);
 return <Dialog open onOpenChange={v=>{if(!v&&!saving)onClose()}}><DialogContent className="editdialog"><DialogTitle>Nova observação</DialogTitle><DialogDescription>Anote avisos, pendências ou particularidades da rede.</DialogDescription>
  <form onSubmit={e=>{e.preventDefault();submit(JSON.stringify([group,text]),requestId=>createObservation({group,text,requestId}))}}>
   <div className="auditfields"><label>Grupo<input required maxLength={100} list="obs-groups" value={group} onChange={e=>setGroup(e.target.value)} placeholder="Escolha um equipamento ou digite outro nome"/><datalist id="obs-groups">{groups.map(g=><option key={g} value={g}/>)}</datalist></label>
   <label>Observação<textarea required maxLength={2000} value={text} onChange={e=>setText(e.target.value)} placeholder="Ex.: cabo da porta 12 precisa ser trocado"/></label>
   <label>Responsável<input value={userName} readOnly className="readonly"/></label></div>
   {error&&<p className="error" role="alert">{error}</p>}
   <div className="formactions"><button type="button" className="button" disabled={saving} onClick={onClose}>Cancelar</button><button className="button primary" disabled={saving}>{saving?'Salvando…':'Adicionar observação'}</button></div>
  </form></DialogContent></Dialog>;
}
export function DeleteObservation({record,userName,onClose,onDone}:Common&{record:Rec}){
 const [reason,setReason]=useState(''),{saving,error,submit}=useSubmit(onDone);
 return <Dialog open onOpenChange={v=>{if(!v&&!saving)onClose()}}><DialogContent className="editdialog"><DialogTitle>Excluir observação de {record.group_name}?</DialogTitle><DialogDescription>Ela deixa de aparecer nesta aba. O texto e o motivo continuam no histórico.</DialogDescription>
  <p className="removedtext">{String(record.fields['OBSERVAÇÃO']??'—')}</p>
  <form onSubmit={e=>{e.preventDefault();submit(reason,requestId=>deleteObservation({id:record.id,version:record.version,reason,requestId}))}}>
   <div className="auditfields"><label>Responsável<input value={userName} readOnly className="readonly"/></label><label><span>Motivo da exclusão *</span><textarea required maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Ex.: problema resolvido"/></label></div>
   {error&&<p className="error" role="alert">{error}</p>}
   <div className="formactions"><button type="button" className="button" disabled={saving} onClick={onClose}>Cancelar</button><button className="button primary" disabled={saving}>{saving?'Excluindo…':'Excluir observação'}</button></div>
  </form></DialogContent></Dialog>;
}
