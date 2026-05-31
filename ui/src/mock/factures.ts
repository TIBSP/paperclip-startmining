// Mock data for the "Factures fournisseurs" page.
// Ported from the static admin-web/invoices.html so the columns and statuses
// match what Thibaut/Saimi already know. The parse-api v2 backend is NOT
// wired in yet — this file is the only source of truth for now.

export type FactureStatut =
  | "parsed"
  | "matched"
  | "invoiced"
  | "paid"
  | "unmatched";

export type FacturePaiement = "paid" | "unpaid";

export interface Facture {
  id: number;
  invoiceNumber: string;
  invoiceDate: string; // ISO yyyy-mm-dd
  clients: string;
  total: number; // USD
  status: FactureStatut;
  payment: FacturePaiement;
  paymentReference?: string;
  paidAt?: string;
}

export const MOCK_FACTURES: Facture[] = [
  {
    id: 1001,
    invoiceNumber: "BCP-2026-0142",
    invoiceDate: "2026-05-28",
    clients: "Saimi Holding, OVH Mining",
    total: 184320.5,
    status: "paid",
    payment: "paid",
    paymentReference: "SEPA-9F23A",
    paidAt: "2026-05-29",
  },
  {
    id: 1002,
    invoiceNumber: "BCP-2026-0141",
    invoiceDate: "2026-05-27",
    clients: "Arctic Hash SAS",
    total: 92480.0,
    status: "invoiced",
    payment: "unpaid",
  },
  {
    id: 1003,
    invoiceNumber: "BCP-2026-0140",
    invoiceDate: "2026-05-26",
    clients: "Hydro North Ltd, Polar Block",
    total: 312050.75,
    status: "matched",
    payment: "unpaid",
  },
  {
    id: 1004,
    invoiceNumber: "BCP-2026-0139",
    invoiceDate: "2026-05-25",
    clients: "BlockMint AG",
    total: 47820.0,
    status: "paid",
    payment: "paid",
    paymentReference: "TX 0x9c4a...e21f",
    paidAt: "2026-05-26",
  },
  {
    id: 1005,
    invoiceNumber: "BCP-2026-0138",
    invoiceDate: "2026-05-24",
    clients: "—",
    total: 18750.25,
    status: "unmatched",
    payment: "unpaid",
  },
  {
    id: 1006,
    invoiceNumber: "BCP-2026-0137",
    invoiceDate: "2026-05-23",
    clients: "Reykjavik Hash OÜ",
    total: 256900.0,
    status: "parsed",
    payment: "unpaid",
  },
  {
    id: 1007,
    invoiceNumber: "BCP-2026-0136",
    invoiceDate: "2026-05-22",
    clients: "Asuncion Mining SA",
    total: 78420.4,
    status: "invoiced",
    payment: "unpaid",
  },
  {
    id: 1008,
    invoiceNumber: "BCP-2026-0135",
    invoiceDate: "2026-05-21",
    clients: "Saimi Holding",
    total: 145200.0,
    status: "paid",
    payment: "paid",
    paymentReference: "SEPA-7C81B",
    paidAt: "2026-05-22",
  },
  {
    id: 1009,
    invoiceNumber: "BCP-2026-0134",
    invoiceDate: "2026-05-20",
    clients: "GreenWatt Mining, Iceberg Capital",
    total: 198450.9,
    status: "matched",
    payment: "unpaid",
  },
  {
    id: 1010,
    invoiceNumber: "BCP-2026-0133",
    invoiceDate: "2026-05-19",
    clients: "Polar Block",
    total: 65780.0,
    status: "paid",
    payment: "paid",
    paymentReference: "TX 0x1f8d...7b04",
    paidAt: "2026-05-20",
  },
  {
    id: 1011,
    invoiceNumber: "BCP-2026-0132",
    invoiceDate: "2026-05-18",
    clients: "—",
    total: 22300.0,
    status: "unmatched",
    payment: "unpaid",
  },
  {
    id: 1012,
    invoiceNumber: "BCP-2026-0131",
    invoiceDate: "2026-05-17",
    clients: "Arctic Hash SAS, BlockMint AG",
    total: 421050.0,
    status: "matched",
    payment: "unpaid",
  },
  {
    id: 1013,
    invoiceNumber: "BCP-2026-0130",
    invoiceDate: "2026-05-16",
    clients: "Hydro North Ltd",
    total: 89400.5,
    status: "invoiced",
    payment: "unpaid",
  },
  {
    id: 1014,
    invoiceNumber: "BCP-2026-0129",
    invoiceDate: "2026-05-15",
    clients: "Saimi Holding",
    total: 175820.0,
    status: "paid",
    payment: "paid",
    paymentReference: "SEPA-4D02F",
    paidAt: "2026-05-16",
  },
  {
    id: 1015,
    invoiceNumber: "BCP-2026-0128",
    invoiceDate: "2026-05-14",
    clients: "Reykjavik Hash OÜ, GreenWatt Mining",
    total: 268900.0,
    status: "parsed",
    payment: "unpaid",
  },
];

const STATUT_LABELS: Record<FactureStatut, string> = {
  parsed: "Parsé",
  matched: "Matché",
  invoiced: "Facturé",
  paid: "Payé",
  unmatched: "Non matché",
};

export function statutLabel(s: FactureStatut): string {
  return STATUT_LABELS[s];
}

export function paiementLabel(p: FacturePaiement): string {
  return p === "paid" ? "Payé" : "Non payé";
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}
