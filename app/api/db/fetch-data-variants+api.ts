import { neon } from "@neondatabase/serverless";

export async function GET(request: Request) {
  try {
    const sql = neon(process.env.NEON_DATABASE_URL!);

    const dataVariations = await sql`
      SELECT * FROM data_variations
    `;

    if (!dataVariations) {
      return Response.json(
        { error: "Data variations not found" },
        { status: 404 },
      );
    }

    return Response.json(
      {
        success: true,
        dataVariations,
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
