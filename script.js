import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import {
  getFirestore, collection, query, where, limit, onSnapshot,
  addDoc, updateDoc, deleteDoc, doc, setDoc, getDoc, getDocs, serverTimestamp,
  arrayRemove
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA60BF2yh_VsyXVtliHpFbyIbE7ayq47vE",
  authDomain: "noted-55748.firebaseapp.com",
  projectId: "noted-55748",
  storageBucket: "noted-55748.firebasestorage.app",
  messagingSenderId: "696330327309",
  appId: "1:696330327309:web:9f42aaa4d756a38b218c44",
  measurementId: "G-RMQJ3FVBMM"
};
const firebaseApp=initializeApp(firebaseConfig);
const auth=getAuth(firebaseApp);
const db=getFirestore(firebaseApp);
try{getAnalytics(firebaseApp);}catch(e){console.warn(e);}

const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
setPersistence(auth,browserLocalPersistence).catch(e=>console.warn("Persistence:",e));

let pendingJoinShareId=(()=>{try{const p=new URLSearchParams(window.location.search);return p.get("join");}catch(e){return null;}})();

const $=id=>document.getElementById(id);
const appLoader=$("app-loader"),authScreen=$("auth-screen"),appRoot=$("app");
const googleSigninBtn=$("google-signin-btn"),authError=$("auth-error");
const themeToggle=$("theme-toggle"),settingsBtn=$("settings-btn"),shortcutsBtn=$("shortcuts-btn");
const notificationsBtn=$("notifications-btn"),notifBadge=$("notif-badge");
const drawerBtn=$("drawer-btn"),drawer=$("drawer"),drawerOverlay=$("drawer-overlay"),drawerCloseBtn=$("drawer-close-btn");
const drawerLabels=$("drawer-labels"),drawerRecycleBtn=$("drawer-recycle-btn"),drawerRemovedBtn=$("drawer-removed-btn"),drawerProtectedBtn=$("drawer-protected-btn");
const drawerRemindersBtn=$("drawer-reminders-btn");
const drawerRemovedBadge=$("drawer-removed-badge"),drawerRecycleBadge=$("drawer-recycle-badge");
const userAvatar=$("user-avatar"),userMenuBtn=$("user-menu-btn"),userMenu=$("user-menu");
const userMenuAvatar=$("user-menu-avatar"),userName=$("user-name"),userEmail=$("user-email");
const signoutBtn=$("signout-btn");
const collabStatusBadge=$("collab-status-badge"),collabStatusText=$("collab-status-text"),collabStatusAvatars=$("collab-status-avatars");
const searchInput=$("search-input"),notesLoading=$("notes-loading"),notesGrid=$("notes-grid");
const emptyState=$("empty-state"),emptyCreateBtn=$("empty-create-btn"),searchEmpty=$("search-empty"),clearSearchBtn=$("clear-search-btn");
const activeFilter=$("active-filter"),activeFilterLabel=$("active-filter-label"),clearFilterBtn=$("clear-filter-btn");
const composerCollapsed=$("composer-collapsed"),composerExpanded=$("composer-expanded");
const composerTitle=$("composer-title"),composerBody=$("composer-body");
const composerColorBtn=$("composer-color-btn"),composerCloseBtn=$("composer-close-btn");
const composerSaveBtn=$("composer-save-btn"),composerPalette=$("composer-palette"),composerHideBtn=$("composer-hide-btn");
const editorModal=$("editor-modal"),editorPanel=$("editor-panel");
const editorTitle=$("editor-title"),editorBody=$("editor-body"),editorPalette=$("editor-palette");
const editorPinBtn=$("editor-pin-btn"),editorCloseBtn=$("editor-close-btn");
const editorDeleteBtn=$("editor-delete-btn"),editorDoneBtn=$("editor-done-btn");
const editorHideBtn=$("editor-hide-btn"),editorCopyAllBtn=$("editor-copy-all-btn");
const editorUndoBtn=$("editor-undo-btn"),editorRedoBtn=$("editor-redo-btn");
const editorMeta=$("editor-meta"),saveStatus=$("save-status");
const toastContainer=$("toast-container");
const settingsModal=$("settings-modal"),settingsCloseBtn=$("settings-close-btn");
const currentFontName=$("current-font-name"),fontFileInput=$("font-file-input");
const importFontBtn=$("import-font-btn"),resetFontBtn=$("reset-font-btn");
const passwordSetupForm=$("password-setup-form"),passwordSetInfo=$("password-set-info");
const settingsPasswordInput=$("settings-password-input"),settingsPasswordConfirm=$("settings-password-confirm"),settingsPasswordAnswer=$("settings-password-answer");
const setPasswordBtn=$("set-password-btn"),removePasswordBtn=$("remove-password-btn"),forgotPasswordBtn=$("forgot-password-btn"),passwordError=$("password-error");
const settingsCollabPolicy=$("settings-collab-policy");
const shortcutsModal=$("shortcuts-modal"),shortcutsCloseBtn=$("shortcuts-close-btn"),shortcutsList=$("shortcuts-list");
const collabModal=$("collab-modal"),collabCloseBtn=$("collab-close-btn"),collabList=$("collab-list");
const collabSub=$("collab-sub"),collabLeaveRow=$("collab-leave-row"),collabLeaveBtn=$("collab-leave-btn");
const labelModal=$("label-modal"),labelCloseBtn=$("label-close-btn"),labelList=$("label-list");
const labelInput=$("label-input"),labelAddBtn=$("label-add-btn"),labelSuggestionsWrap=$("label-suggestions-wrap"),labelSuggestions=$("label-suggestions");
const recycleModal=$("recycle-modal"),recycleCloseBtn=$("recycle-close-btn"),recycleList=$("recycle-list");
const removedModal=$("removed-modal"),removedCloseBtn=$("removed-close-btn"),removedList=$("removed-list");
const passwordModal=$("password-modal"),passwordCloseBtn=$("password-close-btn");
const passwordModalTitle=$("password-modal-title"),passwordModalSub=$("password-modal-sub");
const passwordInput=$("password-input"),passwordModalError=$("password-modal-error");
const passwordSubmitBtn=$("password-submit-btn"),passwordCancelBtn=$("password-cancel-btn");
const shareModal=$("share-modal"),shareCloseBtn=$("share-close-btn"),shareLinkInput=$("share-link-input"),shareCopyBtn=$("share-copy-btn");
const noteContextMenu=$("note-context-menu"),highlightPicker=$("highlight-picker");
const undoToast=$("undo-toast"),undoBtn=$("undo-btn"),undoProgress=$("undo-progress"),undoToastText=$("undo-toast-text");
const subtitleModal=$("subtitle-modal"),subtitleCloseBtn=$("subtitle-close-btn");
const subtitleBody=$("subtitle-body"),subtitleWordsSelect=$("subtitle-words-per-line");
/* NEW */
const reminderBanner=$("reminder-banner"),reminderMarquee=$("reminder-marquee");
const reminderModal=$("reminder-modal"),reminderCloseBtn=$("reminder-close-btn");
const remindSingleInput=$("remind-single-input"),remindSingleSaveBtn=$("remind-single-save-btn"),remindSingleClearBtn=$("remind-single-clear-btn");
const weeklyListEl=$("weekly-list"),weeklySaveBtn=$("weekly-save-btn");
const notificationsModal=$("notifications-modal"),notificationsCloseBtn=$("notifications-close-btn");
const notifListEl=$("notif-list"),notifMarkAllReadBtn=$("notif-mark-all-read-btn"),notifClearAllBtn=$("notif-clear-all-btn");
const scheduleDeleteModal=$("schedule-delete-modal"),scheduleDeleteCloseBtn=$("schedule-delete-close-btn");
const scheduleDeleteInput=$("schedule-delete-input"),scheduleDeleteError=$("schedule-delete-error");
const scheduleDeleteConfirmBtn=$("schedule-delete-confirm-btn"),scheduleDeleteCancelBtn=$("schedule-delete-cancel-btn");
const scheduleDeleteCloseFooter=$("schedule-delete-close-footer");

let currentUser=null;
let notes=[];
let unsubscribeNotes=null,unsubscribeUsers=null,unsubscribeNotifications=null;
let allUsers=[];
let hasLoadedNotes=false;
let activeNoteId=null,activeNote=null;
let editorDirty=false;
let pendingRemoteNote=null,activeNoteMissingAt=null;
let pendingRemoteApplyTimer=null,decoratorTimer=null;
let currentEditorColor="default",currentComposerColor="default";
let lastFocusedEditable=null;
let saveTimer=null,isSavingActiveNote=false,saveQueued=false,saveStatusTimer=null;
let lastLocalEditAt=0;
let menuNoteId=null,collabNoteId=null,labelNoteId=null,subtitleNoteId=null;
let fontCache={};
let lastHighlightColor="#ffe066";
let signInInProgress=false;
let activeLabelFilter=null,specialFilter=null;
let unlockedNoteIds=new Set();
let userPasswordHash=null,userSecurityAnswerHash=null;
let passwordResolve=null;
let userLabels=[];
let userCollabPolicy="anyone";
let undoTimeout=null,pendingUndoAction=null;
let passwordCheckTimer=null,composerPasswordTimer=null;
let passwordPromptShownFor=new Set(),composerPasswordPrompted=false;
const pwdMaskHandlersAttached=new WeakSet();
let lastNonCollapsedRange=null,lastRangeEditable=null;
let editorUndoStack=[],editorRedoStack=[],historyTimer=null;
/* NEW */
let currentReminder="";
let weeklyReminders={mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
let notifications=[];
let scheduleDeleteNoteId=null;
let scheduledDeleteCheckTimer=null;

const DAY_KEYS=["sun","mon","tue","wed","thu","fri","sat"];
const DAY_LABELS={mon:"Monday",tue:"Tuesday",wed:"Wednesday",thu:"Thursday",fri:"Friday",sat:"Saturday",sun:"Sunday"};
const DAY_ORDER=["mon","tue","wed","thu","fri","sat","sun"];

document.addEventListener("selectionchange",()=>{
  const sel=window.getSelection();
  if(sel&&sel.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    if(lastFocusedEditable&&lastFocusedEditable.contains(range.commonAncestorContainer)){
      lastNonCollapsedRange=range.cloneRange();
      lastRangeEditable=lastFocusedEditable;
    }
  }
});

const COLORS=[
  {name:"default",label:"Default"},{name:"red",label:"Red"},{name:"orange",label:"Orange"},
  {name:"yellow",label:"Yellow"},{name:"green",label:"Green"},{name:"teal",label:"Teal"},
  {name:"blue",label:"Blue"},{name:"purple",label:"Purple"},{name:"pink",label:"Pink"},{name:"gray",label:"Gray"}
];
const COLOR_NAMES=new Set(COLORS.map(c=>c.name));
const HIGHLIGHT_COLORS=["#ffe066","#a7ffeb","#cbf0f8","#d7aefb","#fdcfe8","#b7e1cd"];
const ALLOWED_HIGHLIGHT_HEX=new Set(HIGHLIGHT_COLORS);
const ALLOWED_TAGS=new Set(["B","STRONG","I","EM","U","MARK","BR","DIV","P","SPAN","A"]);
const DANGEROUS_TAGS=new Set(["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","LINK","META","FORM","INPUT","TEXTAREA","SELECT","BUTTON","SVG","MATH"]);
const ONLINE_WINDOW_MS=2*60*1000;
const RECYCLE_DAYS=30;
const PASSWORD_PATTERN=/(?:password|passwd|pwd|pass|পাসওয়ার্ড|পাসওয়ার্ড|गुप्त\s*शब्द|密码|パスワード|пароль|contraseña)\s*[:：=\-–—]\s*([^\s<\n]{3,})/i;
const HEX_PATTERN=/^#[0-9a-fA-F]{3,8}$/;
const SHORTCUTS=[
  {label:"Bold",keys:["Ctrl","B"]},
  {label:"Italic",keys:["Ctrl","I"]},
  {label:"Underline",keys:["Ctrl","U"]},
  {label:"Hide selected as password",keys:["Ctrl","Q"]},
  {label:"Unhide / restore hidden text",keys:["Ctrl","Shift","Q"]},
  {label:"Undo (in editor)",keys:["Ctrl","Z"]},
  {label:"Redo (in editor)",keys:["Ctrl","Shift","Z"]},
  {label:"Save note",keys:["Ctrl","Enter"]},
  {label:"Focus search",keys:["Ctrl","K"]},
  {label:"Close editor / dismiss",keys:["Esc"]}
];

function escapeHTML(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function initials(name=""){const v=String(name).trim();if(!v)return"?";return v.split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();}
function safeImageURL(url){if(!url)return"";try{const u=new URL(url,location.href);if(u.protocol==="https:"||u.protocol==="http:")return u.href;}catch{}return"";}
function avatarHTML(photo,name,size="sm"){const p=safeImageURL(photo);if(p)return`<img class="avatar avatar-${size}" src="${escapeHTML(p)}" alt="" loading="lazy" referrerpolicy="no-referrer"/>`;return`<span class="avatar avatar-${size} avatar-initials">${escapeHTML(initials(name))}</span>`;}
function timeMs(ts){if(!ts)return 0;if(typeof ts==="number")return ts;if(typeof ts.toMillis==="function")return ts.toMillis();if(ts instanceof Date)return ts.getTime();return 0;}
function createdTime(n){return timeMs(n.createdAt)||Number(n.clientCreatedAt)||0;}
function timeAgo(ts){const ms=timeMs(ts);if(!ms)return"Just now";const s=Math.max(0,Math.floor((Date.now()-ms)/1000));if(s<60)return"Just now";const m=Math.floor(s/60);if(m<60)return`${m}m ago`;const h=Math.floor(m/60);if(h<24)return`${h}h ago`;const d=Math.floor(h/24);if(d<7)return`${d}d ago`;return new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric"}).format(new Date(ms));}
function timeUntil(ts){const ms=Number(ts)||timeMs(ts);if(!ms)return"";const diff=ms-Date.now();if(diff<=0)return"soon";const s=Math.floor(diff/1000);const m=Math.floor(s/60);const h=Math.floor(m/60);const d=Math.floor(h/24);if(d>0)return`in ${d}d`;if(h>0)return`in ${h}h`;if(m>0)return`in ${m}m`;return`in ${s}s`;}
function daysAgo(ts){const ms=timeMs(ts);if(!ms)return 0;return Math.floor((Date.now()-ms)/(1000*60*60*24));}
function normalizeColor(c){return COLOR_NAMES.has(c)?c:"default";}
function rgbToHex(rgb){if(!rgb)return null;const m=rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);if(!m){return rgb.startsWith("#")?rgb.toLowerCase():null;}const hex="#"+[m[1],m[2],m[3]].map(n=>parseInt(n,10).toString(16).padStart(2,"0")).join("");return hex;}
function toast(msg,type="info"){const el=document.createElement("div");el.className=`toast ${type}`;el.textContent=msg;toastContainer.appendChild(el);setTimeout(()=>{el.style.opacity="0";el.style.transform="translateY(8px)";setTimeout(()=>el.remove(),260);},3200);}
function setSaveStatus(text,isError=false){saveStatus.textContent=text;saveStatus.classList.toggle("error",isError);clearTimeout(saveStatusTimer);if(text==="Saved")saveStatusTimer=setTimeout(()=>{saveStatus.textContent="";},2000);}
async function hashPassword(password){const buf=new TextEncoder().encode(password);const hash=await crypto.subtle.digest("SHA-256",buf);return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,"0")).join("");}
function encodePwd(str){try{return btoa(unescape(encodeURIComponent(str)));}catch(e){try{return btoa(str);}catch(e2){return "";}}}
function decodePwd(b64){try{return decodeURIComponent(escape(atob(b64)));}catch(e){try{return atob(b64);}catch(e2){return "";}}}
function generateShareId(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);let id="";for(let i=0;i<20;i++)id+=chars[bytes[i]%chars.length];return id;}

function showShareLinkModal(link){shareLinkInput.value=link;shareModal.classList.add("open");shareModal.setAttribute("aria-hidden","false");}
function closeShareModal(){shareModal.classList.remove("open");shareModal.setAttribute("aria-hidden","true");}

function getCaretCharOffset(container){
  const sel=window.getSelection();
  if(!sel||!sel.rangeCount)return -1;
  const range=sel.getRangeAt(0);
  if(!container.contains(range.startContainer))return -1;
  const pre=range.cloneRange();
  pre.selectNodeContents(container);
  pre.setEnd(range.startContainer,range.startOffset);
  return pre.toString().length;
}
function setCaretCharOffset(container,offset){
  if(offset<0)return;
  const sel=window.getSelection();
  if(!sel)return;
  let remaining=offset;
  const range=document.createRange();
  const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT,null);
  let node,found=false;
  while((node=walker.nextNode())){
    const len=node.textContent.length;
    if(remaining<=len){try{range.setStart(node,remaining);found=true;}catch(e){}break;}
    remaining-=len;
  }
  if(!found)range.selectNodeContents(container);
  range.collapse(true);
  try{sel.removeAllRanges();sel.addRange(range);}catch(e){}
}

