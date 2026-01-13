import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing-page.html',
  styleUrls: ['./landing-page.css']
})
export class LandingPageComponent {
  currentYear: number;
  imageVersion: string;

  constructor() {
    this.currentYear = new Date().getFullYear();
    // Cache-busting dynamique pour forcer le rechargement des images
    this.imageVersion = '?v=' + Date.now();
  }
}