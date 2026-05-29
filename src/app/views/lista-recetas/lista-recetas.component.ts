import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { NgFor, NgIf, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RecipeService } from '../../services/recipe.service';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card.component';
import { Recipe } from '../../models/recipe.model';

@Component({
  selector: 'app-lista-recetas',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, RouterLink, FormsModule, RecipeCardComponent],
  template: `
    <main class="container page-content animate-fade-in">
      <!-- Page Header -->
      <header class="page-header">
        <div class="header-content">
          <span class="sub-title">{{ isFavoritesView() ? 'Tus Joyas Gastronómicas' : 'Explora & Cocina' }}</span>
          <h1 class="main-title">{{ isFavoritesView() ? 'Mis Recetas Favoritas' : 'Recetas de la Casa' }}</h1>
          <p class="header-desc">
            {{ isFavoritesView() 
              ? 'Colección de tus recetas más queridas listas para preparar e impresionar a tus invitados.' 
              : 'Descubre platos espectaculares diseñados por chefs experimentados con guías paso a paso detalladas.' 
            }}
          </p>
        </div>
      </header>

      <!-- Filter Bar -->
      <section class="filter-section">
        <!-- Search Input -->
        <div class="search-box">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Buscar por nombre o ingrediente..." 
            class="search-input"
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
          />
          <button *ngIf="searchQuery()" (click)="searchQuery.set('')" class="clear-search-btn" aria-label="Limpiar búsqueda">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <!-- Dificulty Pill Filters -->
        <div class="difficulty-filters">
          <button 
            *ngFor="let option of difficultyOptions"
            class="filter-pill"
            [ngClass]="{ 'active': activeDifficulty() === option }"
            (click)="activeDifficulty.set(option)"
          >
            {{ option }}
          </button>
        </div>
      </section>

      <!-- Grid or Empty State -->
      <div *ngIf="filteredRecipes().length > 0; else emptyState" class="grid-recipes">
        <app-recipe-card 
          *ngFor="let item of filteredRecipes(); trackBy: trackByRecipeId"
          [recipe]="item"
          (toggleFavorite)="onToggleFavorite($event)"
        ></app-recipe-card>
      </div>

      <!-- Empty State -->
      <ng-template #emptyState>
        <div class="empty-state-card animate-fade-in">
          <div class="empty-icon-wrapper">
            <svg class="empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 class="empty-title">No encontramos recetas</h2>
          <p class="empty-text">
            {{ isFavoritesView() && recipeService.recipes().length > 0
              ? 'Aún no tienes recetas marcadas como favoritas. ¡Explora las recetas principales y haz clic en el corazón!'
              : 'No hay recetas que coincidan con los criterios de búsqueda o dificultad actuales.' 
            }}
          </p>
          <div class="empty-actions">
            <button 
              *ngIf="searchQuery() || activeDifficulty() !== 'Todas'"
              (click)="resetFilters()" 
              class="btn btn-outline"
            >
              Restablecer Filtros
            </button>
            <a 
              *ngIf="!isFavoritesView() || recipeService.recipes().length === 0"
              routerLink="/agregar" 
              class="btn btn-primary"
            >
              Agregar Nueva Receta
            </a>
            <a 
              *ngIf="isFavoritesView() && recipeService.recipes().length > 0"
              routerLink="/inicio" 
              class="btn btn-primary"
            >
              Explorar Catálogo
            </a>
          </div>
        </div>
      </ng-template>
    </main>
  `,
  styles: [`
    .page-content {
      padding-top: 40px;
      padding-bottom: 80px;
    }

    .page-header {
      margin-bottom: 40px;
      position: relative;
    }

    .header-content {
      max-width: 650px;
    }

    .sub-title {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 8px;
      display: inline-block;
    }

    .main-title {
      font-size: 2.8rem;
      font-weight: 800;
      margin-bottom: 16px;
      line-height: 1.15;
      color: #111827;
      letter-spacing: -0.02em;
    }

    .header-desc {
      font-size: 1.1rem;
      color: var(--text-muted);
      line-height: 1.6;
    }

    .filter-section {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      margin-bottom: 32px;
      background: rgba(255, 255, 255, 0.5);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 16px 24px;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }

    .search-box {
      position: relative;
      flex-grow: 1;
      max-width: 480px;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      width: 20px;
      height: 20px;
      color: var(--text-light);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      font-family: var(--font-sans);
      font-size: 0.95rem;
      padding: 12px 16px 12px 48px;
      border: 1px solid var(--border-color);
      border-radius: 50px;
      background-color: #ffffff;
      color: var(--text-main);
      outline: none;
      transition: var(--transition);
    }

    .search-input:focus {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
    }

    .clear-search-btn {
      position: absolute;
      right: 16px;
      background: none;
      border: none;
      color: var(--text-light);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      border-radius: 50%;
      transition: var(--transition);
    }

    .clear-search-btn:hover {
      color: var(--text-main);
      background-color: rgba(0, 0, 0, 0.05);
    }

    .difficulty-filters {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .filter-pill {
      font-family: var(--font-sans);
      font-weight: 600;
      font-size: 0.88rem;
      padding: 10px 20px;
      border-radius: 50px;
      border: 1px solid var(--border-color);
      background-color: #ffffff;
      color: var(--text-muted);
      cursor: pointer;
      transition: var(--transition);
    }

    .filter-pill:hover {
      color: var(--text-main);
      border-color: var(--text-light);
      transform: translateY(-1px);
    }

    .filter-pill.active {
      background-color: var(--primary-light);
      color: var(--primary-hover);
      border-color: var(--primary);
    }

    /* Empty State Style */
    .empty-state-card {
      background: #ffffff;
      border-radius: var(--radius-lg);
      padding: 64px 32px;
      text-align: center;
      max-width: 550px;
      margin: 40px auto 0 auto;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .empty-icon-wrapper {
      width: 72px;
      height: 72px;
      background-color: var(--primary-light);
      color: var(--primary);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .empty-icon {
      width: 36px;
      height: 36px;
    }

    .empty-title {
      font-size: 1.6rem;
      color: #111827;
      margin-top: 8px;
    }

    .empty-text {
      font-size: 0.95rem;
      color: var(--text-muted);
      line-height: 1.6;
      margin-bottom: 12px;
    }

    .empty-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* Responsive grid and filters */
    @media (max-width: 900px) {
      .filter-section {
        flex-direction: column;
        align-items: stretch;
      }
      .search-box {
        max-width: 100%;
      }
    }

    @media (max-width: 480px) {
      .main-title {
        font-size: 2.2rem;
      }
      .page-content {
        padding-top: 24px;
      }
    }
  `]
})
export class ListaRecetasComponent implements OnInit {
  readonly recipeService = inject(RecipeService);
  private readonly route = inject(ActivatedRoute);

