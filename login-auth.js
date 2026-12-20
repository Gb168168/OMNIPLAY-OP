import { auditIdentity, groupAuditRows } from './audit-history-model.js?v=idle-countdown-1';
import { accessSession, BOOTSTRAP_UID, BOOTSTRAP_EMAIL } from './access-model.js?v=platform-audit-1';
import { memberCredentials, ADMIN_UID, ADMIN_EMAIL, ADMIN_USERNAME } from './member-model.js?v=20261026-api-entry-editor-1';
import{getApps,initializeApp}from'https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js';
import{getFirestore,doc,getDoc,collection,addDoc,getDocs,query,orderBy,limit,serverTimestamp,setDoc,updateDoc,onSnapshot,where,writeBatch}from'https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js';
import{getAuth,signInWithEmailAndPassword,signOut,setPersistence,browserLocalPersistence,browserSessionPersistence}from'https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js';
const cfg={apiKey:'AIzaSyB02CLJIYLJgQ2LkMVgYomObyl1kQC84eI',authDomain:'omniplay-op.firebaseapp.com',projectId:'omniplay-op',storageBucket:'omniplay-op.firebasestorage.app',messagingSenderId:'742295844045',appId:'1:742295844045:web:8399ae7bdb21c6a9d12584'};
const SESSION_KEY='omniplay-login-session-v1',CUSTOMER_KEY='omniplay-customer-session',ADMIN_KEY='omniplay-admin-session';
const LOGIN_USERNAME=ADMIN_EMAIL;
const esc=(value='')=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
async function passwordHash(value){const bytes=new TextEncoder().encode(value),digest=await crypto.subtle.digest('SHA-256',bytes);return[...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('')}
function workspaceRef(){const app=getApps().length?getApps()[0]:initializeApp(cfg),db=getFirestore(app);return doc(db,'omniplay','workspace')}
function auditRef(){const app=getApps().length?getApps()[0]:initializeApp(cfg);return collection(getFirestore(app),'omniplay-audit-events')}
function canViewAudit(session=window.__omniplaySession){return!!session&&(session.canEdit||(session.internal&&String(session.username||'').trim().toLowerCase()==='k'))}
async function recordAudit(account,action,item=''){try{await addDoc(auditRef(),{authUid:account.authUid||'',username:account.username||'',name:account.name||account.username||'',groupName:account.groupName||'',action,item:String(item||''),createdAt:serverTimestamp(),createdAtIso:new Date().toISOString()})}catch(error){console.warn('audit log',error)}}
function auditAction(action){return ({login:'登入',logout:'登出',download:'下載'})[action]||'其他'}
function auditStamp(d){
 if(!d||Number.isNaN(d.getTime()))return '—';
 const pad=n=>String(n).padStart(2,'0');
 return pad(d.getFullYear()%100)+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
}
function auditTime(value){return auditStamp(value?.toDate?.()||(value?new Date(value):null))}
async function showAuditLog(){const {openAudit}=await import('./audit-log-filter.js?v=compact-audit-1');return openAudit()}

const PRESENCE_KEY='omniplay-active-connection-v1';
const IDLE_TIMEOUT_MS=30*60_000;
const IDLE_WARNING_MS=5*60_000;

function showIdleWarning(button,remaining,setTabPrefix){
  const seconds=Math.ceil(remaining/1000);
  const time=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  const en=document.documentElement.lang==='en';
  button.textContent=en?'Logout in '+time+' · Stay signed in':time+' 後自動登出 · 繼續使用';
  const urgent=seconds<=60,early=remaining>IDLE_WARNING_MS;
  button.style.cssText='position:fixed;z-index:9000;white-space:nowrap;font:600 13px/20px system-ui;font-variant-numeric:tabular-nums;padding:3px 10px;min-height:0;height:28px;border-radius:7px;cursor:pointer;border:1px solid currentColor;right:12px;bottom:12px;'+
    (early?'background:#f1f5f9;color:#475569':urgent?'background:#fff1f2;color:#b91c1c':'background:#fffbeb;color:#92400e');
  setTabPrefix((early?'':'🔴 ')+time+'｜');
  if(!button.isConnected)document.body.append(button);
  const bar=document.querySelector('.session-controls')?.getBoundingClientRect();
  if(!bar||bar.top<0||bar.bottom>innerHeight)return;
  const left=bar.left-8-button.offsetWidth,top=Math.max(4,bar.bottom-24);
  if(left<8)return;
  for(const el of document.querySelectorAll('.sidebar button,.sidebar a,.sidebar input,.sidebar summary,.sidebar [role="button"],header button')){
    if(el===button)continue;
    const r=el.getBoundingClientRect();
    if(r.width&&r.right>left&&r.left<bar.left-8&&r.bottom>top&&r.top<top+28)return;
  }
  Object.assign(button.style,{left:left+'px',top:top+'px',right:'auto',bottom:'auto'});
}
let presenceRef=null,presenceTimer=null,presenceUnsubscribe=null,presenceBusy=false,stopActivityTracking=null;

function trackSessionActivity(session) {
  const storageKey='omniplay-last-activity:'+session.authUid;
  const controller=new AbortController();
  const options={capture:true,passive:true,signal:controller.signal};
  if(!localStorage.getItem(storageKey))localStorage.setItem(storageKey,String(Date.now()));
  const loginAt=Date.parse(session.loginAt)||Date.now();
  let latestActivity=loginAt;
  let reportedActivity=loginAt;
  let lastStored=0;
  const warning=document.createElement('button');
  warning.type='button';
  let timer;
  let tabPrefix='',pageTitle=document.title;
  const titleNode=document.querySelector('title');
  const titleObserver=new MutationObserver(()=>setTabPrefix(tabPrefix));
  function setTabPrefix(next){
    if(!next&&!tabPrefix)return;
    titleObserver.disconnect();
    const current=document.title;
    if(!tabPrefix||!current.startsWith(tabPrefix))pageTitle=current;
    const page=next?pageTitle.replace(/\s*[|｜·]\s*OMNIPLAY ASSETS\s*$/i,'')||pageTitle:pageTitle;
    tabPrefix=next;
    if(current!==next+page)document.title=next+page;
    if(next&&titleNode)titleObserver.observe(titleNode,{childList:true,characterData:true,subtree:true});
  }
  function clearWarning(){
    warning.remove();
    setTabPrefix('');
  }
  const checkIdle=()=>{
    const sharedActivity=Number(localStorage.getItem(storageKey))||0;
    clearTimeout(timer);
    const remaining=IDLE_TIMEOUT_MS-(Date.now()-Math.max(latestActivity,sharedActivity));
    if(remaining>0){
      showIdleWarning(warning,remaining,setTabPrefix);
      timer=setTimeout(checkIdle,Math.min(1000,remaining));
      return false;
    }
    clearWarning();
    void logout('idle');
    return true;
  };
  const recordActivity=event=>{
    if(!event.isTrusted||logoutPromise)return;
    if(Date.now()-latestActivity>=IDLE_TIMEOUT_MS&&checkIdle())return;
    const elapsed=Date.now()-latestActivity;
    latestActivity=Date.now();
    if(elapsed>=1000||latestActivity-lastStored>=1000)checkIdle();
    if(latestActivity-lastStored>=1000){
      localStorage.setItem(storageKey,String(latestActivity));
      lastStored=latestActivity;
    }
  };
  for(const type of ['click','keydown','input','wheel','touchmove'])document.addEventListener(type,recordActivity,options);
  window.addEventListener('focus',checkIdle,options);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkIdle()},options);
  window.addEventListener('storage',event=>{if(event.key===storageKey)checkIdle()},options);
  stopActivityTracking=()=>{controller.abort();clearTimeout(timer);clearWarning()};
  const reportActivity=async()=>{
    if(checkIdle()||presenceBusy||!presenceRef||!getAuth().currentUser||latestActivity<=reportedActivity||Date.now()-latestActivity>=300_000)return;
    const activity=latestActivity;
    presenceBusy=true;
    try{
      await updateDoc(presenceRef,{lastSeen:serverTimestamp(),active:true});
      reportedActivity=activity;
    }catch(error){
      console.warn('connection activity',error);
    }finally{
      presenceBusy=false;
    }
  };
  if(!checkIdle())presenceTimer=setInterval(reportActivity,60_000);
}

