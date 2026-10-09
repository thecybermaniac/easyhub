import { neon } from "@neondatabase/serverless";

export async function GET(request: Request) {
  try {
    const sql = neon(process.env.NEON_DATABASE_URL!);

    const { searchParams } = new URL(request.url);
    const service_id = searchParams.get("service_id");

    const tvVariations = await sql`
      SELECT * FROM tv_variations
      WHERE service_id = ${service_id}
    `;

    if (!tvVariations) {
      return Response.json(
        { error: "TV variations not found" },
        { status: 404 },
      );
    }

    return Response.json(
      {
        success: true,
        tvVariations,
      },
      { status: 200 },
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
