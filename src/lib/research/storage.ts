import "server-only";
import type { Pool } from "mysql2/promise";
import { getResearchDatabase } from "./runtime.mjs";

const pools: Partial<Record<"write" | "read", Pool>> = {};
export async function researchPool(role: "write" | "read") {
  const config = getResearchDatabase(role);
  if (!config) return null;
  const { createPool } = await import("mysql2/promise");
  pools[role] ??= createPool({
    ...config, timezone: "Z", connectTimeout: 1500, connectionLimit: 2,
    waitForConnections: false, supportBigNumbers: true, bigNumberStrings: true,
  });
  return pools[role]!;
}