function presenceClient() {
  const key = 'omniplay-presence-browser-v1';
  let browserId = '';
  try {
    browserId = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, browserId);
  } catch {}
  const ua = navigator.userAgent;
  const browser = /\bGSA\//i.test(ua) ? 'Google App'
    : /Edg[eAiOS]*\//.test(ua) ? 'Edge'
    : /OPR\//.test(ua) ? 'Opera'
    : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox'
    : /Chrome\/|CriOS\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari' : '';
  const platform = /iPhone/.test(ua) ? 'iPhone'
    : /iPod/.test(ua) ? 'iPod'
    : /iPad/.test(ua) ? 'iPad'
    : navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 ? 'Apple 觸控裝置'
    : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows'
    : /Macintosh/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux' : '';
  return { browserId, deviceLabel: [platform, browser].filter(Boolean).join(' · ') };
}

async function loadSourceNetwork() {
  try {
    const response = await fetch('https://omniplay-source-ip.omniplay-op.workers.dev/', {
      cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(3000)
    });
    if (!response.ok) return {};
    const { ip, country, city } = await response.json();
    return typeof ip === 'string' && /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? {
      sourceIp: ip,
      sourceCountry: typeof country === 'string' && /^[A-Z]{2}$/.test(country) ? country : '',
      sourceCity: typeof city === 'string' ? city.slice(0,64) : ''
    } : {};
  } catch {
    return {};
  }
}

