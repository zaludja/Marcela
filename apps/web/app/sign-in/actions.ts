"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type SignInState = { error?: string; email?: string };

// Přihlášení na serveru. Formát vstupů kontroluje BetterAuth (zod), cookie nastaví plugin nextCookies.
export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  try {
    await auth.api.signInEmail({
      body: { email, password, rememberMe: formData.get("rememberMe") === "on" },
      headers: await headers(),
    });
  } catch (error) {
    // Zaměstnanci neukazuji text chyby z knihovny ani to, jestli e-mail existuje.
    if (error instanceof APIError) return { error: "Nesprávný e-mail nebo heslo.", email };
    throw error;
  }

  redirect("/");
}

// Odhlášení: BetterAuth smaže session v databázi i cookie, pak zpátky na přihlášení.
export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/sign-in");
}
