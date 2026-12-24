import { $, googleSigninBtn, themeToggle, settingsBtn, shortcutsBtn, notificationsBtn, notificationsFab, drawerBtn, drawer, drawerOverlay, drawerCloseBtn, drawerRecycleBtn, drawerRemovedBtn, drawerProtectedBtn, drawerRemindersBtn, userMenuBtn, userMenu, signoutBtn, searchInput, notesGrid, emptyCreateBtn, clearSearchBtn, clearFilterBtn, composerCollapsed, composerExpanded, composerTitle, composerBody, composerColorBtn, composerCloseBtn, composerSaveBtn, composerPalette, composerHideBtn, editorModal, editorTitle, editorBody, editorPinBtn, editorCloseBtn, editorDeleteBtn, editorDoneBtn, editorHideBtn, editorCopyAllBtn, editorUndoBtn, editorRedoBtn, settingsModal, settingsCloseBtn, fontFileInput, importFontBtn, resetFontBtn, settingsPasswordConfirm, settingsPasswordAnswer, setPasswordBtn, removePasswordBtn, forgotPasswordBtn, settingsCollabPolicy, shortcutsModal, shortcutsCloseBtn, collabModal, collabCloseBtn, collabLeaveBtn, labelModal, labelCloseBtn, labelInput, labelAddBtn, recycleModal, recycleCloseBtn, removedModal, removedCloseBtn, passwordModal, passwordCloseBtn, passwordInput, passwordSubmitBtn, passwordCancelBtn, shareModal, shareCloseBtn, shareLinkInput, shareCopyBtn, noteContextMenu, highlightPicker, undoBtn, subtitleModal, subtitleCloseBtn, subtitleWordsSelect, reminderModal, reminderCloseBtn, remindSingleSaveBtn, remindSingleClearBtn, weeklySaveBtn, notificationsModal, notificationsCloseBtn, notifMarkAllReadBtn, notifClearAllBtn, scheduleDeleteModal, scheduleDeleteCloseBtn, scheduleDeleteConfirmBtn, scheduleDeleteCancelBtn, scheduleDeleteCloseFooter, PASSWORD_PATTERN, toast, decodePwd, applyTheme, state } from "./core.js";
import { closeShareModal, renderNotes, togglePinActiveNote, deleteNoteById, undoLastAction, openShareModalForNote, openNoteMenu, closeNoteMenu, closeLabelModal, addLabelToNote, openDrawer, closeDrawer, clearAllFilters, openRecycleModal, closeRecycleModal, openRemovedModal, closeRemovedModal } from "./notes.js";
import { decorateEditable, scheduleDecoration, unwrapMaskAtCursor, handlePasteEvent, wrapPasswordInEditable, wrapSelectionAsPassword, expandComposer, collapseComposer, saveComposer, scheduleHistory, undoEdit, redoEdit, openEditor, closeEditor, maybeApplyPendingOnBlur, scheduleEditorSave, saveActiveNote, execFormat, toggleHighlight, updateToolbarStates, openHighlightPicker, closeHighlightPicker } from "./editor.js";
import { signInWithGoogle, handleSignOut, updateCollabStatusBadge, importFontFile, resetFont, handleCollabPolicyChange, handleSetPassword, handleRemovePassword, handleForgotPassword, closePasswordModal, submitPasswordPrompt, closeCollabModal, leaveNote, openNotificationsModal, closeNotificationsModal, markAllNotificationsRead, clearAllNotifications, openReminderModal, closeReminderModal, saveSingleReminder, clearSingleReminder, saveWeeklyReminders, renderReminderBanner, closeScheduleDeleteModal, confirmScheduleDelete, cancelScheduleDelete, closeSubtitleModal, renderSubtitleView, openSettingsModal, closeSettingsModal, openShortcutsModal, closeShortcutsModal } from "./features.js";

let passwordCheckTimer=null;
let composerPasswordTimer=null;
let passwordPromptShownFor=new Set();
let lastRangeEditable=null;