const zhCities = {
  TW: {taipei:'台北', 'new taipei':'新北', taoyuan:'桃園', taichung:'台中', tainan:'台南',
    kaohsiung:'高雄', keelung:'基隆', hsinchu:'新竹', chiayi:'嘉義', changhua:'彰化',
    nantou:'南投', miaoli:'苗栗', yilan:'宜蘭', hualien:'花蓮', taitung:'台東',
    pingtung:'屏東', douliu:'斗六', magong:'馬公'},
  PH: {manila:'馬尼拉', 'quezon city':'奎松市', makati:'馬卡蒂', pasay:'帕賽', pasig:'帕西格',
    taguig:'達義', cebu:'宿霧', 'cebu city':'宿霧市', davao:'達沃'},
  US: {'los angeles':'洛杉磯', 'san francisco':'舊金山', 'new york':'紐約', seattle:'西雅圖',
    'san jose':'聖荷西', 'san diego':'聖地牙哥', chicago:'芝加哥', dallas:'達拉斯'},
  JP: {tokyo:'東京', osaka:'大阪', nagoya:'名古屋'},
  KR: {seoul:'首爾', busan:'釜山'},
  SG: {singapore:'新加坡'},
  HK: {'hong kong':'香港'},
  MO: {macao:'澳門', macau:'澳門'}
};

function displaySourceRegion(row) {
  const chinese = !document.documentElement.lang.startsWith('en');
  const locale = chinese ? 'zh-Hant-TW' : 'en';
  const country = row.sourceCountry
    ? (chinese && row.sourceCountry === 'TW' ? '台灣' : new Intl.DisplayNames([locale], {type:'region'}).of(row.sourceCountry))
    : '';
  const city = row.sourceCity || '';
  const cityKey = city.trim().toLowerCase().replace(/ city$/, '');
  const label = chinese
    ? zhCities[row.sourceCountry]?.[city.toLowerCase()] || zhCities[row.sourceCountry]?.[cityKey] || city
    : city;
  return [...new Set([country, label].filter(Boolean))].join(' · ') || '—';
}

