export function auditDate(row){return row.createdAt?.toDate?.()||new Date(row.createdAtIso||0)}
export function auditMeta(row){try{const value=JSON.parse(row.item||'');return value&&typeof value==='object'?value:{}}catch{return {}}}
export function auditSessions(rows){
 const sessions=[],byId=new Map(),legacy=new Map();
 const ordered=rows.map((row,index)=>({...row,_index:index})).sort((a,b)=>auditDate(a)-auditDate(b)||b._index-a._index);
 for(const row of ordered){
  const meta=auditMeta(row);if(!['login','logout'].includes(row.action)||meta.kind==='force_logout')continue;
  const account=row.authUid||row.username, id=meta.sessionId, key=id?account+':'+id:null;
  if(row.action==='login'){const entry={...row,login:row,logout:null};sessions.push(entry);if(key)byId.set(key,entry);else{const stack=legacy.get(account)||[];stack.push(entry);legacy.set(account,stack)}}
  else{const stack=legacy.get(account)||[];const entry=key?byId.get(key):stack.pop();if(entry&&!entry.logout)entry.logout=row;else sessions.push({...row,login:null,logout:row})}
 }
 return sessions.sort((a,b)=>auditDate(b.login||b.logout)-auditDate(a.login||a.logout));
}
export function auditOperations(rows){return rows.filter(row=>['download','publish','republish','edit','withdraw','delete'].includes(row.action)||auditMeta(row).kind==='force_logout').sort((a,b)=>auditDate(b)-auditDate(a))}
export function logoutLabel(row){if(!row)return '';const meta=auditMeta(row);if(meta.reason==='idle')return '閒置逾時登出';return meta.reason==='forced'||String(row.item).includes('強制登出')?'強制登出':'已登出'}

export function auditIdentity(row) {
 return String(row.username || '').trim().toLowerCase() === 'rondo' && ['最高管理者','Owner'].includes(row.groupName)
  ? {...row,groupName:'OMNIPLAY Support'} : row;
}
export function groupAuditRows(rows, classify, render, columns, collapsible = false) {
 const groups = new Map();
 for (const row of rows) {
  const label = classify(row);
  if (!groups.has(label)) groups.set(label, []);
  groups.get(label).push(row);
 }
 return [...groups].map(([label, members]) => {
  const heading = String(label).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const title = collapsible
   ? `<button type="button" class="audit-group-toggle" data-audit-group-toggle aria-expanded="false"><span aria-hidden="true">▸</span> <span>${heading}</span><span class="audit-group-count">${members.length}</span></button>`
   : `<span class="audit-group-label">${heading}</span>`;
  const records = members.map(render).join('');
  return `<tr data-audit-group-heading><th scope="rowgroup" colspan="${columns}">${title}</th></tr>${collapsible ? records.replaceAll('<tr>', '<tr hidden>') : records}`;
 }).join('');
}
