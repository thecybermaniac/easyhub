import { neon } from "@neondatabase/serverless";

export async function POST(request: Request) {
  try {
    const sql = neon(process.env.NEON_DATABASE_URL!);

    const {
      id,
      name,
      email,
      balance = 0,
      refCode,
      invitedCode = null,
      avatar = null,
      settings = { showBalance: true },
      prefElectricity = null,
      prefAirtime = null,
      prefData = null,
      prefTv = null,
      transactionPin,
    } = await request.json();

    if (!name || !email || !id || !transactionPin) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const [user] = await sql`
      INSERT INTO users (
        id,
        name,
        email,
        balance,
        ref_code,
        invited_code,
        avatar,
        settings,
        pref_electricity,
        pref_airtime,
        pref_data,
        pref_tv,
        transaction_pin
      )
      VALUES (
        ${id},
        ${name},
        ${email},
        ${balance},
        ${refCode},
        ${invitedCode},
        ${avatar},
        ${JSON.stringify(settings)},
        ${prefElectricity},
        ${prefAirtime},
        ${prefData},
        ${prefTv},
        ${transactionPin}
      )
      RETURNING *;
    `;

    return Response.json(
      {
        success: true,
        user,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        error: error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 },
    );
  }
}
