// app/api/paystack/verify+api.ts

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const { reference } = body as { reference?: string };

  if (!reference) {
    return Response.json(
      { success: false, message: "Reference is required" },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const data = await res.json();

    if (!data.status || data.data?.status !== "success") {
      console.error(`[verify] Failed for ref: ${reference}`, data.message);
      return Response.json(
        {
          success: false,
          message: data.message ?? "Payment verification failed",
        },
        { status: 400 },
      );
    }

    const { amount, currency, customer, paid_at, channel } = data.data;
    const depositAmount = Number(amount) / 100;

    console.log(`[verify] Verified: ${reference} | ₦${depositAmount}`);

    return Response.json({
      success: true,
      transaction: {
        reference,
        amount: depositAmount,
        currency,
        channel,
        paid_at,
        customer,
      },
    });
  } catch (err: any) {
    console.error(`[verify] Error: ${err.message}`);
    return Response.json(
      { success: false, message: err.message ?? "Internal server error" },
      { status: 500 },
    );
  }
}
