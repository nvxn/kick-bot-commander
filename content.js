let state = {
  isRunning: false,
  timerId: null,
  config: null
};

const CONFIG = {
  inputSelector: '[data-testid="chat-input"]',
  btnSelector: '#send-message-button'
};

function report(text) {
  chrome.runtime.sendMessage({
    action: "LOG_EVENT",
    data: { url: window.location.href, text: text }
  }).catch(() => {});
}

function nukeVideoPlayer() {
  const video = document.querySelector('video');
  if (video) {
    const container = video.closest('div[class*="video"], div[class*="player"]');
    if (container) {
      container.innerHTML = '<div style="color:red;padding:20px;background:black;height:100%;display:flex;align-items:center;justify-content:center;font-weight:bold;">⛔ VIDEO ELIMINADO</div>';
    } else {
      video.remove();
    }
    report("⚡ Video eliminado en vivo.");
  }
}

async function checkAndFollow() {
  const buttons = Array.from(document.querySelectorAll('button'));
  const followBtn = buttons.find(b => {
    const txt = b.textContent.trim().toLowerCase();
    return txt === 'seguir' || txt === 'follow';
  });
  if (followBtn && !followBtn.disabled) {
    report("🧐 Botón Seguir detectado. Click.");
    followBtn.click();
    await new Promise(r => setTimeout(r, 2000));
    return true; 
  }
  return false;
}

function humanizeText(text) {
  if (Math.random() > 0.15) return text; 
  const chars = text.split('');
  const pos = Math.floor(Math.random() * chars.length);
  const type = Math.random();
  if (type < 0.33) chars.splice(pos, 1);
  else if (type < 0.66) chars.splice(pos, 0, chars[pos]);
  else if (pos < chars.length - 1) [chars[pos], chars[pos+1]] = [chars[pos+1], chars[pos]];
  return chars.join('');
}

function spinText(text) {
  return text.replace(/\{([^{}]+)\}/g, (_, c) => {
    const choices = c.split('|');
    return choices[Math.floor(Math.random() * choices.length)];
  });
}

async function typeLikeHuman(element, text) {
  element.focus();
  const speed = text.length * 40; 
  await new Promise(r => setTimeout(r, speed));
  const success = document.execCommand('insertText', false, text);
  if (!success) element.innerHTML = `<p class="editor-paragraph">${text}</p>`;
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

async function postMessage() {
  if (!state.config || !state.config.phrases || state.config.phrases.length === 0) return;

  let input = document.querySelector(CONFIG.inputSelector);
  const btn = document.querySelector(CONFIG.btnSelector);

  if (!input) {
    const followed = await checkAndFollow();
    if (followed) {
      await new Promise(r => setTimeout(r, 1000));
      input = document.querySelector(CONFIG.inputSelector);
      if (!input) return report("⏳ Esperando desbloqueo...");
    } else {
      return report("❌ No encuentro chat");
    }
  }

  let raw = state.config.phrases[Math.floor(Math.random() * state.config.phrases.length)];
  let finalMsg = spinText(raw);
  if (state.config.typoMode) finalMsg = humanizeText(finalMsg);

  if (input.textContent.trim().length > 0) input.innerHTML = ''; 
  await typeLikeHuman(input, finalMsg);

  if (btn && !btn.disabled) {
    btn.click();
    report(`✅ Enviado: "${finalMsg}"`);
    chrome.runtime.sendMessage({ action: "MESSAGE_SENT" }).catch(()=>{});
  } else {
    input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, keyCode: 13, key: 'Enter' }));
    report(`⚠️ Enviado (Enter): "${finalMsg}"`);
    chrome.runtime.sendMessage({ action: "MESSAGE_SENT" }).catch(()=>{});
  }
}

function scheduleNextMessage() {
  if (!state.isRunning || !state.config) return;
  const delay = Math.floor(Math.random() * (state.config.maxTime - state.config.minTime + 1) + state.config.minTime);
  
  state.timerId = setTimeout(async () => {
    if (state.isRunning) {
      await postMessage();
      scheduleNextMessage();
    }
  }, delay);
}

chrome.runtime.onMessage.addListener((req) => {
  if (req.action === "start") {
    report("🚀 Bot Iniciado");
    state.isRunning = true;
    state.config = req.data;

    if (state.config.noVideo) {
      nukeVideoPlayer();
      setInterval(nukeVideoPlayer, 5000);
    }
    if (state.timerId) clearTimeout(state.timerId);
    scheduleNextMessage();
  }

  if (req.action === "update") {
    const myUrl = window.location.href;
    const myNewTarget = req.globalData.targets.find(t => myUrl.includes(t.url) || t.url.includes(myUrl));

    if (myNewTarget) {
      state.config.phrases = myNewTarget.phrases;
      state.config.minTime = req.globalData.minTime;
      state.config.maxTime = req.globalData.maxTime;
      state.config.typoMode = req.globalData.typoMode;
      state.config.noVideo = req.globalData.noVideo;
      
      report("🔄 Configuración actualizada.");
      if (state.config.noVideo) nukeVideoPlayer();
    }
  }

  if (req.action === "stop") {
    report("🛑 Bot Detenido");
    state.isRunning = false;
    if (state.timerId) clearTimeout(state.timerId);
  }
});