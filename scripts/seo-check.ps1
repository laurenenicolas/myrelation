<#
.SYNOPSIS
  Audit SEO express de MyLoveLab, à lancer après chaque déploiement.

.DESCRIPTION
  Pour chaque page publique : code HTTP et redirection, title (longueur),
  meta description (longueur), canonical, robots, nombre de h1, mots servis
  dans le HTML (avant JavaScript), blocs JSON-LD, images sans alt, scripts et
  polices externes. Vérifie aussi robots.txt, sitemap.xml et les doublons de
  title. Aucune dépendance : PowerShell 5.1 suffit.

.EXAMPLE
  .\scripts\seo-check.ps1
  .\scripts\seo-check.ps1 -Base https://myrelation-git-ma-branche-laurenenicolas-projects.vercel.app
#>
param(
  # Hôte à auditer (prod ou preview Vercel).
  [string]$Base = 'https://www.mylovelab.fr',
  # Hôte canonique attendu dans les balises canonical et le sitemap (toujours la prod).
  [string]$Canonical = 'https://www.mylovelab.fr',
  [string[]]$Pages = @('/', '/test', '/programme', '/methode', '/a-propos', '/dimensions', '/dimensions/communication', '/dimensions/conflits', '/dimensions/attachement', '/dimensions/langages-de-l-amour', '/dimensions/intimite', '/dimensions/confiance', '/dimensions/projet-commun', '/blog', '/blog/test-de-couple-a-quoi-ca-sert', '/blog/couple-anxieux-evitant', '/blog/on-se-dispute-tout-le-temps', '/blog/exercices-therapie-de-couple-maison', '/blog/baisse-de-desir-couple', '/blog/style-d-attachement-les-4-styles', '/blog/langage-de-l-amour-de-son-partenaire', '/blog/therapie-de-couple-prix-duree', '/blog/on-ne-se-parle-plus-dans-le-couple', '/blog/reconstruire-la-confiance-apres-une-trahison', '/blog/pas-les-memes-projets-de-vie', '/blog/application-couple-comparatif', '/blog/mon-couple-va-mal-que-faire', '/blog/est-ce-que-mon-couple-va-durer', '/blog/sauver-son-couple-ou-partir', '/relation-toxique', '/therapie-de-couple-en-ligne', '/podcasts', '/cgu', '/contact', '/mentions-legales', '/politique-confidentialite', '/test/portrait/secure_builder')
)

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Base = $Base.TrimEnd('/')
$Canonical = $Canonical.TrimEnd('/')

function Get-Raw($url) {
  $req = [System.Net.HttpWebRequest]::Create($url)
  $req.AllowAutoRedirect = $false
  # UA navigateur classique : un faux Googlebot depuis une IP non-Google peut
  # déclencher la protection anti-bot de Vercel (403).
  $req.UserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36 mylovelab-seo-check'
  $req.Headers['Cache-Control'] = 'no-cache'
  $req.Timeout = 30000
  try { $resp = $req.GetResponse() } catch [System.Net.WebException] {
    $resp = $_.Exception.Response
    if (-not $resp) { return [pscustomobject]@{ code = -1; location = $_.Exception.Message; body = '' } }
  }
  $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
  $body = $sr.ReadToEnd(); $sr.Close()
  [pscustomobject]@{ code = [int]$resp.StatusCode; location = $resp.Headers['Location']; body = $body }
}

function Flag($ok, $label) { if ($ok) { "OK  $label" } else { "!!  $label" } }

Write-Output "`n=== Audit SEO $Base — $(Get-Date -Format 'yyyy-MM-dd HH:mm') ===`n"

# --- Redirections de base (apex uniquement en prod) ---
if ($Base -match '://www\.') {
  $apex = Get-Raw ($Base -replace '://www\.', '://')
  Write-Output(Flag ($apex.code -eq 308) "apex → www : $($apex.code) $($apex.location)  (attendu 308)")
}
$legacy = Get-Raw "$Base/landing.html"
Write-Output(Flag ($legacy.code -eq 308 -and $legacy.location -eq '/') "/landing.html → / : $($legacy.code) $($legacy.location)  (attendu 308)")

# --- robots.txt / sitemap.xml ---
$robots = Get-Raw "$Base/robots.txt"
Write-Output(Flag ($robots.code -eq 200 -and $robots.body -match 'Sitemap:') "robots.txt : $($robots.code), référence le sitemap")
$sitemap = Get-Raw "$Base/sitemap.xml"
$locs = [regex]::Matches($sitemap.body, '<loc>(.*?)</loc>') | ForEach-Object { $_.Groups[1].Value }
Write-Output(Flag ($sitemap.code -eq 200 -and $locs.Count -gt 0) "sitemap.xml : $($sitemap.code), $($locs.Count) URLs")

