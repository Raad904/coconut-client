import { flavours } from "@/lib/flavours";
import { getBasket, addItem } from "@/lib/basket";
import { getUser } from "@/lib/session";

export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  return Response.json(await getBasket(user.id));
}

export async function POST(request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const { flavourId, qty = 1 } = (await request.json().catch(() => ({}))) ?? {};
  if (!flavours.some((f) => f.id === flavourId)) {
    return Response.json({ error: "Unknown flavour" }, { status: 400 });
  }
  const n = Math.min(Math.max(parseInt(qty, 10) || 1, 1), 20);
  return Response.json(await addItem(user.id, flavourId, n), { status: 201 });
}
