import { account, db, device, deviceCategory, user } from "@pujcovna/db";
import { hashPassword } from "better-auth/crypto";

// Testovací účty pro demo. E-maily jsou na example.com, žádná firemní data.
const ACCOUNTS = [
  { name: "Jana Dvořáková", email: "admin@example.com", role: "admin" },
  { name: "Eva Nováková", email: "eva.novakova@example.com", role: "employee" },
  { name: "Petr Svoboda", email: "petr.svoboda@example.com", role: "employee" },
];

const CATEGORIES = ["Telefon", "Tablet"];

// Testovací zařízení ve stylu firemní evidence (značka DEMO-M-xx). Zařízení i sériová čísla jsou vymyšlená.
// Místo id kategorie píšu její název, id dohledám po vložení kategorií.
type SeedDevice = Omit<typeof device.$inferInsert, "categoryId"> & { category: string };

const DEVICES: SeedDevice[] = [
  { category: "Telefon", assetTag: "DEMO-M-01", name: "iPhone 17", serialNumber: "DM7QK2LX4F" },
  { category: "Telefon", assetTag: "DEMO-M-02", name: "iPhone 17", serialNumber: "DM7QK2LX9R" },
  { category: "Telefon", assetTag: "DEMO-M-03", name: "iPhone 17 Pro", serialNumber: "DN3HV8TW1C" },
  { category: "Telefon", assetTag: "DEMO-M-04", name: "iPhone 16" },
  { category: "Telefon", assetTag: "DEMO-M-05", name: "iPhone 16 Pro", serialNumber: "DP6MZ4QA7K" },
  { category: "Telefon", assetTag: "DEMO-M-06", name: "iPhone 15" },
  { category: "Telefon", assetTag: "DEMO-M-07", name: "iPhone 14", serialNumber: "DR2LC9XB5N" },
  { category: "Telefon", assetTag: "DEMO-M-08", name: "iPhone 13 mini" },
  { category: "Telefon", assetTag: "DEMO-M-09", name: "iPhone SE (3. generace)" },
  { category: "Telefon", assetTag: "DEMO-M-10", name: "Google Pixel 9", serialNumber: "4B091XDEMO1" },
  { category: "Telefon", assetTag: "DEMO-M-11", name: "Google Pixel 8a" },
  { category: "Telefon", assetTag: "DEMO-M-12", name: "Google Pixel 7" },
  { category: "Telefon", assetTag: "DEMO-M-13", name: "Samsung Galaxy S25", serialNumber: "R5DM10A1B2C" },
  { category: "Telefon", assetTag: "DEMO-M-14", name: "Samsung Galaxy S24" },
  { category: "Telefon", assetTag: "DEMO-M-15", name: "Samsung Galaxy A55", serialNumber: "R5DM10D3E4F" },
  { category: "Telefon", assetTag: "DEMO-M-16", name: "Samsung Galaxy A35" },
  { category: "Telefon", assetTag: "DEMO-M-17", name: "Samsung Galaxy Z Flip6", serialNumber: "R5DM10G5H6J" },
  { category: "Telefon", assetTag: "DEMO-M-18", name: "Xiaomi Redmi Note 14" },
  { category: "Telefon", assetTag: "DEMO-M-19", name: "Motorola moto g85" },
  {
    category: "Telefon", assetTag: "DEMO-M-20", name: "OnePlus 13",
    status: "unavailable", note: "V opravě, prasklý displej",
  },
  { category: "Tablet", assetTag: "DEMO-M-21", name: "iPad (A16)", serialNumber: "DT8KX3VW2M" },
  { category: "Tablet", assetTag: "DEMO-M-22", name: "iPad Air 11\" (M3)" },
  { category: "Tablet", assetTag: "DEMO-M-23", name: "iPad mini (A17 Pro)", serialNumber: "DT8KX7PQ6S" },
  { category: "Tablet", assetTag: "DEMO-M-24", name: "Samsung Galaxy Tab S10" },
  {
    category: "Tablet", assetTag: "DEMO-M-25", name: "Samsung Galaxy Tab A9+",
    status: "unavailable", note: "Nedrží baterie, čeká na výměnu",
  },
];

async function seedAccounts(password: string) {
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

async function seedDevices() {
  // Kategorie se nesmí opakovat (unique name), existující přeskočím a pak načtu všechny.
  await db.insert(deviceCategory).values(CATEGORIES.map((name) => ({ name }))).onConflictDoNothing();
  const categories = await db.select().from(deviceCategory);
  const categoryId = new Map(categories.map((c) => [c.name, c.id]));

  const values = DEVICES.map(({ category, ...data }) => {
    const id = categoryId.get(category);
    if (!id) throw new Error(`Neznámá kategorie: ${category}`);
    return { ...data, categoryId: id };
  });

  // Inventární číslo je unique, takže už vložená zařízení se přeskočí.
  const created = await db.insert(device).values(values).onConflictDoNothing({ target: device.assetTag }).returning();
  console.log(`Zařízení: nově ${created.length}, přeskočeno ${values.length - created.length}`);
}

async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) throw new Error("V apps/web/.env nastav SEED_PASSWORD (aspoň 8 znaků)");

  await seedAccounts(password);
  await seedDevices();
}

main().finally(() => db.$client.end());
