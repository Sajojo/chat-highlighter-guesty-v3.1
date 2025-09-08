// Guesty-v2 content.js with logs (robust version)

// --- SELECTORS --- //
const CHAT_TAB_SELECTOR = '#inbox-v2 [data-qa="list-item"]';
const TEXT_SELECTOR = '[data-qa="person-card-description"]';
const MAX_POLL_ATTEMPTS = 20; // 20 × 500ms = 10 seconds

let pollAttempts = 0;
let observer = null;

// --- CORE LOGIC --- //
function getHighlightColor(tab) {
  const textEl = tab.querySelector(TEXT_SELECTOR);
  if (!textEl) {
    console.log("[Guesty v2] No text element found in tab:", tab);
    return null;
  }

  const style = window.getComputedStyle(textEl);
  const weight = style.fontWeight;
  const text = textEl.innerText.toLowerCase();

  console.log("[Guesty v2] Checking tab:", { text, weight });

  if (text.includes("new guest reservation")) {
    console.log("[Guesty v2] → Marked GREEN (new reservation)");
    return "#00a300ff"; // green
  }

  if (parseInt(weight, 10) >= 600) {
    console.log("[Guesty v2] → Marked RED (unread/bold)");
    return "#990000ff"; // red
  }

  console.log("[Guesty v2] → No highlight applied");
  return null;
}

function highlightUnreadChats() {
  const tabs = document.querySelectorAll(CHAT_TAB_SELECTOR);
  console.log(`[Guesty v2] Found ${tabs.length} chat tabs`);

  tabs.forEach(tab => {
    const color = getHighlightColor(tab);
    const textEl = tab.querySelector(TEXT_SELECTOR); // target specific text

    if (color) {
      tab.classList.add("chat-highlighted");
      tab.style.backgroundColor = color;
      // Make all text inside tab white
      ;
    } else {
      tab.classList.remove("chat-highlighted");
      tab.style.backgroundColor = "";
      // Reset all text color
      ;
    }
  });
}

// --- STYLES INJECTION --- //
function injectHighlightStyle() {
  const STYLE_ID = "chat-highlighter-style";
  if (document.getElementById(STYLE_ID)) {
    console.log("[Guesty v2] Highlight style already injected");
    return;
  }

  const css = ` 
    .chat-highlighted {
      --chat-text: #FFFFFF;
    }

    .chat-highlighted, 
    .chat-highlighted * {
      color: var(--chat-text) !important;
    }

    .chat-highlighted:hover {
      --chat-text: #000000;
    }

    .chat-highlighted [class^="Avatar-root-"] * {
      color: #FFFFFF !important;
    }

    .chat-highlighted [class*="momentWrapper"],
    .chat-highlighted [class*="momentWrapper"] * {
      color: var(--chat-text) !important;
    }
  `;

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.appendChild(document.createTextNode(css));
  (document.head || document.documentElement).appendChild(style);

  console.log("[Guesty v2] Highlight style injected");
}

