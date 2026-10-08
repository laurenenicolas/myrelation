<#
.SYNOPSIS
  Contrôle des banques de contenu des jeux de couple (content/jeux/*.json).

.DESCRIPTION
  Pour chaque banque : schéma (id, level, theme, weight, payload, en), limites
  de longueur propres à chaque jeu, doublons et quasi-doublons (normalisation
  accents / casse / ponctuation + similarité de Jaccard > 0,8 sur les mots),
  mots interdits (scripts/jeux-banned.txt), tirets longs, répartition par
  niveau et par thème comparée aux cibles (avertissement au-delà de +/- 10 %).
  Sort avec le code 1 en cas d'erreur (schéma, doublon, mot interdit).

.EXAMPLE
  .\scripts\jeux-check.ps1
  .\scripts\jeux-check.ps1 -Slug tu-preferes
#>
param(
  [string]$Slug = '',
  [double]$Jaccard = 0.8
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dir = Join-Path $root 'content\jeux'
$script:errors = 0
$script:warnings = 0
function Err($m) { $script:errors++; Write-Output "!!  $m" }
function Warn($m) { $script:warnings++; Write-Output "??  $m" }

$levels = @('leger', 'profond', 'coquin')
$themes = @('communication', 'attachement', 'langages', 'conflits', 'intimite', 'confiance', 'projet', 'fun')

# Règles par jeu : champs texte du payload avec [min, max] caractères, champs
# requis, cibles de répartition par niveau et minimum par dimension.
$rules = @{
  'tu-preferes' = @{
    text = @{ a = @(15, 110); b = @(15, 110); follow_up = @(20, 100) }
    required = @('a', 'b')
    targets = @{ leger = 150; profond = 100; coquin = 50 }
    minPerDim = 25
    dupKeys = @('a', 'b')
  }
  'tu-preferes-pour-toi' = @{
    text = @{ a = @(15, 110); b = @(15, 110); follow_up = @(20, 100) }
    required = @('a', 'b')
    targets = @{ leger = 50; profond = 35; coquin = 15 }
    minPerDim = 0
    dupKeys = @('a', 'b')
  }
  'qui-de-nous-deux' = @{
    text = @{ text = @(15, 90); follow_up = @(20, 110) }
    required = @('text')
    targets = @{ leger = 170; profond = 90; coquin = 40 }
    minPerDim = 20
    dupKeys = @('text')
  }
  'comme-ci-comme-ca' = @{
    text = @{ left = @(2, 40); right = @(2, 40) }
    required = @('left', 'right', 'category')
    targets = @{ leger = 160; profond = 60; coquin = 30 }
    minPerDim = 0
    dupKeys = @('left', 'right')
  }
  'devine-ma-reponse' = @{
    text = @{ question = @(20, 120); follow_up = @(20, 110) }
    required = @('question', 'options')
    targets = @{ leger = 120; profond = 90; coquin = 40 }
    minPerDim = 25
    dupKeys = @('question')
  }
  'bucket-list' = @{
    text = @{ text = @(15, 110) }
    required = @('text', 'horizon', 'kind')
    targets = @{ leger = 150; profond = 60; coquin = 40 }
    minPerDim = 0
    dupKeys = @('text')
  }
  'jamais-je-nai' = @{
    text = @{ text = @(15, 100); follow_up = @(20, 110) }
    required = @('text', 'scope')
    targets = @{ leger = 120; profond = 80; coquin = 50 }
    minPerDim = 0
    dupKeys = @('text')
  }
}

$banned = @()
$bannedFile = Join-Path $root 'scripts\jeux-banned.txt'
if (Test-Path $bannedFile) {
  $banned = Get-Content -LiteralPath $bannedFile -Encoding UTF8 | Where-Object { $_ -and -not $_.StartsWith('#') } | ForEach-Object { $_.Trim().ToLowerInvariant() } | Where-Object { $_ }
}

function Normalize([string]$s) {
  $t = $s.ToLowerInvariant()
  $t = $t.Normalize([Text.NormalizationForm]::FormD)
  $sb = New-Object Text.StringBuilder
  foreach ($ch in $t.ToCharArray()) {
    $cat = [Globalization.CharUnicodeInfo]::GetUnicodeCategory($ch)
    if ($cat -ne [Globalization.UnicodeCategory]::NonSpacingMark) { [void]$sb.Append($ch) }
  }
  $t = $sb.ToString()
  $t = $t -replace "[’']", ' '
  $t = $t -replace '[^a-z0-9 ]', ' '
  $t = $t -replace '\s+', ' '
  return $t.Trim()
}

$stop = @('le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et', 'ou', 'a', 'au', 'aux', 'en', 'que', 'qu', 'qui', 'on', 'je', 'tu', 'te', 'me', 'se', 'ne', 'pas', 'pour', 'dans', 'sur', 'avec', 'sans', 'tout', 'toute', 'tous', 'toutes', 'ce', 'cette', 'ces', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'notre', 'nos', 'son', 'sa', 'ses', 'l', 'd', 'n', 's', 'c', 'y', 'est', 'the', 'a', 'an', 'of', 'to', 'and', 'or', 'in', 'on', 'you', 'me', 'my', 'your', 'our', 'we', 'us', 'it', 'is', 'for', 'with', 'that', 'this')

function Words([string]$s) {
  $set = New-Object 'System.Collections.Generic.HashSet[string]'
  foreach ($w in (Normalize $s).Split(' ')) { if ($w.Length -gt 1 -and $stop -notcontains $w) { [void]$set.Add($w) } }
  return , $set
}

$files = Get-ChildItem -LiteralPath $dir -Filter '*.json' | Where-Object { -not $Slug -or $_.BaseName -eq $Slug }
if (-not $files) { Err "aucune banque trouvée dans $dir"; exit 1 }

foreach ($file in $files) {
  $name = $file.BaseName
  Write-Output ""
  Write-Output "=== $name ==="
  $raw = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
  if ($raw.Length -gt 0 -and [int]$raw[0] -eq 0xFEFF) { Err "$name : BOM UTF-8 en tête de fichier" }
  if ($raw.Contains([string][char]0x2014)) { Err "$name : tiret long (U+2014) présent" }
  try { $bank = $raw | ConvertFrom-Json } catch { Err "$name : JSON invalide ($($_.Exception.Message))"; continue }
  if ($bank.slug -ne $name) { Err "$name : slug '$($bank.slug)' différent du nom de fichier" }
  $r = $rules[$name]
  if (-not $r) { Warn "$name : pas de règles définies dans jeux-check.ps1 (schéma de base seulement)" }

  $items = @($bank.items)
  $ids = New-Object 'System.Collections.Generic.HashSet[string]'
  $seenNorm = @{}
  $wordSets = New-Object 'System.Collections.Generic.List[object]'
  $byLevel = @{ leger = 0; profond = 0; coquin = 0 }
  $byTheme = @{}
  foreach ($t in $themes) { $byTheme[$t] = 0 }

  foreach ($it in $items) {
    $id = [string]$it.id
    if (-not $id) { Err "$name : item sans id"; continue }
    if (-not $ids.Add($id)) { Err "$name : id en double $id" }
    if ($levels -notcontains $it.level) { Err "$name $id : level '$($it.level)' inconnu" } else { $byLevel[$it.level]++ }
    if ($themes -notcontains $it.theme) { Err "$name $id : theme '$($it.theme)' inconnu" } else { $byTheme[$it.theme]++ }
    if ($null -ne $it.weight -and $it.weight -ne 1 -and $it.weight -ne 2) { Err "$name $id : weight doit valoir 1 ou 2" }
    if (-not $it.payload) { Err "$name $id : payload manquant"; continue }
    $p = $it.payload
    if ($r) {
      foreach ($k in $r.required) {
        if ($null -eq $p.$k -or ([string]$p.$k) -eq '') { Err "$name $id : champ '$k' manquant" }
      }
      foreach ($k in $r.text.Keys) {
        $v = $p.$k
        if ($null -ne $v -and $v -ne '') {
          $lim = $r.text[$k]
          $len = ([string]$v).Length
          if ($len -lt $lim[0] -or $len -gt $lim[1]) { Err "$name $id : '$k' fait $len caractères (attendu $($lim[0]) à $($lim[1]))" }
        }
      }
      if ($name -eq 'devine-ma-reponse') {
        $opts = @($p.options)
        if ($opts.Count -ne 4) { Err "$name $id : il faut exactement 4 options" }
        $uniq = @($opts | ForEach-Object { Normalize $_ } | Select-Object -Unique)
        if ($uniq.Count -ne $opts.Count) { Err "$name $id : deux options identiques" }
        foreach ($o in $opts) { if ($o.Length -lt 5 -or $o.Length -gt 60) { Err "$name $id : option de $($o.Length) caractères (attendu 5 à 60)" } }
      }
    }
    # Version anglaise : mêmes clés texte que le payload.
    if ($null -eq $it.en) { Err "$name $id : traduction 'en' manquante" }
    else {
      foreach ($k in $p.PSObject.Properties.Name) {
        $v = $p.$k
        if ($v -is [string] -and $v.Length -gt 12 -and $null -eq $it.en.$k) { Err "$name $id : 'en.$k' manquant" }
      }
    }
    # Mots interdits (FR + EN).
    $texts = @()
    foreach ($k in $p.PSObject.Properties.Name) { if ($p.$k -is [string]) { $texts += $p.$k } elseif ($p.$k -is [array]) { $texts += @($p.$k | Where-Object { $_ -is [string] }) } }
    if ($it.en) { foreach ($k in $it.en.PSObject.Properties.Name) { if ($it.en.$k -is [string]) { $texts += $it.en.$k } elseif ($it.en.$k -is [array]) { $texts += @($it.en.$k | Where-Object { $_ -is [string] }) } } }
    foreach ($tx in $texts) {
      if ($tx.Contains([string][char]0x2014)) { Err "$name $id : tiret long dans le texte" }
      $low = ' ' + ((Normalize $tx)) + ' '
      foreach ($b in $banned) {
        $nb = Normalize $b
        if ($nb -and $low.Contains(" $nb ")) { Err "$name $id : mot interdit « $b »" }
      }
    }
    # Doublons exacts (sur les champs clés, FR) et jeu de mots pour Jaccard.
    $dupKeys = if ($r) { $r.dupKeys } else { @($p.PSObject.Properties.Name | Where-Object { $p.$_ -is [string] }) }
    $keyText = ($dupKeys | ForEach-Object { [string]$p.$_ }) -join ' | '
    $norm = Normalize $keyText
    if ($seenNorm.ContainsKey($norm)) { Err "$name $id : doublon exact de $($seenNorm[$norm])" } else { $seenNorm[$norm] = $id }
    $wordSets.Add(@{ id = $id; words = (Words $keyText) })
  }

  # Quasi-doublons : Jaccard sur les mots (hors mots vides).
  $n = $wordSets.Count
  for ($i = 0; $i -lt $n; $i++) {
    $wi = $wordSets[$i].words
    if ($wi.Count -lt 3) { continue }
    for ($j = $i + 1; $j -lt $n; $j++) {
      $wj = $wordSets[$j].words
      if ($wj.Count -lt 3) { continue }
      $inter = 0
      foreach ($w in $wi) { if ($wj.Contains($w)) { $inter++ } }
      if ($inter -eq 0) { continue }
      $union = $wi.Count + $wj.Count - $inter
      $jac = $inter / $union
      if ($jac -gt $Jaccard) { Err "$name : quasi-doublon $($wordSets[$i].id) / $($wordSets[$j].id) (Jaccard $([math]::Round($jac, 2)))" }
    }
  }

  # Répartition.
  Write-Output ("items : {0}" -f $items.Count)
  Write-Output ("niveaux : leger {0} · profond {1} · coquin {2}" -f $byLevel.leger, $byLevel.profond, $byLevel.coquin)
  Write-Output ("themes  : " + (($themes | ForEach-Object { "$_ $($byTheme[$_])" }) -join ' · '))
  if ($r) {
    foreach ($lv in $r.targets.Keys) {
      $target = $r.targets[$lv]
      if ($target -gt 0) {
        $got = $byLevel[$lv]
        if ([math]::Abs($got - $target) -gt [math]::Ceiling($target * 0.1)) { Warn "$name : niveau $lv = $got, cible $target (hors +/- 10 %)" }
      }
    }
    if ($r.minPerDim -gt 0) {
      foreach ($t in $themes) {
        if ($t -ne 'fun' -and $byTheme[$t] -lt $r.minPerDim) { Warn "$name : thème $t = $($byTheme[$t]), minimum $($r.minPerDim)" }
      }
    }
  }
}

Write-Output ""
Write-Output ("Résultat : {0} erreur(s), {1} avertissement(s)" -f $script:errors, $script:warnings)
if ($script:errors -gt 0) { exit 1 }
exit 0