function refreshHexCodeStyles(root){
  if(!root)return;
  root.querySelectorAll('.hex-code').forEach(span=>{
    const text=(span.textContent||'').trim();
    if(HEX_PATTERN.test(text)){
      span.style.setProperty('--hex-color',text);
      span.setAttribute('data-hex',text);
    }
  });
}
function wrapHexCodesAndLinks(root){
  if(!root)return;
  root.querySelectorAll('.hex-code').forEach(span=>{
    const text=(span.textContent||'').trim();
    if(!HEX_PATTERN.test(text)){
      const p=span.parentNode;
      if(!p)return;
      while(span.firstChild)p.insertBefore(span.firstChild,span);
      p.removeChild(span);
    }else{
      span.style.setProperty('--hex-color',text);
      span.setAttribute('data-hex',text);
    }
  });
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  const nodes=[];let node;
  while((node=walker.nextNode())){
    if(node.parentElement?.closest('.hex-code, .auto-link, .pwd-mask'))continue;
    const text=node.textContent;
    if(/#[0-9a-fA-F]{3,8}\b/.test(text)||/https?:\/\/[^\s<>"']+/.test(text))nodes.push(node);
  }
  for(const n of nodes){
    const parent=n.parentNode;
    if(!parent)continue;
    const text=n.textContent;
    const frag=document.createDocumentFragment();
    const regex=/(https?:\/\/[^\s<>"']+)|(#[0-9a-fA-F]{3,8}\b)/g;
    let lastIdx=0,match;
    while((match=regex.exec(text))){
      if(match.index>lastIdx)frag.appendChild(document.createTextNode(text.slice(lastIdx,match.index)));
      if(match[1]){
        const a=document.createElement("a");
        a.className="auto-link";a.setAttribute("href",match[1]);a.setAttribute("target","_blank");
        a.setAttribute("rel","noopener noreferrer");a.setAttribute("contenteditable","false");a.textContent=match[1];
        frag.appendChild(a);
      }else if(match[2]){
        const span=document.createElement("span");
        span.className="hex-code";span.setAttribute("data-hex",match[2]);
        span.style.setProperty("--hex-color",match[2]);span.textContent=match[2];
        frag.appendChild(span);
      }
      lastIdx=match.index+match[0].length;
    }
    if(lastIdx<text.length)frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    parent.replaceChild(frag,n);
  }
}
function decorateEditable(el){
  if(!el)return;
  const hadFocus=el.contains(document.activeElement);
  let marker=null;
  const sel=window.getSelection();
  if(hadFocus&&sel&&sel.rangeCount){
    const range=sel.getRangeAt(0);
    if(range.collapsed&&el.contains(range.startContainer)){
      try{
        marker=document.createElement("span");
        marker.setAttribute("data-noted-caret","1");
        range.insertNode(marker);
      }catch(e){marker=null;}
    }
  }
  wrapHexCodesAndLinks(el);
  if(marker&&marker.parentNode){
    const parent=marker.parentNode;
    const next=marker.nextSibling;
    parent.removeChild(marker);
    try{
      const r=document.createRange();
      if(next&&next.parentNode===parent){r.setStartBefore(next);}
      else{r.setStart(parent,parent.childNodes.length);}
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    }catch(e){}
  }
}
function scheduleDecoration(){
  clearTimeout(decoratorTimer);
  decoratorTimer=setTimeout(()=>{decoratorTimer=null;if(!activeNoteId)return;decorateEditable(editorBody);refreshHexCodeStyles(editorBody);},900);
}

document.addEventListener('click',(e)=>{
  const link=e.target.closest('.auto-link');
  if(!link)return;
  if(!link.closest('.editor-body, .composer-body, .note-preview'))return;
  e.preventDefault();e.stopPropagation();
  const href=link.getAttribute('href');
  if(href&&/^https?:\/\//i.test(href))window.open(href,'_blank','noopener,noreferrer');
},true);

function buildPwdMaskElement(doc,pwd){
  const mask=doc.createElement("span");
  mask.className="pwd-mask";mask.setAttribute("contenteditable","false");
  mask.setAttribute("data-visible","false");mask.setAttribute("data-pwd",encodePwd(pwd));
  mask.title="Tap to reveal/hide. Long-press or right-click to restore as plain text.";
  const display=doc.createElement("span");display.className="pwd-display";
  display.textContent="•".repeat(Math.min(pwd.length||6,16));
  mask.appendChild(display);return mask;
}
function togglePwdMask(mask){
  const visible=mask.dataset.visible==="true";
  const pwd=decodePwd(mask.dataset.pwd||"");
  const display=mask.querySelector(".pwd-display");
  if(!display)return;
  if(visible){display.textContent="•".repeat(Math.min(pwd.length||6,16));mask.dataset.visible="false";}
  else{display.textContent=pwd;mask.dataset.visible="true";}
}
function handlePwdMaskClick(e){togglePwdMask(e.currentTarget);}
function restoreMaskToPlain(mask){
  const pwd=decodePwd(mask.dataset.pwd||"");
  if(!pwd)return false;
  const parent=mask.parentNode;if(!parent)return false;
  parent.replaceChild(document.createTextNode(pwd),mask);return true;
}
function promptRestoreMask(mask){
  if(!decodePwd(mask.dataset.pwd||""))return;
  if(!confirm("Restore this hidden text to normal?"))return;
  if(restoreMaskToPlain(mask)){if(activeNoteId){editorDirty=true;scheduleEditorSave();}toast("Restored to plain text.","success");}
}
function attachPwdMaskHandlersTo(mask){
  if(pwdMaskHandlersAttached.has(mask))return;
  pwdMaskHandlersAttached.add(mask);
  const pwd=decodePwd(mask.dataset.pwd||"");
  const display=mask.querySelector(".pwd-display");
  if(display)display.textContent="•".repeat(Math.min(pwd.length||6,16));
  mask.dataset.visible="false";mask.setAttribute("contenteditable","false");
  if(!mask.title)mask.title="Tap to reveal/hide. Long-press or right-click to restore as plain text.";
  mask.addEventListener("click",handlePwdMaskClick);
  mask.addEventListener("contextmenu",(e)=>{e.preventDefault();e.stopPropagation();promptRestoreMask(mask);});
  let lpTimer=null,didLongPress=false;
  mask.addEventListener("touchstart",()=>{didLongPress=false;lpTimer=setTimeout(()=>{lpTimer=null;didLongPress=true;promptRestoreMask(mask);},600);},{passive:true});
  const cancelLp=()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=null;}};
  mask.addEventListener("touchend",(e)=>{cancelLp();if(didLongPress){e.preventDefault();e.stopPropagation();}});
  mask.addEventListener("touchmove",cancelLp);mask.addEventListener("touchcancel",cancelLp);
}
function attachPwdMaskHandlers(container){container.querySelectorAll(".pwd-mask").forEach(attachPwdMaskHandlersTo);}

function unwrapMaskAtCursor(){
  if(!lastFocusedEditable){toast("Place cursor on hidden text first.","info");return;}
  const sel=window.getSelection();
  if(!sel||!sel.rangeCount){toast("Place cursor on hidden text first.","info");return;}
  const range=sel.getRangeAt(0);
  let node=range.startContainer;if(node.nodeType===3)node=node.parentElement;
  let mask=node&&node.closest?node.closest(".pwd-mask"):null;
  if(!mask){const masks=lastFocusedEditable.querySelectorAll(".pwd-mask");for(const m of masks){if(range.intersectsNode(m)){mask=m;break;}}}
  if(!mask){toast("No hidden text at cursor.","info");return;}
  if(restoreMaskToPlain(mask)){if(activeNoteId){editorDirty=true;scheduleEditorSave();}toast("Hidden text restored to normal.","success");}
  else toast("Could not restore.","error");
}

document.addEventListener("copy",(e)=>{
  const sel=window.getSelection();
  if(!sel||sel.isCollapsed)return;
  const range=sel.getRangeAt(0);
  let root=range.commonAncestorContainer;if(root.nodeType===3)root=root.parentElement;
  if(!root||!root.querySelectorAll)return;
  const masks=root.querySelectorAll(".pwd-mask");
  let hasMask=false;for(const m of masks){if(range.intersectsNode(m)){hasMask=true;break;}}
  if(!hasMask)return;
  try{
    const frag=range.cloneContents();const temp=document.createElement("div");temp.appendChild(frag);
    temp.querySelectorAll(".pwd-mask").forEach(m=>{m.replaceWith(document.createTextNode(decodePwd(m.dataset.pwd||"")));});
    const text=temp.textContent||"";
    if(text){e.clipboardData.setData("text/plain",text);e.preventDefault();toast("Copied.","success");}
  }catch(err){console.warn(err);}
});

function handlePasteEvent(e){
  e.preventDefault();
  const clipboard=e.clipboardData||window.clipboardData;if(!clipboard)return;
  const text=clipboard.getData("text/plain");if(!text)return;
  const sel=window.getSelection();if(!sel||!sel.rangeCount)return;
  const range=sel.getRangeAt(0);const container=range.commonAncestorContainer;
  const isInEditor=editorBody.contains(container)||container===editorBody;
  const isInComposer=composerBody.contains(container)||container===composerBody;
  if(!isInEditor&&!isInComposer)return;
  range.deleteContents();
  const lines=text.split(/\r?\n/);const frag=document.createDocumentFragment();
  lines.forEach((line,i)=>{if(i>0)frag.appendChild(document.createElement("br"));if(line)frag.appendChild(document.createTextNode(line));});
  const lastChild=frag.lastChild;range.insertNode(frag);
  if(lastChild){const nr=document.createRange();nr.setStartAfter(lastChild);nr.collapse(true);sel.removeAllRanges();sel.addRange(nr);}
  if(activeNoteId){scheduleEditorSave();scheduleDecoration();}
}

function sanitizeHTML(html){
  if(!html)return"";
  const parsed=new DOMParser().parseFromString(`<div>${html}</div>`,"text/html");
  const root=parsed.body.firstElementChild;if(!root)return"";
  sanitizeNode(root);return root.innerHTML;
}
function sanitizeNode(node){
  const children=Array.from(node.childNodes);
  for(const child of children){
    if(child.nodeType===Node.TEXT_NODE)continue;
    if(child.nodeType===Node.COMMENT_NODE){child.remove();continue;}
    if(child.nodeType!==Node.ELEMENT_NODE){child.remove();continue;}
    const tag=child.tagName;
    if(tag==="SPAN"&&child.classList&&child.classList.contains("pwd-mask")){
      const pwd=decodePwd(child.getAttribute("data-pwd")||"");
      if(!pwd){child.remove();continue;}
      child.replaceWith(buildPwdMaskElement(child.ownerDocument,pwd));continue;
    }
    if(tag==="SPAN"&&child.classList&&child.classList.contains("hex-code")){
      const text=(child.textContent||'').trim();
      if(!HEX_PATTERN.test(text)){
        const parent=child.parentNode;while(child.firstChild)parent.insertBefore(child.firstChild,child);parent.removeChild(child);continue;
      }
      const fresh=child.ownerDocument.createElement("span");
      fresh.className="hex-code";fresh.setAttribute("data-hex",text);
      fresh.style.setProperty("--hex-color",text);fresh.textContent=text;
      child.replaceWith(fresh);continue;
    }
    if(tag==="A"){
      const href=(child.getAttribute("href")||"").trim();
      if(!/^https?:\/\//i.test(href)){
        const parent=child.parentNode;while(child.firstChild)parent.insertBefore(child.firstChild,child);parent.removeChild(child);continue;
      }
      const fresh=child.ownerDocument.createElement("a");
      fresh.className="auto-link";fresh.setAttribute("href",href);fresh.setAttribute("target","_blank");
      fresh.setAttribute("rel","noopener noreferrer");fresh.setAttribute("contenteditable","false");
      fresh.textContent=child.textContent||href;child.replaceWith(fresh);continue;
    }
    if(DANGEROUS_TAGS.has(tag)){child.remove();continue;}
    if(!ALLOWED_TAGS.has(tag)){
      sanitizeNode(child);const parent=child.parentNode;
      while(child.firstChild)parent.insertBefore(child.firstChild,child);
      parent.removeChild(child);continue;
    }
    for(const attr of Array.from(child.attributes)){
      const name=attr.name.toLowerCase();
      if((tag==="SPAN"||tag==="MARK")&&name==="style"){
        const safe=sanitizeHighlightStyle(attr.value);
        if(safe)child.setAttribute("style",safe);else child.removeAttribute("style");
      }else{child.removeAttribute(attr.name);}
    }
    sanitizeNode(child);
    if(tag==="SPAN"&&!child.attributes.length){
      const parent=child.parentNode;while(child.firstChild)parent.insertBefore(child.firstChild,child);parent.removeChild(child);
    }
  }
}
function sanitizeHighlightStyle(style){
  const temp=document.createElement("span");temp.setAttribute("style",style);
  const bg=temp.style.backgroundColor;if(!bg)return"";
  const hex=rgbToHex(bg);
  if(hex&&ALLOWED_HIGHLIGHT_HEX.has(hex))return`background-color: ${hex};`;return"";
}
function stripHTML(html){if(!html)return"";const temp=document.createElement("div");temp.innerHTML=sanitizeHTML(html);return temp.textContent||"";}

function wrapPasswordInEditable(editable){
  const walker=document.createTreeWalker(editable,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){
    if(node.parentElement&&node.parentElement.closest(".pwd-mask"))continue;
    const text=node.textContent;PASSWORD_PATTERN.lastIndex=0;
    const match=PASSWORD_PATTERN.exec(text);if(!match)continue;
    const pwd=match[1];const fullMatchStart=text.indexOf(match[0]);if(fullMatchStart<0)continue;
    const prefixMatch=match[0].indexOf(pwd);const pwdStart=fullMatchStart+prefixMatch;
    const before=text.slice(0,pwdStart);const after=text.slice(pwdStart+pwd.length);
    const parent=node.parentNode;if(!parent)return false;
    const beforeNode=document.createTextNode(before);const afterNode=document.createTextNode(after);
    const mask=buildPwdMaskElement(document,pwd);
    parent.replaceChild(afterNode,node);parent.insertBefore(mask,afterNode);parent.insertBefore(beforeNode,mask);
    attachPwdMaskHandlersTo(mask);return true;
  }
  return false;
}

function wrapSelectionAsPassword(){
  const editable=lastFocusedEditable;if(!editable){toast("Select text first.","info");return;}
  const sel=window.getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed){toast("Select text first.","info");return;}
  const range=sel.getRangeAt(0);if(!editable.contains(range.commonAncestorContainer)){toast("Select text first.","info");return;}
  const text=range.toString();if(!text.trim()){toast("Select text first.","info");return;}
  try{
    range.deleteContents();const mask=buildPwdMaskElement(document,text);
    range.insertNode(mask);attachPwdMaskHandlersTo(mask);
    const nr=document.createRange();nr.setStartAfter(mask);nr.collapse(true);
    sel.removeAllRanges();sel.addRange(nr);lastNonCollapsedRange=null;
    if(activeNoteId){editorDirty=true;scheduleEditorSave();}
    toast("Hidden. Tap to reveal. Long-press to restore.","success");
  }catch(e){console.error(e);toast("Could not hide selection.","error");}
}

function authErrorMessage(code){
  switch(code){
    case"auth/popup-closed-by-user":return"Sign-in cancelled.";
    case"auth/popup-blocked":return"Popup blocked. Please allow popups and try again.";
    case"auth/network-request-failed":return"Network error. Check your connection.";
    case"auth/unauthorized-domain":return"Add this domain in Firebase Console → Authentication → Settings → Authorized domains.";
    case"auth/operation-not-allowed":return"Enable Google sign-in in Firebase Console → Authentication → Sign-in method.";
    case"auth/cancelled-popup-request":return"Sign-in cancelled. Please try again.";
    default:return"Could not sign in. Please try again.";
  }
}
function getStoredTheme(){try{return localStorage.getItem("noted-theme");}catch{return null;}}
function storeTheme(t){try{localStorage.setItem("noted-theme",t);}catch{}}
function applyTheme(theme){const v=theme==="dark"?"dark":"light";document.documentElement.dataset.theme=v;storeTheme(v);themeToggle.innerHTML=v==="dark"?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';themeToggle.title=v==="dark"?"Switch to light mode":"Switch to dark mode";}
function initTheme(){const stored=getStoredTheme();const prefersDark=matchMedia("(prefers-color-scheme: dark)").matches;applyTheme(stored||(prefersDark?"dark":"light"));}

async function signInWithGoogle(){
  if(signInInProgress)return;signInInProgress=true;
  authError.textContent="";googleSigninBtn.disabled=true;
  const orig=googleSigninBtn.innerHTML;
  googleSigninBtn.innerHTML='<i class="fa-solid fa-circle-notch fa-spin"></i><span>Signing in…</span>';
  const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});
  try{await signInWithPopup(auth,provider);}
  catch(popupErr){
    if(isIOS){
      let msg="Sign-in failed. ";
      if(popupErr.code==="auth/popup-blocked")msg+="Allow popups for this site in Safari settings.";
      else if(popupErr.code==="auth/popup-closed-by-user")msg+="Sign-in cancelled.";
      else if(popupErr.code==="auth/network-request-failed")msg+="Network error.";
      else msg+="Please try again.";
      authError.textContent=msg;googleSigninBtn.disabled=false;googleSigninBtn.innerHTML=orig;signInInProgress=false;return;
    }
    const fallback=["auth/popup-blocked","auth/operation-not-supported-in-this-environment","auth/cancelled-popup-request"];
    if(fallback.includes(popupErr.code)){
      try{await signInWithRedirect(auth,provider);return;}
      catch(re){authError.textContent=authErrorMessage(re.code);}
    }else{authError.textContent=authErrorMessage(popupErr.code);}
    googleSigninBtn.disabled=false;googleSigninBtn.innerHTML=orig;signInInProgress=false;
  }
}
async function handleSignOut(){try{await signOut(auth);userMenu.classList.add("hidden");toast("Signed out.","info");}catch(e){console.error(e);}}
async function upsertUserProfile(user){try{await setDoc(doc(db,"users",user.uid),{uid:user.uid,displayName:user.displayName||"User",email:user.email||"",photoURL:user.photoURL||"",updatedAt:serverTimestamp()},{merge:true});}catch(e){console.warn(e);}}