  // States
  isFavoritesView = signal(false);
  searchQuery = signal('');
  activeDifficulty = signal('Todas');

  readonly difficultyOptions = ['Todas', 'Fácil', 'Medio', 'Difícil'];

  ngOnInit(): void {
    // Check if the current route is for Favorites
    this.route.url.subscribe((segments) => {
      const isFav = segments.some((seg) => seg.path === 'favoritos');
      this.isFavoritesView.set(isFav);
    });
  }

  // Reactive computed recipe list
  readonly filteredRecipes = computed(() => {
    let list = this.recipeService.recipes();

    // Filter by favorites if applicable
    if (this.isFavoritesView()) {
      list = list.filter((r) => r.isFavorite);
    }

    // Filter by difficulty
    const diff = this.activeDifficulty();
    if (diff !== 'Todas') {
      list = list.filter((r) => r.difficulty === diff);
    }

    // Filter by search query (case-insensitive on name or ingredients)
    const query = this.searchQuery().trim().toLowerCase();
    if (query) {
      list = list.filter((r) => 
        r.name.toLowerCase().includes(query) ||
        r.description.toLowerCase().includes(query) ||
        r.ingredients.some((ing) => ing.toLowerCase().includes(query))
      );
    }

    return list;
  });

  onToggleFavorite(id: string): void {
    this.recipeService.toggleFavorite(id);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.activeDifficulty.set('Todas');
  }

  trackByRecipeId(index: number, item: Recipe): string {
    return item.id;
  }
}
