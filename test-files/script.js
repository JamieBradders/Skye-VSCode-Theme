// @ts-check
import { readFile } from "node:fs/promises";
import path, { join as joinPath } from "node:path";
export { default as helper } from "./helper.js";

/**
 * Sum a list of numbers.
 * @param {number[]} values
 * @returns {number}
 */
function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

const config = {
  name: "skye",
  version: 1.5,
  nested: { enabled: true, list: [1, 2, 3], nothing: null },
  "quoted-key": 'single quoted',
  [`computed_${Date.now()}`]: undefined,
};

class Counter extends EventTarget {
  static #instances = 0;
  #count = 0;

  constructor() {
    super();
    Counter.#instances++;
  }

  get value() {
    return this.#count;
  }

  increment() {
    this.#count += 1;
    this.dispatchEvent(new CustomEvent("change", { detail: this.#count }));
  }
}

async function main() {
  try {
    const text = await readFile(joinPath(path.resolve("."), "package.json"), "utf8");
    const { name, ...rest } = JSON.parse(text);
    console.log(`Loaded ${name} with ${Object.keys(rest).length} fields`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
  } finally {
    console.log("done");
  }
}

const pattern = /(?<year>\d{4})-(?<month>\d{2})/gu;
const answer = 42 > 41 ? "yes" : "no";
for (const [index, item] of ["a", "b"].entries()) {
  if (index % 2 === 0 && item !== "x") continue;
}

main();