# --- Pages ---
$titles = @{}
foreach ($p in $Pages) {
  $r = Get-Raw "$Base$p"
  $h = $r.body
  $head = [regex]::Match($h, '(?s)<head.*?</head>').Value
  $txt = [System.Net.WebUtility]::HtmlDecode([regex]::Replace($h, '(?s)<script.*?</script>|<style.*?</style>|<[^>]+>', ' '))
  $words = ($txt -split '\s+' | Where-Object { $_ -match '\w' }).Count
  $title = [System.Net.WebUtility]::HtmlDecode([regex]::Match($h, '<title>(.*?)</title>').Groups[1].Value)
  $desc = [System.Net.WebUtility]::HtmlDecode([regex]::Match($head, 'name="description" content="([^"]*)"').Groups[1].Value)
  $canon = [regex]::Match($head, 'rel="canonical" href="([^"]*)"').Groups[1].Value
  $robotsMeta = [regex]::Match($head, 'name="robots" content="([^"]*)"').Groups[1].Value
  $h1 = ([regex]::Matches($h, '<h1[\s>]')).Count
  $ld = [regex]::Matches($h, '"@type":"(\w+)"') | ForEach-Object { $_.Groups[1].Value } | Where-Object { $_ -in 'Organization', 'WebSite', 'FAQPage', 'Article', 'BreadcrumbList', 'Product', 'WebApplication', 'AboutPage', 'WebPage', 'CollectionPage', 'Blog' } | Sort-Object -Unique
  $imgs = [regex]::Matches($h, '<img[^>]*>') | ForEach-Object { $_.Value }
  $noAlt = ($imgs | Where-Object { $_ -notmatch '\salt=' }).Count
  $extScripts = [regex]::Matches($h, '<script[^>]*src="(https?://[^"]+)"') | ForEach-Object { $_.Groups[1].Value } | Where-Object { $_ -notmatch [regex]::Escape($Base) }
  $extFonts = ($h -match 'fonts\.googleapis\.com')
  $titles[$title] = ($titles[$title] + 1)

  Write-Output "`n$p  [$($r.code)$(if ($r.location) { " → $($r.location)" })]"
  if ($r.code -ne 200) { continue }
  Write-Output(Flag ($title.Length -gt 0 -and $title.Length -le 60) "title ($($title.Length)) : $title")
  Write-Output(Flag ($desc.Length -gt 0 -and $desc.Length -le 155) "description ($($desc.Length))")
  $expectedCanon = if ($p -eq '/') { $Canonical } else { "$Canonical$p" }
  Write-Output(Flag ($canon.TrimEnd('/') -eq $expectedCanon) "canonical : $canon")
  Write-Output(Flag ($h1 -eq 1) "h1 : $h1")
  Write-Output(Flag ($words -ge 300) "mots servis : $words")
  Write-Output(Flag ($ld -contains 'Organization') "JSON-LD : $($ld -join ', ')")
  Write-Output(Flag ($noAlt -eq 0) "images : $($imgs.Count), sans alt : $noAlt")
  Write-Output(Flag ($extScripts.Count -eq 0 -and -not $extFonts) "externes : scripts=$($extScripts.Count) googleFonts=$extFonts")
  if ($robotsMeta) { Write-Output "    robots meta : $robotsMeta" }
  if ($locs -and ($p -ne '/mentions-legales') -and ($p -ne '/politique-confidentialite')) {
    $inMap = $locs -contains "$Canonical$p" -or ($p -eq '/' -and ($locs -contains "$Canonical/" -or $locs -contains $Canonical))
    Write-Output(Flag $inMap "présent dans le sitemap")
  }
}

# --- Doublons de title ---
$dups = $titles.GetEnumerator() | Where-Object { $_.Value -gt 1 }
Write-Output ""
Write-Output(Flag (-not $dups) "titles uniques$(if ($dups) { ' — doublons : ' + (($dups | ForEach-Object { $_.Key }) -join ' | ') })")

# --- 404 ---
$nf = Get-Raw "$Base/page-qui-nexiste-pas-$(Get-Random)"
Write-Output(Flag ($nf.code -eq 404 -and $nf.body -match 'introuvable') "404 personnalisée en français : $($nf.code)")
Write-Output ""
