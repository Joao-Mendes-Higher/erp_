import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

/**
 * GET /api/operacional/clients
 * Lista todos os clientes cadastrados na collection `clients`.
 */
export async function GET() {
    try {
        const db = await getDb();
        const clients = await db.collection("clients").find({}).toArray();
        const payload = clients.map((c: any) => ({
            ...c,
            id: c._id.toString(),
            _id: undefined,
        }));
        return NextResponse.json(payload);
    } catch (error) {
        console.error("GET /api/operacional/clients error:", error);
        return NextResponse.json({ ok: false, message: "Internal server error" }, { status: 500 });
    }
}

/**
 * POST /api/operacional/clients
 * Cria um novo cliente ou atualiza um existente.
 * Body: { name: string, doc: string }
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, doc } = body;

        if (!name || typeof name !== "string") {
            return NextResponse.json({ ok: false, message: "Nome é obrigatório" }, { status: 400 });
        }

        const cleanDoc = (doc || "").replace(/\D/g, "");
        const clientId = cleanDoc ? `CLI-${cleanDoc}` : `CLI-${Date.now()}`;

        const db = await getDb();
        const collection = db.collection("clients");

        // Verificar se já existe cliente com mesmo clientId
        const existing = await collection.findOne({ clientId });
        if (existing) {
            return NextResponse.json(
                { ok: false, message: "Já existe um cliente com esse documento." },
                { status: 409 }
            );
        }

        await collection.insertOne({
            clientId,
            name: name.trim(),
            doc: doc || "",
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        return NextResponse.json({ ok: true, clientId });
    } catch (error) {
        console.error("POST /api/operacional/clients error:", error);
        return NextResponse.json({ ok: false, message: "Internal server error" }, { status: 500 });
    }
}

/**
 * PUT /api/operacional/clients
 * Edita nome/doc de um cliente existente e atualiza todas as operações associadas.
 * Body: { clientId: string, name: string, doc: string }
 */
export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { clientId, name, doc } = body;

        if (!clientId || !name) {
            return NextResponse.json({ ok: false, message: "clientId e name são obrigatórios" }, { status: 400 });
        }

        const db = await getDb();
        const clientsCol = db.collection("clients");
        const opsCol = db.collection("operations");
        const walletsCol = db.collection("client_wallets");

        const cleanDoc = (doc || "").replace(/\D/g, "");
        const newClientId = cleanDoc ? `CLI-${cleanDoc}` : clientId;

        // Se o clientId mudou, verificar se o novo já existe
        if (newClientId !== clientId) {
            const conflict = await clientsCol.findOne({ clientId: newClientId });
            if (conflict) {
                return NextResponse.json(
                    { ok: false, message: "Já existe outro cliente com esse documento. Use a função de unificar." },
                    { status: 409 }
                );
            }
        }

        // Atualizar o registro do cliente
        await clientsCol.updateOne(
            { clientId },
            {
                $set: {
                    clientId: newClientId,
                    name: name.trim(),
                    doc: doc || "",
                    updatedAt: new Date(),
                },
            }
        );

        // Atualizar todas as operações que referenciam esse clientId
        await opsCol.updateMany(
            { clientId },
            {
                $set: {
                    clientId: newClientId,
                    companyName: name.trim(),
                    cnpj: doc || "",
                },
            }
        );

        // Se o clientId mudou, mover as wallets
        if (newClientId !== clientId) {
            await walletsCol.updateOne(
                { clientId },
                { $set: { clientId: newClientId } }
            );
        }

        return NextResponse.json({ ok: true, clientId: newClientId });
    } catch (error) {
        console.error("PUT /api/operacional/clients error:", error);
        return NextResponse.json({ ok: false, message: "Internal server error" }, { status: 500 });
    }
}

/**
 * DELETE /api/operacional/clients
 * Remove um cliente e suas carteiras.
 * Query Param: clientId
 */
export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const clientId = searchParams.get("clientId");

        if (!clientId) {
            return NextResponse.json({ ok: false, message: "clientId é obrigatório" }, { status: 400 });
        }

        const db = await getDb();
        
        // Remove o cliente da collection clients
        const clientRes = await db.collection("clients").deleteOne({ clientId });
        
        // Remove as carteiras associadas
        await db.collection("client_wallets").deleteOne({ clientId });

        if (clientRes.deletedCount === 0) {
            return NextResponse.json({ ok: false, message: "Cliente não encontrado" }, { status: 404 });
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/operacional/clients error:", error);
        return NextResponse.json({ ok: false, message: "Internal server error" }, { status: 500 });
    }
}