async function loadUserPasswordHash(){
  if(!currentUser)return;
  try{
    const snap=await getDoc(doc(db,"users",currentUser.uid));
    if(snap.exists()){
      const data=snap.data();
      userPasswordHash=data.passwordHash||null;
      userSecurityAnswerHash=data.securityAnswerHash||null;
      userLabels=Array.isArray(data.labels)?data.labels.filter(l=>typeof l==="string"&&l.length>0):[];
      userCollabPolicy=data.collabPolicy==="noone"?"noone":"anyone";
      currentReminder=data.remindMeNote||"";
      weeklyReminders=data.weeklyReminders||{mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
    }else{
      userPasswordHash=null;userSecurityAnswerHash=null;userLabels=[];userCollabPolicy="anyone";
      currentReminder="";weeklyReminders={mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
    }
  }catch(e){
    userPasswordHash=null;userSecurityAnswerHash=null;userLabels=[];userCollabPolicy="anyone";
    currentReminder="";weeklyReminders={mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
  }
  updatePasswordUI();
  updateCollabPolicyUI();
  renderDrawerLabels();
  renderReminderBanner();
}

function subscribeToUsers(){
  if(unsubscribeUsers)unsubscribeUsers();
  const q=query(collection(db,"users"),limit(500));
  unsubscribeUsers=onSnapshot(q,snap=>{
    allUsers=snap.docs.map(d=>({id:d.id,...d.data()}));
    if(collabModal.classList.contains("open"))renderCollabList();
    updateCollabStatusBadge();
    if(activeNoteId)updateEditorMeta(activeNote);
  },err=>console.warn(err));
}
function getActiveCollaborators(){
  const active=new Map();if(!currentUser)return active;
  const cutoff=Date.now()-ONLINE_WINDOW_MS;
  notes.forEach(note=>{
    if(note.deleted||note.removed)return;
    const updatedBy=note.updatedBy;if(!updatedBy||updatedBy===currentUser.uid)return;
    const lastTime=Number(note.clientUpdatedAt)||timeMs(note.updatedAt);
    if(!lastTime||lastTime<cutoff)return;
    const collabs=note.collaborators||[];
    const iAmParticipant=note.owner===currentUser.uid||collabs.includes(currentUser.uid);
    const theyAreParticipant=note.owner===updatedBy||collabs.includes(updatedBy);
    if(!iAmParticipant||!theyAreParticipant)return;
    const prev=active.get(updatedBy);if(!prev||prev.lastTime<lastTime)active.set(updatedBy,{lastTime});
  });
  return active;
}
function updateCollabStatusBadge(){
  if(!currentUser)return;
  const active=getActiveCollaborators();
  const isMobile=window.innerWidth<=900;
  if(active.size===0){
    collabStatusBadge.classList.add("solo");collabStatusText.textContent="Solo";
    collabStatusAvatars.innerHTML="";collabStatusBadge.title="No collaborators active";return;
  }
  collabStatusBadge.classList.remove("solo");
  const uids=Array.from(active.keys()).slice(0,3);
  collabStatusAvatars.innerHTML=uids.map(uid=>{
    const u=allUsers.find(x=>x.uid===uid);return u?avatarHTML(u.photoURL,u.displayName,"xs"):"";
  }).join("");
  const label=active.size===1?"1 collaborator active":`${active.size} collaborators active`;
  collabStatusBadge.title=label;
  if(isMobile){collabStatusText.textContent="";}else{collabStatusText.textContent=active.size===1?"1 online":`${active.size} online`;}
}
window.addEventListener("resize",()=>{if(currentUser)updateCollabStatusBadge();});

function updateUserUI(user){
  const name=user.displayName||"User";
  userAvatar.innerHTML=avatarHTML(user.photoURL,name,"sm");
  userMenuAvatar.innerHTML=avatarHTML(user.photoURL,name,"md");
  userName.textContent=name;userEmail.textContent=user.email||"";
}
function showApp(user){
  currentUser=user;
  authScreen.classList.add("hidden");appRoot.classList.remove("hidden");appLoader.classList.add("hidden");
  updateUserUI(user);upsertUserProfile(user);loadUserPasswordHash();
  subscribeToUsers();loadOwnFont();subscribeToNotes();subscribeToNotifications();
  if(pendingJoinShareId){
    const joinId=pendingJoinShareId;pendingJoinShareId=null;
    try{const u=new URL(window.location.href);u.searchParams.delete("join");window.history.replaceState({},"",u.toString());}catch(e){}
    setTimeout(()=>handleJoinPublicNote(joinId),700);
  }
  if(!scheduledDeleteCheckTimer){
    scheduledDeleteCheckTimer=setInterval(checkScheduledDeletes,30*1000);
    setTimeout(checkScheduledDeletes,2000);
  }
}
function showAuthScreen(){
  currentUser=null;
  if(unsubscribeNotes){unsubscribeNotes();unsubscribeNotes=null;}
  if(unsubscribeUsers){unsubscribeUsers();unsubscribeUsers=null;}
  if(unsubscribeNotifications){unsubscribeNotifications();unsubscribeNotifications=null;}
  notes=[];allUsers=[];notifications=[];hasLoadedNotes=false;
  activeNoteId=null;activeNote=null;pendingRemoteNote=null;activeNoteMissingAt=null;
  clearTimeout(pendingRemoteApplyTimer);pendingRemoteApplyTimer=null;
  clearTimeout(decoratorTimer);decoratorTimer=null;
  activeLabelFilter=null;specialFilter=null;unlockedNoteIds.clear();
  userPasswordHash=null;userSecurityAnswerHash=null;editorDirty=false;
  userLabels=[];userCollabPolicy="anyone";currentReminder="";weeklyReminders={mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
  if(scheduledDeleteCheckTimer){clearInterval(scheduledDeleteCheckTimer);scheduledDeleteCheckTimer=null;}
  editorUndoStack=[];editorRedoStack=[];
  if(editorModal.classList.contains("open"))closeEditor({save:false});
  appRoot.classList.add("hidden");authScreen.classList.remove("hidden");appLoader.classList.add("hidden");
  userMenu.classList.add("hidden");notesLoading.classList.add("hidden");
  notesGrid.innerHTML="";emptyState.classList.add("hidden");searchEmpty.classList.add("hidden");activeFilter.classList.add("hidden");
  if(reminderBanner)reminderBanner.classList.add("hidden");
  updateNotifBadge();
  authError.textContent="";googleSigninBtn.disabled=false;
  googleSigninBtn.innerHTML='<i class="fa-brands fa-google"></i><span>Continue with Google</span>';
  signInInProgress=false;
}

function subscribeToNotes(){
  if(unsubscribeNotes)unsubscribeNotes();
  hasLoadedNotes=false;notesLoading.classList.remove("hidden");notesGrid.classList.add("hidden");
  emptyState.classList.add("hidden");searchEmpty.classList.add("hidden");
  const q=query(collection(db,"notes"),where("visibleTo","array-contains",currentUser.uid),limit(500));
  unsubscribeNotes=onSnapshot(q,snap=>{
    notes=snap.docs.map(d=>({id:d.id,...d.data()}));
    hasLoadedNotes=true;notesLoading.classList.add("hidden");
    handleActiveNoteRemoteUpdate();
    ensureFontsLoaded(notes).then(()=>{
      renderNotes();renderDrawerLabels();updateDrawerCounts();updateCollabStatusBadge();
      if(activeNoteId)applyEditorFont();
    });
  },err=>{
    console.error(err);hasLoadedNotes=true;notesLoading.classList.add("hidden");
    toast("Could not sync notes.","error");
  });
}

async function waitForNoteInList(noteId,timeout=5000){
  const start=Date.now();
  while(Date.now()-start<timeout){if(notes.find(n=>n.id===noteId))return true;await new Promise(r=>setTimeout(r,100));}
  return false;
}

async function handleJoinPublicNote(shareId){
  if(!shareId||!currentUser)return;
  toast("Joining shared note…","info");
  try{
    let noteDoc=null;
    try{
      const shareSnap=await getDoc(doc(db,"publicShares",shareId));
      if(shareSnap.exists()){
        const noteId=shareSnap.data().noteId;
        if(noteId){const snap=await getDoc(doc(db,"notes",noteId));if(snap.exists())noteDoc=snap;}
      }
    }catch(err){console.warn("publicShares lookup failed:",err);}
    if(!noteDoc){
      try{
        const q=query(collection(db,"notes"),where("shareId","==",shareId),where("publicShare","==",true),limit(1));
        const snap=await getDocs(q);if(!snap.empty)noteDoc=snap.docs[0];
      }catch(err){console.warn("Fallback query failed:",err);}
    }
    if(!noteDoc){toast("Invalid or expired link.","error");return;}
    const noteData=noteDoc.data();const noteId=noteDoc.id;
    if(!noteData.publicShare){toast("This note is no longer public.","info");return;}
    if(noteData.visibleTo&&noteData.visibleTo.includes(currentUser.uid)){
      const ok=await waitForNoteInList(noteId,3000);
      if(ok)openEditor(noteId);
      else{if(!notes.find(n=>n.id===noteId))notes.push({id:noteId,...noteData});openEditor(noteId);}
      return;
    }
    const newCollabs=Array.from(new Set([...(noteData.collaborators||[]),currentUser.uid]));
    const newVisible=Array.from(new Set([...(noteData.visibleTo||[]),currentUser.uid]));
    await updateDoc(doc(db,"notes",noteId),{collaborators:newCollabs,visibleTo:newVisible});
    toast("Joined note!","success");
    const ok=await waitForNoteInList(noteId,5000);
    if(ok)openEditor(noteId);
    else{const updated={...noteData,collaborators:newCollabs,visibleTo:newVisible};if(!notes.find(n=>n.id===noteId))notes.push({id:noteId,...updated});openEditor(noteId);}
  }catch(e){
    console.error("Join error:",e);
    if(e&&e.code==="permission-denied")toast("Cannot join — permission denied.","error");
    else toast("Could not join note.","error");
  }
}

async function loadOwnFont(){if(!currentUser)return;await loadFontForUid(currentUser.uid);updateCurrentFontUI();}
async function loadFontForUid(uid){
  if(fontCache[uid]!==undefined)return fontCache[uid];
  try{
    const snap=await getDoc(doc(db,"fonts",uid));
    if(!snap.exists()){fontCache[uid]=null;return null;}
    const data=snap.data();if(!data||!data.family||!data.data){fontCache[uid]=null;return null;}
    const font=new FontFace(data.family,`url(${data.data})`);await font.load();
    document.fonts.add(font);fontCache[uid]={name:data.name||"Custom",family:data.family};return fontCache[uid];
  }catch(e){fontCache[uid]=null;return null;}
}
async function ensureFontsLoaded(noteList){
  const uids=new Set(noteList.map(n=>n.owner).filter(Boolean));
  const pending=[];for(const uid of uids){if(fontCache[uid]===undefined)pending.push(loadFontForUid(uid));}
  if(pending.length)await Promise.all(pending);
}
function applyFont(el,uid){const f=fontCache[uid];if(f&&f.family)el.style.fontFamily=`'${f.family}', var(--default-font)`;else el.style.fontFamily="";}
function updateCurrentFontUI(){
  if(!currentUser)return;
  const f=fontCache[currentUser.uid];
  if(f){currentFontName.textContent=f.name;resetFontBtn.classList.remove("hidden");importFontBtn.innerHTML='<i class="fa-solid fa-upload"></i> Replace Font';}
  else{currentFontName.textContent="Default font";resetFontBtn.classList.add("hidden");importFontBtn.innerHTML='<i class="fa-solid fa-upload"></i> Import Font';}
}
function arrayBufferToBase64(buffer){const bytes=new Uint8Array(buffer);let binary="";const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk){binary+=String.fromCharCode.apply(null,bytes.subarray(i,i+chunk));}return btoa(binary);}
async function importFontFile(file){
  if(!file||!currentUser)return;
  if(file.size>900*1024){toast("Font too large. Max ~900KB.","error");return;}
  try{
    const buffer=await file.arrayBuffer();const base64=arrayBufferToBase64(buffer);
    const mime=file.type||"font/ttf";const dataUrl=`data:${mime};base64,${base64}`;
    const family=`noted-font-${currentUser.uid}`;const fontFace=new FontFace(family,`url(${dataUrl})`);
    await fontFace.load();document.fonts.add(fontFace);
    await setDoc(doc(db,"fonts",currentUser.uid),{name:file.name,family,data:dataUrl,updatedAt:serverTimestamp()});
    fontCache[currentUser.uid]={name:file.name,family};updateCurrentFontUI();
    toast("Font imported!","success");renderNotes();if(activeNoteId)applyEditorFont();
  }catch(e){toast("Could not import font.","error");}
}
async function resetFont(){
  if(!currentUser)return;
  if(!confirm("Reset to the default font?"))return;
  try{
    await deleteDoc(doc(db,"fonts",currentUser.uid));fontCache[currentUser.uid]=null;
    updateCurrentFontUI();toast("Font reset.","success");renderNotes();if(activeNoteId)applyEditorFont();
  }catch(e){toast("Could not reset font.","error");}
}

function updateCollabPolicyUI(){
  if(!currentUser)return;
  if(settingsCollabPolicy)settingsCollabPolicy.value=userCollabPolicy||"anyone";
}
async function handleCollabPolicyChange(){
  if(!currentUser)return;
  const next=settingsCollabPolicy.value==="noone"?"noone":"anyone";
  try{
    await updateDoc(doc(db,"users",currentUser.uid),{collabPolicy:next});
    userCollabPolicy=next;
    toast(next==="noone"?"No one can add you as collaborator.":"Anyone can add you as collaborator.","success");
  }catch(e){toast("Could not save setting.","error");}
}

function updatePasswordUI(){
  if(!currentUser)return;
  const isSet=!!userPasswordHash;
  if(isSet){passwordSetupForm.classList.add("hidden");passwordSetInfo.classList.remove("hidden");}
  else{passwordSetupForm.classList.remove("hidden");passwordSetInfo.classList.add("hidden");}
  if(passwordError)passwordError.textContent="";
  if(settingsPasswordInput)settingsPasswordInput.value="";
  if(settingsPasswordConfirm)settingsPasswordConfirm.value="";
  if(settingsPasswordAnswer)settingsPasswordAnswer.value="";
}
async function handleSetPassword(){
  if(!currentUser)return;passwordError.textContent="";
  const pw=settingsPasswordInput.value;const confirmPw=settingsPasswordConfirm.value;
  const answer=settingsPasswordAnswer.value.trim().toLowerCase();
  if(pw.length<4){passwordError.textContent="Password must be at least 4 characters.";return;}
  if(pw!==confirmPw){passwordError.textContent="Passwords do not match.";return;}
  if(answer.length<2){passwordError.textContent="Please write your favorite thing for password recovery.";return;}
  try{
    const hash=await hashPassword(pw);const answerHash=await hashPassword(answer);
    await updateDoc(doc(db,"users",currentUser.uid),{passwordHash:hash,securityAnswerHash:answerHash});
    userPasswordHash=hash;userSecurityAnswerHash=answerHash;updatePasswordUI();toast("Password saved.","success");
  }catch(e){passwordError.textContent="Could not save password.";}
}
async function handleRemovePassword(){
  if(!currentUser||!userPasswordHash)return;
  const ok=await promptForPassword("Remove Password","Enter your current password to remove it.");
  if(!ok)return;
  if(!confirm("Remove your password? All your locked notes will be unlocked."))return;
  try{
    const lockedOwned=notes.filter(n=>n.owner===currentUser.uid&&n.locked&&!n.deleted);
    for(const n of lockedOwned){try{await updateDoc(doc(db,"notes",n.id),{locked:false,updatedAt:serverTimestamp()});}catch(e){}}
    await updateDoc(doc(db,"users",currentUser.uid),{passwordHash:null,securityAnswerHash:null});
    userPasswordHash=null;userSecurityAnswerHash=null;updatePasswordUI();toast("Password removed. Set a new one if you like.","success");
  }catch(e){toast("Could not remove password.","error");}
}
async function handleForgotPassword(){
  if(!currentUser||!userSecurityAnswerHash){toast("No recovery answer set.","info");return;}
  const answer=prompt("What is your favorite thing?");if(!answer)return;
  const answerHash=await hashPassword(answer.trim().toLowerCase());
  if(answerHash!==userSecurityAnswerHash){toast("Incorrect answer.","error");return;}
  if(!confirm("Answer verified. Set a new password now.\n\nYour locked notes stay locked until you unlock them."))return;
  try{
    await updateDoc(doc(db,"users",currentUser.uid),{passwordHash:null});userPasswordHash=null;updatePasswordUI();
    toast("Please set a new password.","info");
  }catch(e){toast("Could not reset password.","error");}
}
async function verifyPassword(password){
  if(!currentUser||!userPasswordHash)return false;
  return (await hashPassword(password))===userPasswordHash;
}
function promptForPassword(title,subtitle){
  return new Promise(resolve=>{
    passwordResolve=resolve;passwordModalTitle.textContent=title||"Enter Password";
    passwordModalSub.textContent=subtitle||"Enter your password to continue.";
    passwordModalError.textContent="";passwordInput.value="";
    passwordModal.classList.add("open");passwordModal.setAttribute("aria-hidden","false");
    setTimeout(()=>passwordInput.focus(),80);
  });
}
function closePasswordModal(result){
  passwordModal.classList.remove("open");passwordModal.setAttribute("aria-hidden","true");
  if(passwordResolve){const r=passwordResolve;passwordResolve=null;r(!!result);}
}
async function submitPasswordPrompt(){
  if(!passwordResolve)return;
  if(!userPasswordHash)await loadUserPasswordHash();
  const pw=passwordInput.value;if(!pw){passwordModalError.textContent="Enter your password.";return;}
  const ok=await verifyPassword(pw);
  if(!ok){passwordModalError.textContent="Incorrect password.";return;}
  closePasswordModal(true);
}

function noteFingerprint(n){
  return [n.title||"",stripHTML(n.body||"").slice(0,400),n.color||"default",n.pinned?"1":"0",(n.labels||[]).join(","),(n.collaborators||[]).length,n.locked?"1":"0",n.publicShare?"1":"0",n.removed?"1":"0",n.deleted?"1":"0",n.scheduledDeleteAt?`sd${n.scheduledDeleteAt}`:""].join("|");
}
function updateDrawerCounts(){
  const removedCount=notes.filter(n=>n.removed&&!n.deleted).length;
  const recycleCount=notes.filter(n=>n.deleted).length;
  if(removedCount>0){drawerRemovedBadge.textContent=removedCount;drawerRemovedBadge.classList.remove("hidden");}
  else{drawerRemovedBadge.classList.add("hidden");}
  if(recycleCount>0){drawerRecycleBadge.textContent=recycleCount;drawerRecycleBadge.classList.remove("hidden");}
  else{drawerRecycleBadge.classList.add("hidden");}
}
function renderPreviewHTML(note){
  const safe=sanitizeHTML(note.body||"");
  const temp=document.createElement("div");temp.innerHTML=safe;
  wrapHexCodesAndLinks(temp);
  const text=temp.textContent||"";
  if(!text.trim())return "";
  let html=temp.innerHTML;
  if(html.length>400)html=html.slice(0,400)+"…";
  const isLocked=Boolean(note.locked);
  return `<div class="note-preview ${isLocked?"note-preview-blur":""}" dir="auto">${html}</div>`;
}
function renderNotes(){
  if(!hasLoadedNotes)return;
  const term=searchInput.value.trim().toLowerCase();
  const hasFilter=Boolean(activeLabelFilter||specialFilter);
  activeFilter.classList.toggle("hidden",!hasFilter);
  if(hasFilter){
    if(specialFilter==="protected"){activeFilterLabel.textContent="Protected notes";}
    else if(activeLabelFilter){activeFilterLabel.textContent=activeLabelFilter;}
  }
  let filtered=notes.filter(n=>{
    if(n.deleted||n.removed)return false;
    if(specialFilter==="protected"&&!n.locked)return false;
    if(activeLabelFilter&&!(n.labels||[]).includes(activeLabelFilter))return false;
    if(!term)return true;
    const title=(n.title||"").toLowerCase();
    const body=stripHTML(n.body||"").toLowerCase();
    const labels=(n.labels||[]).join(" ").toLowerCase();
    return title.includes(term)||body.includes(term)||labels.includes(term);
  });
  filtered.sort((a,b)=>{
    if(Boolean(a.pinned)!==Boolean(b.pinned))return a.pinned?-1:1;
    return createdTime(b)-createdTime(a);
  });
  if(!notes.filter(n=>!n.deleted&&!n.removed).length){
    notesGrid.classList.add("hidden");notesGrid.innerHTML="";
    emptyState.classList.remove("hidden");searchEmpty.classList.add("hidden");return;
  }
  if(!filtered.length){
    notesGrid.classList.add("hidden");notesGrid.innerHTML="";
    emptyState.classList.add("hidden");searchEmpty.classList.remove("hidden");return;
  }
  emptyState.classList.add("hidden");searchEmpty.classList.add("hidden");notesGrid.classList.remove("hidden");
  const desiredIds=filtered.map(n=>n.id);
  const existingCards=Array.from(notesGrid.querySelectorAll(".note-card"));
  const existingIds=existingCards.map(c=>c.dataset.id);
  const orderChanged=desiredIds.length!==existingIds.length||desiredIds.some((id,i)=>id!==existingIds[i]);
  if(orderChanged){
    const cardMap=new Map(existingCards.map(c=>[c.dataset.id,c]));
    const fragment=document.createDocumentFragment();
    filtered.forEach(note=>{
      let card=cardMap.get(note.id);
      if(card)updateNoteCardInPlace(card,note);else card=createNoteCard(note);
      fragment.appendChild(card);
    });
    notesGrid.innerHTML="";notesGrid.appendChild(fragment);
  }else{
    filtered.forEach((note,i)=>{const card=existingCards[i];if(card)updateNoteCardInPlace(card,note);});
  }
}
function updateNoteCardInPlace(card,note){
  const fp=noteFingerprint(note);
  if(card.dataset.fp===fp){
    const timeEl=card.querySelector(".note-time");
    if(timeEl){const t=timeAgo(note.updatedAt||note.clientUpdatedAt);if(timeEl.textContent!==t)timeEl.textContent=t;}
    const sb=card.querySelector(".note-schedule-badge");
    if(sb&&note.scheduledDeleteAt){sb.innerHTML=`<i class="fa-solid fa-clock"></i> Deletes ${timeUntil(note.scheduledDeleteAt)}`;}
    return;
  }
  card.replaceWith(createNoteCard(note));
}
function createNoteCard(note){
  const card=document.createElement("article");
  card.className="note-card";card.dataset.id=note.id;
  card.dataset.color=normalizeColor(note.color);card.dataset.fp=noteFingerprint(note);
  card.tabIndex=0;card.setAttribute("role","button");
  card.setAttribute("aria-label",note.title||"Untitled note");
  applyFont(card,note.owner);
  const bylineName=note.updatedByName||note.ownerName||"Someone";
  const bylinePhoto=note.updatedByPhoto||note.ownerPhoto;
  const labels=(note.labels||[]).map(l=>`<span class="label-chip"><i class="fa-solid fa-tag" style="font-size:9px"></i>${escapeHTML(l)}</span>`).join("");
  const collabCount=(note.collaborators||[]).length;
  const isLocked=Boolean(note.locked);
  const isPublic=Boolean(note.publicShare);
  let bodyHTML=renderPreviewHTML(note);
  if(!bodyHTML&&isLocked)bodyHTML=`<div class="note-preview note-preview-blur">•••••••</div>`;
  const scheduleBadge=note.scheduledDeleteAt?`<div class="note-schedule-badge"><i class="fa-solid fa-clock"></i> Deletes ${timeUntil(note.scheduledDeleteAt)}</div>`:"";
  card.innerHTML=`
    <div class="note-card-top">
      ${isLocked?'<i class="fa-solid fa-lock note-lock-icon" title="Locked"></i>':""}
      ${isPublic?'<button class="note-share-btn" type="button" data-share-btn title="Copy share link"><i class="fa-solid fa-share-nodes"></i><span>Share</span></button>':""}
      <h3 class="note-title" dir="auto">${escapeHTML(note.title||"Untitled note")}</h3>
      ${note.pinned?'<i class="fa-solid fa-thumbtack note-pin" title="Pinned"></i>':""}
    </div>
    ${bodyHTML}
    ${scheduleBadge}
    ${labels?`<div class="note-labels">${labels}</div>`:""}
    <div class="note-card-bottom">
      <div class="note-byline">
        ${avatarHTML(bylinePhoto,bylineName,"xs")}
        <span class="note-time">${timeAgo(note.updatedAt||note.clientUpdatedAt)}</span>
        ${collabCount?`<span class="note-collab-badge" title="Shared"><i class="fa-solid fa-user-group"></i>${collabCount+1}</span>`:""}
      </div>
      <button class="icon-btn card-menu-btn" type="button" title="More" aria-label="More options" data-menu-btn>
        <i class="fa-solid fa-ellipsis-vertical"></i>
      </button>
    </div>
  `;
  return card;
}

function expandComposer(){
  composerCollapsed.classList.add("hidden");composerExpanded.classList.remove("hidden");
  setComposerColor(currentComposerColor);
  if(currentUser)applyFont(composerExpanded,currentUser.uid);
  lastFocusedEditable=composerBody;composerBody.focus();
}
function collapseComposer({reset=true}={}){
  if(reset){composerTitle.value="";composerBody.innerHTML="";setComposerColor("default");composerPasswordPrompted=false;}
  composerExpanded.classList.add("hidden");composerCollapsed.classList.remove("hidden");
  composerPalette.classList.add("hidden");
  if(lastFocusedEditable===composerBody)lastFocusedEditable=null;
}
async function saveComposer(){
  if(!currentUser)return;
  const title=composerTitle.value.trim();const body=sanitizeHTML(composerBody.innerHTML);
  const plain=stripHTML(body).replace(/\s+/g," ").trim();
  if(!title&&!plain){toast("Write something first.","info");composerTitle.focus();return;}
  const orig=composerSaveBtn.innerHTML;composerSaveBtn.disabled=true;
  composerSaveBtn.innerHTML='<i class="fa-solid fa-circle-notch fa-spin"></i> Saving';
  try{
    await addDoc(collection(db,"notes"),{
      title,body,color:currentComposerColor,pinned:false,labels:[],
      owner:currentUser.uid,ownerName:currentUser.displayName||"User",ownerPhoto:currentUser.photoURL||"",
      collaborators:[],visibleTo:[currentUser.uid],fontOwner:currentUser.uid,
      locked:false,deleted:false,removed:false,publicShare:false,shareId:null,
      scheduledDeleteAt:null,scheduleDeleteNotifiedAt:null,
      updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",
      createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
      clientCreatedAt:Date.now(),clientUpdatedAt:Date.now()
    });
    toast("Note added.","success");collapseComposer({reset:true});
  }catch(e){toast("Could not create note.","error");}
  finally{composerSaveBtn.disabled=false;composerSaveBtn.innerHTML=orig;}
}

function applyEditorFont(){
  if(!activeNoteId||!activeNote)return;
  const f=fontCache[activeNote.owner];
  const fam=f&&f.family?`'${f.family}', var(--default-font)`:"";
  editorTitle.style.fontFamily=fam;editorBody.style.fontFamily=fam;
}

function getEditorSnapshot(){return {title:editorTitle.value,body:editorBody.innerHTML};}
function pushHistory(){
  const snap=getEditorSnapshot();const last=editorUndoStack[editorUndoStack.length-1];
  if(last&&last.title===snap.title&&last.body===snap.body)return;
  editorUndoStack.push(snap);if(editorUndoStack.length>100)editorUndoStack.shift();
  editorRedoStack=[];updateUndoRedoButtons();
}
function scheduleHistory(){clearTimeout(historyTimer);historyTimer=setTimeout(()=>{historyTimer=null;pushHistory();},500);}
function applyHistorySnapshot(snap){
  const hadFocus=editorBody.contains(document.activeElement);
  editorTitle.value=snap.title;editorBody.innerHTML=snap.body;
  attachPwdMaskHandlers(editorBody);refreshHexCodeStyles(editorBody);
  if(hadFocus){
    editorBody.focus();const range=document.createRange();
    range.selectNodeContents(editorBody);range.collapse(false);
    const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
  }
  scheduleEditorSave();
}
function undoEdit(){
  if(editorUndoStack.length<=1)return;
  editorRedoStack.push(editorUndoStack.pop());
  applyHistorySnapshot(editorUndoStack[editorUndoStack.length-1]);
  updateUndoRedoButtons();
}
function redoEdit(){
  if(editorRedoStack.length===0)return;
  const snap=editorRedoStack.pop();editorUndoStack.push(snap);
  applyHistorySnapshot(snap);updateUndoRedoButtons();
}
function updateUndoRedoButtons(){
  if(editorUndoBtn)editorUndoBtn.disabled=editorUndoStack.length<=1;
  if(editorRedoBtn)editorRedoBtn.disabled=editorRedoStack.length===0;
}

async function openEditor(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.locked){
    if(note.owner!==currentUser.uid){toast("This note is locked by its owner.","info");return;}
    if(!unlockedNoteIds.has(noteId)){
      if(!userPasswordHash)await loadUserPasswordHash();
      if(!userPasswordHash){toast("Set a password in Settings first.","info");return;}
      const ok=await promptForPassword("Unlock Note","Enter your password to open this note.");
      if(!ok)return;unlockedNoteIds.add(noteId);
    }
  }
  activeNoteId=noteId;activeNote={...note};editorDirty=false;
  pendingRemoteNote=null;activeNoteMissingAt=null;
  clearTimeout(pendingRemoteApplyTimer);pendingRemoteApplyTimer=null;
  clearTimeout(decoratorTimer);decoratorTimer=null;
  editorTitle.value=note.title||"";
  editorBody.innerHTML=sanitizeHTML(note.body||"");
  attachPwdMaskHandlers(editorBody);
  wrapHexCodesAndLinks(editorBody);refreshHexCodeStyles(editorBody);
  setEditorColor(note.color);
  editorPinBtn.classList.toggle("active",Boolean(note.pinned));
  editorDeleteBtn.classList.toggle("hidden",note.owner!==currentUser?.uid);
  updateEditorMeta(note);setSaveStatus("");applyEditorFont();
  editorUndoStack=[getEditorSnapshot()];editorRedoStack=[];updateUndoRedoButtons();
  editorModal.classList.add("open");editorModal.setAttribute("aria-hidden","false");
  document.body.classList.add("modal-open");lastFocusedEditable=editorBody;
  if(!("ontouchstart" in window)){
    setTimeout(()=>{
      editorBody.focus();const r=document.createRange();
      r.selectNodeContents(editorBody);r.collapse(false);
      const s=window.getSelection();s.removeAllRanges();s.addRange(r);
    },60);
  }
}
async function closeEditor({save=true}={}){
  clearTimeout(pendingRemoteApplyTimer);pendingRemoteApplyTimer=null;
  clearTimeout(decoratorTimer);decoratorTimer=null;
  clearTimeout(historyTimer);historyTimer=null;
  if(save&&activeNoteId&&editorDirty){clearTimeout(saveTimer);saveTimer=null;await saveActiveNote();}
  activeNoteId=null;activeNote=null;pendingRemoteNote=null;activeNoteMissingAt=null;
  editorDirty=false;editorUndoStack=[];editorRedoStack=[];updateUndoRedoButtons();
  editorModal.classList.remove("open");editorModal.setAttribute("aria-hidden","true");
  document.body.classList.remove("modal-open");
  editorBody.innerHTML="";editorTitle.value="";
  editorTitle.style.fontFamily="";editorBody.style.fontFamily="";setSaveStatus("");
  if(lastFocusedEditable===editorBody)lastFocusedEditable=null;
}
function updateEditorMeta(note){
  if(!note)return;
  const createdBy=note.ownerName||"Someone";const editedBy=note.updatedByName||createdBy;
  const editedPhoto=note.updatedByPhoto||note.ownerPhoto;
  const time=timeAgo(note.updatedAt||note.clientUpdatedAt);
  const collabs=note.collaborators||[];const activeNow=getActiveCollaborators();
  const noteActiveCollabs=collabs.filter(uid=>activeNow.has(uid));
  const onlineAvatars=noteActiveCollabs.slice(0,3).map(uid=>{
    const u=allUsers.find(x=>x.uid===uid);return u?avatarHTML(u.photoURL,u.displayName,"xs"):"";
  }).join("");
  editorMeta.innerHTML=`
    <span class="meta-avatars">
      ${avatarHTML(note.ownerPhoto,createdBy,"xs")}
      ${editedBy!==createdBy?avatarHTML(editedPhoto,editedBy,"xs"):""}
    </span>
    <span class="meta-text">
      ${escapeHTML(createdBy)}${editedBy!==createdBy?` · edited by ${escapeHTML(editedBy)}`:""} · ${escapeHTML(time)}${collabs.length?` · ${collabs.length+1} people`:""}
    </span>
    ${noteActiveCollabs.length?`<span class="meta-online" title="${noteActiveCollabs.length} active"><span class="meta-online-dot"></span><span class="meta-avatars" style="margin-left:2px">${onlineAvatars}</span></span>`:""}
  `;
}
function applyNoteToEditor(note){
  const titleHadFocus=document.activeElement===editorTitle;
  const bodyHadFocus=editorBody.contains(document.activeElement);
  const caretOffset=bodyHadFocus?getCaretCharOffset(editorBody):-1;
  const titleSelStart=titleHadFocus?editorTitle.selectionStart:-1;
  const titleSelEnd=titleHadFocus?editorTitle.selectionEnd:-1;
  editorTitle.value=note.title||"";
  editorBody.innerHTML=sanitizeHTML(note.body||"");
  attachPwdMaskHandlers(editorBody);wrapHexCodesAndLinks(editorBody);refreshHexCodeStyles(editorBody);
  setEditorColor(note.color);
  editorPinBtn.classList.toggle("active",Boolean(note.pinned));
  updateEditorMeta(note);applyEditorFont();
  activeNote={...note};pendingRemoteNote=null;
  if(bodyHadFocus){
    try{editorBody.focus();}catch(e){}
    if(caretOffset>=0)setCaretCharOffset(editorBody,caretOffset);
  }else if(titleHadFocus){
    try{editorTitle.focus();}catch(e){}
    if(titleSelStart>=0){try{const maxLen=editorTitle.value.length;editorTitle.setSelectionRange(Math.min(titleSelStart,maxLen),Math.min(titleSelEnd,maxLen));}catch(e){}}
  }
}
function noteMatchesEditor(note){
  const nt=(note.title||"").trim();const et=editorTitle.value.trim();
  const nb=sanitizeHTML(note.body||"");const eb=sanitizeHTML(editorBody.innerHTML);
  return nt===et&&nb===eb&&normalizeColor(note.color)===currentEditorColor&&Boolean(note.pinned)===editorPinBtn.classList.contains("active");
}
function scheduleRemoteApply(){
  clearTimeout(pendingRemoteApplyTimer);
  const elapsed=Date.now()-lastLocalEditAt;
  const delay=Math.max(0,800-elapsed)+150;
  pendingRemoteApplyTimer=setTimeout(()=>{
    pendingRemoteApplyTimer=null;
    if(!pendingRemoteNote||!activeNoteId)return;
    if(Date.now()-lastLocalEditAt<700){scheduleRemoteApply();return;}
    applyNoteToEditor(pendingRemoteNote);
  },delay);
}
function handleActiveNoteRemoteUpdate(){
  if(!activeNoteId)return;
  const note=notes.find(n=>n.id===activeNoteId);
  if(!note||note.deleted||note.removed){
    if(!activeNoteMissingAt){
      activeNoteMissingAt=Date.now();
      setTimeout(()=>{
        if(!activeNoteId)return;
        const still=notes.find(n=>n.id===activeNoteId);
        if(!still||still.deleted||still.removed){toast("This note was deleted.","info");closeEditor({save:false});}
        activeNoteMissingAt=null;
      },3000);
    }
    return;
  }
  activeNoteMissingAt=null;activeNote={...note};
  if(noteMatchesEditor(note)){pendingRemoteNote=null;clearTimeout(pendingRemoteApplyTimer);pendingRemoteApplyTimer=null;return;}
  const sinceEdit=Date.now()-lastLocalEditAt;
  const saveInProgress=isSavingActiveNote||saveTimer!==null;
  if(!saveInProgress&&sinceEdit>800){
    pendingRemoteNote=null;clearTimeout(pendingRemoteApplyTimer);pendingRemoteApplyTimer=null;
    applyNoteToEditor(note);return;
  }
  pendingRemoteNote=note;scheduleRemoteApply();
}
function maybeApplyPendingOnBlur(){
  if(!pendingRemoteNote||!activeNoteId)return;
  if(!editorModal.classList.contains("open"))return;
  if(editorDirty)return;
  if(Date.now()-lastLocalEditAt<800)return;
  setTimeout(()=>{
    if(!editorModal.classList.contains("open"))return;
    if(document.activeElement===editorTitle)return;
    if(editorBody.contains(document.activeElement))return;
    if(editorDirty)return;
    if(pendingRemoteNote)applyNoteToEditor(pendingRemoteNote);
  },150);
}

function scheduleEditorSave(){
  if(!activeNoteId)return;
  editorDirty=true;lastLocalEditAt=Date.now();
  if(isSavingActiveNote){saveQueued=true;return;}
  clearTimeout(saveTimer);setSaveStatus("Unsaved changes");
  saveTimer=setTimeout(async()=>{saveTimer=null;await saveActiveNote();},400);
}
async function saveActiveNote(force=false){
  if(!activeNoteId||!currentUser||isSavingActiveNote)return;
  if(!editorDirty&&!force)return;
  isSavingActiveNote=true;saveQueued=false;setSaveStatus("Saving…");
  try{
    await updateDoc(doc(db,"notes",activeNoteId),{
      title:editorTitle.value.trim(),
      body:sanitizeHTML(editorBody.innerHTML),
      color:currentEditorColor,
      pinned:editorPinBtn.classList.contains("active"),
      updatedAt:serverTimestamp(),updatedBy:currentUser.uid,
      updatedByName:currentUser.displayName||"User",
      updatedByPhoto:currentUser.photoURL||"",
      clientUpdatedAt:Date.now()
    });
    editorDirty=false;setSaveStatus("Saved");
  }catch(e){
    setSaveStatus("Error saving",true);toast("Could not save changes.","error");
  }finally{
    isSavingActiveNote=false;
    if(saveQueued){saveQueued=false;scheduleEditorSave();}
  }
}
async function togglePinActiveNote(){
  if(!activeNoteId||!currentUser)return;
  const note=notes.find(n=>n.id===activeNoteId);if(!note)return;
  const next=!note.pinned;editorPinBtn.classList.toggle("active",next);
  try{
    await updateDoc(doc(db,"notes",activeNoteId),{pinned:next,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    toast(next?"Note pinned.":"Note unpinned.","success");
  }catch(e){editorPinBtn.classList.toggle("active",!next);toast("Could not update pin.","error");}
}

async function deleteNoteById(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==currentUser?.uid){toast("Only the creator can delete this note.","error");return;}
  try{
    await updateDoc(doc(db,"notes",noteId),{deleted:true,deletedAt:serverTimestamp(),updatedAt:serverTimestamp(),scheduledDeleteAt:null,scheduleDeleteNotifiedAt:null,updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(activeNoteId===noteId)closeEditor({save:false});
    showUndoToast(noteId,"Note deleted");
  }catch(e){toast("Could not delete note.","error");}
}
async function removeNoteById(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==currentUser?.uid){toast("Only the creator can remove this note.","error");return;}
  try{
    await updateDoc(doc(db,"notes",noteId),{removed:true,removedAt:serverTimestamp(),updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(activeNoteId===noteId)closeEditor({save:false});
    showUndoToast(noteId,"Note removed");
  }catch(e){toast("Could not remove note.","error");}
}
function showUndoToast(noteId,label){
  pendingUndoAction={noteId,label};
  undoToastText.textContent=label||"Note deleted";
  undoToast.classList.remove("hidden");
  undoProgress.style.transition="none";undoProgress.style.width="100%";
  requestAnimationFrame(()=>{undoProgress.style.transition="width 10s linear";undoProgress.style.width="0%";});
  clearTimeout(undoTimeout);
  undoTimeout=setTimeout(()=>{hideUndoToast();pendingUndoAction=null;},10000);
}
function hideUndoToast(){undoToast.classList.add("hidden");}
async function undoLastAction(){
  if(!pendingUndoAction)return;
  clearTimeout(undoTimeout);
  const action=pendingUndoAction;pendingUndoAction=null;hideUndoToast();
  try{
    await updateDoc(doc(db,"notes",action.noteId),{deleted:false,removed:false,deletedAt:null,removedAt:null,updatedAt:serverTimestamp(),clientUpdatedAt:Date.now()});
    toast("Restored.","success");
  }catch(e){toast("Could not restore.","error");}
}
async function restoreNote(noteId,mode){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==currentUser?.uid){toast("Only creator can restore.","error");return;}
  try{
    const update=mode==="removed"?{removed:false,removedAt:null}:{deleted:false,deletedAt:null};
    update.updatedAt=serverTimestamp();update.clientUpdatedAt=Date.now();
    await updateDoc(doc(db,"notes",noteId),update);
    toast("Note restored.","success");
    if(mode==="removed")renderRemovedList();else renderRecycleList();
    updateDrawerCounts();
  }catch(e){toast("Could not restore note.","error");}
}
async function permanentDelete(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==currentUser?.uid){toast("Only creator can delete.","error");return;}
  if(!confirm("Delete permanently? This cannot be undone."))return;
  try{
    if(note.shareId){try{await deleteDoc(doc(db,"publicShares",note.shareId));}catch(e){}}
    await deleteDoc(doc(db,"notes",noteId));
    toast("Note permanently deleted.","success");
    renderRecycleList();renderRemovedList();updateDrawerCounts();
  }catch(e){toast("Could not delete note.","error");}
}
async function toggleLockNote(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==currentUser?.uid){toast("Only the owner can lock this note.","error");return;}
  if(!userPasswordHash){toast("Set a note password in Settings first.","info");openSettingsModal();return;}
  const next=!note.locked;
  if(!next){
    if(!userPasswordHash)await loadUserPasswordHash();
    const ok=await promptForPassword("Unlock Note","Enter your password to unlock this note.");
    if(!ok)return;
  }
  try{
    await updateDoc(doc(db,"notes",noteId),{locked:next,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(next)unlockedNoteIds.delete(noteId);else unlockedNoteIds.add(noteId);
    toast(next?"Note locked.":"Note unlocked.","success");
  }catch(e){toast("Could not update lock.","error");}
}

async function togglePublicShare(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note||!currentUser)return;
  if(note.owner!==currentUser.uid){toast("Only the owner can manage public sharing.","error");return;}
  const isPublic=Boolean(note.publicShare);
  if(isPublic){
    if(!confirm("Disable public sharing? The link will stop working."))return;
    try{
      if(note.shareId){try{await deleteDoc(doc(db,"publicShares",note.shareId));}catch(err){console.warn(err);}}
      await updateDoc(doc(db,"notes",noteId),{publicShare:false,shareId:null,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
      note.publicShare=false;note.shareId=null;renderNotes();
      toast("Public sharing disabled.","success");
    }catch(e){console.error(e);toast("Could not disable sharing.","error");}
    return;
  }
  const shareId=generateShareId();
  try{
    await setDoc(doc(db,"publicShares",shareId),{noteId,owner:currentUser.uid,createdAt:serverTimestamp()});
    await updateDoc(doc(db,"notes",noteId),{publicShare:true,shareId,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    note.publicShare=true;note.shareId=shareId;renderNotes();
    const link=`${window.location.origin}${window.location.pathname}?join=${shareId}`;
    showShareLinkModal(link);
  }catch(e){
    console.error(e);
    try{await deleteDoc(doc(db,"publicShares",shareId));}catch(err){}
    toast("Could not enable sharing.","error");
  }
}

function openShareModalForNote(noteId){
  const note=notes.find(n=>n.id===noteId);
  if(!note){toast("Note not found.","error");return;}
  if(!note.publicShare){toast("Public sharing is off. Enable it from the 3-dot menu.","info");return;}
  if(!note.shareId){
    toast("Generating share link…","info");
    (async()=>{
      try{
        const newId=generateShareId();
        await setDoc(doc(db,"publicShares",newId),{noteId,owner:currentUser.uid,createdAt:serverTimestamp()});
        await updateDoc(doc(db,"notes",noteId),{shareId:newId});
        note.shareId=newId;renderNotes();
        const link=`${window.location.origin}${window.location.pathname}?join=${newId}`;
        showShareLinkModal(link);
      }catch(err){console.error("Could not heal share link:",err);toast("Could not generate link.","error");}
    })();
    return;
  }
  const link=`${window.location.origin}${window.location.pathname}?join=${note.shareId}`;
  showShareLinkModal(link);
}

function setEditorColor(color){currentEditorColor=normalizeColor(color);editorPanel.dataset.color=currentEditorColor;updatePaletteSelection(editorPalette,currentEditorColor);}
function setComposerColor(color){currentComposerColor=normalizeColor(color);composerExpanded.dataset.color=currentComposerColor;updatePaletteSelection(composerPalette,currentComposerColor);}
function buildPalette(container){
  container.innerHTML="";
  COLORS.forEach(color=>{
    const btn=document.createElement("button");
    btn.type="button";btn.className="color-dot";btn.dataset.color=color.name;
    btn.title=color.label;btn.setAttribute("aria-label",color.label);
    btn.innerHTML='<i class="fa-solid fa-check"></i>';
    btn.addEventListener("click",()=>{
      if(container===composerPalette)setComposerColor(color.name);
      else if(container===editorPalette){setEditorColor(color.name);scheduleEditorSave();}
      else if(container===noteContextMenu.querySelector(".context-colors")){changeNoteColor(menuNoteId,color.name);closeNoteMenu();}
    });
    container.appendChild(btn);
  });
}
function updatePaletteSelection(container,color){container.querySelectorAll(".color-dot").forEach(b=>b.classList.toggle("selected",b.dataset.color===color));}

function execFormat(cmd){
  if(!lastFocusedEditable)return;
  const editable=lastFocusedEditable;const sel=window.getSelection();
  let savedRange=null;
  if(sel&&sel.rangeCount>0){
    const r=sel.getRangeAt(0);
    if(editable.contains(r.commonAncestorContainer)||editable===r.commonAncestorContainer)savedRange=r.cloneRange();
  }
  editable.focus();
  if(savedRange&&sel){sel.removeAllRanges();sel.addRange(savedRange);}
  try{document.execCommand("styleWithCSS",false,false);document.execCommand(cmd,false,null);}catch(e){console.warn(e);}
  updateToolbarStates();setTimeout(updateToolbarStates,20);
  if(activeNoteId)scheduleEditorSave();
}
function getSelectionBgColor(){
  const sel=window.getSelection();if(!sel||!sel.rangeCount)return null;
  let node=sel.getRangeAt(0).startContainer;
  if(node.nodeType===Node.TEXT_NODE)node=node.parentElement;
  const stop=lastFocusedEditable||document.body;
  while(node&&node!==stop.parentElement){
    if(node.nodeType===1){
      const bg=getComputedStyle(node).backgroundColor;
      if(bg&&bg!=="rgba(0, 0, 0, 0)"&&bg!=="transparent"){
        const hex=rgbToHex(bg);if(hex&&ALLOWED_HIGHLIGHT_HEX.has(hex))return hex;
      }
    }
    node=node.parentElement;
  }
  return null;
}
function applyHighlightColor(hex){
  if(!lastFocusedEditable)return;
  const editable=lastFocusedEditable;editable.focus();
  const sel=window.getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed)return;
  const range=sel.getRangeAt(0);if(!editable.contains(range.commonAncestorContainer))return;
  try{
    const fragment=range.extractContents();
    const mark=document.createElement("mark");
    mark.setAttribute("style",`background-color:${hex}`);mark.appendChild(fragment);
    range.insertNode(mark);
    const nr=document.createRange();nr.selectNodeContents(mark);
    sel.removeAllRanges();sel.addRange(nr);lastHighlightColor=hex;
  }catch(e){
    try{document.execCommand("styleWithCSS",false,true);document.execCommand("hiliteColor",false,hex);document.execCommand("styleWithCSS",false,false);}catch(e2){}
  }
  updateToolbarStates();if(activeNoteId)scheduleEditorSave();
}
function removeHighlightInSelection(){
  if(!lastFocusedEditable)return;
  const editable=lastFocusedEditable;editable.focus();
  const sel=window.getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed)return;
  const range=sel.getRangeAt(0);
  const all=editable.querySelectorAll("mark, span[style*='background-color']");
  all.forEach(el=>{
    if(!range.intersectsNode(el))return;
    const hex=rgbToHex(getComputedStyle(el).backgroundColor);
    if(!hex||!ALLOWED_HIGHLIGHT_HEX.has(hex))return;
    const parent=el.parentNode;if(!parent)return;
    while(el.firstChild)parent.insertBefore(el.firstChild,el);
    parent.removeChild(el);
  });
  try{document.execCommand("styleWithCSS",false,true);document.execCommand("hiliteColor",false,"transparent");document.execCommand("styleWithCSS",false,false);}catch(e){}
  updateToolbarStates();if(activeNoteId)scheduleEditorSave();
}
function toggleHighlight(){
  if(!lastFocusedEditable)return;
  lastFocusedEditable.focus();
  const sel=window.getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed)return;
  if(!lastFocusedEditable.contains(sel.getRangeAt(0).commonAncestorContainer))return;
  if(getSelectionBgColor())removeHighlightInSelection();else applyHighlightColor(lastHighlightColor);
}
function updateToolbarStates(){
  if(!lastFocusedEditable)return;
  const scope=lastFocusedEditable===composerBody?composerExpanded:editorPanel;
  scope.querySelectorAll(".format-btn[data-format]").forEach(btn=>{
    const f=btn.dataset.format;if(!f)return;
    let active=false;
    try{if(f==="highlight")active=!!getSelectionBgColor();else active=document.queryCommandState(f);}catch{}
    btn.classList.toggle("active",active);
  });
}
function buildHighlightPicker(){
  highlightPicker.innerHTML="";
  HIGHLIGHT_COLORS.forEach(color=>{
    const btn=document.createElement("button");
    btn.type="button";btn.dataset.color=color;btn.style.background=color;btn.title=color;
    btn.addEventListener("mousedown",e=>e.preventDefault());
    btn.addEventListener("click",()=>{applyHighlightColor(color);closeHighlightPicker();});
    highlightPicker.appendChild(btn);
  });
}
function openHighlightPicker(anchorBtn){
  if(!anchorBtn)return;
  highlightPicker.classList.remove("hidden");
  const r=anchorBtn.getBoundingClientRect();
  const ph=highlightPicker.offsetWidth||220;const pv=highlightPicker.offsetHeight||50;
  let left=r.left;let top=r.bottom+6;
  if(left+ph>window.innerWidth-8)left=window.innerWidth-ph-8;
  if(left<8)left=8;
  if(top+pv>window.innerHeight-8)top=r.top-pv-6;
  highlightPicker.style.left=`${left}px`;highlightPicker.style.top=`${top}px`;
  const cur=getSelectionBgColor();
  highlightPicker.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.color===cur));
}
function closeHighlightPicker(){highlightPicker.classList.add("hidden");}

function openNoteMenu(noteId,anchorEl){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  menuNoteId=noteId;
  const isOwner=note.owner===currentUser?.uid;
  const isLocked=Boolean(note.locked);
  const isPublic=Boolean(note.publicShare);
  const hasSchedule=Boolean(note.scheduledDeleteAt);
  noteContextMenu.innerHTML=`
    <div class="context-colors"></div>
    <button class="context-item" data-action="label"><i class="fa-solid fa-tag"></i> Add label</button>
    <button class="context-item" data-action="collab"><i class="fa-solid fa-users"></i> Collaborators</button>
    <button class="context-item" data-action="copy"><i class="fa-regular fa-copy"></i> Make a copy</button>
    <button class="context-item" data-action="subtitle"><i class="fa-solid fa-align-left"></i> View as subtitle</button>
    ${isOwner?`<button class="context-item ${hasSchedule?"active":""}" data-action="schedule-delete"><i class="fa-solid fa-clock"></i> ${hasSchedule?"Reschedule delete":"Schedule delete"}</button>`:""}
    ${isOwner?`<button class="context-item ${isPublic?"active":""}" data-action="public"><i class="fa-solid fa-share-nodes"></i> ${isPublic?"Public share (on)":"Public share"}</button>`:""}
    ${isOwner&&isPublic?`<button class="context-item" data-action="copylink"><i class="fa-solid fa-link"></i> Copy share link</button>`:""}
    ${isOwner?`<button class="context-item ${isLocked?"active":""}" data-action="lock"><i class="fa-solid ${isLocked?"fa-lock":"fa-unlock"}"></i> ${isLocked?"Unlock note":"Lock as private"}</button>`:""}
    ${isOwner?`<button class="context-item" data-action="remove"><i class="fa-solid fa-box-archive"></i> Remove Note</button>`:""}
    ${isOwner?`<button class="context-item danger" data-action="delete"><i class="fa-solid fa-trash"></i> Delete</button>`:""}
  `;
  buildPalette(noteContextMenu.querySelector(".context-colors"));
  updatePaletteSelection(noteContextMenu.querySelector(".context-colors"),normalizeColor(note.color));
  noteContextMenu.classList.remove("hidden");
  const r=anchorEl.getBoundingClientRect();
  const mw=noteContextMenu.offsetWidth||230;const mh=noteContextMenu.offsetHeight||280;
  let left=r.right-mw;let top=r.bottom+6;
  if(left<8)left=8;
  if(top+mh>window.innerHeight-8)top=r.top-mh-6;
  noteContextMenu.style.left=`${left}px`;noteContextMenu.style.top=`${top}px`;
  noteContextMenu.querySelectorAll("[data-action]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const action=btn.dataset.action;closeNoteMenu();
      if(action==="label")openLabelModal(noteId);
      else if(action==="collab")openCollabModal(noteId);
      else if(action==="copy")makeCopyOfNote(noteId);
      else if(action==="subtitle")openSubtitleModal(noteId);
      else if(action==="schedule-delete")openScheduleDeleteModal(noteId);
      else if(action==="public")togglePublicShare(noteId);
      else if(action==="copylink")openShareModalForNote(noteId);
      else if(action==="lock")toggleLockNote(noteId);
      else if(action==="remove")removeNoteById(noteId);
      else if(action==="delete")deleteNoteById(noteId);
    });
  });
}
function closeNoteMenu(){noteContextMenu.classList.add("hidden");menuNoteId=null;}

