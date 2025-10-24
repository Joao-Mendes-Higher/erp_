import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const clientEmail = searchParams.get("clientEmail");
    const transactionId = searchParams.get("transactionId");

    if (!clientEmail || !transactionId) {
      return NextResponse.json(
        { success: false, error: "E-mail do cliente e ID da transação são obrigatórios" },
        { status: 400 }
      );
    }

    const paymentStatus = {
      transaction_id: transactionId,
      status: "completed",
      payment_date: new Date().toISOString(),
      amount: 100.00,
      client_email: clientEmail
    };

    return NextResponse.json({ success: true, data: paymentStatus });
  } catch (error) {
    console.error("Erro ao verificar pagamento PIX:", error);
    return NextResponse.json(
      { success: false, error: "Falha ao verificar pagamento PIX" },
      { status: 500 }
    );
  }
}