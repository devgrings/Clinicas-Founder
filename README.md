# Clinicas Founder · Dental Clinic Locator

Ferramenta de linha de comando que **localiza clínicas odontológicas por região** e devolve os dados públicos de cada uma (nome, endereço, telefone, avaliação, horários) em JSON ou CSV, **ordenados pelo número de avaliações**.

Feita para prospecção B2B, inteligência de mercado e automações comerciais no setor odontológico.

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Google Places API](https://img.shields.io/badge/Google%20Places%20API-New-4285F4?logo=googlemaps&logoColor=white)
![Zero dependências](https://img.shields.io/badge/depend%C3%AAncias-0-informational)

---

## O problema

Quem vende tecnologia, serviços ou automação para clínicas odontológicas costuma:

- buscar clínicas manualmente, uma a uma, no Google Maps;
- não ter um critério objetivo para priorizar quem abordar primeiro;
- não ter os dados num formato que dê para jogar numa planilha, num CRM ou numa automação.

## A solução

Informe uma cidade, um bairro ou coordenadas. O Clinicas Founder:

1. consulta a **Google Places API (New)** buscando apenas estabelecimentos do tipo `dentist`;
2. percorre até 3 páginas de resultados (até 60 clínicas);
3. descarta o que não é odontológico, o que está fechado definitivamente e o que está fora do raio;
4. normaliza os campos e **ordena do maior para o menor número de avaliações**, um bom indicador de porte e movimento;
5. entrega JSON ou CSV (separado por `;`, abre direto no Excel em português).

---

## Como usar

**Requisitos:** Node.js 20.12 ou superior e uma chave da [Google Places API (New)](https://developers.google.com/maps/documentation/places/web-service/op-overview).

```bash
git clone https://github.com/devgrings/Clinicas-Founder.git
cd Clinicas-Founder
cp .env.example .env   # cole sua chave em GOOGLE_PLACES_API_KEY
```

Não há dependências para instalar.

### Exemplos

```bash
# Por cidade ou bairro
node bin/cli.mjs --local "Centro, Itapema - SC"

# Por coordenadas, com raio de 3 km
node bin/cli.mjs --lat -27.0906 --lng -48.6114 --raio 3

# Exportar para planilha
node bin/cli.mjs --local "Balneário Camboriú - SC" --formato csv --saida clinicas.csv
```

### Opções

| Opção | Descrição | Padrão |
|---|---|---|
| `--local` | Cidade e/ou bairro | — |
| `--lat`, `--lng` | Coordenadas do centro da busca | — |
| `--raio` | Raio em km (máx. 50) | `5` |
| `--limite` | Quantidade máxima de clínicas | `60` |
| `--formato` | `json` ou `csv` | `json` |
| `--saida` | Arquivo de saída (sem ele, imprime na tela) | — |

### Saída (exemplo)

```json
[
  {
    "nome_clinica": "Clínica Odonto Prime",
    "endereco": "Rua Exemplo, 123 - Centro, Itapema - SC",
    "avaliacao_media": 4.8,
    "numero_de_avaliacoes": 312,
    "telefone": "(47) 99999-9999",
    "horarios": ["segunda-feira: 08:00–18:00", "terça-feira: 08:00–18:00"],
    "site": "https://exemplo.com.br",
    "google_maps": "https://maps.google.com/?cid=...",
    "latitude": -27.0906,
    "longitude": -48.6114,
    "distancia_km": 0.8
  }
]
```

`distancia_km` aparece quando a busca é feita por coordenadas.

### Usando como biblioteca

```js
import { findDentalClinics, toCsv } from "./src/locator.mjs";

const clinicas = await findDentalClinics({
  apiKey: process.env.GOOGLE_PLACES_API_KEY,
  location: "Bombinhas - SC",
});
```

---

## Estrutura

```
bin/cli.mjs          interface de linha de comando
src/locator.mjs      busca, filtragem, normalização, ordenação e CSV
test/                testes (node --test), sem chamadas reais à API
.env.example         modelo de configuração
```

```bash
npm test
```

## Custos e uso responsável

- A Google cobra por requisição da Places API; cada página de resultados é uma requisição. Defina cotas e alertas de gasto no Google Cloud.
- O projeto usa apenas **dados públicos de estabelecimentos**. Respeite os [Termos da Google Maps Platform](https://cloud.google.com/maps-platform/terms) (por exemplo, sobre armazenamento de dados) e a LGPD ao usar os contatos para prospecção.
- Nunca faça commit do arquivo `.env`.

## Próximos passos

- Busca em vários bairros de uma vez com remoção de duplicadas
- Pontuação de leads (avaliações, nota, presença de site)
- Envio direto para CRM ou planilha do Google

---

Desenvolvido por [Luis Henrique Grings](https://www.linkedin.com/in/luishenriquegrings/).
