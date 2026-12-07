import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Všechny adresy /api/auth/* (přihlášení, odhlášení, session) obslouží BetterAuth.
export const { GET, POST } = toNextJsHandler(auth);
