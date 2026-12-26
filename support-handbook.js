import {collection,doc,query,where,documentId,getDocs,runTransaction} from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';

const prefix='handbook-';
export async function mountHandbook(host,db){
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
 .handbook dialog::backdrop{background:#10294388}
 .handbook label{display:block;margin:10px 0}
 .handbook footer{margin:12px 0 0}
 .handbook dialog.zoom{width:90vw}
 .handbook .zoom img{max-height:none;cursor:zoom-out}
 @media(max-width:760px){.handbook article{grid-template-columns:100%}.handbook article+article{margin-top:12px}}
 </style><header><input type="search" placeholder="搜尋分類、問題、回覆或內部說明" aria-label="搜尋說明書"><span role="status">讀取中…</span><button class="primary" disabled>＋ 新增說明</button></header><div class="entries"></div>`;
 const find=s=>root.querySelector(s),list=find('.entries'),search=find('input'),status=find('span');
 const col=collection(db,'omniplay'),rows=new Map();
 try{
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
  for(const part of value.split(/(https?:\/\/[^\s，。]+)/gi)){
   if(/^https?:\/\//i.test(part)){
    const a=add(box,'a',part);a.href=part;a.target='_blank';a.rel='noopener noreferrer';
   }else box.append(part);
  }
 }
 function modal(){
  const d=add(root,'dialog');d.onclose=()=>d.remove();return d;
 }
 function render(){
  list.replaceChildren();
  const term=search.value.trim().toLowerCase();
  let count=0,group;
  for(const [id,r] of [...rows].sort((a,b)=>a[1].group.localeCompare(b[1].group,'zh-TW')||a[1].created-b[1].created)){
   if(![r.group,r.question,r.questionEn,r.zh,r.en,r.note].join(' ').toLowerCase().includes(term))continue;
   count++;
   if(group!==r.group){group=r.group;add(list,'h3',group)}
   const item=add(list,'article'),q=add(item,'div'),answer=add(item,'div'),note=add(item,'div');
   for(const [title,value] of [['中文問題／情境',r.question],['英文問題／情境',r.questionEn]])if(value){
    add(q,'small',title);add(q,'strong',value).style.display='block';
   }
   button(add(q,'footer'),'編輯',()=>edit(id,r));
   for(const [label,value] of [['中文',r.zh],['英文',r.en]])if(value){
    const box=add(answer,'div');add(box,'small',label+'回覆');content(box,value);
    button(add(box,'footer'),'複製'+label,async e=>{
     const b=e.currentTarget;
     try{await navigator.clipboard.writeText(value);b.textContent='已複製'}catch{b.textContent='請手動複製'}
     setTimeout(()=>b.textContent='複製'+label,1600);
    });
   }
   add(note,'small','內部說明 · 不會一併複製');content(note,r.note);
   if(r.image){
    const img=add(note,'img');img.src=r.image;img.alt='操作參考圖';
    img.onclick=()=>{const d=modal();d.className='zoom';button(d,'關閉',()=>d.close());add(d,'img').src=r.image;d.lastChild.onclick=()=>d.close();d.showModal()};
   }
  }
  status.textContent=count+' 筆';
  if(!count)add(list,'p',term?'找不到符合的說明。':'點選「＋ 新增說明」建立第一筆問答。');
 }
 function edit(id=prefix+crypto.randomUUID(),original){
  const d=modal(),form=add(d,'form'),fields={};
  add(form,'strong',original?'編輯說明':'新增說明');
  const category=add(add(form,'label','分類'),'select');
  const groups=new Set(['OMNIPLAY',...Array.from(rows.values(),r=>r.group)]);
  for(const name of groups)category.add(new Option(name,name));
  category.add(new Option('＋ 新增分類',''));
  category.value=original?.group??'OMNIPLAY';
  const newLabel=add(form,'label','新分類名稱'),newGroup=add(newLabel,'input');
  newGroup.maxLength=100;newLabel.style.display='none';
  category.onchange=()=>{
   newLabel.style.display=category.value?'none':'block';
   if(!category.value)newGroup.focus();
  };
  for(const [key,label] of Object.entries({question:'中文問題／情境',questionEn:'英文問題／情境',zh:'中文回覆',en:'英文回覆',note:'內部說明'})){
   const el=fields[key]=add(add(form,'label',label),'textarea');
   el.value=original?.[key]??'';el.rows=key.startsWith('question')?2:4;
   el.maxLength=12000;
  }
  const file=add(add(form,'label','參考圖（可直接貼上）'),'input'),preview=add(form,'img');
  file.type='file';file.accept='image/*';
  let image=original?.image||'';
  function show(){preview.hidden=!image;preview.style.display=image?'block':'none';if(image)preview.src=image}
  show();
  button(form,'移除圖片',()=>{image='';file.value='';show()});
  const error=add(form,'p'),bar=add(form,'footer');
  error.setAttribute('role','alert');
  button(bar,'取消',()=>d.close());
  if(original)button(bar,'刪除',()=>{if(confirm('確定刪除此筆說明？'))write(null)});
  const save=add(bar,'button','儲存');save.className='primary';save.type='submit';
  async function load(file){
   if(!file||save.disabled)return;
   save.disabled=true;error.textContent='';
   try{
    const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
    const scale=Math.min(1,1920/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,bitmap.width*scale);canvas.height=Math.max(1,bitmap.height*scale);
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
    const data=canvas.toDataURL('image/webp',.84);
    if(data.length>750000)throw Error();
    image=data;show();
   }catch{error.textContent='圖片無法讀取或過大，請換一張較小的圖片。'}finally{save.disabled=false}
  }
  file.onchange=()=>load(file.files[0]);
  d.onpaste=e=>{const f=Array.from(e.clipboardData.files).find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();load(f)}};
  form.onsubmit=e=>{
   e.preventDefault();if(save.disabled)return;
   const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]));
   data.group=category.value||newGroup.value.trim();
   if(!data.group||!(data.question||data.questionEn)||!(data.zh||data.en)){error.textContent='請填寫分類，問題和回覆各至少填一種語言。';return}
   write({...data,image,created:original?.created??Date.now(),version:crypto.randomUUID()});
  };
  async function write(next){
   if(save.disabled)return;
   const ref=doc(col,id);
   d.oncancel=e=>e.preventDefault();form.inert=true;save.disabled=true;
   try{
    await runTransaction(db,async tx=>{
     const snap=await tx.get(ref);
     if(snap.exists()!==!!original||snap.data()?.version!==original?.version)throw Error('conflict');
     if(next)tx.set(ref,next);else tx.delete(ref);
    });
    if(next)rows.set(id,next);else rows.delete(id);
    search.value='';render();d.close();
   }catch(e){error.textContent=e.message==='conflict'?'此筆已被其他人修改，請先複製文字再重新整理。':'儲存失敗，請確認連線與權限。'}
   finally{form.inert=false;save.disabled=false;d.oncancel=null}
  }
  d.showModal();
 }
 search.oninput=render;find('header button').disabled=false;find('header button').onclick=()=>edit();render();
}
