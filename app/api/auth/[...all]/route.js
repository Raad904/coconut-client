import { auth, ensureSchema } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

export async function GET(request, context) {
  await ensureSchema();
  return handlers.GET(request, context);
}

export async function POST(request, context) {
  await ensureSchema();
  return handlers.POST(request, context);
}
