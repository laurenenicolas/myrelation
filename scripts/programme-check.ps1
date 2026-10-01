<#
.SYNOPSIS
  Contrôle d'une réécriture de niveau du programme (content/<dim>/niveau-N.json).

.DESCRIPTION
  Compare la version de référence (par défaut : HEAD dans git) et la version
  de travail. Seuls les TEXTES peuvent changer. Tout le reste doit être
  identique : clés, ordre, identifiants, types, index de bonnes réponses,
  catégories, paires, ordre correct, stocke, seuil, numéros, phase.
  Vérifie aussi : marqueurs ⟨fém|masc⟩ et «p» conservés quand ils existaient,
  gras ** équilibré, aucun nom d'auteur dans les champs visibles,
  résumés de fiche courts (<= 80 mots), JSON valide.

.EXAMPLE
  .\scripts\programme-check.ps1 -File app/programme/content/communication/niveau-1.json
  .\scripts\programme-check.ps1 -File ... -Ref chemin/vers/ancien.json
#>
param(
  [Parameter(Mandatory = $true)][string]$File,
  [string]$Ref = '',
  [int]$MaxResumeWords = 80,
  # Désactive le contrôle des noms d'auteurs (utile pour comparer des fichiers
  # de traduction dont les métadonnées citent des chercheurs, ex. quiz.json).
  [switch]$NoAuthorCheck,
  # Langue du fichier contrôlé : en anglais, les noms d'auteurs qui sont aussi
  # des mots courants (Real, Clear, Overall, Brown…) sont retirés de la liste.
  [string]$Lang = 'fr'
)

$ErrorActionPreference = 'Stop'
$script:errors = 0
$script:warnings = 0
function Err($m) { $script:errors++; Write-Output "!!  $m" }
function Warn($m) { $script:warnings++; Write-Output "??  $m" }

