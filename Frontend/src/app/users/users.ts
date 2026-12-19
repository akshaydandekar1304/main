import { ActionMenu } from '../components/partials/action-menu/action-menu';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import type { SortField } from './SortField';
import type { NewUserDetails } from './NewUserDetails';
import type { UserSort } from './UserSort';
import type { UserAction } from './UserAction';
import type { UserPredicate } from '../shared/custom-types/UserPredicate';

import { actionIcons } from '../shared/action-icons';
import { AddNewUser } from './add-new-user/add-new-user';
import { Filter } from '../components/partials/filter/filter';
import { Pagination } from '../components/partials/pagination/pagination';
import { Search } from '../components/partials/search/search';
import type { UserRow } from '../shared/interfaces/UserRow';
import { PortalDataApi } from '../services/portal-data';
import { apiError } from '../services/api-error';

@Component({
  imports: [ActionMenu, AddNewUser, DatePipe, Filter, Pagination, Search],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users {
  private readonly api = inject(PortalDataApi);
  readonly users = signal<UserRow[]>([]);
  readonly error = signal('');
  readonly userHandles = computed(() => this.users().map(user => user.handle));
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

  readonly pageSize = signal(10);
  readonly page = linkedSignal<number, number>({
    source: () => Math.max(1, Math.ceil(this.visibleUsers().length / this.pageSize())),
    computation: (pageCount, previous) => Math.min(previous?.value ?? 1, pageCount),
  });
  readonly pagedUsers = computed(() => {
    const size = this.pageSize();
    const start = (this.page() - 1) * size;
    return this.visibleUsers().slice(start, start + size);
  });

  constructor() {
    this.api.users().subscribe({ next: rows => this.users.set(rows), error: () => this.error.set('Could not load users from MongoDB.') });
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  sortBy(field: SortField): void {
    this.page.set(1);
    this.sort.update(current => ({ field, ascending: current.field !== field || !current.ascending }));
  }

  setUserEnabled(id: number, enabled: boolean): void {
    this.api.updateUser(id, { enabled }).subscribe({
      next: updated => this.users.update(users => users.map(user => user.id === id ? updated : user)),
      error: error => this.error.set(apiError(error, 'Could not save this user setting.')),
    });
  }

  sortDirection(field: SortField): 'ascending' | 'descending' | null {
    const sort = this.sort();
    return sort.field === field ? (sort.ascending ? 'ascending' : 'descending') : null;
  }

  addUser(details: NewUserDetails): void {
    this.api.addUser(details).subscribe({
      next: user => { this.page.set(1); this.users.update(users => [user, ...users]); },
      error: error => this.error.set(apiError(error, 'Could not add this user.')),
    });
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
