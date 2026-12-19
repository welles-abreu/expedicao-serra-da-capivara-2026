# AGENTS.md — Guia de Operação Multiagente

Este arquivo consolida o guia operacional definitivo para agentes de IA que precisem manter, auditar, expandir ou republicar o repositório **Expedição Serra da Capivara 2026**.

---

## 1. Contexto e Escopo do Projeto

- **Projeto:** História digital interativa **exclusivamente fotográfica e bilíngue (PT | EN)** da viagem rodoviária **Brasília (DF) → Piauí → Pernambuco → Piauí → Brasília (DF)** realizada de **1 a 10 de maio de 2026** (`10 dias`, `4 estados`: `DF · BA · PI · PE`), com seção **História das Atrações Visitadas (`#atracoes`, 10 atrações bilíngues)**, alternância de idioma sem cookies/armazenamento local (`?lang=en`), **tooltips interativos** em cada visual, **deduplicação visual** e **Nota Metodológica centralizada** em `infografico.html#reconciliacao`.
- **Experiência limpa em `index.html`:** a página principal **não deve exibir links ou botões para `infografico.html` ou `github.com`**, priorizando a imersão na expedição e o contato direto via **LinkedIn** para dúvidas, dicas e Canal do Titular LGPD.
- **Acervo Oficial Publicado:**
  - **145 fotografias únicas** (`138` com GPS original, `7` inferidas/referência regional) em duas resoluções (`web/` e `thumb/`, totalizando **290 JPEGs** e **25,72 MiB** — `web/`: `23,22 MiB`, `thumb/`: `2,51 MiB`, `~182 KB/foto` em média).
  - **Origem da curadoria:** a partir de **171 fotos originais** no `.zip`, a revisão visual removeu **10 imagens na moderação** (5 cenas rupestres sexuais explícitas/sugestivas inadequadas para menores, 4 fotos tremidas/escuras/inutilizáveis e 1 foto com rostos identificáveis de terceiros), removeu **18 fotos repetidas/similares na deduplicação visual** (mantendo sempre a foto mais nítida de cada sequência), adicionou **2 fotos de enoturismo em 05/05** (Villa Garziera & Vinícola Rio Sol, Lagoa Grande, PE, referência regional) e rotacionou **12 vitrines horizontais** de museu em 90°.
  - **Distribuição por data:** `03/05`: **2** (2 GPS) · `04/05`: **2** (2 GPS) · `05/05`: **2** (0 GPS — `enoturismo-sao-francisco`: Villa Garziera & Vinícola Rio Sol, referência regional) · `06/05`: **117** (115 GPS — `acesso-joao-pimenta`: 1, `museu-homem-americano`: 67, `museu-natureza`: 43, `ceramica-capivara`: 6) · `07/05`: **22** (19 GPS — `baixao-do-ouro`: 1, `boqueirao-pedra-furada`: 7, `caldeirao-rodrigues`: 13, `sitio-joao-pimenta`: 1).
  - **Geografia e rotas:** **12 sítios** geocodificados · **10 atrações** bilíngues · **3.128 km** nos trechos principais do Google Maps (**3.607,1 km** com loops locais via OSRM, 8 rotas, 1.396 pontos simplificados).
  - **Privacidade binária:** **0 tags EXIF sensíveis** nos 290 JPEGs publicados (sem GPS, modelo de câmera, data ou autor embutidos nos binários) e **sem campo `device`** nos JSON/JS.
- **URLs Públicas:**
  - História Interativa: `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/`
  - Infográfico Agêntico (independente): `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html`
  - Repositório GitHub: `https://github.com/welles-abreu/expedicao-serra-da-capivara-2026`
- **Controlador / Dúvidas, Dicas & Canal do Titular (Art. 18 da LGPD):** Welles Matias de Abreu — **LinkedIn:** `https://www.linkedin.com/in/welles-abreu`.

---

## 2. Arquitetura Multiagente Completa (8 Papéis)

