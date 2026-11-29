import { Component, output, signal } from '@angular/core';
import type { SearchField } from '../../../shared/interfaces/SearchField';
import type { UserPredicate } from '../../../shared/custom-types/UserPredicate';

const searchFields: readonly SearchField[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'name', label: 'Name' },
  { key: 'id', label: 'ID' },
  { key: 'handle', label: 'Username' },
  { key: 'state', label: 'State' },
];

@Component({
  imports: [],
  selector: 'app-search',
  styleUrl: './search.css',
  templateUrl: './search.html',
})
export class Search {
  readonly fields = searchFields;
  readonly selectedField = signal<SearchField>(searchFields[0]);
  readonly searchChange = output<UserPredicate>();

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
