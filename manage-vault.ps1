<#
.SYNOPSIS
  Easy Owner Manager for EWU Course Vault.
  Add, Edit, or Delete Semesters, Courses, and Materials (files or links),
  and optionally Commit & Push to GitHub - all from one menu.
#>

$ErrorActionPreference = 'Stop'
$VaultFile = Join-Path $PSScriptRoot 'data\vault.js'
$IndexFile = Join-Path $PSScriptRoot 'index.html'
$HeaderComment = '// EWU Course Vault Data (Owner-managed via manage-vault.ps1 or direct JSON edit)'

function Load-Vault {
  $raw = Get-Content $VaultFile -Raw -Encoding UTF8
  $idx = $raw.IndexOf('{')
  if ($idx -lt 0) { throw "Invalid data/vault.js format." }
  $json = $raw.Substring($idx).TrimEnd().TrimEnd(';')
  return $json | ConvertFrom-Json
}

function Save-Vault($vault) {
  $outObj = [ordered]@{
    site             = $vault.site
    semesters        = @($vault.semesters)
    courseCategories = @($vault.courseCategories)
    courses          = @($vault.courses)
    materials        = @($vault.materials)
  }
  $json = $outObj | ConvertTo-Json -Depth 10
  $content = "$HeaderComment`nwindow.VAULT_DATA = $json;"
  Set-Content -Path $VaultFile -Value $content -Encoding UTF8

  # Bump cache-buster in index.html so visitors see updates immediately after push
  if (Test-Path $IndexFile) {
    $ver = Get-Date -Format 'yyyyMMddHHmmss'
    $html = Get-Content $IndexFile -Raw -Encoding UTF8
    $updatedHtml = $html -replace 'data/vault\.js(\?v=[0-9]+)?', "data/vault.js?v=$ver"
    Set-Content -Path $IndexFile -Value $updatedHtml -Encoding UTF8
  }
}

function Format-FileSize($bytes) {
  if ($bytes -ge 1MB) { return "{0:N1} MB" -f ($bytes / 1MB) }
  if ($bytes -ge 1KB) { return "{0:N1} KB" -f ($bytes / 1KB) }
  return "$bytes B"
}

function Slugify($text) {
  return ($text.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
}

function Pick-Category($defaultCat = 'Lecture') {
  $cats = @('Lecture', 'Note', 'Lab', 'Assignment', 'Book', 'Term Paper', 'Project')
  Write-Host "`n--- Pick Category ---" -ForegroundColor Cyan
  for ($i = 0; $i -lt $cats.Count; $i++) {
    Write-Host ("  [{0}] {1}" -f ($i + 1), $cats[$i])
  }
  $in = Read-Host "Choose 1-$($cats.Count) [$defaultCat]"
  if ([string]::IsNullOrWhiteSpace($in)) { return $defaultCat }
  $idx = 0
  if ([int]::TryParse($in, [ref]$idx) -and $idx -ge 1 -and $idx -le $cats.Count) {
    return $cats[$idx - 1]
  }
  return $in.Trim()
}

function Normalize-Url($rawUrl) {
  $u = $rawUrl.Trim()
  if (-not $u) { return '' }
  if ($u -notmatch '^https?://') { $u = "https://$u" }
  return $u
}

function Pick-FromList($items, $labelScript, $title) {
  $arr = @($items)
  if ($arr.Count -eq 0) {
    Write-Host "Nothing in $title yet." -ForegroundColor Yellow
    return $null
  }
  Write-Host "`n--- $title ---" -ForegroundColor Cyan
  for ($i = 0; $i -lt $arr.Count; $i++) {
    $label = & $labelScript $arr[$i]
    Write-Host ("  [{0}] {1}" -f ($i + 1), $label)
  }
  $pick = Read-Host "Enter number (or Enter to cancel)"
  if ([string]::IsNullOrWhiteSpace($pick)) { return $null }
  $num = 0
  if (-not [int]::TryParse($pick, [ref]$num) -or $num -lt 1 -or $num -gt $arr.Count) {
    Write-Host "Invalid selection." -ForegroundColor Red
    return $null
  }
  return $arr[$num - 1]
}

function Pick-LocalFile {
  try {
    Add-Type -AssemblyName System.Windows.Forms | Out-Null
    $dlg = New-Object System.Windows.Forms.OpenFileDialog
    $dlg.Title = "Select Lecture / Material File to Upload"
    $dlg.Filter = "All Files (*.*)|*.*"
    $dlg.Multiselect = $true
    if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
      return @($dlg.FileNames)
    }
    return @()
  } catch {
    $manual = (Read-Host "Paste full path to file").Trim('"')
    if ($manual -and (Test-Path $manual)) { return @($manual) }
    return @()
  }
}

