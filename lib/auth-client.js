import { createAuthClient } from "better-auth/react";
export const authClient = createAuthClient();
export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
