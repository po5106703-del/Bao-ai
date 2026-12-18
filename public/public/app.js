const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "bao-ai-conversations-v1";
let conversations = loadConversations();
let currentId = null;
let busy = false;

function loadConversations(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(conversations))}
function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function current(){return conversations.find(c=>c.id===currentId)}
function newConversation(){
  const c={id:makeId(),title:"Cuộc trò chuyện mới",messages:[]};
  conversations.unshift(c);currentId=c.id;save();renderAll();
}
function renderHistory(){
  $("historyList").innerHTML="";
  conversations.forEach(c=>{
    const b=document.createElement("button");b.className="history-item"+(c.id===currentId?" active":"");
    b.textContent=c.title;b.onclick=()=>{currentId=c.id;renderAll();$("sidebar").classList.remove("open")};
    $("historyList").appendChild(b);
  });
}
function renderMessages(){
  const c=current();$("messages").innerHTML="";
  $("welcome").style.display=c&&c.messages.length?"none":"block";
  if(!c)return;
  c.messages.forEach(m=>{
    const row=document.createElement("div");row.className="message "+(m.role==="user"?"user":"assistant");
    if(m.role!=="user"){const a=document.createElement("div");a.className="message-avatar";a.textContent="✦";row.appendChild(a)}
    const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.text;row.appendChild(bubble);
    if(m.role!=="user" && !m.text.includes("đang suy nghĩ")){
      const speak=document.createElement("button");speak.className="tool-btn";speak.type="button";speak.textContent="🔊 Đọc";
      speak.onclick=()=>{if(!("speechSynthesis" in window)){toast("Trình duyệt chưa hỗ trợ đọc văn bản.");return}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m.text);u.lang="vi-VN";window.speechSynthesis.speak(u)};
      row.appendChild(speak);
    }
    $("messages").appendChild(row);
  });
  $("chatArea").scrollTop=$("chatArea").scrollHeight;
}
function renderAll(){renderHistory();renderMessages()}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2400)}
async function sendMessage(){
  if(busy)return;
  const text=$("prompt").value.trim();if(!text)return;
  if(!current())newConversation();
  const c=current();c.messages.push({role:"user",text});
  if(c.messages.length===1)c.title=text.slice(0, 30)+(text.length>30?"…":"");
  $("prompt").value="";$("prompt").style.height="auto";save();renderAll();
  busy=true;$("sendBtn").disabled=true;
  const wait={role:"assistant",text:"Bảo AI đang suy nghĩ…"};c.messages.push(wait);renderMessages();
  try{
    const response=await fetch("/.netlify/functions/chat",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:c.messages.filter(m=>m!==wait).slice(-24).map(m=>({role:m.role,content:m.text}))})
    });
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Không thể kết nối AI.");
    wait.text=data.reply||"Mình chưa tạo được câu trả lời.";
  }catch(e){wait.text="Có lỗi: "+e.message}
  save();renderMessages();renderHistory();busy=false;$("sendBtn").disabled=false;
}
$("sendBtn").addEventListener("click",sendMessage);
$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage()}});
$("prompt").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,160)+"px"});
$("newChat").onclick=newConversation;
$("clearChat").onclick=()=>{if(!current())return;current().messages=[];current().title="Cuộc trò chuyện mới";save();renderAll();toast("Đã xóa nội dung cuộc trò chuyện")};
$("openSidebar").onclick=()=>$("sidebar").classList.add("open");
$("closeSidebar").onclick=()=>$("sidebar").classList.remove("open");
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>{$("prompt").value=b.dataset.prompt;sendMessage()});

// Nhập bằng giọng nói: dùng tính năng nhận dạng giọng nói của trình duyệt nếu được hỗ trợ.
$("voiceBtn").onclick=()=>{
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){toast("Trình duyệt này chưa hỗ trợ nhận dạng giọng nói.");return}
  const recognition=new SpeechRecognition();recognition.lang="vi-VN";recognition.interimResults=false;
  $("voiceStatus").textContent="Đang nghe…";
  recognition.onresult=e=>{$("prompt").value=e.results[0][0].transcript;$("prompt").dispatchEvent(new Event("input"));$("voiceStatus").textContent="Đã nhận giọng nói"};
  recognition.onerror=()=>{$("voiceStatus").textContent="Không nhận được giọng nói"};
  recognition.onend=()=>setTimeout(()=>$("voiceStatus").textContent="",2200);
  recognition.start();
};
if(!conversations.length)newConversation();else{currentId=conversations[0].id;renderAll()}