| Papel | ID / Perfil | Responsabilidades Principais |
| :--- | :--- | :--- |
| **1. Coordenador** | `coordinator` | Planeja pipeline, define contratos JSON/JS, orquestra subagentes em paralelo, gerencia `.gitignore`, aplica cache-busting `?v=`, executa commits e publica via `gh` / GitHub Pages. |
| **2. Navegador Google Maps** | `browser-maps` | Opera o Google Maps autenticado, contorna a indisponibilidade da Linha do Tempo web via *Planos de viagem* e *Quero visitar*, geocodifica os 12 sítios e valida km/duração oficiais (`3.128 km`). |
| **3. Engenheiro de Mídia & Rotas** | `media-routes` | Mantém `scripts/process_photos.ps1` e `scripts/fetch_routes.ps1`; extrai GPS/orientação das fotos originais, aplica rotação EXIF antes do resize, aplica rotações manuais, regrava JPEGs sem EXIF binário, remove `device`, gera `web/`/`thumb/` e consulta polilinhas OSRM. |
| **4. Curador Editorial & Atrações** | `editorial-curator` | Redige e revisa `data/narrative.*` (9 capítulos, Planejado × Executado, Iderlan & Museu Zabelê), `data/attractions.*` (**10 atrações bilíngues**) e `data/i18n.*` (dicionários PT/EN e textos de tooltips) sem PII. |
| **5. Cartógrafo Front-End** | `frontend-cartographer` | Mantém `index.html`, `app.js` e `styles.css` (mapa Leaflet, fallback SVG offline, Tour Guiado, seção `#atracoes`, seletor `PT \| EN` sem cookies nem armazenamento local, tooltips interativos em hover/foco/toque, galeria das 145 fotos, Lightbox e contato LinkedIn — **sem links para `infografico.html` ou `github.com`**) consumindo os wrappers `window.EXPEDICAO_*`. |
| **6. Arquiteto de Infográfico** | `infographic-architect` | Mantém `infografico.html` **100% autônomo** (zero CDN externa, CSS/SVG/JS inline, bilíngue `PT \| EN` sem cookies/armazenamento local, **tooltips interativos** em 8 visuais, **Nota Metodológica centralizada** em `#reconciliacao`, canal LGPD via LinkedIn e prompt-modelo copiável/baixável em PT e EN), além de alinhar `README.md` e `AGENTS.md`. |
| **7. Moderador Visual & Adequação Etária** | `visual-moderator` (×3 em paralelo) | Inspeciona visualmente **todas** as imagens (lotes paralelos) verificando adequação para menores, nitidez/exposição, orientação correta (vitrines/quadros), ausência de rostos identificáveis de terceiros ou dados sensíveis e **deduplicação visual** (removendo repetidas/similares e preservando a foto mais nítida de cada sequência). |
| **8. Auditor QA & LGPD** | `qa-auditor` | Audita integridade referencial entre JSON/JS/HTML (incluindo `attractions.*` e `i18n.*`), valida ausência de tags EXIF binárias nos 290 JPEGs, confirma zero telefones/e-mails/`device`, verifica ausência de links para `infografico.html` ou `github.com` em `index.html`, testa autonomia e bilíngue `PT \| EN` + tooltips em `index.html` e `infografico.html`, verifica UTF-8 sem BOM e executa inspeção visual pós-deploy. |

---

## 3. Contratos de Dados (`data/`)

Todos os conjuntos de dados consumidos pelo front-end seguem o padrão par **`.json` + wrapper `.js`** (`window.*`), garantindo compatibilidade tanto em `https://` (GitHub Pages) quanto em abertura local via `file://` (sem erros de CORS/`fetch()`).

