import { Injectable, signal } from '@angular/core';

const demoInstitutions = [
  { id: 'hornbill', name: 'Hornbill Institute', loginId: '4006459', password: 'Kakora@123' },
  { id: 'satyendra-pat', name: 'Satyendra PAT institution', loginId: '4006459', password: '12345' },
];

@Injectable({ providedIn: 'root' })
export class InstitutionAuth {
  private readonly session = signal<{ id: string; name: string } | null>(null);
  readonly institution = this.session.asReadonly();

  signIn(loginId: string, password: string): boolean {
    const match = demoInstitutions.find(institution =>
      institution.loginId === loginId.trim() &&
      institution.password === password
    );

    if (!match) {
      return false;
    }

    this.session.set({ id: match.id, name: match.name });
    return true;
  }

  signOut(): void {
    this.session.set(null);
  }
}