function Add-Semester($vault) {
  $maxNum = 0
  foreach ($s in @($vault.semesters)) {
    if ([int]$s.number -gt $maxNum) { $maxNum = [int]$s.number }
  }
  $defaultNum = $maxNum + 1

  $numIn = Read-Host "Semester Number [$defaultNum]"
  $num = if ([string]::IsNullOrWhiteSpace($numIn)) { $defaultNum } else { [int]$numIn }
  $name = Read-Host "Term Name (optional, e.g. Summer 2027)"

  $id = "semester-$num"
  if (@($vault.semesters | Where-Object { $_.id -eq $id }).Count -gt 0) {
    Write-Host "Semester $num already exists!" -ForegroundColor Red
    return
  }

  $newSem = [PSCustomObject]@{
    id     = $id
    number = $num
    name   = $name
  }
  $vault.semesters = @(@($vault.semesters) + $newSem | Sort-Object number)
  Save-Vault $vault
  Write-Host "Added Semester $num ($name)." -ForegroundColor Green
}

function Edit-Semester($vault) {
  $sem = Pick-FromList $vault.semesters { param($s) "Semester $($s.number)" + $(if ($s.name) { " ($($s.name))" } else { "" }) } "Select Semester to Edit"
  if (-not $sem) { return }

  $newNum = Read-Host "Semester Number [$($sem.number)]"
  if (-not [string]::IsNullOrWhiteSpace($newNum)) { $sem.number = [int]$newNum }
  $newName = Read-Host "Term Name [$($sem.name)] (type - to clear)"
  if ($newName -eq '-') { $sem.name = '' }
  elseif (-not [string]::IsNullOrWhiteSpace($newName)) { $sem.name = $newName }

  $vault.semesters = @($vault.semesters | Sort-Object number)
  Save-Vault $vault
  Write-Host "Updated Semester $($sem.number)." -ForegroundColor Green
}

function Delete-Semester($vault) {
  $sem = Pick-FromList $vault.semesters { param($s) "Semester $($s.number)" + $(if ($s.name) { " ($($s.name))" } else { "" }) } "Select Semester to Delete"
  if (-not $sem) { return }
  $confirm = Read-Host "Delete Semester $($sem.number) and ALL its courses/materials? (y/N)"
  if ($confirm -ne 'y') { return }

  $courseIds = @($vault.courses | Where-Object { $_.semesterId -eq $sem.id } | ForEach-Object { $_.id })
  $vault.materials = @($vault.materials | Where-Object { $courseIds -notcontains $_.courseId })
  $vault.courses = @($vault.courses | Where-Object { $_.semesterId -ne $sem.id })
  $vault.semesters = @($vault.semesters | Where-Object { $_.id -ne $sem.id })
  Save-Vault $vault
  Write-Host "Deleted Semester $($sem.number)." -ForegroundColor Yellow
}

function Add-Course($vault) {
  $sem = Pick-FromList $vault.semesters { param($s) "Semester $($s.number)" + $(if ($s.name) { " ($($s.name))" } else { "" }) } "Pick Semester for Course"
  if (-not $sem) { return }

  $cat = $null
  if (@($vault.courseCategories).Count -gt 0) {
    $cat = Pick-FromList $vault.courseCategories { param($k) "$($k.sl). $($k.name) ($($k.requiredCredits) Cr)" } "Pick Degree Category"
  }

  $code = (Read-Host "Course Code (e.g. CSE301)").Trim().ToUpper()
  if (-not $code) { return }
  $title = Read-Host "Course Title (e.g. Database Systems)"
  $creditsIn = Read-Host "Credits [3.0]"
  $credits = if ([string]::IsNullOrWhiteSpace($creditsIn)) { 3.0 } else { [double]$creditsIn }
  $instructor = Read-Host "Instructor Name (optional)"
  $color = Read-Host "Accent Color [#6366f1]"
  if ([string]::IsNullOrWhiteSpace($color)) { $color = '#6366f1' }
  $desc = Read-Host "Description (optional)"

  $id = Slugify $code
  if (@($vault.courses | Where-Object { $_.id -eq $id }).Count -gt 0) {
    $id = "$id-s$($sem.number)"
  }

  $course = [PSCustomObject]@{
    id          = $id
    semesterId  = $sem.id
    categoryId  = if ($cat) { $cat.id } else { '' }
    code        = $code
    title       = $title
    credits     = $credits
    instructor  = $instructor
    color       = $color
    description = $desc
  }
  $vault.courses = @($vault.courses) + $course
  Save-Vault $vault
  Write-Host "Added course $code under Semester $($sem.number)." -ForegroundColor Green
}

