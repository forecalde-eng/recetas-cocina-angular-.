import { Injectable, signal, effect } from '@angular/core';
import { Recipe } from '../models/recipe.model';

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private readonly STORAGE_KEY = 'recetas_premium_db';

  // Reactive state using Angular Signals
  private recipesSignal = signal<Recipe[]>([]);

  // Public readonly access to the signal
  readonly recipes = this.recipesSignal.asReadonly();

  constructor() {
    this.loadRecipes();

    // Effect to automatically save recipes to LocalStorage when the signal changes
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.recipesSignal()));
    });
  }

  private loadRecipes(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.recipesSignal.set(JSON.parse(saved));
        return;
      } catch (e) {
        console.error('Error parsing saved recipes, initializing seed data', e);
      }
    }

    // Initialize with seed data if nothing is saved
    this.recipesSignal.set(this.getSeedRecipes());
  }

  private getSeedRecipes(): Recipe[] {
    return [
      {
        id: 'lava-cake',
        name: 'Lava Cake de Chocolate',
        description: 'Un postre decadente con un corazón derretido de chocolate fundido, crujiente por fuera y cremoso por dentro. Servido idealmente con helado de vainilla.',
        prepTime: 25,
        difficulty: 'Fácil',
        imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&auto=format&fit=crop&q=60',
        isFavorite: true,
        ingredients: [
          '100g de chocolate negro de buena calidad (70% cacao)',
          '100g de mantequilla sin sal',
          '2 huevos grandes',
          '2 yemas de huevo',
          '50g de azúcar blanca',
          '1 pizca de sal',
          '20g de harina de trigo para repostería',
          'Cacao en polvo para espolvorear'
        ],
        steps: [
          'Precalienta el horno a 200°C y engrasa moldes individuales (ramekins) con mantequilla y espolvoréalos con cacao en polvo.',
          'Derrite el chocolate negro junto con la mantequilla al baño María o en el microondas en intervalos de 30 segundos, mezclando hasta que esté suave. Deja enfriar ligeramente.',
          'En un bol grande, bate los huevos, las yemas, el azúcar y la pizca de sal con una batidora de varillas a velocidad alta hasta que tripliquen su volumen y queden pálidos y esponjosos.',
          'Incorpora el chocolate derretido a la mezcla de huevo con movimientos suaves y envolventes usando una espátula.',
          'Tamiza la harina sobre la mezcla e incorpórala con cuidado para no perder el aire batido.',
          'Divide la mezcla uniformemente entre los moldes preparados.',
          'Hornea durante 10 a 12 minutos. Los bordes deben estar firmes y listos, pero el centro debe verse ligeramente suave y tembloroso.',
          'Saca del horno, deja reposar durante 1 minuto, pasa un cuchillo fino por los bordes y desmolda con cuidado directamente sobre los platos de servir.'
        ]
      },
      {
        id: 'pizza-margherita',
        name: 'Pizza Margherita Clásica',
        description: 'La auténtica pizza napolitana, representando los colores de la bandera italiana: salsa de tomate San Marzano fresca, queso mozzarella artesanal y albahaca fresca sobre una masa crujiente aireada.',
        prepTime: 45,
        difficulty: 'Medio',
        imageUrl: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=800&auto=format&fit=crop&q=60',
        isFavorite: false,
        ingredients: [
          '250g de masa para pizza fermentada (harina tipo 00)',
          '100g de tomates San Marzano enlatados (triturados con una pizca de sal)',
          '125g de mozzarella de búfala fresca o fior di latte',
          '6-8 hojas de albahaca fresca',
          '1 cucharada de aceite de oliva virgen extra',
          'Una pizca de sal marina'
        ],
        steps: [
          'Si utilizas una piedra para pizza, colócala en el tercio superior del horno. Precalienta el horno al máximo (250°C-300°C) durante al menos 45 minutos.',
          'Estira la masa con las manos sobre una superficie ligeramente enharinada (preferiblemente sémola), empujando el aire desde el centro hacia los bordes para crear un borde inflado (cornicione).',
          'Extiende los tomates triturados con sal uniformemente sobre la masa, dejando un borde libre de unos 2 cm.',
          'Distribuye la mozzarella fresca cortada o rasgada uniformemente sobre el tomate.',
          'Coloca unas hojas de albahaca fresca sobre el queso y rocía con el aceite de oliva virgen extra.',
          'Transfiere la pizza a la piedra del horno caliente con ayuda de una pala de pizza.',
          'Hornea durante 8-10 minutos (o 60-90 segundos si usas un horno de pizza profesional) hasta que los bordes estén dorados y crujientes con las típicas manchas de leopardo, y el queso esté burbujeante.',
          'Saca del horno, añade un par de hojas frescas más de albahaca y sirve inmediatamente.'
        ]
      },
      {
        id: 'tostada-aguacate',
        name: 'Tostada de Aguacate y Huevo Poché',
        description: 'Un desayuno equilibrado, energético y elegante. Aguacate cremoso sazonado a la perfección sobre pan artesanal de masa madre tostado, coronado con un huevo poché perfecto.',
        prepTime: 15,
        difficulty: 'Fácil',
        imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&auto=format&fit=crop&q=60',
        isFavorite: true,
        ingredients: [
          '2 rebanadas gruesas de pan de masa madre artesanal',
          '1 aguacate Hass maduro',
          '2 huevos frescos de corral',
          '1 cucharadita de jugo de limón fresco',
          '1 cucharada de vinagre blanco (para el agua del poché)',
          'Hojuelas de chile rojo al gusto (chili flakes)',
          'Sal marina y pimienta negra recién molida',
          'Microgreens o brotes para decorar',
          'Aceite de oliva virgen extra'
        ],
        steps: [
          'En un tazón pequeño, machaca la pulpa del aguacate con un tenedor. Agrega el jugo de limón, un chorrito de aceite de oliva, sal y pimienta. Mezcla hasta obtener una textura untable pero con trozos rústicos.',
          'Tuesta las rebanadas de pan de masa madre hasta que estén bien crujientes y doradas en el exterior pero tiernas por dentro.',
          'Para el huevo poché: Calienta agua en una cacerola mediana hasta que empiece a temblar (justo antes de hervir, unos 80°C). Añade el vinagre blanco.',
          'Rompe un huevo en una taza pequeña. Haz un remolino suave en el agua con una cuchara y desliza el huevo con cuidado en el centro del remolino.',
          'Cocina durante 3 minutos exactamente. Retira con una espumadera y colócalo sobre papel absorbente para retirar el exceso de agua. Repite con el segundo huevo.',
          'Unte generosamente el aguacate machacado sobre las rebanadas de pan tostado calientes.',
          'Coloca un huevo poché sobre cada tostada.',
          'Sazona con hojuelas de chile, sal marina en escamas y pimienta negra. Decora con microgreens y sirve de inmediato.'
        ]
      },
      {
        id: 'pollo-toscana',
        name: 'Pollo Cremoso a la Toscana',
        description: 'Pechugas de pollo tiernas y jugosas selladas a la perfección, sumergidas en una salsa ultra-cremosa de ajo, tomates deshidratados al sol, espinacas tiernas y queso parmesano.',
        prepTime: 35,
        difficulty: 'Medio',
        imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&auto=format&fit=crop&q=60',
        isFavorite: false,
        ingredients: [
          '2 pechugas de pollo enteras (abiertas por la mitad horizontalmente en filetes)',
          '1 cucharada de aceite de oliva virgen extra',
          '3 dientes de ajo picados finamente',
          '100g de tomates secos hidratados en aceite (cortados en tiras)',
          '150ml de crema para batir (nata líquida pesada)',
          '100ml de caldo de pollo bajo en sodio',
          '50g de queso parmesano rallado fresco',
          '2 tazas de espinacas tiernas frescas',
          '1 cucharadita de orégano seco y albahaca seca',
          'Sal y pimienta negra recién molida al gusto'
        ],
        steps: [
          'Sazona los filetes de pechuga de pollo por ambos lados con sal, pimienta negra, orégano y albahaca.',
          'Calienta el aceite de oliva en una sartén grande a fuego medio-alto. Agrega el pollo y séllalo durante 5-6 minutos por lado o hasta que esté bien dorado y cocido. Retira del sartén y reserva en un plato templado.',
          'Reduce el fuego a medio. En la misma sartén, agrega el ajo picado y cocina durante 1 minuto hasta que esté aromático, cuidando que no se queme.',
          'Añade los tomates secos y revuelve bien para que liberen su sabor.',
          'Vierte el caldo de pollo y la crema para batir. Lleva a fuego lento y cocina durante 3 minutos para que reduzca ligeramente.',
          'Agrega el queso parmesano rallado poco a poco, revolviendo continuamente hasta que se derrita y la salsa esté cremosa y suave.',
          'Añade las espinacas tiernas y remueve hasta que se reduzcan e incorporen por completo a la salsa.',
          'Regresa el pollo reservado y sus jugos acumulados a la sartén. Cucharea la salsa cremosa sobre el pollo y cocina a fuego lento durante 2-3 minutos adicionales para calentar todo por completo.',
          'Sirve caliente, decorado con un poco más de queso parmesano por encima.'
        ]
      }
    ];
  }

  // CRUD API
  getRecipeById(id: string): Recipe | undefined {
    return this.recipesSignal().find((r) => r.id === id);
  }

  addRecipe(newRecipe: Omit<Recipe, 'id' | 'isFavorite'>): void {
    const recipe: Recipe = {
      ...newRecipe,
      id: this.generateSlug(newRecipe.name),
      isFavorite: false,
    };
    this.recipesSignal.update((current) => [recipe, ...current]);
  }

  updateRecipe(id: string, updatedFields: Partial<Recipe>): void {
    this.recipesSignal.update((current) =>
      current.map((r) => (r.id === id ? { ...r, ...updatedFields } : r))
    );
  }

  deleteRecipe(id: string): void {
    this.recipesSignal.update((current) => current.filter((r) => r.id !== id));
  }

  toggleFavorite(id: string): void {
    this.recipesSignal.update((current) =>
      current.map((r) => (r.id === id ? { ...r, isFavorite: !r.isFavorite } : r))
    );
  }

  private generateSlug(name: string): string {
    const baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u')
      .replace(/[ñ]/g, 'n')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
    
    // Add unique timestamp or random string if slug collision occurs
    const exists = this.recipesSignal().some((r) => r.id === baseSlug);
    return exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  }
}
