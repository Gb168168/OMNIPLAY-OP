import {orderSections,orderGameSections,openDirectorySort} from './platform-directory-sort.js?v=game-order-1';
import { mountSupportRoleField } from './member-role-preview.js?v=columns-1';
import {installMobilePreview} from './mobile-preview.js?v=20261027-mobile-preview-1';
import {installGameSourceUpdates} from './game-source-updates.js?v=20261027-review-actions-1';
import { renderApiManualPage } from './api-manual.js?v=20261030-faq-polish-1';
import { installReleaseNotifications } from './release-notifications.js?v=audit-titles-1';
import { ensureGameInformationPage, renderGameInformationPage } from './game-information.js?v=source-cell-colors';
import { gameListRows, preferredGameRows } from './game-list-source.js?v=20261020-pagcor-1';
import { isInternalReferenceCategory, ensureCustomerOpPage, platformVisible } from './member-model.js?v=20261026-api-entry-editor-1';
import { getDoc, setDoc, saveGroupPermissions, getCustomerGameCatalog, syncMembersAndViews } from './member-access.js?v=group-category-grant';
import { jackpotLabels, gameInformationJackpotValues, storedAsset, downloadAsset, uniqueGames, openGameAssetsFromRecords } from './op-game-form.js?v=20261027-review-actions-1';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js';

import{getFirestore,doc,onSnapshot,runTransaction,serverTimestamp}from'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';

const cfg={apiKey:'AIzaSyB02CLJIYLJgQ2LkMVgYomObyl1kQC84eI',authDomain:'omniplay-op.firebaseapp.com',projectId:'omniplay-op',storageBucket:'omniplay-op.firebasestorage.app',messagingSenderId:'742295844045',appId:'1:742295844045:web:8399ae7bdb21c6a9d12584'};

const fb=initializeApp(cfg),db=getFirestore(fb),ref=doc(db,'omniplay','workspace'),sheetRef=id=>doc(db,'omniplay',`sheet-${String(id)}`),sheetChunkRef=(id,index)=>doc(db,'omniplay',`sheet-${String(id)}-chunk-${index}`),$=s=>document.querySelector(s),KEY='omniplay-workspace-v3',VIEW_KEY='omniplay-active-view-v1';

const CUSTOMER_OPTION_VERSION=4,DEFAULT_CUSTOMER_TYPES=['一般平台','IR平台'],DEFAULT_CUSTOMER_PROGRESS=['測試環境對接中','正式環境對接中','正式上線','已暫停','已終止'],DEFAULT_COMM_APPS=['Telegram','Teams'];
const GAME_LIST_HEADERS=['GAME ID','GAME VERSION','LIST OF GAMES','MANUFACTURER','DENOMINATION','GAME TYPE','NO. OF LINES','BET (PHP) MINIMUM','BET (PHP) MAXIMUM','MAX PRIZE (PHP)','MAX PRIZE MULTIPLIER','PROGRESSIVE JACKPOT GROUP','JACKPOT RANGE MIN (PHP)','JACKPOT RANGE MAX (PHP)','JACKPOT RTP RESERVE %','JACKPOT RTP INCREMENT %','TOTAL JACKPOT RTP %','BASE GAME RTP %','TOTAL PAYOUT % (THEORETICAL)'];
const OP_GAME_HEADERS=['Game ID','中文遊戲名稱 / Game Name (Mandarin)','英文遊戲名稱 / Game Name (English)','Game Status','Release Date','Pagcor Approval','Free Spin','Game Version','Manufacturer','Denomination','Game Type','No. of Lines','Bet (PHP) Minimum','Bet (PHP) Maximum','Max Prize (PHP)','Max Prize Multiplier','Progressive Jackpot Group','Jackpot Range Min (PHP)','Jackpot Range Max (PHP)','Jackpot RTP Reserve %','Jackpot RTP Increment %','Total Jackpot RTP %','Base Game RTP %','Total Payout % (Theoretical)'];
const PLATFORM_IMPORT_VERSION=3,IMPORTED_PLATFORMS=[
 [
  "789BINGO",
  "BGS",
  "一般平台",
  "正式上線",
  "2026-08-24",
  ""
 ],
 [
  "789BINGO",
  "GMS",
  "一般平台",
  "正式上線",
  "2026-10-28",
  ""
 ],
 [
  "789BINGO",
  "GMS2",
  "一般平台",
  "正式上線",
  "2026-10-28",
  ""
 ],
 [
  "789PLAY",
  "PLS",
  "一般平台",
  "正式上線",
  "2026-08-24",
  ""
 ],
 [
  "Arenaplus",
  "APS1",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "ArionPlay",
  "PWAPT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  "Philweb旗下平台：Hann分支 (原PWAP)"
 ],
 [
  "ArionPlay",
  "YOYOT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  "Philweb旗下平台：Hann分支 (原PWAP)"
 ],
 [
  "BigBunny",
  "PWBBT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  "Philweb旗下平台：Hann分支 (原PWBB)"
 ],
 [
  "BigBunny",
  "VIVOT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  "Philweb旗下平台：Hann分支 (原PWBB)"
 ],
 [
  "BingoPlus",
  "BPS1",
  "一般平台",
  "正式上線",
  "2026-04-01",
  ""
 ],
 [
  "BingoPlus",
  "BPS2",
  "一般平台",
  "測試環境對接中",
  "",
  "GLI環境，僅有測試環境，不會BPS2正式環境"
 ],
 [
  "Casino Filipino Online",
  "CFOS",
  "IR平台",
  "正式環境對接中",
  "",
  ""
 ],
 [
  "Casino Plus",
  "CPS1",
  "IR平台",
  "正式上線",
  "2026-03-25",
  ""
 ],
 [
  "Casino Plus",
  "CPS2",
  "IR平台",
  "正式上線",
  "2026-03-25",
  "檢查用途"
 ],
 [
  "Casino Plus",
  "CPS3",
  "IR平台",
  "測試環境對接中",
  "",
  "CPS3不會有正式環境"
 ],
 [
  "Casino Plus",
  "CPS4",
  "IR平台",
  "測試環境對接中",
  "",
  "CPS4不會有正式環境"
 ],
 [
  "Casino Plus",
  "CPS5",
  "IR平台",
  "正式上線",
  "2026-05-04",
  ""
 ],
 [
  "DF",
  "DFS1",
  "一般平台",
  "已終止",
  "2026-03-20",
  ""
 ],
 [
  "DF",
  "DFS2",
  "一般平台",
  "已終止",
  "2026-03-20",
  ""
 ],
 [
  "Digitalwin",
  "DGWS",
  "一般平台",
  "正式環境對接中",
  "",
  ""
 ],
 [
  "Endless Motion",
  "OPXS",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "FBM",
  "FBMS",
  "一般平台",
  "正式上線",
  "2026-05-01",
  "Philweb旗下平台"
 ],
 [
  "FBM",
  "MBF2S",
  "一般平台",
  "正式環境對接中",
  "",
  "Philweb旗下平台"
 ],
 [
  "FBM",
  "FB2S",
  "一般平台",
  "測試環境對接中",
  "",
  "Philweb旗下平台"
 ],
 [
  "Filbet",
  "FBTS",
  "一般平台",
  "正式上線",
  "2025-11-10",
  ""
 ],
 [
  "Filbet",
  "FBTS2",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "Filbet",
  "FBTS3",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "Filbet",
  "FBTS4",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "Funalomax",
  "FMS",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "H&H",
  "LLS",
  "IR平台",
  "正式環境對接中",
  "",
  ""
 ],
 [
  "Hann",
  "HNT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  ""
 ],
 [
  "Hann",
  "HNS",
  "一般平台",
  "正式環境對接中",
  "",
  ""
 ],
 [
  "IGO-NP",
  "IGNS",
  "IR平台",
  "正式環境對接中",
  "",
  ""
 ],
 [
  "Juan365",
  "",
  "一般平台",
  "",
  "",
  ""
 ],
 [
  "Lakiwin (OCMS)",
  "OCS",
  "一般平台",
  "正式上線",
  "",
  ""
 ],
 [
  "LuckyWorld",
  "LWS",
  "IR平台",
  "正式環境對接中",
  "",
  ""
 ],
 [
  "Megaperya",
  "MGS",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "Newport (Playtech)",
  "",
  "IR平台",
  "",
  "",
  ""
 ],
 [
  "NinoGaming",
  "PWNNT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  "Philweb旗下平台：Hann分支 (原PWNN)"
 ],
 [
  "NinoGaming",
  "LORAT",
  "一般平台",
  "正式上線",
  "2026-05-12",
  "Philweb旗下平台：Hann分支 (原PWNN)"
 ],
 [
  "Nustar",
  "NSS",
  "一般平台",
  "正式上線",
  "2026-02-10",
  "Philweb旗下平台"
 ],
 [
  "Nustar",
  "NSS2",
  "一般平台",
  "正式上線",
  "2026-04-24",
  "Philweb旗下平台"
 ],
 [
  "Okada",
  "OKDT",
  "IR平台",
  "正式上線",
  "2026-02-12",
  ""
 ],
 [
  "OKADAPLAY",
  "OKPS",
  "一般平台",
  "正式上線",
  "2026-05-01",
  "Philweb旗下平台"
 ],
 [
  "OKBet",
  "OKBT",
  "一般平台",
  "已終止",
  "2025-09-15",
  "Okbet 轉帳錢包"
 ],
 [
  "OKBet",
  "OKBS",
  "一般平台",
  "正式上線",
  "2026-10-29",
  "Okbet 單一錢包"
 ],
 [
  "Okfun / Okcard / 123Go",
  "GSPHT",
  "一般平台",
  "正式上線",
  "2025-11-11",
  "Okcard和Okfun暫停營運；123Go上線"
 ],
 [
  "Philweb",
  "EGCT",
  "一般平台",
  "已終止",
  "",
  ""
 ],
 [
  "Pin77",
  "PNS",
  "一般平台",
  "測試環境對接中",
  "",
  ""
 ],
 [
  "Playtime",
  "PTS",
  "一般平台",
  "正式上線",
  "2026-02-12",
  "Philweb旗下平台"
 ],
 [
  "Playtime",
  "PTS2",
  "一般平台",
  "正式上線",
  "2026-04-01",
  "Philweb旗下平台"
 ],
 [
  "PWNWR",
  "PWNWRS",
  "一般平台",
  "正式上線",
  "2026-07-14",
  "Philweb旗下平台"
 ],
 [
  "PWNWR",
  "PWN2S",
  "",
  "",
  "",
  "Philweb旗下平台"
 ],
 [
  "S5",
  "NTS",
  "",
  "",
  "",
  ""
 ],
 [
  "Sayaking",
  "SYKS",
  "",
  "",
  "",
  ""
 ],
 [
  "SG8",
  "SGS",
  "",
  "",
  "",
  ""
 ],
 [
  "Solaire",
  "SLS",
  "",
  "",
  "",
  ""
 ],
 [
  "TGXI",
  "TXS",
  "",
  "",
  "",
  ""
 ]
];
const state={categories:[],customerGroups:[],customers:[],customerTypeOptions:[...DEFAULT_CUSTOMER_TYPES],customerProgressOptions:[...DEFAULT_CUSTOMER_PROGRESS],customerCommAppOptions:[...DEFAULT_COMM_APPS],customerOptionVersion:0,platformImportVersion:0,activeCategoryId:null,activePageId:null};
let currentUniver=null,timer=null,sheetSaveTimer=null,cloud=false,editingCustomerId=null,saveQueue=Promise.resolve();
const PLATFORM_LIST_PERMISSION='system_all_platforms';

async function openNotificationGame(gameId){
 const admin=!!window.__omniplaySession?.canEdit;
 let rows,data;
 if(admin){const snapshots=await Promise.all([getDoc(doc(db,'omniplay','game-list-online-page')),getDoc(doc(db,'omniplay','op-game-form-records'))]);rows=snapshots[0].data()||{};data=snapshots[1].data()||{};}
 else{data=await getCustomerGameCatalog(db);rows=data;}
 const game=uniqueGames(gameListRows(rows)).find(game=>game.id===String(gameId));
 if(!game)throw new Error('此遊戲不存在或目前帳號沒有查看權限 / Game unavailable or access denied');
 openGameAssetsFromRecords(game,state,()=>{save();renderNav()},data,!admin);
}
function isAdminWorkspaceView(){if(window.__omniplaySession)return !!window.__omniplayCanEdit;const params=new URLSearchParams(location.search);if(params.get('view')==='customer'||params.has('customer'))return false;try{if(localStorage.getItem('omniplay-customer-session')||sessionStorage.getItem('omniplay-customer-session'))return false}catch{}return true}
function isSupportGroup(group){return String(group?.name||'').trim().toLowerCase()==='omniplay support'}
function platformGameGroups(){
 return state.customerGroups.filter(group=>!isSupportGroup(group));
}
function validPlatformGroup(id){
 return id===''||platformGameGroups().some(group=>String(group.id)===id);
}
function fillPlatformGroups(select,id){
 const selected=String(id||'');
 const options=[new Option('未設定',''),...platformGameGroups().map(g=>new Option(g.name,g.id))];
 if(!validPlatformGroup(selected)){
  const placeholder=new Option('請重新選擇客戶群組','');
  placeholder.disabled=true;
  options.unshift(placeholder);
 }
 select.replaceChildren(...options);
 if(options[0].disabled)select.selectedIndex=0;
 else select.value=selected;
}
function rejectStaffGroupName(name){
 if(!isSupportGroup({name}))return false;
 alert('員工群組不能用作客戶的 Game List 權限群組。');
 return true;
}
function isInternalGroup(group){return['OMNIPLAY Support'].includes(String(group?.name||'').trim())}
function canAccessPlatformList(){
 const session=window.__omniplaySession;
 if(session?.superAdmin)return true;
 const group=state.customerGroups.find(item=>item.id===session?.groupId);
 return !!(group?.name?.trim()==='OMNIPLAY Support' && group.allowedPages?.includes(PLATFORM_LIST_PERMISSION));
}
function readSavedView(){try{const url=new URL(location.href),mode=url.searchParams.get('wsView'),categoryId=url.searchParams.get('wsCategory'),pageId=url.searchParams.get('wsPage');if(mode)return{mode,categoryId,pageId};return JSON.parse(sessionStorage.getItem(VIEW_KEY)||localStorage.getItem(VIEW_KEY)||'null')}catch{return null}}
function rememberView(mode='page'){const view={mode,categoryId:state.activeCategoryId,pageId:state.activePageId};try{const value=JSON.stringify(view);localStorage.setItem(VIEW_KEY,value);sessionStorage.setItem(VIEW_KEY,value);const url=new URL(location.href);url.searchParams.set('wsView',mode);view.categoryId?url.searchParams.set('wsCategory',view.categoryId):url.searchParams.delete('wsCategory');view.pageId?url.searchParams.set('wsPage',view.pageId):url.searchParams.delete('wsPage');history.replaceState(history.state,'',url)}catch{}}
const GROUP_PERMISSION_DEFAULT_VERSION=3;function isVisibleGroupPermissionPage(category,page){return!page.redirectPageId&&!isInternalReferenceCategory(category)&&!isLegacyGameAssetPage(category,page)&&!(isCustomerResourceCategory(category)&&!customerResourceSection(page)&&page.type==='files'&&/^game list$/i.test(String(page.name||'').trim()))}function isDefaultGroupPermissionPage(category,page){if(!isVisibleGroupPermissionPage(category,page))return false;
 if(isCustomerResourceCategory(category))return !!customerResourceSection(page)||CUSTOMER_SECTIONS.some(section=>section.match(page));
 const manual=[category.name,category.displayName].some(name=>String(name||'').trim()==='操作手冊');
 return manual && [page.name,page.displayName].some(name=>/^(AGENT|API|API 文件與附加說明)$/i.test(String(name||'').trim()));
}function workspacePageIds(){return(state.categories||[]).flatMap(category=>(category.pages||[]).filter(page=>isVisibleGroupPermissionPage(category,page)).map(page=>page.id))}function defaultGroupPageIds(){return(state.categories||[]).flatMap(category=>(category.pages||[]).filter(page=>isDefaultGroupPermissionPage(category,page)).map(page=>page.id))}function newCustomerGroup(name){
 const system=name.trim()==='OMNIPLAY Support'?[PLATFORM_LIST_PERMISSION]:[];
 return {id:uid('grp'),name,allowedPages:[...defaultGroupPageIds(),...system],pageOrder:[...workspacePageIds(),...system],permissionMode:'all',permissionDefaultsVersion:GROUP_PERMISSION_DEFAULT_VERSION};
}
function initializeGroupPermissions(){
 const pages=workspacePageIds(),defaults=defaultGroupPageIds();
 for(const group of state.customerGroups||[]){
   const system=group.name.trim()==='OMNIPLAY Support'?[PLATFORM_LIST_PERMISSION]:[];
   const order=[...pages,...system],allowed=group.allowedPages||[];
   const migrating=group.permissionDefaultsVersion!==GROUP_PERMISSION_DEFAULT_VERSION;
   if(migrating){
     group.allowedPages=[...new Set([...allowed.filter(id=>order.includes(id)),...defaults,...system])];
     group.permissionsUpdatedAt=new Date().toISOString();
     group.permissionDefaultsVersion=GROUP_PERMISSION_DEFAULT_VERSION;
   }else group.allowedPages=group.permissionMode==='all'?[...defaults,...system]:allowed.filter(id=>order.includes(id));
   group.pageOrder=order;
 }
}

