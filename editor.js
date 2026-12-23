import { collection, addDoc, updateDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";
import { db, composerCollapsed, composerExpanded, composerTitle, composerBody, composerSaveBtn, composerPalette, editorModal, editorPanel, editorTitle, editorBody, editorPalette, editorPinBtn, editorDeleteBtn, editorUndoBtn, editorRedoBtn, editorMeta, noteContextMenu, highlightPicker, COLORS, HIGHLIGHT_COLORS, ALLOWED_HIGHLIGHT_HEX, ALLOWED_TAGS, DANGEROUS_TAGS, PASSWORD_PATTERN, HEX_PATTERN, escapeHTML, avatarHTML, timeAgo, normalizeColor, rgbToHex, toast, setSaveStatus, encodePwd, decodePwd, state } from "./core.js";
import { loadUserPasswordHash, getActiveCollaborators, applyFont, promptForPassword } from "./features.js";
import { closeNoteMenu, changeNoteColor } from "./notes.js";

let currentEditorColor="default";
let currentComposerColor="default";
let isSavingActiveNote=false;
let saveQueued=false;
let lastLocalEditAt=0;
let lastHighlightColor="#ffe066";
let historyTimer=null;

export const pwdMaskHandlersAttached=new WeakSet();
export function getCaretCharOffset(container){
  const sel=window.getSelection();
  if(!sel||!sel.rangeCount)return -1;
  const range=sel.getRangeAt(0);
  if(!container.contains(range.startContainer))return -1;
  const pre=range.cloneRange();
  pre.selectNodeContents(container);
  pre.setEnd(range.startContainer,range.startOffset);
  return pre.toString().length;
}
export function setCaretCharOffset(container,offset){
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
export function refreshHexCodeStyles(root){
  if(!root)return;
  root.querySelectorAll('.hex-code').forEach(span=>{
    const text=(span.textContent||'').trim();
    if(HEX_PATTERN.test(text)){
      span.style.setProperty('--hex-color',text);
      span.setAttribute('data-hex',text);
    }
  });
}
export function wrapHexCodesAndLinks(root){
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
export function decorateEditable(el){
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
export function scheduleDecoration(){
  clearTimeout(state.decoratorTimer);
  state.decoratorTimer=setTimeout(()=>{state.decoratorTimer=null;if(!state.activeNoteId)return;decorateEditable(editorBody);refreshHexCodeStyles(editorBody);},900);
}
export function buildPwdMaskElement(doc,pwd){
  const mask=doc.createElement("span");
  mask.className="pwd-mask";mask.setAttribute("contenteditable","false");
  mask.setAttribute("data-visible","false");mask.setAttribute("data-pwd",encodePwd(pwd));
  mask.title="Tap to reveal/hide. Long-press or right-click to restore as plain text.";
  const display=doc.createElement("span");display.className="pwd-display";
  display.textContent="•".repeat(Math.min(pwd.length||6,16));
  mask.appendChild(display);return mask;
}
export function togglePwdMask(mask){
  const visible=mask.dataset.visible==="true";
  const pwd=decodePwd(mask.dataset.pwd||"");
  const display=mask.querySelector(".pwd-display");
  if(!display)return;
  if(visible){display.textContent="•".repeat(Math.min(pwd.length||6,16));mask.dataset.visible="false";}
  else{display.textContent=pwd;mask.dataset.visible="true";}
}
export function handlePwdMaskClick(e){togglePwdMask(e.currentTarget);}
export function restoreMaskToPlain(mask){
  const pwd=decodePwd(mask.dataset.pwd||"");
  if(!pwd)return false;
  const parent=mask.parentNode;if(!parent)return false;
  parent.replaceChild(document.createTextNode(pwd),mask);return true;
}
export function promptRestoreMask(mask){
  if(!decodePwd(mask.dataset.pwd||""))return;
  if(!confirm("Restore this hidden text to normal?"))return;
  if(restoreMaskToPlain(mask)){if(state.activeNoteId){state.editorDirty=true;scheduleEditorSave();}toast("Restored to plain text.","success");}
}
export function attachPwdMaskHandlersTo(mask){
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
export function attachPwdMaskHandlers(container){container.querySelectorAll(".pwd-mask").forEach(attachPwdMaskHandlersTo);}
export function unwrapMaskAtCursor(){
  if(!state.lastFocusedEditable){toast("Place cursor on hidden text first.","info");return;}
  const sel=window.getSelection();
  if(!sel||!sel.rangeCount){toast("Place cursor on hidden text first.","info");return;}
  const range=sel.getRangeAt(0);
  let node=range.startContainer;if(node.nodeType===3)node=node.parentElement;
  let mask=node&&node.closest?node.closest(".pwd-mask"):null;
  if(!mask){const masks=state.lastFocusedEditable.querySelectorAll(".pwd-mask");for(const m of masks){if(range.intersectsNode(m)){mask=m;break;}}}
  if(!mask){toast("No hidden text at cursor.","info");return;}
  if(restoreMaskToPlain(mask)){if(state.activeNoteId){state.editorDirty=true;scheduleEditorSave();}toast("Hidden text restored to normal.","success");}
  else toast("Could not restore.","error");
}
export function handlePasteEvent(e){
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
  if(state.activeNoteId){scheduleEditorSave();scheduleDecoration();}
}
export function sanitizeHTML(html){
  if(!html)return"";
  const parsed=new DOMParser().parseFromString(`<div>${html}</div>`,"text/html");
  const root=parsed.body.firstElementChild;if(!root)return"";
  sanitizeNode(root);return root.innerHTML;
}
export function sanitizeNode(node){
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
export function sanitizeHighlightStyle(style){
  const temp=document.createElement("span");temp.setAttribute("style",style);
  const bg=temp.style.backgroundColor;if(!bg)return"";
  const hex=rgbToHex(bg);
  if(hex&&ALLOWED_HIGHLIGHT_HEX.has(hex))return`background-color: ${hex};`;return"";
}
export function stripHTML(html){if(!html)return"";const temp=document.createElement("div");temp.innerHTML=sanitizeHTML(html);return temp.textContent||"";}
export function wrapPasswordInEditable(editable){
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
export function wrapSelectionAsPassword(){
  const editable=state.lastFocusedEditable;if(!editable){toast("Select text first.","info");return;}
  const sel=window.getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed){toast("Select text first.","info");return;}
  const range=sel.getRangeAt(0);if(!editable.contains(range.commonAncestorContainer)){toast("Select text first.","info");return;}
  const text=range.toString();if(!text.trim()){toast("Select text first.","info");return;}
  try{
    range.deleteContents();const mask=buildPwdMaskElement(document,text);
    range.insertNode(mask);attachPwdMaskHandlersTo(mask);
    const nr=document.createRange();nr.setStartAfter(mask);nr.collapse(true);
    sel.removeAllRanges();sel.addRange(nr);state.lastNonCollapsedRange=null;
    if(state.activeNoteId){state.editorDirty=true;scheduleEditorSave();}
    toast("Hidden. Tap to reveal. Long-press to restore.","success");
  }catch(e){console.error(e);toast("Could not hide selection.","error");}
}
export function expandComposer(){
  composerCollapsed.classList.add("hidden");composerExpanded.classList.remove("hidden");
  setComposerColor(currentComposerColor);
  if(state.currentUser)applyFont(composerExpanded,state.currentUser.uid);
  state.lastFocusedEditable=composerBody;composerBody.focus();
}
export function collapseComposer({reset=true}={}){
  if(reset){composerTitle.value="";composerBody.innerHTML="";setComposerColor("default");state.composerPasswordPrompted=false;}
  composerExpanded.classList.add("hidden");composerCollapsed.classList.remove("hidden");
  composerPalette.classList.add("hidden");
  if(state.lastFocusedEditable===composerBody)state.lastFocusedEditable=null;
}
export async function saveComposer(){
  if(!state.currentUser)return;
  const title=composerTitle.value.trim();const body=sanitizeHTML(composerBody.innerHTML);
  const plain=stripHTML(body).replace(/\s+/g," ").trim();
  if(!title&&!plain){toast("Write something first.","info");composerTitle.focus();return;}
  const orig=composerSaveBtn.innerHTML;composerSaveBtn.disabled=true;
  composerSaveBtn.innerHTML='<i class="fa-solid fa-circle-notch fa-spin"></i> Saving';
  try{
    await addDoc(collection(db,"notes"),{
      title,body,color:currentComposerColor,pinned:false,labels:[],
      owner:state.currentUser.uid,ownerName:state.currentUser.displayName||"User",ownerPhoto:state.currentUser.photoURL||"",
      collaborators:[],visibleTo:[state.currentUser.uid],fontOwner:state.currentUser.uid,
      locked:false,deleted:false,removed:false,publicShare:false,shareId:null,
      scheduledDeleteAt:null,scheduleDeleteNotifiedAt:null,
      updatedBy:state.currentUser.uid,updatedByName:state.currentUser.displayName||"User",updatedByPhoto:state.currentUser.photoURL||"",
      createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
      clientCreatedAt:Date.now(),clientUpdatedAt:Date.now()
    });
    toast("Note added.","success");collapseComposer({reset:true});
  }catch(e){toast("Could not create note.","error");}
  finally{composerSaveBtn.disabled=false;composerSaveBtn.innerHTML=orig;}
}
export function applyEditorFont(){
  if(!state.activeNoteId||!state.activeNote)return;
  const f=state.fontCache[state.activeNote.owner];
  const fam=f&&f.family?`'${f.family}', var(--default-font)`:"";
  editorTitle.style.fontFamily=fam;editorBody.style.fontFamily=fam;
}
export function getEditorSnapshot(){return {title:editorTitle.value,body:editorBody.innerHTML};}
export function pushHistory(){
  const snap=getEditorSnapshot();const last=state.editorUndoStack[state.editorUndoStack.length-1];
  if(last&&last.title===snap.title&&last.body===snap.body)return;
  state.editorUndoStack.push(snap);if(state.editorUndoStack.length>100)state.editorUndoStack.shift();
  state.editorRedoStack=[];updateUndoRedoButtons();
}
export function scheduleHistory(){clearTimeout(historyTimer);historyTimer=setTimeout(()=>{historyTimer=null;pushHistory();},500);}
export function applyHistorySnapshot(snap){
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
export function undoEdit(){
  if(state.editorUndoStack.length<=1)return;
  state.editorRedoStack.push(state.editorUndoStack.pop());
  applyHistorySnapshot(state.editorUndoStack[state.editorUndoStack.length-1]);
  updateUndoRedoButtons();
}
export function redoEdit(){
  if(state.editorRedoStack.length===0)return;
  const snap=state.editorRedoStack.pop();state.editorUndoStack.push(snap);
  applyHistorySnapshot(snap);updateUndoRedoButtons();
}
export function updateUndoRedoButtons(){
  if(editorUndoBtn)editorUndoBtn.disabled=state.editorUndoStack.length<=1;
  if(editorRedoBtn)editorRedoBtn.disabled=state.editorRedoStack.length===0;
}
export async function openEditor(noteId){
  const note=state.notes.find(n=>n.id===noteId);if(!note)return;
  if(note.locked){
    if(note.owner!==state.currentUser.uid){toast("This note is locked by its owner.","info");return;}
    if(!state.unlockedNoteIds.has(noteId)){
      if(!state.userPasswordHash)await loadUserPasswordHash();
      if(!state.userPasswordHash){toast("Set a password in Settings first.","info");return;}
      const ok=await promptForPassword("Unlock Note","Enter your password to open this note.");
      if(!ok)return;state.unlockedNoteIds.add(noteId);
    }
  }
  state.activeNoteId=noteId;state.activeNote={...note};state.editorDirty=false;
  state.pendingRemoteNote=null;state.activeNoteMissingAt=null;
  clearTimeout(state.pendingRemoteApplyTimer);state.pendingRemoteApplyTimer=null;
  clearTimeout(state.decoratorTimer);state.decoratorTimer=null;
  editorTitle.value=note.title||"";
  editorBody.innerHTML=sanitizeHTML(note.body||"");
  attachPwdMaskHandlers(editorBody);
  wrapHexCodesAndLinks(editorBody);refreshHexCodeStyles(editorBody);
  setEditorColor(note.color);
  editorPinBtn.classList.toggle("active",Boolean(note.pinned));
  editorDeleteBtn.classList.toggle("hidden",note.owner!==state.currentUser?.uid);
  updateEditorMeta(note);setSaveStatus("");applyEditorFont();
  state.editorUndoStack=[getEditorSnapshot()];state.editorRedoStack=[];updateUndoRedoButtons();
  editorModal.classList.add("open");editorModal.setAttribute("aria-hidden","false");
  document.body.classList.add("modal-open");state.lastFocusedEditable=editorBody;
  if(!("ontouchstart" in window)){
    setTimeout(()=>{
      editorBody.focus();const r=document.createRange();
      r.selectNodeContents(editorBody);r.collapse(false);
      const s=window.getSelection();s.removeAllRanges();s.addRange(r);
    },60);
  }
}
export async function closeEditor({save=true}={}){
  clearTimeout(state.pendingRemoteApplyTimer);state.pendingRemoteApplyTimer=null;
  clearTimeout(state.decoratorTimer);state.decoratorTimer=null;
  clearTimeout(historyTimer);historyTimer=null;
  if(save&&state.activeNoteId&&state.editorDirty){clearTimeout(state.saveTimer);state.saveTimer=null;await saveActiveNote();}
  state.activeNoteId=null;state.activeNote=null;state.pendingRemoteNote=null;state.activeNoteMissingAt=null;
  state.editorDirty=false;state.editorUndoStack=[];state.editorRedoStack=[];updateUndoRedoButtons();
  editorModal.classList.remove("open");editorModal.setAttribute("aria-hidden","true");
  document.body.classList.remove("modal-open");
  editorBody.innerHTML="";editorTitle.value="";
  editorTitle.style.fontFamily="";editorBody.style.fontFamily="";setSaveStatus("");
  if(state.lastFocusedEditable===editorBody)state.lastFocusedEditable=null;
}
export function updateEditorMeta(note){
  if(!note)return;
  const createdBy=note.ownerName||"Someone";const editedBy=note.updatedByName||createdBy;
  const editedPhoto=note.updatedByPhoto||note.ownerPhoto;
  const time=timeAgo(note.updatedAt||note.clientUpdatedAt);
  const collabs=note.collaborators||[];const activeNow=getActiveCollaborators();
  const noteActiveCollabs=collabs.filter(uid=>activeNow.has(uid));
  const onlineAvatars=noteActiveCollabs.slice(0,3).map(uid=>{
    const u=state.allUsers.find(x=>x.uid===uid);return u?avatarHTML(u.photoURL,u.displayName,"xs"):"";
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
export function applyNoteToEditor(note){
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
  state.activeNote={...note};state.pendingRemoteNote=null;
  if(bodyHadFocus){
    try{editorBody.focus();}catch(e){}
    if(caretOffset>=0)setCaretCharOffset(editorBody,caretOffset);
  }else if(titleHadFocus){
    try{editorTitle.focus();}catch(e){}
    if(titleSelStart>=0){try{const maxLen=editorTitle.value.length;editorTitle.setSelectionRange(Math.min(titleSelStart,maxLen),Math.min(titleSelEnd,maxLen));}catch(e){}}
  }
}
export function noteMatchesEditor(note){
  const nt=(note.title||"").trim();const et=editorTitle.value.trim();
  const nb=sanitizeHTML(note.body||"");const eb=sanitizeHTML(editorBody.innerHTML);
  return nt===et&&nb===eb&&normalizeColor(note.color)===currentEditorColor&&Boolean(note.pinned)===editorPinBtn.classList.contains("active");
}
export function scheduleRemoteApply(){
  clearTimeout(state.pendingRemoteApplyTimer);
  const elapsed=Date.now()-lastLocalEditAt;
  const delay=Math.max(0,800-elapsed)+150;
  state.pendingRemoteApplyTimer=setTimeout(()=>{
    state.pendingRemoteApplyTimer=null;
    if(!state.pendingRemoteNote||!state.activeNoteId)return;
    if(Date.now()-lastLocalEditAt<700){scheduleRemoteApply();return;}
    applyNoteToEditor(state.pendingRemoteNote);
  },delay);
}
export function handleActiveNoteRemoteUpdate(){
  if(!state.activeNoteId)return;
  const note=state.notes.find(n=>n.id===state.activeNoteId);
  if(!note||note.deleted||note.removed){
    if(!state.activeNoteMissingAt){
      state.activeNoteMissingAt=Date.now();
      setTimeout(()=>{
        if(!state.activeNoteId)return;
        const still=state.notes.find(n=>n.id===state.activeNoteId);
        if(!still||still.deleted||still.removed){toast("This note was deleted.","info");closeEditor({save:false});}
        state.activeNoteMissingAt=null;
      },3000);
    }
    return;
  }
  state.activeNoteMissingAt=null;state.activeNote={...note};
  if(noteMatchesEditor(note)){state.pendingRemoteNote=null;clearTimeout(state.pendingRemoteApplyTimer);state.pendingRemoteApplyTimer=null;return;}
  const sinceEdit=Date.now()-lastLocalEditAt;
  const saveInProgress=isSavingActiveNote||state.saveTimer!==null;
  if(!saveInProgress&&sinceEdit>800){
    state.pendingRemoteNote=null;clearTimeout(state.pendingRemoteApplyTimer);state.pendingRemoteApplyTimer=null;
    applyNoteToEditor(note);return;
  }
  state.pendingRemoteNote=note;scheduleRemoteApply();
}
export function maybeApplyPendingOnBlur(){
  if(!state.pendingRemoteNote||!state.activeNoteId)return;
  if(!editorModal.classList.contains("open"))return;
  if(state.editorDirty)return;
  if(Date.now()-lastLocalEditAt<800)return;
  setTimeout(()=>{
    if(!editorModal.classList.contains("open"))return;
    if(document.activeElement===editorTitle)return;
    if(editorBody.contains(document.activeElement))return;
    if(state.editorDirty)return;
    if(state.pendingRemoteNote)applyNoteToEditor(state.pendingRemoteNote);
  },150);
}
export function scheduleEditorSave(){
  if(!state.activeNoteId)return;
  state.editorDirty=true;lastLocalEditAt=Date.now();
  if(isSavingActiveNote){saveQueued=true;return;}
  clearTimeout(state.saveTimer);setSaveStatus("Unsaved changes");
  state.saveTimer=setTimeout(async()=>{state.saveTimer=null;await saveActiveNote();},400);
}
export async function saveActiveNote(force=false){
  if(!state.activeNoteId||!state.currentUser||isSavingActiveNote)return;
  if(!state.editorDirty&&!force)return;
  isSavingActiveNote=true;saveQueued=false;setSaveStatus("Saving…");
  try{
    await updateDoc(doc(db,"notes",state.activeNoteId),{
      title:editorTitle.value.trim(),
      body:sanitizeHTML(editorBody.innerHTML),
      color:currentEditorColor,
      pinned:editorPinBtn.classList.contains("active"),
      updatedAt:serverTimestamp(),updatedBy:state.currentUser.uid,
      updatedByName:state.currentUser.displayName||"User",
      updatedByPhoto:state.currentUser.photoURL||"",
      clientUpdatedAt:Date.now()
    });
    state.editorDirty=false;setSaveStatus("Saved");
  }catch(e){
    setSaveStatus("Error saving",true);toast("Could not save changes.","error");
  }finally{
    isSavingActiveNote=false;
    if(saveQueued){saveQueued=false;scheduleEditorSave();}
  }
}
export function setEditorColor(color){currentEditorColor=normalizeColor(color);editorPanel.dataset.color=currentEditorColor;updatePaletteSelection(editorPalette,currentEditorColor);}
export function setComposerColor(color){currentComposerColor=normalizeColor(color);composerExpanded.dataset.color=currentComposerColor;updatePaletteSelection(composerPalette,currentComposerColor);}
export function buildPalette(container){
  container.innerHTML="";
  COLORS.forEach(color=>{
    const btn=document.createElement("button");
    btn.type="button";btn.className="color-dot";btn.dataset.color=color.name;
    btn.title=color.label;btn.setAttribute("aria-label",color.label);
    btn.innerHTML='<i class="fa-solid fa-check"></i>';
    btn.addEventListener("click",()=>{
      if(container===composerPalette)setComposerColor(color.name);
      else if(container===editorPalette){setEditorColor(color.name);scheduleEditorSave();}
      else if(container===noteContextMenu.querySelector(".context-colors")){changeNoteColor(state.menuNoteId,color.name);closeNoteMenu();}
    });
    container.appendChild(btn);
  });
}
export function updatePaletteSelection(container,color){container.querySelectorAll(".color-dot").forEach(b=>b.classList.toggle("selected",b.dataset.color===color));}
export function execFormat(cmd){
  if(!state.lastFocusedEditable)return;
  const editable=state.lastFocusedEditable;const sel=window.getSelection();
  let savedRange=null;
  if(sel&&sel.rangeCount>0){
    const r=sel.getRangeAt(0);
    if(editable.contains(r.commonAncestorContainer)||editable===r.commonAncestorContainer)savedRange=r.cloneRange();
  }
  editable.focus();
  if(savedRange&&sel){sel.removeAllRanges();sel.addRange(savedRange);}
  try{document.execCommand("styleWithCSS",false,false);document.execCommand(cmd,false,null);}catch(e){console.warn(e);}
  updateToolbarStates();setTimeout(updateToolbarStates,20);
  if(state.activeNoteId)scheduleEditorSave();
}
export function getSelectionBgColor(){
  const sel=window.getSelection();if(!sel||!sel.rangeCount)return null;
  let node=sel.getRangeAt(0).startContainer;
  if(node.nodeType===Node.TEXT_NODE)node=node.parentElement;
  const stop=state.lastFocusedEditable||document.body;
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
export function applyHighlightColor(hex){
  if(!state.lastFocusedEditable)return;
  const editable=state.lastFocusedEditable;editable.focus();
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
  updateToolbarStates();if(state.activeNoteId)scheduleEditorSave();
}
export function removeHighlightInSelection(){
  if(!state.lastFocusedEditable)return;
  const editable=state.lastFocusedEditable;editable.focus();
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
  updateToolbarStates();if(state.activeNoteId)scheduleEditorSave();
}
export function toggleHighlight(){
  if(!state.lastFocusedEditable)return;
  state.lastFocusedEditable.focus();
  const sel=window.getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed)return;
  if(!state.lastFocusedEditable.contains(sel.getRangeAt(0).commonAncestorContainer))return;
  if(getSelectionBgColor())removeHighlightInSelection();else applyHighlightColor(lastHighlightColor);
}
export function updateToolbarStates(){
  if(!state.lastFocusedEditable)return;
  const scope=state.lastFocusedEditable===composerBody?composerExpanded:editorPanel;
  scope.querySelectorAll(".format-btn[data-format]").forEach(btn=>{
    const f=btn.dataset.format;if(!f)return;
    let active=false;
    try{if(f==="highlight")active=!!getSelectionBgColor();else active=document.queryCommandState(f);}catch{}
    btn.classList.toggle("active",active);
  });
}
export function buildHighlightPicker(){
  highlightPicker.innerHTML="";
  HIGHLIGHT_COLORS.forEach(color=>{
    const btn=document.createElement("button");
    btn.type="button";btn.dataset.color=color;btn.style.background=color;btn.title=color;
    btn.addEventListener("mousedown",e=>e.preventDefault());
    btn.addEventListener("click",()=>{applyHighlightColor(color);closeHighlightPicker();});
    highlightPicker.appendChild(btn);
  });
}
export function openHighlightPicker(anchorBtn){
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
export function closeHighlightPicker(){highlightPicker.classList.add("hidden");}
