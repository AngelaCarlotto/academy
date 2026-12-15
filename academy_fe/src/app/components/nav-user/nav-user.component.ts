import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { User } from '../../services/auth.service';

@Component({
  selector: 'app-nav-user',
  imports: [NgbDropdownModule],
  templateUrl: './nav-user.component.html',
})
export class NavUserComponent {
  @Input() user: User | null = null;
  @Output('logout') logoutEvent = new EventEmitter<void>();

  logout() { this.logoutEvent.emit(); }
}