function Edit-Course($vault) {
  $c = Pick-FromList $vault.courses { param($x) "$($x.code) - $($x.title)" } "Select Course to Edit"
  if (-not $c) { return }

  $code = Read-Host "Course Code [$($c.code)]"
  if (-not [string]::IsNullOrWhiteSpace($code)) { $c.code = $code.Trim().ToUpper() }
  $title = Read-Host "Course Title [$($c.title)]"
  if (-not [string]::IsNullOrWhiteSpace($title)) { $c.title = $title }
  $inst = Read-Host "Instructor [$($c.instructor)]"
  if (-not [string]::IsNullOrWhiteSpace($inst)) { $c.instructor = $inst }
  $cred = Read-Host "Credits [$($c.credits)]"
  if (-not [string]::IsNullOrWhiteSpace($cred)) { $c.credits = [double]$cred }

  $moveSem = Read-Host "Change Semester? (y/N)"
  if ($moveSem -eq 'y') {
    $sem = Pick-FromList $vault.semesters { param($s) "Semester $($s.number)" + $(if ($s.name) { " ($($s.name))" } else { "" }) } "Pick New Semester"
    if ($sem) { $c.semesterId = $sem.id }
  }

  $moveCat = Read-Host "Change Degree Category? (y/N)"
  if ($moveCat -eq 'y' -and @($vault.courseCategories).Count -gt 0) {
    $cat = Pick-FromList $vault.courseCategories { param($k) "$($k.sl). $($k.name) ($($k.requiredCredits) Cr)" } "Pick New Degree Category"
    if ($cat) {
      if ($c.PSObject.Properties['categoryId']) { $c.categoryId = $cat.id }
      else { $c | Add-Member -NotePropertyName 'categoryId' -NotePropertyValue $cat.id }
    }
  }

  Save-Vault $vault
  Write-Host "Updated $($c.code)." -ForegroundColor Green
}

function Delete-Course($vault) {
  $c = Pick-FromList $vault.courses { param($x) "$($x.code) - $($x.title)" } "Select Course to Delete"
  if (-not $c) { return }
  $confirm = Read-Host "Delete $($c.code) and all its materials? (y/N)"
  if ($confirm -ne 'y') { return }

  $vault.materials = @($vault.materials | Where-Object { $_.courseId -ne $c.id })
  $vault.courses = @($vault.courses | Where-Object { $_.id -ne $c.id })
  Save-Vault $vault
  Write-Host "Deleted $($c.code)." -ForegroundColor Yellow
}

function Upload-MaterialFile($vault) {
  $c = Pick-FromList $vault.courses { param($x) "$($x.code) - $($x.title)" } "Pick Course to Upload Into"
  if (-not $c) { return }

  Write-Host "Opening file picker (you can select one or multiple files)..." -ForegroundColor Cyan
  $files = Pick-LocalFile
  if ($files.Count -eq 0) {
    Write-Host "No files selected." -ForegroundColor Yellow
    return
  }

  $sem = @($vault.semesters | Where-Object { $_.id -eq $c.semesterId })[0]
  $semFolder = if ($sem) { "Semester-$($sem.number)" } else { "General" }
  $courseFolder = $c.code

  $category = Pick-Category 'Lecture'
  $tagsRaw = Read-Host "Tags comma-separated (optional)"
  $tags = @($tagsRaw -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })

  $destDir = Join-Path $PSScriptRoot "uploads\$semFolder\$courseFolder"
  New-Item -ItemType Directory -Force -Path $destDir | Out-Null

  foreach ($srcPath in $files) {
    $fileObj = Get-Item $srcPath
    $destPath = Join-Path $destDir $fileObj.Name
    Copy-Item -Path $srcPath -Destination $destPath -Force

    $defaultTitle = [System.IO.Path]::GetFileNameWithoutExtension($fileObj.Name)
    $title = if ($files.Count -eq 1) {
      $t = Read-Host "Material Title [$defaultTitle]"
      if ([string]::IsNullOrWhiteSpace($t)) { $defaultTitle } else { $t }
    } else {
      $defaultTitle
    }
    $lecNo = if ($files.Count -eq 1) { Read-Host "Lecture # (optional)" } else { "" }
    $desc = if ($files.Count -eq 1) { Read-Host "Short Summary (optional)" } else { "" }

    $relPath = "uploads/$semFolder/$courseFolder/$($fileObj.Name)"
    $mat = [PSCustomObject]@{
      id          = "$($c.id)-$(Get-Date -Format 'yyyyMMddHHmmssfff')"
      courseId    = $c.id
      title       = $title
      category    = $category
      lectureNo   = $lecNo
      filePath    = $relPath
      fileName    = $fileObj.Name
      fileSize    = (Format-FileSize $fileObj.Length)
      date        = (Get-Date -Format 'yyyy-MM-dd')
      tags        = $tags
      description = $desc
    }
    $vault.materials = @($vault.materials) + $mat
    Write-Host "Uploaded: $relPath" -ForegroundColor Green
  }

  Save-Vault $vault
}

