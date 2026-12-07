import { account, db, session, user, verification } from "@pujcovna/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

// Nastavení přihlášení. Tajný klíč a adresu si BetterAuth sám čte z BETTER_AUTH_SECRET a BETTER_AUTH_URL.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: { user, session, account, verification } }),
  emailAndPassword: {
    enabled: true,
    // Účty zakládám seedem (a později admin), registrace zvenku není.
    disableSignUp: true,
  },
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
  // Umožní nastavit přihlašovací cookie i ze server actions v Nextu.
  plugins: [nextCookies()],
});
