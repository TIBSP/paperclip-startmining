import { useEffect, useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "../components/EmptyState";
import {
  MOCK_FACTURES,
  type Facture,
  type FactureStatut,
  type FacturePaiement,
  formatUSD,
  paiementLabel,
  statutLabel,
} from "../mock/factures";

const PAGE_SIZE = 10;

const STATUT_BADGE_VARIANT: Record<
  FactureStatut,
  "default" | "secondary" | "destructive" | "outline"
> = {
  parsed: "outline",
  matched: "secondary",
  invoiced: "secondary",
  paid: "default",
  unmatched: "destructive",
};

// Map statuses to the Startmining accent palette via direct classes so the
// "paid" / "matched" / "unmatched" states stay visually distinct from the
// neutral shadcn variants. Green = success (#00A367 from the source page),
// orange = the Startmining brand accent (#df6637), red = danger.
const STATUT_BADGE_CLASS: Record<FactureStatut, string> = {
  parsed:
    "border-border text-muted-foreground bg-muted/40",
  matched:
    "border-transparent bg-[#df6637]/15 text-[#df6637] [a&]:hover:bg-[#df6637]/25",
  invoiced:
    "border-transparent bg-[#df6637]/15 text-[#df6637] [a&]:hover:bg-[#df6637]/25",
  paid:
    "border-transparent bg-[#00A367]/15 text-[#00A367] [a&]:hover:bg-[#00A367]/25",
  unmatched:
    "border-transparent bg-destructive/15 text-destructive [a&]:hover:bg-destructive/25",
};

const PAIEMENT_BADGE_CLASS: Record<FacturePaiement, string> = {
  paid:
    "border-transparent bg-[#00A367]/15 text-[#00A367] [a&]:hover:bg-[#00A367]/25",
  unpaid:
    "border-border text-muted-foreground bg-muted/40",
};

export function Factures() {
  const { setBreadcrumbs } = useBreadcrumbs();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FactureStatut | "all">("all");
  const [paymentFilter, setPaymentFilter] = useState<FacturePaiement | "all">(
    "all",
  );
  const [page, setPage] = useState(0);

  useEffect(() => {
    setBreadcrumbs([{ label: "Factures fournisseurs" }]);
  }, [setBreadcrumbs]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return MOCK_FACTURES.filter((f) => {
      if (statusFilter !== "all" && f.status !== statusFilter) return false;
      if (paymentFilter !== "all" && f.payment !== paymentFilter) return false;
      if (needle && !f.invoiceNumber.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [search, statusFilter, paymentFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = filtered.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE,
  );

  function resetPage<T>(setter: (v: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(0);
    };
  }

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Factures fournisseurs
        </h1>
        <p className="text-sm text-muted-foreground">
          Factures Bitcap importées et traitées
        </p>
      </header>

      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
              aria-hidden
            />
            <Input
              placeholder="Rechercher par numéro..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className="pl-8"
              aria-label="Rechercher par numéro de facture"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              value={statusFilter}
              onValueChange={resetPage<FactureStatut | "all">((v) =>
                setStatusFilter(v),
              )}
            >
              <SelectTrigger className="w-full sm:w-[170px] h-9 text-sm">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="parsed">Parsé</SelectItem>
                <SelectItem value="matched">Matché</SelectItem>
                <SelectItem value="invoiced">Facturé</SelectItem>
                <SelectItem value="paid">Payé</SelectItem>
                <SelectItem value="unmatched">Non matché</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={paymentFilter}
              onValueChange={resetPage<FacturePaiement | "all">((v) =>
                setPaymentFilter(v),
              )}
            >
              <SelectTrigger className="w-full sm:w-[170px] h-9 text-sm">
                <SelectValue placeholder="Tous paiements" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous paiements</SelectItem>
                <SelectItem value="paid">Payés</SelectItem>
                <SelectItem value="unpaid">Non payés</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={FileText} message="Aucune facture." />
          </div>
        ) : (
          <>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground">
                  <tr className="text-left">
                    <th className="px-4 py-2 font-medium">Date</th>
                    <th className="px-4 py-2 font-medium">N° Facture Bitcap</th>
                    <th className="px-4 py-2 font-medium">Clients</th>
                    <th className="px-4 py-2 font-medium text-right">Total</th>
                    <th className="px-4 py-2 font-medium">Statut</th>
                    <th className="px-4 py-2 font-medium">Paiement</th>
                    <th className="px-4 py-2 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageRows.map((f) => (
                    <FactureRow key={f.id} facture={f} />
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 ? (
              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filtered.length}
                onPrev={() => setPage((p) => Math.max(0, p - 1))}
                onNext={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              />
            ) : null}
          </>
        )}
      </Card>
    </div>
  );
}

function FactureRow({ facture }: { facture: Facture }) {
  return (
    <tr className="hover:bg-muted/30">
      <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">
        {facture.invoiceDate}
      </td>
      <td className="px-4 py-2 whitespace-nowrap font-mono text-xs">
        <strong>{facture.invoiceNumber}</strong>
      </td>
      <td className="px-4 py-2">{facture.clients}</td>
      <td className="px-4 py-2 text-right tabular-nums whitespace-nowrap">
        {formatUSD(facture.total)}
      </td>
      <td className="px-4 py-2">
        <Badge className={STATUT_BADGE_CLASS[facture.status]}>
          {statutLabel(facture.status)}
        </Badge>
      </td>
      <td className="px-4 py-2">
        <Badge className={PAIEMENT_BADGE_CLASS[facture.payment]}>
          {paiementLabel(facture.payment)}
        </Badge>
      </td>
      <td className="px-4 py-2 text-right">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            // Detail modal is out of scope for sprint 2 — placeholder.
            console.info("[Factures] Voir facture", facture.id);
          }}
        >
          Voir
        </Button>
      </td>
    </tr>
  );
}

function Pagination({
  page,
  totalPages,
  totalItems,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const start = page * PAGE_SIZE + 1;
  const end = Math.min((page + 1) * PAGE_SIZE, totalItems);
  return (
    <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
      <span className="text-muted-foreground">
        Affichage {start}-{end} sur {totalItems}
      </span>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" disabled={page === 0} onClick={onPrev}>
          Précédent
        </Button>
        <span className="text-muted-foreground tabular-nums">
          {page + 1} / {totalPages}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={page >= totalPages - 1}
          onClick={onNext}
        >
          Suivant
        </Button>
      </div>
    </div>
  );
}

export default Factures;
