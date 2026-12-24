import { collection, query, where, limit, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc, getDoc, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";
import { db, drawer, drawerOverlay, drawerLabels, drawerRemovedBadge, drawerRecycleBadge, searchInput, notesLoading, notesGrid, emptyState, searchEmpty, activeFilter, activeFilterLabel, editorPinBtn, labelModal, labelList, labelInput, labelSuggestionsWrap, labelSuggestions, recycleModal, recycleList, removedModal, removedList, shareModal, shareLinkInput, noteContextMenu, undoToast, undoProgress, undoToastText, RECYCLE_DAYS, escapeHTML, avatarHTML, timeMs, createdTime, timeAgo, timeUntil, daysAgo, normalizeColor, toast, generateShareId, state, NOTE_THEMES, normalizeTheme } from "./core.js";
import { wrapHexCodesAndLinks, sanitizeHTML, stripHTML, applyEditorFont, openEditor, closeEditor, handleActiveNoteRemoteUpdate, buildPalette, updatePaletteSelection } from "./editor.js";
import { loadUserPasswordHash, updateCollabStatusBadge, ensureFontsLoaded, applyFont, promptForPassword, openCollabModal, openScheduleDeleteModal, openSubtitleModal, openSettingsModal } from "./features.js";

let undoTimeout=null;
let pendingUndoAction=null;

export function showShareLinkModal(link){shareLinkInput.value=link;shareModal.classList.add("open");shareModal.setAttribute("aria-hidden","false");}
export function closeShareModal(){shareModal.classList.remove("open");shareModal.setAttribute("aria-hidden","true");}
export function subscribeToNotes(){
  if(state.unsubscribeNotes)state.unsubscribeNotes();
  state.hasLoadedNotes=false;notesLoading.classList.remove("hidden");notesGrid.classList.add("hidden");
  emptyState.classList.add("hidden");searchEmpty.classList.add("hidden");
  const q=query(collection(db,"notes"),where("visibleTo","array-contains",state.currentUser.uid),limit(500));
  state.unsubscribeNotes=onSnapshot(q,snap=>{
    state.notes=snap.docs.map(d=>({id:d.id,...d.data()}));
    state.hasLoadedNotes=true;notesLoading.classList.add("hidden");
    handleActiveNoteRemoteUpdate();
    ensureFontsLoaded(state.notes).then(()=>{
      renderNotes();renderDrawerLabels();updateDrawerCounts();updateCollabStatusBadge();
      if(state.activeNoteId)applyEditorFont();
    });
  },err=>{
    console.error(err);state.hasLoadedNotes=true;notesLoading.classList.add("hidden");
    toast("Could not sync notes.","error");
  });
}
export async function waitForNoteInList(noteId,timeout=5000){
  const start=Date.now();
  while(Date.now()-start<timeout){if(state.notes.find(n=>n.id===noteId))return true;await new Promise(r=>setTimeout(r,100));}
  return false;
}
export async function handleJoinPublicNote(shareId){
  if(!shareId||!state.currentUser)return;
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
    if(noteData.visibleTo&&noteData.visibleTo.includes(state.currentUser.uid)){
      const ok=await waitForNoteInList(noteId,3000);
      if(ok)openEditor(noteId);
      else{if(!state.notes.find(n=>n.id===noteId))state.notes.push({id:noteId,...noteData});openEditor(noteId);}
      return;
    }
    const newCollabs=Array.from(new Set([...(noteData.collaborators||[]),state.currentUser.uid]));
    const newVisible=Array.from(new Set([...(noteData.visibleTo||[]),state.currentUser.uid]));
    await updateDoc(doc(db,"notes",noteId),{collaborators:newCollabs,visibleTo:newVisible});
    toast("Joined note!","success");
    const ok=await waitForNoteInList(noteId,5000);
    if(ok)openEditor(noteId);
    else{const updated={...noteData,collaborators:newCollabs,visibleTo:newVisible};if(!state.notes.find(n=>n.id===noteId))state.notes.push({id:noteId,...updated});openEditor(noteId);}
  }catch(e){
    console.error("Join error:",e);
    if(e&&e.code==="permission-denied")toast("Cannot join — permission denied.","error");
    else toast("Could not join note.","error");
  }
}
export function noteFingerprint(n){
  return [n.title||"",stripHTML(n.body||"").slice(0,400),n.color||"default",n.theme||"default",n.pinned?"1":"0",(n.labels||[]).join(","),(n.collaborators||[]).length,n.locked?"1":"0",n.publicShare?"1":"0",n.removed?"1":"0",n.deleted?"1":"0",n.scheduledDeleteAt?`sd${n.scheduledDeleteAt}`:""].join("|");
}
export function updateDrawerCounts(){
  const removedCount=state.notes.filter(n=>n.removed&&!n.deleted).length;
  const recycleCount=state.notes.filter(n=>n.deleted).length;
  if(removedCount>0){drawerRemovedBadge.textContent=removedCount;drawerRemovedBadge.classList.remove("hidden");}
  else{drawerRemovedBadge.classList.add("hidden");}
  if(recycleCount>0){drawerRecycleBadge.textContent=recycleCount;drawerRecycleBadge.classList.remove("hidden");}
  else{drawerRecycleBadge.classList.add("hidden");}
}
export function renderPreviewHTML(note){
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
export function renderNotes(){
  if(!state.hasLoadedNotes)return;
  const term=searchInput.value.trim().toLowerCase();
  const hasFilter=Boolean(state.activeLabelFilter||state.specialFilter);
  activeFilter.classList.toggle("hidden",!hasFilter);
  if(hasFilter){
    if(state.specialFilter==="protected"){activeFilterLabel.textContent="Protected notes";}
    else if(state.activeLabelFilter){activeFilterLabel.textContent=state.activeLabelFilter;}
  }
  let filtered=state.notes.filter(n=>{
    if(n.deleted||n.removed)return false;
    if(state.specialFilter==="protected"&&!n.locked)return false;
    if(state.activeLabelFilter&&!(n.labels||[]).includes(state.activeLabelFilter))return false;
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
  if(!state.notes.filter(n=>!n.deleted&&!n.removed).length){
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
export function updateNoteCardInPlace(card,note){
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
export function createNoteCard(note){
  const card=document.createElement("article");
  card.className="note-card";card.dataset.id=note.id;
  card.dataset.color=normalizeColor(note.color);card.dataset.noteTheme=normalizeTheme(note.theme);
  if(note.pinned)card.classList.add("is-pinned");card.dataset.fp=noteFingerprint(note);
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
export async function togglePinActiveNote(){
  if(!state.activeNoteId||!state.currentUser)return;
  const note=state.notes.find(n=>n.id===state.activeNoteId);if(!note)return;
  const next=!note.pinned;editorPinBtn.classList.toggle("active",next);
  try{
    await updateDoc(doc(db,"notes",state.activeNoteId),{pinned:next,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    toast(next?"Note pinned.":"Note unpinned.","success");
  }catch(e){editorPinBtn.classList.toggle("active",!next);toast("Could not update pin.","error");}
}
export async function deleteNoteById(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==state.currentUser?.uid){toast("Only the creator can delete this note.","error");return;}
  try{
    await updateDoc(doc(db,"notes",noteId),{deleted:true,deletedAt:serverTimestamp(),updatedAt:serverTimestamp(),scheduledDeleteAt:null,scheduleDeleteNotifiedAt:null,updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(state.activeNoteId===noteId)closeEditor({save:false});
    showUndoToast(noteId,"Note deleted");
  }catch(e){toast("Could not delete note.","error");}
}
export async function removeNoteById(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==state.currentUser?.uid){toast("Only the creator can remove this note.","error");return;}
  try{
    await updateDoc(doc(db,"notes",noteId),{removed:true,removedAt:serverTimestamp(),updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(state.activeNoteId===noteId)closeEditor({save:false});
    showUndoToast(noteId,"Note removed");
  }catch(e){toast("Could not remove note.","error");}
}
export function showUndoToast(noteId,label){
  pendingUndoAction={noteId,label};
  undoToastText.textContent=label||"Note deleted";
  undoToast.classList.remove("hidden");
  undoProgress.style.transition="none";undoProgress.style.width="100%";
  requestAnimationFrame(()=>{undoProgress.style.transition="width 10s linear";undoProgress.style.width="0%";});
  clearTimeout(undoTimeout);
  undoTimeout=setTimeout(()=>{hideUndoToast();pendingUndoAction=null;},10000);
}
export function hideUndoToast(){undoToast.classList.add("hidden");}
export async function undoLastAction(){
  if(!pendingUndoAction)return;
  clearTimeout(undoTimeout);
  const action=pendingUndoAction;pendingUndoAction=null;hideUndoToast();
  try{
    await updateDoc(doc(db,"notes",action.noteId),{deleted:false,removed:false,deletedAt:null,removedAt:null,updatedAt:serverTimestamp(),clientUpdatedAt:Date.now()});
    toast("Restored.","success");
  }catch(e){toast("Could not restore.","error");}
}
export async function restoreNote(noteId,mode){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==state.currentUser?.uid){toast("Only creator can restore.","error");return;}
  try{
    const update=mode==="removed"?{removed:false,removedAt:null}:{deleted:false,deletedAt:null};
    update.updatedAt=serverTimestamp();update.clientUpdatedAt=Date.now();
    await updateDoc(doc(db,"notes",noteId),update);
    toast("Note restored.","success");
    if(mode==="removed")renderRemovedList();else renderRecycleList();
    updateDrawerCounts();
  }catch(e){toast("Could not restore note.","error");}
}
export async function permanentDelete(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==state.currentUser?.uid){toast("Only creator can delete.","error");return;}
  if(!confirm("Delete permanently? This cannot be undone."))return;
  try{
    if(note.shareId){try{await deleteDoc(doc(db,"publicShares",note.shareId));}catch(e){}}
    await deleteDoc(doc(db,"notes",noteId));
    toast("Note permanently deleted.","success");
    renderRecycleList();renderRemovedList();updateDrawerCounts();
  }catch(e){toast("Could not delete note.","error");}
}
export async function toggleLockNote(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.owner!==state.currentUser?.uid){toast("Only the owner can lock this note.","error");return;}
  if(!state.userPasswordHash){toast("Set a note password in Settings first.","info");openSettingsModal();return;}
  const next=!note.locked;
  if(!next){
    if(!state.userPasswordHash)await loadUserPasswordHash();
    const ok=await promptForPassword("Unlock Note","Enter your password to unlock this note.");
    if(!ok)return;
  }
  try{
    await updateDoc(doc(db,"notes",noteId),{locked:next,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(next)state.unlockedNoteIds.delete(noteId);else state.unlockedNoteIds.add(noteId);
    toast(next?"Note locked.":"Note unlocked.","success");
  }catch(e){toast("Could not update lock.","error");}
}
export async function togglePublicShare(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note||!state.currentUser)return;
  if(note.owner!==state.currentUser.uid){toast("Only the owner can manage public sharing.","error");return;}
  const isPublic=Boolean(note.publicShare);
  if(isPublic){
    if(!confirm("Disable public sharing? The link will stop working."))return;
    try{
      if(note.shareId){try{await deleteDoc(doc(db,"publicShares",note.shareId));}catch(err){console.warn(err);}}
      await updateDoc(doc(db,"notes",noteId),{publicShare:false,shareId:null,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
      note.publicShare=false;note.shareId=null;renderNotes();
      toast("Public sharing disabled.","success");
    }catch(e){console.error(e);toast("Could not disable sharing.","error");}
    return;
  }
  const shareId=generateShareId();
  try{
    await setDoc(doc(db,"publicShares",shareId),{noteId,owner:state.currentUser.uid,createdAt:serverTimestamp()});
    await updateDoc(doc(db,"notes",noteId),{publicShare:true,shareId,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    note.publicShare=true;note.shareId=shareId;renderNotes();
    const link=`${window.location.origin}${window.location.pathname}?join=${shareId}`;
    showShareLinkModal(link);
  }catch(e){
    console.error(e);
    try{await deleteDoc(doc(db,"publicShares",shareId));}catch(err){}
    toast("Could not enable sharing.","error");
  }
}
export function openShareModalForNote(noteId){
  const note=state.notes.find(n=>n.id===noteId);
  if(!note){toast("Note not found.","error");return;}
  if(!note.publicShare){toast("Public sharing is off. Enable it from the 3-dot menu.","info");return;}
  if(!note.shareId){
    toast("Generating share link…","info");
    (async()=>{
      try{
        const newId=generateShareId();
        await setDoc(doc(db,"publicShares",newId),{noteId,owner:state.currentUser.uid,createdAt:serverTimestamp()});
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
export function openNoteMenu(noteId,anchorEl){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  state.menuNoteId=noteId;
  const isOwner=note.owner===state.currentUser?.uid;
  const isLocked=Boolean(note.locked);
  const isPublic=Boolean(note.publicShare);
  const hasSchedule=Boolean(note.scheduledDeleteAt);
  noteContextMenu.innerHTML=`
    <div class="context-colors"></div>
    <div class="context-label">Theme</div>
    <div class="context-themes">${NOTE_THEMES.map(([id,name,icon])=>`<button type="button" class="theme-chip ${normalizeTheme(note.theme)===id?"active":""}" data-set-theme="${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i>${name}</button>`).join("")}</div>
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
  top=Math.max(8,Math.min(top,window.innerHeight-mh-8));
  noteContextMenu.style.left=`${left}px`;noteContextMenu.style.top=`${top}px`;
  noteContextMenu.querySelectorAll("[data-set-theme]").forEach(btn=>{
    btn.addEventListener("click",()=>{closeNoteMenu();changeNoteTheme(noteId,btn.dataset.setTheme);});
  });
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
export function closeNoteMenu(){noteContextMenu.classList.add("hidden");state.menuNoteId=null;}
export async function changeNoteColor(noteId,color){
  const note=state.notes.find(n=>n.id===noteId);if(!note||!state.currentUser)return;
  try{await updateDoc(doc(db,"notes",noteId),{color:normalizeColor(color),updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});}
  catch(e){toast("Could not change color.","error");}
}
export async function changeNoteTheme(noteId,theme){
  if(!state.currentUser)return;
  try{
    await updateDoc(doc(db,"notes",noteId),{theme:normalizeTheme(theme),updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
  }catch(e){toast("Could not change theme.","error");}
}
export async function makeCopyOfNote(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note||!state.currentUser)return;
  try{
    await addDoc(collection(db,"notes"),{
      title:note.title?`${note.title} (copy)`:"Copy",
      body:sanitizeHTML(note.body||""),color:note.color||"default",theme:normalizeTheme(note.theme),pinned:false,
      labels:note.labels||[],owner:state.currentUser.uid,ownerName:state.currentUser.displayName||"User",
      ownerPhoto:state.currentUser.photoURL||"",collaborators:[],visibleTo:[state.currentUser.uid],
      fontOwner:state.currentUser.uid,locked:false,deleted:false,removed:false,publicShare:false,shareId:null,
      scheduledDeleteAt:null,scheduleDeleteNotifiedAt:null,
      updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",
      createdAt:serverTimestamp(),updatedAt:serverTimestamp(),clientCreatedAt:Date.now(),clientUpdatedAt:Date.now()
    });
    toast("Note copied to your notes.","success");
  }catch(e){toast("Could not copy note.","error");}
}
export function collectAllLabels(){
  const map=new Map();
  state.notes.forEach(n=>{if(n.deleted||n.removed)return;(n.labels||[]).forEach(l=>{map.set(l,(map.get(l)||0)+1);});});
  return map;
}
export function openLabelModal(noteId){state.labelNoteId=noteId;labelModal.classList.add("open");labelModal.setAttribute("aria-hidden","false");renderLabelList();renderLabelSuggestions();labelInput.value="";setTimeout(()=>labelInput.focus(),50);}
export function closeLabelModal(){labelModal.classList.remove("open");labelModal.setAttribute("aria-hidden","true");state.labelNoteId=null;labelInput.value="";}
export function renderLabelList(){
  const note=state.notes.find(n=>n.id===state.labelNoteId);const labels=note?.labels||[];
  labelList.innerHTML=labels.length
    ?labels.map(l=>`<span class="label-editable">${escapeHTML(l)}<button type="button" data-remove-label="${escapeHTML(l)}" aria-label="Remove label"><i class="fa-solid fa-xmark"></i></button></span>`).join("")
    :`<span style="color:var(--text-muted);font-size:12px">No labels yet.</span>`;
  labelList.querySelectorAll("[data-remove-label]").forEach(btn=>{btn.addEventListener("click",()=>removeLabelFromNote(state.labelNoteId,btn.dataset.removeLabel));});
}
export function renderLabelSuggestions(){
  const note=state.notes.find(n=>n.id===state.labelNoteId);const currentLabels=new Set(note?.labels||[]);
  const suggestions=state.userLabels.filter(l=>!currentLabels.has(l)).sort((a,b)=>a.localeCompare(b));
  if(!suggestions.length){labelSuggestionsWrap.classList.add("hidden");return;}
  labelSuggestionsWrap.classList.remove("hidden");
  labelSuggestions.innerHTML=suggestions.slice(0,20).map(l=>`<button class="label-suggestion" type="button" data-suggest="${escapeHTML(l)}">${escapeHTML(l)}</button>`).join("");
  labelSuggestions.querySelectorAll("[data-suggest]").forEach(btn=>{
    btn.addEventListener("click",()=>{addLabelToNote(state.labelNoteId,btn.dataset.suggest).then(()=>{renderLabelSuggestions();renderLabelList();});});
  });
}
export async function addLabelToNote(noteId,label){
  const note=state.notes.find(n=>n.id===noteId);if(!note||!state.currentUser)return;
  const clean=String(label||"").trim().slice(0,30);if(!clean)return;
  const current=note.labels||[];if(current.includes(clean)){toast("Label already added.","info");return;}
  const next=[...current,clean];
  try{
    await updateDoc(doc(db,"notes",noteId),{labels:next,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    if(!state.userLabels.includes(clean)){
      state.userLabels=[...state.userLabels,clean];
      try{await updateDoc(doc(db,"users",state.currentUser.uid),{labels:state.userLabels});}catch(e){}
    }
    renderLabelList();renderLabelSuggestions();renderDrawerLabels();
  }catch(e){toast("Could not add label.","error");}
}
export async function removeLabelFromNote(noteId,label){
  const note=state.notes.find(n=>n.id===noteId);if(!note||!state.currentUser)return;
  const next=(note.labels||[]).filter(l=>l!==label);
  try{
    await updateDoc(doc(db,"notes",noteId),{labels:next,updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",clientUpdatedAt:Date.now()});
    renderLabelList();renderLabelSuggestions();renderDrawerLabels();
  }catch(e){toast("Could not remove label.","error");}
}
export function renderDrawerLabels(){
  if(!state.currentUser){drawerLabels.innerHTML='<div class="drawer-empty">No labels yet.</div>';return;}
  const counts=new Map();
  state.notes.forEach(n=>{if(n.deleted||n.removed)return;(n.labels||[]).forEach(l=>{counts.set(l,(counts.get(l)||0)+1);});});
  const labels=state.userLabels.slice().sort((a,b)=>a.localeCompare(b));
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
export async function deleteLabelPermanently(label){
  if(!state.currentUser||!label)return;
  if(!confirm(`Delete label "${label}" permanently? It will be removed from all your notes.`))return;
  try{
    const next=state.userLabels.filter(l=>l!==label);
    await updateDoc(doc(db,"users",state.currentUser.uid),{labels:next});
    state.userLabels=next;
    const affected=state.notes.filter(n=>n.owner===state.currentUser.uid&&(n.labels||[]).includes(label));
    for(const n of affected){
      try{await updateDoc(doc(db,"notes",n.id),{labels:(n.labels||[]).filter(l=>l!==label)});}catch(e){}
    }
    if(state.activeLabelFilter===label){state.activeLabelFilter=null;renderNotes();}
    renderDrawerLabels();
    if(labelModal.classList.contains("open")){renderLabelList();renderLabelSuggestions();}
    toast("Label deleted.","success");
  }catch(e){toast("Could not delete label.","error");}
}
export function openDrawer(){drawer.classList.add("open");drawer.setAttribute("aria-hidden","false");drawerOverlay.classList.add("open");updateDrawerCounts();}
export function closeDrawer(){drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true");drawerOverlay.classList.remove("open");}
export function setLabelFilter(label){state.activeLabelFilter=label||null;state.specialFilter=null;renderNotes();window.scrollTo({top:0,behavior:"smooth"});}
export function clearAllFilters(){state.activeLabelFilter=null;state.specialFilter=null;renderNotes();}
export function openRecycleModal(){recycleModal.classList.add("open");recycleModal.setAttribute("aria-hidden","false");renderRecycleList();}
export function closeRecycleModal(){recycleModal.classList.remove("open");recycleModal.setAttribute("aria-hidden","true");}
export function renderRecycleList(){
  const deleted=state.notes.filter(n=>n.deleted).sort((a,b)=>timeMs(b.deletedAt)-timeMs(a.deletedAt));
  if(!deleted.length){recycleList.innerHTML='<div class="recycle-empty"><i class="fa-solid fa-trash-can" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>Recycle bin is empty.</div>';return;}
  recycleList.innerHTML=deleted.map(n=>{
    const age=daysAgo(n.deletedAt);const remaining=Math.max(0,RECYCLE_DAYS-age);
    const isOwner=n.owner===state.currentUser?.uid;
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
export function openRemovedModal(){removedModal.classList.add("open");removedModal.setAttribute("aria-hidden","false");renderRemovedList();}
export function closeRemovedModal(){removedModal.classList.remove("open");removedModal.setAttribute("aria-hidden","true");}
export function renderRemovedList(){
  const removed=state.notes.filter(n=>n.removed&&!n.deleted).sort((a,b)=>timeMs(b.removedAt)-timeMs(a.removedAt));
  if(!removed.length){removedList.innerHTML='<div class="recycle-empty"><i class="fa-solid fa-box-archive" style="font-size:28px;opacity:.4;display:block;margin-bottom:10px"></i>No removed notes.</div>';return;}
  removedList.innerHTML=removed.map(n=>{
    const age=daysAgo(n.removedAt);const isOwner=n.owner===state.currentUser?.uid;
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
