import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top"><a routerLink="/"><h1>Equipment Monitor</h1></a></header>
    <main><router-outlet /></main>
  `,
})
export class App {}
