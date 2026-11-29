import { Component, computed, input, output } from '@angular/core';
import type { UserRow } from '../../../shared/interfaces/UserRow';
import type { UserFilters } from '../../../shared/interfaces/UserFilters';
import type { UserPredicate } from '../../../shared/custom-types/UserPredicate';

const emptyFilters: UserFilters = { type: '', credits: '', status: '', from: '', to: '', otp: '', state: '' };

@Component({
  imports: [],
  selector: 'app-filter',
  styleUrl: './filter.css',
  templateUrl: './filter.html',
})
export class Filter {
  readonly users = input<readonly UserRow[]>([]);
  readonly salesMode = input(false);
  readonly filterChange = output<UserPredicate>();
  readonly states = computed(() => [...new Set(this.users().map(user => user.state))].sort());
  private filters = emptyFilters;

  restoreFilters(form: HTMLFormElement, body: HTMLElement): void {
    for (const [name, value] of Object.entries(this.filters)) {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) {
        field.value = value;
      }
    }
    body.scrollTop = 0;
  }

  resetFilters(form: HTMLFormElement): void {
    form.reset();
    this.setFilters(emptyFilters);
  }

  applyFilters(
    event: SubmitEvent, form: HTMLFormElement, panel: HTMLElement, toDate: HTMLInputElement,
  ): void {
    event.preventDefault();
    const data = new FormData(form);
    const read = (field: keyof UserFilters) => String(data.get(field) ?? '');
    const from = read('from');
    const to = read('to');
    if (from && to && from > to) {
      toDate.setCustomValidity('Choose an end date on or after the start date.');
      toDate.reportValidity();
      return;
    }
    this.setFilters({
      type: read('type'), credits: read('credits'), status: read('status'),
      from, to, otp: read('otp'), state: read('state'),
    });
    panel.hidePopover();
  }

  private setFilters(filters: UserFilters): void {
    this.filters = filters;
    const { type, credits, status, from, to, otp, state } = filters;
    const fromTime = from ? Date.parse(from + 'T00:00:00+05:30') : -Infinity;
    const toTime = to ? Date.parse(to + 'T00:00:00+05:30') + 86_400_000 : Infinity;

    this.filterChange.emit(user => {
      const joined = Date.parse(user.joined);
      return (!type || (user.type ?? 'student') === type)
        && (!credits || ((user.referralCredits ?? 0) > 0) === (credits === 'with'))
        && (!status || (user.enabled !== false) === (status === 'enabled'))
        && (!otp || (user.otpVerified === true) === (otp === 'verified'))
        && (!state || user.state === state)
        && joined >= fromTime && joined < toTime;
    });
  }
}
