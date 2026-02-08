import { eq } from "drizzle-orm";
import { db, schema } from "../db";

function generateRandomCode(length: number): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function generateUniqueCompanyCode(length = 8): Promise<string> {
  let code = generateRandomCode(length);
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const existing = await db
      .select()
      .from(schema.companyTable)
      .where(eq(schema.companyTable.code, code))
      .limit(1);

    if (existing.length === 0) {
      return code;
    }

    code = generateRandomCode(length);
    attempts++;
  }

  throw new Error(
    "Failed to generate unique company code after multiple attempts"
  );
}
