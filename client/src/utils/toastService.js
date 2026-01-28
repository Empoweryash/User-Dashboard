// Simple toast service using window CustomEvent
export function showToast({ message = '', variant = 'success', duration = 3000 } = {}) {
  window.dispatchEvent(new CustomEvent('app:show-toast', { detail: { message, variant, duration } }));
}
