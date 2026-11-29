import { Component, output, signal } from '@angular/core';
import type { UserRow } from '../../../shared/interfaces/UserRow';

const searchFields = [
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'name', label: 'Name' },
  { key: 'id', label: 'ID' },
  { key: 'handle', label: 'Username' },
  { key: 'state', label: 'State' },
] as const;

type SearchField = (typeof searchFields)[number];

@Component({
  imports: [],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})
export class Search {
  readonly fields = searchFields;
  readonly selectedField = signal<SearchField>(searchFields[0]);
  readonly searchChange = output<(user: UserRow) => boolean>();

  selectField(field: SearchField, picker: HTMLElement, queryInput: HTMLInputElement): void {
    this.selectedField.set(field);
    picker.hidePopover();
    queryInput.focus();
  }

  submitSearch(event: Event, query: string): void {
    event.preventDefault();
    const { key } = this.selectedField();
    const value = query.trim().toLowerCase();
    this.searchChange.emit(user => String(user[key]).toLowerCase().includes(value));
  }
}