// --- OBSERVER CONTROL --- //
function startObserver() {
  if (observer) {
    console.log("[Guesty v2] Observer already running");
    return;
  }

  const inbox = document.querySelector('#inbox-v2 .conversation-section');

  if (!inbox) {
    if (pollAttempts < MAX_POLL_ATTEMPTS) {
      pollAttempts++;
      console.log(`[Guesty v2] Inbox not found → retrying (${pollAttempts}/${MAX_POLL_ATTEMPTS})...`);
      setTimeout(startObserver, 500);
    } else {
      console.warn("[Guesty v2] Inbox not found after 10s → giving up.");
    }
    return;
  }

  // Reset attempts if successful
  pollAttempts = 0;

  highlightUnreadChats(); // initial run

  observer = new MutationObserver(() => {
    console.log("[Guesty v2] DOM mutation detected → re-checking highlights");
    highlightUnreadChats();
  });

  observer.observe(inbox, { childList: true, subtree: true });
  console.log(`
MMMMMMMMMMMMMMWXOxONMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM
MMMMMMMMMMWNWW0l;;:lk0XNWNXXWMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM
MMMMMMMMMWXkOOo:::::clldxdllkWMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM
MMMMMMMMNkodollllcc:clllccllldxxkKWMMMMMMMMMMMMMMMMMMMMMMMMM
MMMMMMN0dccccclllccc::llc:ccccc:;dNMMMMMWNNXXXNXXXNWMMMMMMMM
MMMMMM0lclc:::clllllllcclllc:;:;:xNMMMWKkxdONWWWNNXXXNWMMMMM
MMMMMMNxcclccccllc:clc::cc::lollx0KNWNkl:::lONWWWNWWNXKNWMMM
MMMMMM0cclllcclc::::::::::,;okOOOOOKKd::::ccdXWNWWWWWWNKXWMM
MMMMMMXkollc;;:ccldddxxxxxxdx0XXX00Kklclc:lclOWNNNNNNNNNXKWM
MMMMMMWOc;cddk0KXNWNNWWWWWWWN0x0NWNXKOkko:cllONNNNNNNNWWNKXM
MMMMMMO,.'lKNWWNK0OOKWWWWXOkOOkOXWWNKXX00koll0WNNNNNNNNWWXXM
MMMMMMXc..';lxOO00KXNWWWWNXXKOO0XWWKKWNKXW0ldXWNNNNNNNNWNKXM
MMMMMMKc.''''',;cokKXXXXXKOxoOWXXWWKKNNNWWOdKNNNNNNNNNNWXKNM
MMMMMMNd,...''''''';dKKx:,,',OMNKNWNKKKXXKOXWNNNWWWNNNWNKXWM
MMMMMMMXc........''.':;''''.:KMMXKNWNKOO0KNNXXXXXXXNWNXKNWMM
MMMMMMM0:.'''''''.....'...'',xNWWXKX00XNXXNNXXXK0KXNXKXWMMMM
MMMMMMWx'.'''''.'''.'.....''.:kKMWKOXNNWX0XNNWNNNNNXKNMMMMMM
MMMMMMK:.'''..'','''''....'..:dKMNKXWWWWNKKKNWNNNNWKKWMMMMMM
MMMMMWd''''..''',,,'.'.''.'..:d0NKXWWWWWNKKNWWNNNNWX0NMMMMMM
MMMMMO;.''...''''','..',','..:o0XKWWWWWNKKNWWWNNNNNNKXMMMMMM
MMMMXc.''''..'''''',''.'''''';cxKNWNWWNKKNWWWWWNNNNWXKWMMMMM
MMMM0;.''''...''',,,,,'''',''''lKWNNXKKXWWWWWWNNNNNWNKNMMMMM
MMMMNd;'.'''...',,,,,,,,''','''oXNXKKXNWWWWWWWWWNNNWNKXMMMMM
MMMWX0koolc::;'..'',,,,,'.'',clxO0KNNNNNWWWWWWWNNNNWXKWMMMMM
MMW0O00000000Okdlc:;,''',;c::xOOOk0NWWWWWWWWWWNNXXK00NMMMMMM
MMXO000000000000K00Oxoclooddx0KKOooxkkOOOOOOkkxdddolOMMMMMMM
MMKO0000000000000000000OkkkxkkxdlllollllllollooooookXMMMMMMM
MMWK0OOOOOOOOOO00OOOOOOOOOkxkdlclolllloooddxkkkOO0XWMMMMMMMM
MMMMWNXXKKKKKKKXXXXXXXXXXXXKKKXK0KK00KKKXNNWMMMMMMMMMMMMMMMM
MMMMMMMMMMMMMMMMMMMMMMMMMMMWWWMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM
`)
  console.log("[Guesty v2] Observer starting on:", inbox);
}


function stopObserver() {
  if (observer) {
    document.querySelectorAll(CHAT_TAB_SELECTOR).forEach(tab => {
      tab.style.backgroundColor = "";
      tab.classList.remove("chat-highlighted");
      tab.classList.remove("bg-hover-gray");
      tab.classList.add("bg-hover-white");
    });
    observer.disconnect();
    observer = null;
    console.log("[Guesty v2] Observer stopped and highlights cleared");
  }
}

// --- AUTO-START --- //
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    injectHighlightStyle();
    console.log("[Guesty v2] Page loaded → Auto-starting observer");
    startObserver();
  });
} else {
  injectHighlightStyle();
  console.log("[Guesty v2] Document already ready → Auto-starting observer");
  startObserver();
}

// --- MANUAL CONTROL VIA POPUP --- //
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "stop") {
    console.log("[Guesty v2] Stop command received");
    stopObserver();
    sendResponse({ status: "stopped" });
  }
  return true;
});
