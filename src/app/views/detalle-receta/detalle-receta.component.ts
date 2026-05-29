import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';

@Component({
  selector: 'app-detalle-receta',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, RouterLink],
  template: `
    <main *ngIf="recipe(); else notFound" class="animate-fade-in pb-80">
      <!-- Premium Hero Section -->
      <section class="hero-section">
        <div class="hero-image-wrapper">
          <img 
            [src]="recipe()!.imageUrl" 
            [alt]="recipe()!.name" 
            class="hero-img" 
            (error)="handleImageError($event)"
          />
          <div class="hero-overlay"></div>
        </div>

        <div class="container hero-content-container">
          <a routerLink="/inicio" class="back-link-light">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Volver a Recetas
          </a>

          <div class="hero-text-block">
            <div class="hero-badges">
              <span class="difficulty-tag" [ngClass]="getDifficultyClass(recipe()!.difficulty)">
                {{ recipe()!.difficulty }}
              </span>
              <span class="prep-tag">
                <svg class="meta-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {{ recipe()!.prepTime }} minutos
              </span>
            </div>
            <h1 class="recipe-title">{{ recipe()!.name }}</h1>
            <p class="recipe-description">{{ recipe()!.description }}</p>
          </div>
        </div>
      </section>

      <!-- Content Section -->
      <div class="container main-content-grid">
        <!-- Sidebar Actions & Chef Progress -->
        <aside class="sidebar-column">
          <!-- Quick Actions Card -->
          <div class="glass-card actions-card">
            <h3 class="card-subtitle">Administrar</h3>
            <div class="action-buttons-list">
              <button 
                class="btn btn-outline w-full justify-start" 
                [ngClass]="{ 'active-favorite': recipe()!.isFavorite }"
                (click)="onToggleFavorite()"
              >
                <svg class="heart-icon inline-svg" [ngClass]="{ 'beating': recipe()!.isFavorite }" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                </svg>
                {{ recipe()!.isFavorite ? 'Quitar de Favoritos' : 'Marcar como Favorito' }}
              </button>
              
              <a [routerLink]="['/editar', recipe()!.id]" class="btn btn-secondary w-full justify-start">
                <svg class="inline-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar Receta
              </a>

              <button class="btn btn-danger w-full justify-start" (click)="showDeleteModal.set(true)">
                <svg class="inline-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Eliminar Receta
              </button>
            </div>
          </div>

          <!-- Chef Mode Kitchen Progress Card -->
          <div class="glass-card progress-card">
            <h3 class="card-subtitle">Modo Cocinero 🧑‍🍳</h3>
            <p class="progress-desc">Marca los ingredientes listos y pasos completados en tiempo real.</p>
            
            <div class="progress-indicator-bar">
              <div class="progress-inner" [style.width.%]="chefProgressPercent()"></div>
            </div>
            <div class="progress-meta">
              <span>Progreso Culinario</span>
              <strong>{{ chefProgressPercent() }}%</strong>
            </div>
          </div>
        </aside>

        <!-- Main Recipe Ingredients & Preparation Instructions -->
        <article class="details-column">
          <!-- Ingredients Card -->
          <div class="glass-card">
            <h2 class="section-title">
              <span class="step-num">1</span>
              Ingredientes Necesarios
            </h2>
            <p class="section-subtitle">Tacha los ingredientes que ya tengas preparados en tu mesa de trabajo.</p>

            <ul class="interactive-checklist">
              <li 
                *ngFor="let item of recipe()!.ingredients; let idx = index" 
                class="checklist-item"
                [ngClass]="{ 'is-checked': checkedIngredients()[idx] }"
                (click)="toggleIngredient(idx)"
              >
                <div class="custom-checkbox">
                  <svg *ngIf="checkedIngredients()[idx]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="check-icon">
                    <path fill-rule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clip-rule="evenodd" />
                  </svg>
                </div>
                <span class="checklist-text">{{ item }}</span>
              </li>
            </ul>
          </div>

          <!-- Preparation Steps Card -->
          <div class="glass-card">
            <h2 class="section-title">
              <span class="step-num">2</span>
              Pasos del Cocinado
            </h2>
            <p class="section-subtitle">Sigue ordenadamente las instrucciones. ¡Marca cada paso al finalizarlo!</p>

            <div class="steps-checklist">
              <div 
                *ngFor="let step of recipe()!.steps; let idx = index"
                class="step-row"
                [ngClass]="{ 'is-completed': checkedSteps()[idx] }"
                (click)="toggleStep(idx)"
              >
                <div class="step-number-pill">
                  {{ idx + 1 }}
                </div>
                
                <div class="step-body-content">
                  <p class="step-instruction-text">{{ step }}</p>
                  
                  <div class="step-checkbox-row">
                    <div class="custom-checkbox-round">
                      <svg *ngIf="checkedSteps()[idx]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="check-icon">
                        <path fill-rule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clip-rule="evenodd" />
                      </svg>
                    </div>
                    <span class="step-check-label">
                      {{ checkedSteps()[idx] ? 'Paso Completado' : 'Marcar como Completado' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- Delete Premium Confirmation Modal -->
      <div class="modal-backdrop" *ngIf="showDeleteModal()" (click)="showDeleteModal.set(false)">
        <div class="modal-card animate-scale-in" (click)="$event.stopPropagation()">
          <div class="modal-icon-wrapper">
            <svg class="modal-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <h2 class="modal-title">¿Eliminar esta Receta?</h2>
          <p class="modal-desc">
            Esta acción borrará de forma permanente <strong>{{ recipe()!.name }}</strong>. No podrás recuperarla de LocalStorage.
          </p>
          <div class="modal-actions">
            <button class="btn btn-outline" (click)="showDeleteModal.set(false)">
              Conservar Receta
            </button>
            <button class="btn btn-danger-solid" (click)="onDeleteRecipe()">
              Sí, Eliminar
            </button>
          </div>
        </div>
      </div>

    </main>

    <!-- Not Found View -->
    <ng-template #notFound>
      <div class="container not-found-container animate-fade-in">
        <div class="not-found-card">
          <h1 class="error-code">404</h1>
          <h2 class="empty-title">Receta no encontrada</h2>
          <p class="empty-text">El manjar que buscas no se encuentra en nuestras recetas. Es posible que haya sido eliminada o que la URL esté incorrecta.</p>
          <a routerLink="/inicio" class="btn btn-primary">Volver al Catálogo</a>
        </div>
      </div>
    </ng-template>
  `,
  styles: [`
    .pb-80 {
      padding-bottom: 80px;
    }

    /* Premium Hero Section */
    .hero-section {
      position: relative;
      height: 480px;
      width: 100%;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      padding-bottom: 48px;
      color: #ffffff;
      margin-bottom: 48px;
    }

    .hero-image-wrapper {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
    }

    .hero-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transform: scale(1.02);
      filter: brightness(0.6) contrast(1.05);
    }

    .hero-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 70%;
      background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(28, 25, 23, 0.95) 100%);
      z-index: 2;
    }

    .hero-content-container {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      height: 100%;
      justify-content: space-between;
      pointer-events: none;
    }

    .hero-content-container * {
      pointer-events: auto;
    }

    .back-link-light {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.9rem;
      font-weight: 700;
      color: rgba(255,255,255,0.8);
      margin-top: 32px;
      transition: var(--transition);
      width: max-content;
    }

    .back-link-light:hover {
      color: #ffffff;
      transform: translateX(-3px);
    }

    .hero-text-block {
      max-width: 800px;
      margin-top: auto;
    }

    .hero-badges {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      align-items: center;
    }

    .difficulty-tag {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .badge-facil { background-color: #10b981; color: #ffffff; }
    .badge-medio { background-color: #f59e0b; color: #ffffff; }
    .badge-dificil { background-color: #ef4444; color: #ffffff; }

    .prep-tag {
      font-size: 0.85rem;
      font-weight: 600;
      color: rgba(255,255,255,0.9);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .recipe-title {
      font-size: 3.5rem;
      font-weight: 900;
      line-height: 1.1;
      margin-bottom: 16px;
      letter-spacing: -0.02em;
      color: #ffffff;
    }

    .recipe-description {
      font-size: 1.15rem;
      color: rgba(255,255,255,0.85);
      line-height: 1.6;
      font-weight: 500;
    }

    /* Main Grid layout */
    .main-content-grid {
      display: grid;
      grid-template-columns: 0.8fr 1.2fr;
      gap: 48px;
    }

    .sidebar-column {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .details-column {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    /* Glass Cards */
    .glass-card {
      background: #ffffff;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 32px;
      box-shadow: var(--shadow-md);
    }

    .card-subtitle {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--primary);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 20px;
    }

    .action-buttons-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .inline-svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .heart-icon.beating {
      color: var(--accent);
      animation: heartBeat 1.2s infinite;
    }

    .active-favorite {
      background-color: var(--accent-light);
      color: var(--accent);
      border-color: rgba(225, 29, 72, 0.3);
    }

    .active-favorite:hover {
      background-color: var(--accent);
      color: #ffffff;
    }

    /* Kitchen Chef Progress Card */
    .progress-card {
      background-color: var(--primary-light);
      border-color: rgba(217, 119, 6, 0.2);
    }

    .progress-desc {
      font-size: 0.88rem;
      color: var(--primary-hover);
      line-height: 1.5;
      margin-bottom: 16px;
    }

    .progress-indicator-bar {
      height: 10px;
      width: 100%;
      background-color: rgba(217, 119, 6, 0.15);
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 8px;
    }

    .progress-inner {
      height: 100%;
      background-color: var(--primary);
      border-radius: 10px;
      transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .progress-meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--primary-hover);
    }

    /* Checklists and interactive items */
    .section-title {
      font-size: 1.6rem;
      font-weight: 800;
      color: #111827;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 12px;
      font-family: var(--font-serif);
    }

    .step-num {
      background-color: var(--primary-light);
      color: var(--primary);
      width: 32px;
      height: 32px;
      font-size: 1rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .section-subtitle {
      font-size: 0.95rem;
      color: var(--text-muted);
      margin-bottom: 24px;
    }

    .interactive-checklist {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .checklist-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      background-color: #fcfcfb;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: var(--transition);
      user-select: none;
    }

    .checklist-item:hover {
      background-color: #fdfdfc;
      border-color: rgba(217, 119, 6, 0.2);
      transform: translateX(3px);
    }

    .custom-checkbox {
      width: 22px;
      height: 22px;
      border: 2px solid var(--text-light);
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      background-color: #ffffff;
      color: #ffffff;
      flex-shrink: 0;
    }

    .checklist-item:hover .custom-checkbox {
      border-color: var(--primary);
    }

    .checklist-item.is-checked .custom-checkbox {
      border-color: var(--primary);
      background-color: var(--primary);
    }

    .check-icon {
      width: 14px;
      height: 14px;
    }

    .checklist-text {
      font-size: 0.98rem;
      font-weight: 600;
      color: var(--text-main);
      transition: var(--transition);
    }

    .checklist-item.is-checked .checklist-text {
      text-decoration: line-through;
      color: var(--text-light);
      font-weight: 500;
    }

    /* Cooking steps Checklist */
    .steps-checklist {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .step-row {
      display: flex;
      gap: 20px;
      padding: 24px;
      background-color: #fcfcfb;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: var(--transition);
      user-select: none;
    }

    .step-row:hover {
      background-color: #ffffff;
      box-shadow: var(--shadow-sm);
      border-color: rgba(217, 119, 6, 0.25);
    }

    .step-number-pill {
      width: 36px;
      height: 36px;
      background-color: var(--text-main);
      color: #ffffff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1rem;
      flex-shrink: 0;
      transition: var(--transition);
    }

    .step-row:hover .step-number-pill {
      background-color: var(--primary);
    }

    .step-body-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex-grow: 1;
    }

    .step-instruction-text {
      font-size: 1rem;
      line-height: 1.6;
      color: var(--text-main);
      transition: var(--transition);
    }

    .step-checkbox-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 4px;
    }

    .custom-checkbox-round {
      width: 20px;
      height: 20px;
      border: 2px solid var(--text-light);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      background-color: #ffffff;
      color: #ffffff;
      flex-shrink: 0;
    }

    .step-row:hover .custom-checkbox-round {
      border-color: var(--primary);
    }

    .step-row.is-completed .custom-checkbox-round {
      border-color: var(--primary);
      background-color: var(--primary);
    }

    .step-check-label {
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-light);
      transition: var(--transition);
    }

    .step-row:hover .step-check-label {
      color: var(--primary-hover);
    }

    .step-row.is-completed .step-number-pill {
      background-color: var(--primary-light);
      color: var(--primary);
    }

    .step-row.is-completed .step-instruction-text {
      text-decoration: line-through;
      color: var(--text-light);
      opacity: 0.8;
    }

    .step-row.is-completed .step-check-label {
      color: var(--primary);
    }

    /* Modal Backdrop */
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(28, 25, 23, 0.6);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-card {
      background: #ffffff;
      border-radius: var(--radius-lg);
      padding: 40px;
      max-width: 480px;
      width: 90%;
      text-align: center;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    @keyframes scaleIn {
      from { transform: scale(0.9); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .animate-scale-in {
      animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .modal-icon-wrapper {
      width: 64px;
      height: 64px;
      background-color: #fee2e2;
      color: #ef4444;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-icon {
      width: 32px;
      height: 32px;
    }

    .modal-title {
      font-size: 1.6rem;
      color: #111827;
      font-weight: 800;
    }

    .modal-desc {
      font-size: 0.95rem;
      color: var(--text-muted);
      line-height: 1.6;
    }

    .modal-actions {
      display: flex;
      gap: 16px;
      width: 100%;
      margin-top: 8px;
    }

    .modal-actions button {
      flex: 1;
    }

    .btn-danger-solid {
      background-color: #ef4444;
      color: #ffffff;
    }

    .btn-danger-solid:hover {
      background-color: #dc2626;
      transform: translateY(-2px);
    }

    /* Not Found view styles */
    .not-found-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 72px);
    }

    .not-found-card {
      background: #ffffff;
      padding: 64px 48px;
      text-align: center;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-md);
      max-width: 500px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .error-code {
      font-size: 5rem;
      font-weight: 900;
      color: var(--primary-light);
      line-height: 1;
      font-family: var(--font-sans);
    }

    /* Responsive adjustments */
    @media (max-width: 900px) {
      .main-content-grid {
        grid-template-columns: 1fr;
        gap: 32px;
      }
      .hero-section {
        height: 380px;
      }
      .recipe-title {
        font-size: 2.5rem;
      }
    }

    @media (max-width: 480px) {
      .hero-section {
        height: 300px;
        padding-bottom: 24px;
        margin-bottom: 24px;
      }
      .recipe-title {
        font-size: 2rem;
      }
      .recipe-description {
        font-size: 0.95rem;
      }
      .modal-card {
        padding: 24px;
      }
      .modal-actions {
        flex-direction: column-reverse;
      }
    }
  `]
})
export class DetalleRecetaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly recipeService = inject(RecipeService);

  // Signals
  recipeId = '';
  recipe = signal<Recipe | undefined>(undefined);
  showDeleteModal = signal(false);

  // Culinary check list states
  checkedIngredients = signal<boolean[]>([]);
  checkedSteps = signal<boolean[]>([]);

  // Computed Kitchen mode progress percent
  readonly chefProgressPercent = computed(() => {
    const currentRecipe = this.recipe();
    if (!currentRecipe) return 0;

    const totalIng = currentRecipe.ingredients.length;
    const totalSteps = currentRecipe.steps.length;
    const totalItems = totalIng + totalSteps;

    if (totalItems === 0) return 0;

    const checkedIngCount = this.checkedIngredients().filter(Boolean).length;
    const checkedStepCount = this.checkedSteps().filter(Boolean).length;
    const totalChecked = checkedIngCount + checkedStepCount;

    return Math.round((totalChecked / totalItems) * 100);
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.recipeId = id;
        this.loadRecipe();
      }
    });
  }

  private loadRecipe(): void {
    const current = this.recipeService.getRecipeById(this.recipeId);
    this.recipe.set(current);

    if (current) {
      // Initialize checklist arrays matching lengths with falses
      this.checkedIngredients.set(new Array(current.ingredients.length).fill(false));
      this.checkedSteps.set(new Array(current.steps.length).fill(false));
    }
  }

  getDifficultyClass(diff: string): string {
    const formatted = diff.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""); // strip accents
    return `badge-${formatted}`;
  }

  onToggleFavorite(): void {
    if (this.recipe()) {
      this.recipeService.toggleFavorite(this.recipeId);
      // Refresh the locally saved copy state
      this.recipe.set(this.recipeService.getRecipeById(this.recipeId));
    }
  }

  toggleIngredient(index: number): void {
    this.checkedIngredients.update((arr) => {
      const copy = [...arr];
      copy[index] = !copy[index];
      return copy;
    });
  }

  toggleStep(index: number): void {
    this.checkedSteps.update((arr) => {
      const copy = [...arr];
      copy[index] = !copy[index];
      return copy;
    });
  }

  onDeleteRecipe(): void {
    this.recipeService.deleteRecipe(this.recipeId);
    this.showDeleteModal.set(false);
    this.router.navigate(['/inicio']);
  }

  handleImageError(event: any): void {
    event.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&auto=format&fit=crop&q=60';
  }
}
