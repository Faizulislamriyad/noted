import "./events.js";
import { getRedirectResult, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import { auth, isIOS, appLoader, authError, notesGrid, composerPalette, editorPalette, timeAgo, timeUntil, initTheme, state } from "./core.js";
import { authErrorMessage, updateCollabStatusBadge, showApp, showAuthScreen } from "./features.js";
import { updateDrawerCounts } from "./notes.js";
import { updateEditorMeta, setEditorColor, setComposerColor, buildPalette, buildHighlightPicker } from "./editor.js";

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
setInterval(()=>{
  if(!state.currentUser)return;
  notesGrid.querySelectorAll(".note-card").forEach(card=>{
    const note=state.notes.find(n=>n.id===card.dataset.id);
    if(!note)return;
    const timeEl=card.querySelector(".note-time");
    if(timeEl){const t=timeAgo(note.updatedAt||note.clientUpdatedAt);if(timeEl.textContent!==t)timeEl.textContent=t;}
    const sb=card.querySelector(".note-schedule-badge");
    if(sb&&note.scheduledDeleteAt){sb.innerHTML=`<i class="fa-solid fa-clock"></i> Deletes ${timeUntil(note.scheduledDeleteAt)}`;}
  });
  updateCollabStatusBadge();
  updateDrawerCounts();
  if(state.activeNoteId&&state.activeNote)updateEditorMeta(state.activeNote);
},5000);
