/* --- Bottom Nav Switching --- */
function showPage(page, btn) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.getElementById("page-" + page).classList.add("active");

  document.querySelectorAll(".bottom-nav button").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  if (page === "home") renderUpcoming();
  if (page === "reminders") renderReminders();
  if (page === "caregivers") renderCaregiverAlerts();
  if (page === "health") renderHealth();
}

/* --- Time Update --- */
setInterval(() => {
  document.getElementById("timeNow").textContent = new Date().toLocaleTimeString();
}, 1000);

/* --- Toast --- */
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* --- Reminders --- */
const STORAGE_KEY = "careaura_reminders";

function loadReminders() { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
function saveReminders(list) { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

function addReminder(e) {
  e.preventDefault();
  const text = document.getElementById("remText").value;
  const time = document.getElementById("remTime").value;
  if (!text || !time) return;
  const list = loadReminders();
  list.push({ id: Date.now(), text, time });
  saveReminders(list);
  showToast("✅ Reminder Added!");
  document.getElementById("reminderForm").reset();
  renderReminders();
  renderUpcoming();
}

function renderReminders() {
  const remList = document.getElementById("remList");
  const list = loadReminders().sort((a,b)=>a.time.localeCompare(b.time));
  remList.innerHTML = "";
  if (list.length === 0) {
    remList.innerHTML = "<p class='muted'>No reminders yet.</p>";
    return;
  }
  list.forEach((r, i) => {
    const div = document.createElement("div");
    div.className = "card slide-up";
    div.style.animationDelay = `${i*0.1}s`;
    div.innerHTML = `
      <strong>${r.text}</strong> – ${r.time}
      <button onclick="deleteReminder(${r.id})" class="btn small">Delete</button>`;
    remList.appendChild(div);
  });
}

function deleteReminder(id) {
  const list = loadReminders().filter(r => r.id !== id);
  saveReminders(list);
  renderReminders();
  renderUpcoming();
}

/* --- Upcoming Reminders Animation --- */
function renderUpcoming() {
  const up = document.getElementById("upcomingList");
  const noRem = document.getElementById("noReminders");
  const list = loadReminders().sort((a,b)=>a.time.localeCompare(b.time));
  up.innerHTML = "";
  if (list.length === 0) {
    noRem.style.display = "block";
    return;
  }
  noRem.style.display = "none";
  list.slice(0,3).forEach((r,i)=>{
    const div = document.createElement("div");
    div.className = "muted fade-in";
    div.style.animationDelay = `${i*0.2}s`;
    div.textContent = `${r.text} at ${r.time}`;
    up.appendChild(div);
  });
}

/* --- Health Stats Animation --- */
function renderHealth() {
  const heart = Math.floor(Math.random() * 40 + 60); // 60-100 bpm
  const steps = Math.floor(Math.random() * 5000 + 1000);
  const sleep = (Math.random() * 3 + 5).toFixed(1); // 5-8 hrs
  const fall = Math.random() > 0.1 ? "OK" : "⚠️ Fall Detected!";
  const container = document.querySelector("#page-health .health-grid");
  container.innerHTML = "";

  const stats = [
    { label: "Heart Rate", value: heart + " bpm" },
    { label: "Steps", value: steps },
    { label: "Sleep", value: sleep + " hrs" },
    { label: "Fall Detection", value: fall }
  ];

  stats.forEach((s,i)=>{
    const div = document.createElement("div");
    div.className = "fade-in";
    div.style.animationDelay = `${i*0.2}s`;
    div.innerHTML = `<strong>${s.label}:</strong> <span class="stat-value">0</span>`;
    container.appendChild(div);

    // Animate numbers
    const span = div.querySelector(".stat-value");
    let start = 0, end = parseInt(s.value) || 0;
    if(isNaN(end)) span.textContent = s.value;
    else{
      const step = Math.ceil(end/50);
      const interval = setInterval(()=>{
        start += step;
        if(start>=end){ start=end; clearInterval(interval);}
        span.textContent = start + (s.label==="Heart Rate"?" bpm":"");
      },15);
    }
  });
}

/* --- SOS Flash Screen --- */
function triggerSOS() {
  const sosLog = document.getElementById("sosLog");
  const msg = "🚨 SOS alert sent at " + new Date().toLocaleTimeString();
  sosLog.textContent = msg;
  showToast("🚨 SOS Sent to Caregivers!");

  pushCareAlert({ text: msg, time: new Date().toLocaleString(), type: "sos" });

  // Flash screen effect
  let flash = document.createElement("div");
  flash.style.position="fixed";
  flash.style.top=0; flash.style.left=0;
  flash.style.width="100%"; flash.style.height="100%";
  flash.style.background="rgba(255,0,0,0.3)";
  flash.style.zIndex=999;
  flash.style.opacity=0;
  flash.style.transition="opacity 0.3s";
  document.body.appendChild(flash);
  requestAnimationFrame(()=>flash.style.opacity=1);
  setTimeout(()=>{flash.style.opacity=0; setTimeout(()=>flash.remove(),300)},400);
}

/* --- Caregiver Alerts --- */
function pushCareAlert(obj) {
  const data = JSON.parse(localStorage.getItem("careaura_alerts") || "[]");
  data.unshift(obj);
  localStorage.setItem("careaura_alerts", JSON.stringify(data.slice(0,10)));
}

function renderCaregiverAlerts() {
  const cg = document.getElementById("cgAlerts");
  const data = JSON.parse(localStorage.getItem("careaura_alerts") || "[]");
  cg.innerHTML = "";
  if(data.length===0){
    cg.innerHTML="<p class='muted'>No alerts yet.</p>";
    return;
  }
  data.forEach((a,i)=>{
    const div = document.createElement("div");
    div.className="card slide-up";
    div.style.animationDelay=`${i*0.15}s`;
    div.innerHTML=`<strong>${a.type.toUpperCase()}</strong>: ${a.text}<br><small>${a.time}</small>`;
    cg.appendChild(div);
  });
}

function sendQuickMsg(){
  const msg = document.getElementById("quickMsg").value.trim();
  if(!msg) return showToast("Enter a message first!");
  pushCareAlert({ text: msg, time: new Date().toLocaleString(), type:"message"});
  document.getElementById("quickMsg").value="";
  showToast("Message sent!");
  renderCaregiverAlerts();
}

/* --- Initial Render --- */
renderUpcoming();
renderReminders();
renderCaregiverAlerts();
renderHealth();
