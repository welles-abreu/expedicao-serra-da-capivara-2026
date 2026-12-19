param(
  [string]$ZipPath = '.\Photos-1-001.zip',
  [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot),
  [int]$WebMaxDim = 1280,
  [long]$WebQuality = 78,
  [int]$ThumbMaxDim = 420,
  [long]$ThumbQuality = 72,
  [switch]$SkipExisting
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

$webDir = Join-Path $ProjectRoot 'assets\photos\web'
$thumbDir = Join-Path $ProjectRoot 'assets\photos\thumb'
$dataDir = Join-Path $ProjectRoot 'data'
New-Item -ItemType Directory -Force -Path $webDir, $thumbDir, $dataDir | Out-Null

# Sítios geocodificados e validados no Google Maps
$sites = @(
  [ordered]@{
    id = 'canions-viana'
    name = 'Cânions do Viana'
    shortName = 'Cânions do Viana'
    city = 'Bom Jesus'
    state = 'PI'
    date = '2026-05-03'
    dateLabel = '03/05/2026'
    chapterId = 'dia-03'
    lat = -9.31989
    lon = -44.20772
    color = '#c2410c'
    category = 'canyon'
    description = 'Acesso rural no vale dos Cânions do Viana (Pitombeira), cruzando o Riacho da Tábua entre Paredes do Viana e Sítio da Lagoa.'
  },
  [ordered]@{
    id = 'galinhada-claudiana'
    name = 'Galinhada da Claudiana'
    shortName = 'Galinhada da Claudiana'
    city = 'Bom Jesus (Conceição)'
    state = 'PI'
    date = '2026-05-03'
    dateLabel = '03/05/2026'
    chapterId = 'dia-03'
    lat = -9.48562
    lon = -43.96796
    color = '#b45309'
    category = 'gastronomia'
    description = 'Parada gastronômica regional na comunidade Conceição, fora do piquenique previsto inicialmente no planejamento.'
  },
  [ordered]@{
    id = 'poco-violeto'
    name = 'Poço Violeto'
    shortName = 'Poço Violeto'
    city = 'Alvorada do Gurguéia'
    state = 'PI'
    date = '2026-05-04'
    dateLabel = '04/05/2026'
    chapterId = 'dia-04'
    lat = -8.54701
    lon = -43.94985
    color = '#0369a1'
    category = 'agua'
    description = 'Oásis termal/poço de águas cristalinas próximo à BR-135 e ao Rio Gurguéia, visitado na saída de Bom Jesus rumo a Petrolina.'
  },
  [ordered]@{
    id = 'acesso-joao-pimenta'
    name = 'Acesso ao Sítio João Pimenta'
    shortName = 'Acesso João Pimenta'
    city = 'São Raimundo Nonato'
    state = 'PI'
    date = '2026-05-06'
    dateLabel = '06/05/2026'
    chapterId = 'dia-06'
    lat = -8.87493
    lon = -42.71198
    color = '#4d7c0f'
    category = 'trilha'
    description = 'Entrada de trilha e cânion a cerca de 300 m do Caldeirão João Pimenta — primeiro registro da chegada antecipada à Serra da Capivara.'
  },
  [ordered]@{
    id = 'museu-homem-americano'
    name = 'Museu do Homem Americano'
    shortName = 'Museu Homem Americano'
    city = 'São Raimundo Nonato'
    state = 'PI'
    date = '2026-05-06'
    dateLabel = '06/05/2026'
    chapterId = 'dia-06'
    lat = -9.03261
    lon = -42.70093
    color = '#9a3412'
    category = 'museu'
    description = 'Sede da FUMDHAM e acervo arqueológico de referência mundial, com vestígios da ocupação humana mais antiga das Américas.'
  },
  [ordered]@{
    id = 'museu-natureza'
    name = 'Museu da Natureza'
    shortName = 'Museu da Natureza'
    city = 'Coronel José Dias'
    state = 'PI'
    date = '2026-05-06'
    dateLabel = '06/05/2026'
    chapterId = 'dia-06'
    lat = -8.83386
    lon = -42.53956
    color = '#15803d'
    category = 'museu'
    description = 'Arquitetura espiralada premiada dedicada à paleontologia, megafauna e evolução do semiárido brasileiro, ao lado do monumento do urubu-rei.'
  },
  [ordered]@{
    id = 'ceramica-capivara'
    name = 'Cerâmica Serra da Capivara'
    shortName = 'Cerâmica Capivara'
    city = 'Coronel José Dias'
    state = 'PI'
    date = '2026-05-06'
    dateLabel = '06/05/2026'
    chapterId = 'dia-06'
    lat = -8.81859
    lon = -42.51527
    color = '#a16207'
    category = 'cultura'
    description = 'Ateliê e fábrica de cerâmica artística inspirada nas pinturas rupestres pré-históricas do parque.'
  },
  [ordered]@{
    id = 'baixao-do-ouro'
    name = 'Baixão do Ouro Park Hotel'
    shortName = 'Baixão do Ouro'
    city = 'Coronel José Dias (Sítio do Mocó)'
    state = 'PI'
    date = '2026-05-06'
    dateLabel = '06–07/05/2026'
    chapterId = 'dia-06'
    lat = -8.84895
    lon = -42.55648
    color = '#7c2d12'
    category = 'hospedagem'
    description = 'Hospedagem confirmada na noite de 6 para 7 de maio no povoado Sítio do Mocó, portal de acesso aos principais circuitos do parque.'
  },
  [ordered]@{
    id = 'boqueirao-pedra-furada'
    name = 'Boqueirão da Pedra Furada'
    shortName = 'Pedra Furada'
    city = 'Coronel José Dias'
    state = 'PI'
    date = '2026-05-07'
    dateLabel = '07/05/2026'
    chapterId = 'dia-07'
    lat = -8.82989
    lon = -42.55323
    color = '#b91c1c'
    category = 'parque'
    description = 'Coração do Parque Nacional da Serra da Capivara, com Toca da Fumaça I, mirantes da Ponta da Pedra e o icônico arco de arenito guiados por Iderlan.'
  },
  [ordered]@{
    id = 'caldeirao-rodrigues'
    name = 'Caldeirão dos Rodrigues'
    shortName = 'Caldeirão dos Rodrigues'
    city = 'Coronel José Dias'
    state = 'PI'
    date = '2026-05-07'
    dateLabel = '07/05/2026'
    chapterId = 'dia-07'
    lat = -8.82035
    lon = -42.55788
    color = '#0f766e'
    category = 'parque'
    description = 'Formação geológica e reservatório natural escavado na rocha em meio à caatinga, parte do percurso de imersão guiado por Iderlan.'
  },
  [ordered]@{
    id = 'sitio-joao-pimenta'
    name = 'Sítio e Caldeirão João Pimenta'
    shortName = 'Sítio João Pimenta'
    city = 'São Raimundo Nonato'
    state = 'PI'
    date = '2026-05-07'
    dateLabel = '07/05/2026'
    chapterId = 'dia-07'
    lat = -8.87636
    lon = -42.71304
    color = '#4338ca'
    category = 'parque'
    description = 'Piscina natural e paisagem rupestre no entardecer do dia 7 de maio, encerrando a jornada de campo na Serra da Capivara.'
  }
)

$siteMap = @{}
foreach ($s in $sites) { $siteMap[$s.id] = $s }

function Get-Rational($bytes, $offset) {
  $num = [BitConverter]::ToUInt32($bytes, $offset)
  $den = [BitConverter]::ToUInt32($bytes, $offset + 4)
  if ($den -eq 0) { return 0.0 }
  return [double]$num / [double]$den
}

function Get-GpsCoord($item) {
  $b = $item.Value
  if ($b.Length -lt 24) { return $null }
  $d = Get-Rational $b 0
  $m = Get-Rational $b 8
  $s = Get-Rational $b 16
  return $d + ($m / 60.0) + ($s / 3600.0)
}

function Apply-ExifOrientation($img, $orientation) {
  switch ($orientation) {
    2 { $img.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX) }
    3 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
    4 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipX) }
    5 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipX) }
    6 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
    7 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipX) }
    8 { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
  }
}

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1

