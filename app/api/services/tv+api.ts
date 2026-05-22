const VALID_PLATFORMS = ["dstv", "gotv", "startimes"] as const;
type Platform = (typeof VALID_PLATFORMS)[number];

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

const verifyCustomer = async (
  jwt: string,
  customerId: string,
  serviceId: string,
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
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to verify customer's account ID");
  }

  return res.json();
};

// ── Purchase tv subscription ─────────────────────────────────────────────────
const TVSubscription = async (
  jwt: string,
  customer_id: string,
  service_id: string,
  variation_id: string,
  subscription_type: string,
  amount: number,
) => {
  const request_id = `easyhub_data_${Math.floor(Math.random() * 1_000_000)}`;

  const res = await fetch("https://vtu.ng/wp-json/api/v2/tv", {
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
      subscription_type,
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

  const { customer_id, service_id, amount, subscription_type, variation_id } =
    body as {
      customer_id?: string;
      service_id?: string;
      amount?: number;
      subscription_type: string;
      variation_id: string;
    };

  // ── Validate ───────────────────────────────────────────────────
  if (!customer_id || !service_id || !amount) {
    return Response.json(
      {
        success: false,
        message: "customer_id, service_id, and amount are required",
      },
      { status: 400 },
    );
  }

  if (!VALID_PLATFORMS.includes(service_id as Platform)) {
    return Response.json(
      {
        success: false,
        message: `service_id must be one of: ${VALID_PLATFORMS.join(", ")}`,
      },
      { status: 400 },
    );
  }

  // ── Obtain VTU JWT ─────────────────────────────────────────────
  let jwt: string;
  try {
    jwt = await getVtuJwt();
  } catch (err: any) {
    console.error("[tv] JWT error:", err.message);
    return Response.json(
      { success: false, message: "Could not authenticate with tv service" },
      { status: 502 },
    );
  }

  //   Verify Customer
  let verifyResponse: any;
  try {
    verifyResponse = await verifyCustomer(jwt, customer_id, service_id);
  } catch (error: any) {
    console.error("[tv] Verification error:", error.message);
    return Response.json(
      { success: false, message: "Could not verify customer's account ID" },
      { status: 502 },
    );
  }

  console.log("[tv] vtu.ng verify response:", JSON.stringify(verifyResponse));

  // ── Fund betting account ──────────────────────────────────────────────
  console.log(
    `[tv] Initiating subscription: ${customer_id} | ${service_id} | ${amount}`,
  );

  let vtuResponse: any;
  try {
    vtuResponse = await TVSubscription(
      jwt,
      customer_id,
      service_id,
      variation_id,
      subscription_type,
      amount,
    );
  } catch (err: any) {
    console.error("[betting] vtu.ng request failed:", err.message);
    return Response.json(
      {
        success: false,
        message: "Failed to reach betting service. Try again.",
      },
      { status: 502 },
    );
  }

  console.log("[tv] vtu.ng response:", JSON.stringify(vtuResponse));

  if (vtuResponse.code !== "success") {
    return Response.json(
      {
        success: false,
        message: vtuResponse.message ?? `${service_id} subscription failed`,
      },
      { status: 400 },
    );
  }

  return Response.json({
    success: true,
    message: vtuResponse.message,
    data: {
      platform: vtuResponse.data?.service_name,
      customer_id: vtuResponse.data?.customer_id,
      amount: vtuResponse.data?.amount_charged,
      order_id: vtuResponse.data?.order_id,
    },
  });
}
