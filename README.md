# Expedição Serra da Capivara 2026

![Status](https://img.shields.io/badge/status-publicado-15803d)
![Período](https://img.shields.io/badge/per%C3%ADodo-1%20a%2010%20de%20maio%20de%202026-c2410c)
![Arquitetura](https://img.shields.io/badge/arquitetura-multiagente%20%286%20pap%C3%A9is%29-6d28d9)
![Privacidade](https://img.shields.io/badge/LGPD-conforme%20%28sem%20PII%29-0369a1)

História digital interativa da viagem rodoviária **Brasília (DF) → Piauí → Pernambuco → Piauí → Brasília (DF)** realizada entre **1 e 10 de maio de 2026**, construída com colaboração de **6 papéis agênticos de IA**, extração de metadados EXIF/GPS, geocodificação validada no Google Maps, rotas rodoviárias OSRM e governança estrita de privacidade (LGPD).

---

## Links Públicos

- **História Interativa (GitHub Pages):** [https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/](https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/)
- **Infográfico Agêntico & Prompt Modelo:** [https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html](https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html)
- **Repositório GitHub:** [https://github.com/welles-abreu/expedicao-serra-da-capivara-2026](https://github.com/welles-abreu/expedicao-serra-da-capivara-2026)

> O infográfico (`infografico.html`) é **100% autônomo** (sem CDN externa) e traz um **prompt-modelo reutilizável** com botões de copiar e baixar (`.md`) para replicar esta arquitetura em novas expedições.

---

## Resumo da Expedição & Destaque Humano

Ao longo de **10 dias** e **4 estados (`DF`, `BA`, `PI`, `PE`)**, a expedição percorreu **3.128 km** nos trechos principais validados no Google Maps (**3.607,1 km** incluindo loops locais via OSRM), cruzando os **Cânions do Viana** (Bom Jesus/PI), o vale do **São Francisco** em Petrolina (PE) e o patrimônio arqueológico e paleontológico do **Parque Nacional Serra da Capivara** (São Raimundo Nonato e Coronel José Dias/PI).

### Destaque Especial: Iderlan & Museu Zabelê

O coração humano da viagem acontece em **07/05/2026**, na jornada guiada por **Iderlan** pelos circuitos do Parque Nacional Serra da Capivara — incluindo **Boqueirão da Pedra Furada**, **Caldeirão dos Rodrigues** e **Sítio João Pimenta** — além do registro e valorização da memória do **Museu Zabelê**. Em respeito à **LGPD**, o contato telefônico pessoal do guia foi **intencionalmente omitido** deste repositório público.

---

## Métricas Reais do Projeto

| Indicador | Valor | Observação |
| :--- | :--- | :--- |
| **Otimização de mídia** | `980 MB → 30,52 MB` | `web/` = **27,56 MB** (1280 px, q=78) · `thumb/` = **2,96 MB** (420 px, q=72) |
| **Fotografias processadas** | `171 fotos` | **165** com GPS EXIF original · **6** com sítio inferido por horário · **0 erros** |
| **Vídeos catalogados** | `17 vídeos (.mp4)` | **266,29 MB** indexados em JSON, mantidos fora do Git via `.gitignore` |
| **Sítios geocodificados** | `11 sítios` | Coordenadas validadas no Google Maps entre Bom Jesus, SRN e Coronel José Dias |
| **Extensão rodoviária** | `3.128 km` (Google Maps) | **3.607,1 km** com loops locais (8 rotas OSRM, 1.396 pontos simplificados) |
| **Arquitetura de construção** | `6 papéis agênticos` | Execução paralela, auditoria QA/LGPD e verificação visual em navegador real |

---

## Reconciliação Planejado × Executado

> **Nota sobre o Google Maps Timeline na Web:** Ao inspecionar a conta logada no navegador, o Google Maps exibiu a mensagem *"A Linha do Tempo não está mais disponível em navegadores da Web"*. Para contornar essa limitação, os agentes triangularam **4 fontes complementares**: (1) print do roteiro planejado (`Planejamento.docx` + `Roteiro.xlsx`), (2) *Planos de viagem* / *Quero visitar* e geocodificação no Google Maps, (3) metadados EXIF/GPS das fotos e horários dos vídeos e (4) distâncias oficiais do Google Maps + geometrias rodoviárias OSRM.

| Data | Trecho / Local | Planejado × Executado | Evidência no Acervo |
| :--- | :--- | :--- | :--- |
| **01/05/2026** | Brasília (DF) → Barreiras (BA) | BR-020 (`610 km` Google Maps · `609,3 km` OSRM · 8h18) | Rota validada (sem fotos no `.zip`) |
| **02/05/2026** | Barreiras (BA) → Bom Jesus (PI) | BR-135 via Corrente (`467 km` · `467,9 km` OSRM · 6h49) | Rota validada (sem fotos no `.zip`) |
| **03/05/2026** | Cânions do Viana & **Galinhada da Claudiana** | **Achado:** parada gastronômica na comunidade Conceição fora do piquenique previsto | `4 fotos (4 GPS)` + `1 vídeo` |
| **04/05/2026** | Bom Jesus → **Poço Violeto** → Petrolina (PE) | **Achado:** desvio ao oásis em Alvorada do Gurguéia (`616 km` · `645,3 km` OSRM) | `3 fotos (3 GPS)` + `4 vídeos` |
| **05/05/2026** | Petrolina (PE) | Enoturismo e Rio São Francisco | Relato autoral (sem fotos no `.zip`) |
| **06/05/2026** | Petrolina → SRN → Coronel José Dias | **Achado:** chegada antecipada com maratona cultural (Acesso João Pimenta, Museu do Homem Americano, Museu da Natureza e Cerâmica) | `134 fotos (132 GPS)` + `7 vídeos` |
| **07/05/2026** | Circuito PARNA Serra da Capivara | **Achado:** jornada guiada com **Iderlan** (Pedra Furada, Caldeirão dos Rodrigues, Sítio João Pimenta e Baixão do Ouro) + destaque ao Museu Zabelê | `30 fotos (26 GPS)` + `5 vídeos` |
| **08–09/05/2026** | São Raimundo Nonato → Barreiras (BA) | Retorno pela BR-020 (`520 km` · `537,3 km` OSRM · 9h36) | Rota validada (sem fotos no `.zip`) |
| **10/05/2026** | Barreiras (BA) → Brasília (DF) | Encerramento pela BR-020 (`610 km` · `608,0 km` OSRM · 8h01) | Rota validada (sem fotos no `.zip`) |

---

## Arquitetura Multiagente

| Papel | Responsabilidade Principal | Entregas Chave |
| :--- | :--- | :--- |
| **1. Agente Coordenador** | Orquestração paralela, contratos de dados, `.gitignore`, Git e deploy | Estrutura do repo, integração e publicação no GitHub Pages |
| **2. Agente Navegador (Google Maps)** | Contorno ao Timeline web via *Planos de viagem*, geocodificação e rotas | 11 sítios validados e km/duração oficiais |
| **3. Engenheiro de Mídia & Rotas** | Extração EXIF/GPS, correção de orientação, resize e OSRM | `scripts/process_photos.ps1`, `scripts/fetch_routes.ps1`, `data/expedicao.*`, `data/routes.*` |
| **4. Curador Editorial** | Redação dos 9 capítulos, comparativo e reportagem sobre Iderlan & Museu Zabelê | `data/narrative.js` |
| **5. Cartógrafo Front-End** | Mapa interativo, Tour Guiado, galeria filtrável e Lightbox responsivo | `index.html` |
| **6. Auditor QA & LGPD** | Integridade referencial, correções de script, checagem PII e teste visual real | Auditoria aprovada sem erros e sem dados pessoais expostos |

---

## Estrutura do Repositório

```text
expedicao-serra-da-capivara-2026/
├── index.html                  # História interativa (mapa Leaflet, Tour Guiado, galeria e Lightbox)
├── infografico.html            # Infográfico multiagente 100% autônomo + prompt-modelo copiável
├── README.md                   # Documentação pública do projeto
├── AGENTS.md                   # Guia operacional para agentes de IA
├── .gitignore                  # Ignora *.zip, *.mp4 e arquivos temporários
├── assets/
│   └── photos/
│       ├── web/                # 171 fotos otimizadas (até 1280 px, q=78, 27,56 MB)
│       └── thumb/              # 171 miniaturas (até 420 px, q=72, 2,96 MB)
├── data/
│   ├── expedicao.json          # Base estruturada (meta, stats, byDate, 11 sites, 171 fotos, 17 vídeos)
│   ├── expedicao.js            # Wrapper window.EXPEDICAO_DATA (suporte a file://)
│   ├── routes.json             # 8 trechos rodoviários (Google Maps + OSRM simplificado)
│   ├── routes.js               # Wrapper window.EXPEDICAO_ROUTES (suporte a file://)
│   └── narrative.js            # Narrativa editorial em 9 capítulos + destaques
└── scripts/
    ├── process_photos.ps1      # Extrai EXIF/GPS, corrige orientação, gera web/thumb e JSON/JS
    └── fetch_routes.ps1        # Consulta API OSRM e gera data/routes.json e routes.js
```

---

## Como Regenerar Fotos e Rotas

### 1. Reprocessar fotos, metadados EXIF e catálogo de vídeos

Requer Windows PowerShell (usa apenas `System.IO.Compression` e `System.Drawing`, sem bibliotecas externas):

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\process_photos.ps1" `
  -ZipPath "C:\caminho\para\Photos-1-001.zip"
```

Opções úteis: `-WebMaxDim 1280`, `-WebQuality 78`, `-ThumbMaxDim 420`, `-ThumbQuality 72` e `-SkipExisting`.

### 2. Atualizar geometrias rodoviárias (OSRM)

Requer acesso à internet para consultar `https://router.project-osrm.org`:

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\fetch_routes.ps1"
```

Os arquivos `data/routes.json` e `data/routes.js` são gravados em **UTF-8 sem BOM**. Se a API OSRM estiver indisponível, o script faz fallback seguro para os waypoints geocodificados.

---

## Privacidade e LGPD

Em conformidade com a **Lei Geral de Proteção de Dados (Lei nº 13.709/2018)**:

- **Zero exposição de dados pessoais privados:** números de telefone pessoal (incluindo o do guia local Iderlan) e endereços de e-mail pessoais foram **intencionalmente omitidos** de todo o código, dos JSON/JS, do HTML e da documentação.
- **Infográfico sem rastreamento:** `infografico.html` não utiliza CDNs externas, cookies, armazenamento local ou scripts de analytics.
- **Transparência sobre dados:** registros de viagem sem foto no `.zip` estão claramente sinalizados como deslocamentos reconstruídos por planejamento e rotas oficiais.