async function changeNoteColor(noteId,color){
  const note=notes.find(n=>n.id===noteId);if(!note||!currentUser)return;
  try{await updateDoc(doc(db,"notes",noteId),{color:normalizeColor(color),updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});}
  catch(e){toast("Could not change color.","error");}
}
async function makeCopyOfNote(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note||!currentUser)return;
  try{
    await addDoc(collection(db,"notes"),{
      title:note.title?`${note.title} (copy)`:"Copy",
      body:sanitizeHTML(note.body||""),color:note.color||"default",pinned:false,
      labels:note.labels||[],owner:currentUser.uid,ownerName:currentUser.displayName||"User",
      ownerPhoto:currentUser.photoURL||"",collaborators:[],visibleTo:[currentUser.uid],
      fontOwner:currentUser.uid,locked:false,deleted:false,removed:false,publicShare:false,shareId:null,
      scheduledDeleteAt:null,scheduleDeleteNotifiedAt:null,
      updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",
      createdAt:serverTimestamp(),updatedAt:serverTimestamp(),clientCreatedAt:Date.now(),clientUpdatedAt:Date.now()
    });
    toast("Note copied to your notes.","success");
  }catch(e){toast("Could not copy note.","error");}
}

function collectAllLabels(){
  const map=new Map();
  notes.forEach(n=>{if(n.deleted||n.removed)return;(n.labels||[]).forEach(l=>{map.set(l,(map.get(l)||0)+1);});});
  return map;
}
function openLabelModal(noteId){labelNoteId=noteId;labelModal.classList.add("open");labelModal.setAttribute("aria-hidden","false");renderLabelList();renderLabelSuggestions();labelInput.value="";setTimeout(()=>labelInput.focus(),50);}
function closeLabelModal(){labelModal.classList.remove("open");labelModal.setAttribute("aria-hidden","true");labelNoteId=null;labelInput.value="";}
function renderLabelList(){
  const note=notes.find(n=>n.id===labelNoteId);const labels=note?.labels||[];
  labelList.innerHTML=labels.length
    ?labels.map(l=>`<span class="label-editable">${escapeHTML(l)}<button type="button" data-remove-label="${escapeHTML(l)}" aria-label="Remove label"><i class="fa-solid fa-xmark"></i></button></span>`).join("")
    :`<span style="color:var(--text-muted);font-size:12px">No labels yet.</span>`;
  labelList.querySelectorAll("[data-remove-label]").forEach(btn=>{btn.addEventListener("click",()=>removeLabelFromNote(labelNoteId,btn.dataset.removeLabel));});
}
function renderLabelSuggestions(){
  const note=notes.find(n=>n.id===labelNoteId);const currentLabels=new Set(note?.labels||[]);
  const suggestions=userLabels.filter(l=>!currentLabels.has(l)).sort((a,b)=>a.localeCompare(b));
  if(!suggestions.length){labelSuggestionsWrap.classList.add("hidden");return;}
  labelSuggestionsWrap.classList.remove("hidden");
  labelSuggestions.innerHTML=suggestions.slice(0,20).map(l=>`<button class="label-suggestion" type="button" data-suggest="${escapeHTML(l)}">${escapeHTML(l)}</button>`).join("");
  labelSuggestions.querySelectorAll("[data-suggest]").forEach(btn=>{
    btn.addEventListener("click",()=>{addLabelToNote(labelNoteId,btn.dataset.suggest).then(()=>{renderLabelSuggestions();renderLabelList();});});
  });
}
async function addLabelToNote(noteId,label){
  const note=notes.find(n=>n.id===noteId);if(!note||!currentUser)return;
  const clean=String(label||"").trim().slice(0,30);if(!clean)return;
  const current=note.labels||[];if(current.includes(clean)){toast("Label already added.","info");return;}
  const next=[...current,clean];
  try{
    await updateDoc(doc(db,"notes",noteId),{labels:next,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(!userLabels.includes(clean)){
      userLabels=[...userLabels,clean];
      try{await updateDoc(doc(db,"users",currentUser.uid),{labels:userLabels});}catch(e){}
    }
    renderLabelList();renderLabelSuggestions();renderDrawerLabels();
  }catch(e){toast("Could not add label.","error");}
}
async function removeLabelFromNote(noteId,label){
  const note=notes.find(n=>n.id===noteId);if(!note||!currentUser)return;
  const next=(note.labels||[]).filter(l=>l!==label);
  try{
    await updateDoc(doc(db,"notes",noteId),{labels:next,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    renderLabelList();renderLabelSuggestions();renderDrawerLabels();
  }catch(e){toast("Could not remove label.","error");}
}
function renderDrawerLabels(){
  if(!currentUser){drawerLabels.innerHTML='<div class="drawer-empty">No labels yet.</div>';return;}
  const counts=new Map();
  notes.forEach(n=>{if(n.deleted||n.removed)return;(n.labels||[]).forEach(l=>{counts.set(l,(counts.get(l)||0)+1);});});
  const labels=userLabels.slice().sort((a,b)=>a.localeCompare(b));
  if(!labels.length){drawerLabels.innerHTML='<div class="drawer-empty">No labels yet.</div>';return;}
  drawerLabels.innerHTML=labels.map(label=>{
    const count=counts.get(label)||0;
    return `<div class="drawer-label-row">
      <button class="drawer-label-chip" type="button" data-label="${escapeHTML(label)}">
        <i class="fa-solid fa-tag"></i> ${escapeHTML(label)}<span class="label-count">${count}</span>
      </button>
      <button class="drawer-label-del" type="button" data-del-label="${escapeHTML(label)}" title="Delete label permanently" aria-label="Delete label"><i class="fa-solid fa-xmark"></i></button>
    </div>`;
  }).join("");
  drawerLabels.querySelectorAll("[data-label]").forEach(btn=>{
    btn.addEventListener("click",(e)=>{e.stopPropagation();setLabelFilter(btn.dataset.label);closeDrawer();});
  });
  drawerLabels.querySelectorAll("[data-del-label]").forEach(btn=>{
    btn.addEventListener("click",(e)=>{e.stopPropagation();deleteLabelPermanently(btn.dataset.delLabel);});
  });
}
async function deleteLabelPermanently(label){
  if(!currentUser||!label)return;
  if(!confirm(`Delete label "${label}" permanently? It will be removed from all your notes.`))return;
  try{
    const next=userLabels.filter(l=>l!==label);
    await updateDoc(doc(db,"users",currentUser.uid),{labels:next});
    userLabels=next;
    const affected=notes.filter(n=>n.owner===currentUser.uid&&(n.labels||[]).includes(label));
    for(const n of affected){
      try{await updateDoc(doc(db,"notes",n.id),{labels:(n.labels||[]).filter(l=>l!==label)});}catch(e){}
    }
    if(activeLabelFilter===label){activeLabelFilter=null;renderNotes();}
    renderDrawerLabels();
    if(labelModal.classList.contains("open")){renderLabelList();renderLabelSuggestions();}
    toast("Label deleted.","success");
  }catch(e){toast("Could not delete label.","error");}
}
function openDrawer(){drawer.classList.add("open");drawer.setAttribute("aria-hidden","false");drawerOverlay.classList.add("open");updateDrawerCounts();}
function closeDrawer(){drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true");drawerOverlay.classList.remove("open");}
function setLabelFilter(label){activeLabelFilter=label||null;specialFilter=null;renderNotes();window.scrollTo({top:0,behavior:"smooth"});}
function clearAllFilters(){activeLabelFilter=null;specialFilter=null;renderNotes();}

function openRecycleModal(){recycleModal.classList.add("open");recycleModal.setAttribute("aria-hidden","false");renderRecycleList();}
function closeRecycleModal(){recycleModal.classList.remove("open");recycleModal.setAttribute("aria-hidden","true");}
function renderRecycleList(){
  const deleted=notes.filter(n=>n.deleted).sort((a,b)=>timeMs(b.deletedAt)-timeMs(a.deletedAt));
  if(!deleted.length){recycleList.innerHTML='<div class="recycle-empty"><i class="fa-solid fa-trash-can" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>Recycle bin is empty.</div>';return;}
  recycleList.innerHTML=deleted.map(n=>{
    const age=daysAgo(n.deletedAt);const remaining=Math.max(0,RECYCLE_DAYS-age);
    const isOwner=n.owner===currentUser?.uid;
    return `<div class="recycle-item">
      <div class="recycle-item-info">
        <strong>${escapeHTML(n.title||"Untitled note")}</strong>
        <small>Deleted ${age===0?"today":`${age} day${age>1?"s":""} ago`} · ${remaining} day${remaining!==1?"s":""} left</small>
      </div>
      <div class="recycle-item-actions">
        ${isOwner?`<button class="icon-btn" data-restore="${escapeHTML(n.id)}" title="Restore"><i class="fa-solid fa-rotate-left"></i></button>`:""}
        ${isOwner?`<button class="icon-btn danger" data-permanent="${escapeHTML(n.id)}" title="Delete permanently"><i class="fa-solid fa-trash-can"></i></button>`:""}
      </div>
    </div>`;
  }).join("");
  recycleList.querySelectorAll("[data-restore]").forEach(btn=>btn.addEventListener("click",()=>restoreNote(btn.dataset.restore,"deleted")));
  recycleList.querySelectorAll("[data-permanent]").forEach(btn=>btn.addEventListener("click",()=>permanentDelete(btn.dataset.permanent)));
}
function openRemovedModal(){removedModal.classList.add("open");removedModal.setAttribute("aria-hidden","false");renderRemovedList();}
function closeRemovedModal(){removedModal.classList.remove("open");removedModal.setAttribute("aria-hidden","true");}
function renderRemovedList(){
  const removed=notes.filter(n=>n.removed&&!n.deleted).sort((a,b)=>timeMs(b.removedAt)-timeMs(a.removedAt));
  if(!removed.length){removedList.innerHTML='<div class="recycle-empty"><i class="fa-solid fa-box-archive" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>No removed notes.</div>';return;}
  removedList.innerHTML=removed.map(n=>{
    const age=daysAgo(n.removedAt);const isOwner=n.owner===currentUser?.uid;
    return `<div class="recycle-item">
      <div class="recycle-item-info">
        <strong>${escapeHTML(n.title||"Untitled note")}</strong>
        <small>Removed ${age===0?"today":`${age} day${age>1?"s":""} ago`}</small>
      </div>
      <div class="recycle-item-actions">
        ${isOwner?`<button class="icon-btn" data-restore="${escapeHTML(n.id)}" title="Restore"><i class="fa-solid fa-rotate-left"></i></button>`:""}
        ${isOwner?`<button class="icon-btn danger" data-permanent="${escapeHTML(n.id)}" title="Delete permanently"><i class="fa-solid fa-trash-can"></i></button>`:""}
      </div>
    </div>`;
  }).join("");
  removedList.querySelectorAll("[data-restore]").forEach(btn=>btn.addEventListener("click",()=>restoreNote(btn.dataset.restore,"removed")));
  removedList.querySelectorAll("[data-permanent]").forEach(btn=>btn.addEventListener("click",()=>permanentDelete(btn.dataset.permanent)));
}

function openCollabModal(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  collabNoteId=noteId;collabModal.classList.add("open");collabModal.setAttribute("aria-hidden","false");
  renderCollabList();
}
function closeCollabModal(){collabModal.classList.remove("open");collabModal.setAttribute("aria-hidden","true");collabNoteId=null;}
function renderCollabList(){
  const note=notes.find(n=>n.id===collabNoteId);
  if(!note){collabList.innerHTML="";collabLeaveRow.classList.add("hidden");return;}
  const isOwner=note.owner===currentUser?.uid;
  const collabs=new Set(note.collaborators||[]);
  const active=getActiveCollaborators();
  const users=allUsers.filter(u=>u.uid!==note.owner);
  if(isOwner){
    collabSub.textContent="Only people listed here can see and edit this note. You (the owner) always have access.";
    collabLeaveRow.classList.add("hidden");
  }else{
    collabSub.textContent="You're a collaborator on this note. You can leave it any time.";
    collabLeaveRow.classList.remove("hidden");
  }
  if(!users.length){
    collabList.innerHTML='<p style="color:var(--text-muted);font-size:12.5px;padding:12px 4px">No other users have signed in yet.</p>';
    return;
  }
  collabList.innerHTML=users.map(u=>{
    const checked=collabs.has(u.uid);const isOnline=active.has(u.uid);
    const blocked=u.collabPolicy==="noone";
    return`<div class="collab-row ${checked?"checked":""} ${!isOwner?"readonly":""}" data-uid="${escapeHTML(u.uid)}" style="${blocked&&!checked?"opacity:.5":""}">
      ${avatarHTML(u.photoURL,u.displayName,"sm")}
      <div class="collab-info">
        <strong>${escapeHTML(u.displayName||"User")}${blocked?' <small style="color:var(--danger);font-size:9.5px">(No invites)</small>':""}</strong>
        <small>${escapeHTML(u.email||"")}</small>
      </div>
      ${isOnline?'<span class="collab-online-dot" title="Active on a shared note"></span>':""}
      <div class="collab-check"><i class="fa-solid fa-check"></i></div>
    </div>`;
  }).join("");
  if(isOwner){
    collabList.querySelectorAll(".collab-row").forEach(row=>{
      row.addEventListener("click",()=>toggleCollaborator(collabNoteId,row.dataset.uid));
    });
  }
}
async function toggleCollaborator(noteId,uid){
  const note=notes.find(n=>n.id===noteId);if(!note||!currentUser||note.owner!==currentUser.uid)return;
  const collabs=new Set(note.collaborators||[]);
  const adding=!collabs.has(uid);
  if(adding){
    const target=allUsers.find(u=>u.uid===uid);
    if(target&&target.collabPolicy==="noone"){
      toast("This user has disabled collaborator invitations.","error");
      return;
    }
  }
  if(adding)collabs.add(uid);else collabs.delete(uid);
  const nextCollabs=Array.from(collabs);const nextVisible=[note.owner,...nextCollabs];
  try{
    await updateDoc(doc(db,"notes",noteId),{collaborators:nextCollabs,visibleTo:nextVisible,updatedAt:serverTimestamp(),updatedBy:currentUser.uid,updatedByName:currentUser.displayName||"User",updatedByPhoto:currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(adding&&uid!==currentUser.uid){
      await createNotification(uid,"collab-add","New collaboration",
        `${currentUser.displayName||"Someone"} added you as a collaborator on "${note.title||"Untitled note"}".`,noteId);
    }
    renderCollabList();toast(adding?"Collaborator added.":"Collaborator removed.","success");
  }catch(e){toast("Could not update collaborators.","error");}
}
async function leaveNote(){
  const note=notes.find(n=>n.id===collabNoteId);if(!note||!currentUser)return;
  if(note.owner===currentUser.uid){toast("You're the owner — you can't leave. Delete the note instead.","error");return;}
  if(!confirm("Leave this note? You'll lose access until the owner re-adds you."))return;
  try{
    const noteId=note.id;
    await updateDoc(doc(db,"notes",noteId),{
      collaborators: arrayRemove(currentUser.uid),
      visibleTo: arrayRemove(currentUser.uid)
    });
    toast("Left note.","success");
    closeCollabModal();
    if(activeNoteId===noteId)closeEditor({save:false});
  }catch(e){
    console.error("Leave error:",e);
    if(e?.code==="permission-denied")toast("Permission denied. Publish the updated Firestore rules.","error");
    else toast("Could not leave note.","error");
  }
}

/* ═══ NEW: Notifications ═══ */
function subscribeToNotifications(){
  if(unsubscribeNotifications){unsubscribeNotifications();unsubscribeNotifications=null;}
  if(!currentUser)return;
  const q=query(
    collection(db,"notifications"),
    where("to","==",currentUser.uid),
    limit(100)
  );
  unsubscribeNotifications=onSnapshot(q,snap=>{
    notifications=snap.docs.map(d=>({id:d.id,...d.data()}));
    notifications.sort((a,b)=>(Number(b.clientCreatedAt)||0)-(Number(a.clientCreatedAt)||0));
    updateNotifBadge();
    if(notificationsModal.classList.contains("open"))renderNotifications();
  },err=>console.warn("Notifications:",err));
}
function updateNotifBadge(){
  if(!notifBadge)return;
  const unread=notifications.filter(n=>!n.read).length;
  if(unread>0){
    notifBadge.textContent=unread>9?"9+":String(unread);
    notifBadge.classList.remove("hidden");
  }else{
    notifBadge.classList.add("hidden");
  }
}
async function createNotification(toUid,type,title,body,noteId){
  if(!currentUser||!toUid)return;
  try{
    await addDoc(collection(db,"notifications"),{
      to:toUid,
      from:currentUser.uid,
      type,
      title,
      body,
      noteId:noteId||null,
      read:false,
      createdAt:serverTimestamp(),
      clientCreatedAt:Date.now()
    });
  }catch(e){console.warn("createNotification:",e);}
}
function openNotificationsModal(){
  notificationsModal.classList.add("open");
  notificationsModal.setAttribute("aria-hidden","false");
  renderNotifications();
}
function closeNotificationsModal(){
  notificationsModal.classList.remove("open");
  notificationsModal.setAttribute("aria-hidden","true");
}
function renderNotifications(){
  if(!notifications.length){
    notifListEl.innerHTML='<div class="recycle-empty"><i class="fa-solid fa-bell-slash" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>No notifications.</div>';
    return;
  }
  const iconMap={
    "collab-add":"fa-user-plus",
    "schedule-delete-reminder":"fa-clock",
    "schedule-delete-done":"fa-trash-can"
  };
  notifListEl.innerHTML=notifications.map(n=>`
    <div class="notif-item ${n.read?"":"unread"}" data-id="${escapeHTML(n.id)}">
      <div class="notif-icon"><i class="fa-solid ${iconMap[n.type]||"fa-bell"}"></i></div>
      <div class="notif-body">
        <p class="notif-title">${escapeHTML(n.title||"Notification")}</p>
        <p class="notif-text">${escapeHTML(n.body||"")}</p>
        <div class="notif-time">${escapeHTML(timeAgo(n.clientCreatedAt||n.createdAt))}</div>
      </div>
      <button class="notif-del" data-del-id="${escapeHTML(n.id)}" title="Delete"><i class="fa-solid fa-xmark"></i></button>
    </div>
  `).join("");
  notifListEl.querySelectorAll(".notif-item").forEach(item=>{
    item.addEventListener("click",(e)=>{
      if(e.target.closest("[data-del-id]"))return;
      const id=item.dataset.id;
      markNotificationRead(id);
      const n=notifications.find(x=>x.id===id);
      if(n&&n.noteId){
        const exists=notes.find(x=>x.id===n.noteId);
        if(exists&&!exists.deleted){
          closeNotificationsModal();
          openEditor(n.noteId);
        }
      }
    });
  });
  notifListEl.querySelectorAll("[data-del-id]").forEach(btn=>{
    btn.addEventListener("click",async(e)=>{
      e.stopPropagation();
      try{await deleteDoc(doc(db,"notifications",btn.dataset.delId));}catch{}
    });
  });
}
async function markNotificationRead(id){
  try{await updateDoc(doc(db,"notifications",id),{read:true});}catch{}
}
async function markAllNotificationsRead(){
  const unread=notifications.filter(n=>!n.read);
  for(const n of unread){try{await updateDoc(doc(db,"notifications",n.id),{read:true});}catch{}}
}
async function clearAllNotifications(){
  if(!confirm("Clear all notifications?"))return;
  for(const n of notifications){try{await deleteDoc(doc(db,"notifications",n.id));}catch{}}
}

/* ═══ NEW: Reminders (single + weekly) ═══ */
function openReminderModal(){
  if(!currentUser)return;
  remindSingleInput.value=currentReminder||"";
  renderWeeklyInputs();
  reminderModal.classList.add("open");
  reminderModal.setAttribute("aria-hidden","false");
}
function closeReminderModal(){
  reminderModal.classList.remove("open");
  reminderModal.setAttribute("aria-hidden","true");
}
function renderWeeklyInputs(){
  weeklyListEl.innerHTML=DAY_ORDER.map(day=>`
    <div class="weekly-row">
      <span class="weekly-day">${DAY_LABELS[day]}</span>
      <input type="text" data-day="${day}" placeholder="Reminder for ${DAY_LABELS[day]}" maxlength="200" value="${escapeHTML(weeklyReminders[day]||"")}" />
    </div>
  `).join("");
}
async function saveSingleReminder(){
  if(!currentUser)return;
  const val=remindSingleInput.value.trim();
  try{
    await updateDoc(doc(db,"users",currentUser.uid),{remindMeNote:val});
    currentReminder=val;
    renderReminderBanner();
    toast("Reminder saved.","success");
  }catch(e){toast("Could not save.","error");}
}
async function clearSingleReminder(){
  if(!currentUser)return;
  try{
    await updateDoc(doc(db,"users",currentUser.uid),{remindMeNote:""});
    currentReminder="";remindSingleInput.value="";
    renderReminderBanner();
    toast("Reminder cleared.","success");
  }catch(e){toast("Could not clear.","error");}
}
async function saveWeeklyReminders(){
  if(!currentUser)return;
  const newVal={...weeklyReminders};
  weeklyListEl.querySelectorAll("input[data-day]").forEach(inp=>{
    newVal[inp.dataset.day]=inp.value.trim();
  });
  try{
    await updateDoc(doc(db,"users",currentUser.uid),{weeklyReminders:newVal});
    weeklyReminders=newVal;
    renderReminderBanner();
    toast("Weekly reminders saved.","success");
  }catch(e){toast("Could not save.","error");}
}
function renderReminderBanner(){
  if(!reminderBanner||!reminderMarquee)return;
  const todayKey=DAY_KEYS[new Date().getDay()];
  const parts=[];
  if(currentReminder)parts.push(currentReminder);
  if(weeklyReminders[todayKey])parts.push(weeklyReminders[todayKey]);
  if(parts.length===0){
    reminderBanner.classList.add("hidden");
    reminderMarquee.innerHTML="";
    return;
  }
  reminderBanner.classList.remove("hidden");
  reminderMarquee.innerHTML=parts.map(p=>`<span class="reminder-item">${escapeHTML(p)}</span>`).join("");
  reminderMarquee.style.animation="none";
  void reminderMarquee.offsetHeight;
  reminderMarquee.style.animation="";
}

/* ═══ NEW: Schedule Delete ═══ */
function openScheduleDeleteModal(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==currentUser?.uid){toast("Only the owner can schedule delete.","error");return;}
  scheduleDeleteNoteId=noteId;
  scheduleDeleteError.textContent="";
  const pad=n=>String(n).padStart(2,"0");
  let targetMs;
  if(note.scheduledDeleteAt&&Number(note.scheduledDeleteAt)>Date.now()){
    targetMs=Number(note.scheduledDeleteAt);
    scheduleDeleteCancelBtn.classList.remove("hidden");
    scheduleDeleteConfirmBtn.textContent="Update";
  }else{
    targetMs=Date.now()+60*60*1000;
    scheduleDeleteCancelBtn.classList.add("hidden");
    scheduleDeleteConfirmBtn.textContent="Schedule";
  }
  const d=new Date(targetMs);
  scheduleDeleteInput.value=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  scheduleDeleteModal.classList.add("open");
  scheduleDeleteModal.setAttribute("aria-hidden","false");
}
function closeScheduleDeleteModal(){
  scheduleDeleteModal.classList.remove("open");
  scheduleDeleteModal.setAttribute("aria-hidden","true");
  scheduleDeleteNoteId=null;
}
async function confirmScheduleDelete(){
  if(!scheduleDeleteNoteId||!currentUser)return;
  const val=scheduleDeleteInput.value;
  scheduleDeleteError.textContent="";
  if(!val){scheduleDeleteError.textContent="Please pick a date and time.";return;}
  const ms=new Date(val).getTime();
  if(!ms||ms<Date.now()+60*1000){scheduleDeleteError.textContent="Time must be at least 1 minute in the future.";return;}
  try{
    await updateDoc(doc(db,"notes",scheduleDeleteNoteId),{
      scheduledDeleteAt:ms,
      scheduleDeleteNotifiedAt:null,
      updatedAt:serverTimestamp(),
      updatedBy:currentUser.uid,
      updatedByName:currentUser.displayName||"User",
      updatedByPhoto:currentUser.photoURL||"",
      clientUpdatedAt:Date.now()
    });
    toast("Note scheduled for deletion.","success");
    closeScheduleDeleteModal();
  }catch(e){scheduleDeleteError.textContent="Could not schedule.";}
}
async function cancelScheduleDelete(noteId){
  if(!noteId||!currentUser)return;
  if(!confirm("Cancel scheduled delete?"))return;
  try{
    await updateDoc(doc(db,"notes",noteId),{
      scheduledDeleteAt:null,
      scheduleDeleteNotifiedAt:null,
      updatedAt:serverTimestamp(),
      updatedBy:currentUser.uid,
      updatedByName:currentUser.displayName||"User",
      updatedByPhoto:currentUser.photoURL||"",
      clientUpdatedAt:Date.now()
    });
    toast("Scheduled delete cancelled.","success");
    closeScheduleDeleteModal();
  }catch(e){toast("Could not cancel.","error");}
}
async function checkScheduledDeletes(){
  if(!currentUser||!notes.length)return;
  const now=Date.now();
  for(const note of notes){
    if(note.deleted||note.removed)continue;
    if(note.owner!==currentUser.uid)continue;
    const at=Number(note.scheduledDeleteAt)||0;
    if(!at)continue;
    if(at<=now){
      if(note.shareId){try{await deleteDoc(doc(db,"publicShares",note.shareId));}catch{}}
      try{
        await updateDoc(doc(db,"notes",note.id),{
          deleted:true,
          deletedAt:serverTimestamp(),
          scheduledDeleteAt:null,
          scheduleDeleteNotifiedAt:null,
          updatedAt:serverTimestamp(),
          updatedBy:currentUser.uid,
          updatedByName:currentUser.displayName||"User",
          updatedByPhoto:currentUser.photoURL||"",
          clientUpdatedAt:now
        });
        await createNotification(currentUser.uid,"schedule-delete-done","Note deleted",
          `"${note.title||"Untitled note"}" was deleted as scheduled.`,note.id);
        if(activeNoteId===note.id)closeEditor({save:false});
        toast(`Scheduled delete: "${note.title||"Untitled"}" removed.`,"info");
      }catch(e){console.warn(e);}
    }else if((at-now)<=60*60*1000&&!note.scheduleDeleteNotifiedAt){
      try{
        await updateDoc(doc(db,"notes",note.id),{scheduleDeleteNotifiedAt:now});
        const mins=Math.ceil((at-now)/60000);
        await createNotification(currentUser.uid,"schedule-delete-reminder","Upcoming delete",
          `"${note.title||"Untitled note"}" will be deleted in about ${mins} minute${mins===1?"":"s"}.`,note.id);
      }catch(e){console.warn(e);}
    }
  }
}

/* ═══ Subtitle view ═══ */
function extractNotePlainText(note){
  const safe=sanitizeHTML(note.body||"");
  const holder=document.createElement("div");
  holder.style.cssText="position:fixed;top:0;left:-9999px;opacity:0;pointer-events:none;";
  holder.innerHTML=safe;
  holder.querySelectorAll(".pwd-mask").forEach(m=>{
    m.replaceWith(document.createTextNode(decodePwd(m.dataset.pwd||"")));
  });
  document.body.appendChild(holder);
  let text="";
  try{text=holder.innerText||"";}catch(e){text=holder.textContent||"";}
  holder.remove();
  return text.replace(/\u00a0/g," ").replace(/\r\n/g,"\n").replace(/\r/g,"\n");
}
function openSubtitleModal(noteId){
  const note=notes.find(n=>n.id===noteId);if(!note)return;
  subtitleNoteId=noteId;
  subtitleModal.classList.add("open");subtitleModal.setAttribute("aria-hidden","false");
  renderSubtitleView();
}
function closeSubtitleModal(){
  subtitleModal.classList.remove("open");subtitleModal.setAttribute("aria-hidden","true");
  subtitleNoteId=null;subtitleBody.innerHTML="";
}
async function copySubtitleWord(el){
  const word=(el.dataset.word||el.textContent||"").trim();
  if(!word)return;
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(word);}
    else{const ta=document.createElement("textarea");ta.value=word;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    el.classList.add("copied");
    setTimeout(()=>el.classList.remove("copied"),700);
    toast(`Copied: "${word}"`,"success");
  }catch{toast("Could not copy.","error");}
}
function renderSubtitleView(){
  const note=notes.find(n=>n.id===subtitleNoteId);
  if(!note){subtitleBody.innerHTML="";return;}
  const wordsPerLine=Math.max(1,parseInt(subtitleWordsSelect.value,10)||5);
  const text=extractNotePlainText(note);
  const words=text.split(/\s+/).filter(w=>w.length>0);
  if(!words.length){
    subtitleBody.innerHTML='<div class="subtitle-empty"><i class="fa-solid fa-align-left" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>This note is empty.</div>';
    return;
  }
  const lines=[];
  for(let i=0;i<words.length;i+=wordsPerLine){lines.push(words.slice(i,i+wordsPerLine));}
  subtitleBody.innerHTML=lines.map((lineWords,idx)=>{
    const lineHtml=lineWords.map(w=>`<span class="subtitle-word" data-word="${escapeHTML(w)}">${escapeHTML(w)}</span>`).join(" ");
    return `<div class="subtitle-line"><span class="subtitle-line-num">${idx+1}</span><span>${lineHtml}</span></div>`;
  }).join("");
  subtitleBody.querySelectorAll(".subtitle-word").forEach(el=>{
    el.addEventListener("dblclick",(e)=>{e.preventDefault();e.stopPropagation();copySubtitleWord(el);});
    el.addEventListener("touchstart",(e)=>{
      const t=e.touches[0];
      el._touchStart={x:t.clientX,y:t.clientY,time:Date.now()};
    },{passive:true});
    el.addEventListener("touchend",(e)=>{
      if(!el._touchStart)return;
      const t=e.changedTouches[0];
      const dx=Math.abs(t.clientX-el._touchStart.x);
      const dy=Math.abs(t.clientY-el._touchStart.y);
      const dt=Date.now()-el._touchStart.time;
      const wasTap=dx<12&&dy<12&&dt<300;
      el._touchStart=null;
      if(!wasTap)return;
      const now=Date.now();
      if(now-(el._lastTap||0)<350){
        e.preventDefault();e.stopPropagation();
        copySubtitleWord(el);el._lastTap=0;
      }else{el._lastTap=now;}
    });
  });
}

function openSettingsModal(){settingsModal.classList.add("open");settingsModal.setAttribute("aria-hidden","false");updateCurrentFontUI();updatePasswordUI();updateCollabPolicyUI();}
function closeSettingsModal(){settingsModal.classList.remove("open");settingsModal.setAttribute("aria-hidden","true");}
function openShortcutsModal(){
  shortcutsList.innerHTML=SHORTCUTS.map(s=>`<div class="shortcut-row"><span class="shortcut-label">${escapeHTML(s.label)}</span><span class="shortcut-keys">${s.keys.map(k=>`<span class="kbd">${escapeHTML(k)}</span>`).join("")}</span></div>`).join("");
  shortcutsModal.classList.add("open");shortcutsModal.setAttribute("aria-hidden","false");
}
function closeShortcutsModal(){shortcutsModal.classList.remove("open");shortcutsModal.setAttribute("aria-hidden","true");}

initTheme();
buildPalette(composerPalette);
buildPalette(editorPalette);
buildHighlightPicker();
setComposerColor("default");
setEditorColor("default");

(async function initAuth(){
  appLoader.classList.remove("hidden");
  if(!isIOS){
    try{await getRedirectResult(auth);try{sessionStorage.removeItem("noted-redirect-attempt");}catch{}}
    catch(e){if(e&&e.code)authError.textContent=authErrorMessage(e.code);try{sessionStorage.removeItem("noted-redirect-attempt");}catch{}}
  }
  onAuthStateChanged(auth,user=>{if(user)showApp(user);else showAuthScreen();});
})();

googleSigninBtn.addEventListener("click",signInWithGoogle);
signoutBtn.addEventListener("click",handleSignOut);
themeToggle.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
settingsBtn.addEventListener("click",openSettingsModal);
settingsCloseBtn.addEventListener("click",closeSettingsModal);
settingsModal.addEventListener("click",e=>{if(e.target===settingsModal)closeSettingsModal();});
shortcutsBtn.addEventListener("click",openShortcutsModal);
shortcutsCloseBtn.addEventListener("click",closeShortcutsModal);
shortcutsModal.addEventListener("click",e=>{if(e.target===shortcutsModal)closeShortcutsModal();});

shareCloseBtn.addEventListener("click",closeShareModal);
shareModal.addEventListener("click",e=>{if(e.target===shareModal)closeShareModal();});
shareCopyBtn.addEventListener("click",async()=>{
  const link=shareLinkInput.value;if(!link)return;
  try{await navigator.clipboard.writeText(link);toast("Link copied!","success");}
  catch(e){shareLinkInput.select();try{document.execCommand("copy");toast("Link copied!","success");}catch(e2){toast("Could not copy.","error");}}
});

drawerBtn.addEventListener("click",openDrawer);
drawerCloseBtn.addEventListener("click",closeDrawer);
drawerOverlay.addEventListener("click",closeDrawer);
drawerRemindersBtn.addEventListener("click",()=>{closeDrawer();openReminderModal();});
drawerRemovedBtn.addEventListener("click",()=>{closeDrawer();openRemovedModal();});
drawerRecycleBtn.addEventListener("click",()=>{closeDrawer();openRecycleModal();});
drawerProtectedBtn.addEventListener("click",()=>{closeDrawer();specialFilter="protected";activeLabelFilter=null;renderNotes();window.scrollTo({top:0,behavior:"smooth"});});

importFontBtn.addEventListener("click",()=>fontFileInput.click());
fontFileInput.addEventListener("change",async()=>{const file=fontFileInput.files?.[0];fontFileInput.value="";if(file)await importFontFile(file);});
resetFontBtn.addEventListener("click",resetFont);
setPasswordBtn.addEventListener("click",handleSetPassword);
removePasswordBtn.addEventListener("click",handleRemovePassword);
forgotPasswordBtn.addEventListener("click",handleForgotPassword);
settingsPasswordConfirm.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();handleSetPassword();}});
settingsPasswordAnswer.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();handleSetPassword();}});
settingsCollabPolicy.addEventListener("change",handleCollabPolicyChange);

