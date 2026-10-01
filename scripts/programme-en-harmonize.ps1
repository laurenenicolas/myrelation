<#
.SYNOPSIS
  Harmonisation des 70 niveaux anglais du programme (content/en/<dim>/niveau-N.json).

.DESCRIPTION
  1. Termes : « red thread » / « through-line » → « running thread » ; « soft start-up » → « soft startup ».
  2. Garde-fou : la phrase « Violence is not a conflict. » n'est gardée que là où le
     français dit « la violence n'est pas un conflit » (même nombre d'occurrences) ;
     les ajouts des traducteurs sont retirés (la phrase 3919/17 reste).
  3. Rapporte les fichiers modifiés. À relancer programme-check.ps1 ensuite.
#>
param([switch]$WhatIf)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$enDir = Join-Path $root 'app\[locale]\programme\content\en'
$frDir = Join-Path $root 'app\[locale]\programme\content'
$utf8 = New-Object System.Text.UTF8Encoding $false

foreach ($f in Get-ChildItem -LiteralPath $enDir -Recurse -Filter '*.json') {
  $dim = $f.Directory.Name
  $frPath = Join-Path (Join-Path $frDir $dim) $f.Name
  $en = [IO.File]::ReadAllText($f.FullName, $utf8)
  $fr = [IO.File]::ReadAllText($frPath, $utf8)
  $orig = $en
  $notes = @()

  # 1. termes
  $n = ([regex]::Matches($en, '(?i)red thread|through-line')).Count
  if ($n) {
    $en = [regex]::Replace($en, 'Red thread', 'Running thread')
    $en = [regex]::Replace($en, 'red thread', 'running thread')
    $en = [regex]::Replace($en, 'Through-line', 'Running thread')
    $en = [regex]::Replace($en, 'through-line', 'running thread')
    $notes += "fil rouge x$n"
  }
  $n = ([regex]::Matches($en, '(?i)soft start-up')).Count
  if ($n) { $en = [regex]::Replace($en, '(?i)soft start-up', { param($m) if ($m.Value[0] -ceq 'S') { 'Soft startup' } else { 'soft startup' } }); $notes += "start-up x$n" }

  # 2. garde-fou ajouté
  $frV = ([regex]::Matches($fr, "(?i)violence n['’]est pas un conflit")).Count
  $enV = ([regex]::Matches($en, '(?i)violence is not a conflict')).Count
  if ($enV -gt $frV) {
    # retire d'abord les ajouts collés devant la phrase 3919 (forme « Violence is not a conflict. In France… »)
    $before = $en
    $en = [regex]::Replace($en, '(\*\*)?Violence is not a conflict\.(\*\*)? (?=In France, call 3919)', '')
    $enV2 = ([regex]::Matches($en, '(?i)violence is not a conflict')).Count
    if ($enV2 -gt $frV) { $notes += "ATTENTION garde-fou : FR=$frV EN=$enV2 (reste à traiter à la main)" } else { $notes += "garde-fou ajouté retiré x$($enV - $enV2)" }
  }

  if ($en -ne $orig) {
    if (-not $WhatIf) { [IO.File]::WriteAllText($f.FullName, $en, $utf8) }
    Write-Output ("{0}/{1} : {2}" -f $dim, $f.Name, ($notes -join ' ; '))
  } elseif ($notes.Count) {
    Write-Output ("{0}/{1} : {2}" -f $dim, $f.Name, ($notes -join ' ; '))
  }
}
Write-Output 'Terminé.'
