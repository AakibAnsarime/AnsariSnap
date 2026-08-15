// Helper function: Init page capture
function initCapture() {
  const originalScrollX = window.scrollX;
  const originalScrollY = window.scrollY;
  const originalOverflow = document.documentElement.style.overflow;
  
  // Try to hide scrollbars to avoid capturing them
  document.documentElement.style.overflow = 'hidden';
  const bodyOverflow = document.body ? document.body.style.overflow : '';
  if (document.body) {
    document.body.style.overflow = 'hidden';
  }

  const scrollHeight = document.documentElement.scrollHeight || (document.body ? document.body.scrollHeight : 0);
  const scrollWidth = document.documentElement.scrollWidth || (document.body ? document.body.scrollWidth : 0);
  const clientHeight = window.innerHeight;
  const clientWidth = window.innerWidth;
  const devicePixelRatio = window.devicePixelRatio || 1;

  const overlayId = 'sleek-capture-overlay';
  let overlay = document.getElementById(overlayId);
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = overlayId;
    overlay.style.cssText = `
      position: fixed;
      top: 24px;
      right: 24px;
      padding: 16px 20px;
      background: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
      color: #f3f4f6;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 13px;
      font-weight: 500;
      z-index: 9999999;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 220px;
      pointer-events: none;
      transition: opacity 0.3s ease;
    `;
    
    const title = document.createElement('div');
    title.textContent = 'ANSARI SNAP';
    title.style.cssText = `
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 800;
    `;
    overlay.appendChild(title);
    
    const status = document.createElement('div');
    status.id = 'sleek-capture-status';
    status.textContent = 'Preparing page...';
    overlay.appendChild(status);
    
    const barContainer = document.createElement('div');
    barContainer.style.cssText = `
      width: 100%;
      height: 4px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      overflow: hidden;
    `;
    const bar = document.createElement('div');
    bar.id = 'sleek-capture-bar';
    bar.style.cssText = `
      width: 0%;
      height: 100%;
      background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
      transition: width 0.1s ease;
    `;
    barContainer.appendChild(bar);
    overlay.appendChild(barContainer);
    
    document.body.appendChild(overlay);
  }

  // Find sticky/fixed elements
  const stickyElements = [];
  const allElements = document.querySelectorAll('*');
  for (const el of allElements) {
    if (el.id === overlayId || el.closest('#' + overlayId)) continue;
    const style = window.getComputedStyle(el);
    if (style.position === 'fixed' || style.position === 'sticky') {
      stickyElements.push({
        element: el,
        originalVisibility: el.style.visibility
      });
    }
  }

  // Save to window context for cleanup script
  window.__sleekCaptureData = {
    originalScrollX,
    originalScrollY,
    originalOverflow,
    bodyOverflow,
    stickyElements
  };

  return {
    scrollHeight,
    scrollWidth,
    clientHeight,
    clientWidth,
    devicePixelRatio
  };
}

// Helper function: Scroll page during capture
function scrollPage(y, progress, hideSticky) {
  // Ensure the progress overlay is visible during scroll and wait time
  const overlay = document.getElementById('sleek-capture-overlay');
  if (overlay) {
    overlay.style.display = 'flex';
  }

  window.scrollTo(0, y);
  
  const status = document.getElementById('sleek-capture-status');
  const bar = document.getElementById('sleek-capture-bar');
  if (status) status.textContent = `Capturing... ${progress}%`;
  if (bar) bar.style.width = `${progress}%`;

  if (hideSticky && window.__sleekCaptureData && window.__sleekCaptureData.stickyElements) {
    window.__sleekCaptureData.stickyElements.forEach(item => {
      item.element.style.visibility = 'hidden';
    });
  }

  return window.scrollY;
}

