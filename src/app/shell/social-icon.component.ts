import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-social-icon',
  standalone: true,
  template: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    @switch (id) {
      @case ('facebook') { <path d="M14.2 8.6h2.5V5.2h-2.9c-2.3 0-3.9 1.6-3.9 3.9v2.3H7.4v3.3h2.5V21h3.4v-6.3h2.6l.5-3.3h-3.1V9.5c0-.5.3-.9.9-.9z" fill="currentColor" stroke="none"/> }
      @case ('instagram') { <rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/> }
      @case ('tiktok') { <path d="M14.2 3.8v10.4a3.4 3.4 0 1 1-3.4-3.4"/><path d="M14.2 3.8c.3 2.4 1.9 4 4.3 4.3"/> }
      @case ('whatsapp') { <path d="M12 3.4a8.5 8.5 0 0 0-7.3 12.9l-1.2 4.3 4.4-1.2A8.5 8.5 0 1 0 12 3.4z"/><path d="M9.2 8.4c.2 2.7 2.7 5.4 6 6.4l1.1-1.2-2-1.1-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-1-2z" fill="currentColor" stroke="none"/> }
    }
  </svg>`,
  host: { style: 'display:inline-flex' }
})
export class SocialIconComponent { @Input({ required: true }) id!: string; }
