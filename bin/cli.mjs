#!/usr/bin/env node
import { parseArgs } from "node:util";
import { writeFile } from "node:fs/promises";
import { findDentalClinics, toCsv } from "../src/locator.mjs";

const HELP = `
Clinicas Founder: localiza clínicas odontológicas por região

Uso:
  node bin/cli.mjs --local "Centro, Itapema - SC"
  node bin/cli.mjs --lat -27.0906 --lng -48.6114 --raio 3 --formato csv --saida clinicas.csv

Opções:
  --local <texto>     Cidade e/ou bairro
  --lat <número>      Latitude  (usar com --lng)
  --lng <número>      Longitude (usar com --lat)
  --raio <km>         Raio de busca em km (padrão 5, máx. 50)
  --limite <n>        Máximo de clínicas (padrão 60)
  --formato json|csv  Formato de saída (padrão json)
  --saida <arquivo>   Grava em arquivo em vez de imprimir
  -h, --help          Mostra esta ajuda

Requer a variável GOOGLE_PLACES_API_KEY (ou um arquivo .env).
`;

const { values } = parseArgs({
  options: {
    local: { type: "string" },
    lat: { type: "string" },
    lng: { type: "string" },
    raio: { type: "string", default: "5" },
    limite: { type: "string", default: "60" },
    formato: { type: "string", default: "json" },
    saida: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});

if (values.help) {
  console.log(HELP);
  process.exit(0);
}

try {
  process.loadEnvFile?.(".env");
} catch {
  // .env é opcional
}

try {
  const clinics = await findDentalClinics({
    apiKey: process.env.GOOGLE_PLACES_API_KEY,
    location: values.local,
    lat: values.lat !== undefined ? Number(values.lat) : undefined,
    lng: values.lng !== undefined ? Number(values.lng) : undefined,
    radiusKm: Number(values.raio),
    limit: Number(values.limite),
  });

  const output = values.formato === "csv" ? toCsv(clinics) : JSON.stringify(clinics, null, 2) + "\n";
  if (values.saida) {
    await writeFile(values.saida, output, "utf8");
    console.error(`${clinics.length} clínicas salvas em ${values.saida}`);
  } else {
    process.stdout.write(output);
  }
} catch (err) {
  console.error(`Erro: ${err.message}`);
  console.error("Use --help para ver as opções.");
  process.exit(1);
}
