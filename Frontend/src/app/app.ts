import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ExplorerPanel } from './components/partials/explorer-panel/explorer-panel';

@Component({
  imports: [RouterOutlet, ExplorerPanel],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Frontend');
}
