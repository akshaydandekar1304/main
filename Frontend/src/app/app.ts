import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ExplorerPanel } from './components/partials/explorer-panel/explorer-panel';
import { Header } from './components/partials/header/header';
import { InstitutionAuth } from './institution-auth/institution-auth';

@Component({
  imports: [ExplorerPanel, Header, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly institution = inject(InstitutionAuth).institution;
  readonly explorerOpen = signal(false);

  toggleExplorer(): void {
    this.explorerOpen.update(open => !open);
  }
}
