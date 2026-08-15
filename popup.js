document.addEventListener('DOMContentLoaded', () => {
  const btnVisible = document.getElementById('btn-visible-area');
  const btnFull = document.getElementById('btn-full-page');
  const statusMessage = document.getElementById('status-message');

  function setStatus(text, isLoading = false) {
    statusMessage.textContent = text;
    if (isLoading) {
      statusMessage.classList.add('loading');
      btnVisible.disabled = true;
      btnFull.disabled = true;
      btnVisible.style.opacity = '0.5';
      btnFull.style.opacity = '0.5';
    } else {
      statusMessage.classList.remove('loading');
      btnVisible.disabled = false;
      btnFull.disabled = false;
      btnVisible.style.opacity = '1';
      btnFull.style.opacity = '1';
    }
  }

  btnVisible.addEventListener('click', async () => {
    setStatus('Capturing Viewport...', true);
    try {
      // Query active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) {
        setStatus('Error: No active tab');
        return;
      }

      // Send capture visible request to background service worker
      chrome.runtime.sendMessage({ action: 'capture-visible', tabId: tab.id }, (response) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError);
          setStatus('Error capturing tab');
          return;
        }
        if (response && response.success) {
          setStatus('Captured!');
          setTimeout(() => window.close(), 1000); // Close popup on success
        } else {
          setStatus(response?.error || 'Capture failed');
        }
      });
    } catch (err) {
      console.error(err);
      setStatus('Exception occurred');
    }
  });

  btnFull.addEventListener('click', async () => {
    setStatus('Capturing Full Page...', true);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) {
        setStatus('Error: No active tab');
        return;
      }

      // Check if it is a system page (chrome://, edge://, etc.) where content scripts can't run
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:') || tab.url.startsWith('https://chrome.google.com/webstore')) {
        setStatus('Cannot capture on system page');
        return;
      }

      chrome.runtime.sendMessage({ action: 'capture-full', tabId: tab.id }, (response) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError);
          setStatus('Error capturing page');
          return;
        }
        if (response && response.success) {
          setStatus('Stitching...', true);
          setTimeout(() => window.close(), 1000);
        } else {
          setStatus(response?.error || 'Capture failed');
        }
      });
    } catch (err) {
      console.error(err);
      setStatus('Exception occurred');
    }
  });
});
