import { account, db, user } from "@pujcovna/db";
import { hashPassword } from "better-auth/crypto";

// Testovací účty pro demo. E-maily jsou na example.com, žádná firemní data.
const ACCOUNTS = [
  { name: "Jana Dvořáková", email: "admin@example.com", role: "admin" },
  { name: "Eva Nováková", email: "eva.novakova@example.com", role: "employee" },
  { name: "Petr Svoboda", email: "petr.svoboda@example.com", role: "employee" },
];

async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) throw new Error("V apps/web/.env nastav SEED_PASSWORD (aspoň 8 znaků)");

  for (const data of ACCOUNTS) {
    // Stejný hash jako při registraci v BetterAuthu (scrypt + sůl), každý účet má vlastní sůl.
    const hash = await hashPassword(password);

    // Zaměstnanec a jeho heslo vzniknou spolu, nebo vůbec (transakce).
    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(user)
        .values({ id: crypto.randomUUID(), ...data })
        .onConflictDoNothing({ target: user.email })
        .returning({ id: user.id });

      if (!created) {
        console.log(`${data.email} už existuje, přeskakuji`);
        return;
      }

      // Účet s heslem zapisuji stejně jako BetterAuth: providerId "credential", accountId = id zaměstnance.
      await tx.insert(account).values({
        id: crypto.randomUUID(),
        userId: created.id,
        accountId: created.id,
        providerId: "credential",
        password: hash,
      });
      console.log(`Vytvořen účet (${data.role}): ${data.email}`);
    });
  }
}

main().finally(() => db.$client.end());
