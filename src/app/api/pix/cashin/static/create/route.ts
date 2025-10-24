import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, clientEmail } = body;

    if (!amount || !clientEmail) {
      return NextResponse.json(
        { success: false, error: "Valor e e-mail do cliente são obrigatórios" },
        { status: 400 }
      );
    }

    // Aqui você implementaria a lógica para gerar o QRCode PIX
    // Exemplo de resposta simulada
    const qrCodeData = {
      qrcode: "00020101021226880014br.gov.bcb.pix2566exemplo@higher.com.br5204000053039865802BR5925Higher Global Payments6009Sao Paulo62070503***63041234",
      qrcode_image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABmvDolAAAABlBMVEX///8AAABVwtN+AAAB70lEQVR42uyYMY7EIAxFHaUcgSNxJI7AUTgSR+AIHMX7LWMnszO7K1VTRIqUhJfYfvkYJ4T4yU9+QiWRVVZ3bzMV2d1Faq1Fc3NvM7Gv7W1mYl/b28zEPqfNVGVzF9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3F9ndRWZ3l/8AyiGBSQGmWYIAAAAASUVORK5CYII=",
      transaction_id: "PIX" + Date.now().toString(),
      expiration_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    };

    return NextResponse.json({ success: true, data: qrCodeData });
  } catch (error) {
    console.error("Erro ao gerar QRCode PIX:", error);
    return NextResponse.json(
      { success: false, error: "Falha ao gerar QRCode PIX" },
      { status: 500 }
    );
  }
}