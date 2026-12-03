import { flavours } from "@/lib/flavours";

export async function GET() {
  return Response.json(flavours);
}