function Save-ResizedJpeg($srcImg, $outPath, $maxDim, $quality) {
  $w = $srcImg.Width
  $h = $srcImg.Height
  $scale = 1.0
  if ($w -ge $h -and $w -gt $maxDim) {
    $scale = [double]$maxDim / [double]$w
  } elseif ($h -gt $w -and $h -gt $maxDim) {
    $scale = [double]$maxDim / [double]$h
  }
  $nw = [Math]::Max(1, [int][Math]::Round($w * $scale))
  $nh = [Math]::Max(1, [int][Math]::Round($h * $scale))

  $bmp = New-Object System.Drawing.Bitmap($nw, $nh)
  $bmp.SetResolution(96, 96)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($srcImg, 0, 0, $nw, $nh)
  $g.Dispose()

  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$quality)
  $bmp.Save($outPath, $jpegCodec, $ep)
  $ep.Dispose()
  $bmp.Dispose()
  return @{ width = $nw; height = $nh }
}

function Get-DistanceKm($lat1, $lon1, $lat2, $lon2) {
  $r = 6371.0
  $dLat = ($lat2 - $lat1) * [Math]::PI / 180.0
  $dLon = ($lon2 - $lon1) * [Math]::PI / 180.0
  $a = [Math]::Sin($dLat / 2) * [Math]::Sin($dLat / 2) +
       [Math]::Cos($lat1 * [Math]::PI / 180.0) * [Math]::Cos($lat2 * [Math]::PI / 180.0) *
       [Math]::Sin($dLon / 2) * [Math]::Sin($dLon / 2)
  $c = 2 * [Math]::Atan2([Math]::Sqrt($a), [Math]::Sqrt(1 - $a))
  return $r * $c
}