passwordSubmitBtn.addEventListener("click",submitPasswordPrompt);
passwordCancelBtn.addEventListener("click",()=>closePasswordModal(false));
passwordCloseBtn.addEventListener("click",()=>closePasswordModal(false));
passwordInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();submitPasswordPrompt();}});
passwordModal.addEventListener("click",e=>{if(e.target===passwordModal)closePasswordModal(false);});

/* NEW: Reminder listeners */
reminderCloseBtn.addEventListener("click",closeReminderModal);
reminderModal.addEventListener("click",e=>{if(e.target===reminderModal)closeReminderModal();});
remindSingleSaveBtn.addEventListener("click",saveSingleReminder);
remindSingleClearBtn.addEventListener("click",clearSingleReminder);
weeklySaveBtn.addEventListener("click",saveWeeklyReminders);

/* NEW: Notifications listeners */
notificationsBtn.addEventListener("click",openNotificationsModal);
notificationsCloseBtn.addEventListener("click",closeNotificationsModal);
notificationsModal.addEventListener("click",e=>{if(e.target===notificationsModal)closeNotificationsModal();});
notifMarkAllReadBtn.addEventListener("click",markAllNotificationsRead);
notifClearAllBtn.addEventListener("click",clearAllNotifications);

/* NEW: Schedule delete listeners */
scheduleDeleteCloseBtn.addEventListener("click",closeScheduleDeleteModal);
scheduleDeleteCloseFooter.addEventListener("click",closeScheduleDeleteModal);
scheduleDeleteModal.addEventListener("click",e=>{if(e.target===scheduleDeleteModal)closeScheduleDeleteModal();});
scheduleDeleteConfirmBtn.addEventListener("click",confirmScheduleDelete);
scheduleDeleteCancelBtn.addEventListener("click",()=>{if(scheduleDeleteNoteId)cancelScheduleDelete(scheduleDeleteNoteId);});

