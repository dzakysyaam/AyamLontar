// Custom Dialog Utility
// Provides custom alert and confirm dialogs to replace browser's default alerts

let dialogContainer = null;

function ensureDialogContainer() {
  if (!dialogContainer) {
    dialogContainer = document.createElement('div');
    dialogContainer.id = 'dialog-container';
    dialogContainer.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 20000;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    `;
    document.body.appendChild(dialogContainer);
  }
  return dialogContainer;
}

function createDialog(content, options = {}) {
  const container = ensureDialogContainer();
  
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    animation: fadeIn 0.2s ease-out;
  `;

  const dialog = document.createElement('div');
  dialog.style.cssText = `
    position: relative;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    max-width: 420px;
    width: 100%;
    animation: slideUp 0.3s ease-out;
    overflow: hidden;
  `;

  dialog.innerHTML = content;

  container.innerHTML = '';
  container.appendChild(overlay);
  container.appendChild(dialog);

  // Add animation styles if not already present
  if (!document.getElementById('dialog-styles')) {
    const style = document.createElement('style');
    style.id = 'dialog-styles';
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slideUp {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
  }

  return { container, overlay, dialog };
}

// Custom Alert
export function customAlert(message, title = 'Pemberitahuan') {
  return new Promise((resolve) => {
    const { container, overlay, dialog } = createDialog(`
      <div style="padding: 24px;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
          <div style="width: 40px; height: 40px; border-radius: 50%; background: #3b82f6; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg width="20" height="20" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 style="margin: 0; font-size: 1.125rem; font-weight: 700; color: #111827;">${title}</h3>
        </div>
        <p style="margin: 0 0 24px 0; color: #6b7280; line-height: 1.5; padding-left: 52px;">${message}</p>
        <div style="display: flex; justify-content: flex-end;">
          <button class="dialog-btn-primary" style="padding: 10px 24px; background: #3b82f6; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">OK</button>
        </div>
      </div>
    `);

    const btn = dialog.querySelector('.dialog-btn-primary');
    const close = () => {
      container.style.display = 'none';
      resolve();
    };

    btn.onclick = close;
    overlay.onclick = close;

    container.style.display = 'flex';
    btn.focus();
  });
}

// Custom Confirm
export function customConfirm(message, title = 'Konfirmasi') {
  return new Promise((resolve) => {
    const { container, overlay, dialog } = createDialog(`
      <div style="padding: 24px;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
          <div style="width: 40px; height: 40px; border-radius: 50%; background: #f59e0b; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg width="20" height="20" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
          </div>
          <h3 style="margin: 0; font-size: 1.125rem; font-weight: 700; color: #111827;">${title}</h3>
        </div>
        <p style="margin: 0 0 24px 0; color: #6b7280; line-height: 1.5; padding-left: 52px;">${message}</p>
        <div style="display: flex; justify-content: flex-end; gap: 12px;">
          <button class="dialog-btn-cancel" style="padding: 10px 24px; background: #f3f4f6; color: #374151; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">Batal</button>
          <button class="dialog-btn-confirm" style="padding: 10px 24px; background: #ef4444; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">Ya</button>
        </div>
      </div>
    `);

    const cancelBtn = dialog.querySelector('.dialog-btn-cancel');
    const confirmBtn = dialog.querySelector('.dialog-btn-confirm');

    const close = (result) => {
      container.style.display = 'none';
      resolve(result);
    };

    cancelBtn.onclick = () => close(false);
    confirmBtn.onclick = () => close(true);
    
    // Close on overlay click returns false
    overlay.onclick = () => close(false);

    container.style.display = 'flex';
    cancelBtn.focus();
  });
}

// Replace global alert and confirm
if (typeof window !== 'undefined') {
  window.customAlert = customAlert;
  window.customConfirm = customConfirm;
}
