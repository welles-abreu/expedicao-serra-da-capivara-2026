# AGENTS.md — Guia de Operação Multiagente

Este arquivo define a arquitetura de agentes, os contratos de dados, as regras obrigatórias e os comandos de verificação para evoluir, auditar ou republicar o repositório **Expedição Serra da Capivara 2026**.

---

## 1. Contexto e Escopo

- **Projeto:** História digital interativa da viagem **Brasília (DF) → Piauí → Pernambuco → Piauí → Brasília (DF)** realizada de **1 a 10 de maio de 2026**.
- **Objetivo:** Unir evidências georreferenciadas (EXIF/GPS + Google Maps + OSRM) e relato autoral em uma experiência web pública, leve, responsiva e em conformidade com a LGPD.
- **URLs Públicas:**
  - Painel Interativo: `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/`
  - Infográfico Agêntico: `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html`
  - Repositório GitHub: `https://github.com/welles-abreu/expedicao-serra-da-capivara-2026`

---

## 2. Arquitetura Multiagente (Papéis e Responsabilidades)

| Papel | ID / Perfil | Responsabilidades |
| :--- | :--- | :--- |
| **1. Coordenador** | `coordinator` | Planeja pipeline, mantém contratos de dados, orquestra subagentes em paralelo, gerencia `.gitignore`, commits e publicação via `gh` / GitHub Pages. |
| **2. Navegador (Google Maps)** | `browser-maps` | Opera o Google Maps autenticado, contorna a ausência da Linha do Tempo web via *Planos de viagem* e *Quero visitar*, geocodifica os 11 sítios e valida km/duração oficiais. |
| **3. Engenheiro de Mídia & Rotas** | `media-routes` | Mantém `scripts/process_photos.ps1` e `scripts/fetch_routes.ps1`; extrai EXIF/GPS, aplica rotação `RotateFlip`, gera `web/` e `thumb/`, cataloga vídeos sem subir `.mp4` e busca polilinhas OSRM. |
| **4. Curador Editorial** | `editorial-curator` | Redige e revisa `data/narrative.js` (9 capítulos, comparativo Planejado × Executado e reportagem sobre Iderlan & Museu Zabelê) com rigor factual e sem PII. |
| **5. Cartógrafo Front-End** | `frontend-cartographer` | Mantém `index.html` (mapa Leaflet, Tour Guiado, galeria filtrável, Lightbox e layout responsivo) consumindo `window.EXPEDICAO_DATA`, `window.EXPEDICAO_ROUTES` e a narrativa. |
| **6. Auditor QA & LGPD** | `qa-auditor` | Audita integridade referencial entre JSON/JS e HTML, detecta bugs em scripts (ex.: `OrderedDictionary.Count`), verifica ausência de telefones/e-mails privados, valida autonomia de `infografico.html` e faz inspeção visual pós-deploy. |

---

## 3. Fluxo e Contratos de Dados

```text
Photos-1-001.zip (local, ignorado no Git)
  └── scripts/process_photos.ps1
        ├── assets/photos/web/*.jpg    (até 1280 px, qualidade 78, ~27,56 MB)
        ├── assets/photos/thumb/*.jpg  (até 420 px, qualidade 72, ~2,96 MB)
        ├── data/expedicao.json        (meta, stats, byDate, sites, photos, videos)
        └── data/expedicao.js          (window.EXPEDICAO_DATA = ...)

Waypoints validados no Google Maps
  └── scripts/fetch_routes.ps1 (API OSRM)
        ├── data/routes.json           (meta, cities, legs[8], coords simplificadas)
        └── data/routes.js             (window.EXPEDICAO_ROUTES = ...)

Relato autoral + evidências reconciliadas
  └── curadoria editorial
        └── data/narrative.js          (capítulos, comparativo e destaques humanos)

Consumidores finais
  ├── index.html       (usa assets/photos/* + data/expedicao.js + data/routes.js + data/narrative.js)
  └── infografico.html (100% autônomo; zero CDN externa; prompt-modelo inline)
```

### Compatibilidade `https://` e `file://`

- Todos os datasets em `data/` destinados ao front-end devem possuir wrapper `.js` atribuindo a variável global (`window.EXPEDICAO_DATA`, `window.EXPEDICAO_ROUTES`), evitando falhas de CORS/`fetch()` ao abrir `index.html` diretamente pelo sistema de arquivos (`file://`).
- `infografico.html` **não deve** depender de nenhum arquivo externo, fonte remota ou CDN.

---

## 4. Regras Obrigatórias para Qualquer Agente