userMenuBtn.addEventListener("click",e=>{e.stopPropagation();userMenu.classList.toggle("hidden");});

document.addEventListener("click",e=>{
  if(!userMenu.contains(e.target)&&!userMenuBtn.contains(e.target))userMenu.classList.add("hidden");
  if(!composerPalette.contains(e.target)&&!composerColorBtn.contains(e.target))composerPalette.classList.add("hidden");
  if(!noteContextMenu.contains(e.target)&&!e.target.closest("[data-menu-btn]"))closeNoteMenu();
  if(!highlightPicker.contains(e.target)&&!e.target.closest(".hl-trigger"))closeHighlightPicker();
});

searchInput.addEventListener("input",renderNotes);
clearSearchBtn.addEventListener("click",()=>{searchInput.value="";activeLabelFilter=null;specialFilter=null;renderNotes();searchInput.focus();});
clearFilterBtn.addEventListener("click",clearAllFilters);
emptyCreateBtn.addEventListener("click",()=>{expandComposer();window.scrollTo({top:0,behavior:"smooth"});});

notesGrid.addEventListener("click",e=>{
  const shareBtn=e.target.closest("[data-share-btn]");
  if(shareBtn){e.stopPropagation();const card=shareBtn.closest(".note-card");openShareModalForNote(card.dataset.id);return;}
  const menuBtn=e.target.closest("[data-menu-btn]");
  if(menuBtn){e.stopPropagation();const card=menuBtn.closest(".note-card");openNoteMenu(card.dataset.id,menuBtn);return;}
  const card=e.target.closest(".note-card");
  if(!card)return;
  openEditor(card.dataset.id);
});
notesGrid.addEventListener("keydown",e=>{
  if(e.key!=="Enter"&&e.key!==" ")return;
  const card=e.target.closest(".note-card");
  if(!card||e.target.closest("[data-menu-btn]")||e.target.closest("[data-share-btn]"))return;
  e.preventDefault();openEditor(card.dataset.id);
});

