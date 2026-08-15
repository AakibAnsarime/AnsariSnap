document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('loader');
  const previewContainer = document.getElementById('preview-container');
  const screenshotImg = document.getElementById('screenshot-img');
  const canvas = document.getElementById('stitch-canvas');
  const ctx = canvas.getContext('2d');
  
  const btnZoom = document.getElementById('btn-zoom');
  const btnCopy = document.getElementById('btn-copy');
  const btnDownload = document.getElementById('btn-download');
  const toast = document.getElementById('toast');

  let finalBlob = null;
  let finalDataUrl = null;
  let zoomMode = 'fit';

  // Show toast notifications
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  // Helper: load image asynchronously
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  // Draw and stitch the parts
  async function stitchScreenshot() {
    try {
      const data = await chrome.storage.local.get('screenshotData');
      if (!data || !data.screenshotData) {
        loader.innerHTML = '<div class="loader-text" style="color: #f43f5e;">No screenshot data found. Please recapture.</div>';
        return;
      }

      const { type, devicePixelRatio, totalWidth, totalHeight, chunks } = data.screenshotData;

      // Load all segment images in parallel
      const loadedImages = await Promise.all(chunks.map(chunk => loadImage(chunk.dataUrl)));

      // Resize canvas matching device coordinates
      canvas.width = totalWidth * devicePixelRatio;
      canvas.height = totalHeight * devicePixelRatio;

      // Clear the canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Stitch chunks onto canvas
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const img = loadedImages[i];
        const dy = chunk.y * devicePixelRatio;
        ctx.drawImage(img, 0, dy);
      }

      // Convert stitched canvas to a display image URL
      finalDataUrl = canvas.toDataURL('image/png');
      screenshotImg.src = finalDataUrl;
      
      // Keep blob for clipboard
      canvas.toBlob((blob) => {
        finalBlob = blob;
      }, 'image/png');

      // Update UI components
      loader.classList.add('hidden');
      previewContainer.classList.remove('hidden');

      // Remove large base64 data from storage to keep it clean
      await chrome.storage.local.remove('screenshotData');

    } catch (err) {
      console.error(err);
      loader.innerHTML = `<div class="loader-text" style="color: #f43f5e;">Stitching error: ${err.message}</div>`;
    }
  }

  // Zoom mode toggling
  function toggleZoom() {
    if (zoomMode === 'fit') {
      zoomMode = 'actual';
      previewContainer.classList.remove('fit');
      previewContainer.classList.add('actual');
      btnZoom.querySelector('span').textContent = 'Fit to Screen';
      btnZoom.querySelector('svg').innerHTML = `
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        <line x1="8" y1="11" x2="14" y2="11"></line>
      `;
    } else {
      zoomMode = 'fit';
      previewContainer.classList.remove('actual');
      previewContainer.classList.add('fit');
      btnZoom.querySelector('span').textContent = 'Actual Size';
      btnZoom.querySelector('svg').innerHTML = `
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        <line x1="11" y1="8" x2="11" y2="14"></line>
        <line x1="8" y1="11" x2="14" y2="11"></line>
      `;
    }
  }

  btnZoom.addEventListener('click', toggleZoom);
  screenshotImg.addEventListener('click', toggleZoom);

  // Copy click handler
  btnCopy.addEventListener('click', async () => {
    if (!finalBlob) {
      showToast('Rendering screenshot. Please wait...');
      return;
    }

    try {
      await navigator.clipboard.write([
        new ClipboardItem({ [finalBlob.type]: finalBlob })
      ]);
      showToast('Copied to Clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
      showToast('Clipboard block. Please use download.');
    }
  });

  // Download click handler
  btnDownload.addEventListener('click', () => {
    if (!finalDataUrl) {
      showToast('Rendering screenshot. Please wait...');
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const link = document.createElement('a');
    link.download = `screenshot_${timestamp}.png`;
    link.href = finalDataUrl;
    link.click();
    showToast('Screenshot downloaded!');
  });

  // Execute stitch
  stitchScreenshot();
});
