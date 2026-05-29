import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass],
  template: `
    <header class="glass-nav">
      <div class="container nav-container">
        <a routerLink="/inicio" class="nav-logo">
          <svg class="logo-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            <path d="M12 3a9 9 0 0 1 8.3 5.3"/>
            <circle cx="12" cy="12" r="1" fill="currentColor"/>
          </svg>
          <span class="logo-text">Gourmet<span class="accent-dot">.</span></span>
        </a>

        <!-- Desktop Menu -->
        <nav class="nav-menu">
          <a routerLink="/inicio" routerLinkActive="active" class="nav-link">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Explorar
          </a>
          <a routerLink="/favoritos" routerLinkActive="active" class="nav-link">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            Favoritos
          </a>
          <a routerLink="/agregar" class="btn btn-primary btn-nav">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Nueva Receta
          </a>
        </nav>

        <!-- Mobile Menu Toggle Button -->
        <button class="mobile-toggle" (click)="toggleMobileMenu()" aria-label="Toggle menu">
          @if (!isMobileMenuOpen()) {
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          } @else {
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          }
        </button>
      </div>

      <!-- Mobile Dropdown Menu -->
      <div class="mobile-menu" [ngClass]="{ 'is-open': isMobileMenuOpen() }">
        <div class="mobile-menu-inner container">
          <a routerLink="/inicio" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Explorar Recetas
          </a>
          <a routerLink="/favoritos" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            Mis Favoritos
          </a>
          <a routerLink="/agregar" class="btn btn-primary w-full text-center" (click)="closeMobileMenu()">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-icon"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Crear Nueva Receta
          </a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .nav-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 72px;
    }

    .nav-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-main);
      font-family: var(--font-serif);
      transition: var(--transition);
    }

    .nav-logo:hover {
      opacity: 0.9;
    }

    .logo-icon {
      width: 28px;
      height: 28px;
      color: var(--primary);
      stroke-width: 2.5;
      animation: logoFloat 3s ease-in-out infinite;
    }

    @keyframes logoFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }

    .accent-dot {
      color: var(--primary);
    }

    .nav-menu {
      display: flex;
      align-items: center;
      gap: 32px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text-muted);
      padding: 8px 12px;
      border-radius: 12px;
      transition: var(--transition);
      position: relative;
    }

    .nav-link:hover {
      color: var(--primary);
      background-color: rgba(217, 119, 6, 0.05);
    }

    .nav-link.active {
      color: var(--primary);
    }

    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: -12px;
      left: 12px;
      right: 12px;
      height: 3px;
      background-color: var(--primary);
      border-radius: 10px;
      animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes slideIn {
      from { transform: scaleX(0); opacity: 0; }
      to { transform: scaleX(1); opacity: 1; }
    }

    .nav-icon {
      width: 18px;
      height: 18px;
    }

    .btn-nav {
      padding: 8px 18px;
      font-size: 0.9rem;
      border-radius: var(--radius-sm);
    }

    .mobile-toggle {
      display: none;
      background: none;
      border: none;
      color: var(--text-main);
      cursor: pointer;
      padding: 8px;
      border-radius: 8px;
      transition: var(--transition);
    }

    .mobile-toggle:hover {
      background-color: rgba(0, 0, 0, 0.03);
    }

    /* Mobile Dropdown Menu style */
    .mobile-menu {
      display: none;
      position: fixed;
      top: 73px;
      left: 0;
      width: 100%;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border-color);
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
      z-index: 99;
      transform: translateY(-10px);
      opacity: 0;
      pointer-events: none;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .mobile-menu.is-open {
      transform: translateY(0);
      opacity: 1;
      pointer-events: auto;
    }

    .mobile-menu-inner {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .mobile-link {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-main);
      padding: 12px 16px;
      border-radius: 12px;
      transition: var(--transition);
    }

    .mobile-link:hover, .mobile-link.active {
      color: var(--primary);
      background-color: rgba(217, 119, 6, 0.05);
    }

    .inline-icon {
      display: inline-block;
      vertical-align: middle;
      margin-right: 6px;
    }

    .w-full {
      width: 100%;
    }

    /* Responsive Adjustments */
    @media (max-width: 768px) {
      .nav-menu {
        display: none;
      }
      .mobile-toggle {
        display: block;
      }
      .mobile-menu {
        display: block;
      }
    }
  `]
})
export class NavbarComponent {
  isMobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((val) => !val);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }
}