composerCollapsed.addEventListener("click",expandComposer);
composerCollapsed.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();expandComposer();}});
composerTitle.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();composerBody.focus();}});
composerColorBtn.addEventListener("click",e=>{e.stopPropagation();composerPalette.classList.toggle("hidden");});
composerCloseBtn.addEventListener("click",()=>collapseComposer({reset:true}));
composerSaveBtn.addEventListener("click",saveComposer);
composerBody.addEventListener("paste",handlePasteEvent);
composerBody.addEventListener("focusin",()=>{lastFocusedEditable=composerBody;updateToolbarStates();});
composerBody.addEventListener("input",()=>{
  clearTimeout(composerPasswordTimer);
  composerPasswordTimer=setTimeout(()=>{
    if(composerPasswordPrompted)return;
    if(composerBody.querySelector(".pwd-mask"))return;
    const text=composerBody.textContent||"";
    if(PASSWORD_PATTERN.test(text)){
      composerPasswordPrompted=true;
      if(confirm("We noticed a password in your note. Hide it from random viewers?\n\nTip: you can also select text and press Ctrl+Q to hide anything.")){
        if(wrapPasswordInEditable(composerBody))toast("Password hidden. Tap to reveal.","success");
      }
    }
  },1500);
  clearTimeout(decoratorTimer);
  decoratorTimer=setTimeout(()=>{decoratorTimer=null;decorateEditable(composerBody);},900);
});
composerHideBtn.addEventListener("mousedown",e=>{
  e.preventDefault();
  const sel=window.getSelection();
  if(sel&&sel.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    if(composerBody.contains(range.commonAncestorContainer)){lastNonCollapsedRange=range.cloneRange();lastRangeEditable=composerBody;}
  }
});
composerHideBtn.addEventListener("click",()=>{
  if(!lastNonCollapsedRange||!lastRangeEditable){toast("Select text first.","info");return;}
  lastFocusedEditable=lastRangeEditable;
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(lastNonCollapsedRange);
  wrapSelectionAsPassword();
});

