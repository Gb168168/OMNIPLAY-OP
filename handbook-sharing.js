export const handbookId='system_handbook';
export function sharedQuestions(sources){
 const rows=[];
 for(const [id,r] of sources||[]){
  if(!id.startsWith('handbook-')||!r?.group||!(r.question||r.questionEn)||r.customerVisible===false)continue;
  // Only the two question and reply pairs belong in the platform view.
  const row={};
  for(const key of ['group','question','questionEn','zh','en'])row[key]=typeof r[key]==='string'?r[key]:'';
  row.created=Number(r.created)||0;
  rows.push(row);
 }
 return rows.sort((a,b)=>a.created-b.created);
}
export function shareHandbook(view,group,sources){
 view.handbookEnabled=group.handbookEnabled!==false;
 if(view.handbookEnabled)view.handbookRows=sharedQuestions(sources);
 else delete view.handbookRows;
 return view;
}

// Retain only permission flags, never account records.
export const grants=new Map();
export function rememberGrant(group){
 grants.set(group.id,{name:group.name,enabled:group.handbookEnabled!==false});
}