function renderActiveConnections(connections, expanded) {
  const sessions = new Map();
  for (const row of connections) {
    const key = row.browserId || row.connectionId;
    const session = sessions.get(key);
    if (!session) {
      sessions.set(key, { ...row, count: 1 });
      continue;
    }
    session.count++;
    if (row.startedAt && (!session.startedAt || row.startedAt.toMillis() < session.startedAt.toMillis())) {
      session.startedAt = row.startedAt;
    }
    if (row.lastSeen && (!session.lastSeen || row.lastSeen.toMillis() > session.lastSeen.toMillis())) {
      session.lastSeen = row.lastSeen;
      session.deviceLabel = row.deviceLabel || session.deviceLabel;
      session.sourceIp = row.sourceIp;
      session.sourceCountry = row.sourceCountry;
      session.sourceCity = row.sourceCity;
    }
  }
  const rows = [...sessions.values()].sort((a, b) => (b.lastSeen?.toMillis() || 0) - (a.lastSeen?.toMillis() || 0));
  const english = document.documentElement.lang.startsWith('en');
  const summary = english
    ? `${rows.length} ${rows.length === 1 ? 'session' : 'sessions'} (${connections.length} ${connections.length === 1 ? 'connection' : 'connections'})`
    : `${rows.length} 個工作階段（${connections.length} 筆連線）`;
  return `<details${expanded ? ' open' : ''}><summary>${summary}</summary>
    <div style="overflow-x:auto"><table style="width:100%">
      <thead><tr><th>${english ? 'Device / Browser' : '裝置／瀏覽器'}</th><th>${english ? 'Tabs' : '分頁數'}</th><th>${document.documentElement.lang.startsWith('en') ? 'First Connected' : '首次連線'}</th><th>${document.documentElement.lang.startsWith('en') ? 'Source IP' : '來源 IP'}</th><th>${document.documentElement.lang.startsWith('en') ? 'Region' : '地區'}</th></tr></thead>
      <tbody>${rows.map(row => `<tr><td>${esc(row.deviceLabel || '未記錄')}</td><td>${row.count}</td><td>${row.startedAt ? esc(auditTime(row.startedAt)) : '—'}</td><td>${esc(row.sourceIp || '—')}</td><td>${esc(displaySourceRegion(row))}</td></tr>`).join('')}</tbody>
    </table></div>
  </details>`;
}

