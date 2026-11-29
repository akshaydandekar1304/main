import { DatePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';

import { Filter } from '../../partials/filter/filter';
import type { UserRow } from '../../../shared/interfaces/UserRow';

type SearchField = 'phone' | 'email' | 'name';
type SortField = 'id' | 'name' | 'joined';

const sampleUsers: UserRow[] = [
  { id: 13048, name: 'Sam Kapoor', email: 'sam@example.com', phone: '5550101', handle: '@sam', state: 'Madhya Pradesh', joined: '2026-11-29T14:11:00+05:30', referralCredits: 20, otpVerified: true },
  { id: 13047, name: 'Chandra Rao', email: 'chandra@example.com', phone: '5550102', handle: '@chandra', state: 'Madhya Pradesh', joined: '2026-11-29T11:34:00+05:30' },
  { id: 13046, name: 'Asha Verma', email: 'asha@example.com', phone: '5550103', handle: '@asha', state: 'Madhya Pradesh', joined: '2026-11-28T14:53:00+05:30' },
  { id: 13045, name: 'Sanjay Mehta', email: 'sanjay@example.com', phone: '5550104', handle: '@sanjay', state: 'Chhattisgarh', joined: '2026-11-28T08:22:00+05:30', type: 'staff', otpVerified: true },
  { id: 13044, name: 'Vidya Shah', email: 'vidya@example.com', phone: '5550105', handle: '@vidya', state: 'Madhya Pradesh', joined: '2026-11-28T00:25:00+05:30' },
];

@Component({
  imports: [DatePipe, Filter],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users {
  readonly users = signal(sampleUsers);
  private readonly search = signal<{ field: SearchField; value: string }>({ field: 'phone', value: '' });
  readonly matchesFilters = signal<(user: UserRow) => boolean>(() => true);
  readonly sort = signal<{ field: SortField; ascending: boolean }>({ field: 'id', ascending: false });
  readonly selectedUser = signal<UserRow | null>(null);
  readonly actionGroups: readonly (readonly {
    label: string;
    icon: keyof Users['actionIcons'];
    action?: 'details' | 'enabled';
  }[])[] = [
    [
      { label: 'View User Details', icon: 'view', action: 'details' },
      { label: 'Enabled', icon: 'info', action: 'enabled' },
      { label: 'Edit Profile', icon: 'edit' },
      { label: 'Withdraw Credit', icon: 'view' },
    ],
    [
      { label: 'Reset Password', icon: 'reset' },
      { label: 'Reset Device ID', icon: 'reset' },
    ],
    [
      { label: 'Add Remark', icon: 'edit' },
      { label: 'View Purchases', icon: 'view' },
      { label: 'View User Report', icon: 'view' },
      { label: 'WhatsApp Chat', icon: 'chat' },
    ],
  ];
  readonly actionIcons = {
    view: 'M12 4C6 4 2 8 1 12c1 4 5 8 11 8s10-4 11-8c-1-4-5-8-11-8Zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
    info: 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm-1 10h2v7h-2Zm1-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z',
    edit: 'm3 15 11-11a3 3 0 0 1 4 0l2 2a3 3 0 0 1 0 4L9 21l-7 1Zm11-9 4 4 1-1a1 1 0 0 0 0-2l-2-2a1 1 0 0 0-2 0Z',
    reset: 'M20 3v6h-6l2.3-2.3A7 7 0 0 0 5 12H3a9 9 0 0 1 14.7-7L20 3ZM4 21v-6h6l-2.3 2.3A7 7 0 0 0 19 12h2a9 9 0 0 1-14.7 7L4 21Z',
    chat: 'M6 3h12a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-4l-2 2-2-2H6a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Z',
  };
  readonly visibleUsers = computed(() => {
    const { field, value } = this.search();
    const matchesFilters = this.matchesFilters();
    const { field: sortField, ascending } = this.sort();

    return this.users()
      .filter(user => matchesFilters(user) && user[field].toLowerCase().includes(value))
      .sort((first, second) => {
        const order = sortField === 'id' ? first.id - second.id
          : sortField === 'joined' ? Date.parse(first.joined) - Date.parse(second.joined)
          : first.name.localeCompare(second.name);
        return ascending ? order : -order;
      });
  });

  applySearch(event: SubmitEvent, field: string, query: string): void {
    event.preventDefault();
    if (field === 'phone' || field === 'email' || field === 'name') {
      this.search.set({ field, value: query.trim().toLowerCase() });
    }
  }

  sortBy(field: SortField): void {
    this.sort.update(current => ({ field, ascending: current.field !== field || !current.ascending }));
  }

  setUserEnabled(id: number, enabled: boolean): void {
    this.users.update(users => users.map(user => user.id === id ? { ...user, enabled } : user));
  }

  sortDirection(field: SortField): 'ascending' | 'descending' | null {
    const sort = this.sort();
    return sort.field === field ? (sort.ascending ? 'ascending' : 'descending') : null;
  }

  addUser(event: SubmitEvent, form: HTMLFormElement, dialog: HTMLDialogElement): void {
    event.preventDefault();
    const fields = new FormData(form);
    const name = String(fields.get('name')).trim();
    const state = String(fields.get('state')).trim();
    if (!name || !state) return;
    this.users.update(users => [{
      id: Math.max(...users.map(user => user.id)) + 1,
      name,
      state,
      email: String(fields.get('email')).trim(),
      phone: String(fields.get('phone')).trim(),
      handle: String(fields.get('handle')).trim(),
      joined: new Date().toISOString(),
    }, ...users]);
    form.reset();
    dialog.close();
  }

  exportUsers(): void {
    const rows = this.visibleUsers().map(user =>
      [user.id, user.name, user.email, user.phone, user.handle, user.state, user.joined]
        .map(value => {
          const cell = String(value);
          const safeCell = /^[\s]*[=+@-]|^[\t\r\n]/.test(cell) ? "'" + cell : cell;
          return '"' + safeCell.replaceAll('"', '""') + '"';
        }).join(','),
    );
    const url = URL.createObjectURL(new Blob(
      [['ID,Name,Email,Phone,Handle,State,Date', ...rows].join('\r\n')],
      { type: 'text/csv;charset=utf-8' },
    ));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'users.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
