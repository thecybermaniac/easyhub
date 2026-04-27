// app/api/topup/data+api.ts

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

// ── Purchase data ─────────────────────────────────────────────────
const purchaseData = async (
  jwt: string,
  phone: string,
  network_id: string,
  variation_id: number,
) => {
  const request_id = `easyhub_data_${Math.floor(Math.random() * 1_000_000)}`;

  const res = await fetch("https://vtu.ng/wp-json/api/v2/data", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      request_id,
      phone,
      service_id: network_id.toLowerCase(),
      variation_id,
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

  const { phone, variation_id, plan_name, network_id } = body as {
    phone?: string;
    variation_id?: number;
    plan_name?: string;
    network_id?: string;
  };

  // ── Validate ───────────────────────────────────────────────────
  if (!phone || !variation_id || !network_id) {
    return Response.json(
      {
        success: false,
        message: "phone, variation_id, and network_id are required",
      },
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
    console.error("[data] JWT error:", err.message);
    return Response.json(
      { success: false, message: "Could not authenticate with data service" },
      { status: 502 },
    );
  }

  // ── Purchase data ──────────────────────────────────────────────
  console.log(
    `[data] Initiating purchase: ${phone} | ${network_id} | variation=${variation_id}` +
      (plan_name ? ` | plan="${plan_name}"` : ""),
  );

  let vtuResponse: any;
  try {
    vtuResponse = await purchaseData(jwt, phone, network_id, variation_id);
  } catch (err: any) {
    console.error("[data] vtu.ng request failed:", err.message);
    return Response.json(
      { success: false, message: "Failed to reach data service. Try again." },
      { status: 502 },
    );
  }

  console.log("[data] vtu.ng response:", JSON.stringify(vtuResponse));

  if (vtuResponse.code !== "success") {
    return Response.json(
      {
        success: false,
        message: vtuResponse.message ?? "Data purchase failed",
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
      plan: plan_name ?? vtuResponse.data?.plan,
      variation_id,
      order_id: vtuResponse.data?.order_id,
    },
  });
}
