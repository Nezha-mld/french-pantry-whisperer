export type RecipeRequest = { ingredients: string; priority: string; people: number; mealType: string; time: number; diet: string };
export type Recipe = {
  title: string; description: string; prepTime: number; difficulty: string;
  ingredients: { name: string; quantity: string; available: boolean }[];
  steps: string[]; missingIngredients: string[];
  substitutions: { ingredient: string; replacement: string }[];
  usesPriority: string[]; dietNote: string;
};
