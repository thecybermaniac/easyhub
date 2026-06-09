export async function POST(request: Request): Promise<Response> {
  try {
    const { email, amount, userId, mode = "deposit" } = await request.json();

    const amountInKobo = Math.round(parseFloat(amount) * 100);

    const body: Record<string, unknown> = {
      email,
      amount: amountInKobo,
      callback_url: "vtuapp://paystack/callback",
      metadata: {
        userId,
        mode,
      },
    };

    // Card linking: restrict to card channel only
    if (mode === "card_link") {
      body.channels = ["card"];
    }

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    const data = await response.json();

    return Response.json({
      success: true,
      authorization_url: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (err) {
    return Response.json({ success: false });
  }
}
