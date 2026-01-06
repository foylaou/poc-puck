"use server";

import fs from "fs/promises";
import path from "path";

const DB_PATH = path.join(process.cwd(), "src", "puck-db.json");

export async function saveData(data: any) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
  return { success: true };
}

export async function getData() {
  try {
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return null; // Return null if file doesn't exist or error
  }
}
