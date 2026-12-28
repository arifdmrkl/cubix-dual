param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$wwwRoot = Join-Path $PSScriptRoot 'www'
$lbFile = Join-Path $PSScriptRoot 'leaderboard-data.json'
$INTEGRITY_SALT = 'BB_AC_V1_9F3A7C2E'

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

# Exact 32-bit FNV-1a hash matching www/js/anticheat.js byte-for-byte
Add-Type -TypeDefinition @"
using System;
public static class BbAntiCheatHash {
  public static uint Fnv1a32(string s) {
    if (s == null) s = "";
    uint h = 2166136261u;
    for (int i = 0; i < s.Length; i++) {
      h ^= (uint)(s[i] & 0xFF);
      unchecked { h = h * 16777619u; }
    }
    return h;
  }
  public static string ComputeProof(string salt, string seed, string name, long score, long lvl, long maxCombo, long moves, long lines, long dur, string moveHash) {
    string canonical = string.Join("|", new string[] {
      salt, seed, name,
      score.ToString(), lvl.ToString(), maxCombo.ToString(),
      moves.ToString(), lines.ToString(), dur.ToString(),
      (moveHash ?? "00000000").ToUpperInvariant()
    });
    uint l1 = Fnv1a32(canonical);
    string hex1 = l1.ToString("X8");
    uint l2 = Fnv1a32(canonical + "|" + hex1 + "|" + salt);
    return hex1 + l2.ToString("X8");
  }
}
"@

function Normalize-Seed([string]$raw) {
  if ([string]::IsNullOrWhiteSpace($raw)) { return '' }
  $clean = ($raw.ToUpperInvariant() -replace '[^A-Z0-9-]', '') -replace '-+', '-'
  $clean = $clean.Trim('-')
  if ($clean.Length -gt 16) { $clean = $clean.Substring(0, 16) }
  return $clean
}

function Load-LeaderboardStore {
  $store = @{}
  if (Test-Path -LiteralPath $lbFile) {
    try {
      $raw = Get-Content -LiteralPath $lbFile -Raw -Encoding UTF8
      if (-not [string]::IsNullOrWhiteSpace($raw)) {
        $obj = $raw | ConvertFrom-Json
        foreach ($prop in $obj.PSObject.Properties) {
          $val = $prop.Value
          if ($val -is [System.Array]) {
            # Legacy format: bare array of entries
            $firstLeader = if ($val.Count -gt 0 -and $val[0].playerName) { [string]$val[0].playerName } else { '' }
            $store[$prop.Name] = @{ leader = $firstLeader; resetEpoch = 1; entries = @($val) }
          } elseif ($null -ne $val -and $val.PSObject.Properties['entries']) {
            $eArr = if ($null -eq $val.entries) { @() } elseif ($val.entries -is [System.Array]) { @($val.entries) } else { @($val.entries) }
            $store[$prop.Name] = @{
              leader     = [string]($val.leader)
              resetEpoch = if ($val.resetEpoch -and [int]$val.resetEpoch -ge 1) { [int]$val.resetEpoch } else { 1 }
              entries    = $eArr
            }
          }
        }
      }
    } catch {}
  }
  return $store
}

function Build-EntriesJson([object[]]$entries) {
  if ($null -eq $entries -or $entries.Count -eq 0) { return '[]' }
  $parts = @()
  foreach ($e in $entries) {
    if ($null -ne $e) {
      $parts += ($e | ConvertTo-Json -Depth 4 -Compress)
    }
  }
  if ($parts.Count -eq 0) { return '[]' }
  return '[' + ($parts -join ',') + ']'
}

function Save-LeaderboardStore([hashtable]$store) {
  $pairs = @()
  foreach ($k in $store.Keys) {
    $room = $store[$k]
    $safeKey = ($k | ConvertTo-Json -Compress)
    $leaderJson = (([string]$room.leader) | ConvertTo-Json -Compress)
    $epochVal = if ($room.resetEpoch) { [int]$room.resetEpoch } else { 1 }
    $arrJson = Build-EntriesJson @($room.entries)
    $pairs += ($safeKey + ':{"leader":' + $leaderJson + ',"resetEpoch":' + $epochVal + ',"entries":' + $arrJson + '}')
  }
  $json = '{' + ($pairs -join ',') + '}'
  [System.IO.File]::WriteAllText($lbFile, $json, [System.Text.Encoding]::UTF8)
}

