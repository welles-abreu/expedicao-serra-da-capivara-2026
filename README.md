# Expedição Serra da Capivara 2026

![Status](https://img.shields.io/badge/status-publicado-15803d)
![Período](https://img.shields.io/badge/per%C3%ADodo-1%20a%2010%20de%20maio%20de%202026-c2410c)
![Arquitetura](https://img.shields.io/badge/arquitetura-multiagente%20%288%20pap%C3%A9is%29-6d28d9)
![Acervo](https://img.shields.io/badge/acervo-145%20fotos%20%7C%2025%2C72%20MiB-b45309)
![Privacidade](https://img.shields.io/badge/LGPD-conforme%20%280%20EXIF%20%7C%20sem%20PII%29-0369a1)

História digital interativa exclusivamente fotográfica e **bilíngue (PT | EN)** da viagem rodoviária **Brasília (DF) → Piauí → Pernambuco → Piauí → Brasília (DF)** realizada entre **1 e 10 de maio de 2026**, construída com colaboração de **8 papéis agênticos de IA** (incluindo **3 moderadores visuais** em paralelo), extração controlada de coordenadas GPS, geocodificação validada no Google Maps, rotas rodoviárias OSRM, **10 histórias das atrações visitadas (`#atracoes`)**, tooltips interativos em cada visual, **deduplicação visual** e governança estrita de privacidade (LGPD).

---

## Links Públicos & Contato

- **História Interativa (GitHub Pages):** [https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/](https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/)
- **Infográfico Agêntico & Prompt Modelo:** [https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html](https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html)
- **Repositório GitHub:** [https://github.com/welles-abreu/expedicao-serra-da-capivara-2026](https://github.com/welles-abreu/expedicao-serra-da-capivara-2026)
- **Contato Direto (dúvidas, dicas e Canal do Titular LGPD):** [LinkedIn — Welles Matias de Abreu](https://www.linkedin.com/in/welles-abreu)

> **Foco na experiência da expedição:** a página principal (`index.html`) **não exibe mais botões ou links para o infográfico (`infografico.html`) nem para o GitHub**, priorizando a leitura imersiva da viagem e oferecendo contato direto via **LinkedIn** para dúvidas, dicas de roteiro e solicitações LGPD. Os bastidores técnicos seguem publicados de forma independente neste repositório e em `infografico.html` (**100% autônomo**, zero CDNs externas, zero cookies, zero armazenamento local do navegador e zero analytics), com alternância bilíngue **`PT | EN`**, **tooltips interativos**, **Nota Metodológica centralizada** (`#reconciliacao`) e **prompt-modelo reutilizável** em Português e Inglês com botões de copiar e baixar (`.md`).

## Recursos de Experiência & Bilíngue (`PT | EN`)

- **História das Atrações Visitadas (`#atracoes`):** seção editorial dedicada com **10 atrações bilíngues (PT/EN)** contextualizando os sítios arqueológicos, museus, cânions e paradas culturais visitadas.
- **Suporte Bilíngue Completo (`PT | EN`) sem cookies:** alternância instantânea entre Português e Inglês em `index.html` e `infografico.html`, mantida apenas em memória + parâmetro `?lang=en` via `history.replaceState` — sem cookies e sem armazenamento local do navegador.
- **Tooltips Interativos em Cada Visual:** explicações contextuais acessíveis em **hover, foco de teclado e toque** (`ⓘ`) nos principais gráficos, mapas, KPIs, linhas do tempo, tabelas e painéis em ambos os idiomas.
- **Nota Metodológica Centralizada:** o detalhamento técnico sobre o fim da Linha do Tempo do Google Maps na Web e a triangulação das 4 fontes verificáveis fica concentrado em [`infografico.html#reconciliacao`](https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html#reconciliacao), mantendo a página principal (`index.html`) mais fluida.
- **Navegação limpa na história principal:** `index.html` removeu atalhos para `infografico.html` e `github.com`, concentrando a atenção do leitor no mapa, nas 145 fotos únicas e no contato direto via [LinkedIn](https://www.linkedin.com/in/welles-abreu).

---

## Resumo da Expedição & Destaque Humano

Ao longo de **10 dias** e **4 estados (`DF`, `BA`, `PI`, `PE`)**, a expedição percorreu **3.128 km** nos trechos principais validados no Google Maps (**3.607,1 km** incluindo loops locais via OSRM), cruzando os **Cânions do Viana** (Bom Jesus/PI), o vale do **São Francisco** em Petrolina (PE) e o patrimônio arqueológico e paleontológico do **Parque Nacional Serra da Capivara** (São Raimundo Nonato e Coronel José Dias/PI).

### Destaque Especial: Iderlan & Museu Zabelê

O coração humano da viagem acontece em **07/05/2026**, na jornada guiada por **Iderlan** pelos circuitos do Parque Nacional Serra da Capivara — incluindo **Boqueirão da Pedra Furada**, **Caldeirão dos Rodrigues** e **Sítio João Pimenta** — além do registro e valorização da memória do **Museu Zabelê**. Em respeito à **LGPD**, o contato telefônico pessoal do guia foi **intencionalmente omitido** deste repositório público.

---

## Métricas Reais do Projeto

| Indicador | Valor | Observação |
| :--- | :--- | :--- |
| **Acervo otimizado** | `25,72 MiB` | `web/`: **23,22 MiB** (1280 px, q=78) · `thumb/`: **2,51 MiB** (420 px, q=72) · `~182 KB/foto` em média |
| **Fotografias publicadas** | `145 fotos` | **138** com GPS original · **7** inferidas/referência regional · **0 erros** |
| **Moderação & deduplicação** | `100% revisado` | **171** originais → **-10** moderação → **-18** repetidas/similares → **+2** enoturismo (05/05) → **145 fotos** (+ **12 vitrines rotacionadas** em 90°) |
| **Metadados EXIF binários** | `0 tags sensíveis` | Validado nos **290 JPEGs** (`145 web + 145 thumb`) — sem GPS, câmera, data ou autor embutidos |
| **Sítios geocodificados** | `12 sítios` | Coordenadas validadas no Google Maps entre Bom Jesus, Lagoa Grande (PE), SRN e Coronel José Dias |
| **Extensão rodoviária** | `3.128 km` (Google Maps) | **3.607,1 km** com loops locais (8 rotas OSRM, 1.396 pontos simplificados) |
| **Arquitetura de construção** | `8 papéis agênticos` | Inclui 3 moderadores visuais em paralelo, deduplicação visual, PT/EN, `#atracoes`, tooltips e auditoria LGPD |

---

## Moderação Visual & Deduplicação

Antes da publicação, **3 agentes moderadores visuais** inspecionaram individualmente todas as **171 fotografias originais** do arquivo `.zip`, seguindo critérios objetivos de adequação para menores, qualidade técnica, orientação, privacidade (LGPD) e **eliminação de imagens repetidas ou quase idênticas**:

| Etapa / Ação | Quantidade | Detalhamento |
| :--- | :---: | :--- |
| **Originais avaliadas** | `171` | Revisão imagem a imagem em 3 lotes paralelos |
| **Removidas — moderação (adequação etária)** | `-5` | Cenas rupestres com conteúdo sexual explícito/sugestivo, inadequadas para público menor de idade |
| **Removidas — moderação (qualidade técnica)** | `-4` | Imagens tremidas, escuras ou tecnicamente inutilizáveis |
| **Removidas — moderação (privacidade LGPD)** | `-1` | Foto com rostos identificáveis de terceiros sem consentimento registrado |
| **Removidas — deduplicação visual** | `-18` | Fotos repetidas ou muito similares em sequência, preservando apenas o registro mais nítido de cada série |
| **Adicionadas — revisão editorial (05/05)** | `+2` | Fotos de enoturismo — Villa Garziera & Vinícola Rio Sol (Lagoa Grande, PE, referência regional) |
| **Rotacionadas — correção visual** | `12` | Vitrines horizontais de museu giradas em 90° para leitura correta |
| **Publicadas (acervo final único)** | **`145`** | **138** com GPS original + **7** inferidas/referência (`25,72 MiB` no total · **290 JPEGs**) |

> **Nota Científica e Museológica:** Os registros arqueológicos e paleontológicos exibidos no acervo pertencem a exposições públicas e sítios visitáveis do **Parque Nacional Serra da Capivara**, do **Museu do Homem Americano** e do **Museu da Natureza**, sendo apresentados com finalidade estritamente educativa, documental e de divulgação científica. A remoção das 5 cenas específicas visa apenas assegurar classificação livre em um relato aberto na web, e a deduplicação das 18 imagens similares torna a galeria mais enxuta e agradável sem perder cobertura de nenhum sítio ou momento da expedição.

---

## Reconciliação Planejado × Executado

> **Nota Metodológica Centralizada:** Ao inspecionar a conta logada no navegador, o Google Maps exibiu a mensagem *"A Linha do Tempo não está mais disponível em navegadores da Web"*. O detalhamento técnico completo da triangulação das **4 fontes verificáveis** (lista `Planos de viagem`/locais salvos, geocodificação dos 12 sítios/clusters de 138 fotos GPS + 7 inferidas/referência, timestamps das 145 fotos e distâncias Google Maps + OSRM) está centralizado em [`infografico.html#reconciliacao`](https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html#reconciliacao) para manter `index.html` limpo e fluido.

| Data | Trecho / Local | Planejado × Executado | Evidência no Acervo |
| :--- | :--- | :--- | :--- |
| **01/05/2026** | Brasília (DF) → Barreiras (BA) | BR-020 (`610 km` Google Maps · `609,3 km` OSRM · 8h18) | Rota validada (sem fotos no `.zip`) |
| **02/05/2026** | Barreiras (BA) → Bom Jesus (PI) | BR-135 via Corrente (`467 km` · `467,9 km` OSRM · 6h49) | Rota validada (sem fotos no `.zip`) |
| **03/05/2026** | Cânions do Viana & **Galinhada da Claudiana** | **Achado:** parada gastronômica na comunidade Conceição fora do piquenique previsto | `2 fotos (2 GPS)` |
| **04/05/2026** | Bom Jesus → **Poço Violeto** → Petrolina (PE) | **Achado:** desvio ao oásis em Alvorada do Gurguéia (`616 km` · `645,3 km` OSRM) | `2 fotos (2 GPS)` |
| **05/05/2026** | Petrolina / Lagoa Grande (PE) | Enoturismo e Rio São Francisco — **Villa Garziera & Vinícola Rio Sol** | `2 fotos (2 referência regional)` |
| **06/05/2026** | Petrolina → SRN → Coronel José Dias | **Achado:** chegada antecipada com maratona cultural (Acesso João Pimenta: 1, Museu do Homem Americano: 67, Museu da Natureza: 43 e Cerâmica Capivara: 6) | `117 fotos (115 GPS)` |
| **07/05/2026** | Circuito PARNA Serra da Capivara | **Achado:** jornada guiada com **Iderlan** (Baixão do Ouro: 1, Boqueirão da Pedra Furada: 7, Caldeirão dos Rodrigues: 13 e Sítio João Pimenta: 1) + destaque ao Museu Zabelê | `22 fotos (19 GPS)` |
| **08–09/05/2026** | São Raimundo Nonato → Barreiras (BA) | Retorno pela BR-020 (`520 km` · `537,3 km` OSRM · 9h36) | Rota validada (sem fotos no `.zip`) |
| **10/05/2026** | Barreiras (BA) → Brasília (DF) | Encerramento pela BR-020 (`610 km` · `608,0 km` OSRM · 8h01) | Rota validada (sem fotos no `.zip`) |

---

## Arquitetura Multiagente

| Papel | Perfil | Responsabilidade Principal | Entregas Chave |
| :--- | :--- | :--- | :--- |
| **1. Coordenador** | `coordinator` | Orquestração paralela, contratos de dados, `.gitignore`, cache-busting e deploy | Estrutura do repo, integração e publicação no GitHub Pages |
| **2. Navegador (Google Maps)** | `browser-maps` | Contorno ao Timeline web via *Planos de viagem*, geocodificação e rotas | 12 sítios validados e km/duração oficiais |
| **3. Engenheiro de Mídia & Rotas** | `media-routes` | Extração GPS/orientação, resize, strip EXIF binário, remoção de `device` e OSRM | `scripts/process_photos.ps1`, `scripts/fetch_routes.ps1`, `data/expedicao.*`, `data/routes.*` |
| **4. Curador Editorial & Atrações** | `editorial-curator` | Redação dos 9 capítulos, comparativo, **10 atrações bilíngues**, dicionários PT/EN e reportagem sobre Iderlan & Museu Zabelê | `data/narrative.js`, `data/attractions.js`, `data/i18n.js` |
| **5. Cartógrafo Front-End** | `frontend-cartographer` | Mapa interativo, Tour Guiado, seção **`#atracoes`**, seletor **`PT \| EN`**, **tooltips**, galeria das 145 fotos, Lightbox e contato LinkedIn (sem links de infográfico/GitHub) | `index.html`, `app.js`, `styles.css` |
| **6. Arquiteto de Infográfico** | `infographic-architect` | Página visual autônoma bilíngue (`PT \| EN`) com **tooltips**, Nota Metodológica centralizada e prompt-modelo em PT e EN | `infografico.html`, `README.md`, `AGENTS.md` |
| **7. Moderador Visual & Adequação** | `visual-moderator` (×3) | Inspeção visual paralela das 171 fotos originais (adequação etária, nitidez, rotação, LGPD e deduplicação visual) | -10 moderação, -18 repetidas/similares, +2 enoturismo (05/05), 12 rotacionadas → 145 aprovadas |
| **8. Auditor QA & LGPD** | `qa-auditor` | Integridade referencial, checagem de 0 tags EXIF binárias, PII, ausência de links externos de bastidores em `index.html` e teste visual real | Auditoria aprovada sem erros e sem dados pessoais expostos |

---

## Estrutura do Repositório

```text
expedicao-serra-da-capivara-2026/
├── index.html                  # História interativa bilíngue (mapa, #atracoes, PT/EN, tooltips, Lightbox, contato LinkedIn)
├── app.js                      # Lógica do mapa, filtros, Tour Guiado, #atracoes, PT/EN, tooltips e Lightbox
├── styles.css                  # Estilos responsivos da história interativa (inclui .lang-switch e .visual-tooltip)
├── infografico.html            # Infográfico 100% autônomo PT/EN + tooltips + Nota Metodológica + prompt-modelo
├── README.md                   # Documentação pública do projeto
├── AGENTS.md                   # Guia operacional para agentes de IA
├── .gitignore                  # Ignora arquivos .zip brutos e temporários
├── assets/
│   └── photos/
│       ├── web/                # 145 fotos únicas otimizadas (até 1280 px, q=78, 23,22 MiB, 0 EXIF)
│       └── thumb/              # 145 miniaturas únicas (até 420 px, q=72, 2,51 MiB, 0 EXIF)
├── data/
│   ├── expedicao.json          # Base estruturada (meta, stats, byDate, 12 sites, 145 fotos)
│   ├── expedicao.js            # Wrapper window.EXPEDICAO_DATA (suporte a file://)
│   ├── routes.json             # 8 trechos rodoviários (Google Maps + OSRM simplificado)
│   ├── routes.js               # Wrapper window.EXPEDICAO_ROUTES (suporte a file://)
│   ├── narrative.json          # Narrativa editorial estruturada
│   ├── narrative.js            # Wrapper window.EXPEDICAO_NARRATIVE (9 capítulos + destaques)
│   ├── attractions.json        # História das 10 atrações visitadas (bilíngue PT/EN)
│   ├── attractions.js          # Wrapper window.EXPEDICAO_ATTRACTIONS (suporte a file://)
│   ├── i18n.json               # Dicionários de tradução PT/EN da interface e tooltips
│   └── i18n.js                 # Wrapper window.EXPEDICAO_I18N (suporte a file://)
└── scripts/
    ├── process_photos.ps1      # Extrai GPS/orientação, aplica rotações, remove EXIF e gera web/thumb
    └── fetch_routes.ps1        # Consulta API OSRM e gera data/routes.json e routes.js
```

---

## Como Regenerar Fotos e Rotas

### 1. Reprocessar fotos e metadados

Requer Windows PowerShell (usa apenas `System.IO.Compression` e `System.Drawing`, sem bibliotecas externas):

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\process_photos.ps1" `
  -ZipPath "C:\caminho\para\Photos-1-001.zip"
```

Opções úteis: `-WebMaxDim 1280`, `-WebQuality 78`, `-ThumbMaxDim 420`, `-ThumbQuality 72` e `-SkipExisting`. O script grava os JPEGs finais sem metadados EXIF binários e sem o campo `device`.

### 2. Atualizar geometrias rodoviárias (OSRM)

Requer acesso à internet para consultar `https://router.project-osrm.org`:

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\fetch_routes.ps1"
```

Os arquivos `data/routes.json` e `data/routes.js` são gravados em **UTF-8 sem BOM**. Se a API OSRM estiver indisponível, o script faz fallback seguro para os waypoints geocodificados.

---

## Privacidade e LGPD (Lei nº 13.709/2018)

Em conformidade com a **Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018)**:

- **Minimização de dados pessoais (sem PII):** números de telefone pessoal (incluindo o do guia local Iderlan), endereços de e-mail pessoais, documentos e placas identificáveis de terceiros foram **intencionalmente omitidos** de todo o código, dos JSON/JS, do HTML e da documentação.
- **Remoção do campo `device`:** nenhum dado de modelo de câmera ou fabricante é exposto em `data/expedicao.json` ou `data/expedicao.js`.
- **Strip de EXIF binário (0 tags sensíveis):** todos os **290 JPEGs publicados** (`145 web + 145 thumb`) passam por regravação limpa, removendo GPS, modelo de câmera, data e autor embutidos nos arquivos de imagem.
- **Moderação visual, adequação etária e deduplicação:** uma fotografia com rostos identificáveis de terceiros, cinco cenas rupestres inadequadas para menores, quatro fotos tremidas/escuras e dezoito registros repetidos/similares foram excluídos antes da publicação.
- **Zero cookies, zero armazenamento local e zero analytics:** o site não define cookies, não usa armazenamento local do navegador (a alternância `PT | EN` funciona apenas em memória + `?lang=en` via `history.replaceState`) e não incorpora scripts de analytics ou publicidade.
- **Transparência sobre provedores externos:**
  - `index.html` carrega recursos externos opcionais de renderização cartográfica e tipografia: **Leaflet** (`unpkg.com`), **Google Fonts** (`fonts.googleapis.com` / `fonts.gstatic.com`) e camadas de mapa (**ArcGIS World Imagery**, **OpenTopoMap** e **OpenStreetMap**), além de links de saída para o Google Maps e o **LinkedIn** quando clicados pelo visitante (não exibindo mais botões ou links para `infografico.html` ou `github.com`).
  - `infografico.html` é **100% autônomo**: não carrega nenhuma CDN externa, fonte remota, script externo, cookie ou rastreador, funcionando integralmente tanto em `https://` quanto em `file://`.
- **Transparência metodológica:** registros de viagem sem foto no `.zip` estão sinalizados como deslocamentos reconstruídos a partir de planejamento, relato autoral e rotas oficiais; as 7 fotos sem GPS original estão marcadas como sítio inferido por proximidade temporal ou referência regional (enoturismo em 05/05).
- **Controlador, Dúvidas, Dicas e Canal do Titular (Art. 18 da LGPD):** **Welles Matias de Abreu**. Dúvidas, dicas de viagem e solicitações de confirmação, acesso, correção ou remoção de conteúdo podem ser encaminhadas diretamente pelo **LinkedIn**: [https://www.linkedin.com/in/welles-abreu](https://www.linkedin.com/in/welles-abreu).