// Helper function: Hide overlay temporarily during screenshot capture
function hideOverlay() {
  const overlay = document.getElementById('sleek-capture-overlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

// Helper function: Cleanup page styling and elements
function cleanupPage() {
  if (window.__sleekCaptureData) {
    const data = window.__sleekCaptureData;
    window.scrollTo(data.originalScrollX, data.originalScrollY);
    document.documentElement.style.overflow = data.originalOverflow;
    if (document.body) {
      document.body.style.overflow = data.bodyOverflow;
    }
    
    if (data.stickyElements) {
      data.stickyElements.forEach(item => {
        item.element.style.visibility = item.originalVisibility;
      });
    }
    delete window.__sleekCaptureData;
  }
  
  const overlay = document.getElementById('sleek-capture-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    setTimeout(() => {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 300);
  }
}

// Handle Visible Area Screenshot
async function handleCaptureVisible(tabId) {
  const dataUrl = await chrome.tabs.captureVisibleTab(null, { format: 'png' });
  
  const results = await chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: () => ({
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio || 1
    })
  });
  
  const { width, height, devicePixelRatio } = results[0].result;
  
  await chrome.storage.local.set({
    screenshotData: {
      type: 'visible',
      devicePixelRatio,
      totalWidth: width,
      totalHeight: height,
      chunks: [
        {
          dataUrl,
          y: 0,
          height: height
        }
      ]
    }
  });

  await chrome.tabs.create({ url: chrome.runtime.getURL('result.html') });
  return true;
}

// Handle Full Page Screenshot
async function handleCaptureFull(tabId) {
  // 1. Inject initCapture
  const initResults = await chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: initCapture
  });
  
  if (!initResults || !initResults[0]) {
    throw new Error('Failed to initialize capture page');
  }

  const { scrollHeight, scrollWidth, clientHeight, clientWidth, devicePixelRatio } = initResults[0].result;
  const chunks = [];
  let y = 0;
  let lastCaptureTime = 0;
  const MIN_CAPTURE_INTERVAL = 600; // Enforce minimum 600ms between captures to stay under Chrome's 2 calls/sec quota limit
  
  try {
    while (y < scrollHeight && chunks.length < 50) { // Safety cap of 50 screen viewports
      const progress = Math.min(Math.round((y / scrollHeight) * 100), 100);
      const hideSticky = (y > 0);
 
      // Scroll page & update visual progress (automatically displays overlay)
      const scrollResults = await chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: scrollPage,
        args: [y, progress, hideSticky]
      });

      const actualY = scrollResults[0].result;

      // Small delay for rendering/lazy loads
      await new Promise(resolve => setTimeout(resolve, 350));

      // Temporarily hide progress overlay so it doesn't show in the screenshot
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: hideOverlay
      });

      // Wait 150ms to allow Chrome to complete style updates and repaint without the overlay
      await new Promise(resolve => setTimeout(resolve, 150));

      // Enforce capture rate limits (max 2 captures/sec in Chrome)
      const timeSinceLast = Date.now() - lastCaptureTime;
      if (timeSinceLast < MIN_CAPTURE_INTERVAL) {
        await new Promise(resolve => setTimeout(resolve, MIN_CAPTURE_INTERVAL - timeSinceLast));
      }

      // Capture frame
      lastCaptureTime = Date.now();
      const dataUrl = await chrome.tabs.captureVisibleTab(null, { format: 'png' });

      chunks.push({
        dataUrl,
        y: actualY,
        height: clientHeight
      });

      if (actualY + clientHeight >= scrollHeight) {
        break;
      }
      y = actualY + clientHeight;
    }
  } finally {
    // 3. Inject cleanupPage
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: cleanupPage
    }).catch(err => console.error('Failed to cleanup page', err));
  }

  // 4. Save segments to local storage
  await chrome.storage.local.set({
    screenshotData: {
      type: 'full',
      devicePixelRatio,
      totalWidth: scrollWidth,
      totalHeight: scrollHeight,
      chunks
    }
  });

  // 5. Open results tab
  await chrome.tabs.create({ url: chrome.runtime.getURL('result.html') });
  return true;
}

// Main message listener
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'capture-visible') {
    handleCaptureVisible(request.tabId)
      .then(() => sendResponse({ success: true }))
      .catch(err => {
        console.error(err);
        sendResponse({ success: false, error: err.message });
      });
    return true; // async
  }
  
  if (request.action === 'capture-full') {
    handleCaptureFull(request.tabId)
      .then(() => sendResponse({ success: true }))
      .catch(err => {
        console.error(err);
        sendResponse({ success: false, error: err.message });
      });
    return true; // async
  }
});
