param(
  [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'
$dataDir = Join-Path $ProjectRoot 'data'
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null

# Definição dos trechos rodoviários da expedição
$legDefs = @(
  [ordered]@{
    id = 'leg1_bsb_barreiras'
    label = 'Ida · Brasília (DF) → Barreiras (BA)'
    date = '2026-05-01'
    dateLabel = '01/05/2026'
    highway = 'BR-020'
    googleMapsKm = 610
    googleMapsDuration = '8h18'
    color = '#c2410c'
    phase = 'ida'
    dash = ''
    waypoints = @(
      @(-15.7939, -47.8828), # Brasília
      @(-12.1483, -44.9925)  # Barreiras (BR-020 direto)
    )
  },
  [ordered]@{
    id = 'leg2_barreiras_bomjesus'
    label = 'Ida · Barreiras (BA) → Corrente → Bom Jesus (PI)'
    date = '2026-05-02'
    dateLabel = '02/05/2026'
    highway = 'BR-135'
    googleMapsKm = 467
    googleMapsDuration = '6h49'
    color = '#ea580c'
    phase = 'ida'
    dash = ''
    waypoints = @(
      @(-12.1483, -44.9925), # Barreiras
      @(-9.0744, -44.3586)   # Bom Jesus (BR-135 direto)
    )
  },
  [ordered]@{
    id = 'leg3_viana_loop'
    label = 'Cânions · Bom Jesus → Viana → Galinhada → Bom Jesus'
    date = '2026-05-03'
    dateLabel = '03/05/2026'
    highway = 'Estradas vicinais / BR-135'
    googleMapsKm = 180
    googleMapsDuration = 'Dia inteiro (4x4)'
    color = '#d97706'
    phase = 'canions'
    dash = '6, 6'
    waypoints = @(
      @(-9.0744, -44.3586),  # Bom Jesus
      @(-9.31989, -44.20772), # Cânions do Viana
      @(-9.48562, -43.96796), # Galinhada da Claudiana
      @(-9.0744, -44.3586)   # Retorno Bom Jesus
    )
  },
  [ordered]@{
    id = 'leg4_bomjesus_petrolina'
    label = 'Travessia · Bom Jesus → Poço Violeto → Petrolina (PE)'
    date = '2026-05-04'
    dateLabel = '04/05/2026'
    highway = 'BR-135 / PI-140 / BR-324 / BR-235'
    googleMapsKm = 616
    googleMapsDuration = '8h47'
    color = '#0284c7'
    phase = 'travessia'
    dash = ''
    waypoints = @(
      @(-9.0744, -44.3586),  # Bom Jesus
      @(-8.54701, -43.94985), # Poço Violeto (Alvorada do Gurguéia)
      @(-8.1516, -42.9428),  # Canto do Buriti
      @(-9.6195, -42.0830),  # Remanso
      @(-9.3891, -40.5027)   # Petrolina
    )
  },
  [ordered]@{
    id = 'leg5_petrolina_capivara'
    label = 'Capivara · Petrolina (PE) → São Raimundo Nonato → Coronel José Dias'
    date = '2026-05-06'
    dateLabel = '06/05/2026'
    highway = 'BR-235 / BR-324'
    googleMapsKm = 305
    googleMapsDuration = '4h18'
    color = '#15803d'
    phase = 'capivara'
    dash = ''
    waypoints = @(
      @(-9.3891, -40.5027),  # Petrolina
      @(-9.0189, -42.6997),  # São Raimundo Nonato
      @(-8.84895, -42.55648) # Baixão do Ouro Park Hotel
    )
  },
  [ordered]@{
    id = 'leg6_capivara_parks'
    label = 'PARNA Serra da Capivara · Circuito com Iderlan'
    date = '2026-05-07'
    dateLabel = '07/05/2026'
    highway = 'Vias internas do Parque / PI-140'
    googleMapsKm = 95
    googleMapsDuration = 'Dia inteiro'
    color = '#b91c1c'
    phase = 'parque'
    dash = '5, 5'
    waypoints = @(
      @(-8.84895, -42.55648), # Baixão do Ouro
      @(-8.82989, -42.55323), # Boqueirão da Pedra Furada
      @(-8.82035, -42.55788), # Caldeirão dos Rodrigues
      @(-8.87636, -42.71304), # Sítio João Pimenta
      @(-9.03261, -42.70093)  # Museu do Homem Americano
    )
  },
  [ordered]@{
    id = 'leg7_capivara_barreiras'
    label = 'Retorno · São Raimundo Nonato (PI) → Barreiras (BA)'
    date = '2026-05-09'
    dateLabel = '08–09/05/2026'
    highway = 'BR-020'
    googleMapsKm = 520
    googleMapsDuration = '9h36'
    color = '#6d28d9'
    phase = 'retorno'
    dash = ''
    waypoints = @(
      @(-8.84895, -42.55648), # Coronel José Dias / Baixão do Ouro
      @(-9.0189, -42.6997),   # São Raimundo Nonato
      @(-12.1483, -44.9925)   # Barreiras (BR-020 direto)
    )
  },
  [ordered]@{
    id = 'leg8_barreiras_bsb'
    label = 'Retorno · Barreiras (BA) → Brasília (DF)'
    date = '2026-05-10'
    dateLabel = '10/05/2026'
    highway = 'BR-020'
    googleMapsKm = 610
    googleMapsDuration = '8h01'
    color = '#4338ca'
    phase = 'retorno'
    dash = ''
    waypoints = @(
      @(-12.1483, -44.9925), # Barreiras
      @(-15.7939, -47.8828)  # Brasília (BR-020 direto)
    )
  }
)

# Cidades-base da expedição
$cities = @(
  [ordered]@{ id = 'brasilia'; name = 'Brasília'; state = 'DF'; lat = -15.7939; lon = -47.8828; role = 'Origem e destino final (01/05 e 10/05)'; icon = 'home' },
  [ordered]@{ id = 'barreiras'; name = 'Barreiras'; state = 'BA'; lat = -12.1483; lon = -44.9925; role = 'Pernoite de ida (01/05) e retorno (09/05)'; icon = 'city' },
  [ordered]@{ id = 'corrente'; name = 'Corrente'; state = 'PI'; lat = -10.4408; lon = -45.1619; role = 'Passagem na BR-135 (02/05)'; icon = 'pass' },
  [ordered]@{ id = 'bom-jesus'; name = 'Bom Jesus'; state = 'PI'; lat = -9.0744; lon = -44.3586; role = 'Base dos Cânions do Viana (02–04/05)'; icon = 'city' },
  [ordered]@{ id = 'canto-buriti'; name = 'Canto do Buriti'; state = 'PI'; lat = -8.1516; lon = -42.9428; role = 'Corredor de travessia rumo a PE (04/05)'; icon = 'pass' },
  [ordered]@{ id = 'remanso'; name = 'Remanso'; state = 'BA'; lat = -9.6195; lon = -42.0830; role = 'Passagem na margem do Lago de Sobradinho (04/05 e 06/05)'; icon = 'pass' },
  [ordered]@{ id = 'petrolina'; name = 'Petrolina'; state = 'PE'; lat = -9.3891; lon = -40.5027; role = 'Enoturismo e Rio São Francisco (04–06/05)'; icon = 'city' },
  [ordered]@{ id = 'srn'; name = 'São Raimundo Nonato'; state = 'PI'; lat = -9.0189; lon = -42.6997; role = 'Portal da Serra da Capivara (06–08/05)'; icon = 'city' },
  [ordered]@{ id = 'coronel-jose-dias'; name = 'Coronel José Dias'; state = 'PI'; lat = -8.8170; lon = -42.5177; role = 'Museu da Natureza, Baixão do Ouro e PARNA'; icon = 'city' }
)

function Simplify-Coords($coords, $maxPoints = 180) {
  if ($coords.Count -le $maxPoints) { return $coords }
  $step = [Math]::Ceiling($coords.Count / [double]$maxPoints)
  $out = New-Object System.Collections.Generic.List[object]
  for ($i = 0; $i -lt $coords.Count; $i += $step) {
    $out.Add($coords[$i])
  }
  $last = $coords[$coords.Count - 1]
  $tail = $out[$out.Count - 1]
  if ($tail[0] -ne $last[0] -or $tail[1] -ne $last[1]) {
    $out.Add($last)
  }
  return $out
}

$legsOut = @()
$totalOsrmKm = 0.0

foreach ($leg in $legDefs) {
  $coordPairs = ($leg.waypoints | ForEach-Object {
    ('{0},{1}' -f $_[1].ToString([System.Globalization.CultureInfo]::InvariantCulture), $_[0].ToString([System.Globalization.CultureInfo]::InvariantCulture))
  }) -join ';'

  $url = "https://router.project-osrm.org/route/v1/driving/${coordPairs}?overview=full&geometries=geojson"
  $source = 'fallback_waypoints'
  $osrmKm = $leg.googleMapsKm
  $osrmMin = $null
  $pts = @()

  try {
    Write-Host ("Consultando OSRM para {0}..." -f $leg.id)
    $resp = Invoke-RestMethod -Uri $url -TimeoutSec 25 -Headers @{ 'User-Agent' = 'ExpedicaoSerraCapivara2026/1.0' }
    if ($resp.code -eq 'Ok' -and $resp.routes.Count -gt 0) {
      $r = $resp.routes[0]
      $osrmKm = [Math]::Round($r.distance / 1000.0, 1)
      $osrmMin = [Math]::Round($r.duration / 60.0, 0)
      $rawPts = @()
      foreach ($c in $r.geometry.coordinates) {
        $lat = [Math]::Round([double]$c[1], 4)
        $lon = [Math]::Round([double]$c[0], 4)
        $rawPts += ,@( $lat, $lon )
      }
      $pts = @(Simplify-Coords $rawPts 180)
      $source = 'osrm_driving'
      Write-Host ("  OK ({0} km, {1} pontos)" -f $osrmKm, $pts.Count)
    } else {
      throw "OSRM retornou codigo $($resp.code)"
    }
  } catch {
    Write-Warning ("  Fallback para {0}: {1}" -f $leg.id, $_.Exception.Message)
    $pts = @()
    foreach ($w in $leg.waypoints) {
      $pts += ,@([Math]::Round([double]$w[0], 4), [Math]::Round([double]$w[1], 4))
    }
  }

  $totalOsrmKm += $osrmKm

  $legsOut += [ordered]@{
    id = $leg.id
    label = $leg.label
    date = $leg.date
    dateLabel = $leg.dateLabel
    highway = $leg.highway
    phase = $leg.phase
    color = $leg.color
    dash = $leg.dash
    googleMapsKm = $leg.googleMapsKm
    googleMapsDuration = $leg.googleMapsDuration
    osrmKm = $osrmKm
    osrmDurationMin = $osrmMin
    geometrySource = $source
    pointCount = $pts.Count
    coords = $pts
  }
}

$payload = [ordered]@{
  meta = [ordered]@{
    generatedAt = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ssK')
    totalGoogleMapsMainKm = 3128
    totalWithLocalLoopsKm = [Math]::Round($totalOsrmKm, 1)
    note = 'Distâncias e tempos principais validados no Google Maps; geometrias rodoviárias detalhadas obtidas via OSRM (OpenStreetMap).'
  }
  cities = $cities
  legs = $legsOut
}

$json = $payload | ConvertTo-Json -Depth 8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$jsonPath = Join-Path $dataDir 'routes.json'
$jsPath = Join-Path $dataDir 'routes.js'
[System.IO.File]::WriteAllText($jsonPath, $json, $utf8NoBom)
[System.IO.File]::WriteAllText($jsPath, "window.EXPEDICAO_ROUTES = $json;`n", $utf8NoBom)

Write-Host '=== RESUMO DAS ROTAS ==='
$legsOut | ForEach-Object { Write-Host ("{0}: {1} ({2} km, {3} pts)" -f $_.id, $_.geometrySource, $_.osrmKm, $_.pointCount) }
