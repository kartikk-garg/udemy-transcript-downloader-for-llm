// --- 1. Helper: Draggable UI Logic ---
function makeDraggable(el) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  const header = document.getElementById(el.id + "header");
  if (header) header.onmousedown = dragMouseDown;

  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    el.style.top = (el.offsetTop - pos2) + "px";
    el.style.left = (el.offsetLeft - pos1) + "px";
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
  }
}

// --- 2. Create Floating UI ---
if (!document.getElementById('udemy-scraper-panel')) {
  const panel = document.createElement('div');
  panel.id = 'udemy-scraper-panel';
  panel.style.cssText = "position:fixed; top:100px; right:50px; z-index:99999; background:white; width: 300px; font-family: sans-serif; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border-radius: 8px; color: #333; overflow: hidden; border: 1px solid #ccc;";
  
  panel.innerHTML = `
    <div id="udemy-scraper-panelheader" style="padding: 10px; cursor: move; background: #2d2f31; color: #fff; display: flex; justify-content: space-between; align-items: center;">
      <span style="font-weight: bold;">Smart Scraper 5.0</span>
      <span id="closeScraper" style="cursor: pointer; font-weight: bold; padding: 0 5px;">&#10005;</span>
    </div>
    <div style="padding: 15px;">
      <div style="font-size:12px; margin-bottom:10px; color:#555;">Start at Video 1. Ensure Transcript tab is OPEN.</div>
      <button id="startScrape" style="width:100%; padding:10px; background:#a435f0; color:white; border:none; cursor:pointer; font-weight:bold; border-radius:4px;">START LOOP</button>
      <button id="stopScrape" style="width:100%; margin-top:5px; padding:5px; background:#ccc; color:#333; border:none; cursor:pointer; border-radius:4px;">Stop & Download</button>
      <div id="scrapeLog" style="margin-top:10px; font-size:11px; height:150px; overflow-y:auto; background:#f4f4f4; padding:5px; border:1px solid #ddd; font-family:monospace;">Ready...</div>
    </div>
  `;
  document.body.appendChild(panel);
  makeDraggable(panel);

  document.getElementById('closeScraper').onclick = () => { panel.style.display = "none"; };
}

// --- 3. Global Variables ---
let isScraping = false;
let fullTranscript = "UDEMY COURSE TRANSCRIPT\n=======================\n\n";
let lastSavedTitle = ""; 

// --- 4. Helper Functions ---
const log = (msg) => {
  const el = document.getElementById('scrapeLog');
  if (el) {
    el.innerText = `> ${msg}\n` + el.innerText;
    el.scrollTop = 0; 
  }
  console.log(`[Scraper] ${msg}`);
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const triggerHover = (element) => {
    const events = ['mouseover', 'mouseenter', 'mousemove'];
    events.forEach(eventType => {
        const event = new MouseEvent(eventType, {
            view: window,
            bubbles: true,
            cancelable: true
        });
        element.dispatchEvent(event);
    });
};

const downloadFile = () => {
  log("Downloading file...");
  const blob = new Blob([fullTranscript], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = "Udemy_Smart_Transcripts.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  log("Download complete.");
};

// --- 5. Main Logic ---
document.getElementById('stopScrape').addEventListener('click', () => {
    isScraping = false;
    log("Stopping after current step...");
});

document.getElementById('startScrape').addEventListener('click', async () => {
  if (isScraping) return;
  isScraping = true;
  lastSavedTitle = ""; 
  
  log("Starting Loop...");

  while (isScraping) {
    
    // --- STEP 1: Get Exact Title (From Aria Label) ---
    let currentTitle = "Unknown Lecture";
    
    // Using your specific selector
    const videoSection = document.querySelector('section[class*="lecture-view--container"]');
    if (videoSection) {
        const ariaLabel = videoSection.getAttribute('aria-label');
        if (ariaLabel) {
            currentTitle = ariaLabel;
        }
    }

    // CHECK DUPLICATE
    // If the title matches the last one we saved, the page hasn't finished loading the next video.
    if (currentTitle === lastSavedTitle) {
        log("Waiting for navigation...");
        await sleep(2000);
        continue; // Retry loop
    }
    
    log(`Processing: ${currentTitle.substring(0, 40)}...`);

    // --- STEP 2: Smart Wait for Transcript (Retry Loop) ---
    let transcriptText = null;
    let attempts = 0;
    
    // Look for transcript for up to 10 seconds
    while (attempts < 10) {
        const panel = document.querySelector('[class^="transcript--transcript-panel"]');
        if (panel && panel.innerText.length > 0) {
             transcriptText = panel.innerText;
             break; // Found it!
        }
        
        await sleep(1000);
        attempts++;
        if(attempts % 3 === 0) log("...waiting for text...");
    }

    if (transcriptText) {
        fullTranscript += `\n${currentTitle}\n------------------------\n${transcriptText}\n\n`;
        lastSavedTitle = currentTitle; // Success
        log(`Saved (${transcriptText.length} chars)`);
    } else {
        log(`No transcript found (Quiz?). Skipping.`);
        fullTranscript += `\n${currentTitle}\n------------------------\n[No Transcript]\n\n`;
        lastSavedTitle = currentTitle; // Mark done so we move on
    }

    // --- STEP 3: Click Next ---
    const nextButtonDiv = document.querySelector('div[data-purpose="go-to-next"]');

    if (nextButtonDiv) {
        log("Clicking Next...");
        triggerHover(nextButtonDiv);
        await sleep(500); 
        nextButtonDiv.click();
        
        // Wait for page load
        await sleep(3000); 
    } else {
        log("No 'Next' button. Course End?");
        break; 
    }
  }

  downloadFile();
  isScraping = false;
});