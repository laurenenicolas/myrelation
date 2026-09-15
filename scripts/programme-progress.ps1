<#
.SYNOPSIS
  Mesure l'avancement réel de la réécriture des niveaux du programme.

.DESCRIPTION
  Compare chaque niveau à sa version de référence (baseline git) en comparant
  les CHAMPS DE TEXTE VISIBLES un par un, pas les lignes du fichier (un
  paragraphe entier tient sur une seule ligne JSON, donc le nombre de lignes
  modifiées ne veut rien dire).

  Pour chaque niveau : pourcentage de champs de texte réécrits, nombre de
  résumés encore trop longs, noms d'auteurs encore visibles, tirets longs.

.EXAMPLE
  .\scripts\programme-progress.ps1
  .\scripts\programme-progress.ps1 -Baseline 4523179
#>
param(
  [string]$Baseline = '4523179',
  [int]$MaxResumeWords = 80
)

$ErrorActionPreference = 'Stop'
$root = (git rev-parse --show-toplevel).Trim()

$authors = @('Gottman', 'Levenson', 'Bandura', 'Dweck', 'Watzlawick', 'Beavin', 'Jackson', 'Rogers', 'Farson', 'Gilovich', 'Savitsky', 'Medvec', 'Bowlby', 'Ainsworth', 'Hazan', 'Shaver', 'Fraley', 'Chapman', 'Perel', 'Bodenmann', 'Rosenberg', 'Sternberg', 'Basson', 'Nagoski', 'Aron', 'Amato', 'Waite', 'Stanley', 'Markman', 'Bowen', 'Schnarch', 'Hatfield', 'Gable', 'Reis', 'Fredrickson', 'Baumeister', 'Feeney', 'Mikulincer', 'Bartholomew', 'Coan', 'Porges', 'Siegel', 'Neff', 'Emmons', 'Algoe', 'Finkel', 'Rusbult', 'Karney', 'Bradbury', 'Christensen', 'Jacobson', 'Hendrix', 'Tatkin', 'Krishnamurti')

# Champs de texte affichés à l'utilisateur (on ignore source/sources, jamais affichés)
$textKeys = @('titre', 'rappelsTitre', 'resume', 'contenu', 'question', 'affirmation',
  'consigne', 'contexte', 'kicker', 'feedback', 'feedbackCommun', 'texte', 'label',
  'declencheur', 'action', 'variante', 'varianteBis', 'varianteLabel', 'varianteBisLabel',
  'etiquette', 'placeholder', 'repli', 'messageValidation', 'messageEchec', 'aDemain',
  'sousTitre', 'titreDiplome', 'statsDiplome', 'derniereLigne')

function Get-Texts($node, $path, $acc) {
  if ($null -eq $node) { return }
  if ($node -is [System.Array]) {
    for ($i = 0; $i -lt $node.Count; $i++) { Get-Texts $node[$i] "$path[$i]" $acc }
    return
  }
  if ($node -is [System.Management.Automation.PSCustomObject]) {
    foreach ($p in $node.PSObject.Properties) {
      if ($p.Name -in @('source', 'sources')) { continue }
      Get-Texts $p.Value "$path.$($p.Name)" $acc
    }
    return
  }
  if ($node -is [string]) {
    $key = ($path -split '\.')[-1] -replace '\[\d+\]$', ''
    # options / items / gauche / droite sont des tableaux de chaînes : le
    # nom de clé est dans le chemin parent, on les prend aussi.
    $parent = ($path -split '\.')[-1]
    if ($textKeys -contains $key -or $path -match '\.(options|items|gauche|droite)\[' ) {
      $acc[$path] = $node
    }
  }
}

$rows = @()
foreach ($dir in (Get-ChildItem "$root/app/programme/content" -Directory | Sort-Object Name)) {
  foreach ($n in 1..10) {
    $rel = "app/programme/content/$($dir.Name)/niveau-$n.json"
    $full = Join-Path $root $rel
    if (-not (Test-Path $full)) { continue }

    $newJson = Get-Content $full -Raw -Encoding UTF8 | ConvertFrom-Json
    $oldRaw = git show "${Baseline}:$rel" 2>$null | Out-String
    if (-not $oldRaw.Trim()) { continue }
    $oldJson = $oldRaw | ConvertFrom-Json

    $newT = @{}; Get-Texts $newJson '$' $newT
    $oldT = @{}; Get-Texts $oldJson '$' $oldT

    $common = $newT.Keys | Where-Object { $oldT.ContainsKey($_) }
    $changed = ($common | Where-Object { $newT[$_] -ne $oldT[$_] }).Count
    $total = $common.Count
    $pct = if ($total) { [math]::Round(100 * $changed / $total) } else { 0 }

    # Contrôles de conformité sur la version actuelle
    $longResumes = 0; $authorHits = 0; $dashes = 0
    foreach ($k in $newT.Keys) {
      $v = $newT[$k]
      if ($k -match '\.resume$') {
        $w = ($v -split '\s+' | Where-Object { $_ -match '\w' }).Count
        if ($w -gt $MaxResumeWords) { $longResumes++ }
      }
      if ($v -match '—') { $dashes++ }
      foreach ($a in $authors) {
        if ($v -cmatch "(?<![\p{L}])$([regex]::Escape($a))(?![\p{L}])") { $authorHits++; break }
      }
    }

    $rows += [pscustomobject]@{
      Niveau   = "$($dir.Name)/$n"
      Champs   = $total
      Reecrits = $changed
      Pct      = $pct
      Resumes  = $longResumes
      Auteurs  = $authorHits
      Tirets   = $dashes
    }
  }
}

$rows | Format-Table -AutoSize

# Critère : un niveau NON traité garde ses 5 resumes trop longs. Un niveau
# traité en a 0, sans nom d'auteur ni tiret long. Le pourcentage de champs
# réécrits n'est PAS un critère (la plupart des champs sont des options
# courtes qui ne changent jamais : un niveau bien réécrit tourne à 15-32 %).
$done = @($rows | Where-Object { $_.Resumes -eq 0 -and $_.Auteurs -eq 0 -and $_.Tirets -eq 0 })
$partial = @($rows | Where-Object { $_.Resumes -gt 0 -and $_.Resumes -lt 5 })
$todo = @($rows | Where-Object { $_.Resumes -ge 5 -or (($_.Auteurs -gt 0 -or $_.Tirets -gt 0) -and $_.Resumes -eq 0) })

Write-Output ""
Write-Output "TERMINES ($($done.Count)/$($rows.Count)) : $(($done | ForEach-Object { $_.Niveau }) -join ', ')"
Write-Output ""
Write-Output "PARTIELS ($($partial.Count)) : $(($partial | ForEach-Object { "$($_.Niveau)=$($_.Pct)%" }) -join ', ')"
Write-Output ""
Write-Output "A FAIRE ($($todo.Count)) : $(($todo | ForEach-Object { $_.Niveau }) -join ', ')"
