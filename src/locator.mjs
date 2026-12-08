// Busca clínicas odontológicas na Google Places API (New) e devolve os dados
// normalizados, ordenados pelo número de avaliações (maior primeiro).

const ENDPOINT = "https://places.googleapis.com/v1/places:searchText";

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.googleMapsUri",
  "places.regularOpeningHours.weekdayDescriptions",
  "places.businessStatus",
  "places.types",
  "nextPageToken",
].join(",");

const DENTAL_TYPES = new Set(["dentist", "dental_clinic"]);
const MAX_PAGES = 3; // a API devolve no máximo 20 resultados por página (60 no total)

/**
 * @param {object} options
 * @param {string} options.apiKey                Chave da Google Places API
 * @param {string} [options.location]            Cidade e/ou bairro, ex.: "Centro, Itapema - SC"
 * @param {number} [options.lat]                 Latitude (usar com lng)
 * @param {number} [options.lng]                 Longitude (usar com lat)
 * @param {number} [options.radiusKm=5]          Raio de busca em km (máx. 50)
 * @param {string} [options.language="pt-BR"]
 * @param {number} [options.limit=60]            Quantidade máxima de clínicas
 * @param {typeof fetch} [options.fetchImpl]     Permite injetar fetch (testes)
 */
export async function findDentalClinics({
  apiKey,
  location,
  lat,
  lng,
  radiusKm = 5,
  language = "pt-BR",
  limit = 60,
  fetchImpl = fetch,
}) {
  if (!apiKey) throw new Error("Defina GOOGLE_PLACES_API_KEY (veja .env.example).");
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  if (!location && !hasCoords) throw new Error("Informe uma localização (--local) ou coordenadas (--lat e --lng).");

  const radius = Math.min(Math.max(radiusKm, 0.1), 50) * 1000;
  const body = {
    textQuery: location ? `clínica odontológica em ${location}` : "clínica odontológica",
    includedType: "dentist",
    strictTypeFiltering: true,
    languageCode: language,
    regionCode: "BR",
    pageSize: 20,
  };
  if (hasCoords) {
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius } };
  }

  const seen = new Map();
  let pageToken;
  for (let page = 0; page < MAX_PAGES && seen.size < limit; page++) {
    const res = await fetchImpl(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify(pageToken ? { ...body, pageToken } : body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = data?.error?.message || `HTTP ${res.status}`;
      throw new Error(`Google Places API: ${message}`);
    }

    for (const place of data.places ?? []) {
      if (!isDental(place) || place.businessStatus === "CLOSED_PERMANENTLY") continue;
      if (hasCoords && distanceKm(lat, lng, place.location) > radius / 1000) continue;
      seen.set(place.id, normalize(place, hasCoords ? { lat, lng } : null));
    }

    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  return [...seen.values()]
    .sort((a, b) => b.numero_de_avaliacoes - a.numero_de_avaliacoes || (b.avaliacao_media ?? 0) - (a.avaliacao_media ?? 0))
    .slice(0, limit);
}

function isDental(place) {
  return (place.types ?? []).some((t) => DENTAL_TYPES.has(t));
}

function normalize(place, origin) {
  const clinic = {
    nome_clinica: place.displayName?.text ?? "",
    endereco: place.formattedAddress ?? "",
    avaliacao_media: place.rating ?? null,
    numero_de_avaliacoes: place.userRatingCount ?? 0,
    telefone: place.nationalPhoneNumber ?? place.internationalPhoneNumber ?? null,
    horarios: place.regularOpeningHours?.weekdayDescriptions ?? [],
    site: place.websiteUri ?? null,
    google_maps: place.googleMapsUri ?? null,
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
  };
  if (origin && place.location) clinic.distancia_km = round(distanceKm(origin.lat, origin.lng, place.location), 2);
  return clinic;
}

export function distanceKm(lat, lng, loc) {
  if (!loc) return Infinity;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(loc.latitude - lat);
  const dLng = toRad(loc.longitude - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat)) * Math.cos(toRad(loc.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

/** Converte a lista em CSV (separador ";" para abrir direto no Excel em pt-BR). */
export function toCsv(clinics) {
  const columns = ["nome_clinica", "endereco", "avaliacao_media", "numero_de_avaliacoes", "telefone", "site", "google_maps", "horarios"];
  const escape = (v) => {
    const s = Array.isArray(v) ? v.join(" | ") : v == null ? "" : String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.join(";"), ...clinics.map((c) => columns.map((k) => escape(c[k])).join(";"))].join("\n") + "\n";
}
