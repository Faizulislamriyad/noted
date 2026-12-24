import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js";
import { getAuth, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

// Shared mutable state used by all files
export const state = {
  currentUser: null,
  notes: [],
  unsubscribeNotes: null,
  allUsers: [],
  hasLoadedNotes: false,
  activeNoteId: null,
  activeNote: null,
  editorDirty: false,
  pendingRemoteNote: null,
  activeNoteMissingAt: null,
  pendingRemoteApplyTimer: null,
  decoratorTimer: null,
  lastFocusedEditable: null,
  saveTimer: null,
  menuNoteId: null,
  labelNoteId: null,
  fontCache: {},
  activeLabelFilter: null,
  specialFilter: null,
  unlockedNoteIds: new Set(),
  userPasswordHash: null,
  userLabels: [],
  composerPasswordPrompted: false,
  lastNonCollapsedRange: null,
  editorUndoStack: [],
  editorRedoStack: [],
  scheduleDeleteNoteId: null,
};
let saveStatusTimer=null;

export const firebaseConfig = {
  apiKey: "AIzaSyA60BF2yh_VsyXVtliHpFbyIbE7ayq47vE",
  authDomain: "noted-55748.firebaseapp.com",
  projectId: "noted-55748",
  storageBucket: "noted-55748.firebasestorage.app",
  messagingSenderId: "696330327309",
  appId: "1:696330327309:web:9f42aaa4d756a38b218c44",
  measurementId: "G-RMQJ3FVBMM"
};
export const firebaseApp=initializeApp(firebaseConfig);
export const auth=getAuth(firebaseApp);
export const db=getFirestore(firebaseApp);
try{getAnalytics(firebaseApp);}catch(e){console.warn(e);}
export const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
setPersistence(auth,browserLocalPersistence).catch(e=>console.warn("Persistence:",e));
export const $=id=>document.getElementById(id);
export const NOTE_THEMES=[["default","Default","fa-note-sticky"],["winter","Winter","fa-snowflake"],["eid","Eid","fa-moon"],["summer","Summer","fa-sun"],["party","Party","fa-gift"],["newyear","New Year 2027","fa-champagne-glasses"]];
export const normalizeTheme=t=>NOTE_THEMES.some(([id])=>id===t)?t:"default";
export const appLoader=$("app-loader"),authScreen=$("auth-screen"),appRoot=$("app");
export const googleSigninBtn=$("google-signin-btn"),authError=$("auth-error");
export const themeToggle=$("theme-toggle"),settingsBtn=$("settings-btn"),shortcutsBtn=$("shortcuts-btn");
export const notificationsBtn=$("notifications-btn"),notifBadge=$("notif-badge");
export const notificationsFab=$("notifications-fab"),notifFabBadge=$("notif-fab-badge");
export const drawerBtn=$("drawer-btn"),drawer=$("drawer"),drawerOverlay=$("drawer-overlay"),drawerCloseBtn=$("drawer-close-btn");
export const drawerLabels=$("drawer-labels"),drawerRecycleBtn=$("drawer-recycle-btn"),drawerRemovedBtn=$("drawer-removed-btn"),drawerProtectedBtn=$("drawer-protected-btn");
export const drawerRemindersBtn=$("drawer-reminders-btn");
export const drawerRemovedBadge=$("drawer-removed-badge"),drawerRecycleBadge=$("drawer-recycle-badge");
export const userAvatar=$("user-avatar"),userMenuBtn=$("user-menu-btn"),userMenu=$("user-menu");
export const userMenuAvatar=$("user-menu-avatar"),userName=$("user-name"),userEmail=$("user-email");
export const signoutBtn=$("signout-btn");
export const collabStatusBadge=$("collab-status-badge"),collabStatusText=$("collab-status-text"),collabStatusAvatars=$("collab-status-avatars");
export const searchInput=$("search-input"),notesLoading=$("notes-loading"),notesGrid=$("notes-grid");
export const emptyState=$("empty-state"),emptyCreateBtn=$("empty-create-btn"),searchEmpty=$("search-empty"),clearSearchBtn=$("clear-search-btn");
export const activeFilter=$("active-filter"),activeFilterLabel=$("active-filter-label"),clearFilterBtn=$("clear-filter-btn");
export const composerCollapsed=$("composer-collapsed"),composerExpanded=$("composer-expanded");
export const composerTitle=$("composer-title"),composerBody=$("composer-body");
export const composerColorBtn=$("composer-color-btn"),composerCloseBtn=$("composer-close-btn");
export const composerSaveBtn=$("composer-save-btn"),composerPalette=$("composer-palette"),composerHideBtn=$("composer-hide-btn");
export const editorModal=$("editor-modal"),editorPanel=$("editor-panel");
export const editorTitle=$("editor-title"),editorBody=$("editor-body"),editorPalette=$("editor-palette");
export const editorPinBtn=$("editor-pin-btn"),editorCloseBtn=$("editor-close-btn");
export const editorDeleteBtn=$("editor-delete-btn"),editorDoneBtn=$("editor-done-btn");
export const editorHideBtn=$("editor-hide-btn"),editorCopyAllBtn=$("editor-copy-all-btn");
export const editorUndoBtn=$("editor-undo-btn"),editorRedoBtn=$("editor-redo-btn");
export const editorMeta=$("editor-meta"),saveStatus=$("save-status");
export const toastContainer=$("toast-container");
export const settingsModal=$("settings-modal"),settingsCloseBtn=$("settings-close-btn");
export const currentFontName=$("current-font-name"),fontFileInput=$("font-file-input");
export const importFontBtn=$("import-font-btn"),resetFontBtn=$("reset-font-btn");
export const passwordSetupForm=$("password-setup-form"),passwordSetInfo=$("password-set-info");
export const settingsPasswordInput=$("settings-password-input"),settingsPasswordConfirm=$("settings-password-confirm"),settingsPasswordAnswer=$("settings-password-answer");
export const setPasswordBtn=$("set-password-btn"),removePasswordBtn=$("remove-password-btn"),forgotPasswordBtn=$("forgot-password-btn"),passwordError=$("password-error");
export const settingsCollabPolicy=$("settings-collab-policy");
export const shortcutsModal=$("shortcuts-modal"),shortcutsCloseBtn=$("shortcuts-close-btn"),shortcutsList=$("shortcuts-list");
export const collabModal=$("collab-modal"),collabCloseBtn=$("collab-close-btn"),collabList=$("collab-list");
export const collabSub=$("collab-sub"),collabLeaveRow=$("collab-leave-row"),collabLeaveBtn=$("collab-leave-btn");
export const labelModal=$("label-modal"),labelCloseBtn=$("label-close-btn"),labelList=$("label-list");
export const labelInput=$("label-input"),labelAddBtn=$("label-add-btn"),labelSuggestionsWrap=$("label-suggestions-wrap"),labelSuggestions=$("label-suggestions");
export const recycleModal=$("recycle-modal"),recycleCloseBtn=$("recycle-close-btn"),recycleList=$("recycle-list");
export const removedModal=$("removed-modal"),removedCloseBtn=$("removed-close-btn"),removedList=$("removed-list");
export const passwordModal=$("password-modal"),passwordCloseBtn=$("password-close-btn");
export const passwordModalTitle=$("password-modal-title"),passwordModalSub=$("password-modal-sub");
export const passwordInput=$("password-input"),passwordModalError=$("password-modal-error");
export const passwordSubmitBtn=$("password-submit-btn"),passwordCancelBtn=$("password-cancel-btn");
export const shareModal=$("share-modal"),shareCloseBtn=$("share-close-btn"),shareLinkInput=$("share-link-input"),shareCopyBtn=$("share-copy-btn");
export const noteContextMenu=$("note-context-menu"),highlightPicker=$("highlight-picker");
export const undoToast=$("undo-toast"),undoBtn=$("undo-btn"),undoProgress=$("undo-progress"),undoToastText=$("undo-toast-text");
export const subtitleModal=$("subtitle-modal"),subtitleCloseBtn=$("subtitle-close-btn");
export const subtitleBody=$("subtitle-body"),subtitleWordsSelect=$("subtitle-words-per-line");
export const reminderBanner=$("reminder-banner"),reminderMarquee=$("reminder-marquee");
export const reminderModal=$("reminder-modal"),reminderCloseBtn=$("reminder-close-btn");
export const remindSingleInput=$("remind-single-input"),remindSingleSaveBtn=$("remind-single-save-btn"),remindSingleClearBtn=$("remind-single-clear-btn");
export const weeklyListEl=$("weekly-list"),weeklySaveBtn=$("weekly-save-btn");
export const notificationsModal=$("notifications-modal"),notificationsCloseBtn=$("notifications-close-btn");
export const notifListEl=$("notif-list"),notifMarkAllReadBtn=$("notif-mark-all-read-btn"),notifClearAllBtn=$("notif-clear-all-btn");
export const scheduleDeleteModal=$("schedule-delete-modal"),scheduleDeleteCloseBtn=$("schedule-delete-close-btn");
export const scheduleDeleteInput=$("schedule-delete-input"),scheduleDeleteError=$("schedule-delete-error");
export const scheduleDeleteConfirmBtn=$("schedule-delete-confirm-btn"),scheduleDeleteCancelBtn=$("schedule-delete-cancel-btn");
export const scheduleDeleteCloseFooter=$("schedule-delete-close-footer");
export const DAY_KEYS=["sun","mon","tue","wed","thu","fri","sat"];
export const DAY_LABELS={mon:"Monday",tue:"Tuesday",wed:"Wednesday",thu:"Thursday",fri:"Friday",sat:"Saturday",sun:"Sunday"};
export const DAY_ORDER=["mon","tue","wed","thu","fri","sat","sun"];
export const COLORS=[
  {name:"default",label:"Default"},{name:"red",label:"Red"},{name:"orange",label:"Orange"},
  {name:"yellow",label:"Yellow"},{name:"green",label:"Green"},{name:"teal",label:"Teal"},
  {name:"blue",label:"Blue"},{name:"purple",label:"Purple"},{name:"pink",label:"Pink"},{name:"gray",label:"Gray"}
];
export const COLOR_NAMES=new Set(COLORS.map(c=>c.name));
export const HIGHLIGHT_COLORS=["#ffe066","#a7ffeb","#cbf0f8","#d7aefb","#fdcfe8","#b7e1cd"];
export const ALLOWED_HIGHLIGHT_HEX=new Set(HIGHLIGHT_COLORS);
export const ALLOWED_TAGS=new Set(["B","STRONG","I","EM","U","MARK","BR","DIV","P","SPAN","A"]);
export const DANGEROUS_TAGS=new Set(["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","LINK","META","FORM","INPUT","TEXTAREA","SELECT","BUTTON","SVG","MATH"]);
export const ONLINE_WINDOW_MS=2*60*1000;
export const RECYCLE_DAYS=30;
export const PASSWORD_PATTERN=/(?:password|passwd|pwd|pass|পাসওয়ার্ড|পাসওয়ার্ড|गुप्त\s*शब्द|密码|パスワード|пароль|contraseña)\s*[:：=\-–—]\s*([^\s<\n]{3,})/i;
export const HEX_PATTERN=/^#[0-9a-fA-F]{3,8}$/;
export const SHORTCUTS=[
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
export function escapeHTML(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
export function initials(name=""){const v=String(name).trim();if(!v)return"?";return v.split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();}
export function safeImageURL(url){if(!url)return"";try{const u=new URL(url,location.href);if(u.protocol==="https:"||u.protocol==="http:")return u.href;}catch{}return"";}
export function avatarHTML(photo,name,size="sm"){const p=safeImageURL(photo);if(p)return`<img class="avatar avatar-${size}" src="${escapeHTML(p)}" alt="" loading="lazy" referrerpolicy="no-referrer"/>`;return`<span class="avatar avatar-${size} avatar-initials">${escapeHTML(initials(name))}</span>`;}
export function timeMs(ts){if(!ts)return 0;if(typeof ts==="number")return ts;if(typeof ts.toMillis==="function")return ts.toMillis();if(ts instanceof Date)return ts.getTime();return 0;}
export function createdTime(n){return timeMs(n.createdAt)||Number(n.clientCreatedAt)||0;}
export function timeAgo(ts){const ms=timeMs(ts);if(!ms)return"Just now";const s=Math.max(0,Math.floor((Date.now()-ms)/1000));if(s<60)return"Just now";const m=Math.floor(s/60);if(m<60)return`${m}m ago`;const h=Math.floor(m/60);if(h<24)return`${h}h ago`;const d=Math.floor(h/24);if(d<7)return`${d}d ago`;return new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric"}).format(new Date(ms));}
export function timeUntil(ts){const ms=Number(ts)||timeMs(ts);if(!ms)return"";const diff=ms-Date.now();if(diff<=0)return"soon";const s=Math.floor(diff/1000);const m=Math.floor(s/60);const h=Math.floor(m/60);const d=Math.floor(h/24);if(d>0)return`in ${d}d`;if(h>0)return`in ${h}h`;if(m>0)return`in ${m}m`;return`in ${s}s`;}
export function daysAgo(ts){const ms=timeMs(ts);if(!ms)return 0;return Math.floor((Date.now()-ms)/(1000*60*60*24));}
export function normalizeColor(c){return COLOR_NAMES.has(c)?c:"default";}
export function rgbToHex(rgb){if(!rgb)return null;const m=rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);if(!m){return rgb.startsWith("#")?rgb.toLowerCase():null;}const hex="#"+[m[1],m[2],m[3]].map(n=>parseInt(n,10).toString(16).padStart(2,"0")).join("");return hex;}
export function toast(msg,type="info"){const el=document.createElement("div");el.className=`toast ${type}`;el.textContent=msg;toastContainer.appendChild(el);setTimeout(()=>{el.style.opacity="0";el.style.transform="translateY(8px)";setTimeout(()=>el.remove(),260);},3200);}
export function setSaveStatus(text,isError=false){saveStatus.textContent=text;saveStatus.classList.toggle("error",isError);clearTimeout(saveStatusTimer);if(text==="Saved")saveStatusTimer=setTimeout(()=>{saveStatus.textContent="";},2000);}
export async function hashPassword(password){const buf=new TextEncoder().encode(password);const hash=await crypto.subtle.digest("SHA-256",buf);return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,"0")).join("");}
export function encodePwd(str){try{return btoa(unescape(encodeURIComponent(str)));}catch(e){try{return btoa(str);}catch(e2){return "";}}}
export function decodePwd(b64){try{return decodeURIComponent(escape(atob(b64)));}catch(e){try{return atob(b64);}catch(e2){return "";}}}
export function generateShareId(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);let id="";for(let i=0;i<20;i++)id+=chars[bytes[i]%chars.length];return id;}
export function getStoredTheme(){try{return localStorage.getItem("noted-theme");}catch{return null;}}
export function storeTheme(t){try{localStorage.setItem("noted-theme",t);}catch{}}
export function applyTheme(theme){const v=theme==="dark"?"dark":"light";document.documentElement.dataset.theme=v;storeTheme(v);themeToggle.innerHTML=v==="dark"?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';themeToggle.title=v==="dark"?"Switch to light mode":"Switch to dark mode";}
export function initTheme(){const stored=getStoredTheme();const prefersDark=matchMedia("(prefers-color-scheme: dark)").matches;applyTheme(stored||(prefersDark?"dark":"light"));}
