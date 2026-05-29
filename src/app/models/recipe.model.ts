export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  steps: string[];
  prepTime: number; // in minutes
  difficulty: 'Fácil' | 'Medio' | 'Difícil';
  imageUrl: string;
  isFavorite: boolean;
}
