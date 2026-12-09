const KEY="nexus_data_v1";let data=load();let editingNote=null;let selectedParent=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{folders:[],notes:[]}}catch{return{folders:[],notes:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
const $=s=>document.querySelector(s);
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showTab(tab){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===tab))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
function folderName(fid){return data.folders.find(f=>f.id===fid)?.name||"Хавтасгүй"}
function render(){
 $("#folderCount").textContent=data.folders.length;$("#noteCount").textContent=data.notes.length;
 const folders=$("#folderList");folders.innerHTML=data.folders.length?data.folders.map(f=>`<div class="item"><div class="item-main"><div class="item-title">📁 ${esc(f.name)}</div><div class="item-sub">${f.parent? "Дэд хавтас · "+esc(folderName(f.parent)):"Үндсэн хавтас"}</div></div><div class="item-actions"><button class="tiny" onclick="addSub('${f.id}')">Дэд хавтас</button><button class="tiny" onclick="deleteFolder('${f.id}')">Устгах</button></div></div>`).join(""):'<div class="empty">Хавтас үүсгээгүй байна.</div>';
 const notes=[...data.notes].sort((a,b)=>b.updated-a.updated);
 const html=arr=>arr.length?arr.map(n=>`<div class="item"><div class="item-main" onclick="editNote('${n.id}')"><div class="item-title">📝 ${esc(n.title)}</div><div class="item-sub">${esc(folderName(n.folder))} · ${new Date(n.updated).toLocaleDateString("mn-MN")}</div></div><div class="item-actions"><button class="tiny" onclick="editNote('${n.id}')">Нээх</button><button class="tiny" onclick="deleteNote('${n.id}')">Устгах</button></div></div>`).join(""):'<div class="empty">Тэмдэглэл үүсгээгүй байна.</div>';
 $("#noteList").innerHTML=html(notes);$("#recentNotes").innerHTML=html(notes.slice(0,3));
}
function openFolderDialog(parent=null){selectedParent=parent;$("#parentFolder").value=parent?folderName(parent):"Үндсэн хавтас";$("#folderName").value="";$("#folderDialog").showModal()}
$("#addFolder").onclick=()=>openFolderDialog();$("#homeFolder").onclick=()=>{showTab("explorer");openFolderDialog()};
window.addSub=fid=>openFolderDialog(fid);
$("#saveFolder").onclick=e=>{e.preventDefault();let name=$("#folderName").value.trim();if(!name)return;data.folders.push({id:id(),name,parent:selectedParent,created:Date.now()});$("#folderDialog").close();save()};
window.deleteFolder=fid=>{if(!confirm("Энэ хавтас болон доторх тэмдэглэлүүдийг устгах уу?"))return;const ids=new Set([fid]);let changed=true;while(changed){changed=false;data.folders.forEach(f=>{if(ids.has(f.parent)&&!ids.has(f.id)){ids.add(f.id);changed=true}})}data.folders=data.folders.filter(f=>!ids.has(f.id));data.notes=data.notes.filter(n=>!ids.has(n.folder));save()};
function openNote(n=null){editingNote=n?.id||null;$("#noteDialogTitle").textContent=n?"Тэмдэглэл засах":"Шинэ тэмдэглэл";$("#noteTitle").value=n?.title||"";$("#noteBody").value=n?.body||"";$("#noteFolder").innerHTML='<option value="">Хавтасгүй</option>'+data.folders.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join("");$("#noteFolder").value=n?.folder||"";$("#noteDialog").showModal()}
$("#addNote").onclick=()=>openNote();$("#homeNote").onclick=()=>{showTab("notes");openNote()};
window.editNote=nid=>openNote(data.notes.find(n=>n.id===nid));
$("#saveNote").onclick=e=>{e.preventDefault();let title=$("#noteTitle").value.trim();if(!title)return;let old=data.notes.find(n=>n.id===editingNote);let n={id:editingNote||id(),title,body:$("#noteBody").value,folder:$("#noteFolder").value,updated:Date.now()};if(old)data.notes=data.notes.map(x=>x.id===editingNote?n:x);else data.notes.push(n);$("#noteDialog").close();save()};
window.deleteNote=nid=>{if(confirm("Тэмдэглэлийг устгах уу?")){data.notes=data.notes.filter(n=>n.id!==nid);save()}};
$("#exportBtn").onclick=()=>{let blob=new Blob([JSON.stringify({app:"NEXUS",version:1,exported:new Date().toISOString(),data},null,2)],{type:"application/json"});let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="NEXUS-backup.nexus";a.click();URL.revokeObjectURL(a.href);$("#backupStatus").textContent="Нөөц файл татаж эхэллээ."};
$("#importFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let obj=JSON.parse(await f.text());if(obj.app!=="NEXUS"||!obj.data||!Array.isArray(obj.data.folders)||!Array.isArray(obj.data.notes))throw Error();if(!confirm("Одоогийн мэдээллийг импортлох файлын мэдээллээр солих уу?"))return;data=obj.data;save();$("#backupStatus").textContent="Нөөц файл амжилттай орууллаа."}catch{$("#backupStatus").textContent="Файл буруу эсвэл унших боломжгүй байна."}e.target.value=""};
$("#themeBtn").onclick=()=>{let light=document.documentElement.dataset.theme!=="light";document.documentElement.dataset.theme=light?"light":"dark";localStorage.setItem("nexus_theme",light?"light":"dark")};
document.documentElement.dataset.theme=localStorage.getItem("nexus_theme")||"dark";
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();