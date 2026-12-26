const nav=document.getElementById('categoryList');
function allowed(){
 const session=window.__omniplaySession;
 return window.__omniplayCanEdit && (session?.superAdmin || session?.groupName==='OMNIPLAY Support');
}
async function openHandbook(){
 if(!allowed())return;
 const panel=document.createElement('dialog');
 panel.style.cssText='width:94vw;height:90vh;max-width:1500px;border:none;border-radius:14px;padding:0;background:#fff';
 panel.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:#203e5d;color:white"><strong>操作手冊 ／ 說明書</strong><button type="button" style="color:#203e5d;background:white;padding:5px 12px;border-radius:6px">關閉</button></div><div style="height:calc(100% - 65px)">讀取中…</div>';
 document.body.append(panel);
 panel.querySelector('button').onclick=()=>panel.close();
 panel.onclose=()=>panel.remove();
 panel.showModal();
 const host=panel.lastElementChild;
 try{
  const [{getFirestore},{mountHandbook}]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js'),
   import('./support-handbook.js')
  ]);
  if(panel.open&&allowed())await mountHandbook(host,getFirestore());
 }catch{host.textContent='說明書載入失敗，請重新整理。'}
}
function refresh(){
 if(!allowed())return;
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
if(nav){
 new MutationObserver(refresh).observe(nav,{childList:true,subtree:true,characterData:true});
 refresh();
}
