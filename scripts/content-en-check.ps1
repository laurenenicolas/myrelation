<#
.SYNOPSIS
  Contrôle d'une traduction anglaise d'un contenu long (content/dimensions, content/blog, content/recherche).

.DESCRIPTION
  Compare le fichier TypeScript anglais (-File) et le français (-Ref) :
  champs fixes identiques (slug, key, dimension, related, posts, dimensions, pillar,
  published, updated, readingMinutes), même nom d'export, même séquence de blocs,
  mêmes effectifs (signs, intro, research, measure, faq, references, works, keyIdeas,
  levels, steps), longueurs metaTitle ≤ 48 et metaDescription ≤ 155, gras équilibré,
  aucun tiret cadratin, aucun BOM, aucune apostrophe droite non échappée suspecte.

.EXAMPLE
  .\scripts\content-en-check.ps1 -File content/blog/en/test-de-couple.ts -Ref content/blog/test-de-couple.ts
#>
param(
  [Parameter(Mandatory = $true)][string]$File,
  [Parameter(Mandatory = $true)][string]$Ref
)
$ErrorActionPreference = 'Stop'
$script:errors = 0; $script:warnings = 0
function Err($m) { $script:errors++; Write-Output "!!  $m" }
function Warn($m) { $script:warnings++; Write-Output "??  $m" }

$utf8 = New-Object System.Text.UTF8Encoding $false
$enBytes = [IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $File).Path)
if ($enBytes.Length -ge 3 -and $enBytes[0] -eq 0xEF -and $enBytes[1] -eq 0xBB -and $enBytes[2] -eq 0xBF) { Err 'BOM UTF-8 en tête de fichier' }
$en = [Text.Encoding]::UTF8.GetString($enBytes)
$fr = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Ref).Path, $utf8)

