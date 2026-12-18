import { account, db, session, user, verification } from "@pujcovna/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

// Nastavení přihlášení. Tajný klíč a adresu si BetterAuth sám čte z BETTER_AUTH_SECRET a BETTER_AUTH_URL.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: { user, session, account, verification } }),
  // Přihlášení i registrace e-mailem a heslem. Nový účet je vždy zaměstnanec (roli nejde poslat, viz níže).
  emailAndPassword: { enabled: true },
  session: {
    // Dlouhodobé přihlášení: 30 dní, při používání se prodlužuje.
    expiresIn: 60 * 60 * 24 * 30,
  },
  user: {
    additionalFields: {
      // input: false = roli si nikdo nenastaví sám přes API, mění se jen na serveru.
      role: { type: ["admin", "employee"], input: false, defaultValue: "employee" },
    },
  },
  // Id jsou UUID. BetterAuth je neposílá, vytvoří je databáze výchozí hodnotou gen_random_uuid().
  advanced: { database: { generateId: "uuid" } },
  // Cookie, které BetterAuth vytvoří při volání z server action (přihlášení, odhlášení), předá prohlížeči přes Next.
  plugins: [nextCookies()],
});

// Přihlášený zaměstnanec, jinak přesměrování na přihlášení. Volám ji všude, kde se načítají nebo mění data.
// cache: v rámci jednoho požadavku se session z databáze načte jen jednou.
export const requireSession = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return session;
});

// Totéž, ale jen pro admina. Ostatní pošle na úvodní stránku.
export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== "admin") redirect("/");
  return session;
}
