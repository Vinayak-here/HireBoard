import "server-only";
import { readFile, writeFile } from "fs/promises";
import path from "path";

// Absolute path to the data folder in the project root
const DATA_DIR = path.join(process.cwd(), "data");

export async function readJSON<T>(fileName: string): Promise<T> {
  const filePath = path.join(DATA_DIR, fileName);
  const content = await readFile(filePath, "utf-8");
  return JSON.parse(content) as T;
}

export async function writeJSON<T>(fileName: string, data: T): Promise<void> {
  const filePath = path.join(DATA_DIR, fileName);
  const content = JSON.stringify(data, null, 2);
  await writeFile(filePath, content, "utf-8");
}