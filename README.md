# Dental Clinic Locator

## Visão Geral

O **Dental Clinic Locator** é um software voltado para a localização, coleta e organização de dados públicos de clínicas odontológicas por região.  
O projeto foi desenvolvido para atender demandas de **prospecção B2B**, **inteligência de mercado**, **automação comercial** e **validação de oportunidades** no setor odontológico.

---

## O Problema

Empresas que atuam com vendas B2B, tecnologia, serviços ou automações para clínicas odontológicas enfrentam desafios recorrentes, como:

- Dificuldade em identificar clínicas por região de forma estruturada  
- Dependência de buscas manuais e não padronizadas  
- Falta de critérios objetivos para priorização de leads  
- Ausência de dados organizados para análises de mercado e automações  

Esses fatores tornam o processo de prospecção lento, impreciso e pouco escalável.

---

## A Solução

O **Dental Clinic Locator** resolve esses problemas automatizando a coleta e organização de dados públicos de clínicas odontológicas, permitindo:

- Localização precisa de clínicas por cidade, bairro ou coordenadas  
- Filtragem exclusiva de estabelecimentos odontológicos  
- Ordenação automática por relevância, utilizando o número de avaliações  
- Retorno dos dados em formato estruturado, pronto para uso em sistemas, automações ou análises  

O resultado é um processo de prospecção e análise **mais rápido, confiável e escalável**.

---

## Funcionalidades

- Busca regional por clínicas odontológicas  
  - Cidade  
  - Bairro  
  - Latitude e longitude  
- Filtragem inteligente por categoria  
- Ordenação automática por número de avaliações (ordem decrescente)  
- Extração de dados públicos essenciais:
  - Nome da clínica  
  - Endereço  
  - Avaliação média  
  - Número total de avaliações  
  - Telefone  
  - Horários de funcionamento  
- Estrutura modular, preparada para expansão

---

## Funcionamento do Sistema

1. O usuário informa uma localização (cidade, bairro ou coordenadas geográficas)  
2. O sistema consulta uma fonte de dados pública (ex: Google Maps / Places API)  
3. Os dados retornados passam por processos de:
   - Filtragem  
   - Normalização  
   - Validação  
4. Os resultados são ordenados do maior para o menor número de avaliações  
5. A saída final é disponibilizada em formato estruturado (JSON)

---

## Entrada (Input)

- Localização (obrigatória)
  - Cidade  
  - Bairro  
  - Latitude e longitude  
- Raio de busca (opcional – padrão: 5 km)

---

## Saída (Output – exemplo)

```json
[
  {
    "nome_clinica": "Clínica Odonto Prime",
    "endereco": "Rua Exemplo, 123 - Centro",
    "avaliacao_media": 4.8,
    "numero_de_avaliacoes": 312,
    "telefone": "(11) 99999-9999",
    "horarios": "Seg-Sex 08:00–18:00"
  }
]