function Find-NearestSite($lat, $lon) {
  $best = $null
  $bestDist = [double]::MaxValue
  foreach ($s in $sites) {
    $d = Get-DistanceKm $lat $lon $s.lat $s.lon
    if ($d -lt $bestDist) {
      $bestDist = $d
      $best = $s
    }
  }
  return $best
}

function Parse-FileTimestamp($fileName) {
  $base = [System.IO.Path]::GetFileNameWithoutExtension($fileName)
  if ($base -match '^(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})') {
    return [datetime]::new([int]$matches[1], [int]$matches[2], [int]$matches[3], [int]$matches[4], [int]$matches[5], [int]$matches[6])
  }
  return $null
}

Write-Host "Abrindo arquivo ZIP: $ZipPath"
$zip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)

$rawPhotos = @()
$videos = @()
$errors = @()

$entries = $zip.Entries | Sort-Object FullName
$totalJpg = ($entries | Where-Object { $_.FullName.ToLower().EndsWith('.jpg') }).Count
$processed = 0

foreach ($entry in $entries) {
  $name = [System.IO.Path]::GetFileName($entry.FullName)
  if ([string]::IsNullOrWhiteSpace($name)) { continue }
  $ext = [System.IO.Path]::GetExtension($name).ToLower()
  $tsFromName = Parse-FileTimestamp $name

  if ($ext -eq '.jpg') {
    $processed++
    if ($processed % 25 -eq 0 -or $processed -eq $totalJpg) {
      Write-Host ("Processando foto {0}/{1}: {2}" -f $processed, $totalJpg, $name)
    }
    try {
      $ms = New-Object System.IO.MemoryStream
      $es = $entry.Open()
      $es.CopyTo($ms)
      $es.Close()
      $ms.Position = 0

      $img = [System.Drawing.Image]::FromStream($ms, $false, $true)

      $dtExif = ''
      $lat = $null; $lon = $null; $latRef = ''; $lonRef = ''
      $alt = $null; $altRef = 0
      $make = ''; $model = ''
      $orientation = 1

      foreach ($p in $img.PropertyItems) {
        switch ($p.Id) {
          0x9003 { $dtExif = [System.Text.Encoding]::ASCII.GetString($p.Value).Trim([char]0).Trim() }
          0x010F { $make = [System.Text.Encoding]::ASCII.GetString($p.Value).Trim([char]0).Trim() }
          0x0110 { $model = [System.Text.Encoding]::ASCII.GetString($p.Value).Trim([char]0).Trim() }
          0x0112 { if ($p.Value.Length -ge 2) { $orientation = [int][BitConverter]::ToUInt16($p.Value, 0) } }
          1 { $latRef = [System.Text.Encoding]::ASCII.GetString($p.Value).Trim([char]0).Trim() }
          2 { $lat = Get-GpsCoord $p }
          3 { $lonRef = [System.Text.Encoding]::ASCII.GetString($p.Value).Trim([char]0).Trim() }
          4 { $lon = Get-GpsCoord $p }
          5 { if ($p.Value.Length -ge 1) { $altRef = [int]$p.Value[0] } }
          6 { if ($p.Value.Length -ge 8) { $alt = [Math]::Round((Get-Rational $p.Value 0), 1) } }
        }
      }

      if ($null -ne $lat -and $latRef -eq 'S') { $lat = -$lat }
      if ($null -ne $lon -and $lonRef -eq 'W') { $lon = -$lon }
      if ($null -ne $alt -and $altRef -eq 1) { $alt = -$alt }

      $webPath = Join-Path $webDir $name
      $thumbPath = Join-Path $thumbDir $name
      if ($SkipExisting -and (Test-Path -LiteralPath $webPath) -and (Test-Path -LiteralPath $thumbPath)) {
        $wi = [System.Drawing.Image]::FromFile($webPath)
        $webDims = @{ width = $wi.Width; height = $wi.Height }
        $wi.Dispose()
      } else {
        # Corrige orientação EXIF antes de redimensionar
        Apply-ExifOrientation $img $orientation
        $webDims = Save-ResizedJpeg $img $webPath $WebMaxDim $WebQuality
        $null = Save-ResizedJpeg $img $thumbPath $ThumbMaxDim $ThumbQuality
      }

      $img.Dispose()
      $ms.Dispose()

      $dtIso = $null
      $dateKey = $null
      $timeLabel = $null
      $sortTicks = 0L

      if ($dtExif -match '^(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2}):(\d{2})') {
        $dtObj = [datetime]::new([int]$matches[1], [int]$matches[2], [int]$matches[3], [int]$matches[4], [int]$matches[5], [int]$matches[6])
        $dtIso = $dtObj.ToString('yyyy-MM-ddTHH:mm:ss')
        $dateKey = $dtObj.ToString('yyyy-MM-dd')
        $timeLabel = $dtObj.ToString('HH:mm:ss')
        $sortTicks = $dtObj.Ticks
      } elseif ($null -ne $tsFromName) {
        $dtIso = $tsFromName.ToString('yyyy-MM-ddTHH:mm:ss')
        $dateKey = $tsFromName.ToString('yyyy-MM-dd')
        $timeLabel = $tsFromName.ToString('HH:mm:ss')
        $sortTicks = $tsFromName.Ticks
      }

      $hasGps = ($null -ne $lat -and $null -ne $lon)
      $siteId = $null
      if ($hasGps) {
        $lat = [Math]::Round($lat, 5)
        $lon = [Math]::Round($lon, 5)
        $nearest = Find-NearestSite $lat $lon
        $siteId = $nearest.id
      }

      $device = (($make + ' ' + $model).Trim()) -replace '\s+', ' '

      $rawPhotos += [PSCustomObject]@{
        file = $name
        webSrc = "assets/photos/web/$name"
        thumbSrc = "assets/photos/thumb/$name"
        date = $dateKey
        time = $timeLabel
        timestamp = $dtIso
        sortTicks = $sortTicks
        width = $webDims.width
        height = $webDims.height
        orientation = $(if ($webDims.width -ge $webDims.height) { 'landscape' } else { 'portrait' })
        exifOrientation = $orientation
        hasOriginalGps = $hasGps
        gpsInferred = (-not $hasGps)
        lat = $lat
        lon = $lon
        altitudeM = $alt
        device = $device
        siteId = $siteId
        webBytes = (Get-Item -LiteralPath $webPath).Length
        thumbBytes = (Get-Item -LiteralPath $thumbPath).Length
      }
    } catch {
      $errors += "${name}: $($_.Exception.Message)"
      Write-Warning "Erro ao processar ${name}: $($_.Exception.Message)"
    }
  } elseif ($ext -eq '.mp4') {
    $dtIso = $null; $dateKey = $null; $timeLabel = $null; $sortTicks = 0L
    if ($null -ne $tsFromName) {
      $dtIso = $tsFromName.ToString('yyyy-MM-ddTHH:mm:ss')
      $dateKey = $tsFromName.ToString('yyyy-MM-dd')
      $timeLabel = $tsFromName.ToString('HH:mm:ss')
      $sortTicks = $tsFromName.Ticks
    }
    $videos += [PSCustomObject]@{
      file = $name
      date = $dateKey
      time = $timeLabel
      timestamp = $dtIso
      sortTicks = $sortTicks
      sizeMb = [Math]::Round($entry.Length / 1MB, 2)
      siteId = $null
    }
  }
}

