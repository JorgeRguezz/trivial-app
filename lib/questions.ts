import geografia from "../data/questions/geografia.json";
import entretenimiento from "../data/questions/entretenimiento.json";
import historia from "../data/questions/historia.json";
import arteLiteratura from "../data/questions/arte-literatura.json";
import cienciaNaturaleza from "../data/questions/ciencia-naturaleza.json";
import deportesOcio from "../data/questions/deportes-ocio.json";

export type CategoryId =
  | "geografia"
  | "entretenimiento"
  | "historia"
  | "arte-literatura"
  | "ciencia-naturaleza"
  | "deportes-ocio";

export interface Question {
  id: string;
  category: string;
  level: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  color: string;
  darkText: boolean;
}

export const CATEGORIES: Category[] = [
  { id: "geografia", name: "Geografía", short: "GEO", color: "#1e88e5", darkText: false },
  { id: "entretenimiento", name: "Entretenimiento", short: "ENT", color: "#ec407a", darkText: false },
  { id: "historia", name: "Historia", short: "HIS", color: "#fdd835", darkText: true },
  { id: "arte-literatura", name: "Arte y Literatura", short: "ART", color: "#8d6e63", darkText: false },
  { id: "ciencia-naturaleza", name: "Ciencia y Naturaleza", short: "CIE", color: "#43a047", darkText: false },
  { id: "deportes-ocio", name: "Deportes y Ocio", short: "DEP", color: "#fb8c00", darkText: false },
];

export const LEVELS = [
  { level: 1, name: "Fácil" },
  { level: 2, name: "Medio" },
  { level: 3, name: "Difícil" },
  { level: 4, name: "Experto" },
  { level: 5, name: "Imposible" },
];

const POOLS: Record<CategoryId, Question[]> = {
  geografia: geografia as Question[],
  entretenimiento: entretenimiento as Question[],
  historia: historia as Question[],
  "arte-literatura": arteLiteratura as Question[],
  "ciencia-naturaleza": cienciaNaturaleza as Question[],
  "deportes-ocio": deportesOcio as Question[],
};

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) as Category;
}

export function getPool(category: CategoryId, level: number): Question[] {
  return POOLS[category].filter((q) => q.level === level);
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
