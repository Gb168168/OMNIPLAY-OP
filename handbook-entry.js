import {grants,handbookId,sharedQuestions} from './handbook-sharing.js';
const nav=document.getElementById('categoryList');
function allowed(){
 const session=window.__omniplaySession;
 return window.__omniplayCanEdit && (session?.superAdmin || session?.groupName==='OMNIPLAY Support');
}
async function openHandbook(){
 if(!staffEnabled||(!allowed()&&!shared))return;
 const panel=document.createElement('dialog');
 panel.style.cssText='width:94vw;height:90vh;max-width:1500px;border:none;border-radius:14px;padding:0;background:#fff';
 panel.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:#203e5d;color:white"><strong>操作手冊 ／ 說明書</strong><button type="button" style="color:#203e5d;background:white;padding:5px 12px;border-radius:6px">關閉</button></div><div style="height:calc(100% - 65px)">讀取中…</div>';
 active=panel;document.body.append(panel);
 panel.querySelector('button').onclick=()=>panel.close();
 panel.onclose=()=>panel.remove();
 panel.showModal();
 const host=panel.lastElementChild;
 try{
  const [{getFirestore},{mountHandbook}]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js'),
   import('./support-handbook.js?v=group-read-1')
  ]);
  if(panel.open&&(allowed()||shared))await mountHandbook(host,getFirestore(),allowed()?null:shared);
 }catch{host.textContent='說明書載入失敗，請重新整理。'}
}
let started=false,shared=null,active=null,staffEnabled=true;
function refresh(){
 const user=window.__omniplaySession;
 if(!user)return;
 if(!started&&nav.children.length){
  started=true;
  start(user).catch(report);
 }
 if(user.superAdmin)permissions();
 if(!allowed()){
  if(shared)customerShortcut();
  return;
 }

 if(!staffEnabled)return;
 for(const head of nav.querySelectorAll('.category-head')){
  const name=head.querySelector('span')?.textContent.replace(/^📁\s*/,'').trim();
  const pages=head.parentElement.querySelector('.category-pages');
  if(!['操作手冊','User Manual'].includes(name)||!pages||pages.querySelector('[data-handbook]'))continue;
  const row=document.createElement('div');
  row.className='page-row';
  row.dataset.handbook='true';
  row.innerHTML='<button type="button" class="page-link"><span class="page-nav-icon">📖</span><span class="page-nav-name">說明書</span></button>';
  row.firstChild.onclick=openHandbook;
  pages.prepend(row);
 }
}
function permissions(){
 const list=document.getElementById('permissionList');
 if(!list||list.querySelector('[data-handbook]'))return;
 const title=list.closest('.permission-card')?.querySelector('h2')?.textContent||'';
 const grant=[...grants.values()].find(g=>title===g.name+' 的群組權限'||title===g.name+' – Group Permissions');
 let section=[...list.querySelectorAll('.permission-category')].find(s=>['操作手冊','User Manual'].includes(s.querySelector('strong')?.textContent.trim()));
 if(!section){
  section=document.createElement('section');section.className='permission-category';
  section.innerHTML='<div class="permission-category-head"><span>📁</span><strong>操作手冊</strong><span class="permission-category-count"></span></div><div class="permission-category-pages"></div>';
  list.append(section);
 }
 const row=document.createElement('label');
 row.className='permission-row';row.dataset.pageId=handbookId;row.dataset.handbook='true';
 row.innerHTML='<input type="checkbox"><span class="permission-icon">📖</span><span><strong>說明書</strong></span>';
 const box=row.firstChild;box.value=handbookId;box.checked=grant?.enabled!==false;
 const all=()=>[...list.querySelectorAll('input[type=checkbox]')];
 section.querySelector('.permission-category-pages').prepend(row);
 section.querySelector('.permission-category-count').textContent=section.querySelectorAll('.permission-row').length+' 頁';
 const baseline=all().map(x=>x.checked);
 const count=()=>{
  const inputs=all(),dirty=inputs.some((x,i)=>x.checked!==baseline[i]);
  document.getElementById('permCount').textContent=(dirty?'尚未儲存群組權限 · ':'')+'已選 '+inputs.filter(x=>x.checked).length+' 個頁面';
 };
 list.addEventListener('change',count);count();
 const save=document.getElementById('savePerm');
 const back=document.getElementById('backGroup');
 const initial=box.checked;
 const checkLeave=e=>{
  if(!list.isConnected||box.checked===initial||all().some((x,i)=>x!==box&&x.checked!==baseline[i]))return;
  if(!confirm('說明書權限尚未儲存，確定放棄變更？')){e.preventDefault();e.stopImmediatePropagation()}
 };
 back?.addEventListener('click',checkLeave,true);
 const observer=new MutationObserver(()=>{box.disabled=save.disabled;if(!list.isConnected)observer.disconnect()});
 observer.observe(save,{attributes:true,attributeFilter:['disabled']});
}
function customerShortcut(){
 let menu=document.getElementById('sharedCategoryShortcuts');
 if(!menu){
  const brand=document.querySelector('.sidebar>.brand');if(!brand)return;
  menu=document.createElement('nav');menu.id='sharedCategoryShortcuts';menu.className='shared-category-shortcuts';brand.after(menu);
 }
 if(menu.querySelector('[data-handbook]'))return;
 let group=[...menu.querySelectorAll('details')].find(g=>/操作手冊|User Manual/.test(g.querySelector('summary')?.textContent));
 if(!group){
  group=document.createElement('details');group.className='platform-custom-category';group.dataset.handbookOnly='1';
  group.innerHTML='<summary>📁 操作手冊</summary><div></div>';
  menu.append(group);
  group.ontoggle=()=>{const r=group.firstChild.getBoundingClientRect();group.lastChild.style.cssText='top:'+(r.bottom+6)+'px;left:'+Math.max(12,Math.min(r.left,innerWidth-312))+'px'};
 }
 const b=document.createElement('button');b.type='button';b.dataset.handbook='true';b.textContent='📖 說明書';
 b.onclick=()=>{group.open=false;openHandbook()};
 group.querySelector('div').prepend(b);
}
function report(e){
 console.error('Handbook sync',e.code||e.message);
 const status=document.getElementById('cloudStatus');
 if(status)status.textContent='⚠️ 說明書群組同步失敗，請重新整理';
}
async function start(user){
 const {getFirestore,doc,onSnapshot,getDocs,collection,query,where,documentId,runTransaction}=await import('https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js');
 const db=getFirestore(),views=collection(db,'omniplay-group-views');
 if(!allowed()){
  if(!user.groupId)return;
  const apply=data=>{
   shared=data?.enabled===true&&data.handbookEnabled===true&&Array.isArray(data.handbookRows)?data.handbookRows:null;
   if(!shared){
    active?.close();
    document.querySelectorAll('#sharedCategoryShortcuts [data-handbook],#sharedCategoryShortcuts [data-handbook-only]').forEach(n=>n.remove());
   }
   refresh();
  };
  onSnapshot(doc(views,user.groupId),s=>apply(s.data()),()=>apply(null));return;
 }
 if(!user.superAdmin&&user.groupId){
  onSnapshot(doc(views,user.groupId),snap=>{
   staffEnabled=snap.data()?.handbookEnabled!==false&&snap.data()?.enabled!==false;
   if(!staffEnabled){
    nav.querySelector('[data-handbook]')?.remove();active?.close();
   }
   refresh();
  });
 }
 // Backfill only enabled group views. Recheck each grant in the write transaction.
 async function publish(){
  const source=await getDocs(query(collection(db,'omniplay'),where(documentId(),'>=','handbook-'),where(documentId(),'<','handbook.')));
  const rows=sharedQuestions(source.docs.map(d=>[d.id,d.data()]));
  const groups=await getDocs(views);
  for(const g of groups.docs){
   const data=g.data();
   if(!data.enabled||data.handbookEnabled===false||data.handbookRows?.length===rows.length&&rows.every((row,i)=>Object.keys(row).every(k=>data.handbookRows[i][k]===row[k]))&&data.handbookEnabled)continue;
   await runTransaction(db,async tx=>{
    const current=(await tx.get(g.ref)).data();
    if(current?.enabled===true&&current.handbookEnabled!==false)tx.update(g.ref,{handbookEnabled:true,handbookRows:rows});
   });
  }
 }
 let queue=Promise.resolve();
 const sync=()=>{queue=queue.then(publish).catch(report)};
 document.addEventListener('handbook-saved',sync);
 sync();
}
if(nav){
 new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true,characterData:true});
 refresh();
}
