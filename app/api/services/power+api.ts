const VALID_PROVIDERS = [
  "ikeja-electric",
  "eko-electric",
  "kano-electric",
  "portharcourt-electric",
  "jos-electric",
  "ibadan-electric",
  "kaduna-electric",
  "abuja-electric",
  "enugu-electric",
  "benin-electric",
  "aba-electric",
  "yola-electric",
] as const;
type ElectricityProvider = (typeof VALID_PROVIDERS)[number];

const VALID_VARIATIONS = ["prepaid", "postpaid"] as const;
type Variation = (typeof VALID_VARIATIONS)[number];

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

const verifyCustomer = async (
  jwt: string,
  customerId: string,
  serviceId: string,
  variationId: string,
) => {
  const res = await fetch("https://vtu.ng/wp-json/api/v2/verify-customer", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customer_id: customerId,
      service_id: serviceId,
      variation_id: variationId,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to verify meter/account number");
  }

  return res.json();
};

const purchaseElectricity = async (
  jwt: string,
  customer_id: string,
  service_id: string,
  variation_id: string,
  amount: number,
) => {
  const request_id = `easyhub_elec_${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;

  const res = await fetch("https://vtu.ng/wp-json/api/v2/electricity", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      request_id,
      customer_id,
      service_id,
      variation_id,
      amount,
    }),
  });

  return res.json();
};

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

  const { customer_id, service_id, variation_id, amount } = body as {
    customer_id?: string;
    service_id?: string;
    variation_id?: string;
    amount?: number;
  };

  // ── Validate ───────────────────────────────────────────────────
  if (!customer_id || !service_id || !variation_id || !amount) {
    return Response.json(
      {
        success: false,
        message:
          "customer_id, service_id, variation_id, and amount are required",
      },
      { status: 400 },
    );
  }

  if (!VALID_PROVIDERS.includes(service_id as ElectricityProvider)) {
    return Response.json(
      {
        success: false,
        message: `service_id must be one of: ${VALID_PROVIDERS.join(", ")}`,
      },
      { status: 400 },
    );
  }

  if (!VALID_VARIATIONS.includes(variation_id as Variation)) {
    return Response.json(
      {
        success: false,
        message: `variation_id must be either: prepaid or postpaid`,
      },
      { status: 400 },
    );
  }

  if (amount < 1 || amount > 100_000) {
    return Response.json(
      {
        success: false,
        message: "amount must be between ₦1 and ₦100,000",
      },
      { status: 400 },
    );
  }

  // ── Obtain VTU JWT ─────────────────────────────────────────────
  let jwt: string;
  try {
    jwt = await getVtuJwt();
  } catch (err: any) {
    console.error("[electricity] JWT error:", err.message);
    return Response.json(
      {
        success: false,
        message: "Could not authenticate with electricity service",
      },
      { status: 502 },
    );
  }

  // ── Verify Customer ────────────────────────────────────────────
  let verifyResponse: any;
  try {
    verifyResponse = await verifyCustomer(
      jwt,
      customer_id,
      service_id,
      variation_id,
    );
  } catch (err: any) {
    console.error("[electricity] Verification error:", err.message);
    return Response.json(
      { success: false, message: "Could not verify meter/account number" },
      { status: 502 },
    );
  }

  console.log(
    "[electricity] vtu.ng verify response:",
    JSON.stringify(verifyResponse),
  );

  if (!verifyResponse.success && verifyResponse.code !== "success") {
    return Response.json(
      {
        success: false,
        message: verifyResponse.message ?? "Meter/account verification failed",
      },
      { status: 400 },
    );
  }

  // ── Purchase Electricity ───────────────────────────────────────
  console.log(
    `[electricity] Initiating purchase: ${customer_id} | ${service_id} | ${variation_id} | ₦${amount}`,
  );

  let vtuResponse: any;
  try {
    vtuResponse = await purchaseElectricity(
      jwt,
      customer_id,
      service_id,
      variation_id,
      amount,
    );
  } catch (err: any) {
    console.error("[electricity] vtu.ng request failed:", err.message);
    return Response.json(
      {
        success: false,
        message: "Failed to reach electricity service. Try again.",
      },
      { status: 502 },
    );
  }

  console.log("[electricity] vtu.ng response:", JSON.stringify(vtuResponse));

  if (vtuResponse.code !== "success") {
    return Response.json(
      {
        success: false,
        message: vtuResponse.message ?? "Electricity purchase failed",
      },
      { status: 400 },
    );
  }

  return Response.json({
    success: true,
    message: vtuResponse.message,
    data: {
      token: vtuResponse.data?.token,
      units: vtuResponse.data?.units,
      provider: vtuResponse.data?.service_name,
      customer_id: vtuResponse.data?.customer_id,
      customer_name: vtuResponse.data?.name ?? vtuResponse.data?.customer_name,
      amount: vtuResponse.data?.amount_charged,
      order_id: vtuResponse.data?.order_id,
    },
  });
}