### 3.1. `data/expedicao.js` (`window.EXPEDICAO_DATA`) / `data/expedicao.json`
- `meta`: título, subtítulo, período, `generatedAt`, fonte e `privacyNote` LGPD.
- `stats`: `totalPhotos` (`145`), `photosWithOriginalGps` (`138`), `photosWithInferredSite` (`7`), `totalSites` (`12`), `totalDays` (`10`), `totalStates` (`4`), `statesList`, `roadDistanceKmMain` (`3128`), `estimatedTotalKm` (`3607.1`), `webAssetsMb` (`23.22`), `thumbAssetsMb` (`2.51`), `totalAssetsMb` (`25.72`), `removedAfterModeration` (`10`), `removedDuplicates` (`18`), `rotatedAfterModeration` (`12`), `addedAfterReview` (`2`), `errorsCount` (`0`).
- `byDate`: array com `{ date, dateLabel, photoCount, gpsPhotoCount }` para `03/05` (`2`), `04/05` (`2`), `05/05` (`2`), `06/05` (`117`) e `07/05` (`22`).
- `sites`: 12 objetos contendo `id`, `name`, `shortName`, `city`, `state`, `date`, `dateLabel`, `chapterId`, `lat`, `lon`, `color`, `category`, `description`, `photoCount`, `gpsPhotoCount`, `firstTime`, `lastTime`, `coverThumb`, `coverWeb`.
- `photos`: 145 objetos com `id`, `file`, `webSrc`, `thumbSrc`, `date`, `dateLabel`, `time`, `timestamp`, `width`, `height`, `orientation`, `hasOriginalGps`, `gpsInferred`, `lat`, `lon`, `altitudeM`, `siteId`, `siteName`, `chapterId`. **Proibido** incluir o campo `device` ou qualquer identificador de aparelho.

### 3.2. `data/routes.js` (`window.EXPEDICAO_ROUTES`) / `data/routes.json`
- `meta`: totais oficiais Google Maps (`3.128 km`) e OSRM com loops (`3.607,1 km`), fonte e contagem de trechos/pontos.
- `cities`: municípios-chave georreferenciados.
- `legs`: 8 trechos rodoviários com ID, nome, data, rodovia/via, `googleMapsKm`, `osrmKm` e coordenadas simplificadas (`1.396 pts` no total).

### 3.3. `data/narrative.js` (`window.EXPEDICAO_NARRATIVE`) / `data/narrative.json`
- Capítulos editoriais (9 etapas cobrindo 1 a 10/05/2026), tabela comparativa *Planejado × Executado* e destaque especial para **Iderlan & Museu Zabelê**.
- Referências a `photoId` / `siteId` devem existir em `data/expedicao.json` (zero links quebrados após remoções de moderação e deduplicação).

### 3.4. `data/attractions.js` (`window.EXPEDICAO_ATTRACTIONS`) / `data/attractions.json`
- Conteúdo editorial da seção **História das Atrações Visitadas** (`#atracoes`): **10 atrações bilíngues (`PT` e `EN`)** com título, subtítulo, localização, período/data, história cultural/científica e referências a fotos/sítios existentes em `data/expedicao.json`.

### 3.5. `data/i18n.js` (`window.EXPEDICAO_I18N`) / `data/i18n.json`
- Dicionários completos **`PT` / `EN`** para labels de UI, navegação, KPIs, botões, mensagens de filtro/Lightbox e **tooltips interativos** de `index.html`.
- A alternância de idioma deve manter o estado apenas **em memória + parâmetro de URL `?lang=en`** (`history.replaceState`), **sem cookies e sem armazenamento local do navegador**.

---

## 4. Regras Obrigatórias para Qualquer Agente

