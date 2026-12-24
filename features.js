import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import { collection, query, where, limit, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc, getDoc, serverTimestamp, arrayRemove } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";
import { auth, db, isIOS, appLoader, authScreen, appRoot, googleSigninBtn, authError, notifBadge, notifFabBadge, userAvatar, userMenu, userMenuAvatar, userName, userEmail, collabStatusBadge, collabStatusText, collabStatusAvatars, notesLoading, notesGrid, emptyState, searchEmpty, activeFilter, editorModal, settingsModal, currentFontName, importFontBtn, resetFontBtn, passwordSetupForm, passwordSetInfo, settingsPasswordInput, settingsPasswordConfirm, settingsPasswordAnswer, passwordError, settingsCollabPolicy, shortcutsModal, shortcutsList, collabModal, collabList, collabSub, collabLeaveRow, passwordModal, passwordModalTitle, passwordModalSub, passwordInput, passwordModalError, subtitleModal, subtitleBody, subtitleWordsSelect, reminderBanner, reminderMarquee, reminderModal, remindSingleInput, weeklyListEl, notificationsModal, notifListEl, scheduleDeleteModal, scheduleDeleteInput, scheduleDeleteError, scheduleDeleteConfirmBtn, scheduleDeleteCancelBtn, DAY_KEYS, DAY_LABELS, DAY_ORDER, ONLINE_WINDOW_MS, SHORTCUTS, escapeHTML, avatarHTML, timeMs, timeAgo, toast, hashPassword, decodePwd, state, RECYCLE_DAYS } from "./core.js";
import { sanitizeHTML, applyEditorFont, openEditor, closeEditor, updateEditorMeta } from "./editor.js";
import { subscribeToNotes, handleJoinPublicNote, renderNotes, renderDrawerLabels, openRecycleModal } from "./notes.js";

