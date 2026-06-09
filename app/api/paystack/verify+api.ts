const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY!;

export async function POST(request: Request): Promise<Response> {
  try {
    const { reference } = await request.json();

    if (!reference) {
      return Response.json(
        { success: false, message: "Reference is required" },
        { status: 400 },
      );
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const data = await response.json();

    if (!data.status || data.data.status !== "success") {
      return Response.json(
        {
          success: false,
          message: data.message ?? "Transaction verification failed",
        },
        { status: 400 },
      );
    }

    // Return amount in Naira (Paystack stores in kobo)
    const amountInNaira = data.data.amount / 100;

    return Response.json({
      success: true,
      transaction: {
        reference: data.data.reference,
        amount: amountInNaira,
        status: data.data.status,
        paidAt: data.data.paid_at,
        channel: data.data.channel,
        currency: data.data.currency,
      },
      // Included for card_link mode — null for non-card channels
      authorization: data.data.authorization ?? null,
      customerEmail: data.data.customer?.email ?? null,
    });
  } catch (err) {
    console.error("[verify] Error:", err);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