function Add-ExternalLink($vault) {
  $c = Pick-FromList $vault.courses { param($x) "$($x.code) - $($x.title)" } "Pick Course for Link"
  if (-not $c) { return }

  $title = (Read-Host "Material Title").Trim()
  if (-not $title) {
    Write-Host "Title cannot be empty." -ForegroundColor Red
    return
  }
  $rawUrl = Read-Host "URL (YouTube / Google Drive / GitHub / Web)"
  $url = Normalize-Url $rawUrl
  if (-not $url) {
    Write-Host "URL cannot be empty." -ForegroundColor Red
    return
  }
  $category = Pick-Category 'Lecture'
  $lecNo = Read-Host "Lecture # (optional)"
  $tagsRaw = Read-Host "Tags comma-separated (optional)"
  $desc = Read-Host "Short Summary (optional)"
  $tags = @($tagsRaw -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })

  $mat = [PSCustomObject]@{
    id          = "$($c.id)-link-$(Get-Date -Format 'yyyyMMddHHmmssfff')"
    courseId    = $c.id
    title       = $title
    category    = $category
    lectureNo   = $lecNo
    url         = $url
    date        = (Get-Date -Format 'yyyy-MM-dd')
    tags        = $tags
    description = $desc
  }
  $vault.materials = @($vault.materials) + $mat
  Save-Vault $vault
  Write-Host "Added link '$title' -> $url" -ForegroundColor Green
}

function Edit-Or-Delete-Material($vault) {
  $m = Pick-FromList $vault.materials { param($x) "$($x.title) [$($x.category)]" } "Select Material"
  if (-not $m) { return }

  Write-Host "1) Edit Title / Category / Lecture #"
  Write-Host "2) Delete Material"
  $act = Read-Host "Choose (1-2)"
  if ($act -eq '1') {
    $t = Read-Host "Title [$($m.title)]"
    if (-not [string]::IsNullOrWhiteSpace($t)) { $m.title = $t }
    $m.category = Pick-Category $m.category
    $lec = Read-Host "Lecture # [$($m.lectureNo)]"
    if (-not [string]::IsNullOrWhiteSpace($lec)) { $m.lectureNo = $lec }
    Save-Vault $vault
    Write-Host "Updated material." -ForegroundColor Green
  } elseif ($act -eq '2') {
    $confirm = Read-Host "Delete '$($m.title)'? (y/N)"
    if ($confirm -ne 'y') { return }
    $vault.materials = @($vault.materials | Where-Object { $_.id -ne $m.id })
    Save-Vault $vault
    Write-Host "Deleted material." -ForegroundColor Yellow
  }
}

function Git-Publish {
  $msg = Read-Host "Commit message [Update EWU Course Vault]"
  if ([string]::IsNullOrWhiteSpace($msg)) { $msg = "Update EWU Course Vault" }
  Push-Location $PSScriptRoot
  try {
    git add -A
    git commit -m $msg
    git push origin main
    Write-Host "Pushed to GitHub!" -ForegroundColor Green
  } finally {
    Pop-Location
  }
}

# Main interactive loop
while ($true) {
  $vault = Load-Vault
  Write-Host "`n=========================================" -ForegroundColor Cyan
  Write-Host " EWU Course Vault - Owner Manager" -ForegroundColor Cyan
  Write-Host " Semesters: $(@($vault.semesters).Count) | Courses: $(@($vault.courses).Count) | Materials: $(@($vault.materials).Count)" -ForegroundColor DarkGray
  Write-Host "=========================================" -ForegroundColor Cyan
  Write-Host " 1) Upload Material File(s)"
  Write-Host " 2) Add Video / Web Link"
  Write-Host " 3) Edit / Delete Material"
  Write-Host " 4) Add Semester"
  Write-Host " 5) Edit Semester"
  Write-Host " 6) Delete Semester"
  Write-Host " 7) Add Course"
  Write-Host " 8) Edit Course"
  Write-Host " 9) Delete Course"
  Write-Host "10) Commit & Push to GitHub"
  Write-Host " 0) Exit"

  $choice = Read-Host "`nSelect option"
  switch ($choice) {
    '1'  { Upload-MaterialFile $vault }
    '2'  { Add-ExternalLink $vault }
    '3'  { Edit-Or-Delete-Material $vault }
    '4'  { Add-Semester $vault }
    '5'  { Edit-Semester $vault }
    '6'  { Delete-Semester $vault }
    '7'  { Add-Course $vault }
    '8'  { Edit-Course $vault }
    '9'  { Delete-Course $vault }
    '10' { Git-Publish }
    '0'  { break }
    default { Write-Host "Invalid option." -ForegroundColor Red }
  }
  if ($choice -eq '0') { break }
}