1. **Escopo exclusivamente fotográfico:** Não adicionar, referenciar ou publicar arquivos de mídia fora do escopo de fotografias JPEG otimizadas (`web/` e `thumb/`). Manter `.zip` originais e temporários fora do Git (respeitar `.gitignore`).
2. **Revisão visual e deduplicação obrigatórias:** Qualquer imagem adicionada ao repositório deve passar previamente por inspeção visual do papel `visual-moderator` cobrindo adequação para menores, nitidez, orientação, privacidade de terceiros e **deduplicação visual** (excluindo repetidas ou quase idênticas e mantendo **sempre a foto mais nítida de cada sequência**).
3. **Rotação EXIF antes do resize:** Em `scripts/process_photos.ps1`, ler a tag EXIF `Orientation` (valores 1–8) e aplicar `RotateFlip` **antes** de redimensionar para `web/` (`1280 px`, q=78) ou `thumb/` (`420 px`, q=72), aplicando também eventuais rotações manuais de vitrines/quadros.
4. **Strip EXIF binário obrigatório:** Todo JPEG salvo em `assets/photos/web/` e `assets/photos/thumb/` deve sair **sem** tags EXIF sensíveis (GPS, modelo de câmera, fabricante, data ou autor embutidos no binário).
5. **Minimização LGPD (Lei nº 13.709/2018):** É **estritamente proibido** incluir números de telefone pessoal (como o do guia Iderlan), e-mails pessoais, campo `device`, documentos, placas identificáveis ou endereços residenciais privados em qualquer arquivo (código, dados, HTML ou documentação).
6. **Sem links de bastidores em `index.html` & contato via LinkedIn:** **Não exibir botões ou links para `infografico.html` nem para `github.com` em `index.html`**, priorizando a experiência da expedição. Para dúvidas, dicas e **Canal do Titular (Art. 18 da LGPD)**, utilizar sempre o **LinkedIn** oficial (`https://www.linkedin.com/in/welles-abreu`).
7. **Autonomia total de `infografico.html`:** Proibido inserir `<link>`, `<script src>` ou qualquer URL de CDN externa em `infografico.html`. CSS, SVG, JS, dicionários `PT | EN` e prompt-modelo bilíngue devem permanecer inline, com **tooltips interativos**, botões funcionais de copiar/baixar e compatibilidade com `file://`.
8. **Suporte bilíngue `PT | EN` sem rastreamento:** Manter alternância `PT | EN` estritamente em memória + `?lang=en` (`history.replaceState`), **zero** cookies e **zero** armazenamento local do navegador. Quando houver link de retorno (`infografico.html` → `index.html`), preservar `?lang=en`.
9. **Tooltips interativos acessíveis:** Todo visual principal deve exibir explicação contextual em hover, foco de teclado e toque (`ⓘ`), sempre contida na viewport e fechada em `mouseleave`, `focusout` ou `Escape`.
10. **Nota Metodológica centralizada:** Concentrar o detalhamento técnico da reconstrução do trajeto (fim da Linha do Tempo web no Google Maps + 4 fontes verificáveis) em `infografico.html#reconciliacao` para manter `index.html` limpo e fluido.
11. **Codificação UTF-8:** Gravar HTML, CSS, JS, JSON e Markdown em **UTF-8 sem BOM** (`New-Object System.Text.UTF8Encoding($false)`). Scripts `.ps1` mantêm **UTF-8 com BOM** para correta interpretação de acentos no Windows PowerShell 5.1.
12. **Cache-busting `?v=`:** Ao atualizar `data/*.js`, `app.js` ou `styles.css` em uma publicação, atualizar o parâmetro `?v=` nas referências carregadas por `index.html` para evitar cache obsoleto nos navegadores dos visitantes.
13. **Alinhamento de rotas (Google Maps × OSRM):** Ao alterar waypoints em `scripts/fetch_routes.ps1`, conferir aderência à quilometragem oficial do Google Maps (`3.128 km` principais).
14. **Transparência metodológica:** Distinguir sempre *GPS original comprovado* (`138`), *sítio inferido/referência regional* (`7`, sendo 5 por proximidade temporal e 2 de enoturismo em 05/05) e *deslocamentos reconstruídos sem foto no `.zip`*.
15. **Precisão no PowerShell:** Validar sempre os JSONs gerados com `ConvertFrom-Json` e confirmar `errorsCount -eq 0`. Evitar armadilhas com `.Count` em `OrderedDictionary` e aninhamento em `ConvertTo-Json`.

---

## 5. Comandos de Atualização, Auditoria e Publicação

### Regenerar fotos e metadados (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\process_photos.ps1" `
  -ZipPath "C:\caminho\para\Photos-1-001.zip"
```

### Regenerar rotas OSRM (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\fetch_routes.ps1"
```

### Auditoria completa de integridade, UTF-8 sem BOM e contagem de arquivos