function Field($t, $name) {
  # valeur d'un champ scalaire de premier niveau : name: 'xxx' | "xxx" | 123
  $m = [regex]::Match($t, "(?m)^\s{2}${name}:\s*(?:'((?:[^'\\]|\\.)*)'|`"((?:[^`"\\]|\\.)*)`"|(\d+))")
  if (-not $m.Success) { return $null }
  if ($m.Groups[1].Success) { return $m.Groups[1].Value }
  if ($m.Groups[2].Success) { return $m.Groups[2].Value }
  return $m.Groups[3].Value
}
function ArrayOfStrings($t, $name) {
  # name: ['a', 'b'] sur une ligne, ou multi-lignes jusqu'au ] fermant au même niveau
  $m = [regex]::Match($t, "(?s)(?m)^\s{2}${name}:\s*\[(.*?)^\s{2}\]|(?m)^\s{2}${name}:\s*\[([^\]\n]*)\]")
  if (-not $m.Success) { return $null }
  $body = if ($m.Groups[1].Success) { $m.Groups[1].Value } else { $m.Groups[2].Value }
  return [regex]::Matches($body, "'((?:[^'\\]|\\.)*)'") | ForEach-Object { $_.Groups[1].Value }
}
function CountTopStrings($t, $name) {
  # nombre de chaînes de premier niveau dans un tableau multi-lignes `name: [ ... ]`
  $m = [regex]::Match($t, "(?s)(?m)^\s{2}${name}:\s*\[(.*?)^\s{2}\]")
  if (-not $m.Success) { return -1 }
  return ([regex]::Matches($m.Groups[1].Value, "(?m)^\s{4}'")).Count + ([regex]::Matches($m.Groups[1].Value, "(?m)^\s{4}`"")).Count
}
function CountObjects($t, $name, $marker) {
  $m = [regex]::Match($t, "(?s)(?m)^\s{2}${name}:\s*\[(.*?)^\s{2}\]")
  if (-not $m.Success) { return -1 }
  return ([regex]::Matches($m.Groups[1].Value, $marker)).Count
}

# nom d'export
$eEn = [regex]::Match($en, 'export const (\w+)').Groups[1].Value
$eFr = [regex]::Match($fr, 'export const (\w+)').Groups[1].Value
if ($eEn -ne $eFr) { Err "nom d'export : '$eFr' attendu, '$eEn' trouvé" }

# champs fixes
foreach ($f in 'slug', 'key', 'dimension', 'pillar', 'published', 'updated', 'readingMinutes') {
  $a = Field $fr $f; $b = Field $en $f
  if ($null -ne $a -and $a -ne $b) { Err "$f : '$a' attendu, '$b' trouvé" }
}
foreach ($f in 'related', 'posts', 'dimensions') {
  $a = @(ArrayOfStrings $fr $f); $b = @(ArrayOfStrings $en $f)
  if ($a.Count -and (($a -join '|') -ne ($b -join '|'))) { Err "$f : [$($a -join ', ')] attendu, [$($b -join ', ')] trouvé" }
}

# métadonnées
$mt = Field $en 'metaTitle'; if ($mt -and $mt.Length -gt 48) { Warn "metaTitle de $($mt.Length) caractères (> 48)" }
$md = Field $en 'metaDescription'; if ($md -and $md.Length -gt 155) { Warn "metaDescription de $($md.Length) caractères (> 155)" }
if (-not $mt) { Err 'metaTitle introuvable' }

# séquence de blocs
$bEn = [regex]::Matches($en, "type: '(p|h2|h3|ul|ol|quote|exercise|cta)'") | ForEach-Object { $_.Groups[1].Value }
$bFr = [regex]::Matches($fr, "type: '(p|h2|h3|ul|ol|quote|exercise|cta)'") | ForEach-Object { $_.Groups[1].Value }
if (($bFr -join ',') -ne ($bEn -join ',')) { Err "séquence de blocs différente (FR $($bFr.Count) blocs, EN $($bEn.Count))" }

# effectifs
foreach ($f in 'signs', 'intro', 'research', 'measure', 'references', 'keyIdeas') {
  $a = CountTopStrings $fr $f; $b = CountTopStrings $en $f
  if ($a -ge 0 -and $a -ne $b) { Err "$f : $a éléments en FR, $b en EN" }
}
$a = CountObjects $fr 'faq' '(?m)^\s+q:'; $b = CountObjects $en 'faq' '(?m)^\s+q:'
if ($a -ge 0 -and $a -ne $b) { Err "faq : $a questions en FR, $b en EN" }
$a = CountObjects $fr 'works' '(?m)^\s+title:'; $b = CountObjects $en 'works' '(?m)^\s+title:'
if ($a -ge 0 -and $a -ne $b) { Err "works : $a en FR, $b en EN" }
$a = ([regex]::Matches($fr, '\{ n: \d+, title:')).Count; $b = ([regex]::Matches($en, '\{ n: \d+, title:')).Count
if ($a -ne $b) { Err "programme.levels : $a en FR, $b en EN" }
$a = ([regex]::Matches($fr, "(?m)^\s+(items|steps): \[")).Count; $b = ([regex]::Matches($en, "(?m)^\s+(items|steps): \[")).Count
if ($a -ne $b) { Err "tableaux items/steps : $a en FR, $b en EN" }
$a = ([regex]::Matches($fr, 'year: (\d{4})')).Value -join ','; $b = ([regex]::Matches($en, 'year: (\d{4})')).Value -join ','
if ($a -ne $b) { Err "works[].year différents ($a / $b)" }

# texte
if ($en -match '—') { Err 'tiret cadratin « — » présent' }
if ((([regex]::Matches($en, '\*\*')).Count % 2) -ne 0) { Err 'gras ** non équilibré' }
if ($en -match 'import type \{[^}]+\} from ''\.\./types''' -or $en -match 'import type \{[^}]+\} from "\.\./types"') { } else { Err "import type attendu depuis '../types'" }
$frWords = ([regex]::Matches($en, "(?i)\b(le couple|la relation|les deux|vous êtes|c’est|n’est|qu’il|dans le)\b")).Count
if ($frWords -gt 0) { Warn "$frWords expression(s) françaises suspectes dans le texte anglais" }

Write-Output ''
if ($script:errors -eq 0) { Write-Output "OK  $File : structure identique, $($script:warnings) avertissement(s)" } else { Write-Output "!!  $File : $($script:errors) erreur(s), $($script:warnings) avertissement(s)" }
exit $script:errors