editorBody.addEventListener("paste",handlePasteEvent);
editorBody.addEventListener("focusin",()=>{lastFocusedEditable=editorBody;updateToolbarStates();});
editorTitle.addEventListener("input",()=>{scheduleEditorSave();scheduleHistory();});
editorBody.addEventListener("input",()=>{
  scheduleEditorSave();scheduleHistory();scheduleDecoration();
  clearTimeout(passwordCheckTimer);
  passwordCheckTimer=setTimeout(()=>{
    if(!activeNoteId)return;
    if(passwordPromptShownFor.has(activeNoteId))return;
    if(editorBody.querySelector(".pwd-mask"))return;
    const text=editorBody.textContent||"";
    if(PASSWORD_PATTERN.test(text)){
      passwordPromptShownFor.add(activeNoteId);
      if(confirm("We noticed a password in your note. Hide it from random viewers?\n\nTip: you can also select text and press Ctrl+Q to hide anything.")){
        if(wrapPasswordInEditable(editorBody)){scheduleEditorSave();toast("Password hidden. Tap to reveal.","success");}
      }
    }
  },1500);
});
editorTitle.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();editorBody.focus();}});
editorPinBtn.addEventListener("click",togglePinActiveNote);
editorDeleteBtn.addEventListener("click",()=>{if(activeNoteId)deleteNoteById(activeNoteId);});
editorCloseBtn.addEventListener("click",()=>closeEditor());
editorDoneBtn.addEventListener("click",()=>closeEditor());
editorBody.addEventListener("blur",maybeApplyPendingOnBlur);
editorTitle.addEventListener("blur",maybeApplyPendingOnBlur);
editorHideBtn.addEventListener("mousedown",e=>{
  e.preventDefault();
  const sel=window.getSelection();
  if(sel&&sel.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    if(editorBody.contains(range.commonAncestorContainer)){lastNonCollapsedRange=range.cloneRange();lastRangeEditable=editorBody;}
  }
});
editorHideBtn.addEventListener("click",()=>{
  if(!lastNonCollapsedRange||!lastRangeEditable){toast("Select text first.","info");return;}
  lastFocusedEditable=lastRangeEditable;
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(lastNonCollapsedRange);
  wrapSelectionAsPassword();
});

editorCopyAllBtn.addEventListener("click",async()=>{
  const title=(editorTitle.value||"").trim();
  const holder=document.createElement("div");
  holder.style.cssText="position:fixed;top:0;left:-9999px;opacity:0;pointer-events:none;";
  const clone=editorBody.cloneNode(true);
  clone.removeAttribute("id");clone.removeAttribute("contenteditable");
  clone.querySelectorAll(".pwd-mask").forEach(m=>{m.replaceWith(document.createTextNode(decodePwd(m.dataset.pwd||"")));});
  holder.appendChild(clone);
  document.body.appendChild(holder);
  let body="";
  try{body=holder.innerText||"";}catch(e){body=holder.textContent||"";}
  holder.remove();
  body=body.replace(/\u00a0/g," ").replace(/\r\n/g,"\n").replace(/\r/g,"\n").replace(/\n+$/,"");
  const text=title&&body?title+"\n\n"+body:(title||body);
  if(!text.trim()){toast("Nothing to copy.","info");return;}
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);}
    else{const ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast("Copied all text.","success");
  }catch(e){toast("Could not copy.","error");}
});

editorUndoBtn.addEventListener("mousedown",e=>e.preventDefault());
editorUndoBtn.addEventListener("click",()=>{if(!editorBody.contains(document.activeElement)&&document.activeElement!==editorTitle)editorBody.focus();undoEdit();});
editorRedoBtn.addEventListener("mousedown",e=>e.preventDefault());
editorRedoBtn.addEventListener("click",()=>{if(!editorBody.contains(document.activeElement)&&document.activeElement!==editorTitle)editorBody.focus();redoEdit();});

collabCloseBtn.addEventListener("click",closeCollabModal);
collabModal.addEventListener("click",e=>{if(e.target===collabModal)closeCollabModal();});
collabLeaveBtn.addEventListener("click",leaveNote);
labelCloseBtn.addEventListener("click",closeLabelModal);
labelModal.addEventListener("click",e=>{if(e.target===labelModal)closeLabelModal();});
labelAddBtn.addEventListener("click",()=>{if(!labelNoteId)return;addLabelToNote(labelNoteId,labelInput.value).then(()=>{labelInput.value="";labelInput.focus();});});
labelInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(labelNoteId)addLabelToNote(labelNoteId,labelInput.value).then(()=>{labelInput.value="";labelInput.focus();});}});
recycleCloseBtn.addEventListener("click",closeRecycleModal);
recycleModal.addEventListener("click",e=>{if(e.target===recycleModal)closeRecycleModal();});
removedCloseBtn.addEventListener("click",closeRemovedModal);
removedModal.addEventListener("click",e=>{if(e.target===removedModal)closeRemovedModal();});
undoBtn.addEventListener("click",undoLastAction);

subtitleCloseBtn.addEventListener("click",closeSubtitleModal);
subtitleModal.addEventListener("click",e=>{if(e.target===subtitleModal)closeSubtitleModal();});
subtitleWordsSelect.addEventListener("change",renderSubtitleView);

document.querySelectorAll(".format-btn[data-format]").forEach(btn=>{
  btn.addEventListener("mousedown",e=>e.preventDefault());
  const isHighlight=btn.dataset.format==="highlight";
  if(isHighlight){
    btn.addEventListener("click",()=>{toggleHighlight();});
    btn.addEventListener("contextmenu",e=>{e.preventDefault();openHighlightPicker(btn);});
    let lpTimer=null;
    btn.addEventListener("touchstart",()=>{lpTimer=setTimeout(()=>{lpTimer=null;openHighlightPicker(btn);},550);},{passive:true});
    btn.addEventListener("touchend",()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=null;}});
    btn.addEventListener("touchmove",()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=null;}});
  }else{
    btn.addEventListener("click",()=>{execFormat(btn.dataset.format);});
  }
});

document.addEventListener("selectionchange",()=>{
  if(lastFocusedEditable&&lastFocusedEditable.contains(document.activeElement))updateToolbarStates();
});

document.addEventListener("keydown",e=>{
  const mod=e.ctrlKey||e.metaKey;
  const key=e.key.toLowerCase();
  if(mod&&key==="z"&&!e.shiftKey){
    if(editorModal.classList.contains("open")&&(editorBody.contains(document.activeElement)||document.activeElement===editorTitle)){
      e.preventDefault();undoEdit();return;
    }
  }
  if((mod&&e.shiftKey&&key==="z")||(mod&&key==="y")){
    if(editorModal.classList.contains("open")&&(editorBody.contains(document.activeElement)||document.activeElement===editorTitle)){
      e.preventDefault();redoEdit();return;
    }
  }
  if(mod&&!e.shiftKey&&!e.altKey&&["b","i","u"].includes(key)){
    if(lastFocusedEditable&&lastFocusedEditable.contains(document.activeElement)){
      e.preventDefault();execFormat(key==="b"?"bold":key==="i"?"italic":"underline");return;
    }
  }
  if(e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&(e.key==="q"||e.key==="Q")){
    if(lastFocusedEditable&&lastFocusedEditable.contains(document.activeElement)){
      e.preventDefault();wrapSelectionAsPassword();return;
    }
  }
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&!e.altKey&&(e.key==="q"||e.key==="Q")){
    if(lastFocusedEditable&&lastFocusedEditable.contains(document.activeElement)){
      e.preventDefault();unwrapMaskAtCursor();return;
    }
  }
  if(mod&&key==="enter"){
    if(editorModal.classList.contains("open")){e.preventDefault();saveActiveNote(true);return;}
    if(!composerExpanded.classList.contains("hidden")){e.preventDefault();saveComposer();return;}
  }
  if(mod&&key==="k"){e.preventDefault();searchInput.focus();return;}
  if(key==="escape"){
    if(!highlightPicker.classList.contains("hidden")){closeHighlightPicker();return;}
    if(!noteContextMenu.classList.contains("hidden")){closeNoteMenu();return;}
    if(shareModal.classList.contains("open")){closeShareModal();return;}
    if(subtitleModal.classList.contains("open")){closeSubtitleModal();return;}
    if(scheduleDeleteModal.classList.contains("open")){closeScheduleDeleteModal();return;}
    if(reminderModal.classList.contains("open")){closeReminderModal();return;}
    if(notificationsModal.classList.contains("open")){closeNotificationsModal();return;}
    if(passwordModal.classList.contains("open")){closePasswordModal(false);return;}
    if(editorModal.classList.contains("open")){e.preventDefault();closeEditor();return;}
    if(!composerExpanded.classList.contains("hidden")){e.preventDefault();collapseComposer({reset:true});return;}
    if(!userMenu.classList.contains("hidden"))userMenu.classList.add("hidden");
    if(drawer.classList.contains("open"))closeDrawer();
    if(settingsModal.classList.contains("open"))closeSettingsModal();
    if(shortcutsModal.classList.contains("open"))closeShortcutsModal();
    if(collabModal.classList.contains("open"))closeCollabModal();
    if(labelModal.classList.contains("open"))closeLabelModal();
    if(recycleModal.classList.contains("open"))closeRecycleModal();
    if(removedModal.classList.contains("open"))closeRemovedModal();
  }
});

document.addEventListener("visibilitychange",()=>{
  if(document.hidden&&activeNoteId&&editorDirty){clearTimeout(saveTimer);saveTimer=null;saveActiveNote();}
  if(!document.hidden){renderReminderBanner();}
});

setInterval(()=>{
  if(!currentUser)return;
  notesGrid.querySelectorAll(".note-card").forEach(card=>{
    const note=notes.find(n=>n.id===card.dataset.id);
    if(!note)return;
    const timeEl=card.querySelector(".note-time");
    if(timeEl){const t=timeAgo(note.updatedAt||note.clientUpdatedAt);if(timeEl.textContent!==t)timeEl.textContent=t;}
    const sb=card.querySelector(".note-schedule-badge");
    if(sb&&note.scheduledDeleteAt){sb.innerHTML=`<i class="fa-solid fa-clock"></i> Deletes ${timeUntil(note.scheduledDeleteAt)}`;}
  });
  updateCollabStatusBadge();
  updateDrawerCounts();
  if(activeNoteId&&activeNote)updateEditorMeta(activeNote);
},5000);