import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { pbkdf2Sync, randomBytes } from "crypto";

export const runtime = "nodejs";

function hashPassword(plain: string): string {
  const iterations = 100_000;
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(plain, salt, iterations, 32, "sha256").toString(
    "hex",
  );
  return `pbkdf2:${iterations}:${salt}:${hash}`;
}

export async function POST() {
  try {
    const db = await getDb();
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
    const users = [
      {
        email: "admin@higher.com.br",
        password: "admin@global#2620_",
        roles: ["admin"],
      },
      {
        email: "financeiro@higherglobal.com.br",
        password: "higherGlobal@fnncr#2620_",
        roles: ["financeiro"],
      },
      {
        email: "operacao@higherglobal.com.br",
        password: "higher@operacao#2620_",
        roles: ["operacional"],
      },
      {
        email: "comercial@higherglobal.com.br",
        password: "higher@comercial#2620_",
        roles: ["comercial"],
      },
      {
        email: "viewer@higherglobal.com.br",
        password: "higher@viewer#2620_",
        roles: ["viewer"],
      },
    ];
    for (const u of users) {
      const doc = {
        email: u.email.toLowerCase(),
        passwordHash: hashPassword(u.password),
        roles: u.roles,
        createdAt: new Date(),
      };
      await db
        .collection("users")
        .updateOne(
          { email: doc.email },
          { $setOnInsert: doc },
          { upsert: true },
        );
    }
    return NextResponse.json({ ok: true, created: users.length });
  } catch (error) {
    console.error("POST /api/auth/seed error", error);
    return NextResponse.json(
      { message: "Erro ao criar usuários" },
      { status: 500 },
    );
  }
}
