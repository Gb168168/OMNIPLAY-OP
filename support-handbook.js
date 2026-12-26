import {Bytes,getDoc,collection,doc,query,where,documentId,getDocs,runTransaction} from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';

const prefix='handbook-';
export async function mountHandbook(host,db,shared=null){
 const root=document.createElement('section');
 root.className='handbook';
 host.replaceChildren(root);
 root.innerHTML=`<style>
 .handbook{height:100%;min-height:0;overflow:auto;background:white;color:#203349;padding:18px;width:100%;box-sizing:border-box}
 .handbook header,.handbook footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
 .handbook select,.handbook input,.handbook textarea{border:1px solid #cdd8e4;border-radius:7px;padding:9px;width:100%;box-sizing:border-box;font:inherit}
 .handbook header input{flex:1;min-width:160px}
 .handbook button{background:#edf3fa;color:#245680;border:0;border-radius:6px;padding:7px 11px;cursor:pointer}
 .handbook button.primary{background:#166794;color:white}
 .handbook article{display:grid;grid-template-columns:26% 43% 31%;border:1px solid #dce4ec;margin-top:-1px}
 .handbook article>div{padding:14px;overflow-wrap:anywhere;line-height:1.65;border-right:1px solid #dce4ec;white-space:pre-wrap}
 .handbook article>div:last-child{background:#fff9eb;color:#794c10}
 .handbook h3{background:#203e5d;color:white;padding:10px 14px;margin:16px 0 0;font-size:16px}
 .handbook small{display:block;font-weight:bold;color:#587088;margin-bottom:6px}
 .handbook img{display:block;max-width:100%;max-height:180px;cursor:zoom-in;margin:10px auto}
 .handbook dialog{width:min(650px,90vw);max-height:88vh;border:0;border-radius:12px;padding:20px;color:inherit}
 .handbook dialog.editor{background:white;color:#203349;width:min(1120px,95vw);max-width:95vw;box-sizing:border-box;max-height:94dvh;padding:20px 24px}
 .handbook .editor form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px}
 .handbook .editor form>strong,.handbook .editor form>footer,.handbook .editor form>p,.handbook .editor .category-field{grid-column:1/-1}
 .handbook .editor form>strong{font-size:19px}
 .handbook .editor form>label,.handbook .editor .attachments{margin:0;min-width:0;font-weight:600}
 .handbook .editor form>.category-field{display:flex;align-items:center;gap:16px;white-space:nowrap}
 .handbook .editor .category-field>*{max-width:440px;min-width:0;font-weight:400}
 .handbook .editor textarea{display:block;margin-top:6px;font-weight:400;resize:vertical;line-height:1.45}
 .handbook .editor footer{position:sticky;bottom:-20px;background:white;border-top:1px solid #dae2ea;justify-content:flex-end;padding:12px 0;margin:0}
 .handbook .editor form>p{margin:0;color:#b3261e}
 .handbook .editor form>p:empty{display:none}
 .handbook .editor .drop{display:block;width:100%;border:1px dashed #699abd;background:#f4f9fe;min-height:106px;margin-top:6px;font-weight:400}
 .handbook .attachments>div,.handbook article button{overflow-wrap:anywhere;max-width:100%}
 .handbook .attachments>div{font-weight:400}
 .handbook .attachments img{cursor:default;max-height:95px}
 @media(max-width:740px){.handbook .editor form{grid-template-columns:minmax(0,1fr)}.handbook dialog.editor{padding:14px}.handbook .editor footer{bottom:-14px}}
 .handbook dialog::backdrop{background:#10294388}
 .handbook label{display:block;margin:10px 0}
 .handbook footer{margin:12px 0 0}
 .handbook dialog.zoom{width:90vw}
 .handbook .zoom img{max-height:none;cursor:zoom-out}
 @media(max-width:760px){.handbook article{grid-template-columns:100%}.handbook article+article{margin-top:12px}}
 </style><header><input type="search" placeholder="搜尋分類、問題、回覆或內部說明" aria-label="搜尋說明書"><span role="status">讀取中…</span><button class="primary" disabled>＋ 新增說明</button></header><div class="entries"></div>`;
 const find=s=>root.querySelector(s),list=find('.entries'),search=find('input'),status=find('span');
 const col=collection(db,'omniplay'),rows=new Map();
 if(shared){
  shared.forEach((r,i)=>rows.set(i,r));
  find('header button').remove();
 }else try{
  const snaps=await getDocs(query(col,where(documentId(),'>=',prefix),where(documentId(),'<','handbook.')));
  snaps.forEach(s=>rows.set(s.id,s.data()));
 }catch{status.textContent='讀取失敗，請確認權限或重新整理';return}
 function add(parent,tag,value=''){
  const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;
 }
 function button(parent,label,fn){
  const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;
 }
 function content(box,value){
  box=add(box,'span');box.dataset.i18nIgnore='';
  for(const part of value.split(/(https?:\/\/[^\s，。]+)/gi)){
   if(/^https?:\/\//i.test(part)){
    const a=add(box,'a',part);a.href=part;a.target='_blank';a.rel='noopener noreferrer';
   }else box.append(part);
  }
 }
 function modal(){
  const d=add(root,'dialog');d.onclose=()=>d.remove();return d;
 }
 const partRef=(id,i)=>doc(col,'manualFile-'+id+'-'+i);
 function download(parent,info){
  const b=button(parent,'下載 '+info.name,async()=>{
   b.disabled=true;
   try{
    const parts=await Promise.all(Array.from({length:info.count},async(_,i)=>
     (await getDoc(partRef(info.id,i))).data().bytes.toUint8Array()));
    const blob=new Blob(parts,{type:'application/octet-stream'});
    if(blob.size!==info.size)throw Error();
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=info.name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   }catch{b.textContent='下載失敗，點此重試 '+info.name}
   finally{b.disabled=false}
  });
 }
 function render(){
  list.replaceChildren();
  const en=document.documentElement.lang.toLowerCase().startsWith('en');
  const label=en?'英文':'中文';
  if(shared)search.placeholder=en?'Search categories, questions or replies':'搜尋分類、問題或回覆';
  const term=search.value.trim().toLowerCase();
  let count=0,group;
  for(const [id,r] of [...rows].sort((a,b)=>a[1].group.localeCompare(b[1].group,'zh-TW')||a[1].created-b[1].created)){
   const promptText=en?r.questionEn:r.question,value=en?r.en:r.zh;
   if(shared&&!promptText?.trim()&&!value?.trim())continue;
   if(![r.group,promptText,value,shared?'':r.note].join(' ').toLowerCase().includes(term))continue;
   count++;
   if(group!==r.group){group=r.group;add(list,'h3',group).dataset.i18nIgnore=''}
   const item=add(list,'article'),q=add(item,'div'),answer=add(item,'div'),note=add(item,'div');
   add(q,'small',shared?(en?'Question / Scenario':'問題／情境'):label+'問題／情境');
   const question=add(q,'strong',promptText||(shared?'—':en?'No English question yet':'尚未填寫中文問題'));
   question.dataset.i18nIgnore='';question.style.display='block';
   if(!shared)button(add(q,'footer'),'編輯',()=>edit(id,r));
   if(value?.trim()){
    const box=add(answer,'div');add(box,'small',shared?(en?'Reply':'回覆'):label+'回覆');content(box,value);
    if(!shared||en)button(add(box,'footer'),'複製'+label,async e=>{
     const b=e.currentTarget;
     try{await navigator.clipboard.writeText(value);b.textContent='已複製'}catch{b.textContent='請手動複製'}
     setTimeout(()=>b.textContent='複製'+label,1600);
    });
   }else add(answer,'small',shared?'—':en?'No English reply yet':'尚未填寫中文回覆');
   if(shared){note.remove();if(innerWidth>760)item.style.gridTemplateColumns='36% 64%';continue}
   add(note,'small','內部說明 · 不會一併複製');content(note,r.note);
   if(r.attachment)download(add(note,"footer"),r.attachment);
   if(r.image){
    const img=add(note,'img');img.src=r.image;img.alt='操作參考圖';
    img.onclick=()=>{const d=modal();d.className='zoom';button(d,'關閉',()=>d.close());add(d,'img').src=r.image;d.lastChild.onclick=()=>d.close();d.showModal()};
   }
  }
  status.textContent=count+' 筆';
  if(!count)add(list,'p',term?'找不到符合的說明。':shared?'目前尚無說明。':'點選「＋ 新增說明」建立第一筆問答。');
 }
 function edit(id=prefix+crypto.randomUUID(),original){
  const d=modal(),form=add(d,'form'),fields={};
  d.className='editor';
  add(form,'strong',original?'編輯說明':'新增說明');
  const category=add(add(form,'label','分類'),'select');
  const groups=new Set(['OMNIPLAY',...Array.from(rows.values(),r=>r.group)]);
  for(const name of groups){const option=new Option(name,name);option.dataset.i18nIgnore='';category.add(option)}
  category.add(new Option('＋ 新增分類',''));
  category.value=original?.group??'OMNIPLAY';
  const newLabel=add(form,'label','新分類名稱'),newGroup=add(newLabel,'input');
  category.parentElement.className=newLabel.className="category-field";
  newGroup.maxLength=100;newLabel.style.display='none';
  category.onchange=()=>{
   newLabel.style.display=category.value?'none':'flex';
   if(!category.value)newGroup.focus();
  };
  for(const [key,label] of Object.entries({question:'中文問題／情境',questionEn:'英文問題／情境',zh:'中文回覆',en:'英文回覆',note:'內部說明'})){
   const el=fields[key]=add(add(form,'label',label),'textarea');
   el.value=original?.[key]??'';el.rows=key.startsWith('question')?2:4;
   el.maxLength=12000;
  }
  const area=add(form,'div','參考圖（可直接貼上）');
  area.className='attachments';
  const file=add(area,'input');file.type='file';file.hidden=true;file.multiple=true;
  const drop=button(area,'點選、拖曳或按 Ctrl+V 貼上圖片或檔案（1 張圖、1 個檔案，檔案限 5 MB）',()=>file.click());
  drop.className='drop';
  const preview=add(area,'div');
  let image=original?.image||'',attachment=original?.attachment||null,parts=[];
  function show(){
   preview.replaceChildren();
   if(image){
    const img=add(preview,'img');img.src=image;img.alt='參考圖';
    button(preview,'移除圖片',()=>{image='';show()});
   }
   if(attachment){
    if(parts.length)add(preview,'span',attachment.name);else download(preview,attachment);
    button(preview,'移除檔案',()=>{attachment=null;parts=[];show()});
   }
  }
  show();
  const error=add(form,'p'),bar=add(form,'footer');
  error.setAttribute('role','alert');
  button(bar,'取消',()=>d.close());
  if(original)button(bar,'刪除',()=>{if(confirm('確定刪除此筆說明？'))write(null)});
  const save=add(bar,'button','儲存');save.className='primary';save.type='submit';
  async function load(files){
   if(!files.length||save.disabled)return;
   save.disabled=drop.disabled=preview.inert=true;error.textContent='';
   try{
    const images=files.filter(f=>f.type.startsWith('image/'));
    const docs=files.filter(f=>!images.includes(f));
    if(images.length>1||docs.length>1)throw Error('每筆可放一張圖片及一個檔案。');
    const [pic]=images,[item]=docs;
    if(item&&(!item.size||item.size>5*1024*1024))throw Error('請選擇非空白且不超過 5 MB 的檔案。');
    if((pic&&image||item&&attachment)&&!confirm('要替換已選取的同類附件嗎？儲存後才會生效。'))return;
    let data=image;
    if(pic){
     const bitmap=await createImageBitmap(pic),canvas=document.createElement('canvas');
     const scale=Math.min(1,1920/Math.max(bitmap.width,bitmap.height));
     canvas.width=Math.max(1,bitmap.width*scale);canvas.height=Math.max(1,bitmap.height*scale);
     canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
     data=canvas.toDataURL('image/webp',.84);
     if(data.length>750000)throw Error('圖片過大，請換一張較小的圖片。');
    }
    if(item){
     const bytes=new Uint8Array(await item.arrayBuffer()),chunks=[];
     for(let i=0;i<bytes.length;i+=700000)chunks.push(Bytes.fromUint8Array(bytes.slice(i,i+700000)));
     parts=chunks;attachment={id:crypto.randomUUID(),name:item.name,count:parts.length,size:item.size};
    }
    image=data;show();
   }catch(e){error.textContent=e.name==='Error'?e.message:'無法讀取附件，請重新選擇。'}
   finally{save.disabled=drop.disabled=preview.inert=false}
  }
  file.onchange=()=>{load([...file.files]);file.value=''};
  d.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();load([...e.clipboardData.files])}};
  area.ondragover=e=>e.preventDefault();
  area.ondrop=e=>{e.preventDefault();load([...e.dataTransfer.files])};
  form.onsubmit=e=>{
   e.preventDefault();if(save.disabled)return;
   const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]));
   data.group=category.value||newGroup.value.trim();
   if(!data.group||!(data.question||data.questionEn)||!(data.zh||data.en)){error.textContent='請填寫分類，問題和回覆各至少填一種語言。';return}
   write({...data,image,attachment,created:original?.created??Date.now(),version:crypto.randomUUID()});
  };
  async function write(next){
   if(save.disabled)return;
   const ref=doc(col,id);
   d.oncancel=e=>e.preventDefault();form.inert=true;save.disabled=true;
   try{
    await runTransaction(db,async tx=>{
     const snap=await tx.get(ref);
     if(snap.exists()!==!!original||snap.data()?.version!==original?.version)throw Error('conflict');
     const old=original?.attachment;
     if(old&&old.id!==next?.attachment?.id){
      for(let i=0;i<old.count;i++)tx.delete(partRef(old.id,i));
     }
     if(next&&parts.length)parts.forEach((bytes,i)=>tx.set(partRef(next.attachment.id,i),{bytes}));
     if(next)tx.set(ref,next);else tx.delete(ref);
    });
    if(next)rows.set(id,next);else rows.delete(id);
    search.value='';render();d.close();root.dispatchEvent(new CustomEvent('handbook-saved',{bubbles:true}));
   }catch(e){error.textContent=e.message==='conflict'?'此筆已被其他人修改，請先複製文字再重新整理。':'儲存失敗，請確認連線與權限。'}
   finally{form.inert=false;save.disabled=false;d.oncancel=null}
  }
  d.showModal();
 }
 const languageObserver=new MutationObserver(()=>{
  if(!root.isConnected){languageObserver.disconnect();return}
  render();
 });
 languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 root.closest('dialog')?.addEventListener('close',()=>languageObserver.disconnect(),{once:true});
 search.oninput=render;if(!shared){find('header button').disabled=false;find('header button').onclick=()=>edit()}render();
}
