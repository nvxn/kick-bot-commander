let activeTabs = new Set(); 
let tabDirectives = {};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  
  if (request.action === "LAUNCH_SWARM") {
    const { targets, minTime, maxTime, noVideo, typoMode } = request.data;
    
    targets.forEach(target => {
      chrome.tabs.create({ url: target.url, active: false }, (tab) => {
        activeTabs.add(tab.id);
        tabDirectives[tab.id] = { 
          phrases: target.phrases, 
          minTime, 
          maxTime,
          noVideo,
          typoMode
        };
      });
    });
  }

  if (request.action === "UPDATE_LIVE") {
    console.log("🔄 Retransmitiendo actualización a agentes...");
    activeTabs.forEach(tabId => {
      chrome.tabs.sendMessage(tabId, {
        action: "update",
        globalData: request.data
      }).catch(() => {
        activeTabs.delete(tabId);
      });
    });
  }

  if (request.action === "PANIC_MODE") {
    const tabsToRemove = Array.from(activeTabs);
    if (tabsToRemove.length > 0) {
      chrome.tabs.remove(tabsToRemove, () => {});
    }
    activeTabs.clear();
    tabDirectives = {};
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tabDirectives[tabId]) {
    setTimeout(() => {
      if (activeTabs.has(tabId)) {
        chrome.tabs.sendMessage(tabId, {
          action: "start",
          data: tabDirectives[tabId]
        }).catch(() => {
          activeTabs.delete(tabId);
          delete tabDirectives[tabId];
        });
      }
    }, 3000);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  if (activeTabs.has(tabId)) {
    activeTabs.delete(tabId);
    delete tabDirectives[tabId];
  }
});