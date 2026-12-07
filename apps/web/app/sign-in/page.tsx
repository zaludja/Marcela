// Přihlašovací stránka podle Volt Signin (Themesberg, MIT), viz docs/THIRD_PARTY_LICENSES.md.
import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import SignInForm from "./SignInForm";

export const metadata: Metadata = { title: "Přihlášení | Půjčovna zařízení" };

// Stránka je mimo složku (app), takže nemá postranní menu.
export default async function SignInPage() {
  // Kdo už je přihlášený, jde rovnou do aplikace.
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/");

  return (
    <main className="d-flex align-items-center justify-content-center min-vh-100 p-3">
      <div className="bg-white shadow-soft border rounded border-light p-4 p-lg-5 w-100 fmxw-500">
        <div className="text-center mb-4">
          <Image src="/brand/logo.svg" alt="" width={35} height={50} className="mb-3" />
          <h1 className="h3 mb-0">Půjčovna zařízení</h1>
          <p className="text-gray-600 mb-0">Přihlaste se firemním účtem</p>
        </div>
        <SignInForm />
      </div>
    </main>
  );
}
