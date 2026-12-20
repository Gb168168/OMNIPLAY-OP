const PREVIEW_KEYS=['wsView','wsCategory','wsPage'];
const API_VIEW={wsView:'page',wsCategory:'cat_1793003007825_ylju99',wsPage:'page_1793005322799_je05mf'};

export function previewTarget(search,base){
 const input=new URLSearchParams(search),url=new URL('./',base);
 for(const key of PREVIEW_KEYS){const value=input.get(key);if(value)url.searchParams.set(key,value);}
 if(!url.searchParams.has('wsView'))for(const [key,value]of Object.entries(API_VIEW))url.searchParams.set(key,value);
 return url;
}

export function installMobilePreview(){
 if(!window.__omniplayCanEdit||window.self!==window.top||document.getElementById('mobilePreviewButton'))return;
 const menu=document.querySelector('.account-settings-menu');if(!menu)return;
 const button=document.createElement('button');button.type='button';button.id='mobilePreviewButton';button.className='secondary';
 const en=document.documentElement.lang.startsWith('en');button.textContent=en?'Mobile Preview':'手機預覽';
 button.onclick=()=>{const url=new URL('./mobile-preview.html',location.href);const current=new URL(location.href);for(const key of PREVIEW_KEYS){const value=current.searchParams.get(key);if(value)url.searchParams.set(key,value);}location.assign(url.href);};
 menu.append(button);
}

// CSS dimensions, not panel pixels. Duo uses Safari 27.1's small viewport (one tab).
const devices={
 Apple:{
  2026:[['iPhone 17e',390,844],['iPhone 18 Pro',402,874],['iPhone 18 Pro Max',440,956],['iPhone Duo · 外螢幕',382,580,'iPhone Duo · Cover'],['iPhone Duo · 內螢幕直向',669,867,'iPhone Duo · Inner portrait'],['iPhone Duo · 內螢幕橫向',951,585,'iPhone Duo · Inner landscape']],
  2025:[['iPhone 16e',390,844],['iPhone 17',402,874],['iPhone Air',420,912],['iPhone 17 Pro',402,874],['iPhone 17 Pro Max',440,956]],
  2024:[['iPhone 16',393,852],['iPhone 16 Plus',430,932],['iPhone 16 Pro',402,874],['iPhone 16 Pro Max',440,956]],
  2023:[['iPhone 15',393,852],['iPhone 15 Plus',430,932],['iPhone 15 Pro',393,852],['iPhone 15 Pro Max',430,932]],
  2022:[['iPhone SE（第 3 代）',375,667,'iPhone SE (3rd gen)'],['iPhone 14',390,844],['iPhone 14 Plus',428,926],['iPhone 14 Pro',393,852],['iPhone 14 Pro Max',430,932]]
 },
 Samsung:{
  2026:[['Galaxy S26',360,780],['Galaxy S26+',384,832],['Galaxy S26 Ultra',384,832]],
  2025:[['Galaxy S25',360,780],['Galaxy S25+',384,832],['Galaxy S25 Ultra',384,832],['Galaxy S25 Edge',384,832],['Galaxy S25 FE',384,832]],
  2024:[['Galaxy S24',360,780],['Galaxy S24+',384,832],['Galaxy S24 Ultra',384,832],['Galaxy S24 FE',384,832]],
  2023:[['Galaxy S23',360,780],['Galaxy S23+',384,833],['Galaxy S23 Ultra',384,824]],
  2022:[['Galaxy S22',360,780],['Galaxy S22+',384,833],['Galaxy S22 Ultra',384,824]]
 }
};
function installDevicePicker(size,en,fit){
 const brand=document.getElementById('previewBrand'),year=document.getElementById('previewYear');
 if(!brand||!year){size.onchange=fit;return;}
 const key='omniplay-preview-device-v1';
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
 if(Object.hasOwn(devices,saved.brand))brand.value=saved.brand;
 const years=()=>Object.keys(devices[brand.value]).sort().reverse();
 function select(){
  fit();
  try{localStorage.setItem(key,JSON.stringify({brand:brand.value,year:year.value,model:size.value}));}catch{}
 }
 function models(preferred){
  size.replaceChildren();
  for(const y of years()){
   if(year.value&&year.value!==y)continue;
   const group=document.createElement('optgroup');
   group.label=en?y:y+' 年';
   for(const [name,w,h,english] of devices[brand.value][y]){
    const option=new Option(en&&english?english:name,name);
    option.dataset.size=w+'x'+h;
    group.append(option);
   }
   size.append(group);
  }
  size.value=preferred||'';
  if(size.selectedIndex<0)size.selectedIndex=0;
  select();
 }
 function populate(y,preferred){
  year.replaceChildren(new Option(en?'All':'全部',''),...years().map(n=>new Option(en?n:n+' 年',n)));
  year.value=years().includes(y)?y:'';
  models(preferred);
 }
 brand.onchange=()=>populate(year.value);
 year.onchange=()=>models(size.value);
 size.onchange=select;
 populate(saved.year,saved.model);
}

export function startMobilePreview(){
 const frame=document.getElementById('mobilePreviewFrame');if(!frame)return;
 const target=previewTarget(location.search,location.href),size=document.getElementById('previewSize'),phone=document.getElementById('previewPhone'),space=document.getElementById('previewPhoneSpace'),dimensions=document.getElementById('previewDimensions'),status=document.getElementById('previewStatus');
 document.getElementById('previewOpen').href=target.href;
 const fit=()=>{const [width,height]=(size.selectedOptions[0]?.dataset.size||size.value).split('x').map(Number),scale=Math.min(1,Math.max(1,document.documentElement.clientWidth-40)/(width+12));phone.style.width=(width+12)+'px';phone.style.height=(height+12)+'px';phone.style.transform='scale('+scale+')';space.style.width=(width+12)*scale+'px';space.style.height=(height+12)*scale+'px';dimensions.textContent=width+' × '+height;};
 const en=localStorage.getItem('omniplay-customer-language')==='en';
 if(en){document.documentElement.lang='en';document.title='Mobile Preview | OMNIPLAY';document.querySelectorAll('[data-en]').forEach(node=>node.textContent=node.dataset.en);frame.title='OMNIPLAY Mobile Preview';}
 installDevicePicker(size,en,fit);window.addEventListener('resize',fit);fit();
 frame.addEventListener('load',()=>{status.textContent=en?'Live site · uses your existing login':'即時網站 · 使用現有登入狀態';});
 document.getElementById('previewReload').onclick=()=>{status.textContent=en?'Reloading…':'重新載入中…';frame.contentWindow.location.reload();};
 status.textContent=en?'Loading…':'載入中…';frame.src=target.href;
}

if(document.getElementById('mobilePreviewFrame'))startMobilePreview();
