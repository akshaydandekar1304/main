import { DatePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import type { SortField } from '../../../shared/custom-types/SortField';
import type { UserSort } from '../../../shared/interfaces/UserSort';
import type { UserAction } from '../../../shared/interfaces/UserAction';
import type { UserPredicate } from '../../../shared/custom-types/UserPredicate';

import { actionIcons } from '../../../shared/action-icons';
import { Filter } from '../../partials/filter/filter';
import { Search } from '../../partials/search/search';
import type { UserRow } from '../../../shared/interfaces/UserRow';

const sampleUsers: UserRow[] = [
  { id: 13048, name: 'Sam Kapoor', email: 'sam@example.com', phone: '5550101', handle: '@sam', state: 'Madhya Pradesh', joined: '2026-11-29T14:11:00+05:30', referralCredits: 20, otpVerified: true },
  { id: 13047, name: 'Chandra Rao', email: 'chandra@example.com', phone: '5550102', handle: '@chandra', state: 'Madhya Pradesh', joined: '2026-11-29T11:34:00+05:30' },
  { id: 13046, name: 'Asha Verma', email: 'asha@example.com', phone: '5550103', handle: '@asha', state: 'Madhya Pradesh', joined: '2026-11-28T14:53:00+05:30' },
  { id: 13045, name: 'Sanjay Mehta', email: 'sanjay@example.com', phone: '5550104', handle: '@sanjay', state: 'Chhattisgarh', joined: '2026-11-28T08:22:00+05:30', type: 'staff', otpVerified: true },
  { id: 13044, name: 'Vidya Shah', email: 'vidya@example.com', phone: '5550105', handle: '@vidya', state: 'Madhya Pradesh', joined: '2026-11-28T00:25:00+05:30' },
];

@Component({
  imports: [DatePipe, Filter, Search],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users {
  readonly users = signal(sampleUsers);
  readonly matchesSearch = signal<UserPredicate>(() => true);
  readonly matchesFilters = signal<UserPredicate>(() => true);
  readonly sort = signal<UserSort>({ field: 'id', ascending: false });
  readonly selectedUser = signal<UserRow | null>(null);
  readonly actionGroups: readonly (readonly UserAction[])[] = [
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
  readonly actionIcons = actionIcons;
  readonly visibleUsers = computed(() => {
    const matchesSearch = this.matchesSearch();
    const matchesFilters = this.matchesFilters();
    const { field: sortField, ascending } = this.sort();

    return this.users()
      .filter(user => matchesFilters(user) && matchesSearch(user))
      .sort((first, second) => {
        const order = sortField === 'id' ? first.id - second.id
          : sortField === 'joined' ? Date.parse(first.joined) - Date.parse(second.joined)
          : first.name.localeCompare(second.name);
        return ascending ? order : -order;
      });
  });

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
