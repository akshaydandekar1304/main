import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import type { NewUserDetails } from '../../../shared/interfaces/NewUserDetails';

@Component({
  selector: 'app-add-new-user',
  styleUrl: './add-new-user.css',
  templateUrl: './add-new-user.html',
})
export class AddNewUser {
  readonly existingHandles = input<readonly string[]>([]);
  readonly userAdded = output<NewUserDetails>();
  readonly usernameError = signal('');

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  submit(event: SubmitEvent, form: HTMLFormElement, dialog: HTMLDialogElement): void {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const username = String(data.get('username')).trim().replace(/^@/, '');
    const phone = String(data.get('phone')).trim();

    if (!name || !username || !phone) return;

    const handles = new Set(this.existingHandles().map(handle => handle.replace(/^@/, '').toLowerCase()));
    if (handles.has(username.toLowerCase())) {
      let suffix = 1;
      while (handles.has((username + suffix).toLowerCase())) suffix++;
      this.usernameError.set(`Username already exists. Try ${username}${suffix}.`);
      const usernameInput = form.elements.namedItem('username');
      if (usernameInput instanceof HTMLInputElement) usernameInput.focus();
      return;
    }

    this.userAdded.emit({ name, email, handle: '@' + username, phone });
    dialog.close();
  }

  reset(form: HTMLFormElement): void {
    form.reset();
    this.usernameError.set('');
  }
}
