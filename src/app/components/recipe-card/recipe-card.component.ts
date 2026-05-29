import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { Recipe } from '../../models/recipe.model';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [RouterLink, NgClass],
  template: `
    <article class="recipe-card animate-fade-in">
      <!-- Recipe Image & Badge Container -->
      <div class="card-image-wrapper">
        <img 
          [src]="recipe().imageUrl" 
          [alt]="recipe().name" 
          class="card-img" 
          loading="lazy"
          (error)="handleImageError($event)"
        />
        <span class="difficulty-badge" [ngClass]="getDifficultyClass(recipe().difficulty)">
          {{ recipe().difficulty }}
        </span>
        <button 
          class="favorite-btn" 
          [ngClass]="{ 'is-favorite': recipe().isFavorite }"
          (click)="onToggleFavorite($event)"
          aria-label="Agregar a favoritos"
        >
          <svg class="heart-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
          </svg>
        </button>
      </div>

      <!-- Recipe Content -->
      <div class="card-body">
        <div class="card-meta">
          <span class="prep-time">
            <svg class="meta-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{ recipe().prepTime }} min
          </span>
          <span class="ingredients-count">
            <svg class="meta-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            {{ recipe().ingredients.length }} ingr.
          </span>
        </div>

        <h3 class="card-title">{{ recipe().name }}</h3>
        <p class="card-desc">{{ recipe().description }}</p>
      </div>

      <!-- Action Footer -->
      <div class="card-footer">
        <a [routerLink]="['/receta', recipe().id]" class="btn-card-action">
          Ver Detalles
          <svg class="arrow-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </article>
  `,
  styles: [`
    .card-image-wrapper {
      position: relative;
      height: 220px;
      width: 100%;
      overflow: hidden;
    }

    .card-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .recipe-card:hover .card-img {
      transform: scale(1.08);
    }

    .difficulty-badge {
      position: absolute;
      top: 16px;
      left: 16px;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      z-index: 2;
    }

    .badge-facil { background-color: #d1fae5; color: #065f46; }
    .badge-medio { background-color: #fef3c7; color: #92400e; }
    .badge-dificil { background-color: #fee2e2; color: #991b1b; }

    .favorite-btn {
      position: absolute;
      top: 16px;
      right: 16px;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      border: none;
      border-radius: 50%;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #9ca3af;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      transition: all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      z-index: 2;
    }

    .favorite-btn:hover {
      transform: scale(1.15);
      background-color: #ffffff;
      color: #ef4444;
    }

    .favorite-btn.is-favorite {
      color: var(--accent);
      background-color: #ffffff;
      animation: heartBeat 0.4s cubic-bezier(0.25, 0.8, 0.25, 1) both;
    }

    .heart-icon {
      width: 18px;
      height: 18px;
      transition: transform 0.2s;
    }

    .favorite-btn:active .heart-icon {
      transform: scale(0.8);
    }

    .card-body {
      padding: 24px;
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .card-meta {
      display: flex;
      gap: 16px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-light);
    }

    .prep-time, .ingredients-count {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .meta-icon {
      width: 15px;
      height: 15px;
    }

    .card-title {
      font-size: 1.35rem;
      color: #111827;
      line-height: 1.3;
      transition: color 0.2s ease;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .recipe-card:hover .card-title {
      color: var(--primary);
    }

    .card-desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin-bottom: 0;
    }

    .card-footer {
      padding: 0 24px 24px 24px;
      background: transparent;
      border-top: none;
    }

    .btn-card-action {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--primary);
      width: 100%;
      padding: 10px;
      border-radius: var(--radius-sm);
      background-color: rgba(217, 119, 6, 0.04);
      transition: var(--transition);
      cursor: pointer;
    }

    .recipe-card:hover .btn-card-action {
      background-color: var(--primary);
      color: #ffffff;
    }

    .arrow-icon {
      width: 14px;
      height: 14px;
      transition: transform 0.25s ease;
    }

    .recipe-card:hover .arrow-icon {
      transform: translateX(4px);
    }

    .w-full {
      width: 100%;
    }
  `]
})
export class RecipeCardComponent {
  recipe = input.required<Recipe>();
  toggleFavorite = output<string>();

  getDifficultyClass(diff: string): string {
    const formatted = diff.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""); // strip accents (e.g. fácil -> facil)
    return `badge-${formatted}`;
  }

  onToggleFavorite(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.toggleFavorite.emit(this.recipe().id);
  }

  handleImageError(event: any): void {
    event.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&auto=format&fit=crop&q=60';
  }
}