document.addEventListener("selectionchange",()=>{
  const sel=window.getSelection();
  if(sel&&sel.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    if(state.lastFocusedEditable&&state.lastFocusedEditable.contains(range.commonAncestorContainer)){
      state.lastNonCollapsedRange=range.cloneRange();
      lastRangeEditable=state.lastFocusedEditable;
    }
  }
});
document.addEventListener('click',(e)=>{
  const link=e.target.closest('.auto-link');
  if(!link)return;
  if(!link.closest('.editor-body, .composer-body, .note-preview'))return;
  e.preventDefault();e.stopPropagation();
  const href=link.getAttribute('href');
  if(href&&/^https?:\/\//i.test(href))window.open(href,'_blank','noopener,noreferrer');
},true);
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
window.addEventListener("resize",()=>{if(state.currentUser)updateCollabStatusBadge();});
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
drawerProtectedBtn.addEventListener("click",()=>{closeDrawer();state.specialFilter="protected";state.activeLabelFilter=null;renderNotes();window.scrollTo({top:0,behavior:"smooth"});});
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
notificationsFab.addEventListener("click",openNotificationsModal);
notificationsCloseBtn.addEventListener("click",closeNotificationsModal);
notificationsModal.addEventListener("click",e=>{if(e.target===notificationsModal)closeNotificationsModal();});
notifMarkAllReadBtn.addEventListener("click",markAllNotificationsRead);
notifClearAllBtn.addEventListener("click",clearAllNotifications);
/* NEW: Schedule delete listeners */
scheduleDeleteCloseBtn.addEventListener("click",closeScheduleDeleteModal);
scheduleDeleteCloseFooter.addEventListener("click",closeScheduleDeleteModal);
scheduleDeleteModal.addEventListener("click",e=>{if(e.target===scheduleDeleteModal)closeScheduleDeleteModal();});
scheduleDeleteConfirmBtn.addEventListener("click",confirmScheduleDelete);
scheduleDeleteCancelBtn.addEventListener("click",()=>{if(state.scheduleDeleteNoteId)cancelScheduleDelete(state.scheduleDeleteNoteId);});
userMenuBtn.addEventListener("click",e=>{e.stopPropagation();userMenu.classList.toggle("hidden");});
document.addEventListener("click",e=>{
  if(!userMenu.contains(e.target)&&!userMenuBtn.contains(e.target))userMenu.classList.add("hidden");
  if(!composerPalette.contains(e.target)&&!composerColorBtn.contains(e.target))composerPalette.classList.add("hidden");
  if(!noteContextMenu.contains(e.target)&&!e.target.closest("[data-menu-btn]"))closeNoteMenu();
  if(!highlightPicker.contains(e.target)&&!e.target.closest(".hl-trigger"))closeHighlightPicker();
});
searchInput.addEventListener("input",renderNotes);
clearSearchBtn.addEventListener("click",()=>{searchInput.value="";state.activeLabelFilter=null;state.specialFilter=null;renderNotes();searchInput.focus();});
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
composerBody.addEventListener("focusin",()=>{state.lastFocusedEditable=composerBody;updateToolbarStates();});
composerBody.addEventListener("input",()=>{
  clearTimeout(composerPasswordTimer);
  composerPasswordTimer=setTimeout(()=>{
    if(state.composerPasswordPrompted)return;
    if(composerBody.querySelector(".pwd-mask"))return;
    const text=composerBody.textContent||"";
    if(PASSWORD_PATTERN.test(text)){
      state.composerPasswordPrompted=true;
      if(confirm("We noticed a password in your note. Hide it from random viewers?\n\nTip: you can also select text and press Ctrl+Q to hide anything.")){
        if(wrapPasswordInEditable(composerBody))toast("Password hidden. Tap to reveal.","success");
      }
    }
  },1500);
  clearTimeout(state.decoratorTimer);
  state.decoratorTimer=setTimeout(()=>{state.decoratorTimer=null;decorateEditable(composerBody);},900);
});
composerHideBtn.addEventListener("mousedown",e=>{
  e.preventDefault();
  const sel=window.getSelection();
  if(sel&&sel.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    if(composerBody.contains(range.commonAncestorContainer)){state.lastNonCollapsedRange=range.cloneRange();lastRangeEditable=composerBody;}
  }
});
composerHideBtn.addEventListener("click",()=>{
  if(!state.lastNonCollapsedRange||!lastRangeEditable){toast("Select text first.","info");return;}
  state.lastFocusedEditable=lastRangeEditable;
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(state.lastNonCollapsedRange);
  wrapSelectionAsPassword();
});
editorBody.addEventListener("paste",handlePasteEvent);
editorBody.addEventListener("focusin",()=>{state.lastFocusedEditable=editorBody;updateToolbarStates();});
editorTitle.addEventListener("input",()=>{scheduleEditorSave();scheduleHistory();});
editorBody.addEventListener("input",()=>{
  scheduleEditorSave();scheduleHistory();scheduleDecoration();
  clearTimeout(passwordCheckTimer);
  passwordCheckTimer=setTimeout(()=>{
    if(!state.activeNoteId)return;
    if(passwordPromptShownFor.has(state.activeNoteId))return;
    if(editorBody.querySelector(".pwd-mask"))return;
    const text=editorBody.textContent||"";
    if(PASSWORD_PATTERN.test(text)){
      passwordPromptShownFor.add(state.activeNoteId);
      if(confirm("We noticed a password in your note. Hide it from random viewers?\n\nTip: you can also select text and press Ctrl+Q to hide anything.")){
        if(wrapPasswordInEditable(editorBody)){scheduleEditorSave();toast("Password hidden. Tap to reveal.","success");}
      }
    }
  },1500);
});
editorTitle.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();editorBody.focus();}});
editorPinBtn.addEventListener("click",togglePinActiveNote);
editorDeleteBtn.addEventListener("click",()=>{if(state.activeNoteId)deleteNoteById(state.activeNoteId);});
editorCloseBtn.addEventListener("click",()=>closeEditor());
editorDoneBtn.addEventListener("click",()=>closeEditor());
editorBody.addEventListener("blur",maybeApplyPendingOnBlur);
editorTitle.addEventListener("blur",maybeApplyPendingOnBlur);
editorHideBtn.addEventListener("mousedown",e=>{
  e.preventDefault();
  const sel=window.getSelection();
  if(sel&&sel.rangeCount&&!sel.isCollapsed){
    const range=sel.getRangeAt(0);
    if(editorBody.contains(range.commonAncestorContainer)){state.lastNonCollapsedRange=range.cloneRange();lastRangeEditable=editorBody;}
  }
});
editorHideBtn.addEventListener("click",()=>{
  if(!state.lastNonCollapsedRange||!lastRangeEditable){toast("Select text first.","info");return;}
  state.lastFocusedEditable=lastRangeEditable;
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(state.lastNonCollapsedRange);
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
labelAddBtn.addEventListener("click",()=>{if(!state.labelNoteId)return;addLabelToNote(state.labelNoteId,labelInput.value).then(()=>{labelInput.value="";labelInput.focus();});});
labelInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(state.labelNoteId)addLabelToNote(state.labelNoteId,labelInput.value).then(()=>{labelInput.value="";labelInput.focus();});}});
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
  if(state.lastFocusedEditable&&state.lastFocusedEditable.contains(document.activeElement))updateToolbarStates();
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
    if(state.lastFocusedEditable&&state.lastFocusedEditable.contains(document.activeElement)){
      e.preventDefault();execFormat(key==="b"?"bold":key==="i"?"italic":"underline");return;
    }
  }
  if(e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&(e.key==="q"||e.key==="Q")){
    if(state.lastFocusedEditable&&state.lastFocusedEditable.contains(document.activeElement)){
      e.preventDefault();wrapSelectionAsPassword();return;
    }
  }
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&!e.altKey&&(e.key==="q"||e.key==="Q")){
    if(state.lastFocusedEditable&&state.lastFocusedEditable.contains(document.activeElement)){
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
  if(document.hidden&&state.activeNoteId&&state.editorDirty){clearTimeout(state.saveTimer);state.saveTimer=null;saveActiveNote();}
  if(!document.hidden){renderReminderBanner();}
});

