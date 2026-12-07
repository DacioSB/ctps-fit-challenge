import { PainelFitness } from "@/components/tracker/painel-fitness";
import { criarDatasetInicial } from "@/lib/fitness/dataset";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const atividadesIniciais = criarDatasetInicial();

  return (
    <main className="min-h-screen bg-background">
      <PainelFitness atividadesIniciais={atividadesIniciais} />
    </main>
  );
}
