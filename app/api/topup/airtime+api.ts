// app/api/topup/airtime+api.ts

const VALID_NETWORKS = ["mtn", "glo", "airtel", "9mobile"] as const;
type Network = (typeof VALID_NETWORKS)[number];

// ── Obtain a fresh JWT from vtu.ng ────────────────────────────────
const getVtuJwt = async (): Promise<string> => {
  const res = await fetch("https://vtu.ng/wp-json/jwt-auth/v1/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: process.env.VTU_USERNAME,
      password: process.env.VTU_PASSWORD,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.message ?? "Failed to obtain VTU JWT token");
  }
  return data.token as string;
};

// ── Purchase airtime ──────────────────────────────────────────────
const purchaseAirtime = async (
  jwt: string,
  phone: string,
  network_id: string,
  amount: number,
) => {
  const request_id = `easyhub_${Math.floor(Math.random() * 1_000_000)}`;

  const res = await fetch("https://vtu.ng/wp-json/api/v2/airtime", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      request_id,
      phone,
      service_id: network_id.toLowerCase(),
      amount,
    }),
  });

  return res.json();
};

// ── Route handler ─────────────────────────────────────────────────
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

  const { phone, amount, network_id } = body as {
    phone?: string;
    amount?: number;
    network_id?: string;
  };

  // ── Validate ───────────────────────────────────────────────────
  if (!phone || !amount || !network_id) {
    return Response.json(
      { success: false, message: "phone, amount, and network_id are required" },
      { status: 400 },
    );
  }

  if (isNaN(Number(amount)) || Number(amount) < 50) {
    return Response.json(
      { success: false, message: "Amount must be a number and at least ₦50" },
      { status: 400 },
    );
  }

  if (!VALID_NETWORKS.includes(network_id.toLowerCase() as Network)) {
    return Response.json(
      {
        success: false,
        message: `network_id must be one of: ${VALID_NETWORKS.join(", ")}`,
      },
      { status: 400 },
    );
  }

  // ── Obtain VTU JWT ─────────────────────────────────────────────
  let jwt: string;
  try {
    jwt = await getVtuJwt();
  } catch (err: any) {
    console.error("[airtime] JWT error:", err.message);
    return Response.json(
      {
        success: false,
        message: "Could not authenticate with airtime service",
      },
      { status: 502 },
    );
  }

  // ── Purchase airtime ───────────────────────────────────────────
  let vtuResponse: any;
  try {
    vtuResponse = await purchaseAirtime(jwt, phone, network_id, Number(amount));
  } catch (err: any) {
    console.error("[airtime] vtu.ng request failed:", err.message);
    return Response.json(
      {
        success: false,
        message: "Failed to reach airtime service. Try again.",
      },
      { status: 502 },
    );
  }

  console.log("[airtime] vtu.ng response:", JSON.stringify(vtuResponse));

  if (vtuResponse.code !== "success") {
    return Response.json(
      {
        success: false,
        message: vtuResponse.message ?? "Airtime purchase failed",
      },
      { status: 400 },
    );
  }

  return Response.json({
    success: true,
    message: vtuResponse.message,
    data: {
      network: vtuResponse.data?.network,
      phone: vtuResponse.data?.phone,
      amount: vtuResponse.data?.amount,
      order_id: vtuResponse.data?.order_id,
    },
  });
}