async function startPresence(session){trackSessionActivity(session);if(logoutPromise)return;const db=getFirestore();let id=sessionStorage.getItem(PRESENCE_KEY);if(!id){id=crypto.randomUUID();sessionStorage.setItem(PRESENCE_KEY,id)}presenceRef=doc(db,'omniplay-active-sessions',id);try{const existing=await getDoc(presenceRef);if(existing.exists()&&existing.data().revoked){await logout('forced');return}const client = presenceClient();
const metadata = {...client, ...await loadSourceNetwork(), platformId: session.platformId || ''};
if (!existing.exists()) {
  const connection = {
    authUid:session.authUid, username:session.username, name:session.name||session.username,
    groupName:session.groupName||'', startedAt:serverTimestamp(), lastSeen:serverTimestamp(),
    active:true, revoked:false
  };
  try {
    await setDoc(presenceRef, {...connection, ...metadata});
  } catch (error) {
    if (error.code !== 'permission-denied') throw error;
    await setDoc(presenceRef, connection);
  }
} else {
  const heartbeat = {lastSeen:serverTimestamp(), active:true};
  try {
    await updateDoc(presenceRef, {...heartbeat, ...metadata});
  } catch (error) {
    if (error.code !== 'permission-denied') throw error;
    await updateDoc(presenceRef, heartbeat);
  }
}

presenceUnsubscribe=onSnapshot(presenceRef,snap=>{if(snap.exists()&&snap.data().revoked){alert('管理者已將此帳號強制登出');logout('forced')}},error=>console.warn('active connection listener',error));window.addEventListener('pagehide',()=>{updateDoc(presenceRef,{active:false,lastSeen:serverTimestamp()}).catch(()=>{})});}catch(error){window.__omniplayPresenceError='目前登入者功能尚未啟用，請先發布新版 Firestore 規則。';console.warn('active sessions',error)}}
async function showActiveSessions(dialog){let panel=dialog.querySelector('#activeSessionPanel');if(!panel){panel=document.createElement('section');panel.id='activeSessionPanel';panel.style.cssText='margin-bottom:20px;padding:14px;border:1px solid #d4e0ef;border-radius:10px;background:#f8fbff';(dialog.querySelector('#auditLogBody')||dialog.querySelector('#auditFilterBody')).before(panel);panel.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><div><strong>目前登入者</strong> <small style="color:#64748b">（<span>每 60 秒更新；列出最近 5 分鐘仍有使用的連線</span>）</small></div><div style="display:flex;align-items:center;gap:10px"><span id="activeSessionCountdown" aria-label="Refresh countdown" style="color:#64748b;font-variant-numeric:tabular-nums">60 s</span><button class="secondary" id="refreshActiveSessions">重新整理</button></div></div><div id="activeSessionRows" style="margin-top:12px;overflow-x:auto">載入中…</div>';panel.querySelector('#refreshActiveSessions').onclick=()=>dialog.refreshActiveSessionCountdown?.()||showActiveSessions(dialog);}
const body=panel.querySelector('#activeSessionRows');if(body.dataset.refreshing)return;
body.dataset.refreshing='true';try{const snap=await getDocs(query(collection(getFirestore(),'omniplay-active-sessions'),where('lastSeen','>',new Date(Date.now()-300000)))),groups=new Map();for(const doc of snap.docs){const row=auditIdentity(doc.data());if(!row.active||row.revoked)continue;const item=groups.get(row.authUid)||{...row,connections:[]};item.connections.push({...row,connectionId:doc.id});if((row.lastSeen?.toMillis?.()||0)>(item.lastSeen?.toMillis?.()||0))item.lastSeen=row.lastSeen;groups.set(row.authUid,item)}const ownerConfig=await getDoc(doc(getFirestore(),'omniplay-security','access')),protectedUid=ownerConfig.exists()?ownerConfig.data().ownerUid:BOOTSTRAP_UID;const rows=[...groups.values()];const expanded=new Set([...body.querySelectorAll('tr[data-active-uid]')].filter(row=>row.querySelector('details')?.open).map(row=>row.dataset.activeUid));body.innerHTML=rows.length?'<table style="width:100%;font-size:13px"><thead><tr><th>帳號</th><th>連線數</th><th>最後回報</th><th>操作</th></tr></thead><tbody>'+groupAuditRows(rows,dialog.classifyAuditRow || (row=>row.groupName || '未分平台'),row=>`<tr data-active-uid="${esc(row.authUid)}"><td>${esc(row.username)}</td><td>${renderActiveConnections(row.connections,expanded.has(row.authUid))}</td><td>${esc(auditTime(row.lastSeen))}</td><td>${window.__omniplaySession?.canEdit&&(row.authUid===protectedUid?getAuth().currentUser?.uid===protectedUid:row.authUid!==getAuth().currentUser?.uid)?`<button class="secondary" data-force-logout="${esc(row.authUid)}" data-username="${esc(row.username)}">強制登出</button>`:'—'}</td></tr>`,4)+'</tbody></table>':'目前沒有登入中的連線';body.querySelectorAll('[data-force-logout]').forEach(button=>button.onclick=async()=>{if(!confirm('確定將「'+button.dataset.username+'」的所有網站連線登出？'))return;button.disabled=true;const actor=window.__omniplaySession;try{const snap=await getDocs(query(collection(getFirestore(),'omniplay-active-sessions'),where('authUid','==',button.dataset.forceLogout)));const browserId=presenceClient().browserId;const sessions=[...snap.docs].sort((a,b)=>Number(a.data().browserId===browserId)-Number(b.data().browserId===browserId));for(let i=0;i<sessions.length;i+=450){const batch=writeBatch(getFirestore());for(const row of sessions.slice(i,i+450))batch.update(row.ref,{revoked:true,active:false,kickedAt:serverTimestamp(),kickedBy:actor.authUid});await batch.commit()}await recordAudit(actor,'logout',JSON.stringify({kind:'force_logout',target:String(button.dataset.username||'').slice(0,80)}));if(actor.authUid===button.dataset.forceLogout){await logout('forced');return}await showActiveSessions(dialog);window.refreshOmniplayAudit?.()}catch(error){button.disabled=false;alert('強制登出失敗：'+(error.code||error.message))}})}catch(error){body.textContent=window.__omniplayPresenceError||'無法讀取目前登入者，請確認新版 Firestore 規則已發布。'}finally{delete body.dataset.refreshing}}

window.showOmniplayActiveSessions=showActiveSessions;
function installDownloadAudit(session){document.addEventListener('click',event=>{const target=event.target.closest?.('a[download],button,[role="button"]');if(!target||target.closest('#auditLogDialog,#auditFilterDialog')||target.closest('.audit-log-btn'))return;const label=(target.getAttribute('download')||target.title||target.getAttribute('aria-label')||target.textContent||'').trim();if(target.matches('a[download]')||/下載|download/i.test(label))recordAudit(session,'download',label.slice(0,180))},true)}
function readSession(){for(const store of[localStorage,sessionStorage]){try{const value=JSON.parse(store.getItem(SESSION_KEY)||'null');if(value?.authUid)return value}catch{}}return null}
function saveSession(session,remember){for(const store of[localStorage,sessionStorage]){store.removeItem(SESSION_KEY);store.removeItem(CUSTOMER_KEY);store.removeItem(ADMIN_KEY)}const store=remember?localStorage:sessionStorage;store.setItem(SESSION_KEY,JSON.stringify(session));if(session.internal)store.setItem(ADMIN_KEY,JSON.stringify(session));else store.setItem(CUSTOMER_KEY,JSON.stringify(session))}
let logoutPromise=null;
function logout(reason='manual'){if(logoutPromise)return logoutPromise;logoutPromise=performLogout(reason);return logoutPromise}
async function performLogout(reason){
const account=window.__omniplaySession||readSession();
if(account&&getAuth().currentUser)await Promise.race([recordAudit(account,'logout',JSON.stringify({sessionId:account.auditSessionId||'',platformId:account.platformId||'',reason})),new Promise(resolve=>setTimeout(resolve,3000))]);
clearInterval(presenceTimer);stopActivityTracking?.();presenceUnsubscribe?.();if(presenceRef)await Promise.race([updateDoc(presenceRef,{active:false,lastSeen:serverTimestamp()}).catch(()=>{}),new Promise(resolve=>setTimeout(resolve,3000))]);sessionStorage.removeItem(PRESENCE_KEY);for(const store of[localStorage,sessionStorage]){store.removeItem(SESSION_KEY);store.removeItem(CUSTOMER_KEY);store.removeItem(ADMIN_KEY)}await signOut(getAuth());location.reload()}
function addLogout(session){if(document.querySelector('.session-controls'))return;const controls=document.createElement('div');controls.className='session-controls';const name=document.createElement('span');name.className='login-user';name.textContent=session.name||session.username;const logoutButton=document.createElement('button');logoutButton.type='button';logoutButton.className='secondary logout-btn';logoutButton.textContent='登出';logoutButton.onclick=()=>logout();controls.append(name);if(canViewAudit(session)){const auditButton=document.createElement('button');auditButton.type='button';auditButton.className='secondary audit-log-btn';auditButton.textContent='操作紀錄';auditButton.onclick=showAuditLog;controls.append(auditButton)}controls.append(logoutButton);const settings=document.createElement('details');settings.className='account-settings';const summary=document.createElement('summary');summary.textContent='⚙️';summary.title='帳號與管理設定';summary.setAttribute('aria-label','帳號與管理設定');const menu=document.createElement('div');menu.className='account-settings-menu';for(const button of [...controls.querySelectorAll('button')])menu.append(button);settings.append(summary,menu);controls.append(settings);menu.addEventListener('click',event=>{if(event.target.closest('button'))settings.open=false});document.addEventListener('click',event=>{if(!settings.contains(event.target))settings.open=false});settings.addEventListener('keydown',event=>{if(event.key==='Escape'){settings.open=false;summary.focus()}});(document.querySelector('.sidebar')||document.body).append(controls)}
function installReadOnlyMode(){window.__omniplayCanEdit=false;document.documentElement.classList.add('viewer-mode');const style=document.createElement('style');style.textContent='.viewer-mode .admin-only,.viewer-mode .platform-actions,.viewer-mode .group-manager-actions,.viewer-mode #addCategoryBtn,.viewer-mode #addPageBtn,.viewer-mode [data-edit-action]{display:none!important}.viewer-mode [contenteditable="true"]{cursor:default!important}.viewer-mode .sheet-workspace button:not(#glNativeSearch button){pointer-events:none!important;opacity:.55}.viewer-mode #glNativeSearch button{pointer-events:auto!important;opacity:1!important}';document.head.appendChild(style);const safe=target=>!!target?.closest?.('.session-controls,#glNativeSearch,#glSearch,#opGameSearch,[data-viewer-control]'),lockFields=()=>document.querySelectorAll('#workspace input,#workspace textarea,#workspace select,[contenteditable="true"]').forEach(el=>{if(safe(el))return;if(el.matches('[contenteditable]'))el.contentEditable='false';else el.disabled=true});new MutationObserver(lockFields).observe(document.documentElement,{childList:true,subtree:true});lockFields();for(const type of['beforeinput','paste','cut','drop'])document.addEventListener(type,e=>{if(!safe(e.target))e.preventDefault()},true);document.addEventListener('contextmenu',e=>{if(e.target.closest?.('#workspace')&&!safe(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);document.addEventListener('keydown',e=>{if(safe(e.target))return;const sheet=e.target.closest?.('.sheet-workspace')||document.querySelector('.sheet-workspace:hover');if(!sheet)return;const blocked=e.key.length===1&&!e.ctrlKey&&!e.metaKey||['Backspace','Delete','Enter','F2'].includes(e.key)||(e.ctrlKey||e.metaKey)&&['v','x'].includes(e.key.toLowerCase());if(blocked){e.preventDefault();e.stopImmediatePropagation()}},true);document.addEventListener('click',e=>{if(safe(e.target))return;const button=e.target.closest?.('button,[role="button"]');if(!button)return;const label=`${button.textContent||''} ${button.title||''} ${button.getAttribute('aria-label')||''}`;if(button.closest('.sheet-workspace')||/(新增|建立|編輯|修改|刪除|移除|儲存|上傳|設定權限|\b(?:add|create|edit|modify|delete|remove|save|upload)\b|set permissions)/i.test(label)){e.preventDefault();e.stopImmediatePropagation()}},true)}
function loginMarkup(){return`<main class="login-screen"><section class="login-card"><div class="login-brand"><span>🔥</span><div><strong>OMNIPLAY ASSETS</strong><small>Game Information &amp; Marketing Resources</small></div></div><div class="login-heading"><h1>登入工作區</h1><p>請輸入帳號與密碼</p></div><form id="loginForm"><label>登入帳號<input id="loginUsername" autocomplete="username" required placeholder="請輸入登入帳號"></label><label>登入密碼<div class="login-password"><input id="loginPassword" type="password" autocomplete="current-password" required placeholder="請輸入密碼"><button type="button" id="togglePassword" aria-label="顯示密碼">顯示</button></div></label><div class="login-options"><label><input id="loginRemember" type="checkbox"> 記住我的登入</label></div><p id="loginError" class="login-error" role="alert"></p><button id="loginSubmit" class="login-submit" type="submit">登入</button></form><div class="login-footer">請使用人員管理中設定的帳號與密碼</div></section></main>`}
async function flushPendingLoginAudit(){
 let pending;try{pending=JSON.parse(sessionStorage.getItem('omniplay-pending-login-audit')||'null')}catch{return}
 if(!pending||pending.authUid!==getAuth().currentUser?.uid)return;
 try{await setDoc(doc(getFirestore(),'omniplay-audit-events',pending.id),{...pending.data,createdAt:serverTimestamp()});if(JSON.parse(sessionStorage.getItem('omniplay-pending-login-audit')||'null')?.id===pending.id)sessionStorage.removeItem('omniplay-pending-login-audit')}catch(error){console.warn('pending login audit',error)}
}
async function saveLoginAudit(session){
 const pending={id:crypto.randomUUID(),authUid:session.authUid,data:{authUid:session.authUid||'',username:session.username||'',name:session.name||session.username||'',groupName:session.groupName||'',action:'login',item:JSON.stringify({sessionId:session.auditSessionId||'',platformId:session.platformId||''}),createdAtIso:new Date().toISOString()}};
 sessionStorage.setItem('omniplay-pending-login-audit',JSON.stringify(pending));
 await Promise.race([flushPendingLoginAudit(),new Promise(resolve=>setTimeout(resolve,1500))]);
}
async function showLogin(){document.body.insertAdjacentHTML('beforeend',loginMarkup());const form=document.querySelector('#loginForm'),error=document.querySelector('#loginError'),submit=document.querySelector('#loginSubmit'),password=document.querySelector('#loginPassword');document.querySelector('#togglePassword').onclick=event=>{const show=password.type==='password';password.type=show?'text':'password';event.currentTarget.textContent=show?'隱藏':'顯示'};form.onsubmit=async event=>{event.preventDefault();error.textContent='';submit.disabled=true;submit.textContent='驗證中…';try{const auth=getAuth(),remember=document.querySelector('#loginRemember').checked;await setPersistence(auth,remember?browserLocalPersistence:browserSessionPersistence);const username=document.querySelector('#loginUsername').value.trim();const administrator=ADMIN_EMAIL===username.toLowerCase();
let credential;
if(administrator){
 credential=await signInWithEmailAndPassword(auth,ADMIN_EMAIL,password.value);
}else{const bridge=await memberCredentials(username,password.value);credential=await signInWithEmailAndPassword(auth,bridge.email,bridge.password)}
const session=await resolveSession(credential.user);
if(!session){await signOut(auth);error.textContent='此帳號沒有工作區權限；若已完成交接，請使用 Rondo 登入';return}
session.auditSessionId=crypto.randomUUID();sessionStorage.removeItem(PRESENCE_KEY);saveSession(session,remember);await saveLoginAudit(session);location.reload()}catch(err){console.error(err);error.textContent=['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(err.code)?'帳號或密碼錯誤':err.code==='auth/too-many-requests'?'登入嘗試過多，請稍後再試':err.code==='permission-denied'?'此帳號的群組權限尚未啟用，請聯絡管理員':'登入失敗：'+String(err.message||err.code||'連線異常')}finally{submit.disabled=false;submit.textContent='登入'}};requestAnimationFrame(()=>document.querySelector('#loginUsername')?.focus())}

async function resolveSession(user){
 if(!user)return null;
 const db=getFirestore();
 const [configResult,profileResult]=await Promise.allSettled([
  getDoc(doc(db,'omniplay-security','access')),
  user.uid===BOOTSTRAP_UID?Promise.resolve(null):getDoc(doc(db,'omniplay-member-access',user.uid))
 ]);
 let config=null,profile=null,view=null;
 if(configResult.status==='fulfilled'){const snap=configResult.value;if(snap.exists())config=snap.data()}
 else if(user.uid!==BOOTSTRAP_UID)throw new Error('請先發布新版 Firebase 規則，才能啟用人員登入');
 const ownerUid=config?.ownerUid||BOOTSTRAP_UID;
 if(user.uid===BOOTSTRAP_UID&&ownerUid!==BOOTSTRAP_UID)return null;
 if(profileResult.status==='rejected')throw profileResult.reason;
 if(profileResult.value?.exists())profile=profileResult.value.data();
 if(profile?.enabled&&user.uid!==ownerUid&&!(config?.credentialsMigrated&&['OMNIPLAY Support'].includes(String(profile.groupName||'').trim()))){const snap=await getDoc(doc(db,'omniplay-group-views',profile.groupId));if(snap.exists())view=snap.data();}
 const session=accessSession(user,config,profile,view);
 if(session){const previous=readSession();session.loginAt=previous?.authUid===user.uid?previous.loginAt:new Date().toISOString();session.auditSessionId=previous?.authUid===user.uid?previous.auditSessionId:undefined;}
 return session;
}
function loginStep(promise,label,milliseconds=15000){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error(label+'連線逾時，請重新載入後再試')),milliseconds);promise.then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)})})}
const auth=getAuth(getApps().length?getApps().find(app=>app.name==='[DEFAULT]'):initializeApp(cfg));
await loginStep(auth.authStateReady(),'登入狀態檢查');
let session=null,accessError='';
try{session=await loginStep(resolveSession(auth.currentUser),'讀取帳號權限')}catch(error){accessError=error.code==='permission-denied'?'此帳號的群組權限尚未啟用，請聯絡管理員':String(error.message||'無法讀取人員權限，請稍後再試')}
if(session){ void flushPendingLoginAudit();
 void startPresence(session);
 document.documentElement.classList.add('is-authenticated','auth-ready');window.__omniplaySession=session;window.__omniplayCanEdit=!!session.canEdit;
 if(!session.canEdit)installReadOnlyMode();
 if(session.role==='admin'){document.documentElement.classList.add('regular-admin');const style=document.createElement('style');style.textContent='.regular-admin .add-option[data-target="customerGroup"]{display:none!important}';document.head.append(style);}
 installDownloadAudit(session);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>addLogout(session),{once:true});else addLogout(session);
}else{
 if(auth.currentUser)await signOut(auth);
 for(const store of[localStorage,sessionStorage]){store.removeItem(SESSION_KEY);store.removeItem(CUSTOMER_KEY);store.removeItem(ADMIN_KEY)}
 document.documentElement.classList.add('needs-login');
 await new Promise(resolve=>{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resolve,{once:true});else resolve()});
 await showLogin();if(accessError)document.querySelector('#loginError').textContent=accessError;await new Promise(()=>{});
}