const uid=(p='id')=>`${p}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,esc=(s='')=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot',"'":'&#39;'}[m])),cat=()=>state.categories.find(x=>x.id===state.activeCategoryId),page=()=>cat()?.pages?.find(x=>x.id===state.activePageId),icon=t=>({sheet:'📊',files:'📄',photos:'🖼️',videos:'🎬'})[t]||'📄';

const SHEET_CHUNK_SIZE=240000;
const sheetContentSignatures=new Map(),sheetWriteQueues=new Map();
let savedWorkspaceSignature=null;
function firebaseError(e){return String(e?.message||e?.code||'未知錯誤').replace(/^FirebaseError:\s*/,'').slice(0,100)}
function cleanSnapshot(snapshot){try{return JSON.parse(JSON.stringify(snapshot))}catch(e){console.warn('clean sheet snapshot',e);return null}}
async function readStoredSheet(page){const stored=await getDoc(sheetRef(page.id));if(!stored.exists())return null;const data=stored.data()||{};if(data.format==='json-chunks-v1'&&Number(data.chunkCount)>0){const pieces=await Promise.all(Array.from({length:Number(data.chunkCount)},async(_,i)=>{const part=await getDoc(sheetChunkRef(page.id,i));if(!part.exists()||typeof part.data()?.data!=='string')throw new Error(`缺少試算表分段 ${i+1}/${data.chunkCount}`);return part.data().data}));return JSON.parse(pieces.join(''))}if(typeof data.snapshotJson==='string')return JSON.parse(data.snapshotJson);return data.snapshot||null}
async function hydrateSheetSnapshots(){for(const category of state.categories||[]){for(const page of category.pages||[]){if(page.type!=='sheet'||!page.id)continue;try{const snapshot=await readStoredSheet(page);if(snapshot){page.snapshot=snapshot;sheetContentSignatures.set(page.id,JSON.stringify(snapshot))}else if(page.snapshot)await persistSheetSnapshot(page,page.snapshot)}catch(e){console.warn('load sheet snapshot',page.id,e);$('#cloudStatus').textContent=`⚠️ 讀取失敗：${firebaseError(e)}`}}}}
async function persistSheetSnapshot(page,snapshot=page?.snapshot){
 if(!window.__omniplayCanEdit||!page?.id||!snapshot)return false;
 const clean=cleanSnapshot(snapshot);if(!clean)return false;const json=JSON.stringify(clean);
 const previous=sheetWriteQueues.get(page.id)||Promise.resolve();
 const pending=previous.catch(()=>{}).then(async()=>{
  if(sheetContentSignatures.get(page.id)===json){page.snapshot=clean;return false}
  const chunks=[];for(let i=0;i<json.length;i+=SHEET_CHUNK_SIZE)chunks.push(json.slice(i,i+SHEET_CHUNK_SIZE));
  const updatedAt=new Date().toISOString();
  await Promise.all(chunks.map((data,index)=>setDoc(sheetChunkRef(page.id,index),{data,index,updatedAt})));
  await setDoc(sheetRef(page.id),{format:'json-chunks-v1',chunkCount:chunks.length,updatedAt});
  sheetContentSignatures.set(page.id,json);page.snapshot=clean;return true;
 });sheetWriteQueues.set(page.id,pending);return pending;
}

function isLegacyGameAssetPage(category,page){return String(category?.name||'').trim()==='OMNIPLAY遊戲_客戶參考文件'&&String(page?.name||'').trim().toLowerCase()!=='game asset'&&/^\d{5,}[_\s-]/.test(String(page?.name||'').trim())}
function migrateGameAssetPages(){
 const category=(state.categories||[]).find(item=>String(item.name||'').trim()==='OMNIPLAY遊戲_客戶參考文件');if(!category)return false;
 const pages=category.pages||[],root=pages.find(page=>page.id==='page_1791531414882_0blcjj')||pages.find(page=>page.resourceSection==='Game Assets'||/^game assets$/i.test(String(page.name||'').trim()))||pages.find(page=>/^game asset$/i.test(String(page.name||'').trim()));
 if(!root)return false;let changed=false;root.files||=[];root.folders||=[];
 const merge=(target,source)=>{target.files||=[];target.folders||=[];for(const file of source.files||[])if(!target.files.some(item=>item.id===file.id))target.files.push(file);for(const folder of source.folders||[]){const existing=target.folders.find(item=>item.id===folder.id);if(existing)merge(existing,folder);else target.folders.push(folder)}};
 for(const source of pages){if(source===root||source.redirectPageId||!/^game asset$/i.test(String(source.name||'').trim()))continue;
  merge(root,source);root.legacyAssetPageIds=[...new Set([...(root.legacyAssetPageIds||[]),source.id,...(source.legacyAssetPageIds||[])])];source.files=[];source.folders=[];source.redirectPageId=root.id;changed=true;
 }
 if(changed){root.resourceSection='Game Assets';root.gameAssetRoot=true;if(pages.some(page=>page.id===state.activePageId&&page.redirectPageId===root.id))state.activePageId=root.id}
 return changed;
}
function workspaceDataSignature(){const data=payload();delete data.updatedAt;return JSON.stringify(data)}
let pendingGameSourceFocus=null;
async function openSourceUpdateGame(id,destination='information'){const isTarget=p=>destination==='game-list'?p.type==='sheet'&&p.name==='OP GAME':p.gameInformation;const category=state.categories.find(c=>isInternalReferenceCategory(c)&&(c.pages||[]).some(isTarget)),target=category?.pages.find(isTarget);if(!target)throw Error(destination==='game-list'?'找不到內部參考的 Game List 頁面':'找不到內部參考的遊戲資訊頁面');resourcePreviewGroup='';resourcePreviewPlatform='';pendingGameSourceFocus={id};state.activeCategoryId=category.id;state.activePageId=target.id;renderNav();await renderPage();}
let customerPermissionsUnsubscribe=null;
function watchCustomerPermissions(){
 const session=window.__omniplaySession;if(!session||session.canEdit||session.superAdmin||!session.groupId||customerPermissionsUnsubscribe)return;
 let previous='';
 customerPermissionsUnsubscribe=onSnapshot(doc(db,'omniplay-group-views',session.groupId),async snapshot=>{
  if(!snapshot.exists())return;const data=snapshot.data(),signature=JSON.stringify({...data,releaseNotifications:undefined});if(signature===previous)return;previous=signature;
  if(data.enabled===false){state.categories=[];renderNav();$('#workspace').classList.add('hidden');$('#emptyState').classList.remove('hidden');$('#emptyState').innerHTML='<div><h2>此群組權限已停用</h2><p>請聯絡管理員。</p></div>';return}
  const oldPage=state.activePageId;const snapshots=new Map(state.categories.flatMap(category=>category.pages||[]).filter(page=>page.snapshot).map(page=>[page.id,page.snapshot]));for(const category of data.categories||[])for(const page of category.pages||[])if(data.documentRevision===state.documentRevision&&snapshots.has(page.id))page.snapshot=snapshots.get(page.id);Object.assign(state,data);if(signature!==previous)return;const entries=customerNavigationPages(),selected=entries.find(entry=>entry.page?.id===oldPage)||entries.find(entry=>entry.page);state.activeCategoryId=selected?.category?.id||null;state.activePageId=selected?.page?.id||null;renderNav();renderPage();$('#cloudStatus').textContent=data.permissionsUpdatedAt?'☁️ 權限同步時間：'+new Date(data.permissionsUpdatedAt).toLocaleTimeString('zh-TW'):'☁️ 客戶資料已載入';
 },error=>{$('#cloudStatus').textContent='⚠️ 權限即時更新失敗：'+firebaseError(error)});
}
function workspaceRead(promise){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('雲端工作區讀取逾時')),15000);promise.then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)})})}
const opListName='OMNIPLAY';
const opListKey=name=>String(name||'').toLowerCase().replace(/\s+/g,'');
const opListPlatforms=new Set([
 'Lakiwin (OCMS)','S5','Filbet','Digitalwin','Okada','Solaire','Casino Filipino','Casino Filipino Online',
 'Newport','Newport (Playtech)','DF','Pin77','LuckyWorld','IGO-NP','H&H','Juan365','Arena Plus',
 'Funalomax','789Bingo','789Play','Endless Motion','Megaperya','Sayaking','JLCS','123Go'
].map(opListKey));
function seedOpList(){
 if(state.opListSeeded===3||!window.__omniplaySession?.superAdmin||!window.__omniplayCanEdit)return;
 const groups=state.customerGroups;
 let group=groups.find(g=>g.name.trim()===opListName);
 const temporary=groups.find(g=>g.name.trim()==='OMNIPLAY (GAME LIST)');
 if(!group&&temporary){
  group=temporary;
  group.name=opListName;
 }else if(!group){
  group=newCustomerGroup(opListName);
  groups.push(group);
 }
 for(const row of state.customers){
  if((temporary&&row.groupId===temporary.id)||(!row.groupId&&opListPlatforms.has(opListKey(row.name))))row.groupId=group.id;
 }
 // Never discard a group with member accounts.
 if(temporary&&temporary!==group&&!temporary.members?.length&&state.opListSeeded){
  state.customerGroups=groups.filter(g=>g!==temporary);
 }
 state.opListSeeded=3;
}
function mergePlatformSheet(customers,delta,groups){
 const norm=v=>String(v||'').replace(/\s+/g,'').toLowerCase();
 const key=(n,d)=>JSON.stringify([norm(n),norm(d)]);
 const records=new Map(IMPORTED_PLATFORMS.map(r=>[key(r[0],r[1]),r]));
 if(!Array.isArray(delta)||delta.length!==18)throw Error('平台同步資料不完整');
 for(const row of delta){
  if(!Array.isArray(row)||row.length!==6||!row.every(v=>typeof v==='string'))throw Error('平台欄位錯誤');
  records.set(key(row[0],row[1]),row);
 }
 if(records.size!==66)throw Error('平台筆數不符');
 const result=customers.map(u=>({...u}));
 const domain=u=>u.domain||u.username||'';
 for(const [id,[name,code,customerType,progress,launchDate,notes]] of records){
  let targets=result.filter(u=>key(u.name,domain(u))===id);
  if(code==='GSPHT'){
   const split=result.filter(u=>norm(domain(u))==='gspht'&&['okfun','okcard','123go'].includes(norm(u.name)));
   if(split.length){
    for(const u of split){
     if(customerType)u.customerType=customerType;
     if(notes&&!u.notes?.includes(notes))u.notes=[u.notes,notes].filter(Boolean).join('\n');
     if(norm(u.name)==='123go')Object.assign(u,{progress,launchDate});
     else u.progress='已暫停';
    }
    if(!targets.length)continue;
   }
  }
  if(!targets.length){
   const match=result.filter(u=>(code?norm(domain(u))===norm(code):!u.domain)&&
    (norm(name)===norm(u.name)||(['newport','casinofilipino','lakiwin'].includes(norm(u.name))&&norm(name).startsWith(norm(u.name)))));
   if(match.length===1)targets=match;
  }
  if(!targets.length){
   const groupId=norm(name)==='jlcs'?(groups.find(g=>g.name==='OMNIPLAY')?.id||''):'';
   const u={id:uid('usr'),name,domain:code,customerType:'',progress:'',launchDate:'',notes:'',commApp:'',groupId};
   result.push(u);targets=[u];
  }
  for(const u of targets){
   if(customerType)u.customerType=customerType;
   if(progress)u.progress=progress;
   if(launchDate&&!(launchDate.length===7&&u.launchDate?.startsWith(launchDate+'-')))u.launchDate=launchDate;
   if(notes&&!u.notes?.includes(notes))u.notes=[u.notes,notes].filter(Boolean).join('\n');
  }
 }
 return result;
}
async function syncPlatformSheet(){
 await runTransaction(db,async tx=>{
  const current=await tx.get(ref);
  if(!current.exists())return;
  const data=current.data();
  if(Number(data.platformImportVersion)>=PLATFORM_IMPORT_VERSION)return;
  const source=await tx.get(doc(db,'omniplay','platform-import-20261220-v3'));
  const customers=mergePlatformSheet(data.customers||[],JSON.parse(source.data()?.rowsJson||'[]'),data.customerGroups||[]);
  tx.update(ref,{customers,platformImportVersion:PLATFORM_IMPORT_VERSION,customerTypeOptions:[...new Set([...(data.customerTypeOptions||DEFAULT_CUSTOMER_TYPES),'未知'])],updatedAt:new Date().toISOString()});
 });
}
async function load(){const savedView=readSavedView();let loadedSignature=null;try{let s=await workspaceRead(getDoc(ref));
if(window.__omniplayCanEdit&&s.exists()&&!(Number(s.data().platformImportVersion)>=PLATFORM_IMPORT_VERSION)){
 try{
  await syncPlatformSheet();
  s=await workspaceRead(getDoc(ref));
 }catch(error){
  console.error(error);
  $('#cloudStatus').textContent='⚠️ 平台同步未完成，請重新整理重試';
 }
}
if(s.exists()){Object.assign(state,s.data());loadedSignature=workspaceDataSignature();savedWorkspaceSignature=loadedSignature;renderNav()}
else{try{state.categories=JSON.parse(localStorage.getItem(KEY)||'[]')}catch{}cloud=true;
await saveNow()}state.customerGroups||=[];
state.customers||=[];
const startupChanges=()=>JSON.stringify([state.opListSeeded,state.customerOptionVersion,state.categories.map(c=>[c.id,c.platformVisible,(c.pages||[]).map(p=>p.id)]),state.customerGroups.map(g=>[g.id,g.permissionDefaultsVersion,[...new Set(g.allowedPages||[])].sort()])]);
const startupBefore=startupChanges();
let assetsMigrated=false;
if(window.__omniplayCanEdit)for(const category of state.categories||[])if(category.platformVisible===undefined&&[category.name,category.displayName].some(name=>String(name||'').trim()==='操作手冊'))category.platformVisible=false;
if(window.__omniplaySession?.superAdmin){assetsMigrated=migrateGameAssetPages();ensureCustomerOpPage(state);ensureGameInformationPage(state);initializeGroupPermissions();}
if(state.customerOptionVersion!==CUSTOMER_OPTION_VERSION){state.customerTypeOptions=[...DEFAULT_CUSTOMER_TYPES];state.customerProgressOptions=[...DEFAULT_CUSTOMER_PROGRESS];state.customerCommAppOptions=[...DEFAULT_COMM_APPS];state.customerOptionVersion=CUSTOMER_OPTION_VERSION}
state.customerTypeOptions||=[...DEFAULT_CUSTOMER_TYPES];
state.customerProgressOptions||=[...DEFAULT_CUSTOMER_PROGRESS];
state.customerCommAppOptions||=[...DEFAULT_COMM_APPS];
state.customers.map(u=>u.commApp).filter(Boolean).forEach(value=>{if(!state.customerCommAppOptions.includes(value))state.customerCommAppOptions.push(value)});
if(window.__omniplayCanEdit&&!state.customerTypeOptions.includes('未知'))state.customerTypeOptions.push('未知');
if(loadedSignature!==null)seedOpList();
state.customerGroups.forEach(g=>{g.allowedPages||=[];
g.pageOrder||=[]});
if(savedView?.categoryId){const savedCategory=state.categories.find(category=>category.id===savedView.categoryId),savedPage=savedCategory?.pages?.find(page=>page.id===savedView.pageId);if(savedCategory){state.activeCategoryId=savedCategory.id;state.activePageId=savedPage?.id||savedCategory.pages?.[0]?.id||null}}
const initialCategory=state.categories.find(category=>category.id===state.activeCategoryId)||state.categories.find(category=>(category.pages||[]).some(page=>!isLegacyGameAssetPage(category,page)))||state.categories[0];
if(initialCategory){state.activeCategoryId=initialCategory.id;const visiblePages=(initialCategory.pages||[]).filter(page=>!isLegacyGameAssetPage(initialCategory,page));if(!visiblePages.some(page=>page.id===state.activePageId))state.activePageId=visiblePages[0]?.id||null}
if(isCustomerPortal()){const entries=customerNavigationPages();if(!entries.some(entry=>entry.page?.id===state.activePageId)){const first=entries.find(entry=>entry.page);if(first){state.activeCategoryId=first.category.id;state.activePageId=first.page.id}}}
cloud=true;
// Existing workspaces synchronize on changes or explicit admin sync, not every new tab.
if(loadedSignature!==null&&loadedSignature!==workspaceDataSignature()){
 if(assetsMigrated||startupChanges()!==startupBefore)save();
 else savedWorkspaceSignature=workspaceDataSignature();
}
if(!$('#cloudStatus').textContent.startsWith('⚠️'))$('#cloudStatus').textContent='☁️ Firestore 雲端資料'}catch(e){console.error(e);
$('#cloudStatus').textContent='⚠️ '+firebaseError(e);$('#emptyState').classList.remove('hidden');$('#emptyState').innerHTML='<div><h2>工作區載入失敗</h2><p>'+esc(e.message||'雲端連線異常')+'</p><button class="primary" data-retry-workspace>重新載入</button></div>';$('#emptyState [data-retry-workspace]').onclick=()=>location.reload();return}renderNav();
if(savedView?.mode==='customers')renderCustomers();else renderPage();watchCustomerPermissions();installReleaseNotifications({db,state,openNotificationGame});if(!isCustomerPortal()){installGameSourceUpdates({db,openGame:openSourceUpdateGame});installMobilePreview();}}
function payload(){const categories=(state.categories||[]).map(category=>({...category,pages:(category.pages||[]).map(page=>{if(page.type!=='sheet')return page;const{snapshot,...metadata}=page;return metadata})}));return{...(state.opListSeeded?{opListSeeded:state.opListSeeded}:{}),categories,irGameNotice:state.irGameNotice??'IR 平台僅適用通過 Pagcor 驗證的 OP 遊戲。',customerGroups:state.customerGroups,customers:state.customers,customerTypeOptions:state.customerTypeOptions,customerProgressOptions:state.customerProgressOptions,customerCommAppOptions:state.customerCommAppOptions,customerOptionVersion:state.customerOptionVersion,platformImportVersion:state.platformImportVersion,updatedAt:new Date().toISOString()}}function save(){if(!window.__omniplayCanEdit)return;localStorage.setItem(KEY,JSON.stringify(state.categories));
$('#cloudStatus').textContent='☁️ 儲存中…';
clearTimeout(timer);
timer=setTimeout(saveNow,400)}function saveNow(reportFailure=false){if(!window.__omniplayCanEdit)return Promise.resolve();if(!cloud)return Promise.resolve();clearTimeout(timer);
saveQueue=saveQueue.catch(()=>{}).then(async()=>{const signature=workspaceDataSignature();if(signature===savedWorkspaceSignature)return;const data=payload();await setDoc(ref,data);savedWorkspaceSignature=signature}).then(()=>{$('#cloudStatus').textContent='☁️ 已同步'}).catch(e=>{console.error(e);
$('#cloudStatus').textContent=`⚠️ 儲存失敗：${firebaseError(e)}`;if(reportFailure===true)throw e});return saveQueue}function scheduleSheetSave(){if(!window.__omniplayCanEdit)return;if(!currentUniver)return;clearTimeout(sheetSaveTimer);$('#cloudStatus').textContent='☁️ 試算表儲存中…';const context=currentUniver;sheetSaveTimer=setTimeout(()=>captureCurrentSheet(context),900)}function workbookSnapshot(workbook){try{const snapshot=workbook?.getSnapshot?.();if(snapshot)return snapshot}catch(e){console.warn('get sheet snapshot',e)}return workbook?.save?.()}async function captureCurrentSheet(context=currentUniver){if(!context)return false;try{const workbook=context.api.getActiveWorkbook(),snapshot=await Promise.resolve(workbookSnapshot(workbook));if(!snapshot)return false;await persistSheetSnapshot(context.page,snapshot);localStorage.setItem(KEY,JSON.stringify(state.categories));await saveNow();return true}catch(e){console.warn('sheet autosave',e);$('#cloudStatus').textContent=`⚠️ 儲存失敗：${firebaseError(e)}`;return false}}function dispose(){$('#sheetCellTools')?.remove();window.disposeGameListOnlinePage?.();if(!currentUniver)return;
const context=currentUniver;clearTimeout(sheetSaveTimer);context.autoSaveDisposable?.dispose?.();
captureCurrentSheet(context);try{context.univer.dispose()}catch{}currentUniver=null}

const CUSTOMER_SECTIONS=[
 {en:'Game List',zh:'遊戲清單',icon:'📋',match:p=>!!p.customerOpGame},
 {en:'Game Assets',zh:'遊戲素材',icon:'🎮',match:p=>/^game assets?$/i.test(p.name?.trim())},
 {en:'BMM Report',zh:'認證報告',icon:'📄',match:p=>/bmm/i.test(p.name||'')},
 {en:'RNG Certificate',zh:'RNG報告',icon:'📄',match:p=>/rng/i.test(p.name||'')},
 {en:'RTP Certificate',zh:'RTP報告',icon:'📄',match:p=>/rtp/i.test(p.name||'')},
 {en:'Game Description',zh:'遊戲說明',icon:'📖',match:p=>/^game description$/i.test(p.name?.trim())},
 {en:'Marketing Resources',zh:'行銷資源',icon:'📣',match:p=>/marketing resources?|行銷資源/i.test(p.name||'')}
];
let customerLanguage='zh';try{customerLanguage=localStorage.getItem('omniplay-customer-language')==='en'?'en':'zh'}catch{}
function isCustomerPortal(){const session=window.__omniplaySession;if(!session||session.superAdmin)return false;const group=state.customerGroups.find(g=>g.id===session.groupId);return !['OMNIPLAY Support'].includes(String(group?.name||session.groupName||'').trim())}
function customerSectionLabel(section){return customerLanguage==='en'?section.en:section.zh}
function customerResourceSection(page){
 if(page.customerOpGame||page.id==='page_op_game_customer')return 'Game List';
 return page.resourceSection||({'page_1791531427800_tfqrmu':'Game Description','page_1791531429063_lm01jt':'Marketing Resources'}[page.id])||null;
}
function customerSectionPages(){
 const visible=(state.categories||[]).filter(category=>!isInternalReferenceCategory(category));
 const preferred=visible.filter(isCustomerResourceCategory);
 const candidates=[...preferred,...visible.filter(category=>!preferred.includes(category))];
 return CUSTOMER_SECTIONS.map(section=>{
  for(const category of candidates){const selected=(category.pages||[]).find(page=>{if(page.redirectPageId)return false;const assigned=customerResourceSection(page);return assigned?assigned===section.en:section.match(page)});if(selected)return{section,category,page:selected}}
  return{section,category:preferred[0],page:undefined};
 });
}
function supportPermissionCategories() {
  const sections = customerSectionPages();
  return state.categories.map(category => {
    if (!isCustomerResourceCategory(category)) return category;
    const pages = sections.filter(entry => entry.page && entry.category.id === category.id)
      .map(({section,page}) => ({...page, displayName:section.icon + ' ' + customerSectionLabel(section)}));
    const displayName = customerLanguage === 'en' ? 'OMNIPLAY Games – Customer Reference Documents' : 'OMNIPLAY遊戲_客戶參考文件';
    return {...category,displayName,pages};
  });
}
function customerExtraCategories(){const standard=new Set(customerSectionPages().filter(entry=>entry.page).map(entry=>entry.page.id));return(state.categories||[]).filter(category=>!isInternalReferenceCategory(category)&&!isCustomerResourceCategory(category)&&platformVisible(category)).map(category=>({...category,pages:(category.pages||[]).filter(page=>!standard.has(page.id)&&!page.redirectPageId&&platformVisible(category,page))})).filter(category=>category.pages.length)}
function customerNavigationPages(){return [...customerSectionPages().filter(entry=>entry.page),...customerExtraCategories().flatMap(category=>category.pages.map(page=>({category,page})))];}
let resourcePreviewGroup='',resourcePreviewPlatform='',resourceAreaOpen=false,lastResourcePageId='';
function syncResourceNavigation(show=resourceAreaOpen){resourceAreaOpen=show;$('#resourceNavigation')?.classList.toggle('hidden',!show);const button=$('#platformViewBtn');button?.classList.toggle('active',show);button?.setAttribute('aria-pressed',String(show));if(show&&customerSectionPages().some(entry=>entry.page?.id===state.activePageId))lastResourcePageId=state.activePageId;}
function openPlatformView(){const entries=customerSectionPages(),entry=entries.find(item=>item.page?.id===lastResourcePageId)||entries.find(item=>item.page);if(entry){state.activeCategoryId=entry.category.id;state.activePageId=entry.page.id;renderNav();renderPage();return}renderNav();syncResourceNavigation(true);dispose();$('.topbar').classList.remove('hidden');$('#emptyState').classList.add('hidden');$('#workspace').className='workspace';$('#breadcrumb').textContent='平台視角';$('#pageTitle').textContent='平台資源';$('#workspace').innerHTML='<div class="notice">請選擇上方的資源類型開始管理。</div>';}

function approvalPreviewPlatformIds(){const platforms=(state.customers||[]).filter(platform=>platform.groupId===resourcePreviewGroup);return resourcePreviewPlatform?platforms.filter(platform=>platform.id===resourcePreviewPlatform).map(platform=>platform.id):platforms.map(platform=>platform.id)}
function canManageResources(){return !!window.__omniplayCanEdit && (!!window.__omniplaySession?.superAdmin || ['OMNIPLAY Support'].includes(String(state.customerGroups.find(g=>g.id===window.__omniplaySession?.groupId)?.name||window.__omniplaySession?.groupName||'').trim()))}
function renderCustomerNav(internal=false){let root=$('#categoryList');if(internal){root=document.createElement('div');root.className='resource-navigation';root.id='resourceNavigation';$('.sidebar').append(root)}else{root.innerHTML='';document.documentElement.classList.add('customer-portal')}
 for(const {section,category,page:p} of customerSectionPages()){if(!internal&&!p)continue;const wrapper=document.createElement('div');wrapper.className='resource-entry';const button=document.createElement('button');button.type='button';button.className='customer-section'+(p?.id===state.activePageId?' active':'');button.textContent=section.icon+' '+customerSectionLabel(section);button.disabled=!p&&!internal;button.title=p?'':(internal?'建立此頁面':'此群組尚未開放');button.onclick=()=>{if(!p){if(!canManageResources())return;let target=category;if(!target){target={id:uid('cat'),name:'OMNIPLAY遊戲_客戶參考文件',pages:[]};state.categories.push(target)}if(section.en==='Game List'){ensureCustomerOpPage(state);const gameList=state.categories.flatMap(category=>category.pages||[]).find(page=>page.customerOpGame);if(!gameList){alert('請先建立內部 OP GAME 遊戲資料頁面');return}state.activeCategoryId=state.categories.find(category=>category.pages?.includes(gameList)).id;state.activePageId=gameList.id;save();renderNav();renderPage();return}const created={id:uid('page'),name:section.en,resourceSection:section.en,type:'files',files:[],folders:[]};target.pages.push(created);state.activeCategoryId=target.id;state.activePageId=created.id;if(window.__omniplaySession?.superAdmin)initializeGroupPermissions();save()}else{state.activeCategoryId=category.id;state.activePageId=p.id}renderNav();renderPage()};wrapper.append(button);root.append(wrapper)}
 if(!internal){const shortcuts=document.createElement('nav');shortcuts.id='sharedCategoryShortcuts';shortcuts.className='shared-category-shortcuts';shortcuts.setAttribute('aria-label','Shared categories');for(const category of customerExtraCategories()){const group=document.createElement('details');group.className='platform-custom-category';group.open=false;const summary=document.createElement('summary');summary.textContent='📁 '+(category.displayName||category.name);const pages=document.createElement('div');for(const page of category.pages){const button=document.createElement('button');button.type='button';button.className=page.id===state.activePageId?'active':'';button.textContent=icon(page.type)+' '+(page.displayName||page.name);button.onclick=()=>{state.activeCategoryId=category.id;state.activePageId=page.id;renderNav();renderPage();};pages.append(button);}group.append(summary,pages);shortcuts.append(group);group.addEventListener('toggle',()=>{if(!group.open)return;shortcuts.querySelectorAll('details[open]').forEach(other=>{if(other!==group)other.open=false;});const bounds=summary.getBoundingClientRect();pages.style.top=(bounds.bottom+6)+'px';pages.style.left=Math.max(12,Math.min(bounds.left,innerWidth-312))+'px';});}if(shortcuts.childElementCount)$('.sidebar>.brand').after(shortcuts);}
 if(!internal)for(const id of ['addCategoryBtn','addPageBtn','customerBtn'])$('#'+id).classList.add('hidden');
 if(internal){const select=document.createElement('select');select.className='resource-preview';select.setAttribute('aria-label','客戶群組畫面預覽');select.innerHTML='<option value="">管理模式（可編輯）</option>'+state.customerGroups.filter(g=>!isInternalGroup(g)).map(g=>`<option value="${esc(g.id)}">預覽：${esc(g.name)}</option>`).join('');select.value=resourcePreviewGroup;select.onchange=()=>{resourcePreviewGroup=select.value;resourcePreviewPlatform='';renderNav();renderPage()};root.append(select);if(resourcePreviewGroup){const platformSelect=document.createElement('select');platformSelect.className='resource-preview';platformSelect.setAttribute('aria-label','個別平台畫面預覽');platformSelect.innerHTML='<option value="">群組共同可見內容</option>'+(state.customers||[]).filter(platform=>platform.groupId===resourcePreviewGroup).map(platform=>`<option value="${esc(platform.id)}">${esc(platform.name)} · ${esc(platform.domain||'未填域名')}</option>`).join('');platformSelect.value=resourcePreviewPlatform;platformSelect.onchange=()=>{resourcePreviewPlatform=platformSelect.value;renderPage()};root.append(platformSelect)}}
 let language=$('#customerLanguage');if(!language){language=document.createElement('button');language.id='customerLanguage';language.type='button';language.className='secondary customer-language';const controls=document.querySelector('.session-controls')||document.querySelector('.sidebar');controls.insertBefore(language,controls.querySelector('.account-settings'));language.onclick=()=>{customerLanguage=customerLanguage==='zh'?'en':'zh';try{localStorage.setItem('omniplay-customer-language',customerLanguage)}catch{}renderNav();renderPage()}}
 language.textContent='🌐';language.title=customerLanguage==='zh'?'語言切換':'Switch language';language.setAttribute('aria-label',customerLanguage==='zh'?'切換英文':'Switch to Chinese');document.documentElement.lang=customerLanguage==='en'?'en':'zh-Hant';document.documentElement.classList.remove('access-loading');}


function renameWorkspaceItem(item,kind){if(!isAdminWorkspaceView())return;const name=prompt('重新命名'+kind+'：',item.displayName||item.name)?.trim();if(!name||name===(item.displayName||item.name))return;item.displayName=name;save();renderNav();renderPage()}
function openWorkspaceItemMenu(item,kind,remove){if(!isAdminWorkspaceView())return;let dialog=$('#workspaceItemMenu');if(!dialog){dialog=document.createElement('dialog');dialog.id='workspaceItemMenu';dialog.className='workspace-item-menu';document.body.append(dialog)}dialog.innerHTML='<div class="dialog-form"><h3>'+esc(item.displayName||item.name)+'</h3><button type="button" class="secondary" data-rename>重新命名'+kind+'</button><button type="button" class="secondary" data-remove>刪除'+kind+'</button><button type="button" class="secondary" data-close-menu>取消</button></div>';dialog.querySelector('[data-rename]').onclick=()=>{dialog.close();renameWorkspaceItem(item,kind)};dialog.querySelector('[data-remove]').onclick=()=>{dialog.close();remove()};dialog.querySelector('[data-close-menu]').onclick=()=>dialog.close();const category=kind==='分類'?item:state.categories.find(category=>(category.pages||[]).includes(item)),blocked=isInternalReferenceCategory(category)||(kind!=='分類'&&!platformVisible(category));const control=document.createElement('label');control.className='platform-visibility-row';control.innerHTML='<span><strong>平台可見</strong><small>'+esc(blocked?'此分類僅管理端可見；請先在分類的 ⋯ 開啟平台可見。':'關閉時僅管理端可見；開啟後所有平台都可查看。')+'</small></span><input type="checkbox" role="switch" aria-label="平台可見"><span class="platform-visibility-track" aria-hidden="true"></span>';const toggle=control.querySelector('input');toggle.checked=kind==='分類'?platformVisible(category):platformVisible(category,item);toggle.disabled=blocked;toggle.onchange=()=>{item.platformVisible=toggle.checked;save();renderNav();};dialog.querySelector('.dialog-form').insertBefore(control,dialog.querySelector('[data-close-menu]'));dialog.showModal()}

let openCategoryId=null;
function closeCategoryMenu(){openCategoryId=null;document.querySelectorAll('.category.menu-open').forEach(element=>{element.classList.remove('menu-open');element.querySelector('.category-head')?.setAttribute('aria-expanded','false')})}
document.addEventListener('click',event=>{if(!event.target.closest('.category'))closeCategoryMenu()});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeCategoryMenu()});
function isCustomerResourceCategory(category){const names=[category.name,category.displayName].map(value=>String(value||'').replace(/[\s_📁]/gu,'').toLowerCase());return names.some(name=>['omniplay遊戲客戶參考文件','客戶參考文件'].includes(name))||(category.pages||[]).some(page=>page.customerOpGame||page.id==='page_op_game_customer')}
function renderNav(){$('#sharedCategoryShortcuts')?.remove();$('#resourceNavigation')?.remove();if(isCustomerPortal())return renderCustomerNav();const r=$('#categoryList');
r.innerHTML='';
state.categories.filter(c=>!isCustomerResourceCategory(c)).forEach(c=>{const b=document.createElement('div');
b.className='category'+(openCategoryId===c.id?' menu-open':'');
b.innerHTML=`<div class="category-head ${c.id===state.activeCategoryId?'active':''}"><span>📁 ${esc(c.displayName||c.name)}</span><button class="mini">⋯</button></div><div class="category-pages"></div>`;
const head=b.querySelector('.category-head');head.setAttribute('role','button');head.tabIndex=0;head.setAttribute('aria-expanded',String(openCategoryId===c.id));
head.onclick=e=>{if(e.target.closest('.mini'))return;const opening=openCategoryId!==c.id;closeCategoryMenu();if(opening){openCategoryId=c.id;b.classList.add('menu-open');head.setAttribute('aria-expanded','true')}};
head.onkeydown=e=>{if(e.target.closest('.mini'))return;if(e.key==='Enter'||e.key===' '){e.preventDefault();head.click()}};
const deleteCategory=()=>{if(confirm(`刪除分類「${c.name}」？`)){state.categories=state.categories.filter(x=>x.id!==c.id);
save();
renderNav();
renderPage()}};b.querySelector('.mini').title='分類操作';b.querySelector('.mini').onclick=()=>openWorkspaceItemMenu(c,'分類',deleteCategory);
const ps=b.querySelector('.category-pages');
(c.pages||[]).filter(p=>!isLegacyGameAssetPage(c,p)).forEach(p=>{const row=document.createElement('div');
row.className=`page-row ${p.id===state.activePageId?'active':''}`;
row.innerHTML=`<button class="page-link"><span class="page-nav-icon" aria-hidden="true">${icon(p.type)}</span><span class="page-nav-name">${esc(p.displayName||p.name)}</span></button><button class="page-rename" title="頁面操作">⋯</button><button class="page-delete" title="刪除頁面">×</button>`;
row.querySelector('.page-link').onclick=()=>{openCategoryId=null;state.activeCategoryId=c.id;
state.activePageId=p.id;
renderNav();
renderPage()};
row.querySelector('.page-rename').onclick=()=>openWorkspaceItemMenu(p,'頁面',()=>row.querySelector('.page-delete').click());row.querySelector('.page-delete').onclick=()=>{if(confirm(`刪除頁面「${p.name}」？`)){c.pages=c.pages.filter(x=>x.id!==p.id);
if(window.__omniplaySession?.superAdmin)state.customerGroups.forEach(g=>{g.allowedPages=(g.allowedPages||[]).filter(id=>id!==p.id);
g.pageOrder=(g.pageOrder||[]).filter(id=>id!==p.id)});
state.activePageId=c.pages[0]?.id||null;
save();
renderNav();
renderPage()}};
ps.append(row)});
r.append(b)});
const adminView=isAdminWorkspaceView();r.querySelectorAll('.mini,.page-delete,.page-rename').forEach(button=>button.classList.toggle('hidden',!adminView));$('#addCategoryBtn').classList.toggle('hidden',!adminView);$('#addPageBtn').classList.add('hidden');$('#customerBtn').classList.toggle('hidden',!canAccessPlatformList());$('#addPageBtn').disabled=!state.activeCategoryId||!adminView;document.documentElement.classList.remove('access-loading');if(canManageResources()){const platformButton=document.createElement('button');platformButton.id='platformViewBtn';platformButton.type='button';platformButton.className='side-action platform-view-entry';platformButton.textContent='🖥️ 平台視角';platformButton.onclick=openPlatformView;r.append(platformButton);renderCustomerNav(true);syncResourceNavigation();}}
async function renderPage(){if(pendingGroupPermissions?.(()=>renderPage()))return;if(!isCustomerPortal()){syncResourceNavigation(customerSectionPages().some(entry=>entry.page?.id===state.activePageId));if(cat()&&isInternalReferenceCategory(cat())){resourcePreviewGroup='';resourcePreviewPlatform='';}}$('#gameInformationTooltip')?.remove();$('#resourceGameEditor')?.remove();dispose();rememberView('page');$('#customerBtn').classList.remove('active');
$('.topbar').classList.remove('hidden');
const p=page(),c=cat(),pageName=String(p?.name||'').trim(),isOpGame=p?.type==='sheet'&&pageName==='OP GAME',isGameList=p?.type==='sheet'&&pageName==='Game List_Online';
if(p&&/^API$/i.test(pageName)&&[c?.name,c?.displayName].some(name=>String(name||'').trim()==='操作手冊')){$('#workspace').classList.remove('hidden');$('#emptyState').classList.add('hidden');$('#breadcrumb').textContent=isCustomerPortal()?(customerLanguage==='en'?'OMNIPLAY / User Manual':'OMNIPLAY / 操作手冊'):'工作區 / 操作手冊';$('#pageTitle').textContent=p.displayName||p.name;return renderApiManualPage($('#workspace'),{admin:!isCustomerPortal()&&!!window.__omniplayCanEdit,page:p});}
if(p?.type==='sheet'&&!p.gameInformation&&!isOpGame&&!p.customerOpGame&&!p.snapshot){$('#workspace').classList.remove('hidden');$('#emptyState').classList.add('hidden');$('#workspace').innerHTML='<div class="notice">正在讀取此頁面的試算表資料…</div>';try{const snapshot=await workspaceRead(readStoredSheet(p));if(snapshot){p.snapshot=snapshot;sheetContentSignatures.set(p.id,JSON.stringify(snapshot))}}catch(error){$('#workspace').innerHTML='<div class="notice">'+esc(firebaseError(error))+' <button class="secondary" data-retry-sheet>重試</button></div>';$('#workspace [data-retry-sheet]').onclick=()=>renderPage();return}if(page()?.id!==p.id)return}
if(p?.type==='sheet'&&!p.gameInformation&&!isOpGame&&!p.customerOpGame&&window.ensureSpreadsheetLibraries){$('#workspace').classList.remove('hidden');$('#workspace').innerHTML='<div class="notice">正在載入試算表功能…</div>';try{await window.ensureSpreadsheetLibraries()}catch(error){$('#workspace').innerHTML='<div class="notice">'+esc(error.message)+' <button class="secondary" data-retry-sheet>重試</button></div>';$('#workspace [data-retry-sheet]').onclick=()=>renderPage();return}}
if(isGameList&&typeof window.renderGameListOnlinePage!=='function')normalizeGameListCells(p);
if(isOpGame&&typeof window.renderOpGameFormPage!=='function')await syncOpGameFromGameList(p);
$('#emptyState').classList.toggle('hidden',!!p||!!c);
$('#workspace').classList.toggle('hidden',!p);
$('#breadcrumb').textContent=c?`工作區 / ${c.displayName||c.name}`:'工作區';
$('#pageTitle').textContent=p?(p.displayName||p.name):(c?(c.displayName||c.name):'歡迎使用 OMNIPLAY');
if(isCustomerPortal()){const entry=customerSectionPages().find(entry=>entry.page?.id===p?.id);$('#breadcrumb').textContent=customerLanguage==='en'?'OMNIPLAY / Customer Resources':'OMNIPLAY / 客戶參考文件';if(entry)$('#pageTitle').textContent=customerSectionLabel(entry.section);}
const resourceEntry=customerSectionPages().find(entry=>entry.page?.id===p?.id);let resourceState=state,resourcePage=p,resourceReadonly=false;
if(resourceEntry&&canManageResources()){if(resourcePreviewGroup){const group=state.customerGroups.find(g=>g.id===resourcePreviewGroup);try{const customerSnapshot=await getDoc(doc(db,'omniplay-group-views',group.id));if(!customerSnapshot.exists()||!customerSnapshot.data().enabled)throw new Error('此群組尚未同步');resourceState=customerSnapshot.data()}catch(error){$('#workspace').innerHTML='<div class="notice">'+esc(firebaseError(error))+'</div>';return}resourcePage=resourceState.categories.flatMap(c=>c.pages||[]).find(item=>item.id===p.id);resourceReadonly=true;if(!resourcePage){$('#workspace').innerHTML='<div class="notice">這個群組沒有此頁面的查看權限。</div>';return}if(resourcePage.customerOpGame)resourcePage={...resourcePage,previewGroupId:group.id,previewPlatformIds:approvalPreviewPlatformIds()}}else if(p.customerOpGame){resourcePage={...p,customerOpGame:false};}$('#pageTitle').textContent=customerSectionLabel(resourceEntry.section);$('#breadcrumb').textContent=resourcePreviewGroup?'平台視角 / 群組預覽（唯讀）':'平台視角 / 管理模式';}
if(resourceReadonly&&resourcePage?.type==='sheet'&&!resourcePage.customerOpGame){const data=firstSheet(resourcePage.snapshot)?.cellData||{};$('#workspace').innerHTML='<div class="notice">客戶群組預覽（唯讀）</div><table>'+Object.entries(data).sort((a,b)=>Number(a[0])-Number(b[0])).map(([,row])=>'<tr>'+Object.entries(row).sort((a,b)=>Number(a[0])-Number(b[0])).map(([,cell])=>'<td>'+esc(cellValue(cell))+'</td>').join('')+'</tr>').join('')+'</table>';return}
if(!p){if(!c)$('#emptyState').innerHTML='<div><h2>目前沒有分類</h2><p>按「新增分類」開始建立工作區。</p></div>';if(c)$('#emptyState').innerHTML='<div><h2>這個分類還沒有頁面</h2><p>按右上角「新增頁面」開始。</p></div>';
return}if(p?.gameInformation){const focus=pendingGameSourceFocus;pendingGameSourceFocus=null;return renderGameInformationPage({state,page:p,saveWorkspace:()=>{save();renderNav()},readOnly:!!resourcePreviewGroup,previewGroupId:resourcePreviewGroup||null,previewPlatformIds:approvalPreviewPlatformIds(),focusGameId:focus?.id||null});}if(isOpGame&&typeof window.renderOpGameFormPage==='function'){const focus=pendingGameSourceFocus;pendingGameSourceFocus=null;return window.renderOpGameFormPage({state:resourceState,page:resourcePage,saveWorkspace:()=>{save();renderNav()},focusGameId:focus?.id||null});}if(isGameList&&typeof window.renderGameListOnlinePage==='function')return window.renderGameListOnlinePage($('#workspace'));p.type==='sheet'?sheet(p):files(resourcePage,[],resourceReadonly)}
function firstSheet(snapshot){const id=snapshot?.sheetOrder?.[0];return id?snapshot.sheets?.[id]:null}
function cellValue(cell){let value=cell;for(let i=0;i<4&&value&&typeof value==='object'&&'v'in value;i++)value=value.v;return value&&typeof value==='object'?'':(value??'')}
function normalizedHeader(value){const key=String(value??'').toLowerCase().replace(/%/g,' percent ').replace(/[^a-z0-9]+/g,' ').trim();return key==='list of games'?'game name english':key}
function jackpotTwoLines(value){return String(value).replace(/Grand\s*[:：]\s*/i,'Grand：').replace(/\s*Major\s*[:：]\s*/i,'\nMajor：')}
function normalizedCell(cell,header){const value=cellValue(cell),style=cell&&typeof cell==='object'&&cell.s&&typeof cell.s==='object'?cell.s:{};if(typeof value==='string'&&/Grand\s*[:：].*Major\s*[:：]/i.test(value))return{v:jackpotTwoLines(value),s:style};const numericColumn=/^(no of lines|bet php|maximum|minimum|max prize|jackpot range|jackpot rtp|total jackpot rtp|base game rtp|total payout)/.test(header),raw=String(value??'').trim();if(numericColumn&&/^[+-]?[\d,]+(?:\.\d+)?$/.test(raw)){const number=Number(raw.replace(/,/g,''));if(Number.isFinite(number))return{v:number,t:2,s:{...style,n:{pattern:'#,##0.###'}}}}return typeof structuredClone==='function'?structuredClone(cell):JSON.parse(JSON.stringify(cell))}
function normalizeGameListCells(sourcePage){const sheet=firstSheet(sourcePage?.snapshot);if(!sheet)return false;const cells=sheet.cellData||{},headers=cells[0]||{};let changed=false;Object.entries(cells).forEach(([row,rowCells])=>{if(+row===0||!rowCells)return;Object.entries(rowCells).forEach(([column,cell])=>{const header=normalizedHeader(cellValue(headers[column])),value=cellValue(cell),next=normalizedCell(cell,header),nextValue=cellValue(next);if(String(value??'')!==String(nextValue??'')||next?.t!==cell?.t||nextValue!==value){rowCells[column]=next;changed=true}if(typeof nextValue==='string'&&nextValue.includes('\n')){sheet.rowData||(sheet.rowData={});sheet.rowData[row]={...(sheet.rowData[row]||{}),h:44}}})});if(changed){sourcePage.gameListNormalizedAt=new Date().toISOString();persistSheetSnapshot(sourcePage).catch(e=>console.warn('save normalized sheet',e));save()}return changed}
function applyGameListRows(rows){if(!Array.isArray(rows))return false;const sourcePage=state.categories.flatMap(c=>c.pages||[]).find(p=>p.type==='sheet'&&String(p.name||'').trim()==='Game List_Online'),sheet=firstSheet(sourcePage?.snapshot);if(!sheet)return false;const existingHeader=sheet.cellData?.[0]||{},header=Object.keys(existingHeader).length?existingHeader:Object.fromEntries(GAME_LIST_HEADERS.map((value,column)=>[column,{v:value}])),cellData={0:header};rows.forEach((values,index)=>{if(!Array.isArray(values))return;const row={};values.forEach((value,column)=>{if(value!==''&&value!=null)row[column]={v:value}});if(Object.keys(row).length)cellData[index+1]=row});sheet.cellData=cellData;sheet.rowCount=Math.max(rows.length+201,500);sourcePage.gameListLegacySyncedAt=new Date().toISOString();return true}
async function refreshGameListSource(){try{const stored=await getDoc(doc(db,'omniplay','game-list-online-page'));if(stored.exists())applyGameListRows(preferredGameRows(gameListRows(stored.data())))}catch(e){console.warn('refresh Game List source',e)}}
window.addEventListener('omniplay-game-list-updated',event=>{if(applyGameListRows(preferredGameRows(event.detail?.rows))){const target=state.categories.flatMap(c=>c.pages||[]).find(p=>p.type==='sheet'&&String(p.name||'').trim()==='OP GAME');if(target)syncOpGameFromGameList(target,false)}})
async function syncOpGameFromGameList(targetPage,refresh=true){
if(refresh)await refreshGameListSource();
const sourcePage=state.categories.flatMap(c=>c.pages||[]).find(p=>p.type==='sheet'&&String(p.name||'').trim()==='Game List_Online');
normalizeGameListCells(sourcePage);
const source=firstSheet(sourcePage?.snapshot),target=firstSheet(targetPage?.snapshot);
if(!source||!target)return false;
const sourceCells=source.cellData||{},targetCells=target.cellData||(target.cellData={}),sourceHeader=sourceCells[0]||(sourceCells[0]=Object.fromEntries(GAME_LIST_HEADERS.map((value,column)=>[column,{v:value}]))),targetHeader=targetCells[0]||(targetCells[0]=Object.fromEntries(OP_GAME_HEADERS.map((value,column)=>[column,{v:value}])));
if(!Object.keys(targetHeader).length)OP_GAME_HEADERS.forEach((value,column)=>targetHeader[column]={v:value});
const sourceColumns=new Map();Object.entries(sourceHeader).forEach(([column,cell])=>{const key=normalizedHeader(cellValue(cell));if(key)sourceColumns.set(key,+column)});
const matches=[];Object.entries(targetHeader).forEach(([column,cell])=>{const sourceColumn=sourceColumns.get(normalizedHeader(cellValue(cell)));if(Number.isInteger(sourceColumn))matches.push([sourceColumn,+column])});
if(!matches.length)return false;
const matchedTargets=new Set(matches.map(([,to])=>to));Object.entries(targetCells).forEach(([row,cells])=>{if(+row===0||!cells)return;matchedTargets.forEach(column=>delete cells[column]);if(!Object.keys(cells).length)delete targetCells[row]});
let lastRow=1,changed=true;Object.entries(sourceCells).sort((a,b)=>+a[0]-+b[0]).forEach(([sourceRow,cells])=>{const rowNumber=+sourceRow;if(rowNumber===0||!cells)return;const row=targetCells[rowNumber]||(targetCells[rowNumber]={});let copied=false;matches.forEach(([from,to])=>{const sourceCell=cells[from];if(sourceCell==null)return;const header=normalizedHeader(cellValue(targetHeader[to])),next=normalizedCell(sourceCell,header);row[to]=next;if(typeof cellValue(next)==='string'&&cellValue(next).includes('\n')){target.rowData||(target.rowData={});target.rowData[rowNumber]={...(target.rowData[rowNumber]||{}),h:44}}copied=true});if(copied)lastRow=Math.max(lastRow,rowNumber)});
if(changed){target.rowCount=Math.max(Number(target.rowCount)||0,lastRow+200);targetPage.opGameAutoLinkedAt=new Date().toISOString();persistSheetSnapshot(targetPage).catch(e=>console.warn('save linked sheet',e));save()}
return changed}
function applyVisibleCellFixes(api,pageName){if(pageName!=='Game List_Online'&&pageName!=='OP GAME')return;requestAnimationFrame(()=>setTimeout(()=>{try{const worksheet=api.getActiveWorkbook()?.getActiveSheet(),range=worksheet?.getDataRange?.(),values=range?.getValues?.();if(!worksheet||!Array.isArray(values))return;values.forEach((row,ri)=>(row||[]).forEach((value,ci)=>{if(typeof value!=='string'||!/Grand\s*[:：].*Major\s*[:：]/i.test(value))return;const fixed=jackpotTwoLines(value);if(fixed===value)return;const cell=worksheet.getRange(ri,ci,1,1);cell.setValue(fixed);cell.setWrap?.(true);worksheet.setRowHeightsForced?.(ri,1,44)}))}catch(e){console.warn('visible cell fix',e)}},80))}
function sheet(p){const w=$('#workspace');
w.className='workspace sheet-workspace';
w.innerHTML='<div id="univerSheet" class="univer-sheet"></div>';
try{const{createUniver}=window.UniverPresets,{LocaleType,mergeLocales}=window.UniverCore,{UniverSheetsCorePreset}=window.UniverPresetSheetsCore,l=window.UniverPresetSheetsCoreZhTW,z=LocaleType.ZH_TW||'zh-TW',x=createUniver({locale:z,locales:{[z]:mergeLocales(l)},presets:[UniverSheetsCorePreset({container:'univerSheet',disableTextFormatAlert:true,disableTextFormatMark:true})]});
x.univerAPI.createWorkbook(p.snapshot||{name:p.name});
currentUniver={univer:x.univer,api:x.univerAPI,page:p};currentUniver.autoSaveDisposable=x.univerAPI.addEvent?.(x.univerAPI.Event.CommandExecuted,command=>{if(!/(selection|scroll|activate|focus|hover|zoom|formula-bar)/i.test(String(command?.id||command?.commandId||command||'')))scheduleSheetSave();});applyVisibleCellFixes(x.univerAPI,String(p.name||'').trim())}catch(e){w.innerHTML=`<div class="notice">試算表載入失敗：${esc(e.message)}</div>`}}
let resourceDisplayMode='thumbnails';try{resourceDisplayMode=localStorage.getItem('omniplay-resource-display')==='list'?'list':'thumbnails'}catch{}
document.addEventListener('click',event=>document.querySelectorAll('.resource-folder-menu[open]').forEach(menu=>{if(!menu.contains(event.target))menu.open=false}));
document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.resource-folder-menu[open]').forEach(menu=>menu.open=false)});
function files(p,path=[],readOnly=false){const w=$('#workspace'),canEdit=!readOnly&&isAdminWorkspaceView();let target=p,validPath=[],names=[];for(const id of path){const next=(target.folders||[]).find(folder=>folder.id===id);if(!next)break;target=next;validPath.push(id);names.push(next.name)}const folders=target.folders||[],items=target.files||[];w.className='workspace';const crumbs=[{name:p.displayName||p.name,path:[]}].concat(names.map((name,index)=>({name,path:validPath.slice(0,index+1)})));w.innerHTML=`<div class="notice">${crumbs.map((crumb,index)=>`${index?' › ':''}<button type="button" class="secondary" data-folder-crumb="${index}">${esc(crumb.name)}</button>`).join('')}</div>${canEdit?'<div class="resource-tools"><button class="secondary" data-new-folder>＋ 新增資料夾</button><button class="primary" data-upload>⬆ 上傳檔案／圖片</button><span class="status" data-upload-status></span></div>':''}<div class="resource-view-bar"><div class="resource-view-switch" role="group" aria-label="顯示方式"><button type="button" data-resource-view="list" aria-pressed="${resourceDisplayMode==='list'}">☰ 列表</button><button type="button" data-resource-view="thumbnails" aria-pressed="${resourceDisplayMode==='thumbnails'}">▦ 縮圖</button></div></div><div class="file-grid resource-items ${resourceDisplayMode==='list'?'resource-list':'resource-thumbnails'}">${folders.map(folder=>`<div class="file-card resource-folder-card"><button class="resource-folder-open" data-open-folder="${esc(folder.id)}"><span class="resource-folder-icon">📁</span><span class="resource-folder-name">${esc(folder.name)}</span></button>${canEdit?`<details class="resource-folder-menu"><summary aria-label="資料夾操作">⋯</summary><div class="resource-folder-menu-items"><button type="button" data-rename-folder="${esc(folder.id)}">重新命名</button><button type="button" data-remove-folder="${esc(folder.id)}">移除</button></div></details>`:''}</div>`).join('')}${items.map((file,index)=>`<div class="file-card">${file.type?.startsWith('image/')&&(file.url||file.dataUrl)?`<img src="${esc(file.url||file.dataUrl)}" alt="${esc(file.name)}" style="width:100%;height:120px;object-fit:contain">`:'<div class="file-placeholder">📄</div>'}<div class="file-name">${esc(file.name)}</div><div>${file.url||file.dataUrl?`<button class="secondary" data-view-file="${index}">查看</button><button class="secondary" data-download-file="${index}">下載</button>`:'<span class="status">此檔案只有名稱，需重新上傳</span>'}${canEdit?`<button class="secondary" data-rename-file="${index}">重新命名</button><button class="secondary" data-remove-file="${index}">移除</button>`:''}</div></div>`).join('')}</div>`;
w.querySelectorAll('[data-resource-view]').forEach(button=>button.onclick=()=>{resourceDisplayMode=button.dataset.resourceView;try{localStorage.setItem('omniplay-resource-display',resourceDisplayMode)}catch{}files(p,validPath,readOnly)});w.querySelectorAll('.resource-folder-menu').forEach(menu=>menu.addEventListener('toggle',()=>{if(menu.open)w.querySelectorAll('.resource-folder-menu').forEach(other=>{if(other!==menu)other.open=false})}));const redraw=()=>files(p,validPath,readOnly),changed=()=>{save();redraw()};w.querySelectorAll('[data-folder-crumb]').forEach(b=>b.onclick=()=>files(p,crumbs[Number(b.dataset.folderCrumb)].path,readOnly));w.querySelectorAll('[data-open-folder]').forEach(b=>b.onclick=()=>files(p,[...validPath,b.dataset.openFolder],readOnly));w.querySelectorAll('[data-view-file]').forEach(b=>b.onclick=()=>{const f=items[Number(b.dataset.viewFile)];window.open(f.url||f.dataUrl,'_blank','noopener')});w.querySelectorAll('[data-download-file]').forEach(b=>b.onclick=()=>downloadAsset(items[Number(b.dataset.downloadFile)]));if(!canEdit)return;
w.querySelector('[data-new-folder]').onclick=()=>{const name=prompt('資料夾名稱：')?.trim();if(!name)return;target.folders||=[];target.folders.push({id:uid('folder'),name,type:'files',files:[],folders:[]});changed()};
w.querySelector('[data-upload]').onclick=()=>{const input=document.createElement('input');input.type='file';input.multiple=true;input.onchange=async()=>{const status=w.querySelector('[data-upload-status]');try{status.textContent='上傳中…';target.files||=[];for(const file of input.files){target.files.push(await storedAsset(file));save()}await saveNow();redraw()}catch(error){status.textContent='上傳失敗：'+firebaseError(error)}};input.click()};
for(const kind of ['folder','file']){w.querySelectorAll('[data-rename-'+kind+']').forEach(b=>b.onclick=()=>{const item=kind==='folder'?folders.find(f=>f.id===b.dataset.renameFolder):items[Number(b.dataset.renameFile)],name=prompt('新名稱：',item.name)?.trim();if(name){item.name=name;changed()}});w.querySelectorAll('[data-remove-'+kind+']').forEach(b=>b.onclick=()=>{const item=kind==='folder'?folders.find(f=>f.id===b.dataset.removeFolder):items[Number(b.dataset.removeFile)];if(!confirm('確定移除「'+item.name+'」'+(kind==='folder'?'及其所有內容':'')+'？'))return;if(kind==='folder')target.folders=folders.filter(f=>f!==item);else target.files=items.filter(f=>f!==item);changed()})}}

function allPages(){return state.categories.flatMap(c=>(c.pages||[]).map(p=>({id:p.id,name:p.name,cat:c.name,type:p.type})))}
function formatLaunchDate(value=''){const match=String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);return match?`${match[1].slice(2)}/${match[2]}/${match[3]}`:(value||'—')}
function platformOptionMarkup(items,current){const empty=current?'':'<option value="" selected>未設定</option>';return empty+items.map(item=>{const value=typeof item==='string'?item:item.id,label=typeof item==='string'?item:item.name;return `<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`}).join('')+'<option value="__add__">＋ 新增選項…</option>'}
function handlePlatformOption(select,u,field){if(select.value!=='__add__'){if(field==='groupId'&&!validPlatformGroup(select.value)){renderCustomers();return}u[field]=select.value;save();return}const labels={customerType:'客戶群組',commApp:'通訊 APP',progress:'對接進度',groupId:'所屬群組'},value=prompt(`新增${labels[field]}選項：`)?.trim();if(!value){renderCustomers();return}if(field==='groupId'&&!window.__omniplaySession?.superAdmin){alert('只有最高管理者可以新增群組');renderCustomers();return}if(field==='groupId'){if(rejectStaffGroupName(value)){renderCustomers();return}let group=state.customerGroups.find(g=>g.name===value);if(!group){group=newCustomerGroup(value);state.customerGroups.push(group)}u.groupId=group.id}else{const items=field==='customerType'?state.customerTypeOptions:field==='commApp'?state.customerCommAppOptions:state.customerProgressOptions;if(!items.includes(value))items.push(value);u[field]=value}save();renderCustomers()}
function platformDirectoryGroups(customers, accessGroups=state.customerGroups, view="legacy"){
 const available=new Set(customers);
 const sections=[];
 function collect(keyFor,labelFor,relation,minimum){
  const buckets=new Map();
  for(const row of available){
   const key=keyFor(row);
   if(!key)continue;
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(row);
  }
  for(const [key,children] of buckets){
   if(children.length<minimum)continue;
   sections.push({children,parentName:labelFor(children[0],key),relation,customId:children[0].directoryGroupId});
   for(const row of children)available.delete(row);
  }
 }
 if(view==="game"){
  const names=new Map(accessGroups.map(g=>[g.id,g.name]));
  collect(row=>names.has(row.groupId)?row.groupId:null,(_,id)=>names.get(id),'GAME LIST 權限',1);
  if(available.size)sections.push({children:[...available],parentName:"未設定",relation:"GAME LIST 權限"});
  return orderGameSections(sections);
 }
 collect(row=>row.directoryGroupId,row=>row.directoryGroupName||row.name,'自訂群組',1);
 const normalize=value=>String(value||'').trim().toLowerCase();
 const automatic=keyFor=>row=>row.directoryAutoGroupDisabled?'':keyFor(row);
 collect(automatic(row=>view==="platform"?normalize(row.name).replace(/\s+/g,''):normalize(row.name)),row=>row.name,'相同平台名稱',2);
 collect(automatic(row=>normalize(row.domain||row.username)),row=>row.domain||row.username,'相同客戶域名',2);
 const labels=new Map(accessGroups.map(group=>[group.id,group.name]));
 if(view==="legacy") collect(automatic(row=>labels.has(row.groupId)?row.groupId:null),(_,key)=>labels.get(key),'相同所屬群組',1);
 if(available.size)sections.push({children:[...available],ungrouped:true});
 return orderSections(sections);
}
window.makeAuditClassifier = (profiles = new Map()) => {
 const platforms = new Map(), accounts = new Map();
 const normalize = value => String(value || '').trim().toLowerCase();
 for (const section of platformDirectoryGroups(state.customers)) {
  const label = section.ungrouped ? '未分平台' : section.parentName;
  for (const platform of section.children) {
   platforms.set(platform.id, label);
   for (const key of [platform.username, platform.domain].map(normalize).filter(Boolean)) {
    accounts.set(key, accounts.has(key) && accounts.get(key) !== label ? null : label);
   }
  }
 }
 return row => platforms.get(row.platformId || profiles.get(row.authUid))
  || accounts.get(normalize(row.username)) || row.groupName || '未分平台';
};

const directoryJackpotFallback=['OP Jackpot','包你發Grand','大彩金','中彩金','小彩金','龍意發','龍金寶','滿福寶','金祿發','滿意發','龍來發','金來發','OP Jackpot Alphabet'];
async function directoryJackpotOptions(){
 try{
  const snap=await getDoc(doc(db,'omniplay','op-game-form-records'));
  const data=snap.data()||{};
  const values=gameInformationJackpotValues([...(data.jackpotCatalogManaged?[]:directoryJackpotFallback.slice(0,5)),...(data.gameInformationJackpotOptions||[]),...Object.values(data.records||{}).map(record=>record.jackpot)]);
  return values.length||data.jackpotCatalogManaged?values:directoryJackpotFallback;
 }catch{return directoryJackpotFallback}
}
function ruleCells(lines){
 const editable=lines.length===1&&window.__omniplayCanEdit&&canAccessPlatformList()&&cloud;
 const u=lines[0],title=esc([u.name,u.domain].filter(Boolean).join(' '));
 const check=(key,env)=>{
  const count=lines.filter(item=>item[key]===true).length;
  const mixed=count>0&&count<lines.length;
  return '<td class="rule-cell">'+(mixed?'分線不同':'<input type="checkbox" data-rule="'+key+'" aria-label="'+title+' '+env+' 需 Pagcor 驗證" '+(count?'checked ':'')+(editable?'':'disabled')+'>')+'</td>';
 };
 const names=lines.map(item=>jackpotLabels(item.directoryJackpots||[]).join('、'));
 const value=new Set(names).size>1?'分線不同':names[0];
 return check('uatPagcorRequired','UAT')+check('prodPagcorRequired','PROD')+'<td class="rule-cell">'+(editable?'<button type="button" class="pick-jackpots" aria-label="'+title+' 彩金" aria-haspopup="dialog">'+esc(value||'未設定')+'</button>':esc(value||'—'))+'</td>';
}
const ruleNames={uatPagcorRequired:'UAT 需 Pagcor 驗證',prodPagcorRequired:'PROD 需 Pagcor 驗證',directoryJackpots:'彩金'};
function pendingRuleKey(){
 const uid=window.__omniplaySession?.authUid;
 return uid?'omniplay:unsaved-rules:'+uid:null;
}
function pendingRules(){
 try{const id=pendingRuleKey(),list=id&&JSON.parse(sessionStorage.getItem(id)||'[]');return Array.isArray(list)?list:[]}catch{return []}
}
function rememberRule(u,key,value){
 const id=pendingRuleKey();
 if(!id)return false;
 const next=pendingRules().filter(r=>r.id!==u.id||r.key!==key);
 if(value!==undefined)next.push({id:u.id,key,value,expected:u[key]});
 try{sessionStorage.setItem(id,JSON.stringify(next))}catch{return false}
 showPendingRules();return true;
}
function showPendingRules(){
 const list=$('#pendingDirectoryRules');
 if(!list)return;
 list.replaceChildren();
 for(const draft of pendingRules()){
  const u=state.customers.find(c=>c.id===draft.id);
  if(!u||!Object.hasOwn(ruleNames,draft.key))continue;
  if(draft.key==='directoryJackpots'?!Array.isArray(draft.value)||draft.value.some(v=>typeof v!=='string'):typeof draft.value!=='boolean')continue;
  const row=document.createElement('div'),retry=document.createElement('button'),discard=document.createElement('button');
  const value=Array.isArray(draft.value)?jackpotLabels(draft.value).join('、')||'清空':draft.value?'勾選':'取消勾選';
  row.className='ir-notice';row.setAttribute('role','status');
  row.textContent='雲端配額不足，僅暫存於此分頁。'+u.name+' '+(u.domain||'')+' · '+ruleNames[draft.key]+' → '+value;
  retry.textContent='重試儲存';discard.textContent='捨棄暫存';
  discard.onclick=()=>rememberRule(u,draft.key);
  retry.onclick=async()=>{
   retry.disabled=discard.disabled=true;
   try{
    await persistDirectoryRule(u,draft.key,draft.value,draft);
    rememberRule(u,draft.key);
    if(list.isConnected)renderCustomers({editedId:u.id});
   }catch(e){alert(isRuleQuota(e)?'雲端配額仍不足，請稍後再試。':firebaseError(e))}
   finally{retry.disabled=discard.disabled=false}
  };
  row.append(retry,discard);list.append(row);
 }
}
function isRuleQuota(error){return /resource-exhausted|quota exceeded/i.test([error?.code,error?.message].join(' '))}
async function persistDirectoryRule(u,key,value,draft=null){
 if(!['uatPagcorRequired','prodPagcorRequired','directoryJackpots'].includes(key)||!u.id)throw Error('無法辨識平台或設定欄位');
 const expected=draft?draft.expected:u[key];
 const write=saveQueue.catch(()=>{}).then(async()=>{
  if(!cloud||!window.__omniplayCanEdit||!canAccessPlatformList())throw Error('請確認登入狀態及平台編輯權限');
  await runTransaction(db,async tx=>{
   const snap=await tx.get(ref);
   const customers=snap.data()?.customers;
   if(!Array.isArray(customers))throw Error('找不到平台列表，請重新載入');
   const matches=customers.filter(item=>item.id===u.id);
   if(matches.length!==1)throw Error('平台資料已變動，請重新載入');
   const current=matches[0];
   if(JSON.stringify(current[key])===JSON.stringify(value))return;
   if(JSON.stringify(current[key])!==JSON.stringify(expected))throw Error('此欄位已由其他人修改，請重新載入後再確認');
   tx.update(ref,{customers:customers.map(item=>item===current?{...item,[key]:value}:item),updatedAt:new Date().toISOString()});
  });
  const wasClean=savedWorkspaceSignature===workspaceDataSignature();
  u[key]=value;
  const active=state.customers.find(item=>item.id===u.id);
  if(active)active[key]=value;
  if(wasClean)savedWorkspaceSignature=workspaceDataSignature();
 });
 saveQueue=write.catch(()=>{});
 return write;
}
function bindDirectoryRules(tr,u,lines,summary){
 const fields=tr.querySelectorAll('.rule-cell input,.pick-jackpots');
 async function commit(key,value){
  if(!cloud||!window.__omniplayCanEdit||!canAccessPlatformList()||!state.customers.includes(u))return false;
  fields.forEach(el=>el.disabled=true);
  try{
   await persistDirectoryRule(u,key,value);
   if(pendingRules().some(r=>r.id===u.id&&r.key===key))rememberRule(u,key);
  }catch(error){
   console.error('Platform rule save',error);
   if(isRuleQuota(error)){
    if(!rememberRule(u,key,value))alert('雲端配額不足，設定未儲存，請稍後再試。');
   }else alert((u.name||u.domain)+' 設定未儲存。'+firebaseError(error));
   return false;
  }finally{fields.forEach(el=>el.disabled=false)}
  if(summary){
   summary.querySelectorAll('.rule-cell').forEach(el=>el.remove());
   summary.lastElementChild.insertAdjacentHTML('beforebegin',ruleCells(lines));
  }
  return true;
 }
 for(const box of tr.querySelectorAll('[data-rule]'))box.onchange=async()=>{
  if(!await commit(box.dataset.rule,box.checked))box.checked=!!u[box.dataset.rule];
 };
 const button=tr.querySelector('.pick-jackpots');
 if(!button)return;
 button.onclick=async()=>{
  const panel=document.createElement('div');
  panel.className='jackpot-picker';panel.setAttribute('popover','auto');panel.setAttribute('role','dialog');panel.setAttribute('aria-label','選擇彩金');
  panel.innerHTML='<header><strong>彩金</strong>可多選</header><div class="jackpot-grid">載入中…</div><footer><button type="button" class="secondary">取消</button><button type="button" class="primary" disabled>套用</button></footer>';
  button.parentElement.append(panel);
  const grid=panel.querySelector('.jackpot-grid'),[cancel,apply]=panel.querySelectorAll('footer button');
  const place=()=>{
   const r=button.getBoundingClientRect(),height=panel.offsetHeight;
   panel.style.left=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,r.right-panel.offsetWidth))+'px';
   panel.style.top=Math.max(8,Math.min(innerHeight-height-8,r.bottom+height+12<innerHeight?r.bottom+5:r.top-height-5))+'px';
  };
  panel.ontoggle=e=>{if(e.newState==='closed')panel.remove()};
  cancel.onclick=()=>panel.hidePopover();
  panel.showPopover();place();
  const selected=u.directoryJackpots||[],options=[...new Set([...await directoryJackpotOptions(),...selected])];
  if(!panel.isConnected)return;
  grid.replaceChildren();
  for(const name of options){
   const label=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.value=name;box.checked=selected.includes(name);
   label.append(box,document.createTextNode(name));grid.append(label);
  }
  apply.disabled=false;place();
  apply.onclick=async()=>{
   const next=Array.from(grid.querySelectorAll('input:checked'),box=>box.value);
   panel.hidePopover();
   if(await commit('directoryJackpots',next))button.textContent=jackpotLabels(next).join('、')||'未設定';
  };
 };
}
function labelPlatformCard(row){
 const en=customerLanguage==='en';
 const labels=en?['Platform','Domain','Game List','Type','Progress','Launch date','Communication groups','Notes']:['平台名稱','客戶域名','GAME LIST','客戶類型','對接進度','上線日期','通訊群組','備註'];
 const fields=row.cells.length===8?[0,1,6,7]:[0,1,2,3,4,5,6,7];
 fields.forEach((field,index)=>{
  const cell=row.cells[index];
  if(field!==0)cell.dataset.fieldLabel=labels[field];
  if(field===7&&cell.textContent.trim()==='—')cell.dataset.mobileEmpty='';
 });
}
function gameCustomerBlocks(children){
 const buckets=new Map();
 for(const row of children){
  const name=String(row.name||'').toLowerCase().replace(/\s+/g,'');
  const key=name?JSON.stringify([row.groupId||'',name]):row;
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(row);
 }
 return [...buckets.values()];
}
function branchSummary(lines){
 const domains=lines.map(u=>u.domain||u.username||'—');
 return {domains:domains.join('、')};
}
function renderCustomers({editedId}={}){if(pendingGroupPermissions?.(()=>renderCustomers({editedId})))return;if(!canAccessPlatformList()){alert('此帳號沒有「所有平台列表」權限');renderPage();return}
const oldViewport=$('#workspace .platform-table-wrap');
const expandedLines=new Set(Array.from(oldViewport?.querySelectorAll('tr[data-branch-open="true"]')||[],tr=>tr.dataset.branchKey));
const previousSearch=$('#platformDirectorySearch')?.value||'';
const filtersExpanded=$('#toggleDirectoryFilters')?.getAttribute('aria-expanded')==='true';
const previousFilters=Object.fromEntries(Array.from(document.querySelectorAll('.dir-options button[aria-pressed="true"]'),b=>[b.name,b.value]));
const view=$('#directoryView')?.value==='game'?'game':'platform';
const oldTop=oldViewport?.scrollTop||0;
const oldLeft=oldViewport?.scrollLeft||0;
const rowSelector=editedId?'tr[data-platform-id="'+CSS.escape(String(editedId))+'"]':null;
const oldRow=rowSelector&&oldViewport?.querySelector(rowSelector);
const rowOffset=oldRow?oldRow.getBoundingClientRect().top-oldViewport.getBoundingClientRect().top:null;
dispose();syncResourceNavigation(false);rememberView('customers');$('#customerBtn').classList.add('active');document.querySelectorAll('.category-head.active').forEach(element=>element.classList.remove('active'));
$('.topbar').classList.add('hidden');
$('#emptyState').classList.add('hidden');
const w=$('#workspace');
w.className='workspace platform-list-workspace';
w.classList.remove('hidden');
$('#breadcrumb').textContent='系統管理';
$('#pageTitle').textContent='所有平台列表';
$('#addPageBtn').disabled=true;
const groups=state.customerGroups,customers=state.customers;
const directory=()=>platformDirectoryGroups(customers,groups,'platform');
const notice=state.irGameNotice??'IR 平台僅適用通過 Pagcor 驗證的 OP 遊戲。';
const noteFor=u=>view==='game'?(u.gameNotes??u.notes):u.notes;
const contactsFor=lines=>{
 const unique=new Map();
 for(const line of lines)for(const item of contactGroupsOf(line))unique.set(JSON.stringify([item.app,item.name]),item);
 return [...unique.values()].map(item=>'<div class="contact-line"><span>'+esc(item.app)+'</span> <div>'+esc(item.name)+'</div></div>').join('')||'—';
};
const filterFields={customerType:'客戶類型',progress:'對接進度',groupId:'所屬群組 / GAME LIST 權限'};
const byId=new Map(customers.map(u=>[String(u.id),u]));
w.innerHTML=`<style>
.platform-list-workspace .platform-directory{background:#fff;border:1px solid #e4eaf3;border-radius:12px;overflow:hidden}
/* Keep navigation and directory controls fixed; scroll only the table viewport. */
.main:has(> .platform-list-workspace){display:flex;flex-direction:column;min-height:0;overflow:hidden}
#workspace.platform-list-workspace{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}
.platform-list-workspace>.customer-hero,.platform-list-workspace>#platformAdminPermissions{flex:0 0 auto}
.platform-list-workspace .platform-directory{display:flex;flex-direction:column;flex:1;min-height:0}
.platform-list-workspace .platform-directory .platform-table-wrap{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable}
.platform-list-workspace .platform-directory thead th{position:sticky;top:0;z-index:5;box-shadow:0 1px 0 #dce5f0}

.platform-list-workspace .platform-directory table{width:100%;border-collapse:collapse;table-layout:fixed;min-width:1000px}
.platform-list-workspace .platform-directory th{padding:12px 14px;text-align:left;font-size:12px;color:#65758c;background:#f4f7fb;border-bottom:1px solid #e3eaf3}
.platform-list-workspace .platform-directory td{padding:11px 14px;border-bottom:1px solid #eef1f6;font-size:13px;color:#26364e;vertical-align:middle}
.platform-list-workspace .platform-directory tbody tr:hover{background:#f9fbff}
.platform-list-workspace .platform-directory .platform-group-heading td{background:#eef4fd;color:#285d9f;font-weight:650;padding:9px 14px;border-top:1px solid #dce7f6}
.platform-list-workspace .platform-directory .platform-group-member td{background:#f8fbff}
.platform-list-workspace .platform-directory .platform-group-member td:first-child{border-left:3px solid #b8cff1}
.platform-list-workspace .platform-directory .platform-block-end td{border-bottom:1px solid #cddbed}
#workspace.platform-list-workspace .platform-directory tr>:first-child{text-align:left!important;padding-inline-start:14px}
#workspace.platform-list-workspace .platform-directory tr.platform-group-heading>td:first-child{text-align:center!important;padding-inline:14px}
.directory-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;flex:none}
.directory-controls select,#platformDirectorySearch{border:1px solid #cdd9e9;border-radius:8px;padding:8px 12px;background:white;color:#234369;min-width:0}
#platformDirectorySearch{width:min(24rem,100%);margin:0}
#directorySummary{font-size:13px;color:#405b7d}
#platformRows tr[hidden]{display:none!important}
.platform-list-workspace .platform-directory .platform-relation{font-size:12px;font-weight:400;color:#536d91;margin-left:12px}
.platform-list-workspace .platform-directory .platform-group-heading .platform-action-row{justify-content:flex-end}
.platform-list-workspace .platform-directory .platform-action-row{display:flex;justify-content:flex-end;align-items:center;gap:6px}
.platform-list-workspace .platform-directory .platform-action-row button{background:#fff;border:1px solid #dce5f0;border-radius:7px;color:#426080;padding:5px 9px;font-size:12px;cursor:pointer}
.platform-list-workspace .platform-directory .platform-action-row .platform-add-child{background:#e7f0ff;border-color:#c9ddff;color:#245cb2}
.platform-list-workspace .platform-directory .platform-action-row .customer-delete,.platform-list-workspace .platform-directory .platform-action-row .platform-remove-parent{color:#b45a63}
.platform-list-workspace .platform-directory .platform-group-pill{display:inline-block;padding:3px 8px;background:#edf3fd;border-radius:6px;color:#315f9c;font-size:12px}
.platform-list-workspace .platform-directory .platform-muted{color:#a0aabb}
.platform-list-workspace .platform-directory .platform-notes{white-space:pre-wrap;overflow-wrap:anywhere;max-width:none;line-height:1.5}
.platform-directory .branch-toggle{border:0;background:transparent;color:#224778;cursor:pointer;font:inherit;font-weight:600;padding:5px 0;text-align:left}
.platform-directory .branch-toggle small{margin-left:6px;color:#376396;background:#e5effc;padding:3px 6px;border-radius:6px;white-space:nowrap}
.platform-directory .branch-summary td{overflow-wrap:anywhere;line-height:1.55}
.platform-directory .branch-detail td:first-child strong{padding-left:14px;color:#587394;font-weight:400}
.platform-directory tr[hidden]{display:none!important}
.platform-list-workspace .platform-directory tr.platform-ended td{background:#fff2f2;color:#73232a}
.platform-list-workspace .platform-directory tr.platform-ended td:first-child{border-left:3px solid #cf4451}
.platform-list-workspace .platform-directory tr.platform-ended:hover td{background:#ffe6e7}
.platform-ended .ended-label{display:inline-block;color:#971b2c;background:#ffdadd;border:1px solid #f4b8bf;padding:2px 9px;border-radius:14px;font-weight:700;white-space:nowrap}
#workspace .platform-directory table{min-width:${view==='game'?1320:1280}px}
#workspace .platform-directory td{overflow-wrap:anywhere}
#workspace .ir-notice{background:#fff6df;color:#78490c;display:flex;align-items:center;gap:8px;font-size:13px;border-radius:8px;margin:0 0 8px;padding:6px 10px;flex:none}
.ir-notice span{overflow-wrap:anywhere;max-height:4em;overflow:auto;white-space:pre-wrap}
.ir-notice button{border:none;background:transparent;color:#285d9f;white-space:nowrap;padding:4px;cursor:pointer}
#workspace .customer-hero>.ir-notice{margin:0 auto 0 0;min-width:0;border-radius:8px}
#workspace .customer-hero>:is(:first-child,.customer-tools){flex-shrink:0}
#workspace .directory-controls{margin-bottom:5px;gap:6px}
#workspace .directory-controls>:is(#directoryView,#platformDirectorySearch,#resetDirectory,#toggleDirectoryFilters){box-sizing:border-box;height:42px!important;min-height:42px!important;margin:0!important;align-self:center;padding-block:0!important}
#workspace .directory-controls:has(#toggleDirectoryFilters[aria-expanded=false]) :is(#dirType,#resetDirectory),#workspace .directory-controls:has(#toggleDirectoryFilters[aria-expanded=false])+#dirOther{display:none}
#workspace #toggleDirectoryFilters[aria-expanded=true]{background:#e8f1ff;color:#17579f;border-color:#94baf0}
#workspace :is(#dirType,#dirOther) .dir-strip{box-sizing:border-box;height:42px;padding-block:0}
#workspace .dir-options button{padding-block:3px}
#dirType{flex:1 1 345px;min-width:0}
#dirOther{display:grid;gap:4px;margin-bottom:8px;flex:none;min-width:0}
.dir-strip{display:flex;align-items:center;gap:6px;padding:3px 6px;background:white;border:1px solid #e0e7f1;border-radius:8px;min-width:0}
.dir-strip>strong{font-size:12px;font-weight:600;color:#465b76;white-space:nowrap;padding:0 5px}
.dir-options{display:flex;align-items:center;overflow-x:auto;scrollbar-width:thin;min-width:0;gap:2px}
.dir-options button{display:flex;align-items:center;gap:7px;white-space:nowrap;border:0;border-radius:6px;padding:5px 10px;color:#465b76;background:white;font-size:12px;cursor:pointer}
.dir-options button:hover{background:#f0f5fb}
.dir-options b{border-radius:4px;background:#eef1f5;padding:2px 6px;font-weight:500;font-variant-numeric:tabular-nums}
.dir-options button[aria-pressed=true]{background:#e8f1ff;color:#17579f}
.dir-options button[aria-pressed=true] b{background:#d5e6ff}
@media(max-width:1100px){#workspace .customer-hero{flex-wrap:wrap;gap:6px}#workspace .customer-hero>.ir-notice{margin:0}}
@media(max-width:700px){
 #workspace .directory-controls #directorySummary{grid-column:2;grid-row:2;text-align:right}
 #toggleDirectoryFilters{grid-column:1;grid-row:2}
 #resetDirectory{grid-column:1/-1;grid-row:4;font-size:12px}
 #workspace .directory-controls>:is(#resetDirectory,#toggleDirectoryFilters){height:34px!important;min-height:34px!important}
 #dirType{grid-column:1/-1}
 #workspace .ir-notice{font-size:12px;padding:2px 8px}
 .dir-strip{padding:2px;gap:2px}
 .dir-strip>strong{font-size:0}
 .dir-strip>strong:before{content:attr(data-short);font-size:12px}
 .dir-options button{padding:5px 7px;gap:4px}
}
#workspace.platform-list-workspace .platform-directory.game-directory tr.platform-group-heading>td:first-child{text-align:center!important}
#workspace .game-directory .rule-cell{padding:6px;text-align:center;overflow-wrap:anywhere;font-size:12px}
#workspace .game-directory .rule-cell input[type=checkbox]{width:16px;height:16px;margin:0;accent-color:#437feb;vertical-align:middle;cursor:pointer}
#workspace .game-directory .rule-cell input:disabled{cursor:default}
#workspace .game-directory .pick-jackpots{display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%;padding:6px 8px;border-radius:7px;background:#fff;border:1px solid #dae3f0;color:#345374;text-align:left;line-height:1.5;font-size:12px;cursor:pointer;overflow-wrap:anywhere}
.pick-jackpots:after{content:"▾";color:#627792}
.jackpot-picker{position:fixed;inset:auto;margin:0;box-sizing:border-box;width:min(690px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;padding:14px;background:white;border:1px solid #dbe4f0;border-radius:12px;box-shadow:0 8px 36px #193f702b;color:#203550;text-align:left}
.jackpot-picker header,.jackpot-picker footer{display:flex;gap:9px;align-items:center;font-size:13px}
.jackpot-picker footer{justify-content:flex-end}
.jackpot-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}
.jackpot-grid label{display:flex;gap:8px;align-items:center;margin:0;padding:9px;border:1px solid #dfe5ee;border-radius:8px;font-size:13px;cursor:pointer}
.jackpot-grid input{flex:none}
.jackpot-grid label:has(:checked){background:#edf5ff;border-color:#99beed;color:#235993}
@media(max-width:640px){.jackpot-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style><div class="customer-hero"><div><div class="eyebrow">PLATFORM DIRECTORY</div><h2>所有平台列表</h2><p>${view==="game"?"同一客戶的分線合併顯示，展開可查看及編輯各分線。":"保留自訂分類，其餘依平台名稱、客戶域名分組。"}</p></div><div class="ir-notice"><span id="irNoticeText">${esc(notice)}</span>${window.__omniplayCanEdit?'<button id="editIrNotice">編輯提醒</button>':''}</div><div class="customer-tools">${window.__omniplayCanEdit?'<button class="secondary" id="directorySortBtn">'+(customerLanguage==='en'?'Arrange Groups':'編輯順序')+'</button>':''}${canManageGroupCategories()?'<button type="button" class="secondary" id="groupManagerBtn">'+(customerLanguage==='en'?'Group Categories':'群組分類管理')+'</button>':''}<button class="primary" id="newPlatform">＋ 新增平台</button></div></div>

<div id="pendingDirectoryRules" style="max-height:22vh;overflow:auto;flex:none"></div><div class="directory-controls"><select id="directoryView" aria-label="檢視方式"><option value="platform">依平台</option><option value="game">依 GAME LIST</option></select><input type="search" id="platformDirectorySearch" aria-label="搜尋平台、域名、群組或備註" placeholder="搜尋平台、域名、群組或備註"><button type="button" class="secondary" aria-controls="dirType dirOther resetDirectory" aria-expanded="${filtersExpanded}" id="toggleDirectoryFilters">篩選</button><div id="dirType"></div><button id="resetDirectory" class="secondary">清除篩選</button><span id="directorySummary" role="status"></span></div><div id="dirOther"></div><section class="platform-directory${view==='game'?' game-directory':''}"><div class="platform-table-wrap"><table><thead><tr>${view==="game"?`<th style="width:13%">平台名稱</th><th style="width:10%">客戶域名</th><th style="width:22%">通訊群組</th><th style="width:18%">GAME LIST 備註</th><th title="勾選代表需要驗證，變更後自動儲存。多分線請展開設定。" style="width:7%;padding-inline:4px">UAT<br>需 Pagcor 驗證</th><th title="勾選代表需要驗證，變更後自動儲存。多分線請展開設定。" style="width:7%;padding-inline:4px">PROD<br>需 Pagcor 驗證</th><th style="width:13%">彩金</th><th style="width:10%;text-align:right">操作</th>`:`<th style="width:10%">平台名稱</th><th style="width:6%">客戶域名</th><th style="width:12%">所屬群組 / GAME LIST 權限</th><th style="width:6%">客戶類型</th><th style="width:10%">對接進度</th><th style="width:7%">上線日期</th><th style="width:22%">通訊群組</th><th style="width:14%">平台備註</th><th style="width:13%;text-align:right">操作</th>`}</tr></thead><tbody id="platformRows"></tbody></table></div><div id="platformEmpty" class="empty-mini hidden"><strong>尚未建立平台</strong></div></section>`;
showPendingRules();
const rows=$('#platformRows');
const search=$('#platformDirectorySearch');
search.value=previousSearch;
const selector=$('#directoryView');
selector.value=view;
selector.onchange=()=>{w.querySelector(".platform-table-wrap").scrollTo(0,0);renderCustomers()};
const sections=view==='game'?platformDirectoryGroups(customers,groups,'game'):directory();
sections.forEach(({children,ungrouped,parentName,relation})=>{
 const isGrouped=!ungrouped;
 if(ungrouped){
 const heading=document.createElement('tr');heading.className='platform-group-heading platform-ungrouped-heading';
  heading.innerHTML=`<td colspan="9">未分組平台 <span class="platform-relation">各平台獨立</span></td>`;
 rows.append(heading);
 }
 if(isGrouped){
 const heading=document.createElement('tr');heading.className='platform-group-heading';
 heading.innerHTML=view==='game'?`<td colspan="8">${esc(parentName)}</td>`:`<td colspan="9">${esc(parentName)} <span class="platform-relation">${esc(children.length===1&&relation==='相同所屬群組'?'所屬群組':relation)}</span></td>`;
 rows.append(heading);
 }
 const blocks=view==='game'?gameCustomerBlocks(children):[children];
 let childIndex=0;
 for(const lines of blocks){
 let summary=null;
 if(view==='game'&&lines.length>1){
  const first=lines[0],key=JSON.stringify([first.groupId||'',first.name]),info=branchSummary(lines);
  summary=document.createElement('tr');
  summary.className='platform-group-member branch-summary';
  summary.dataset.branchKey=key;
  summary.innerHTML=`<td><button type="button" class="branch-toggle"><span></span> ${esc(first.name)}<small>${lines.length} 分線</small></button></td>
   <td>${esc(info.domains)}</td>
<td>${contactsFor(lines)}</td><td>${lines.some(noteFor)?'有備註':'—'}</td>${ruleCells(lines)}
   <td><div class="platform-action-row"><button type="button" class="platform-edit"></button></div></td>`;
  const toggle=summary.querySelector('.branch-toggle'),action=summary.querySelector('.platform-edit');
  const update=()=>{
   const open=expandedLines.has(key);
   summary.dataset.branchOpen=String(open);
   toggle.querySelector('span').textContent=open?'▾':'▸';
   action.textContent=open?'收合':'展開';
   for(const button of [toggle,action])button.setAttribute('aria-expanded',String(open));
  };
  toggle.onclick=action.onclick=()=>{
   if(expandedLines.has(key))expandedLines.delete(key);else expandedLines.add(key);
   update();filterPlatformRows();
  };
  update();labelPlatformCard(summary);rows.append(summary);
 }
 lines.forEach(u=>{
 const group=groups.find(g=>g.id===u.groupId);
 const tr=document.createElement('tr');
 tr.dataset.live=String(['正式上線','正式發行'].includes(u.progress));
 tr.dataset.platformId=u.id;
 tr.dataset.groupName=group?.name||'未設定';
 tr.className=[isGrouped?'platform-group-member':'platform-standalone',summary?'branch-detail':'',childIndex++===children.length-1?'platform-block-end':''].filter(Boolean).join(' ');
 tr.innerHTML=`<td><strong>${esc(u.name||'未命名')}</strong></td><td>${esc(u.domain||u.username||'—')}</td>${view==="game"?"":`<td>${group?'<span class="platform-group-pill">'+esc(group.name)+'</span>':'<span class="platform-muted">未設定</span>'}</td><td>${esc(u.customerType||'—')}</td><td>${esc(u.progress||'—')}</td><td>${esc(formatLaunchDate(u.launchDate))}</td>`}<td>${contactsFor([u])}</td><td><div class="platform-notes" title="${esc(noteFor(u)||'')}">${esc(noteFor(u)||'—')}</div></td>${view==='game'?ruleCells([u]):''}<td><div class="platform-action-row">${ungrouped?'<button type="button" class="platform-create-category">建立分類</button>':''}<button type="button" class="platform-edit">編輯</button><button type="button" class="customer-delete">刪除</button></div></td>`;
 if(view==='platform'&&u.progress==='已終止'){
  tr.classList.add('platform-ended');
  tr.cells[4].innerHTML='<span class="ended-label">已終止</span>';
 }
 if(ungrouped)tr.querySelector('.platform-create-category').onclick=()=>openPlatformDirectoryEditor([u],u.name||'新分類');
 tr.querySelector('.platform-edit').onclick=()=>openCustomerDialog(u.groupId,u);
 tr.querySelector('.customer-delete').onclick=()=>{if(!confirm(`確定刪除平台「${u.name}」？`))return;state.customers=state.customers.filter(customer=>customer.id!==u.id);save();renderCustomers()};
 if(view==='game')bindDirectoryRules(tr,u,lines,summary);
 labelPlatformCard(tr);rows.append(tr);
 });
 }
});
const controls=Object.entries(filterFields).map(([key,title])=>{
 const strip=document.createElement('div'),label=document.createElement('strong'),rail=document.createElement('div');
 strip.className='dir-strip';label.textContent=title;label.dataset.short=key==='groupId'?'GAME LIST':title;
 rail.className='dir-options';rail.setAttribute('role','group');rail.setAttribute('aria-label',title);
 strip.append(label,rail);$(key==='customerType'?'#dirType':'#dirOther').append(strip);
 const control={name:key,value:'',buttons:[]};
 const values=[...new Set(customers.map(u=>u[key]||''))];
 for(const value of [null,...values]){
  const button=document.createElement('button'),count=document.createElement('b');
  button.type='button';button.name=key;button.value=value===null?'':JSON.stringify(value);
  button.textContent=value===null?'全部':(key==='groupId'?groups.find(g=>g.id===value)?.name:value)||'未設定';
  button.append(count);rail.append(button);
  if(previousFilters[key]===button.value)control.value=button.value;
  button.onclick=()=>{control.value=control.value===button.value?'':button.value;search.oninput()};
  control.buttons.push({button,count,value});
 }
 return control;
});
const toggleFilters=$('#toggleDirectoryFilters');
toggleFilters.onclick=()=>{
 const open=toggleFilters.getAttribute('aria-expanded')!=='true';
 toggleFilters.setAttribute('aria-expanded',String(open));
 if(open)for(const rail of w.querySelectorAll('.dir-options')){
  const active=rail.querySelector('[aria-pressed=true]');
  if(active?.value)rail.scrollLeft+=active.getBoundingClientRect().left-rail.getBoundingClientRect().left;
 }
};
$('#resetDirectory').onclick=()=>{controls.forEach(s=>s.value='');search.value='';search.oninput();w.querySelectorAll('.dir-options').forEach(el=>el.scrollLeft=0)};
$('#editIrNotice')?.addEventListener('click',async event=>{
 if(!window.__omniplayCanEdit||!canAccessPlatformList()||!cloud)return;
 const next=prompt('編輯 IR 平台提醒',state.irGameNotice??notice)?.trim();
 if(!next||next===(state.irGameNotice??notice))return;
 const button=event.currentTarget,previous=state.irGameNotice;
 button.disabled=true;state.irGameNotice=next;
 try{await saveNow(true);$('#irNoticeText')?.replaceChildren(next)}
 catch(error){state.irGameNotice=previous;alert('提醒儲存失敗，請重試')}
 finally{button.disabled=false}
});
function filterPlatformRows(){
 const selected=controls.filter(s=>s.value).map(s=>[s.name,JSON.parse(s.value)]);

 const normalizeSearch=value=>value.toLowerCase().replace(/\s+/g,'');
 const query=normalizeSearch(search.value);
 toggleFilters.textContent=selected.length?'篩選 ('+selected.length+')':'篩選';
 const filtering=!!query||selected.length>0;
 const queried=new Set();
 for(const row of rows.querySelectorAll('tr[data-platform-id]')){
  if(!query||normalizeSearch(row.dataset.groupName).includes(query)||(view==="game"?[0,1,2,3]:[0,1,6,7]).some(i=>normalizeSearch(row.cells[i].textContent).includes(query)))queried.add(row.dataset.platformId);
 }
 for(const control of controls){
  const subset=customers.filter(u=>queried.has(String(u.id))&&selected.every(([key,value])=>key===control.name||(u[key]||'')===value));
  for(const {button,count,value} of control.buttons){
   button.setAttribute('aria-pressed',String(button.value===control.value));
   count.textContent=value===null?subset.length:subset.filter(u=>(u[control.name]||'')===value).length;
  }
 }
 const names=new Set(),live=new Set();
 let count;
 let heading=null;
 let matches=0;
 let collapsed=false;
 for(const row of rows.rows){
  if(row.classList.contains('branch-summary')){
   row.hidden=filtering;
   collapsed=!filtering&&row.dataset.branchOpen!=='true';
   continue;
  }
  if(row.classList.contains('platform-group-heading')){
   heading=row;
   heading.hidden=true;
   count=0;
   if(!heading.querySelector('.matched-count'))heading.cells[0].appendChild(Object.assign(document.createElement('small'),{className:'matched-count'}));
   continue;
  }
  const record=byId.get(row.dataset.platformId);
  const matchesQuery=record&&queried.has(row.dataset.platformId)&&selected.every(([key,value])=>(record[key]||'')===value);
  row.hidden=!matchesQuery||(collapsed&&row.classList.contains('branch-detail'));
  if(matchesQuery){
   heading.hidden=false;
   matches++;
   heading.querySelector('.matched-count').textContent=' · '+(++count)+' 筆';
   const name=normalizeSearch(row.cells[0].textContent);
   names.add(name);
   if(row.dataset.live==='true')live.add(name);
  }
 }
 $('#directorySummary').textContent=names.size+' 個平台 · '+matches+' 筆資料 · '+live.size+' 個平台已上線';
 const empty=$('#platformEmpty');
 empty.querySelector('strong').textContent=customers.length?'找不到符合的平台':'尚未建立平台';
 empty.classList.toggle('hidden',matches>0);
 $('.platform-table-wrap').classList.toggle('hidden',matches===0);
}
search.oninput=()=>{filterPlatformRows();$('.platform-table-wrap').scrollTop=0};
filterPlatformRows();
for(const rail of w.querySelectorAll('.dir-options')){
 const active=rail.querySelector('[aria-pressed=true]');
 if(active?.value)rail.scrollLeft=active.getBoundingClientRect().left-rail.getBoundingClientRect().left;
}
const sortButton=$('#directorySortBtn');
if(sortButton)sortButton.onclick=()=>openDirectorySort(sections,{
 game:view==='game',
 en:customerLanguage==='en',
 save:async changes=>{
  if(!cloud||!window.__omniplayCanEdit||!canAccessPlatformList())throw Error('Directory unavailable');
  const previous=state.customers;
  state.customers=previous.map(row=>({...row,...changes.get(row.id)}));
  try{await saveNow(true);}catch(error){state.customers=previous;throw error;}
  renderCustomers();
 }
});
$('#groupManagerBtn')?.addEventListener('click',openGroupManager);
$('#newPlatform').onclick=()=>openCustomerDialog();
if(oldViewport){
 const viewport=w.querySelector('.platform-table-wrap');
 viewport.scrollLeft=oldLeft;
 viewport.scrollTop=oldTop;
 const editedRow=rowOffset!==null&&viewport.querySelector(rowSelector);
 if(editedRow&&!editedRow.hidden){
  viewport.scrollTop+=editedRow.getBoundingClientRect().top-viewport.getBoundingClientRect().top-rowOffset;
 }
}
}
function openPlatformDirectoryEditor(children=[],name=''){
 const previous=new Set(children.map(u=>u.id));
 const groupId=children.find(u=>u.directoryGroupId)?.directoryGroupId||uid('directory');
 const dialog=document.createElement('dialog');
 dialog.style.cssText='width:min(640px,94vw);max-height:85vh;border:1px solid #cbd8e8;border-radius:14px;background:#fff;color:#26364e;padding:22px';
 dialog.innerHTML=`<form><h3 style="margin-top:0">編輯平台群組</h3><label>群組名稱<input name="name" required maxlength="100" value="${esc(name)}" style="display:block;width:100%;margin:8px 0 16px;padding:10px"></label><p>勾選要加入的平台；取消勾選會移至未分組平台，平台資料及 GAME LIST 權限不變。</p><div style="max-height:45vh;overflow:auto;border:1px solid #dce5f0;border-radius:8px">${state.customers.map((u,i)=>`<label style="display:flex;align-items:center;gap:10px;padding:10px;border-bottom:1px solid #eef1f6"><input type="checkbox" name="platform" value="${i}" ${previous.has(u.id)?'checked':''}><span>${esc(u.name||'未命名')} · ${esc(u.domain||u.username||'—')}${u.directoryGroupId&&u.directoryGroupId!==groupId?'（目前：'+esc(u.directoryGroupName||'其他群組')+'）':''}</span></label>`).join('')}</div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px"><button type="button" class="secondary" data-cancel>取消</button><button type="submit" class="primary">儲存</button></div></form>`;
 document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
 dialog.querySelector('form').onsubmit=e=>{
 e.preventDefault();const nextName=dialog.querySelector('[name="name"]').value.trim();
 if(!nextName)return;
 const selected=new Set([...dialog.querySelectorAll('[name="platform"]:checked')].map(input=>state.customers[Number(input.value)].id));
 if(!selected.size){alert('請至少選擇一個平台；如需移出全部平台，請使用解除群組。');return}
 state.customers.forEach(u=>{if(selected.has(u.id)){u.directoryGroupId=groupId;u.directoryGroupName=nextName}else if(previous.has(u.id)){u.directoryGroupId=null;u.directoryAutoGroupDisabled=true;delete u.directoryGroupName}});
 save();dialog.close();renderCustomers();
 };
 dialog.showModal();
}
function renderGroup(g){g.allowedPages||=[];
const w=$('#workspace'),members=state.customers.filter(u=>u.groupId===g.id);
$('#breadcrumb').textContent='系統管理 / 群組分類';
$('#pageTitle').textContent=g.name;
w.innerHTML=`<div class="permission-top"><button id="backCustomers" class="secondary">← 返回群組列表</button></div><div class="customer-hero"><div><div class="eyebrow">CUSTOMER GROUP</div><h2>👥 ${esc(g.name)}</h2><p>${members.length} 位客戶・目前可看 ${g.allowedPages.length} 個頁面</p></div><div class="customer-tools"><button class="secondary" id="groupPermission">⚙ 設定群組權限</button><button class="primary" id="addGroupCustomer">＋ 新增客戶</button></div></div><section class="admin-card"><div class="card-head"><h3>群組客戶</h3><span>${members.length} 位</span></div><div id="groupMembers"></div></section>`;
const list=$('#groupMembers');
if(!members.length)list.innerHTML='<div class="empty-mini"><div>👤</div><strong>這個群組還沒有客戶</strong><span>按右上「新增客戶」建立第一位客戶</span></div>';
members.forEach(u=>{const d=document.createElement('div');
d.className='customer-item';
d.innerHTML=`<div class="customer-avatar">${esc((u.name||'?').slice(0,1).toUpperCase())}</div><div class="customer-main"><strong>${esc(u.name)}</strong><div class="file-meta">${esc(u.domain||u.username||'未填域名')}・${esc(u.customerType||'一般客戶')}・${esc(u.progress||'尚未開始')}</div></div><div class="customer-access"><span>沿用群組權限</span><button type="button" class="customer-delete">刪除客戶</button></div>`;
d.querySelector('.customer-delete').onclick=e=>{e.stopPropagation();if(!confirm(`確定要刪除客戶「${u.name}」嗎？\n刪除後無法復原。`))return;state.customers=state.customers.filter(customer=>customer.id!==u.id);save();renderGroup(g)};
list.append(d)});
$('#backCustomers').onclick=renderCustomers;
$('#addGroupCustomer').onclick=()=>openCustomerDialog(g.id);
$('#groupPermission').onclick=()=>editGroupPermissions(g)}
function fillCustomerOptionSelect(id,items,allowEmpty=false){const sel=$(id);
sel.innerHTML=(allowEmpty?'<option value="">未設定</option>':'')+items.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}function openGroupDialog(){$('#groupName').value='';
$('#groupDialog').showModal();
setTimeout(()=>$('#groupName').focus(),50)}let directoryChoices=[];
function contactGroupsOf(customer){
 if(Array.isArray(customer?.contactGroups))return customer.contactGroups;
 return customer?.telegramGroup?[{app:'Telegram',name:customer.telegramGroup}]:[];
}
function setupContactGroups(customer){
 const rows=$('#contactRows'),apps=[];
 rows.replaceChildren();
 for(const app of new Set([...state.customerCommAppOptions,'Telegram','Teams','LINE','WhatsApp','WeChat','Discord','Slack',...state.customers.flatMap(u=>contactGroupsOf(u).map(c=>c.app))])){
  if(app)apps.push(app);
 }
 function add(item){
  const row=document.createElement('div');
  row.innerHTML='<input autocomplete="off" aria-label="通訊軟體" placeholder="通訊軟體" maxlength="80"><input aria-label="通訊群組名稱" placeholder="群組名稱" maxlength="180"><button type="button">移除</button>';
  const [app,name,remove]=row.children;
  app.value=item?.app||'';name.value=item?.name||'';
  const options=document.createElement('div');
  options.className='contact-choices';options.hidden=true;
  for(const value of apps){
   const choice=document.createElement('button');
   choice.type='button';choice.textContent=value;
   choice.onclick=()=>{app.value=value;app.dispatchEvent(new Event('input',{bubbles:true}));name.focus()};
   options.append(choice);
  }
  row.append(options);
  app.onfocus=app.onclick=()=>{options.hidden=false};
  row.onfocusout=e=>{if(!options.contains(e.relatedTarget)&&e.relatedTarget!==app)options.hidden=true};
  options.onpointerdown=e=>{if(e.target.tagName==='BUTTON')e.preventDefault()};
  name.onfocus=()=>options.hidden=true;
  remove.onclick=()=>row.remove();
  rows.append(row);
  if(!item)app.focus();
 }
 const items=contactGroupsOf(customer);
 if(items.length)items.forEach(add);else add({});
 $('#addContactGroup').onclick=()=>add();
}
function readContactGroups(){
 const contacts=[],seen=new Set();
 for(const row of $('#contactRows').children){
  const [software,group]=row.children,app=software.value.trim(),name=group.value.trim();
  if(!app&&!name)continue;
  if(!app||!name){alert('請填寫通訊軟體及群組名稱，或移除此列。');(!app?software:group).focus();return null}
  const key=JSON.stringify([app.toLowerCase(),name]);
  if(seen.has(key)){alert('同一通訊軟體的群組名稱重複，請確認。');group.focus();return null}
  seen.add(key);contacts.push({app,name});
 }
 return contacts;
}
function openCustomerDialog(groupId,customer=null,groupMemberId=null){
 editingCustomerId=customer?.id||null;
 directoryChoices=[];
 const directoryInput=$('#platformDirectoryName');
 directoryInput.closest('label').hidden=Boolean(customer);
 directoryInput.disabled=Boolean(customer);
 directoryInput.value='';
 const choices=$('#platformDirectoryOptions');
 choices.replaceChildren();
 const used=new Set();
 for(const {children,parentName,ungrouped} of customer?[]:platformDirectoryGroups(state.customers)){
  if(ungrouped)continue;
  let label=parentName;
  let suffix=2;
  while(used.has(label.toLowerCase()))label=parentName+' ('+(suffix++)+')';
  used.add(label.toLowerCase());
  const members=children.map(u=>u.id);
  directoryChoices.push({label,name:parentName,members});
  choices.append(new Option(label,label));
  if(members.includes(groupMemberId))directoryInput.value=label;
 }
$('#customerDialogTitle').textContent=customer?'編輯平台':'建立平台';
$('#customerSubmitBtn').textContent=customer?'儲存變更':'建立平台';
['#customerName','#customerDomain','#customerLaunchDate','#customerGameNotes','#customerNotes'].forEach(id=>$(id).value='');
fillCustomerOptionSelect('#customerType',state.customerTypeOptions,true);
fillCustomerOptionSelect('#customerProgress',state.customerProgressOptions,true);
const sel=$('#customerGroup');
fillPlatformGroups(sel,customer?.groupId??groupId);
if(customer){$('#customerName').value=customer.name||'';$('#customerDomain').value=customer.domain||customer.username||'';$('#customerType').value=customer.customerType||'';$('#customerProgress').value=customer.progress||'';$('#customerLaunchDate').value=/^\d{4}-\d{2}-\d{2}$/.test(customer.launchDate||'')?customer.launchDate:'';$('#customerNotes').value=customer.notes||'';$('#customerGameNotes').value=customer.gameNotes??customer.notes??''}
const launchDate=$('#customerLaunchDate');
launchDate.onclick=()=>launchDate.showPicker?.();
const gameEdit=!!customer&&$('#directoryView')?.value==='game';
$('#customerNotes').closest('label').hidden=gameEdit;
$('#customerGameNotes').closest('label').hidden=!gameEdit;
setupContactGroups(customer);
$('#customerDialog').showModal();
setTimeout(()=>$('#customerName').focus(),50)}
function allInternalMembers(){return state.customerGroups.flatMap(group=>(group.members||[]).map(member=>({...member,groupId:group.id})))}
function ensureGroupMembersDialog(){let dialog=$('#groupMembersDialog');if(dialog)return dialog;dialog=document.createElement('dialog');dialog.id='groupMembersDialog';dialog.className='modal-xl';document.body.append(dialog);return dialog}
function installGroupAccountSearch(dialog){
 const input=dialog.querySelector('[data-account-search]'),results=dialog.querySelector('[data-account-results]');
 if(!input||!window.listGroupAccounts)return;
 let profiles;
 const local=state.customerGroups.flatMap(g=>(g.members||[]).map(m=>({username:m.username,groupId:g.id,groupName:g.name})));
 function paint(){
  results.replaceChildren();
  const term=input.value.trim().toLowerCase();
  const list=dialog.querySelector('#groupManagerList');
  list.hidden=!!term;
  if(!term)return;
  const accounts=new Map();
  for(const p of [...local,...(profiles||[])]){
   if(!p.username)continue;
   accounts.set(JSON.stringify([p.groupId,p.username.toLowerCase()]),p);
  }
  for(const p of accounts.values()){
   if(!p.username.toLowerCase().includes(term))continue;
   const row=document.createElement('div'),name=document.createElement('strong'),group=document.createElement('span'),manage=document.createElement('button');
   row.className='group-manager-row';name.textContent=p.username;group.textContent=p.groupName;manage.type='button';manage.textContent='編輯';
   const target=state.customerGroups.find(g=>g.id===p.groupId);
   row.append(name,group);
   if(target){const member=target.members?.find(m=>m.username.toLowerCase()===p.username.toLowerCase());manage.onclick=()=>manageMembersFromList(target,manage,member?.id);row.append(manage);}results.append(row);
  }
  if(!results.childElementCount)results.textContent=profiles?'找不到符合的帳號':'正在查詢帳號…';
 }
 input.oninput=paint;paint();
 window.listGroupAccounts().then(rows=>{profiles=rows;paint()}).catch(()=>{profiles=[];paint();if(input.value)results.append(' 帳號同步資料讀取失敗');});
}
function openGroupMembers(g,editingId=null){if(!window.__omniplaySession?.superAdmin)return;const support=g.name.trim()==='OMNIPLAY Support';g.members||=[];const editing=g.members.find(member=>member.id===editingId),dialog=ensureGroupMembersDialog();dialog.innerHTML=`<div class="dialog-form group-members-dialog"><div class="modal-head"><div><div class="eyebrow">INTERNAL MEMBERS</div><h3>${esc(g.name)}－人員管理</h3><p>管理此群組的人員與登入帳密。</p></div><button type="button" class="icon-close" data-member-close>×</button></div><style>
.member-editor{border:1px solid #d6e2f2;border-radius:12px;background:#f8faff}
.member-editor summary{cursor:pointer;padding:11px 15px;color:#24579a;font-weight:600}
.member-editor summary:focus-visible{outline:2px solid #4378ca;outline-offset:2px}
#groupMemberForm{background:transparent;border:0;margin:0;padding:0 15px 14px;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
#groupMemberForm label{min-width:0;color:#435675}
#groupMemberForm .member-actions{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end}
@media(max-width:720px){#groupMemberForm{grid-template-columns:1fr}}
</style><details class="member-editor" ${editing?'open':''}><summary>${editing?'編輯人員':'＋ 新增人員'}</summary><form id="groupMemberForm" class="group-member-form"><label>人員名稱<input id="groupMemberName" required maxlength="60" value="${esc(editing?.name||'')}" placeholder="輸入姓名"/></label><label>登入帳號<input id="groupMemberUsername" required maxlength="80" value="${esc(editing?.username||'')}" autocomplete="off" placeholder="輸入登入帳號"/></label><label>登入密碼<input id="groupMemberPassword" required type="password" maxlength="120" value="${esc(editing?.password||'')}" autocomplete="new-password" placeholder="輸入登入密碼"/></label><div class="member-actions">${support&&editing&&editing.username.trim().toLowerCase()!=='rondo'&&window.manageGroupPerson?'<button type="button" class="secondary" data-manage-person="'+esc(editing.id)+'">管理此人</button>':''}<button class="primary" type="submit">${editing?'儲存變更':'建立帳號'}</button>${editing?'<button class="secondary" type="button" id="cancelMemberEdit">取消編輯</button>':''}</div></form></details><div class="group-member-list" data-support-roles="${support}">${g.members.length?g.members.map(member=>`<div class="group-member-row"><div class="customer-avatar">${esc((member.name||'?').slice(0,1).toUpperCase())}</div><div class="group-member-main"><strong>${esc(member.name)}</strong><span>帳號：${esc(member.username)}</span></div><button type="button" class="group-member-edit" data-member-edit="${member.id}">編輯</button><button type="button" class="group-member-delete" data-member-delete="${member.id}">刪除</button></div>`).join(''):'<div class="empty-mini"><div>👤</div><strong>尚未新增內部人員</strong><span>展開「新增人員」建立第一個帳號</span></div>'}</div><div class="dialog-actions"><button type="button" class="secondary" data-member-close>← 返回群組分類管理</button></div></div>`;dialog.querySelectorAll('[data-member-close]').forEach(button=>button.onclick=()=>dialog.close());dialog.querySelector('#cancelMemberEdit')?.addEventListener('click',()=>openGroupMembers(g));if(!editing)mountSupportRoleField(dialog.querySelector('#groupMemberForm'),g,supportPermissionCategories());if(window.listGroupAccounts){
 const panel=dialog.querySelector('.group-member-list');
 window.listGroupAccounts().then(accounts=>{
  if(!panel.isConnected)return;
  const names=new Set(g.members.map(m=>String(m.username).toLowerCase()));
  for(const account of accounts.filter(p=>p.groupId===g.id && !names.has(String(p.username).toLowerCase()))){
   panel.querySelector('.empty-mini')?.remove();
   const row=document.createElement('div'),name=document.createElement('strong'),button=document.createElement('button');
   row.className='group-member-row';name.textContent=account.username;button.type='button';button.textContent='管理此人';button.onclick=()=>window.manageGroupPerson(account);row.append(name);if(support && !account.owner && account.username.trim().toLowerCase()!=='rondo'){
    const edit=document.createElement('details'),summary=document.createElement('summary');summary.textContent='編輯';edit.append(summary,button);row.append(edit);
   }panel.append(row);
  }
 }).catch(()=>{const msg=document.createElement('small');msg.textContent='同步帳號暫時無法載入';panel.append(msg)});
}dialog.querySelectorAll('[data-manage-person]').forEach(button=>button.onclick=()=>{const member=g.members.find(m=>String(m.id)===button.dataset.managePerson);if(member)window.manageGroupPerson({groupId:g.id,groupName:g.name,username:member.username});});dialog.querySelectorAll('[data-member-edit]').forEach(button=>button.onclick=()=>openGroupMembers(g,button.dataset.memberEdit));dialog.querySelectorAll('[data-member-delete]').forEach(button=>button.onclick=()=>{const member=g.members.find(item=>item.id===button.dataset.memberDelete);if(!member||!confirm(`確定要刪除人員「${member.name}」嗎？`))return;g.members=g.members.filter(item=>item.id!==member.id);save();openGroupMembers(g)});dialog.querySelector('#groupMemberForm').onsubmit=event=>{event.preventDefault();const name=$('#groupMemberName').value.trim(),username=$('#groupMemberUsername').value.trim(),password=$('#groupMemberPassword').value;if(!name||!username||!password)return;const duplicate=allInternalMembers().find(member=>member.id!==editingId&&String(member.username||'').trim().toLowerCase()===username.toLowerCase());if(duplicate){alert('此登入帳號已被其他人員使用');return}if(editing&&String(editing.username||'').toLowerCase()==='rondo'&&username.toLowerCase()!=='rondo'&&!window.__omniplaySession?.bootstrap){alert('最高管理者帳號必須保留 Rondo');return}if(editing)Object.assign(editing,{name,username,password,updatedAt:new Date().toISOString()});else g.members.push({id:uid('member'),name,username,password,platformId:'',createdAt:new Date().toISOString()});save();openGroupMembers(g)};if(!dialog.open)dialog.showModal();if(editing)dialog.querySelector('#groupMemberName').focus()}
function canManageGroupCategories(){
 const session=window.__omniplaySession;
 return !!(session?.superAdmin || session?.manageGroupCategories) && state.customerGroups.some(group=>group.id===session.groupId && group.name.trim()==='OMNIPLAY Support');
}
async function changeGroupCategory(action, group, name=''){
 if(!canManageGroupCategories())return;
 try {
  const groups=await runTransaction(db,async tx=>{
   const ws=(await tx.get(ref)).data(), groups=ws.customerGroups.slice();
   const index=groups.findIndex(row=>row.id===group?.id);
   if(action!=='create' && (index<0 || groups[index].name!==group.name))throw Error('群組已變更，請重新整理。');
   if((action==='delete'||action==='rename') && isSupportGroup(groups[index]))throw Error('OMNIPLAY Support 是固定群組');
   if(name && groups.some(row=>row.name.trim().toLowerCase()===name.toLowerCase()))throw Error('已有相同名稱的群組');
   if(action==='delete' && ((groups[index].members||[]).length || ws.customers.some(row=>row.groupId===group.id)))throw Error('請先移出此群組的人員與平台');
   if(action==='create'){
    const categoryId='managed-'+crypto.randomUUID();
    tx.set(doc(db,'omniplay-group-category-ids',categoryId),{createdAt:serverTimestamp()});
    groups.push({id:categoryId,name,allowedPages:[],pageOrder:[],permissionMode:'all'});
   }
   if(action==='rename') groups[index]={...groups[index],name};
   if(action==='delete') groups.splice(index,1);
   tx.set(doc(db,'omniplay-group-category-changes',window.__omniplaySession.authUid),{action,index,at:serverTimestamp()});
   tx.update(ref,{customerGroups:groups});
   return groups;
  });
  state.customerGroups=groups;openGroupManager();
 } catch(error){alert(firebaseError(error));}
}
function rememberManagerPosition(button){
 const manager=$('#groupManagerDialog');
 const offsets=[];
 for(let el=button.parentElement;el;el=el.parentElement){
  offsets.push([el,el.scrollTop,el.scrollLeft]);
  if(el===manager)break;
 }
 return ()=>{
  if(!manager.open)manager.showModal();
  if(button.isConnected)button.focus({preventScroll:true});
  for(const [el,y,x] of offsets){el.scrollTop=y;el.scrollLeft=x;}
 };
}
function manageMembersFromList(group,button,memberId){
 const restore=rememberManagerPosition(button);
 openGroupMembers(group,memberId);
 const dialog=$('#groupMembersDialog');
 if(dialog?.open)dialog.addEventListener('close',()=>{
  if($('#groupManagerDialog').open)restore();
 },{once:true});
}
function managePermissionsFromList(group,row){
 if(!window.__omniplaySession?.superAdmin)return;
 const restore=rememberManagerPosition(row.querySelector('.group-permissions'));
 const workspace=$('#workspace'),viewport=workspace.querySelector('.platform-table-wrap');
 const top=viewport?.scrollTop,left=viewport?.scrollLeft;
 const directory=document.createDocumentFragment();
 $('#groupManagerDialog').close();
 directory.append(...workspace.childNodes);
 editGroupPermissions(group,()=>{
  workspace.replaceChildren(directory);
  if(viewport)viewport.scrollTo(left,top);
  const count=state.customers.filter(u=>u.groupId===group.id).length;
  row.querySelector('.group-manager-main span').textContent=count+' 個平台・可看 '+group.allowedPages.length+' 個頁面';
  restore();
 });
}
function openGroupManager(){if(!canManageGroupCategories())return;const list=$('#groupManagerList');list.innerHTML='';if(!state.customerGroups.length)list.innerHTML='<div class="empty-mini"><div>👥</div><strong>尚無群組分類</strong><span>按下方按鈕新增第一個群組</span></div>';state.customerGroups.forEach(g=>{const count=state.customers.filter(u=>u.groupId===g.id).length,row=document.createElement('div');row.className='group-manager-row';row.innerHTML=`<div class="group-icon">👥</div><div class="group-manager-main"><strong>${esc(g.name)}</strong><span>${count} 個平台・可看 ${(g.allowedPages||[]).length} 個頁面</span></div><div class="group-manager-actions"><button type="button" class="group-members">人員管理</button><button type="button" class="group-permissions">群組可見內容</button><button type="button" class="group-edit">編輯</button><button type="button" class="group-delete" ${count?'disabled':''}>刪除</button></div>`;if(!window.__omniplaySession.superAdmin){
 for(const selector of ['.group-members','.group-permissions'])row.querySelector(selector).hidden=true;
 if(['omniplay','omniplay support'].includes(g.name.trim().toLowerCase()))for(const selector of ['.group-edit','.group-delete'])row.querySelector(selector).disabled=true;
}
row.querySelector('.group-members').onclick=e=>manageMembersFromList(g,e.currentTarget);row.querySelector('.group-permissions').onclick=()=>managePermissionsFromList(g,row);row.querySelector('.group-edit').onclick=()=>{const name=prompt('編輯群組名稱：',g.name)?.trim();if(!name||name===g.name)return;if(state.customerGroups.some(group=>group.id!==g.id&&String(group.name||'').trim().toLowerCase()===name.toLowerCase())){alert('已有相同名稱的群組');return}if(!window.__omniplaySession.superAdmin)return changeGroupCategory('rename',g,name);g.name=name;save();openGroupManager()};const del=row.querySelector('.group-delete');if(isSupportGroup(g)){const edit=row.querySelector('.group-edit');edit.disabled=del.disabled=true;edit.title=del.title='OMNIPLAY Support 是固定群組';}else if(count)del.title='請先將此群組的平台移到其他群組';del.onclick=()=>{if(isSupportGroup(g))return;if(count){alert(`「${g.name}」仍有 ${count} 個平台使用中，請先將平台移到其他群組。`);return}if(!confirm(`確定要刪除群組「${g.name}」嗎？\n刪除後無法復原。`))return;if(!window.__omniplaySession.superAdmin)return changeGroupCategory('delete',g);state.customerGroups=state.customerGroups.filter(group=>group.id!==g.id);save();openGroupManager()};list.append(row)});const dialog=$('#groupManagerDialog');if(window.manageGroupPerson && !dialog.querySelector('[data-account-search]')){const search=document.createElement('input');search.type='search';search.placeholder='搜尋登入帳號';search.setAttribute('aria-label','搜尋登入帳號');search.dataset.accountSearch='';const results=document.createElement('div');results.dataset.accountResults='';list.before(search,results);}installGroupAccountSearch(dialog);if(!dialog.open)dialog.showModal()}
let pendingGroupPermissions = null;
function editGroupPermissions(g,returnToManager=null){if(!window.__omniplaySession?.superAdmin)return;g.allowedPages||=[];
const w=$('#workspace');
w.innerHTML=`<div class="permission-top"><button id="backGroup" class="secondary">← 返回${returnToManager?"群組分類管理":" "+esc(g.name)}</button></div><div class="admin-card permission-card"><div class="modal-head"><div><div class="eyebrow">GROUP PAGE ACCESS</div><h2>${esc(g.name)} 的群組權限</h2><p>依照「分類 → 頁面」顯示，勾選要開放給此群組查看的頁面。</p></div><div class="group-icon">👥</div></div><div id="permissionList" class="permission-list"></div><div class="permission-footer"><span id="permCount">已選 ${g.allowedPages.length} 個頁面</span><button id="savePerm" class="primary">儲存群組權限</button></div></div>`;
const l=$('#permissionList');
const total=workspacePageIds().length;
if(!total)l.innerHTML='<div class="empty-mini"><strong>目前沒有可設定的頁面</strong></div>';
if(g.name.trim()==='OMNIPLAY Support'){const section=document.createElement('section');section.className='permission-category';section.innerHTML=`<div class="permission-category-head"><span class="permission-category-icon">⚙️</span><strong>系統管理</strong><span class="permission-category-count">1 頁</span></div><div class="permission-category-pages"><label class="permission-row" data-page-id="${PLATFORM_LIST_PERMISSION}"><input type="checkbox" value="${PLATFORM_LIST_PERMISSION}" ${g.allowedPages.includes(PLATFORM_LIST_PERMISSION)?'checked':''}><span class="permission-icon">🏢</span><span><strong>所有平台列表</strong><small>管理平台、群組、人員與權限</small></span></label></div>`;l.append(section)}
const resourceEntries=customerSectionPages(),resourceById=new Map(resourceEntries.filter(entry=>entry.page).map((entry,index)=>[entry.page.id,{...entry,index}]));
state.categories.forEach(c=>{const pages=(c.pages||[]).filter(p=>isVisibleGroupPermissionPage(c,p)).sort((left,right)=>(resourceById.get(left.id)?.index??99)-(resourceById.get(right.id)?.index??99));
if(!pages.length)return;
const section=document.createElement('section');
section.className='permission-category';
section.innerHTML=`<div class="permission-category-head"><span class="permission-category-icon">📁</span><strong>${esc(c.displayName||c.name)}</strong><span class="permission-category-count">${pages.length} 頁</span></div><div class="permission-category-pages"></div>`;
const pageList=section.querySelector('.permission-category-pages');
pages.forEach(p=>{const entry=resourceById.get(p.id);pageList.insertAdjacentHTML('beforeend',`<label class="permission-row" data-page-id="${p.id}"><input type="checkbox" value="${p.id}" ${g.allowedPages.includes(p.id)?'checked':''}><span class="permission-icon">${entry?entry.section.icon:icon(p.type)}</span><span><strong>${esc(entry?customerSectionLabel(entry.section):(p.displayName||p.name))}</strong></span></label>`)});
l.append(section)});
const inputs=[...l.querySelectorAll('input[type=checkbox]')];
const baseline=inputs.map(input=>input.checked);
const dirty=()=>inputs.some((input,i)=>input.checked!==baseline[i]);
const guard=new AbortController(),options={signal:guard.signal};
const count=$('#permCount');
function updateCount(){count.textContent=(dirty()?'尚未儲存群組權限 · ':'')+'已選 '+inputs.filter(input=>input.checked).length+' 個頁面';}
l.addEventListener('change',updateCount,options);
updateCount();
const notice=document.createElement('dialog');
notice.setAttribute('aria-labelledby','unsavedGroupTitle');
notice.innerHTML='<div class="dialog-form"><h3 id="unsavedGroupTitle">尚未儲存群組權限</h3><p>離開會放棄這次勾選的變更。</p><div class="dialog-actions"><button type="button" class="primary" data-stay autofocus>繼續編輯</button><button type="button" class="secondary" data-leave>放棄變更並離開</button></div></div>';
document.body.append(notice);
let proceed=null,afterBack=null,hasHistoryEntry=false,replaying=false;
function intercept(action){
 if(replaying||!dirty())return false;
 if(!notice.open){proceed=action;notice.showModal();}
 return true;
}
notice.querySelector('[data-stay]').onclick=()=>notice.close();
notice.querySelector('[data-leave]').onclick=()=>{
 const next=proceed;
 notice.close();
 const run=()=>{replaying=true;try{next?.();}finally{replaying=false;}};
 if(hasHistoryEntry && history.state?.groupPermissionDraft===g.id){
   afterBack=run;history.back();
 }else run();
};
function finishPermissions(){
 guard.abort();
 if(returnToManager)returnToManager();else renderCustomers();
}
function backFromPermissions(){
 if(hasHistoryEntry&&history.state?.groupPermissionDraft===g.id){
  afterBack=finishPermissions;
  history.back();
 }else finishPermissions();
}
function addHistoryEntry(){
 if(hasHistoryEntry||!dirty())return;
 history.pushState({...history.state,groupPermissionDraft:g.id},'');
 hasHistoryEntry=true;
}
l.addEventListener('change',addHistoryEntry,options);
window.addEventListener('popstate',()=>{
 if(!hasHistoryEntry)return;
 hasHistoryEntry=false;
 if(afterBack){const action=afterBack;afterBack=null;action();return;}
 if(dirty()){addHistoryEntry();intercept(finishPermissions);}
 else finishPermissions();
},options);
window.addEventListener('click',event=>{
 const target=event.target.closest?.('button,a,summary,[role="button"]');
 if(!target||notice.contains(target)||target.closest('#savePerm,#permissionList'))return;
 if(target.id!=='backGroup'&&!target.closest('.sidebar')&&!target.matches('a[href]'))return;
 if(intercept(()=>target.click())){event.preventDefault();event.stopImmediatePropagation();}
},{capture:true,signal:guard.signal});
pendingGroupPermissions=intercept;
guard.signal.addEventListener('abort',()=>{
 if(pendingGroupPermissions===intercept)pendingGroupPermissions=null;
 notice.remove();
},{once:true});
window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue='';}},options);
const observer=new MutationObserver(()=>{if(!l.isConnected){guard.abort();observer.disconnect();}});
observer.observe(w,{childList:true});
$('#backGroup').onclick=backFromPermissions;
$('#savePerm').onclick=async()=>{const rows=[...l.querySelectorAll('.permission-row[data-page-id]')],button=$('#savePerm'),allowedPages=rows.filter(x=>x.querySelector('input').checked).map(x=>x.dataset.pageId),pageOrder=rows.map(x=>x.dataset.pageId);
button.disabled=true;inputs.forEach(input=>input.disabled=true);button.textContent='正在同步客戶權限…';
try{const permissionsUpdatedAt=await saveGroupPermissions(db,g.id,allowedPages,pageOrder);Object.assign(g,{allowedPages,pageOrder,permissionMode:'custom',permissionsUpdatedAt});baseline.splice(0,baseline.length,...inputs.map(input=>input.checked));$('#cloudStatus').textContent='☁️ 群組權限已同步到客戶端';backFromPermissions();alert('已核對雲端客戶資料，群組權限同步完成')}catch(error){inputs.forEach(input=>input.disabled=false);button.disabled=false;button.textContent='重試儲存群組權限';alert('權限同步失敗：'+firebaseError(error))}
}}
$('#customerBtn').onclick=renderCustomers;
function updateNewItemFields(){const createCategory=$('#newItemCategory').value==='__new__',createPage=!createCategory||$('#newItemCreatePage').checked;$('#newItemCategoryField').classList.toggle('hidden',!createCategory);$('#newItemCategoryName').required=createCategory;$('#newItemCategoryName').disabled=!createCategory;$('#newItemPageChoice').classList.toggle('hidden',!createCategory);$('#newItemPageFields').classList.toggle('hidden',!createPage);$('#pageName').required=createPage;$('#pageName').disabled=!createPage;$('#pageType').disabled=!createPage;const parent=state.categories.find(category=>category.id===$('#newItemCategory').value),blocked=!createCategory&&parent&&!platformVisible(parent);$('#newItemPlatformVisible').disabled=!!blocked;if(blocked)$('#newItemPlatformVisible').checked=false;$('#newItemVisibilityHint').textContent=blocked?'此分類僅管理端可見；請先在分類的 ⋯ 開啟平台可見。':'關閉時僅管理端可見；開啟後所有平台都可查看。';}
function openNewItem(){if(!isAdminWorkspaceView())return;$('#newItemCategory').innerHTML=state.categories.map(category=>`<option value="${esc(category.id)}">${esc(category.displayName||category.name)}</option>`).join('')+'<option value="__new__">＋ 新增分類…</option>';$('#newItemCategory').value=state.categories.some(c=>c.id===state.activeCategoryId)?state.activeCategoryId:(state.categories[0]?.id||'__new__');$('#pageName').value='';$('#newItemCategoryName').value='';$('#newItemCreatePage').checked=true;$('#newItemPlatformVisible').checked=false;updateNewItemFields();$('#pageDialog').showModal();}
$('#addCategoryBtn').onclick=openNewItem;
$('#addPageBtn').onclick=openNewItem;
$('#newItemCategory').onchange=updateNewItemFields;
$('#newItemCreatePage').onchange=updateNewItemFields;
$('#pageForm').onsubmit=e=>{e.preventDefault();if(!isAdminWorkspaceView())return;const createCategory=$('#newItemCategory').value==='__new__',createPage=!createCategory||$('#newItemCreatePage').checked;const name=$('#newItemCategoryName').value.trim(),n=$('#pageName').value.trim(),t=$('#pageType').value;if(createCategory&&!name||createPage&&!n)return;
let c=state.categories.find(category=>category.id===$('#newItemCategory').value);if(createCategory){c=state.categories.find(category=>category.name.trim()===name);if(!c){c={id:uid('cat'),name,pages:[],platformVisible:$('#newItemPlatformVisible').checked};state.categories.push(c)}}if(!c)return;c.pages||=[];state.activeCategoryId=c.id;state.activePageId=null;
if(createPage){const p={id:uid('page'),name:n,type:t,platformVisible:!$('#newItemPlatformVisible').disabled&&$('#newItemPlatformVisible').checked,createdAt:new Date().toISOString()};if(t!=='sheet'){p.files=[];p.folders=[]}c.pages.push(p);state.customerGroups.forEach(group=>{if(window.__omniplaySession?.superAdmin&&group.permissionMode==='all'&&isDefaultGroupPermissionPage(c,p)){group.allowedPages||=[];group.pageOrder||=[];if(!group.allowedPages.includes(p.id))group.allowedPages.push(p.id);if(!group.pageOrder.includes(p.id))group.pageOrder.push(p.id)}});state.activePageId=p.id}
save();$('#pageDialog').close();renderNav();renderPage()};
$('#groupForm').onsubmit=e=>{e.preventDefault();
const n=$('#groupName').value.trim();
if(!n)return;
state.customerGroups.push(newCustomerGroup(n));
save();
$('#groupDialog').close();
renderCustomers()};
$('#addManagedGroup').onclick=()=>{if(!canManageGroupCategories())return;const name=prompt('新增群組分類名稱：')?.trim();if(!name)return;if(state.customerGroups.some(g=>g.name===name)){alert('已有相同名稱的群組');return}if(!window.__omniplaySession.superAdmin)return changeGroupCategory('create',null,name);state.customerGroups.push(newCustomerGroup(name));save();openGroupManager()};
document.querySelectorAll('.add-option').forEach(b=>b.onclick=()=>{const target=b.dataset.target,isType=target==='customerType',isCommApp=target==='customerCommApp',isGroup=target==='customerGroup',label=isType?'客戶類型':isCommApp?'通訊 APP':isGroup?'Game List 權限群組':'對接進度',value=prompt(`新增${label}選項：`)?.trim();
if(!value)return;
if(isGroup){if(rejectStaffGroupName(value))return;let group=state.customerGroups.find(g=>g.name===value);if(!group){group=newCustomerGroup(value);state.customerGroups.push(group)}fillPlatformGroups($('#customerGroup'),group.id)}else{const items=isType?state.customerTypeOptions:isCommApp?state.customerCommAppOptions:state.customerProgressOptions;if(!items.includes(value))items.push(value);fillCustomerOptionSelect(`#${target}`,items);$(`#${target}`).value=value}
save()});
$('#customerForm').onsubmit=e=>{e.preventDefault();
const name=$('#customerName').value.trim(),sel=$('#customerGroup'),groupId=sel.value;
if(sel.selectedIndex<0||sel.selectedOptions[0]?.disabled||!validPlatformGroup(groupId)){alert('請重新選擇客戶群組或「未設定」。');sel.focus();return}
if(!name)return;
const contactGroups=readContactGroups();if(!contactGroups)return;
const existing=editingCustomerId?state.customers.find(customer=>customer.id===editingCustomerId):null,inputDate=$('#customerLaunchDate').value.trim(),data={name,domain:$('#customerDomain').value.trim(),customerType:$('#customerType').value,groupId,progress:$('#customerProgress').value,launchDate:inputDate||((existing?.launchDate&&!/^\d{4}-\d{2}-\d{2}$/.test(existing.launchDate))?existing.launchDate:''),contactGroups,telegramGroup:contactGroups.find(c=>c.app.toLowerCase()==='telegram')?.name||'',gameNotes:$('#customerGameNotes').closest('label').hidden?(existing?.gameNotes??existing?.notes??''):$('#customerGameNotes').value.trim(),notes:$('#customerNotes').closest('label').hidden?(existing?.notes??''):$('#customerNotes').value.trim()};
if(editingCustomerId&&!existing)return;
if(!existing){
 const directoryLabel=$('#platformDirectoryName').value.trim();
 data.directoryAutoGroupDisabled=false;
 data.directoryGroupId=null;
 data.directoryGroupName='';
 if(directoryLabel){
  const choice=directoryChoices.find(item=>item.label.toLowerCase()===directoryLabel.toLowerCase());
  const members=choice?state.customers.filter(u=>choice.members.includes(u.id)):[];
  data.directoryGroupId=members.find(u=>u.directoryGroupId)?.directoryGroupId||uid('directory');
  data.directoryGroupName=choice?.name||directoryLabel;
  for(const member of members){
   member.directoryGroupId=data.directoryGroupId;
   member.directoryGroupName=data.directoryGroupName;
  }
 }
}
if(existing)Object.assign(existing,data);else state.customers.push({id:uid('usr'),...data});
editingCustomerId=null;
save();
$('#customerDialog').close();
renderCustomers({editedId:existing?.id})};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{const d=document.getElementById(b.dataset.close);
if(d?.id==='customerDialog'){editingCustomerId=null;const s=$('#customerGroup');
s.disabled=false;
delete s.dataset.lockedGroup}d?.close()});
window.addEventListener('beforeunload',()=>{dispose();
saveNow()});
load();











document.addEventListener('pointerdown',event=>{document.querySelectorAll('#sharedCategoryShortcuts details[open]').forEach(menu=>{if(!menu.contains(event.target))menu.open=false;});});
window.addEventListener('resize',()=>document.querySelectorAll('#sharedCategoryShortcuts details[open]').forEach(menu=>menu.open=false));

























