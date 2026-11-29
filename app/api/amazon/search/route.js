import { NextResponse } from "next/server";
import { searchAmazonProducts } from "@/services/amazon/amazon.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const page = searchParams.get("page") || "1";

    const result = await searchAmazonProducts(query, page);
    return NextResponse.json(result, { status: result.status || 200 });
  } catch (error) {
    console.error("Amazon search API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to search Amazon products." },
      { status: 500 }
    );
  }
};
