import type { NextRequest } from "next/server";
import { proxyProductUpload } from "../../../../../lib/product-upload-proxy";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return Response.json({ error: "Invalid product ID." }, { status: 400 });
  return proxyProductUpload(request, "PATCH", `/api/seller/products/${id}`);
}