$zip.Dispose()

# Ordenar cronologicamente
$rawPhotos = $rawPhotos | Sort-Object sortTicks, file
$videos = $videos | Sort-Object sortTicks, file

# Inferir sítio/coordenada para as fotos sem GPS original usando vizinho temporal mais próximo
$gpsPhotos = $rawPhotos | Where-Object { $_.hasOriginalGps }
foreach ($p in $rawPhotos) {
  if (-not $p.hasOriginalGps) {
    $best = $null
    $bestDiff = [long]::MaxValue
    foreach ($gp in $gpsPhotos) {
      if ($gp.date -ne $p.date) { continue }
      $diff = [Math]::Abs($gp.sortTicks - $p.sortTicks)
      if ($diff -lt $bestDiff) {
        $bestDiff = $diff
        $best = $gp
      }
    }
    if ($null -eq $best) {
      foreach ($gp in $gpsPhotos) {
        $diff = [Math]::Abs($gp.sortTicks - $p.sortTicks)
        if ($diff -lt $bestDiff) {
          $bestDiff = $diff
          $best = $gp
        }
      }
    }
    if ($null -ne $best) {
      $p.siteId = $best.siteId
      $sObj = $siteMap[$best.siteId]
      $p.lat = $sObj.lat
      $p.lon = $sObj.lon
    } else {
      $p.siteId = 'boqueirao-pedra-furada'
      $p.lat = $siteMap['boqueirao-pedra-furada'].lat
      $p.lon = $siteMap['boqueirao-pedra-furada'].lon
    }
  }
}

