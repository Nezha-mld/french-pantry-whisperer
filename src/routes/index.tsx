import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { ChefHat, Clock, Gauge, Users, Leaf, ShoppingBasket, Loader2, AlertTriangle, Check, Repeat, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { generateRecipes } from "@/lib/recipes.functions";
import type { Recipe } from "@/lib/recipe-types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cookly — Vous avez les ingrédients, nous avons les idées !" },
      { name: "description", content: "Cookly, l'assistant culinaire IA qui transforme vos ingrédients en recettes et réduit le gaspillage." },
      { property: "og:title", content: "Cookly — Assistant culinaire IA" },
      { property: "og:description", content: "Entrez vos ingrédients, recevez 3 recettes adaptées et votre liste de courses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const MEALS = [
  { v: "petit-déjeuner", l: "Petit-déjeuner", e: "🥐" },
  { v: "déjeuner", l: "Déjeuner", e: "🥗" },
  { v: "dîner", l: "Dîner", e: "🍲" },
];
const DIETS = ["Végétarien", "Végan", "Sans gluten", "Sans lactose", "Halal", "Sans porc"];

function Index() {
  const gen = useServerFn(generateRecipes);
  const [ingredients, setIngredients] = useState("");
  const [priority, setPriority] = useState("");
  const [people, setPeople] = useState(2);
  const [mealType, setMealType] = useState("dîner");
  const [time, setTime] = useState(30);
  const [diets, setDiets] = useState<string[]>([]);
  const [allergies, setAllergies] = useState("");
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [shopping, setShopping] = useState<{ item: string; done: boolean }[]>([]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingredients.trim()) { toast.error("Indiquez au moins un ingrédient."); return; }
    setLoading(true);
    try {
      const diet = [...diets, allergies && `Allergies/restrictions : ${allergies}`].filter(Boolean).join(", ");
      const res = await gen({ data: { ingredients, priority, people, mealType, time, diet } });
      if (res.error) toast.error(res.error);
      setRecipes(res.recipes);
      if (res.recipes.length) setTimeout(() => document.getElementById("recettes")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const makeList = (r: Recipe) => {
    const items = r.missingIngredients.map((m) => {
      const ing = r.ingredients.find((i) => i.name.toLowerCase() === m.toLowerCase());
      return ing ? `${ing.name} — ${ing.quantity}` : m;
    });
    if (!items.length) { toast.success("Vous avez déjà tout ce qu'il faut !"); return; }
    setShopping((prev) => [...prev, ...items.filter((i) => !prev.some((p) => p.item === i)).map((item) => ({ item, done: false }))]);
    setSelected(null);
    toast.success("Liste de courses mise à jour");
    setTimeout(() => document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  return (
    <div className="min-h-screen font-sans">
      <header className="mx-auto flex max-w-5xl items-center gap-2 px-5 py-5">
        <div className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground"><ChefHat className="size-5" /></div>
        <span className="font-display text-2xl font-bold">Cookly</span>
      </header>

      <section className="mx-auto max-w-5xl px-5 pb-10 pt-6 text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent"><Sparkles className="size-4" /> Assistant culinaire IA</span>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-6xl">Vous avez les ingrédients,<br /><span className="text-primary">nous avons les idées !</span></h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Dites-nous ce qu'il y a dans votre frigo : Cookly vous propose trois recettes adaptées, en valorisant les produits à consommer rapidement.</p>
      </section>

      <form onSubmit={submit} className="mx-auto mb-12 max-w-3xl space-y-6 rounded-3xl border bg-card p-6 shadow-warm md:p-8">
        <div className="space-y-2">
          <Label htmlFor="ing">Vos ingrédients disponibles *</Label>
          <Textarea id="ing" value={ingredients} onChange={(e) => setIngredients(e.target.value)} placeholder="Ex : tomates, œufs, riz, oignon, courgette, fromage râpé…" rows={3} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prio" className="flex items-center gap-1"><Leaf className="size-4 text-primary" /> À utiliser en priorité (anti-gaspi)</Label>
          <Input id="prio" value={priority} onChange={(e) => setPriority(e.target.value)} placeholder="Ex : courgette qui commence à ramollir, yaourt qui expire demain" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ppl">Nombre de personnes</Label>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="icon" onClick={() => setPeople(Math.max(1, people - 1))}>−</Button>
              <Input id="ppl" type="number" min={1} max={12} value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value) || 1))} className="text-center" />
              <Button type="button" variant="outline" size="icon" onClick={() => setPeople(Math.min(12, people + 1))}>+</Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">Temps disponible : {time} min</Label>
            <input id="time" type="range" min={10} max={120} step={5} value={time} onChange={(e) => setTime(Number(e.target.value))} className="w-full accent-[var(--primary)]" />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Type de repas</Label>
          <div className="grid grid-cols-3 gap-2">
            {MEALS.map((m) => (
              <button type="button" key={m.v} onClick={() => setMealType(m.v)} className={`rounded-2xl border-2 p-3 text-sm font-semibold transition ${mealType === m.v ? "border-primary bg-secondary text-secondary-foreground" : "border-border hover:border-primary/50"}`}>
                <div className="text-2xl">{m.e}</div>{m.l}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Préférences alimentaires</Label>
          <div className="flex flex-wrap gap-2">
            {DIETS.map((d) => {
              const on = diets.includes(d);
              return <button type="button" key={d} onClick={() => setDiets(on ? diets.filter((x) => x !== d) : [...diets, d])} className={`rounded-full border px-3 py-1 text-sm transition ${on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}>{d}</button>;
            })}
          </div>
          <Input value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="Allergies ou autres restrictions (ex : arachides, fruits à coque)" />
        </div>
        <p className="flex gap-2 rounded-xl bg-accent-soft p-3 text-xs text-foreground"><AlertTriangle className="size-4 shrink-0 text-accent" />Cookly tient compte de vos allergies et restrictions déclarées, mais ne garantit pas la sécurité médicale des recettes. Vérifiez toujours les étiquettes et, en cas de besoins médicaux, consultez un professionnel qualifié.</p>
        <Button type="submit" size="lg" disabled={loading} className="h-12 w-full rounded-2xl bg-accent text-base text-accent-foreground hover:bg-accent/90">
          {loading ? <><Loader2 className="animate-spin" /> Cookly réfléchit…</> : <><Sparkles /> Générer mes recettes</>}
        </Button>
      </form>

      {recipes.length > 0 && (
        <section id="recettes" className="mx-auto mb-12 max-w-5xl px-5">
          <h2 className="mb-5 font-display text-3xl font-bold">Vos suggestions</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {recipes.map((r, i) => (
              <article key={i} className="flex flex-col rounded-3xl border bg-card p-5 shadow-warm transition hover:-translate-y-1">
                <div className="mb-3 text-4xl">{["🍳", "🥘", "🥙"][i]}</div>
                <h3 className="font-display text-xl font-semibold">{r.title}</h3>
                <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{r.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-secondary-foreground"><Clock className="size-3" />{r.prepTime} min</span>
                  <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2 py-1 text-accent"><Gauge className="size-3" />{r.difficulty}</span>
                </div>
                <p className="mb-4 mt-3 text-sm">{r.missingIngredients.length ? `🛒 ${r.missingIngredients.length} ingrédient(s) manquant(s)` : "✅ Tout est dans votre cuisine"}</p>
                {r.usesPriority?.length > 0 && <p className="mt-1 text-sm text-primary">🌱 Utilise : {r.usesPriority.join(", ")}</p>}
                <Button className="mt-auto" onClick={() => setSelected(r)}>Voir la recette</Button>
              </article>
            ))}
          </div>
        </section>
      )}

      {shopping.length > 0 && (
        <section id="courses" className="mx-auto mb-16 max-w-3xl px-5">
          <div className="rounded-3xl border bg-card p-6 shadow-warm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><ShoppingBasket className="text-accent" /> Liste de courses</h2>
              <Button variant="ghost" size="sm" onClick={() => setShopping([])}>Vider</Button>
            </div>
            <ul className="space-y-2">
              {shopping.map((s, i) => (
                <li key={s.item} className="flex items-center gap-3">
                  <Checkbox id={`s${i}`} checked={s.done} onCheckedChange={() => setShopping(shopping.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
                  <label htmlFor={`s${i}`} className={s.done ? "text-muted-foreground line-through" : ""}>{s.item}</label>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">{selected.title}</DialogTitle>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap gap-2 text-sm font-semibold">
                <span className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-secondary-foreground"><Clock className="size-4" />{selected.prepTime} min</span>
                <span className="flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-accent"><Gauge className="size-4" />{selected.difficulty}</span>
                <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1"><Users className="size-4" />{people} pers.</span>
              </div>
              <div>
                <h4 className="mb-2 font-display text-lg font-semibold">Ingrédients</h4>
                <ul className="space-y-1 text-sm">
                  {selected.ingredients.map((i, k) => (
                    <li key={k} className="flex items-center gap-2">
                      {i.available ? <Check className="size-4 text-primary" /> : <ShoppingBasket className="size-4 text-accent" />}
                      <span className="font-semibold">{i.quantity}</span> {i.name}
                      {!i.available && <span className="text-xs text-accent">(à acheter)</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 font-display text-lg font-semibold">Préparation</h4>
                <ol className="space-y-3 text-sm">
                  {selected.steps.map((s, k) => (
                    <li key={k} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{k + 1}</span>{s}</li>
                  ))}
                </ol>
              </div>
              {selected.substitutions?.length > 0 && (
                <div className="rounded-2xl bg-secondary p-4 text-sm">
                  <h4 className="mb-2 flex items-center gap-1 font-semibold text-secondary-foreground"><Repeat className="size-4" /> Substitutions possibles</h4>
                  <ul className="space-y-1">{selected.substitutions.map((s, k) => <li key={k}><b>{s.ingredient}</b> → {s.replacement}</li>)}</ul>
                </div>
              )}
              {selected.dietNote && <p className="text-sm text-muted-foreground">🥗 {selected.dietNote}</p>}
              <p className="text-xs text-muted-foreground">⚠️ Vérifiez les ingrédients selon vos allergies. En cas de régime médical, consultez un professionnel qualifié.</p>
              <Button onClick={() => makeList(selected)} className="h-11 rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90"><ShoppingBasket /> Générer la liste de courses</Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      <footer className="pb-8 text-center text-sm text-muted-foreground">Cookly · Cuisinez malin, gaspillez moins 🌿</footer>
    </div>
  );
}