/* Tab inserts indentation inside note bodies (Shift+Tab still moves focus) */
[composerBody,editorBody].forEach(el=>el.addEventListener("keydown",e=>{
  if(e.key!=="Tab"||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();document.execCommand("insertText",false,"\t");
}));

/* Version details (header button on desktop, 3-dot menu on phones) */
const versionModal=$("version-modal"),mobileMoreBtn=$("mobile-more-btn"),mobileMoreMenu=$("mobile-more-menu");
function setVersionModal(open){
  mobileMoreMenu.classList.add("hidden");
  versionModal.classList.toggle("open",open);
  versionModal.setAttribute("aria-hidden",String(!open));
}
$("version-btn").addEventListener("click",()=>setVersionModal(true));
$("mobile-version-btn").addEventListener("click",()=>setVersionModal(true));
$("version-close-btn").addEventListener("click",()=>setVersionModal(false));
versionModal.addEventListener("click",e=>{if(e.target===versionModal)setVersionModal(false);});
mobileMoreBtn.addEventListener("click",e=>{e.stopPropagation();userMenu.classList.add("hidden");mobileMoreMenu.classList.toggle("hidden");});
document.addEventListener("click",e=>{if(!mobileMoreMenu.contains(e.target)&&!mobileMoreBtn.contains(e.target))mobileMoreMenu.classList.add("hidden");});
userMenuBtn.addEventListener("click",()=>mobileMoreMenu.classList.add("hidden"));
document.addEventListener("keydown",e=>{if(e.key==="Escape")setVersionModal(false);});
