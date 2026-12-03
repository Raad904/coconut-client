import { removeItem } from "@/lib/basket";
import { getUser } from "@/lib/session";

export async function DELETE(_request, { params }) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const { flavourId } = await params;
  return Response.json(await removeItem(user.id, flavourId));
}
