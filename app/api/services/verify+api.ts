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

  const { customer_id, service_id, variation_id } = body as {
    customer_id?: string;
    service_id?: string;
    variation_id?: string;
  };

  if (!customer_id || !service_id) {
    return Response.json(
      { success: false, message: "customer_id and service_id are required" },
      { status: 400 },
    );
  }

  let jwt: string;
  try {
    jwt = await getVtuJwt();
  } catch (err: any) {
    console.error("[verify-customer] JWT error:", err.message);
    return Response.json(
      { success: false, message: "Could not authenticate with VTU service" },
      { status: 502 },
    );
  }

  const res = await fetch("https://vtu.ng/wp-json/api/v2/verify-customer", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ customer_id, service_id, variation_id }),
  });

  console.log(
    "[verify-customer] vtu.ng request:",
    JSON.stringify({ customer_id, service_id, variation_id }),
  );

  const data = await res.json();
  console.log("[verify-customer] vtu.ng response:", JSON.stringify(data));

  if (!res.ok || data.code !== "success") {
    return Response.json(
      {
        success: false,
        message: data.message ?? "Could not verify customer account",
      },
      { status: 400 },
    );
  }

  return Response.json({
    success: true,
    message: data.message,
    data: data.data,
  });
}
