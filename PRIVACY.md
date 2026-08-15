# Privacy Policy for AnsariSnap

**Last updated:** August 15, 2026

AnsariSnap is a Chrome extension that captures screenshots of the visible viewport or full scrolling page of the website you are currently viewing.

## Data Collection

AnsariSnap does **not** collect, transmit, sell, or share any personal data, browsing history, or screenshot content with AnsariSnap's developer, any third party, or any external server.

## How Screenshots Are Handled

- Screenshots are captured entirely within your local browser using Chrome's built-in `captureVisibleTab` API.
- Captured image data is temporarily stored using the `chrome.storage.local` API, solely on your own device, so that it can be displayed on the extension's result page immediately after capture.
- This temporary data is automatically deleted from local storage once it has been loaded onto the result page.
- No screenshot, page content, URL, or any other data ever leaves your device. AnsariSnap has no backend server and makes no network requests to transmit user data.

## Permissions Used

- **activeTab / scripting** — used only when you click the extension icon, to inject the capture script into the current tab and read page dimensions needed for capturing.
- **storage / unlimitedStorage** — used only to temporarily hold captured screenshot image data locally on your device between the moment of capture and the moment it is displayed on the result page. This data is cleared immediately after use and is never transmitted anywhere.

## Third-Party Services

AnsariSnap does not use any analytics, advertising, or tracking services. All fonts and assets used by the extension are bundled locally within the extension package; no external network requests are made at runtime.

## Changes to This Policy

If this policy changes in the future, the updated version will be posted at this same URL with a revised "Last updated" date.

## Contact

If you have any questions about this privacy policy, please open an issue on the project's GitHub repository.