$new = Get-Content -LiteralPath $File -Raw -Encoding UTF8
if ($Ref) { $old = Get-Content -LiteralPath $Ref -Raw -Encoding UTF8 }
else {
  $rel = (Resolve-Path -LiteralPath $File).Path.Replace((git rev-parse --show-toplevel).Replace('/', '\') + '\', '').Replace('\', '/')
  $old = (git show "HEAD:$rel" | Out-String)
}

try { $o = $old | ConvertFrom-Json } catch { Err "référence : JSON invalide ($($_.Exception.Message))"; exit 1 }
try { $n = $new | ConvertFrom-Json } catch { Err "nouveau : JSON invalide ($($_.Exception.Message))"; exit 1 }

# Champs qui ne sont JAMAIS du texte affiché (identifiants, clés de scoring,
# réglages) : ils doivent rester identiques entre les deux fichiers. La liste
# couvre les JSON du programme (niveau-N.json) et ceux du test (quiz.json,
# profiles.json).
$fixedKeys = @('id', 'exerciceId', 'dimension', 'phase', 'type', 'key', 'store_as', 'trigger', 'insert_after', 'scoring', 'scoring_dimension', 'scoring_method', 'scoring_logic', 'ecr_axis', 'cavalier', 'attachment', 'cycle', 'pattern', 'weight', 'color_ref', 'picker_style', 'computed', 'branching_logic', 'icon', 'color_primary', 'compatibility_top_3', 'compatibility_difficult', 'version', 'language', 'country')
$hiddenKeys = @('source', 'sources')
$ambiguousEn = @('Real', 'Clear', 'Cloud', 'Brown', 'Overall', 'Gable', 'Fisher', 'Holmes', 'Murray', 'Simpson', 'Stanley', 'Weiss', 'Katz', 'Lambert', 'Heller', 'Levine', 'Rogers', 'Townsend', 'Reis', 'Ryan', 'Aron', 'Doss', 'Beavin', 'Jackson')
$authors = @('Gottman', 'Levenson', 'Bandura', 'Dweck', 'Watzlawick', 'Beavin', 'Jackson', 'Rogers', 'Farson', 'Gilovich', 'Savitsky', 'Medvec', 'Bowlby', 'Ainsworth', 'Hazan', 'Shaver', 'Fraley', 'Chapman', 'Perel', 'Sue Johnson', 'Bodenmann', 'Rosenberg', 'Sternberg', 'Basson', 'Nagoski', 'Aron', 'Amato', 'Waite', 'Stanley', 'Markman', 'Notarius', 'Brown', 'Carrère', 'Buehlman', 'Katz', 'Weiss', 'Bowen', 'Schnarch', 'Fisher', 'Hatfield', 'Gable', 'Reis', 'Seligman', 'Fredrickson', 'Deci', 'Ryan', 'Kahneman', 'Tversky', 'Baumeister', 'Duhigg', 'Clear', 'Feeney', 'Mikulincer', 'Bartholomew', 'Coan', 'Porges', 'Siegel', 'Levine', 'Heller', 'Kabat-Zinn', 'Neff', 'Gilbert', 'Emmons', 'McCullough', 'Algoe', 'Lambert', 'Finkel', 'Rusbult', 'Murray', 'Holmes', 'Simpson', 'Overall', 'Karney', 'Bradbury', 'Christensen', 'Jacobson', 'Doss', 'Hendrix', 'Tatkin', 'Real', 'Lerner', 'Cloud', 'Townsend', 'Brené')

if ($Lang -eq 'en') { $authors = @($authors | Where-Object { $ambiguousEn -notcontains $_ }) }

function Walk($a, $b, $path) {
  if ($null -eq $a -and $null -eq $b) { return }
  if (($null -eq $a) -ne ($null -eq $b)) { Err "$path : présent d'un seul côté"; return }
  $ta = $a.GetType().Name; $tb = $b.GetType().Name
  if ($a -is [System.Array] -or $b -is [System.Array]) {
    if (-not ($a -is [System.Array] -and $b -is [System.Array])) { Err "$path : tableau d'un seul côté"; return }
    if ($a.Count -ne $b.Count) { Err "$path : $($a.Count) éléments avant, $($b.Count) après"; return }
    for ($i = 0; $i -lt $a.Count; $i++) { Walk $a[$i] $b[$i] "$path[$i]" }
    return
  }
  if ($a -is [System.Management.Automation.PSCustomObject] -or $b -is [System.Management.Automation.PSCustomObject]) {
    if (-not ($a -is [System.Management.Automation.PSCustomObject] -and $b -is [System.Management.Automation.PSCustomObject])) { Err "$path : objet d'un seul côté"; return }
    $ka = @($a.PSObject.Properties.Name); $kb = @($b.PSObject.Properties.Name)
    if (($ka -join '|') -ne ($kb -join '|')) { Err "$path : clés différentes (avant: $($ka -join ','); après: $($kb -join ','))"; return }
    foreach ($k in $ka) { Walk $a.$k $b.$k "$path.$k" }
    return
  }
  # feuille
  $key = ($path -split '\.')[-1] -replace '\[\d+\]$', ''
  if ($a -is [string]) {
    if (-not ($b -is [string])) { Err "$path : chaîne remplacée par $tb"; return }
    if ($fixedKeys -contains $key) { if ($a -ne $b) { Err "$path : champ fixe modifié ('$a' → '$b')" }; return }
    if ($hiddenKeys -contains $key) { return }
    if ($a -match '⟨' -and $b -notmatch '⟨') { Warn "$path : marqueur ⟨fém|masc⟩ retiré (vérifier que la phrase n'a plus besoin d'accord)" }
    if ($a -match '«p»' -and $b -notmatch '«p»') { Warn "$path : «p» disparu" }
    if ($b -match '⟨[^⟩]*⟨' -or ($b -match '⟨' -and $b -notmatch '⟨[^⟨⟩|]*\|[^⟨⟩|]*⟩')) { Err "$path : marqueur ⟨a|b⟩ mal formé" }
    if ((([regex]::Matches($b, '\*\*')).Count % 2) -ne 0) { Err "$path : gras ** non fermé" }
    if (-not $NoAuthorCheck) { foreach ($au in $authors) { if ($b -cmatch "(?<![\p{L}])$([regex]::Escape($au))(?![\p{L}])") { Err "$path : nom d'auteur visible « $au »" } } }
    if ($key -eq 'resume') {
      $w = ($b -split '\s+' | Where-Object { $_ -match '\w' }).Count
      if ($w -gt $MaxResumeWords) { Warn "$path : résumé de $w mots (> $MaxResumeWords)" }
      if ($b -notmatch '\*\*') { Warn "$path : résumé sans aucun gras" }
    }
    if ($b.Trim().Length -eq 0) { Err "$path : texte vide" }
    return
  }
  # nombre, booléen
  if ("$a" -ne "$b") { Err "$path : valeur modifiée ($a → $b)" }
}

Walk $o $n '$'

# Contrôle de cohérence interne : messageValidation vs fin de fiche S5 si special fin_dimension
if ($n.special -and $n.special.type -eq 'fin_dimension') { Write-Output "    (niveau 10 : vérifier à la main que la phrase de clôture est identique en fiche S5 et messageValidation)" }

Write-Output ""
if ($script:errors -eq 0) { Write-Output "OK  $File : structure identique, $($script:warnings) avertissement(s)" } else { Write-Output "!!  $File : $($script:errors) erreur(s), $($script:warnings) avertissement(s)" }
exit $script:errors
