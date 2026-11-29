import { NextResponse } from "next/server";
import { fetchAmazonProductByAsin } from "@/services/amazon/amazon.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const asinOrUrl = searchParams.get("asin") || searchParams.get("q") || "";

    const result = await fetchAmazonProductByAsin(asinOrUrl);
    return NextResponse.json(result, { status: result.status || 200 });
  } catch (error) {
    console.error("Amazon product API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch Amazon product details." },
      { status: 500 }
    );
  }
};
