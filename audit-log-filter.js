import { auditDate, auditMeta, auditSessions, auditOperations, logoutLabel, auditIdentity, groupAuditRows } from './audit-history-model.js?v=idle-countdown-1';
import { getDoc } from './member-access.js?v=20261026-api-entry-editor-1';
import{getApps,initializeApp}from'https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js';
import{getFirestore,collection,doc,getDocs,query,orderBy,limit}from'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';

const cfg={apiKey:'AIzaSyB02CLJIYLJgQ2LkMVgYomObyl1kQC84eI',authDomain:'omniplay-op.firebaseapp.com',projectId:'omniplay-op',storageBucket:'omniplay-op.firebasestorage.app',messagingSenderId:'742295844045',appId:'1:742295844045:web:8399ae7bdb21c6a9d12584'};
const app=getApps().length?getApps()[0]:initializeApp(cfg),db=getFirestore(app);
const esc=(value='')=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dateOf=row=>row.createdAt?.toDate?.()||new Date(row.createdAtIso||0);
const dayOf=row=>{const d=dateOf(row);return Number.isNaN(d.getTime())?'':`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function auditStamp(d){
 if(!d||Number.isNaN(d.getTime()))return '—';
 const pad=n=>String(n).padStart(2,'0');
 return pad(d.getFullYear()%100)+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
}
const timeOf=row=>row.createdAt?.toDate||row.createdAtIso?auditStamp(dateOf(row)):'—';

const actionLabel=action=>({login:'登入',logout:'登出',download:'下載',publish:'發布',republish:'重新發布',edit:'編輯',withdraw:'撤回',delete:'刪除'})[action]||'其他';

function createDialog(){let dialog=document.querySelector('#auditFilterDialog');if(dialog)return dialog;dialog=document.createElement('dialog');dialog.id='auditFilterDialog';dialog.style.cssText='width:min(1240px,calc(100vw - 32px));max-width:calc(100vw - 32px);box-sizing:border-box;max-height:86vh;border:1px solid #cbd5e1;border-radius:14px;padding:0;box-shadow:0 24px 70px rgba(15,23,42,.3)';dialog.innerHTML=`<style>
#auditFilterDialog #activeSessionRows>table,#auditFilterDialog #auditFilterBody>table{border-collapse:collapse;width:100%}
#auditFilterDialog #activeSessionRows th,#auditFilterDialog #activeSessionRows td,#auditFilterDialog #auditFilterBody th,#auditFilterDialog #auditFilterBody td{text-align:left;padding:10px 12px;white-space:nowrap;border-bottom:1px solid #e2e8f0}
#auditFilterDialog #activeSessionRows>table>thead th,#auditFilterDialog #auditFilterBody>table>thead th{color:#475569;font-size:13px;font-weight:600}
#auditFilterDialog tr[data-audit-group-heading]>th{padding:0!important;background:#edf3fa;border-bottom:1px solid #dce6f2;color:#24466e}
#auditFilterDialog .audit-group-toggle,#auditFilterDialog .audit-group-label{box-sizing:border-box;display:flex;align-items:center;gap:9px;width:100%;padding:10px 12px;border:0;background:transparent;color:inherit;font:inherit;font-weight:600;text-align:left}
#auditFilterDialog .audit-group-toggle{cursor:pointer;border-radius:0}
#auditFilterDialog .audit-group-toggle:hover{background:#e1ecf9}
#auditFilterDialog .audit-group-toggle:focus-visible{outline:2px solid #3977c8;outline-offset:-2px}
#auditFilterDialog .audit-group-count{font-size:12px;font-weight:500;color:#475569;margin-inline-start:auto}
#auditFilterDialog #activeSessionRows summary{cursor:pointer;color:#24466e}
#auditFilterDialog .audit-date-field{display:grid;position:relative}#auditFilterDialog .audit-date-placeholder{display:none;position:absolute;inset-inline-start:10px;top:50%;transform:translateY(-50%);pointer-events:none;color:#172033;font-size:13px;white-space:nowrap}#auditFilterDialog input[data-audit-empty]:not(:focus)::-webkit-datetime-edit{visibility:hidden}#auditFilterDialog input[data-audit-empty]:not(:focus) + .audit-date-placeholder{display:block}</style><section style="padding:20px;background:#fff;color:#172033"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px"><div><h2 style="margin:0 0 4px">操作紀錄</h2><small style="color:#64748b">最多顯示最近 500 筆</small></div><button type="button" data-close class="secondary">關閉</button></div><div role="tablist" aria-label="紀錄類型" style="display:flex;gap:8px;margin-bottom:16px"><button type="button" role="tab" id="auditSessionTab" aria-selected="true" aria-controls="auditFilterBody" data-audit-tab="sessions" class="secondary">登入/登出</button><button type="button" role="tab" id="auditOperationTab" aria-selected="false" aria-controls="auditFilterBody" data-audit-tab="operations" class="secondary" tabindex="-1">操作</button></div><div class="audit-filters" style="display:flex;flex-wrap:wrap;align-items:end;gap:10px;margin-bottom:14px;padding:12px;background:#f4f7fb;border:1px solid #dbe3ee;border-radius:10px"><label style="display:grid;gap:5px;font-size:13px">起始日期<span class="audit-date-field"><input id="auditDateFrom" type="date"><span class="audit-date-placeholder" aria-hidden="true"></span></span></label><label style="display:grid;gap:5px;font-size:13px">結束日期<span class="audit-date-field"><input id="auditDateTo" type="date"><span class="audit-date-placeholder" aria-hidden="true"></span></span></label><label style="display:grid;gap:5px;font-size:13px;min-width:210px">群組<select id="auditGroup"><option value="">全部群組</option></select></label><button type="button" id="auditClear" class="secondary">清除篩選</button><span id="auditCount" style="margin-left:auto;color:#64748b;font-size:13px"></span></div><div id="auditFilterBody" role="tabpanel" aria-labelledby="auditSessionTab" style="overflow:auto;max-height:60vh">載入中…</div></section>`;dialog.querySelectorAll('input,select').forEach(el=>el.style.cssText='height:36px;border:1px solid #b8c4d4;border-radius:7px;padding:0 9px;background:#fff;color:#172033');dialog.querySelector('#auditClear').style.height='36px';dialog.querySelector('[data-close]').onclick=()=>dialog.close();document.body.append(dialog);return dialog}


export async function openAudit(){
 const dialog=createDialog(),body=dialog.querySelector('#auditFilterBody'),group=dialog.querySelector('#auditGroup'),from=dialog.querySelector('#auditDateFrom'),to=dialog.querySelector('#auditDateTo'),count=dialog.querySelector('#auditCount');
 let selected='sessions',rows=[],request=0;
 body.textContent='載入中…';dialog.showModal();
 const profiles=window.__omniplaySession?.superAdmin ? await getDocs(collection(db,'omniplay-member-access')).then(result=>new Map(result.docs.map(doc=>[doc.id,doc.data().platformId]))).catch(()=>new Map()) : new Map();
 dialog.classifyAuditRow=window.makeAuditClassifier?.(profiles) || (row=>row.groupName || '未分平台');
 const refreshInterval=60_000;
 let refreshAt=Date.now()+refreshInterval;
 const updateCountdown=()=>{
  const countdown=dialog.querySelector('#activeSessionCountdown');
  const english=document.documentElement.lang.startsWith('en');
  if(countdown){
   countdown.setAttribute('aria-label',english?'Refresh countdown':'重新整理倒數');
   countdown.textContent=Math.max(0,Math.ceil((refreshAt-Date.now())/1000))+(english?' s':' 秒');
  }
 };
 dialog.refreshActiveSessionCountdown=()=>{
  refreshAt=Date.now()+refreshInterval;
  void window.showOmniplayActiveSessions?.(dialog);
  updateCountdown();
  return true;
 };
 dialog.refreshActiveSessionCountdown();
 const activeRefresh=setInterval(()=>{
  if(!dialog.open||selected!=='sessions'||document.hidden)return;
  if(Date.now()>=refreshAt)dialog.refreshActiveSessionCountdown();
  else updateCountdown();
 },1000);
 dialog.addEventListener('close',()=>clearInterval(activeRefresh),{once:true});
 const cells=values=>'<tr>'+values.map(value=>'<td>'+esc(value)+'</td>').join('')+'</tr>';
 const sessionMember=({name,username})=>name&&username&&name!==username?`${name}（${username}）`:name||username||'—';
 const inRange=row=>(!from.value||dayOf(row)>=from.value)&&(!to.value||dayOf(row)<=to.value)&&(!group.value||row.groupName===group.value);
 const render=()=>{
  const english=document.documentElement.lang.startsWith('en');
  for(const field of [from,to]) {
   field.lang=english?'en':'zh-Hant';
   field.toggleAttribute('data-audit-empty',!field.value);
   field.nextElementSibling.textContent=english?'YYYY/MM/DD':'年/月/日';
  }
  const sessions=selected==='sessions';
  const filtered=(sessions?auditSessions(rows):auditOperations(rows)).filter(row=>inRange(sessions?(row.login||row.logout):row));
  count.textContent=filtered.length+' 筆';
  const headers=sessions?['人員／帳號','登入時間','登出時間','狀態']:['時間','操作人員','帳號','群組','頁面','動作','標題','項目／對象','變更欄位'];
  body.innerHTML=filtered.length?'<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>'+headers.map(value=>'<th>'+value+'</th>').join('')+'</tr></thead><tbody>'+groupAuditRows(filtered, row=>dialog.classifyAuditRow({...row,platformId:auditMeta(row).platformId}), row=>{
   if(sessions)return cells([sessionMember(row),row.login?timeOf(row.login):'未取得登入紀錄',row.logout?timeOf(row.logout):'—',logoutLabel(row.logout)]);
   const meta=auditMeta(row),forced=meta.kind==='force_logout';
   const download=row.action==='download';
   const title=(english?meta.titleEn||meta.titleZh:meta.titleZh||meta.titleEn)||meta.title||(download&&!meta.target?row.item:'');
   const target=meta.target||(!title?row.item:'')||'—';
   return cells([timeOf(row),row.name||'—',row.username||'—',row.groupName||'—',meta.page||'—',forced?'強制登出':actionLabel(row.action),title||'—',target,meta.changed?.join('、')||'—']);
  },headers.length,true)+'</tbody></table>':'沒有符合條件的紀錄';
  body.querySelectorAll('[data-audit-group-toggle]').forEach(button=>{
   button.onclick=()=>{
    const expanded=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.firstElementChild.textContent=expanded?'▸':'▾';
    for(let row=button.closest('tr').nextElementSibling;row&&!row.hasAttribute('data-audit-group-heading');row=row.nextElementSibling) row.hidden=expanded;
   };
  });
  dialog.querySelector('#activeSessionPanel')?.toggleAttribute('hidden',!sessions);
  dialog.querySelectorAll('[data-audit-tab]').forEach(tab=>{const active=tab.dataset.auditTab===selected;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;tab.style.cssText=active?'background:#eaf2ff;color:#245b99;border-color:#9abbe8':'background:#fff;color:#64748b;border-color:#dce4ef'});
  body.setAttribute('aria-labelledby',sessions?'auditSessionTab':'auditOperationTab');
 };
 dialog.querySelectorAll('[data-audit-tab]').forEach(tab=>{
  tab.onclick=()=>{selected=tab.dataset.auditTab;render()};
  tab.onkeydown=event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const tabs=[...dialog.querySelectorAll('[data-audit-tab]')];const next=tabs[event.key==='Home'?0:event.key==='End'?1:tab===tabs[0]?1:0];next.click();next.focus()}};
 });
 from.onchange=render;to.onchange=render;group.onchange=render;
 dialog.querySelector('#auditClear').onclick=()=>{from.value='';to.value='';group.value='';render()};
 const refresh=async()=>{const id=++request;try{
  const [logs,releaseAudit]=await Promise.all([
   getDocs(query(collection(db,'omniplay-audit-events'),orderBy('createdAt','desc'),limit(500))),
   getDoc(doc(db,'omniplay','release-operation-audit')).catch(error=>{
    if(error.code!=='permission-denied')throw error;
    return null;
   })
  ]);
  if(id!==request)return;
  rows=[...logs.docs.map(item=>item.data()),...(releaseAudit?.data()?.rows||[])]
   .sort((a,b)=>auditDate(b)-auditDate(a)).slice(0,500).map(auditIdentity)
   .filter(row=>!(row.action==='download'&&String(row.item||'').includes('操作紀錄')));
  render();
 }catch(error){console.error(error);body.textContent='紀錄載入失敗'}};
 window.refreshOmniplayAudit=refresh;
 await refresh();
 try{const workspace=await getDoc(doc(db,'omniplay','workspace'));const groups=[...new Set([...(workspace.data()?.customerGroups||[]).map(item=>item.name),...rows.map(row=>row.groupName)].filter(Boolean))];const previous=group.value;group.innerHTML='<option value="">全部群組</option>'+groups.map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('');group.value=previous;render()}catch(error){console.warn('audit groups',error)}
}

function bind(){const old=document.querySelector('.audit-log-btn');if(!old||old.dataset.filteredAudit)return false;const button=old.cloneNode(true);button.dataset.filteredAudit='1';button.onclick=openAudit;old.replaceWith(button);return true}
if(!bind()){const observer=new MutationObserver(()=>{if(bind())observer.disconnect()});observer.observe(document.documentElement,{childList:true,subtree:true})}



