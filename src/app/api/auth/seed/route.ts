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
        email: "joao.mendes@higherglobal.com.br",
        password: "admin@joao#2313_",
        roles: ["admin"],
       },
       {
        email: "bruno.riscado@higherglobal.com.br",
        password: "admin@bruno#5420_",
        roles: ["admin"],
       },
       {
        email: "martins@higherglobal.com.br",
        password: "admin@martins$2220_",
        roles: ["admin"],
       },
      {
         email: "erick.campos@higherglobal.com.br",
         password: "comercial@erick#2020_",
         roles: ["comercial"],
       },
       {
         email: "ricardo.costa@higherglobal.com.br",
         password: "operacao@ricardo#2620_",
         roles: ["operacional"],
       },
        {
        email: "victor.bortoto@higherglobal.com.br",
        password: "higherGlobal@fnncr#2620_",
        roles: ["financeiro"],
       },
    ];
    for (const u of users) {
      const email = u.email.toLowerCase();
      // Verificar se usuário existe e tem 'role' ao invés de 'roles'
      const existing = await db.collection("users").findOne({ email });
      if (existing && (existing as any).role && !existing.roles) {
        // Migrar de 'role' para 'roles'
        await db.collection("users").updateOne(
          { email },
          { $set: { roles: (existing as any).role }, $unset: { role: "" } }
        );
      }
      
      const doc = {
        email,
        passwordHash: hashPassword(u.password),
        roles: u.roles,
        createdAt: new Date(),
      };
      // Atualizar ou inserir usuário
      await db
        .collection("users")
        .updateOne(
          { email: doc.email },
          { 
            $set: { roles: u.roles, passwordHash: doc.passwordHash },
            $setOnInsert: { createdAt: doc.createdAt }
          },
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
