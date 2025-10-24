import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const pixKey = {
      key: "exemplo@higher.com.br",
      type: "email",
      name: "Higher Global Payments"
    };

    return NextResponse.json({ success: true, data: pixKey });
  } catch (error) {
    console.error("Erro ao obter chave PIX:", error);
    return NextResponse.json(
      { success: false, error: "Falha ao obter chave PIX" },
      { status: 500 }
    );
  }
}