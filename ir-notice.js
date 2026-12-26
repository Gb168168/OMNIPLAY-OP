import {getFirestore,doc,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';

const english=()=>document.documentElement.lang.startsWith('en');
const initialZh='IR 平台僅適用通過 Pagcor 驗證的 OP 遊戲。';
const initialEn='Only PAGCOR-approved OP games are available on IR platforms.';
let current,ref,stop,legacy,failed=false;
function render(){
 const label=document.getElementById('irNoticeText');
 if(!label)return;
 if(!legacy){
  const text=label.textContent.trim();
  legacy=text===initialZh||text===initialEn?{zh:initialZh,en:initialEn}:
   /[一-龥]/.test(text)?{zh:text,en:''}:{zh:'',en:text};
 }
 label.dataset.i18nIgnore='';
 if(!stop&&window.__omniplayCanEdit){
  ref=doc(getFirestore(),'omniplay','ir-notice-bilingual');
  stop=onSnapshot(ref,snap=>{current=snap.data()||null;failed=false;render()},()=>{failed=true;render()});
 }
 const button=document.getElementById('editIrNotice');
 if(button&&stop)button.disabled=current===undefined&&!failed;
 const value=current||legacy;
 const text=english()?value.en||value.zh:value.zh||value.en;
 if(label.textContent!==text)label.textContent=text;
}
function edit(){
 if(document.getElementById('irEditor'))return;
 const en=english(),say=(zh,eng)=>en?eng:zh;
 const d=document.createElement('dialog');
 d.id='irEditor';d.dataset.i18nIgnore='';d.setAttribute('aria-labelledby','irTitle');
 d.innerHTML=`<style>
 #irEditor{box-sizing:border-box;width:min(900px,94vw);max-width:94vw;max-height:92dvh;padding:0;background:#fff;color:#182d46;border:0;border-radius:16px;box-shadow:0 25px 75px #0a243943;font:15px/1.55 system-ui,sans-serif}
 #irEditor::backdrop{background:#102e5055;backdrop-filter:blur(3px)}
 #irEditor *{box-sizing:border-box}
 #irEditor form{padding:24px 28px;display:block}
 #irEditor header,#irEditor footer{display:flex;align-items:center;gap:12px}
 #irEditor header{justify-content:space-between}
 #irTitle{font-weight:700;font-size:21px;margin:0}
 #irEditor .ir-pair{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:22px 0 14px}
 #irEditor label{display:block;color:#344a65;font-weight:600;min-width:0}
 #irEditor textarea{width:100%;display:block;resize:vertical;min-height:142px;margin-top:8px;border:1px solid #cbd7e5;border-radius:9px;background:#fff;color:#162d49;font:400 15px/1.65 system-ui;padding:12px}
 #irEditor textarea:focus{outline:3px solid #e2eeff;border-color:#4989f7}
 #irEditor p{font-size:13px;margin:0;color:#586d86}
 #irEditor [role=alert]{color:#ae3226;margin-top:8px}
 #irEditor footer{justify-content:flex-end;border-top:1px solid #e4ebf3;padding-top:18px;margin-top:20px}
 #irEditor button{cursor:pointer;border:1px solid #d1ddea;border-radius:8px;background:white;color:#354f6b;padding:9px 18px;font:600 14px system-ui}
 #irEditor button[type=submit]{background:#387bf1;border-color:#387bf1;color:white}
 #irEditor header button{font-size:22px;padding:2px 9px;border:0;background:#f2f6fa}
 #irEditor button:disabled{opacity:.55;cursor:wait}
 @media(max-width:680px){#irEditor .ir-pair{grid-template-columns:1fr}#irEditor form{padding:18px}#irEditor textarea{min-height:110px}}
 </style><form>
 <header><h2 id="irTitle">${say('編輯 IR 平台提醒','Edit IR Platform Notice')}</h2><button type="button" aria-label="${say('關閉','Close')}">×</button></header>
 <div class="ir-pair"><label>${say('中文提醒','Chinese Notice')}<textarea lang="zh-Hant" name="zh" maxlength="4000" placeholder="${say('輸入中文提醒','Enter the Chinese notice')}"></textarea></label>
 <label>${say('英文提醒','English Notice')}<textarea lang="en" name="en" maxlength="4000" placeholder="Enter the English notice"></textarea></label></div>
 <p>${say('提醒會依介面語言顯示。只填一種語言時，兩個版本都會顯示該內容。','The notice follows the interface language. If you fill in only one field, both versions will show that text.')}</p>
 <p role="alert"></p><footer><button type="button">${say('取消','Cancel')}</button><button type="submit">${say('儲存','Save')}</button></footer></form>`;
 const form=d.querySelector('form'),{zh,en:eng}=form.elements,error=d.querySelector('[role=alert]'),save=d.querySelector('[type=submit]');
 const original=current||legacy,version=current?.version;
 zh.value=original.zh;eng.value=original.en;
 d.onclose=()=>d.remove();
 d.querySelectorAll('[type=button]').forEach(b=>b.onclick=()=>d.close());
 form.onsubmit=async e=>{
  e.preventDefault();
  if(save.disabled)return;
  const next={zh:zh.value.trim(),en:eng.value.trim(),version:crypto.randomUUID()};
  if(!next.zh&&!next.en){error.textContent=say('請至少輸入一種語言。','Enter a notice in at least one language.');return}
  if(next.zh===original.zh&&next.en===original.en){d.close();return}
  save.disabled=true;form.inert=true;d.oncancel=e=>e.preventDefault();save.textContent=say('儲存中…','Saving…');
  try{
   await runTransaction(getFirestore(),async tx=>{
    const snap=await tx.get(ref);
    if(snap.data()?.version!==version)throw Error('conflict');
    tx.set(ref,next);
   });
   current=next;render();d.close();
  }catch(err){
   error.textContent=err.message==='conflict'?say('其他人已修改提醒，請複製文字後重新開啟。','The notice changed. Copy your text and reopen the editor.'):say('儲存失敗，請確認連線及權限。','Unable to save. Check your connection and permissions.');
  }finally{form.inert=false;save.disabled=false;save.textContent=say('儲存','Save');d.oncancel=null}
 };
 document.body.append(d);d.showModal();(en?eng:zh).focus();
}
// Replace only the directory's native prompt, leaving other editors untouched.
document.addEventListener('click',e=>{
 const button=e.target.closest?.('#editIrNotice');if(!button)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!window.__omniplayCanEdit||button.disabled||!button.getClientRects().length)return;
 render();
 if(failed||current===undefined){
  button.textContent=english()?'Refresh and retry':'請重新整理後再試';
  return;
 }
 edit();
},true);
const observer=new MutationObserver(render);
observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
observer.observe(document.getElementById('workspace'),{childList:true,subtree:true});
render();