let pendingJoinShareId=(()=>{try{const p=new URLSearchParams(window.location.search);return p.get("join");}catch(e){return null;}})();
let unsubscribeUsers=null;
let unsubscribeNotifications=null;
let collabNoteId=null;
let subtitleNoteId=null;
let signInInProgress=false;
let userSecurityAnswerHash=null;
let passwordResolve=null;
let userCollabPolicy="anyone";
let currentReminder="";
let weeklyReminders={mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
let notifications=[];
let scheduledDeleteCheckTimer=null;

export function authErrorMessage(code){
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
export async function signInWithGoogle(){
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
export async function handleSignOut(){try{await signOut(auth);userMenu.classList.add("hidden");toast("Signed out.","info");}catch(e){console.error(e);}}
export async function upsertUserProfile(user){try{await setDoc(doc(db,"users",user.uid),{uid:user.uid,displayName:user.displayName||"User",email:user.email||"",photoURL:user.photoURL||"",updatedAt:serverTimestamp()},{merge:true});}catch(e){console.warn(e);}}
export async function loadUserPasswordHash(){
  if(!state.currentUser)return;
  try{
    const snap=await getDoc(doc(db,"users",state.currentUser.uid));
    if(snap.exists()){
      const data=snap.data();
      state.userPasswordHash=data.passwordHash||null;
      userSecurityAnswerHash=data.securityAnswerHash||null;
      state.userLabels=Array.isArray(data.labels)?data.labels.filter(l=>typeof l==="string"&&l.length>0):[];
      userCollabPolicy=data.collabPolicy==="noone"?"noone":"anyone";
      applyServerReminders(data);
    }else{
      state.userPasswordHash=null;userSecurityAnswerHash=null;state.userLabels=[];userCollabPolicy="anyone";
      applyServerReminders({});
    }
  }catch(e){
    state.userPasswordHash=null;userSecurityAnswerHash=null;state.userLabels=[];userCollabPolicy="anyone";
    loadLocalReminders();
  }
  updatePasswordUI();
  updateCollabPolicyUI();
  renderDrawerLabels();
  renderReminderBanner();
}
export function subscribeToUsers(){
  if(unsubscribeUsers)unsubscribeUsers();
  const q=query(collection(db,"users"),limit(500));
  unsubscribeUsers=onSnapshot(q,snap=>{
    state.allUsers=snap.docs.map(d=>({id:d.id,...d.data()}));
    if(collabModal.classList.contains("open"))renderCollabList();
    updateCollabStatusBadge();
    if(state.activeNoteId)updateEditorMeta(state.activeNote);
  },err=>console.warn(err));
}
export function getActiveCollaborators(){
  const active=new Map();if(!state.currentUser)return active;
  const cutoff=Date.now()-ONLINE_WINDOW_MS;
  state.notes.forEach(note=>{
    if(note.deleted||note.removed)return;
    const updatedBy=note.updatedBy;if(!updatedBy||updatedBy===state.currentUser.uid)return;
    const lastTime=Number(note.clientUpdatedAt)||timeMs(note.updatedAt);
    if(!lastTime||lastTime<cutoff)return;
    const collabs=note.collaborators||[];
    const iAmParticipant=note.owner===state.currentUser.uid||collabs.includes(state.currentUser.uid);
    const theyAreParticipant=note.owner===updatedBy||collabs.includes(updatedBy);
    if(!iAmParticipant||!theyAreParticipant)return;
    const prev=active.get(updatedBy);if(!prev||prev.lastTime<lastTime)active.set(updatedBy,{lastTime});
  });
  return active;
}
export function updateCollabStatusBadge(){
  if(!state.currentUser)return;
  const active=getActiveCollaborators();
  const isMobile=window.innerWidth<=900;
  if(active.size===0){
    collabStatusBadge.classList.add("solo");collabStatusText.textContent="Solo";
    collabStatusAvatars.innerHTML="";collabStatusBadge.title="No collaborators active";return;
  }
  collabStatusBadge.classList.remove("solo");
  const uids=Array.from(active.keys()).slice(0,3);
  collabStatusAvatars.innerHTML=uids.map(uid=>{
    const u=state.allUsers.find(x=>x.uid===uid);return u?avatarHTML(u.photoURL,u.displayName,"xs"):"";
  }).join("");
  const label=active.size===1?"1 collaborator active":`${active.size} collaborators active`;
  collabStatusBadge.title=label;
  if(isMobile){collabStatusText.textContent="";}else{collabStatusText.textContent=active.size===1?"1 online":`${active.size} online`;}
}
export function updateUserUI(user){
  const name=user.displayName||"User";
  userAvatar.innerHTML=avatarHTML(user.photoURL,name,"sm");
  userMenuAvatar.innerHTML=avatarHTML(user.photoURL,name,"md");
  userName.textContent=name;userEmail.textContent=user.email||"";
}
export function showApp(user){
  state.currentUser=user;
  authScreen.classList.add("hidden");appRoot.classList.remove("hidden");appLoader.classList.add("hidden");
  updateUserUI(user);upsertUserProfile(user);loadLocalReminders();loadUserPasswordHash();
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
export function showAuthScreen(){
  state.currentUser=null;
  if(state.unsubscribeNotes){state.unsubscribeNotes();state.unsubscribeNotes=null;}
  if(unsubscribeUsers){unsubscribeUsers();unsubscribeUsers=null;}
  if(unsubscribeNotifications){unsubscribeNotifications();unsubscribeNotifications=null;}
  state.notes=[];state.allUsers=[];notifications=[];state.hasLoadedNotes=false;
  state.activeNoteId=null;state.activeNote=null;state.pendingRemoteNote=null;state.activeNoteMissingAt=null;
  clearTimeout(state.pendingRemoteApplyTimer);state.pendingRemoteApplyTimer=null;
  clearTimeout(state.decoratorTimer);state.decoratorTimer=null;
  state.activeLabelFilter=null;state.specialFilter=null;state.unlockedNoteIds.clear();
  state.userPasswordHash=null;userSecurityAnswerHash=null;state.editorDirty=false;
  state.userLabels=[];userCollabPolicy="anyone";currentReminder="";weeklyReminders={mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""};
  if(scheduledDeleteCheckTimer){clearInterval(scheduledDeleteCheckTimer);scheduledDeleteCheckTimer=null;}
  state.editorUndoStack=[];state.editorRedoStack=[];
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
export async function loadOwnFont(){if(!state.currentUser)return;await loadFontForUid(state.currentUser.uid);updateCurrentFontUI();}
export async function loadFontForUid(uid){
  if(state.fontCache[uid]!==undefined)return state.fontCache[uid];
  try{
    const snap=await getDoc(doc(db,"fonts",uid));
    if(!snap.exists()){state.fontCache[uid]=null;return null;}
    const data=snap.data();if(!data||!data.family||!data.data){state.fontCache[uid]=null;return null;}
    const font=new FontFace(data.family,`url(${data.data})`);await font.load();
    document.fonts.add(font);state.fontCache[uid]={name:data.name||"Custom",family:data.family};return state.fontCache[uid];
  }catch(e){state.fontCache[uid]=null;return null;}
}
export async function ensureFontsLoaded(noteList){
  const uids=new Set(noteList.map(n=>n.owner).filter(Boolean));
  const pending=[];for(const uid of uids){if(state.fontCache[uid]===undefined)pending.push(loadFontForUid(uid));}
  if(pending.length)await Promise.all(pending);
}
export function applyFont(el,uid){const f=state.fontCache[uid];if(f&&f.family)el.style.fontFamily=`'${f.family}', var(--default-font)`;else el.style.fontFamily="";}
export function applyReminderFont(){
  if(!state.currentUser)return;
  [reminderMarquee,remindSingleInput,...weeklyListEl.querySelectorAll("input")].forEach(el=>applyFont(el,state.currentUser.uid));
}
export function updateCurrentFontUI(){
  if(!state.currentUser)return;
  applyReminderFont();
  const f=state.fontCache[state.currentUser.uid];
  if(f){currentFontName.textContent=f.name;resetFontBtn.classList.remove("hidden");importFontBtn.innerHTML='<i class="fa-solid fa-upload"></i> Replace Font';}
  else{currentFontName.textContent="Default font";resetFontBtn.classList.add("hidden");importFontBtn.innerHTML='<i class="fa-solid fa-upload"></i> Import Font';}
}
export function arrayBufferToBase64(buffer){const bytes=new Uint8Array(buffer);let binary="";const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk){binary+=String.fromCharCode.apply(null,bytes.subarray(i,i+chunk));}return btoa(binary);}
export async function importFontFile(file){
  if(!file||!state.currentUser)return;
  if(file.size>900*1024){toast("Font too large. Max ~900KB.","error");return;}
  try{
    const buffer=await file.arrayBuffer();const base64=arrayBufferToBase64(buffer);
    const mime=file.type||"font/ttf";const dataUrl=`data:${mime};base64,${base64}`;
    const family=`noted-font-${state.currentUser.uid}`;const fontFace=new FontFace(family,`url(${dataUrl})`);
    await fontFace.load();document.fonts.add(fontFace);
    await setDoc(doc(db,"fonts",state.currentUser.uid),{name:file.name,family,data:dataUrl,updatedAt:serverTimestamp()});
    state.fontCache[state.currentUser.uid]={name:file.name,family};updateCurrentFontUI();
    toast("Font imported!","success");renderNotes();if(state.activeNoteId)applyEditorFont();
  }catch(e){toast("Could not import font.","error");}
}
export async function resetFont(){
  if(!state.currentUser)return;
  if(!confirm("Reset to the default font?"))return;
  try{
    await deleteDoc(doc(db,"fonts",state.currentUser.uid));state.fontCache[state.currentUser.uid]=null;
    updateCurrentFontUI();toast("Font reset.","success");renderNotes();if(state.activeNoteId)applyEditorFont();
  }catch(e){toast("Could not reset font.","error");}
}
export function updateCollabPolicyUI(){
  if(!state.currentUser)return;
  if(settingsCollabPolicy)settingsCollabPolicy.value=userCollabPolicy||"anyone";
}
export async function handleCollabPolicyChange(){
  if(!state.currentUser)return;
  const next=settingsCollabPolicy.value==="noone"?"noone":"anyone";
  try{
    await updateDoc(doc(db,"users",state.currentUser.uid),{collabPolicy:next});
    userCollabPolicy=next;
    toast(next==="noone"?"No one can add you as collaborator.":"Anyone can add you as collaborator.","success");
  }catch(e){toast("Could not save setting.","error");}
}
export function updatePasswordUI(){
  if(!state.currentUser)return;
  const isSet=!!state.userPasswordHash;
  if(isSet){passwordSetupForm.classList.add("hidden");passwordSetInfo.classList.remove("hidden");}
  else{passwordSetupForm.classList.remove("hidden");passwordSetInfo.classList.add("hidden");}
  if(passwordError)passwordError.textContent="";
  if(settingsPasswordInput)settingsPasswordInput.value="";
  if(settingsPasswordConfirm)settingsPasswordConfirm.value="";
  if(settingsPasswordAnswer)settingsPasswordAnswer.value="";
}
export async function handleSetPassword(){
  if(!state.currentUser)return;passwordError.textContent="";
  const pw=settingsPasswordInput.value;const confirmPw=settingsPasswordConfirm.value;
  const answer=settingsPasswordAnswer.value.trim().toLowerCase();
  if(pw.length<4){passwordError.textContent="Password must be at least 4 characters.";return;}
  if(pw!==confirmPw){passwordError.textContent="Passwords do not match.";return;}
  if(answer.length<2){passwordError.textContent="Please write your favorite thing for password recovery.";return;}
  try{
    const hash=await hashPassword(pw);const answerHash=await hashPassword(answer);
    await updateDoc(doc(db,"users",state.currentUser.uid),{passwordHash:hash,securityAnswerHash:answerHash});
    state.userPasswordHash=hash;userSecurityAnswerHash=answerHash;updatePasswordUI();toast("Password saved.","success");
  }catch(e){passwordError.textContent="Could not save password.";}
}
export async function handleRemovePassword(){
  if(!state.currentUser||!state.userPasswordHash)return;
  const ok=await promptForPassword("Remove Password","Enter your current password to remove it.");
  if(!ok)return;
  if(!confirm("Remove your password? All your locked notes will be unlocked."))return;
  try{
    const lockedOwned=state.notes.filter(n=>n.owner===state.currentUser.uid&&n.locked&&!n.deleted);
    for(const n of lockedOwned){try{await updateDoc(doc(db,"notes",n.id),{locked:false,updatedAt:serverTimestamp()});}catch(e){}}
    await updateDoc(doc(db,"users",state.currentUser.uid),{passwordHash:null,securityAnswerHash:null});
    state.userPasswordHash=null;userSecurityAnswerHash=null;updatePasswordUI();toast("Password removed. Set a new one if you like.","success");
  }catch(e){toast("Could not remove password.","error");}
}
export async function handleForgotPassword(){
  if(!state.currentUser||!userSecurityAnswerHash){toast("No recovery answer set.","info");return;}
  const answer=prompt("What is your favorite thing?");if(!answer)return;
  const answerHash=await hashPassword(answer.trim().toLowerCase());
  if(answerHash!==userSecurityAnswerHash){toast("Incorrect answer.","error");return;}
  if(!confirm("Answer verified. Set a new password now.\n\nYour locked notes stay locked until you unlock them."))return;
  try{
    await updateDoc(doc(db,"users",state.currentUser.uid),{passwordHash:null});state.userPasswordHash=null;updatePasswordUI();
    toast("Please set a new password.","info");
  }catch(e){toast("Could not reset password.","error");}
}
export async function verifyPassword(password){
  if(!state.currentUser||!state.userPasswordHash)return false;
  return (await hashPassword(password))===state.userPasswordHash;
}
export function promptForPassword(title,subtitle){
  return new Promise(resolve=>{
    passwordResolve=resolve;passwordModalTitle.textContent=title||"Enter Password";
    passwordModalSub.textContent=subtitle||"Enter your password to continue.";
    passwordModalError.textContent="";passwordInput.value="";
    passwordModal.classList.add("open");passwordModal.setAttribute("aria-hidden","false");
    setTimeout(()=>passwordInput.focus(),80);
  });
}
export function closePasswordModal(result){
  passwordModal.classList.remove("open");passwordModal.setAttribute("aria-hidden","true");
  if(passwordResolve){const r=passwordResolve;passwordResolve=null;r(!!result);}
}
export async function submitPasswordPrompt(){
  if(!passwordResolve)return;
  if(!state.userPasswordHash)await loadUserPasswordHash();
  const pw=passwordInput.value;if(!pw){passwordModalError.textContent="Enter your password.";return;}
  const ok=await verifyPassword(pw);
  if(!ok){passwordModalError.textContent="Incorrect password.";return;}
  closePasswordModal(true);
}
export function openCollabModal(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  collabNoteId=noteId;collabModal.classList.add("open");collabModal.setAttribute("aria-hidden","false");
  renderCollabList();
}
export function closeCollabModal(){collabModal.classList.remove("open");collabModal.setAttribute("aria-hidden","true");collabNoteId=null;}
export function renderCollabList(){
  const note=state.notes.find(n=>n.id===collabNoteId);
  if(!note){collabList.innerHTML="";collabLeaveRow.classList.add("hidden");return;}
  const isOwner=note.owner===state.currentUser?.uid;
  const collabs=new Set(note.collaborators||[]);
  const active=getActiveCollaborators();
  const users=state.allUsers.filter(u=>u.uid!==note.owner);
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
export async function toggleCollaborator(noteId,uid){
  const note=state.notes.find(n=>n.id===noteId);if(!note||!state.currentUser||note.owner!==state.currentUser.uid)return;
  const collabs=new Set(note.collaborators||[]);
  const adding=!collabs.has(uid);
  if(adding){
    const target=state.allUsers.find(u=>u.uid===uid);
    if(target&&target.collabPolicy==="noone"){
      toast("This user has disabled collaborator invitations.","error");
      return;
    }
  }
  if(adding)collabs.add(uid);else collabs.delete(uid);
  const prevCollabs=note.collaborators||[],prevVisible=note.visibleTo||[note.owner,...prevCollabs];
  const nextCollabs=Array.from(collabs);const nextVisible=[note.owner,...nextCollabs];
  // Show the change immediately; the write below runs in the background.
  note.collaborators=nextCollabs;note.visibleTo=nextVisible;
  renderCollabList();toast(adding?"Collaborator added.":"Collaborator removed.","success");
  try{
    await updateDoc(doc(db,"notes",noteId),{collaborators:nextCollabs,visibleTo:nextVisible,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(adding&&uid!==state.currentUser.uid){
      createNotification(uid,"collab-add","New collaboration",
        `${state.currentUser.displayName||"Someone"} added you as a collaborator on "${note.title||"Untitled note"}".`,noteId);
    }
  }catch(e){
    const current=state.notes.find(n=>n.id===noteId);
    if(current){current.collaborators=prevCollabs;current.visibleTo=prevVisible;}
    renderCollabList();toast("Could not update collaborators.","error");
  }
}
export async function leaveNote(){
  const note=state.notes.find(n=>n.id===collabNoteId);if(!note||!state.currentUser)return;
  if(note.owner===state.currentUser.uid){toast("You're the owner — you can't leave. Delete the note instead.","error");return;}
  if(!confirm("Leave this note? You'll lose access until the owner re-adds you."))return;
  try{
    const noteId=note.id;
    await updateDoc(doc(db,"notes",noteId),{
      collaborators: arrayRemove(state.currentUser.uid),
      visibleTo: arrayRemove(state.currentUser.uid)
    });
    toast("Left note.","success");
    closeCollabModal();
    if(state.activeNoteId===noteId)closeEditor({save:false});
  }catch(e){
    console.error("Leave error:",e);
    if(e?.code==="permission-denied")toast("Permission denied. Publish the updated Firestore rules.","error");
    else toast("Could not leave note.","error");
  }
}
/* ═══ NEW: Notifications ═══ */
export function subscribeToNotifications(){
  if(unsubscribeNotifications){unsubscribeNotifications();unsubscribeNotifications=null;}
  if(!state.currentUser)return;
  const q=query(
    collection(db,"notifications"),
    where("to","==",state.currentUser.uid),
    limit(100)
  );
  unsubscribeNotifications=onSnapshot(q,snap=>{
    notifications=snap.docs.map(d=>({id:d.id,...d.data()}));
    notifications.sort((a,b)=>(Number(b.clientCreatedAt)||0)-(Number(a.clientCreatedAt)||0));
    updateNotifBadge();
    if(notificationsModal.classList.contains("open"))renderNotifications();
  },err=>console.warn("Notifications:",err));
}
export function updateNotifBadge(){
  const unread=notifications.filter(n=>!n.read).length;
  [notifBadge,notifFabBadge].forEach(badge=>{
    if(!badge)return;
    if(unread>0)badge.textContent=unread>9?"9+":String(unread);
    badge.classList.toggle("hidden",unread===0);
  });
}
export async function createNotification(toUid,type,title,body,noteId){
  if(!state.currentUser||!toUid)return;
  try{
    await addDoc(collection(db,"notifications"),{
      to:toUid,
      from:state.currentUser.uid,
      type,
      title,
      body,
      noteId:noteId||null,
      read:false,
      createdAt:serverTimestamp(),
      clientCreatedAt:Date.now()
    });
    return true;
  }catch(e){console.warn("createNotification:",e);return false;}
}
export function openNotificationsModal(){
  notificationsModal.classList.add("open");
  notificationsModal.setAttribute("aria-hidden","false");
  renderNotifications();
}
export function closeNotificationsModal(){
  const wasOpen=notificationsModal.classList.contains("open");
  notificationsModal.classList.remove("open");
  notificationsModal.setAttribute("aria-hidden","true");
  if(wasOpen)markAllNotificationsRead();
}
export function renderNotifications(){
  if(!notifications.length){
    notifListEl.innerHTML='<div class="recycle-empty"><i class="fa-solid fa-bell-slash" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>No notifications.</div>';
    return;
  }
  const iconMap={
    "collab-add":"fa-user-plus",
    "recycle-warning":"fa-trash-can",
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
        const exists=state.notes.find(x=>x.id===n.noteId);
        if(exists&&exists.deleted){closeNotificationsModal();openRecycleModal();}
        else if(exists){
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
export async function markNotificationRead(id){
  try{await updateDoc(doc(db,"notifications",id),{read:true});}catch{}
}
export async function markAllNotificationsRead(){
  const unread=notifications.filter(n=>!n.read);
  if(!unread.length)return;
  unread.forEach(n=>{n.read=true;});
  updateNotifBadge();
  if(notificationsModal.classList.contains("open"))renderNotifications();
  await Promise.all(unread.map(n=>updateDoc(doc(db,"notifications",n.id),{read:true}).catch(e=>console.warn("markRead:",e))));
}
export async function clearAllNotifications(){
  if(!confirm("Clear all notifications?"))return;
  for(const n of notifications){try{await deleteDoc(doc(db,"notifications",n.id));}catch{}}
}
/* ═══ NEW: Reminders (single + weekly) ═══ */
export function openReminderModal(){
  if(!state.currentUser)return;
  remindSingleInput.value=currentReminder||"";
  renderWeeklyInputs();
  applyReminderFont();
  reminderModal.classList.add("open");
  reminderModal.setAttribute("aria-hidden","false");
}
export function closeReminderModal(){
  reminderModal.classList.remove("open");
  reminderModal.setAttribute("aria-hidden","true");
}
export function renderWeeklyInputs(){
  weeklyListEl.innerHTML=DAY_ORDER.map(day=>`
    <div class="weekly-row">
      <span class="weekly-day">${DAY_LABELS[day]}</span>
      <input type="text" data-day="${day}" placeholder="Reminder for ${DAY_LABELS[day]}" maxlength="200" value="${escapeHTML(weeklyReminders[day]||"")}" />
    </div>
  `).join("");
}
export function saveSingleReminder(){
  if(!state.currentUser)return;
  currentReminder=remindSingleInput.value.trim();
  persistReminders("Reminder saved.");
}
export function clearSingleReminder(){
  if(!state.currentUser)return;
  currentReminder="";remindSingleInput.value="";
  persistReminders("Reminder cleared.");
}
export function saveWeeklyReminders(){
  if(!state.currentUser)return;
  const newVal={...weeklyReminders};
  weeklyListEl.querySelectorAll("input[data-day]").forEach(inp=>{
    newVal[inp.dataset.day]=inp.value.trim();
  });
  weeklyReminders=newVal;
  persistReminders("Weekly reminders saved.");
}
const emptyWeek=()=>({mon:"",tue:"",wed:"",thu:"",fri:"",sat:"",sun:""});
const reminderKey=()=>`noted-reminders-${state.currentUser.uid}`;
function readLocalReminders(){try{return JSON.parse(localStorage.getItem(reminderKey()));}catch{return null;}}
function writeLocalReminders(synced){
  try{localStorage.setItem(reminderKey(),JSON.stringify({note:currentReminder,weekly:weeklyReminders,synced}));return true;}
  catch(e){console.warn("Reminder storage:",e);return false;}
}
export function loadLocalReminders(){
  if(!state.currentUser)return;
  const local=readLocalReminders();
  currentReminder=local?.note||"";
  weeklyReminders={...emptyWeek(),...local?.weekly};
  renderReminderBanner();
}
async function syncReminders(){
  const uid=state.currentUser.uid;
  const data={remindMeNote:currentReminder,weeklyReminders};
  const sent=JSON.stringify(data);
  try{
    await setDoc(doc(db,"users",uid),data,{merge:true});
    if(state.currentUser?.uid===uid&&sent===JSON.stringify({remindMeNote:currentReminder,weeklyReminders}))writeLocalReminders(true);
  }catch(e){console.warn("Reminder sync:",e);toast("Reminder saved on this device only.","info");}
}
function persistReminders(message){
  const stored=writeLocalReminders(false);
  renderReminderBanner();
  toast(stored?message:"Could not save on this device.",stored?"success":"error");
  syncReminders();
}
// An unsynced local change wins; otherwise the server copy (from any device) wins.
function applyServerReminders(data){
  const local=readLocalReminders();
  const onServer=data.remindMeNote!==undefined||data.weeklyReminders!==undefined;
  if(local&&(!local.synced||!onServer)){loadLocalReminders();syncReminders();return;}
  currentReminder=data.remindMeNote||"";
  weeklyReminders={...emptyWeek(),...data.weeklyReminders};
  if(onServer)writeLocalReminders(true);
}
const marqueeKey=()=>`noted-marquee-${state.currentUser?.uid}`;
function isMarqueeOn(){try{return localStorage.getItem(marqueeKey())!=="off";}catch{return true;}}
function applyMarqueeState(on){
  reminderBanner.classList.toggle("is-off",!on);
  document.getElementById("reminder-switch").setAttribute("aria-checked",String(on));
}
export function toggleMarquee(){
  const on=reminderBanner.classList.contains("is-off");
  try{localStorage.setItem(marqueeKey(),on?"on":"off");}catch{}
  applyMarqueeState(on);
}
export function renderReminderBanner(){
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
  applyMarqueeState(isMarqueeOn());
  reminderMarquee.innerHTML=parts.map(p=>`<span class="reminder-item">${escapeHTML(p)}</span>`).join("");
  reminderMarquee.style.animation="none";
  void reminderMarquee.offsetHeight;
  reminderMarquee.style.animation="";
}
/* ═══ NEW: Schedule Delete ═══ */
export function openScheduleDeleteModal(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==state.currentUser?.uid){toast("Only the owner can schedule delete.","error");return;}
  state.scheduleDeleteNoteId=noteId;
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
export function closeScheduleDeleteModal(){
  scheduleDeleteModal.classList.remove("open");
  scheduleDeleteModal.setAttribute("aria-hidden","true");
  state.scheduleDeleteNoteId=null;
}
export async function confirmScheduleDelete(){
  if(!state.scheduleDeleteNoteId||!state.currentUser)return;
  const val=scheduleDeleteInput.value;
  scheduleDeleteError.textContent="";
  if(!val){scheduleDeleteError.textContent="Please pick a date and time.";return;}
  const ms=new Date(val).getTime();
  if(!ms||ms<Date.now()+60*1000){scheduleDeleteError.textContent="Time must be at least 1 minute in the future.";return;}
  try{
    await updateDoc(doc(db,"notes",state.scheduleDeleteNoteId),{
      scheduledDeleteAt:ms,
      scheduleDeleteNotifiedAt:null,
      updatedAt:serverTimestamp(),
      updatedBy:state.currentUser.uid,
      updatedByName:state.currentUser.displayName||"User",
      updatedByPhoto:state.currentUser.photoURL||"",
      clientUpdatedAt:Date.now()
    });
    toast("Note scheduled for deletion.","success");
    closeScheduleDeleteModal();
  }catch(e){scheduleDeleteError.textContent="Could not schedule.";}
}
export async function cancelScheduleDelete(noteId){
  if(!noteId||!state.currentUser)return;
  if(!confirm("Cancel scheduled delete?"))return;
  try{
    await updateDoc(doc(db,"notes",noteId),{
      scheduledDeleteAt:null,
      scheduleDeleteNotifiedAt:null,
      updatedAt:serverTimestamp(),
      updatedBy:state.currentUser.uid,
      updatedByName:state.currentUser.displayName||"User",
      updatedByPhoto:state.currentUser.photoURL||"",
      clientUpdatedAt:Date.now()
    });
    toast("Scheduled delete cancelled.","success");
    closeScheduleDeleteModal();
  }catch(e){toast("Could not cancel.","error");}
}
const DAY_MS=24*60*60*1000;
let recycleCheckRunning=false;
/* A note is only removed after its warning has been out for a full day. */
export async function checkRecycleBin(){
  if(!state.currentUser||recycleCheckRunning)return;
  recycleCheckRunning=true;
  try{
    for(const note of state.notes){
      if(!note.deleted||note.owner!==state.currentUser.uid)continue;
      const deletedAt=timeMs(note.deletedAt);
      if(!deletedAt)continue;
      const now=Date.now(),due=deletedAt+RECYCLE_DAYS*DAY_MS;
      if(now<due-DAY_MS)continue;
      const warnedAt=Number(note.purgeWarnedAt)||0;
      try{
        if(warnedAt<deletedAt){
          const sent=await createNotification(state.currentUser.uid,"recycle-warning","Recycle bin: 1 day left",
            `"${note.title||"Untitled note"}" will be permanently deleted in 1 day. Restore it from the Recycle bin to keep it.`,note.id);
          if(sent)await updateDoc(doc(db,"notes",note.id),{purgeWarnedAt:now});
        }else if(now>=due&&now-warnedAt>=DAY_MS){
          if(note.shareId){try{await deleteDoc(doc(db,"publicShares",note.shareId));}catch{}}
          await deleteDoc(doc(db,"notes",note.id));
        }
      }catch(e){console.warn("Recycle bin:",e);}
    }
  }finally{recycleCheckRunning=false;}
}
export async function checkScheduledDeletes(){
  checkRecycleBin();
  if(!state.currentUser||!state.notes.length)return;
  const now=Date.now();
  for(const note of state.notes){
    if(note.deleted||note.removed)continue;
    if(note.owner!==state.currentUser.uid)continue;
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
          updatedBy:state.currentUser.uid,
          updatedByName:state.currentUser.displayName||"User",
          updatedByPhoto:state.currentUser.photoURL||"",
          clientUpdatedAt:now
        });
        await createNotification(state.currentUser.uid,"schedule-delete-done","Note deleted",
          `"${note.title||"Untitled note"}" was deleted as scheduled.`,note.id);
        if(state.activeNoteId===note.id)closeEditor({save:false});
        toast(`Scheduled delete: "${note.title||"Untitled"}" removed.`,"info");
      }catch(e){console.warn(e);}
    }else if((at-now)<=60*60*1000&&!note.scheduleDeleteNotifiedAt){
      try{
        await updateDoc(doc(db,"notes",note.id),{scheduleDeleteNotifiedAt:now});
        const mins=Math.ceil((at-now)/60000);
        await createNotification(state.currentUser.uid,"schedule-delete-reminder","Upcoming delete",
          `"${note.title||"Untitled note"}" will be deleted in about ${mins} minute${mins===1?"":"s"}.`,note.id);
      }catch(e){console.warn(e);}
    }
  }
}
/* ═══ Subtitle view ═══ */
export function extractNotePlainText(note){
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
export function openSubtitleModal(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  subtitleNoteId=noteId;
  subtitleModal.classList.add("open");subtitleModal.setAttribute("aria-hidden","false");
  renderSubtitleView();
}
export function closeSubtitleModal(){
  subtitleModal.classList.remove("open");subtitleModal.setAttribute("aria-hidden","true");
  subtitleNoteId=null;subtitleBody.innerHTML="";
}
export async function copySubtitleWord(el){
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
export function renderSubtitleView(){
  const note=state.notes.find(n=>n.id===subtitleNoteId);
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
export function openSettingsModal(){settingsModal.classList.add("open");settingsModal.setAttribute("aria-hidden","false");updateCurrentFontUI();updatePasswordUI();updateCollabPolicyUI();}
export function closeSettingsModal(){settingsModal.classList.remove("open");settingsModal.setAttribute("aria-hidden","true");}
export function openShortcutsModal(){
  shortcutsList.innerHTML=SHORTCUTS.map(s=>`<div class="shortcut-row"><span class="shortcut-label">${escapeHTML(s.label)}</span><span class="shortcut-keys">${s.keys.map(k=>`<span class="kbd">${escapeHTML(k)}</span>`).join("")}</span></div>`).join("");
  shortcutsModal.classList.add("open");shortcutsModal.setAttribute("aria-hidden","false");
}
export function closeShortcutsModal(){shortcutsModal.classList.remove("open");shortcutsModal.setAttribute("aria-hidden","true");}
