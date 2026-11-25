import { createServerFn } from "@tanstack/react-start";
import type { RecipeRequest, Recipe } from "./recipe-types";

export const generateRecipes = createServerFn({ method: "POST" })
  .inputValidator((input: RecipeRequest) => {
    if (!input.ingredients?.trim()) throw new Error("Ingrédients requis");
    return input;
  })
  .handler(async ({ data }): Promise<{ recipes: Recipe[]; error?: string }> => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const prompt = `Tu es Cookly, un assistant culinaire. Propose exactement 3 recettes réalistes en français.
Ingrédients disponibles : ${data.ingredients}
Ingrédients à utiliser en priorité (anti-gaspillage) : ${data.priority || "aucun"}
Nombre de personnes : ${data.people}
Type de repas : ${data.mealType}
Temps disponible : ${data.time} minutes maximum
Préférences / restrictions / allergies : ${data.diet || "aucune"}

Règles : respecte STRICTEMENT les allergies et restrictions (n'inclus jamais un allergène déclaré, ni dans les substitutions). Utilise au maximum les ingrédients prioritaires. Quantités adaptées au nombre de personnes. Limite les ingrédients manquants.
Réponds uniquement en JSON avec ce format :
{"recipes":[{"title":string,"description":string,"prepTime":number (minutes),"difficulty":"Facile"|"Moyen"|"Difficile","ingredients":[{"name":string,"quantity":string,"available":boolean}],"steps":[string],"missingIngredients":[string],"substitutions":[{"ingredient":string,"replacement":string}],"usesPriority":[string],"dietNote":string}]}`;
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        input: [{ role: "user", content: prompt }],
        text: { format: { type: "json_object" } },
      });
      let text = "";
      for (const item of (res as any).output ?? []) {
        if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text") text += c.text;
      }
      const parsed = JSON.parse(text);
      return { recipes: (parsed.recipes ?? []).slice(0, 3) };
    } catch (e) {
      console.error(e);
      if (e instanceof GatewayError && e.httpStatus === 429) return { recipes: [], error: "Trop de demandes, réessayez dans un instant." };
      if (e instanceof GatewayError && e.httpStatus === 402) return { recipes: [], error: "Crédits IA épuisés." };
      return { recipes: [], error: "Impossible de générer les recettes. Veuillez réessayer." };
    }
  });
