let totalMessages = 0;
let sessionInterval = null;
let sessionStartTime = null;

document.addEventListener('DOMContentLoaded', loadData);
document.getElementById('addBtn').addEventListener('click', () => addCard());
document.getElementById('updateBtn').addEventListener('click', updateLive);
document.getElementById('launchBtn').addEventListener('click', launch);
document.getElementById('panicBtn').addEventListener('click', panic);
document.getElementById('clearAll').addEventListener('click', clearAll);
document.getElementById('clearLog').addEventListener('click', () => document.getElementById('logs').innerHTML = '');

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "LOG_EVENT") addLog(msg.data.url, msg.data.text);
  if (msg.action === "MESSAGE_SENT") {
    totalMessages++;
    document.getElementById('totalSent').innerText = totalMessages.toLocaleString();
    if (!sessionInterval) startTimer();
  }
});

function startTimer() {
  if (sessionInterval) clearInterval(sessionInterval);
  sessionStartTime = Date.now();
  sessionInterval = setInterval(() => {
    const diff = Math.floor((Date.now() - sessionStartTime) / 1000);
    const m = Math.floor(diff / 60).toString().padStart(2, '0');
    const s = (diff % 60).toString().padStart(2, '0');
    document.getElementById('sessionTimer').innerText = `${m}:${s}`;
  }, 1000);
}

function addLog(url, text) {
  const box = document.getElementById('logs');
  const div = document.createElement('div');
  div.className = 'log';
  const name = url ? '@' + url.split('/').pop() : 'SYS';
  const time = new Date().toLocaleTimeString();
  div.innerHTML = `<span style="color:#555">[${time}]</span> <strong style="color:#888">${name}:</strong> ${text}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function addCard(data = { url: '', phrases: '' }) {
  const container = document.getElementById('targets');
  const div = document.createElement('div');
  div.className = 'card';
  
  const titleText = data.url ? data.url.replace('https://kick.com/', '') : 'Nuevo Canal';
  
  div.innerHTML = `
    <div class="card-header">
      <span class="card-title">${titleText}</span>
      <button class="del-btn" style="background:none;border:none;color:#ff5555;cursor:pointer;">✖</button>
    </div>
    <div class="card-body">
      <input class="url" type="text" placeholder="URL del Streamer" value="${data.url}">
      <textarea class="msg" placeholder="Mensajes (Uno por línea)&#10;Usa {hola|buenas}">{hola|buenas}</textarea>
    </div>
  `;
  
  div.querySelector('.msg').value = data.phrases; 

  const urlInput = div.querySelector('.url');
  urlInput.addEventListener('input', () => {
    div.querySelector('.card-title').innerText = urlInput.value.replace('https://kick.com/', '') || 'Nuevo Canal';
  });

  div.querySelector('.card-header').onclick = (e) => {
    if(!e.target.matches('.del-btn')) div.classList.toggle('collapsed');
  };

  div.querySelector('.del-btn').onclick = () => {
    if(confirm('¿Eliminar?')) div.remove();
  };

  container.appendChild(div);
  if (!data.url) container.scrollTop = container.scrollHeight;
}

function getSettings() {
  const min = parseFloat(document.getElementById('minTime').value);
  const max = parseFloat(document.getElementById('maxTime').value);
  const noVideo = document.getElementById('noVideo').checked;
  const typoMode = document.getElementById('typoMode').checked;
  
  const targets = [];
  document.querySelectorAll('.card').forEach(c => {
    const u = c.querySelector('.url').value.trim();
    const p = c.querySelector('.msg').value.split('\n').filter(l => l.trim());
    if (u && p.length) targets.push({ url: u, phrases: p });
  });
  
  return { targets, min, max, noVideo, typoMode };
}

function updateLive() {
  const settings = getSettings();
  if (settings.targets.length === 0) return alert("Configura al menos un canal.");
  
  saveData(settings);
  
  chrome.runtime.sendMessage({
    action: "UPDATE_LIVE",
    data: { 
      targets: settings.targets, 
      minTime: settings.min * 1000, 
      maxTime: settings.max * 1000, 
      noVideo: settings.noVideo, 
      typoMode: settings.typoMode 
    }
  });
  addLog(null, "🔄 Orden de actualización enviada a agentes activos...");
}

function launch() {
  const settings = getSettings();
  if (settings.targets.length === 0) return alert("Configura al menos un canal.");

  totalMessages = 0;
  document.getElementById('totalSent').innerText = "0";
  document.getElementById('sessionTimer').innerText = "00:00";
  startTimer();

  saveData(settings);

  chrome.runtime.sendMessage({
    action: "LAUNCH_SWARM",
    data: { 
      targets: settings.targets, 
      minTime: settings.min * 1000, 
      maxTime: settings.max * 1000, 
      noVideo: settings.noVideo, 
      typoMode: settings.typoMode 
    }
  });
  
  addLog(null, `🚀 Desplegando ${settings.targets.length} agentes...`);
}

function panic() {
  if(confirm("⚠️ ¿CERRAR TODO?")) {
    chrome.runtime.sendMessage({ action: "PANIC_MODE" });
    if(sessionInterval) clearInterval(sessionInterval);
    addLog(null, "☢️ PANIC MODE EJECUTADO");
  }
}

function saveData(s) {
  chrome.storage.local.set({ savedTargets: s.targets, minTime: s.min, maxTime: s.max, noVideo: s.noVideo, typoMode: s.typoMode });
}

function loadData() {
  chrome.storage.local.get(['savedTargets', 'minTime', 'maxTime', 'noVideo', 'typoMode'], (r) => {
    if (r.minTime) document.getElementById('minTime').value = r.minTime;
    if (r.maxTime) document.getElementById('maxTime').value = r.maxTime;
    if (r.noVideo) document.getElementById('noVideo').checked = r.noVideo;
    if (r.typoMode) document.getElementById('typoMode').checked = r.typoMode;

    if (r.savedTargets) {
      r.savedTargets.forEach(t => {
        const txt = Array.isArray(t.phrases) ? t.phrases.join('\n') : t.phrases;
        addCard({ url: t.url, phrases: txt });
      });
      document.querySelectorAll('.card').forEach(c => c.classList.add('collapsed'));
    } else {
      addCard();
    }
  });
}

function clearAll() {
  if(confirm("¿Borrar todo?")) {
    document.getElementById('targets').innerHTML = '';
    chrome.storage.local.clear();
  }
}