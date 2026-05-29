import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormGroup, FormControl, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';

@Component({
  selector: 'app-form-receta',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, RouterLink, ReactiveFormsModule],
  template: `
    <main class="container page-content animate-fade-in">
      <header class="page-header">
        <a routerLink="/inicio" class="back-link">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Volver a Inicio
        </a>
        <h1 class="main-title">{{ isEditMode() ? 'Perfecciona tu Receta' : 'Comparte tu Magia' }}</h1>
        <p class="header-desc">
          {{ isEditMode() 
            ? 'Realiza ajustes en tus ingredientes, tiempos o pasos para mantener tu obra maestra actualizada.' 
            : 'Publica tu receta gourmet completando los detalles clave. ¡Usa imágenes impactantes para capturar antojos!' 
          }}
        </p>
      </header>

      <div class="form-container">
        <!-- Form View -->
        <form [formGroup]="recipeForm" (ngSubmit)="onSubmit()" class="premium-form">
          
          <div class="form-row-grid">
            <!-- Left Side: Basic Info -->
            <div class="form-column">
              <h2 class="section-title">Datos Básicos</h2>

              <!-- Recipe Name -->
              <div class="form-group">
                <label class="form-label" for="name">Nombre de la Receta *</label>
                <input 
                  type="text" 
                  id="name" 
                  formControlName="name" 
                  class="form-input" 
                  placeholder="Ej: Lasaña Crujiente de Portobello"
                  [ngClass]="{ 'is-invalid': isFieldInvalid('name') }"
                />
                <span class="error-msg" *ngIf="isFieldInvalid('name')">El nombre es requerido (mínimo 3 caracteres).</span>
              </div>

              <!-- Prep Time and Difficulty in one row -->
              <div class="form-row-two-columns">
                <!-- Prep Time -->
                <div class="form-group">
                  <label class="form-label" for="prepTime">Tiempo de Prep. (min) *</label>
                  <input 
                    type="number" 
                    id="prepTime" 
                    formControlName="prepTime" 
                    class="form-input" 
                    placeholder="Ej: 45"
                    min="1"
                    [ngClass]="{ 'is-invalid': isFieldInvalid('prepTime') }"
                  />
                  <span class="error-msg" *ngIf="isFieldInvalid('prepTime')">El tiempo debe ser mayor a 0.</span>
                </div>

                <!-- Difficulty -->
                <div class="form-group">
                  <label class="form-label" for="difficulty">Dificultad *</label>
                  <select 
                    id="difficulty" 
                    formControlName="difficulty" 
                    class="form-select"
                    [ngClass]="{ 'is-invalid': isFieldInvalid('difficulty') }"
                  >
                    <option value="" disabled selected>Selecciona nivel</option>
                    <option value="Fácil">Fácil</option>
                    <option value="Medio">Medio</option>
                    <option value="Difícil">Difícil</option>
                  </select>
                  <span class="error-msg" *ngIf="isFieldInvalid('difficulty')">Selecciona una dificultad.</span>
                </div>
              </div>

              <!-- Image URL -->
              <div class="form-group">
                <label class="form-label" for="imageUrl">URL de la Imagen *</label>
                <input 
                  type="url" 
                  id="imageUrl" 
                  formControlName="imageUrl" 
                  class="form-input" 
                  placeholder="https://images.unsplash.com/..."
                  (input)="onImageUrlChange()"
                  [ngClass]="{ 'is-invalid': isFieldInvalid('imageUrl') }"
                />
                <span class="error-msg" *ngIf="isFieldInvalid('imageUrl')">Debe ingresar una URL válida de imagen.</span>
                
                <div class="preset-links">
                  <span class="preset-label">¿Sin ideas? Prueba una:</span>
                  <button type="button" class="preset-btn" (click)="usePresetImage('pasta')">Pasta</button>
                  <button type="button" class="preset-btn" (click)="usePresetImage('salad')">Ensalada</button>
                  <button type="button" class="preset-btn" (click)="usePresetImage('dessert')">Postre</button>
                </div>
              </div>

              <!-- Description -->
              <div class="form-group">
                <label class="form-label" for="description">Descripción Corta *</label>
                <textarea 
                  id="description" 
                  formControlName="description" 
                  class="form-textarea" 
                  placeholder="Describe brevemente este plato: sabores, texturas y por qué te encanta cocinero..."
                  [ngClass]="{ 'is-invalid': isFieldInvalid('description') }"
                ></textarea>
                <span class="error-msg" *ngIf="isFieldInvalid('description')">La descripción es requerida (mínimo 10 caracteres).</span>
              </div>
            </div>

            <!-- Right Side: Image Preview & Interactive Adders -->
            <div class="form-column">
              <!-- Live Preview Card -->
              <h2 class="section-title">Previsualización de Imagen</h2>
              <div class="preview-card-container">
                <div class="preview-image-wrapper">
                  <img 
                    [src]="previewUrl() || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&auto=format&fit=crop&q=60'" 
                    alt="Previsualización de receta" 
                    class="preview-img"
                    (error)="handlePreviewError($event)"
                  />
                  <div class="preview-overlay">
                    <span class="preview-tag">Vista Previa</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <hr class="form-divider" />

          <!-- Ingredients Section -->
          <section class="form-section">
            <div class="section-header-flex">
              <h2 class="section-title">Ingredientes *</h2>
              <button type="button" class="btn btn-secondary btn-sm" (click)="addIngredient()">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Añadir Ingrediente
              </button>
            </div>
            <p class="section-desc">Ingresa los ingredientes con sus cantidades aproximadas (Ej: 2 dientes de ajo molido).</p>
            <span class="error-msg block-msg" *ngIf="ingredients.controls.length === 0 && (formSubmitted || ingredients.touched)">
              Debes añadir al menos un ingrediente.
            </span>

            <div formArrayName="ingredients" class="dynamic-inputs-list">
              <div 
                *ngFor="let item of ingredients.controls; let i = index" 
                class="dynamic-input-row animate-fade-in"
              >
                <span class="row-number">{{ i + 1 }}</span>
                <input 
                  [formControl]="getControlAt(ingredients, i)"
                  type="text" 
                  class="form-input flex-grow" 
                  placeholder="Ej: 200g de harina tamizada"
                  [ngClass]="{ 'is-invalid': isArrayFieldInvalid(ingredients, i) }"
                />
                <button 
                  type="button" 
                  class="btn-delete-row" 
                  (click)="removeIngredient(i)"
                  aria-label="Eliminar ingrediente"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
              </div>
            </div>
          </section>

          <hr class="form-divider" />

          <!-- Preparation Steps Section -->
          <section class="form-section">
            <div class="section-header-flex">
              <h2 class="section-title">Pasos de Preparación *</h2>
              <button type="button" class="btn btn-secondary btn-sm" (click)="addStep()">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Añadir Paso
              </button>
            </div>
            <p class="section-desc">Describe cronológicamente las acciones que debe realizar el cocinero.</p>
            <span class="error-msg block-msg" *ngIf="steps.controls.length === 0 && (formSubmitted || steps.touched)">
              Debes añadir al menos un paso de preparación.
            </span>

            <div formArrayName="steps" class="dynamic-inputs-list">
              <div 
                *ngFor="let item of steps.controls; let i = index" 
                class="dynamic-input-row-vertical animate-fade-in"
              >
                <div class="row-header-flex">
                  <span class="step-counter-label">Paso {{ i + 1 }}</span>
                  <button 
                    type="button" 
                    class="btn-delete-row-text" 
                    (click)="removeStep(i)"
                  >
                    Eliminar Paso
                  </button>
                </div>
                <textarea 
                  [formControl]="getControlAt(steps, i)"
                  class="form-textarea mini-textarea" 
                  placeholder="Ej: Mezcla vigorosamente el azúcar con las yemas en un bol metálico..."
                  [ngClass]="{ 'is-invalid': isArrayFieldInvalid(steps, i) }"
                ></textarea>
              </div>
            </div>
          </section>

          <!-- Action Buttons -->
          <footer class="form-actions">
            <a [routerLink]="isEditMode() ? ['/receta', recipeId] : ['/inicio']" class="btn btn-outline">
              Cancelar
            </a>
            <button type="submit" class="btn btn-primary btn-submit-large">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              {{ isEditMode() ? 'Guardar Cambios' : 'Crear Receta Gourmet' }}
            </button>
          </footer>

        </form>
      </div>
    </main>
  `,
  styles: [`
    .page-content {
      padding-top: 40px;
      padding-bottom: 80px;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 20px;
      transition: var(--transition);
    }

    .back-link:hover {
      color: var(--primary);
      transform: translateX(-3px);
    }

    .main-title {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 12px;
      color: #111827;
      letter-spacing: -0.01em;
    }

    .header-desc {
      font-size: 1rem;
      color: var(--text-muted);
      max-width: 700px;
    }

    .form-container {
      margin-top: 40px;
    }

    .premium-form {
      background: #ffffff;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 40px;
      box-shadow: var(--shadow-md);
    }

    .form-row-grid {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 40px;
    }

    .form-column {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .form-row-two-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .section-title {
      font-size: 1.4rem;
      color: #111827;
      margin-bottom: 16px;
      position: relative;
      font-family: var(--font-serif);
    }

    .section-header-flex {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .btn-sm {
      padding: 8px 16px;
      font-size: 0.82rem;
      border-radius: 20px;
    }

    .section-desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      margin-bottom: 24px;
    }

    .preset-links {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 8px;
      flex-wrap: wrap;
    }

    .preset-label {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-light);
    }

    .preset-btn {
      background-color: var(--border-color);
      color: var(--text-muted);
      border: none;
      font-family: var(--font-sans);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 12px;
      cursor: pointer;
      transition: var(--transition);
    }

    .preset-btn:hover {
      background-color: var(--primary-light);
      color: var(--primary-hover);
    }

    .is-invalid {
      border-color: #f87171 !important;
      background-color: #fef2f2 !important;
    }

    .error-msg {
      font-size: 0.8rem;
      font-weight: 600;
      color: #dc2626;
      margin-top: 4px;
      display: block;
    }

    .block-msg {
      margin-bottom: 16px;
      padding: 8px 16px;
      background-color: #fef2f2;
      border-left: 3px solid #dc2626;
      border-radius: 4px;
    }

    /* Live Preview Card Style */
    .preview-card-container {
      width: 100%;
      height: 350px;
      border-radius: var(--radius-md);
      overflow: hidden;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
      background-color: #f3f4f6;
    }

    .preview-image-wrapper {
      width: 100%;
      height: 100%;
      position: relative;
    }

    .preview-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }

    .preview-image-wrapper:hover .preview-img {
      transform: scale(1.04);
    }

    .preview-overlay {
      position: absolute;
      top: 16px;
      left: 16px;
      z-index: 2;
    }

    .preview-tag {
      background-color: var(--primary);
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 4px 10px;
      border-radius: 20px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.15);
    }

    .form-divider {
      border: none;
      height: 1px;
      background-color: var(--border-color);
      margin: 40px 0;
    }

    /* Dynamic Inputs List */
    .dynamic-inputs-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .dynamic-input-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .flex-grow {
      flex-grow: 1;
    }

    .row-number {
      font-family: var(--font-serif);
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-light);
      width: 24px;
      text-align: center;
    }

    .btn-delete-row {
      background-color: #ffe4e6;
      color: #e11d48;
      border: none;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: var(--transition);
    }

    .btn-delete-row:hover {
      background-color: #e11d48;
      color: #ffffff;
    }

    .dynamic-input-row-vertical {
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: #fbfbf9;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 16px;
    }

    .row-header-flex {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .step-counter-label {
      font-weight: 700;
      font-size: 0.9rem;
      color: var(--primary-hover);
    }

    .btn-delete-row-text {
      background: none;
      border: none;
      color: #e11d48;
      font-family: var(--font-sans);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      transition: var(--transition);
    }

    .btn-delete-row-text:hover {
      opacity: 0.8;
      text-decoration: underline;
    }

    .mini-textarea {
      min-height: 80px;
      padding: 10px 14px;
      background-color: #ffffff;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      margin-top: 40px;
      border-top: 1px solid var(--border-color);
      padding-top: 24px;
    }

    .btn-submit-large {
      padding: 14px 32px;
      border-radius: var(--radius-sm);
    }

    /* Preset image tags list */
    @media (max-width: 960px) {
      .form-row-grid {
        grid-template-columns: 1fr;
        gap: 32px;
      }
      .preview-card-container {
        height: 250px;
      }
    }

    @media (max-width: 480px) {
      .premium-form {
        padding: 24px;
      }
      .form-row-two-columns {
        grid-template-columns: 1fr;
        gap: 12px;
      }
      .form-actions {
        flex-direction: column-reverse;
      }
      .form-actions a, .form-actions button {
        width: 100%;
        text-align: center;
      }
    }
  `]
})
export class FormRecetaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly recipeService = inject(RecipeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // States
  isEditMode = signal(false);
  recipeId = '';
  previewUrl = signal('');
  formSubmitted = false;

  // Fallback high-quality images depending on preset click
  private readonly presets: Record<string, string> = {
    pasta: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=60',
    salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=60',
    dessert: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&auto=format&fit=crop&q=60'
  };

  // Form Group
  recipeForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();

    // Check if we are in Edit Mode by looking for ID parameter
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.recipeId = id;
        const recipe = this.recipeService.getRecipeById(id);
        if (recipe) {
          this.isEditMode.set(true);
          this.populateForm(recipe);
        } else {
          // If recipe not found, redirect to home
          this.router.navigate(['/inicio']);
        }
      }
    });
  }

  private initForm(): void {
    this.recipeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      prepTime: [null, [Validators.required, Validators.min(1)]],
      difficulty: ['', [Validators.required]],
      imageUrl: ['', [Validators.required]],
      ingredients: this.fb.array([], [Validators.required]),
      steps: this.fb.array([], [Validators.required]),
    });

    // Add at least one row by default for a friendly UX
    this.addIngredient();
    this.addStep();
  }

  private populateForm(recipe: Recipe): void {
    // Clear initial rows
    this.ingredients.clear();
    this.steps.clear();

    this.recipeForm.patchValue({
      name: recipe.name,
      description: recipe.description,
      prepTime: recipe.prepTime,
      difficulty: recipe.difficulty,
      imageUrl: recipe.imageUrl,
    });

    this.previewUrl.set(recipe.imageUrl);

    // Populate Ingredients
    recipe.ingredients.forEach((ing) => {
      this.ingredients.push(this.fb.control(ing, [Validators.required]));
    });

    // Populate Steps
    recipe.steps.forEach((step) => {
      this.steps.push(this.fb.control(step, [Validators.required]));
    });
  }

  // Getters for form arrays
  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  get steps(): FormArray {
    return this.recipeForm.get('steps') as FormArray;
  }

  // Helper to cast AbstractControl as FormControl for strict templates
  getControlAt(formArray: FormArray, index: number): FormControl {
    return formArray.at(index) as FormControl;
  }

  // Actions
  addIngredient(): void {
    this.ingredients.push(this.fb.control('', [Validators.required]));
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }

  addStep(): void {
    this.steps.push(this.fb.control('', [Validators.required]));
  }

  removeStep(index: number): void {
    this.steps.removeAt(index);
  }

  onImageUrlChange(): void {
    const url = this.recipeForm.get('imageUrl')?.value;
    this.previewUrl.set(url);
  }

  usePresetImage(type: 'pasta' | 'salad' | 'dessert'): void {
    const url = this.presets[type];
    this.recipeForm.patchValue({ imageUrl: url });
    this.previewUrl.set(url);
    this.recipeForm.get('imageUrl')?.markAsTouched();
  }

  handlePreviewError(event: any): void {
    event.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&auto=format&fit=crop&q=60';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.recipeForm.get(field);
    return !!(control && control.invalid && (control.touched || this.formSubmitted));
  }

  isArrayFieldInvalid(array: FormArray, index: number): boolean {
    const control = array.at(index);
    return !!(control && control.invalid && (control.touched || this.formSubmitted));
  }

  onSubmit(): void {
    this.formSubmitted = true;

    if (this.recipeForm.invalid) {
      // Mark all as touched to trigger CSS invalid styles
      this.recipeForm.markAllAsTouched();
      return;
    }

    const rawValue = this.recipeForm.value;
    const recipeData = {
      name: rawValue.name,
      description: rawValue.description,
      prepTime: Number(rawValue.prepTime),
      difficulty: rawValue.difficulty as 'Fácil' | 'Medio' | 'Difícil',
      imageUrl: rawValue.imageUrl,
      ingredients: rawValue.ingredients.filter((i: string) => i.trim() !== ''),
      steps: rawValue.steps.filter((s: string) => s.trim() !== ''),
    };

    if (this.isEditMode()) {
      this.recipeService.updateRecipe(this.recipeId, recipeData);
      this.router.navigate(['/receta', this.recipeId]);
    } else {
      this.recipeService.addRecipe(recipeData);
      this.router.navigate(['/inicio']);
    }
  }
}
