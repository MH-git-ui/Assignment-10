import type { NextRequest } from "next/server";
import { proxyProductUpload } from "../../../../lib/product-upload-proxy";

export async function POST(request: NextRequest) {
  return proxyProductUpload(request, "POST", "/api/seller/products");
}
