// ============================================================================
// UIStore — global UI state (theme, sidebar, toasts).
//
// Demonstrates a small, focused store vs. god-stores that mix everything.
// Still provided via Context — not a singleton import.
// ============================================================================

import { makeAutoObservable } from 'mobx';

export class UIStore {
  sidebarOpen = true;
  theme = 'light';
  toasts = [];

  #nextToastId = 0;

  constructor() {
    makeAutoObservable(this);
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  setTheme(theme) {
    this.theme = theme;
  }

  addToast(message, type = 'info') {
    const id = ++this.#nextToastId;
    this.toasts.push({ id, message, type });
    // Auto-dismiss is a side effect — run outside the action
    setTimeout(() => this.removeToast(id), 3000);
    return id;
  }

  removeToast(id) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }
}
