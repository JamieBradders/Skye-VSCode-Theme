import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import type { UserConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
});

// Types, interfaces and generics
interface Person {
  id: number;
  name: string;
  email?: string;
  tags: readonly string[];
}

type Handler<T> = (event: T) => void | Promise<void>;

enum Role {
  Admin = "admin",
  User = "user",
}

abstract class Repository<T extends { id: number }> {
  protected items = new Map<number, T>();

  constructor(private readonly name: string) {}

  abstract validate(item: T): boolean;

  add(item: T): this {
    if (!this.validate(item)) throw new Error(`Invalid item for ${this.name}`);
    this.items.set(item.id, item);
    return this;
  }
}

@Injectable()
export class PeopleService extends Repository<Person> {
  validate(person: Person): boolean {
    return /^[\w.+-]+@\w+\.\w+$/.test(person.email ?? "") && person.name.length > 0;
  }

  async load(url: string): Promise<Person[]> {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    const data: Person[] = await response.json();
    return data.filter(({ tags }) => tags.includes("active"));
  }
}

const isDark =
  localStorage.theme === "dark" ||
  (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches);

document.documentElement.classList.toggle("dark", isDark);
let count: number = 0b1010 + 0xff + 1_000 + 3.14;
const nothing = null, nope = undefined, yes = true;
