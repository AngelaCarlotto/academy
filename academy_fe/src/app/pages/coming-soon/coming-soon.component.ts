import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-coming-soon',
  imports: [RouterLink],
  template: `
    <div class="container mt-5 text-center">
      <h3>{{ title }}</h3>
      <p class="text-muted">Questa sezione è in fase di sviluppo.</p>
      <a routerLink="/dashboard" class="btn btn-outline-primary">Torna alla dashboard</a>
    </div>
  `,
})
export class ComingSoonComponent {
  title: string;

  constructor(route: ActivatedRoute) {
    this.title = route.snapshot.data['title'] ?? 'In arrivo';
  }
}
