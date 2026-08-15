# AnsariSnap 📸

AnsariSnap is a premium, lightweight, and modern Google Chrome extension designed for high-resolution web captures. It supports instant viewport screenshots and full-page vertical scrolling screenshots with automatic stitching and DPI scaling.

---

## Key Features

* **Visible Area Capture**: Instant capture of the active viewport with automatic DPI retina scaling.
* **Full Scrolling Capture**: Automatically scrolls down the page, locks viewport sticky headers, overlays a capture status card, grabs sections sequentially, and stitches them seamlessly on an HTML5 canvas.
* **100% Offline & Private**: Loads fonts locally (zero external network CDNs/requests) and performs all image rendering inside the local browser context. Captured data is cleaned immediately after preview loading.
* **Long Page Truncation Guard**: Automatically stops scrolling at a safety threshold of 50 viewports to protect browser canvas memory, displaying a warning toast when page truncation occurs.
* **Storage Quota Safeguard**: Wraps data transfers in storage write validations to catch Chrome local storage limits gracefully.
* **Branded Theme**: Flat dark cyan `#0E9E90` primary branding, `#4DD9CC` accents, and elegant white-border card layouts.

---

## Installation & Setup

1. Clone or download this repository:
   ```bash
   git clone https://github.com/AakibAnsarime/AnsariSnap.git
   ```
2. Open **Google Chrome** and navigate to:
   ```text
   chrome://extensions/
   ```
3. Enable **Developer mode** using the toggle switch in the top-right corner.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the project directory (`/screenshot`).

---

## Directory Structure

* **`manifest.json`**: Extension descriptor specifying background workers, popup layouts, and permissions.
* **`popup.html` / `popup.css` / `popup.js`**: Popover UI with clean responsive glassmorphic cards and validation handlers.
* **`background.js`**: Background service worker driving coordinates calculations, scrolling control, capture delays, and stitching storage writes.
* **`result.html` / `result.css` / `result.js`**: Stitching canvas dashboard offering zoom toggles (Fit to Screen vs Actual Size), Clipboard Copies, and Direct Downloads.
* **`fonts/`**: Locally bundled **Outfit** font files (weights 300/400/500/600/700) for secure offline execution.
* **`icons/`**: Branded high-res PNG extension icons.
* **`PRIVACY.md`**: Privacy policy explaining data handling boundaries and permissions.

---

## Chrome Web Store Packaging

To compile and ZIP the extension for deployment:
1. Exclude auxiliary files (like backup folders, python generators, or server scripts).
2. ZIP the active workspace folder containing:
   * `manifest.json`
   * `background.js` (minified)
   * `popup.html`, `popup.css`, `popup.js` (minified)
   * `result.html`, `result.css`, `result.js` (minified)
   * `fonts/` & `icons/` folders
   * `PRIVACY.md` & `README.md`
3. Upload the resulting ZIP to your Chrome Web Store Developer Console.
