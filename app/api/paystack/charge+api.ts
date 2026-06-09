// app/api/paystack/charge+api.ts
// Charges a previously saved card authorization — no WebView needed.

export async function POST(request: Request): Promise<Response> {
  try {
    const { authorization_code, email, amount } = (await request.json()) as {
      authorization_code: string;
      /** Email used when the authorization was originally created */
      email: string;
      /** Amount in Naira */
      amount: number;
    };

    if (!authorization_code || !email || !amount) {
      return Response.json(
        {
          success: false,
          message: "authorization_code, email and amount are required",
        },
        { status: 400 },
      );
    }

    const amountInKobo = Math.round(parseFloat(String(amount)) * 100);

    const response = await fetch(
      "https://api.paystack.co/transaction/charge_authorization",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          authorization_code,
          email,
          amount: amountInKobo,
          currency: "NGN",
        }),
      },
    );

    const data = await response.json();

    // Paystack may return paused=true when the card needs 2FA/OTP challenge.
    // In that case surface the authorization_url so the caller can open a WebView.
    if (data.data?.paused) {
      return Response.json({
        success: false,
        requires_action: true,
        authorization_url: data.data.authorization_url,
        reference: data.data.reference,
        message: "Card requires additional verification",
      });
    }

    if (!data.status || data.data?.status !== "success") {
      return Response.json(
        {
          success: false,
          message:
            data.data?.gateway_response ?? data.message ?? "Charge failed",
        },
        { status: 400 },
      );
    }

    const amountInNaira = data.data.amount / 100;

    return Response.json({
      success: true,
      transaction: {
        reference: data.data.reference,
        amount: amountInNaira,
        status: data.data.status,
        paidAt: data.data.transaction_date,
        channel: data.data.channel,
        currency: data.data.currency,
      },
    });
  } catch (err) {
    console.error("[charge] Error:", err);
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
