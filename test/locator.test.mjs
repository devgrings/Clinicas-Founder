import { test } from "node:test";
import assert from "node:assert/strict";
import { findDentalClinics, toCsv } from "../src/locator.mjs";

const place = (id, name, count, extra = {}) => ({
  id,
  displayName: { text: name },
  formattedAddress: `Rua ${id}, 1 - Centro`,
  location: { latitude: -27.09, longitude: -48.61 },
  rating: 4.5,
  userRatingCount: count,
  nationalPhoneNumber: "(47) 3333-0000",
  types: ["dentist", "health"],
  ...extra,
});

function mockFetch(pages) {
  const calls = [];
  const fetchImpl = async (_url, init) => {
    calls.push(JSON.parse(init.body));
    const data = pages[calls.length - 1];
    return { ok: true, status: 200, json: async () => data };
  };
  return { fetchImpl, calls };
}

test("ordena por número de avaliações, pagina e remove não odontológicos", async () => {
  const { fetchImpl, calls } = mockFetch([
    { places: [place("a", "Clínica A", 10), place("b", "Padaria", 999, { types: ["bakery"] })], nextPageToken: "p2" },
    { places: [place("c", "Clínica C", 300), place("d", "Fechada", 500, { businessStatus: "CLOSED_PERMANENTLY" })] },
  ]);

  const result = await findDentalClinics({ apiKey: "x", location: "Itapema", fetchImpl });

  assert.deepEqual(result.map((c) => c.nome_clinica), ["Clínica C", "Clínica A"]);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].pageToken, "p2");
  assert.match(calls[0].textQuery, /Itapema/);
});

test("filtra pelo raio quando há coordenadas", async () => {
  const far = place("far", "Longe", 50, { location: { latitude: -26.0, longitude: -48.61 } });
  const { fetchImpl } = mockFetch([{ places: [place("near", "Perto", 5), far] }]);

  const result = await findDentalClinics({ apiKey: "x", lat: -27.09, lng: -48.61, radiusKm: 5, fetchImpl });

  assert.deepEqual(result.map((c) => c.nome_clinica), ["Perto"]);
  assert.equal(result[0].distancia_km, 0);
});

test("exige chave e localização", async () => {
  await assert.rejects(findDentalClinics({ location: "X" }), /GOOGLE_PLACES_API_KEY/);
  await assert.rejects(findDentalClinics({ apiKey: "x" }), /localização/);
});

test("propaga erro da API", async () => {
  const fetchImpl = async () => ({ ok: false, status: 403, json: async () => ({ error: { message: "API key not valid" } }) });
  await assert.rejects(findDentalClinics({ apiKey: "x", location: "X", fetchImpl }), /API key not valid/);
});

test("gera CSV com escape", () => {
  const csv = toCsv([{ nome_clinica: 'Clínica "Sorriso"; Ltda', horarios: ["seg: 8h", "ter: 8h"], numero_de_avaliacoes: 1 }]);
  assert.match(csv, /"Clínica ""Sorriso""; Ltda"/);
  assert.match(csv, /seg: 8h \| ter: 8h/);
});
