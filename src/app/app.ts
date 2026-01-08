import { Component, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, NavbarComponent, ChatbotComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('myinvoice');
  showNavbar = false;
  showChatbot = true; // Le chatbot est visible sur toutes les pages

  constructor(private router: Router) {
    // Écouter les changements de route pour afficher/masquer la navbar
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const publicRoutes = ['/', '/login', '/create-client'];
        this.showNavbar = !publicRoutes.includes(event.url);
      });
  }
}