# Inferir sítio para os vídeos usando foto mais próxima no mesmo dia
foreach ($v in $videos) {
  $best = $null
  $bestDiff = [long]::MaxValue
  foreach ($p in $rawPhotos) {
    if ($v.date -and $p.date -ne $v.date) { continue }
    $diff = [Math]::Abs($p.sortTicks - $v.sortTicks)
    if ($diff -lt $bestDiff) {
      $bestDiff = $diff
      $best = $p
    }
  }
  if ($null -ne $best) {
    $v.siteId = $best.siteId
  } else {
    $v.siteId = 'poco-violeto'
  }
}

# Limpar objetos finais e enriquecer com siteName/chapterId
$photosOut = @()
$idx = 1
foreach ($p in $rawPhotos) {
  $sObj = $siteMap[$p.siteId]
  $photosOut += [PSCustomObject]@{
    id = ('foto-{0:D3}' -f $idx)
    file = $p.file
    webSrc = $p.webSrc
    thumbSrc = $p.thumbSrc
    date = $p.date
    dateLabel = if ($p.date -match '^(\d{4})-(\d{2})-(\d{2})$') { "$($matches[3])/$($matches[2])/$($matches[1])" } else { $p.date }
    time = $p.time
    timestamp = $p.timestamp
    width = $p.width
    height = $p.height
    orientation = $p.orientation
    hasOriginalGps = $p.hasOriginalGps
    gpsInferred = $p.gpsInferred
    lat = $p.lat
    lon = $p.lon
    altitudeM = $p.altitudeM
    device = $p.device
    siteId = $p.siteId
    siteName = $sObj.name
    chapterId = $sObj.chapterId
  }
  $idx++
}

$videosOut = @()
$vidx = 1
foreach ($v in $videos) {
  $sObj = $siteMap[$v.siteId]
  $videosOut += [PSCustomObject]@{
    id = ('video-{0:D2}' -f $vidx)
    file = $v.file
    date = $v.date
    dateLabel = if ($v.date -match '^(\d{4})-(\d{2})-(\d{2})$') { "$($matches[3])/$($matches[2])/$($matches[1])" } else { $v.date }
    time = $v.time
    timestamp = $v.timestamp
    sizeMb = $v.sizeMb
    siteId = $v.siteId
    siteName = $sObj.name
    chapterId = $sObj.chapterId
    lat = $sObj.lat
    lon = $sObj.lon
  }
  $vidx++
}

# Estatísticas por sítio
$sitesOut = @()
foreach ($s in $sites) {
  $pc = @($photosOut | Where-Object { $_.siteId -eq $s.id }).Count
  $gc = @($photosOut | Where-Object { $_.siteId -eq $s.id -and $_.hasOriginalGps }).Count
  $vc = @($videosOut | Where-Object { $_.siteId -eq $s.id }).Count
  $cover = ($photosOut | Where-Object { $_.siteId -eq $s.id -and $_.orientation -eq 'landscape' } | Select-Object -First 1)
  if ($null -eq $cover) {
    $cover = ($photosOut | Where-Object { $_.siteId -eq $s.id } | Select-Object -First 1)
  }
  $times = @($photosOut | Where-Object { $_.siteId -eq $s.id } | ForEach-Object { $_.time } | Where-Object { $_ })
  $firstTime = if ($times) { ($times | Sort-Object | Select-Object -First 1) } else { '' }
  $lastTime = if ($times) { ($times | Sort-Object | Select-Object -Last 1) } else { '' }

  $sCopy = [ordered]@{}
  foreach ($k in $s.Keys) { $sCopy[$k] = $s[$k] }
  $sCopy['photoCount'] = $pc
  $sCopy['gpsPhotoCount'] = $gc
  $sCopy['videoCount'] = $vc
  $sCopy['firstTime'] = $firstTime
  $sCopy['lastTime'] = $lastTime
  $sCopy['coverThumb'] = if ($cover) { $cover.thumbSrc } else { '' }
  $sCopy['coverWeb'] = if ($cover) { $cover.webSrc } else { '' }
  $sitesOut += $sCopy
}

