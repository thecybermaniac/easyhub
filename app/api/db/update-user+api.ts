import { neon } from "@neondatabase/serverless";

export async function POST(request: Request) {
  try {
    const sql = neon(process.env.NEON_DATABASE_URL!);

    const {
      id,
      name,
      email,
      balance,
      avatar,
      settings,
      prefElectricity,
      prefAirtime,
      prefData,
      prefTv,
      transactionPin,
    } = await request.json();

    if (!id) {
      return Response.json(
        { error: "Missing required field: id" },
        { status: 400 },
      );
    }

    const [user] = await sql`
      UPDATE users
      SET
        name             = COALESCE(${name ?? null},             name),
        email            = COALESCE(${email ?? null},            email),
        balance          = COALESCE(${balance ?? null},          balance),
        avatar           = COALESCE(${avatar ?? null},           avatar),
        settings         = COALESCE(${settings ? JSON.stringify(settings) : null}, settings),
        pref_electricity = COALESCE(${prefElectricity ?? null},  pref_electricity),
        pref_airtime     = COALESCE(${prefAirtime ?? null},      pref_airtime),
        pref_data        = COALESCE(${prefData ?? null},         pref_data),
        pref_tv          = COALESCE(${prefTv ?? null},           pref_tv),
        transaction_pin  = COALESCE(${transactionPin ?? null},   transaction_pin)
      WHERE id = ${id}
      RETURNING *;
    `;

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({ success: true, user }, { status: 200 });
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