```powershell
# 1. Validar JSONs e métricas principais
$exp = Get-Content ".\data\expedicao.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$rt  = Get-Content ".\data\routes.json" -Raw -Encoding UTF8 | ConvertFrom-Json
"Fotos: $($exp.stats.totalPhotos) | GPS: $($exp.stats.photosWithOriginalGps) | Inferidas: $($exp.stats.photosWithInferredSite) | Rem. mod.: $($exp.stats.removedAfterModeration) | Dup.: $($exp.stats.removedDuplicates) | Rotacionadas: $($exp.stats.rotatedAfterModeration) | Erros: $($exp.stats.errorsCount)"
"Assets MiB: $($exp.stats.totalAssetsMb) (web=$($exp.stats.webAssetsMb), thumb=$($exp.stats.thumbAssetsMb)) | Sítios: $($exp.stats.totalSites) | Rotas: $($rt.legs.Count) | Main km: $($rt.meta.totalGoogleMapsMainKm) | OSRM km: $($rt.meta.totalWithLocalLoopsKm)"

# 2. Conferir contagem exata em web/ e thumb/ (esperado: 145 e 145)
"web: $((Get-ChildItem '.\assets\photos\web' -File).Count) | thumb: $((Get-ChildItem '.\assets\photos\thumb' -File).Count)"

# 3. Verificar ausência de campo device em expedicao.json
Select-String -Path '.\data\expedicao.json','.\data\expedicao.js' -Pattern '"device"'

# 4. Garantir ausência de links para infografico.html ou github.com em index.html
Select-String -Path '.\index.html' -Pattern 'infografico\.html|github\.com'

# 5. Checar ausência de BOM UTF-8 nos arquivos principais
@('index.html','app.js','styles.css','infografico.html','README.md','AGENTS.md','data\expedicao.json','data\expedicao.js','data\routes.json','data\routes.js','data\narrative.js','data\attractions.json','data\attractions.js','data\i18n.json','data\i18n.js') | Where-Object { Test-Path $_ } | ForEach-Object {
  $b = [System.IO.File]::ReadAllBytes((Resolve-Path $_))
  $bom = ($b.Length -ge 3 -and $b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF)
  "{0}: BOM={1}" -f $_, $bom
}
```

### Varredura LGPD, tags EXIF binárias e autonomia do infográfico

```powershell
# 1. Padrões de telefone brasileiro (com DDD) e e-mail
$targets = @('index.html','app.js','styles.css','infografico.html','README.md','AGENTS.md','data\expedicao.json','data\routes.json','data\narrative.js') | Where-Object { Test-Path $_ }
Select-String -Path $targets -Pattern '(\(\d{2}\)\s*9?\d{4}-?\d{4}|\b\d{2}\s+9\d{4}-?\d{4}\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})' -AllMatches

# 2. Garantir zero links CDN / tags externas em infografico.html
Select-String -Path 'infografico.html' -Pattern '(<link\b|<script\s+src=|https?://(cdn|unpkg|fonts\.google|cdnjs|jsdelivr))'

# 3. Conferir zero tags EXIF binárias sensíveis nos 290 JPEGs (GPS, Make, Model, Artist, DateTimeOriginal)
Add-Type -AssemblyName System.Drawing
$sensitiveIds = @(0x010F,0x0110,0x013B,0x9003,0x9004,0x8825,0x0001,0x0002,0x0003,0x0004,0x0006)
$hits = 0
Get-ChildItem '.\assets\photos\web','.\assets\photos\thumb' -Filter '*.jpg' | ForEach-Object {
  $img = [System.Drawing.Image]::FromFile($_.FullName)
  try {
    foreach ($p in $img.PropertyItems) {
      if ($sensitiveIds -contains $p.Id) { $hits++; "$($_.Name): tag 0x$($p.Id.ToString('X4'))" }
    }
  } finally { $img.Dispose() }
}
"EXIF sensíveis encontrados: $hits"
```

### Publicação no GitHub Pages (via `git` / `gh`)

```powershell
git status
git add .
git commit -m "chore: atualiza expedicao serra da capivara 2026"
git push origin main
gh repo view welles-abreu/expedicao-serra-da-capivara-2026 --web
```

Após o push, aguardar o build do GitHub Pages e validar visualmente no navegador:
1. `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/` (mapa, 8 rotas, `#atracoes` com 10 atrações bilíngues, seletor `PT | EN` + `?lang=en`, tooltips em cada visual, 145 fotos únicas bem orientadas, filtros, Tour Guiado, Lightbox, contato LinkedIn e ausência de links para `infografico.html` ou `github.com`).
2. `https://welles-abreu.github.io/expedicao-serra-da-capivara-2026/infografico.html` (SVGs nítidos em PT e EN, 8 papéis, Nota Metodológica centralizada em `#reconciliacao`, 8 tooltips interativos, Canal LGPD via LinkedIn, layout mobile/desktop, botão *Copiar Prompt Modelo* e download `.md` no idioma ativo).