function Get-RoomObject([hashtable]$store, [string]$seed) {
  if ($store.ContainsKey($seed)) { return $store[$seed] }
  return @{ leader = ''; resetEpoch = 1; entries = @() }
}

function Verify-And-StoreSubmission($entry) {
  if ($null -eq $entry) { return @{ ok = $false; status = 400; reason = 'Bos veri.' } }

  $seed = Normalize-Seed ([string]$entry.seed)
  $playerName = ([string]$entry.playerName).Trim()
  if ($playerName.Length -gt 18) { $playerName = $playerName.Substring(0, 18) }
  if ([string]::IsNullOrWhiteSpace($playerName)) { $playerName = 'Oyuncu' }

  if ($seed.Length -lt 3) { return @{ ok = $false; status = 403; reason = 'Gecersiz oda/seed kodu.' } }

  try {
    $score = [long][Math]::Floor([double]$entry.score)
    $levelReached = [long][Math]::Floor([double]$entry.levelReached)
    $maxCombo = [long][Math]::Floor([double]$entry.maxCombo)
    $movesCount = [long][Math]::Floor([double]$entry.movesCount)
    $totalLines = [long][Math]::Floor([double]$entry.totalLines)
    $durationMs = [long][Math]::Floor([double]$entry.durationMs)
    $moveHash = ([string]$entry.moveHash).ToUpperInvariant()
    $proofToken = ([string]$entry.proofToken).ToUpperInvariant()
  } catch {
    return @{ ok = $false; status = 403; reason = 'Hatali skor alanlari.' }
  }

  if ($score -lt 0 -or $levelReached -lt 1 -or $maxCombo -lt 0 -or $movesCount -lt 1 -or $totalLines -lt 0 -or $durationMs -lt 0) {
    return @{ ok = $false; status = 403; reason = 'Gecersiz negatif/sifir degerler.' }
  }

  # 1. Server-side proof token signature check
  $expected = [BbAntiCheatHash]::ComputeProof($INTEGRITY_SALT, $seed, $playerName, $score, $levelReached, $maxCombo, $movesCount, $totalLines, $durationMs, $moveHash)
  if ($proofToken -ne $expected) {
    Write-Host ("[ANTI-CHEAT REJECTED] Bad proof token from '{0}' on {1} (score={2})" -f $playerName, $seed, $score) -ForegroundColor Red
    return @{ ok = $false; status = 403; reason = 'Butunluk imzasi uyusmuyor (hile veya degistirilmis veri).' }
  }

  # 2. Logical bounds
  if ($maxCombo -gt $totalLines) {
    return @{ ok = $false; status = 403; reason = 'Imkansiz kombo sayisi tespit edildi.' }
  }
  if ($totalLines -gt ($movesCount * 6)) {
    return @{ ok = $false; status = 403; reason = 'Hamle basina imkansiz satir sayisi.' }
  }
  $maxLevels = [Math]::Max(1, [long][Math]::Floor($movesCount / 2) + 2)
  if ($levelReached -gt $maxLevels) {
    return @{ ok = $false; status = 403; reason = 'Hamle sayisiyla uyumsuz bolum ilerlemesi.' }
  }

  # 3. Human timing check
  if ($movesCount -ge 4 -and $durationMs -lt ($movesCount * 150)) {
    Write-Host ("[ANTI-CHEAT REJECTED] Speed hack from '{0}' ({1}ms for {2} moves)" -f $playerName, $durationMs, $movesCount) -ForegroundColor Red
    return @{ ok = $false; status = 403; reason = 'Insan disi hamle hizi tespit edildi.' }
  }

  # 4. Mathematical score ceiling
  $maxPlausible = ($movesCount * 12) + ($totalLines * 260) + ($maxCombo * $totalLines * 40) + ($levelReached * 400)
  if ($score -gt $maxPlausible) {
    Write-Host ("[ANTI-CHEAT REJECTED] Impossible score {0} > {1} from '{2}'" -f $score, $maxPlausible, $playerName) -ForegroundColor Red
    return @{ ok = $false; status = 403; reason = 'Matematiksel sinirin uzerinde skor tespit edildi.' }
  }

  # Store verified best run per player per seed
  $store = Load-LeaderboardStore
  $room = Get-RoomObject $store $seed
  $list = @($room.entries)
  $roomLeader = [string]$room.leader
  if ([string]::IsNullOrWhiteSpace($roomLeader)) { $roomLeader = $playerName }
  $roomEpoch = if ($room.resetEpoch) { [int]$room.resetEpoch } else { 1 }

  $cleanEntry = [pscustomobject]@{
    seed         = $seed
    playerName   = $playerName
    score        = $score
    levelReached = $levelReached
    maxCombo     = $maxCombo
    movesCount   = $movesCount
    totalLines   = $totalLines
    durationMs   = $durationMs
    moveHash     = $moveHash
    proofToken   = $proofToken
    verified     = $true
    createdAt    = [long][DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
  }

  $byPlayer = @{}
  foreach ($item in $list) {
    if ($null -ne $item -and $item.playerName) {
      $byPlayer[$item.playerName.ToLowerInvariant()] = $item
    }
  }
  $pk = $playerName.ToLowerInvariant()
  $keepNew = $true
  if ($byPlayer.ContainsKey($pk)) {
    $prev = $byPlayer[$pk]
    if ([long]$prev.levelReached -gt $levelReached -or ([long]$prev.levelReached -eq $levelReached -and [long]$prev.score -ge $score)) {
      $keepNew = $false
    }
  }
  if ($keepNew) { $byPlayer[$pk] = $cleanEntry }

  $sorted = @($byPlayer.Values | Sort-Object @{Expression={[long]$_.levelReached}; Descending=$true}, @{Expression={[long]$_.score}; Descending=$true}, @{Expression={[long]$_.durationMs}; Ascending=$true} | Select-Object -First 30)
  $store[$seed] = @{ leader = $roomLeader; resetEpoch = $roomEpoch; entries = $sorted }
  Save-LeaderboardStore $store
  Write-Host ("[LEADERBOARD OK] {0} | {1} | Bolum {2} | {3} puan" -f $seed, $playerName, $levelReached, $score) -ForegroundColor Green

  return @{ ok = $true; status = 200; leader = $roomLeader; resetEpoch = $roomEpoch; entries = $sorted }
}

function Reset-RoomByLeader($reqObj) {
  if ($null -eq $reqObj) { return @{ ok = $false; status = 400; reason = 'Bos istek.' } }
  $seed = Normalize-Seed ([string]$reqObj.seed)
  $requester = ([string]$reqObj.playerName).Trim()
  if ($seed.Length -lt 3 -or [string]::IsNullOrWhiteSpace($requester)) {
    return @{ ok = $false; status = 400; reason = 'Gecersiz oda veya oyuncu adi.' }
  }

  $store = Load-LeaderboardStore
  $room = Get-RoomObject $store $seed
  $entries = @($room.entries)
  $topPlayer = if ($entries.Count -gt 0 -and $entries[0].playerName) { [string]$entries[0].playerName } else { '' }
  $roomLeader = [string]$room.leader

  $isRoomCreator = (-not [string]::IsNullOrWhiteSpace($roomLeader)) -and ($roomLeader.Equals($requester, [System.StringComparison]::OrdinalIgnoreCase))
  $isTopLeader = (-not [string]::IsNullOrWhiteSpace($topPlayer)) -and ($topPlayer.Equals($requester, [System.StringComparison]::OrdinalIgnoreCase))
  $isNewEmptyRoom = [string]::IsNullOrWhiteSpace($roomLeader) -and $entries.Count -eq 0

  if (-not ($isRoomCreator -or $isTopLeader -or $isNewEmptyRoom)) {
    $ownerLabel = if (-not [string]::IsNullOrWhiteSpace($topPlayer)) { $topPlayer } else { $roomLeader }
    Write-Host ("[RESET DENIED] '{0}' tried to reset {1} (leader: {2})" -f $requester, $seed, $ownerLabel) -ForegroundColor Yellow
    return @{ ok = $false; status = 403; reason = ("Sadece oda lideri ({0}) odayi sifirlayabilir." -f $ownerLabel) }
  }

  $curEpoch = if ($room.resetEpoch) { [int]$room.resetEpoch } else { 1 }
  $newEpoch = $curEpoch + 1
  $store[$seed] = @{ leader = $requester; resetEpoch = $newEpoch; entries = @() }
  Save-LeaderboardStore $store
  Write-Host ("[ROOM RESET] {0} reset by leader '{1}' -> epoch {2}" -f $seed, $requester, $newEpoch) -ForegroundColor Magenta

  return @{ ok = $true; status = 200; leader = $requester; resetEpoch = $newEpoch; entries = @() }
}

function Send-HttpResponse($stream, [int]$code, [string]$statusText, [string]$contentType, [byte[]]$bodyBytes) {
  $header = "HTTP/1.1 $code $statusText`r`nContent-Type: $contentType`r`nContent-Length: $($bodyBytes.Length)`r`nCache-Control: no-cache`r`nAccess-Control-Allow-Origin: *`r`nAccess-Control-Allow-Methods: GET, POST, OPTIONS`r`nAccess-Control-Allow-Headers: Content-Type`r`nConnection: close`r`n`r`n"
  $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
  $stream.Write($headerBytes, 0, $headerBytes.Length)
  if ($bodyBytes.Length -gt 0) {
    $stream.Write($bodyBytes, 0, $bodyBytes.Length)
  }
  $stream.Flush()
}

# Detect local LAN IPv4 address quickly via .NET
$lanIp = $null
try {
  $ifaces = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
    Where-Object {
      $_.OperationalStatus -eq 'Up' -and
      $_.NetworkInterfaceType -ne 'Loopback' -and
      $_.Name -notlike '*vEthernet*' -and
      $_.Name -notlike '*WSL*' -and
      $_.Description -notlike '*Virtual*'
    }
  foreach ($nic in $ifaces) {
    $props = $nic.GetIPProperties()
    foreach ($ua in $props.UnicastAddresses) {
      if ($ua.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork) {
        $ipStr = $ua.Address.ToString()
        if ($ipStr -notlike '127.*' -and $ipStr -notlike '169.254.*') {
          $lanIp = $ipStr
          break
        }
      }
    }
    if ($lanIp) { break }
  }
} catch {}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
$listener.Start()

Write-Host ''
Write-Host '======================================================' -ForegroundColor Cyan
Write-Host '  Cubix Dual Yerel Sunucu + Canli Liderlik Tablosu!' -ForegroundColor Green
Write-Host '======================================================' -ForegroundColor Cyan
Write-Host ("  Bilgisayar (Windows) : http://localhost:{0}" -f $Port) -ForegroundColor White
if ($lanIp) {
  Write-Host ("  iPhone (Ayni Wi-Fi)  : http://{0}:{1}" -f $lanIp, $Port) -ForegroundColor Yellow
} else {
  Write-Host ("  iPhone               : ipconfig ile IPv4 bulup http://<IP>:{0} ac" -f $Port) -ForegroundColor Yellow
}
Write-Host '  API                  : /api/leaderboard (Anti-Cheat Aktif)' -ForegroundColor Magenta
Write-Host '  Durdurmak icin Ctrl+C tusuna bas.' -ForegroundColor DarkGray
Write-Host '======================================================' -ForegroundColor Cyan
Write-Host ''

try {
  while ($true) {
    if (-not $listener.Pending()) {
      Start-Sleep -Milliseconds 25
      continue
    }

    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $stream.ReadTimeout = 4000
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8, $false, 2048, $true)
      $requestLine = $reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        $client.Close()
        continue
      }

      $contentLength = 0
      while ($true) {
        $line = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) { break }
        if ($line -match '^Content-Length:\s*(\d+)') {
          $contentLength = [int]$Matches[1]
        }
      }

      $parts = $requestLine.Split(' ')
      $method = if ($parts.Length -ge 1) { $parts[0].ToUpperInvariant() } else { 'GET' }
      $rawUrl = if ($parts.Length -ge 2) { $parts[1] } else { '/' }
      $urlSplit = $rawUrl -split '\?', 2
      $cleanPath = $urlSplit[0]
      $queryStr = if ($urlSplit.Length -ge 2) { $urlSplit[1] } else { '' }

      if ($method -eq 'OPTIONS') {
        Send-HttpResponse $stream 204 'No Content' 'text/plain' ([byte[]]@())
        continue
      }

      # -------- API: /api/leaderboard/reset --------
      if ($cleanPath -eq '/api/leaderboard/reset' -and $method -eq 'POST') {
        $bodyText = ''
        if ($contentLength -gt 0 -and $contentLength -lt 16384) {
          $buf = New-Object char[] $contentLength
          $readTotal = 0
          while ($readTotal -lt $contentLength) {
            $n = $reader.Read($buf, $readTotal, $contentLength - $readTotal)
            if ($n -le 0) { break }
            $readTotal += $n
          }
          $bodyText = New-Object string($buf, 0, $readTotal)
        }
        $parsed = $null
        try { $parsed = $bodyText | ConvertFrom-Json } catch {}
        $res = Reset-RoomByLeader $parsed
        if ($res.ok) {
          $leaderJson = (([string]$res.leader) | ConvertTo-Json -Compress)
          $respJson = '{"ok":true,"leader":' + $leaderJson + ',"resetEpoch":' + $res.resetEpoch + ',"entries":[]}'
          Send-HttpResponse $stream 200 'OK' 'application/json; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes($respJson))
        } else {
          $respJson = (@{ ok = $false; rejected = $true; reason = $res.reason } | ConvertTo-Json -Depth 4 -Compress)
          $stText = if ($res.status -eq 403) { 'Forbidden' } else { 'Bad Request' }
          Send-HttpResponse $stream $res.status $stText 'application/json; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes($respJson))
        }
        continue
      }

      # -------- API: /api/leaderboard --------
      if ($cleanPath -eq '/api/leaderboard') {
        if ($method -eq 'GET') {
          $seedParam = ''
          if ($queryStr -match '(?:^|&)seed=([^&]+)') {
            $seedParam = Normalize-Seed ([System.Uri]::UnescapeDataString($Matches[1]))
          }
          $store = Load-LeaderboardStore
          $room = if ($seedParam) { Get-RoomObject $store $seedParam } else { @{ leader = ''; resetEpoch = 1; entries = @() } }
          $seedJson = ($seedParam | ConvertTo-Json -Compress)
          $leaderJson = (([string]$room.leader) | ConvertTo-Json -Compress)
          $entriesJson = Build-EntriesJson @($room.entries)
          $respJson = '{"ok":true,"seed":' + $seedJson + ',"leader":' + $leaderJson + ',"resetEpoch":' + $room.resetEpoch + ',"entries":' + $entriesJson + '}'
          Send-HttpResponse $stream 200 'OK' 'application/json; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes($respJson))
          continue
        }

        if ($method -eq 'POST') {
          $bodyText = ''
          if ($contentLength -gt 0 -and $contentLength -lt 65536) {
            $buf = New-Object char[] $contentLength
            $readTotal = 0
            while ($readTotal -lt $contentLength) {
              $n = $reader.Read($buf, $readTotal, $contentLength - $readTotal)
              if ($n -le 0) { break }
              $readTotal += $n
            }
            $bodyText = New-Object string($buf, 0, $readTotal)
          }

          $parsed = $null
          try { $parsed = $bodyText | ConvertFrom-Json } catch {}
          $res = Verify-And-StoreSubmission $parsed
          if ($res.ok) {
            $leaderJson = (([string]$res.leader) | ConvertTo-Json -Compress)
            $entriesJson = Build-EntriesJson @($res.entries)
            $respJson = '{"ok":true,"leader":' + $leaderJson + ',"resetEpoch":' + $res.resetEpoch + ',"entries":' + $entriesJson + '}'
            Send-HttpResponse $stream 200 'OK' 'application/json; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes($respJson))
          } else {
            $respJson = (@{ ok = $false; rejected = $true; reason = $res.reason } | ConvertTo-Json -Depth 4 -Compress)
            $stText = if ($res.status -eq 403) { 'Forbidden' } else { 'Bad Request' }
            Send-HttpResponse $stream $res.status $stText 'application/json; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes($respJson))
          }
          continue
        }
      }

      # -------- Static File Serving --------
      if ($cleanPath -eq '/' -or [string]::IsNullOrEmpty($cleanPath)) {
        $cleanPath = '/index.html'
      }
      $relPath = [System.Uri]::UnescapeDataString($cleanPath.TrimStart('/')).Replace('/', '\')
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $wwwRoot $relPath))
      $rootFull = [System.IO.Path]::GetFullPath($wwwRoot)

      if ($fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
        $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        Send-HttpResponse $stream 200 'OK' $contentType $bytes
      } else {
        $notFound = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
        Send-HttpResponse $stream 404 'Not Found' 'text/plain' $notFound
      }
    } catch {
      # Ignore aborted client connections
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
