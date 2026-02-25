import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

/**
 * POST /api/operacional/clients/merge
 * Unifica dois clientes: move todas as operações e wallets do source para o target.
 * Body: { sourceClientId: string, targetClientId: string }
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { sourceClientId, targetClientId } = body;

        if (!sourceClientId || !targetClientId) {
            return NextResponse.json(
                { ok: false, message: "sourceClientId e targetClientId são obrigatórios" },
                { status: 400 }
            );
        }

        if (sourceClientId === targetClientId) {
            return NextResponse.json(
                { ok: false, message: "Os clientes devem ser diferentes" },
                { status: 400 }
            );
        }

        const db = await getDb();
        const clientsCol = db.collection("clients");
        const opsCol = db.collection("operations");
        const walletsCol = db.collection("client_wallets");

        // Buscar o target para obter nome e doc
        const target = await clientsCol.findOne({ clientId: targetClientId });
        if (!target) {
            return NextResponse.json(
                { ok: false, message: "Cliente de destino não encontrado" },
                { status: 404 }
            );
        }

        // 1. Atualizar todas as operações do source para o target
        const opsResult = await opsCol.updateMany(
            { clientId: sourceClientId },
            {
                $set: {
                    clientId: targetClientId,
                    companyName: target.name,
                    cnpj: target.doc || "",
                },
            }
        );

        // 2. Mover wallets do source para o target (merge de arrays)
        const sourceWallets = await walletsCol.findOne({ clientId: sourceClientId });
        if (sourceWallets && sourceWallets.wallets && sourceWallets.wallets.length > 0) {
            const targetWallets = await walletsCol.findOne({ clientId: targetClientId });
            const existingWallets = targetWallets?.wallets || [];
            const mergedWallets = [...existingWallets, ...sourceWallets.wallets];

            await walletsCol.updateOne(
                { clientId: targetClientId },
                { $set: { clientId: targetClientId, wallets: mergedWallets, updatedAt: new Date() } },
                { upsert: true }
            );

            // Remover wallets do source
            await walletsCol.deleteOne({ clientId: sourceClientId });
        }

        // 3. Remover o registro do source na collection clients
        await clientsCol.deleteOne({ clientId: sourceClientId });

        return NextResponse.json({
            ok: true,
            operationsUpdated: opsResult.modifiedCount,
        });
    } catch (error) {
        console.error("POST /api/operacional/clients/merge error:", error);
        return NextResponse.json({ ok: false, message: "Internal server error" }, { status: 500 });
    }
}