$totalWebBytes = ($rawPhotos | Measure-Object -Property webBytes -Sum).Sum
$totalThumbBytes = ($rawPhotos | Measure-Object -Property thumbBytes -Sum).Sum
$gpsCount = @($photosOut | Where-Object { $_.hasOriginalGps }).Count
$inferredCount = @($photosOut | Where-Object { -not $_.hasOriginalGps }).Count

$byDate = @()
foreach ($dg in ($photosOut | Group-Object date | Sort-Object Name)) {
  $vCount = @($videosOut | Where-Object { $_.date -eq $dg.Name }).Count
  $gCount = @($dg.Group | Where-Object { $_.hasOriginalGps }).Count
  $label = if ($dg.Name -match '^(\d{4})-(\d{2})-(\d{2})$') { "$($matches[3])/$($matches[2])/$($matches[1])" } else { $dg.Name }
  $byDate += [ordered]@{
    date = $dg.Name
    dateLabel = $label
    photoCount = $dg.Count
    gpsPhotoCount = $gCount
    videoCount = $vCount
  }
}

$payload = [ordered]@{
  meta = [ordered]@{
    title = 'Expedição Serra da Capivara 2026'
    subtitle = 'Brasília → Piauí → Pernambuco → Piauí → Brasília'
    period = '1 a 10 de maio de 2026'
    generatedAt = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ssK')
    source = 'EXIF GPS das fotos + Google Maps (Planos de viagem, geocodificação e rotas)'
    privacyNote = 'Dados pessoais privados (como telefone pessoal) foram omitidos em conformidade com a LGPD (Lei nº 13.709/2018).'
  }
  stats = [ordered]@{
    totalPhotos = $photosOut.Count
    photosWithOriginalGps = $gpsCount
    photosWithInferredSite = $inferredCount
    totalVideos = $videosOut.Count
    totalSites = $sitesOut.Count
    totalDays = 10
    totalStates = 4
    statesList = @('DF', 'BA', 'PI', 'PE')
    roadDistanceKmMain = 3128
    estimatedTotalKm = 3607.1
    webAssetsMb = [Math]::Round($totalWebBytes / 1MB, 2)
    thumbAssetsMb = [Math]::Round($totalThumbBytes / 1MB, 2)
    totalAssetsMb = [Math]::Round(($totalWebBytes + $totalThumbBytes) / 1MB, 2)
    errorsCount = $errors.Count
  }
  byDate = $byDate
  sites = $sitesOut
  photos = $photosOut
  videos = $videosOut
}

$json = $payload | ConvertTo-Json -Depth 8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$jsonPath = Join-Path $dataDir 'expedicao.json'
$jsPath = Join-Path $dataDir 'expedicao.js'
[System.IO.File]::WriteAllText($jsonPath, $json, $utf8NoBom)
[System.IO.File]::WriteAllText($jsPath, "window.EXPEDICAO_DATA = $json;`n", $utf8NoBom)

Write-Host '=== RESUMO DO PROCESSAMENTO ==='
Write-Host ("Fotos processadas: {0} ({1} com GPS original, {2} com sítio inferido)" -f $photosOut.Count, $gpsCount, $inferredCount)
Write-Host ("Vídeos catalogados: {0}" -f $videosOut.Count)
Write-Host ("Tamanho assets web: {0} MB | thumb: {1} MB | total: {2} MB" -f [Math]::Round($totalWebBytes / 1MB, 2), [Math]::Round($totalThumbBytes / 1MB, 2), [Math]::Round(($totalWebBytes + $totalThumbBytes) / 1MB, 2))
Write-Host ("Erros: {0}" -f $errors.Count)
if ($errors.Count -gt 0) {
  $errors | ForEach-Object { Write-Warning $_ }
}
