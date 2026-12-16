// Hlášky po akcích admina. Akce posílá v adrese jen kód (?msg=…), text se vybírá odsud,
// takže do stránky nejde podstrčit vlastní text přes upravenou adresu.
export const MESSAGES = {
  "picked-up": { color: "success", text: "Vyzvednutí potvrzeno, zařízení je půjčené." },
  returned: { color: "success", text: "Vrácení potvrzeno, zařízení je zase volné." },
  "not-reserved": { color: "danger", text: "Tahle výpůjčka už není rezervace, mezitím se změnila." },
  "not-active": { color: "danger", text: "Tahle výpůjčka už neběží, mezitím se změnila." },
  expired: { color: "danger", text: "Rezervace už skončila, nejde ji vyzvednout. Zrušte ji." },
  "device-busy": { color: "danger", text: "Zařízení ještě nebylo vráceno z předchozí výpůjčky, nebo je nedostupné." },
  overlap: { color: "danger", text: "Vyzvednutí dnes by se překrývalo s jinou rezervací tohoto zařízení." },
} as const;

export type MessageCode = keyof typeof MESSAGES;

export const isMessageCode = (value: unknown): value is MessageCode =>
  typeof value === "string" && Object.hasOwn(MESSAGES, value);