1. **Codificação UTF-8 sem BOM:** Gravar sempre HTML, JS, JSON, PS1 e Markdown em UTF-8 sem BOM (`New-Object System.Text.UTF8Encoding($false)` no PowerShell).
2. **Orientação EXIF antes do Resize:** Em `scripts/process_photos.ps1`, ler a tag EXIF `Orientation` (valores 1–8) e aplicar `RotateFlip` **antes** de redimensionar para `web/` ou `thumb/`. Nunca remover essa etapa.
3. **Duas resoluções e vídeos fora do Git:** Manter `web/` (1280 px) e `thumb/` (420 px). Nunca commitar `.zip` ou `.mp4` (respeitar `.gitignore`). Vídeos entram apenas como metadados no JSON/JS.
4. **Precisão no PowerShell:** Cuidado ao usar `.Count` em `OrderedDictionary` ou `Hashtable` e cuidado com aspas/arrays aninhados em `ConvertTo-Json`. Validar sempre o JSON gerado com `ConvertFrom-Json` e confirmar `errorsCount -eq 0`.
5. **Alinhamento de Rotas (Google Maps × OSRM):** Ao alterar waypoints em `scripts/fetch_routes.ps1`, conferir se `osrmKm` permanece aderente à quilometragem oficial do Google Maps (ex.: `leg1_bsb_barreiras`: 609,3 km vs. 610 km; total principal: `3.128 km`).
6. **Privacidade / LGPD (Lei nº 13.709/2018):** É **estritamente proibido** incluir números de telefone pessoal (como o do guia Iderlan), e-mails pessoais, documentos ou endereços residenciais privados em qualquer arquivo do repositório (código, dados, HTML ou docs).
7. **Autonomia do Infográfico:** `infografico.html` deve permanecer **100% autônomo** — zero CDN externa, CSS/SVG/JS inline, com botões funcionais de copiar e baixar o prompt-modelo.
8. **Transparência de Fontes:** Sempre distinguir claramente *GPS EXIF comprovado*, *sítio inferido por proximidade temporal* (6 fotos) e *deslocamentos reconstruídos sem foto no `.zip`*.

---

## 5. Comandos de Atualização e Verificação

### Regenerar mídia e metadados (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\process_photos.ps1" -ZipPath "C:\caminho\para\Photos-1-001.zip"
```

### Regenerar rotas OSRM (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\fetch_routes.ps1"
```

### Auditoria rápida de integridade, contagem e UTF-8 sem BOM

```powershell
# 1. Validar JSONs e métricas principais
$exp = Get-Content ".\data\expedicao.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$rt  = Get-Content ".\data\routes.json" -Raw -Encoding UTF8 | ConvertFrom-Json
"Fotos: $($exp.stats.totalPhotos) | GPS: $($exp.stats.photosWithOriginalGps) | Inferidas: $($exp.stats.photosWithInferredSite) | Vídeos: $($exp.stats.totalVideos) | Erros: $($exp.stats.errorsCount)"
"Assets MB: $($exp.stats.totalAssetsMb) | Sítios: $($exp.stats.totalSites) | Rotas: $($rt.legs.Count) | Main km: $($rt.meta.totalGoogleMapsMainKm) | OSRM km: $($rt.meta.totalWithLocalLoopsKm)"

# 2. Conferir quantidade de arquivos em web/ e thumb/
"web: $((Get-ChildItem '.\assets\photos\web' -File).Count) | thumb: $((Get-ChildItem '.\assets\photos\thumb' -File).Count)"

# 3. Checar ausência de BOM UTF-8 nos arquivos principais
@('infografico.html','README.md','AGENTS.md','data\expedicao.json','data\routes.json') | ForEach-Object {
  $b = [System.IO.File]::ReadAllBytes((Resolve-Path $_))
  $bom = ($b.Length -ge 3 -and $b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF)
  "{0}: BOM={1}" -f $_, $bom
}
```

### Varredura LGPD (telefones, e-mails e CDNs externas no infográfico)

```powershell
$targets = @('index.html','infografico.html','README.md','AGENTS.md','data\expedicao.json','data\routes.json','data\narrative.js') | Where-Object { Test-Path $_ }
# Padrões de telefone brasileiro (com DDD) e e-mail
Select-String -Path $targets -Pattern '(\(\d{2}\)\s*9?\d{4}-?\d{4}|\b\d{2}\s+9\d{4}-?\d{4}\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})' -AllMatches
# Garantir zero links CDN externos em infografico.html
Select-String -Path 'infografico.html' -Pattern 'https?://(cdn|unpkg|fonts\.google|cdnjs|jsdelivr)'
```

### Publicação no GitHub Pages (via `gh` / Git)

```powershell
git status
git add .
git commit -m "chore: atualiza expedicao serra da capivara 2026"
git push origin main
gh repo view welles-abreu/expedicao-serra-da-capivara-2026 --web
```

Após o push, aguardar a build do GitHub Pages e validar visualmente no navegador:
1. `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/` (mapa, rotas, fotos orientadas corretamente, filtros, Tour Guiado e Lightbox).
2. `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html` (SVGs nítidos, layout mobile/desktop, botão *Copiar Prompt Modelo* e download `.md`).
