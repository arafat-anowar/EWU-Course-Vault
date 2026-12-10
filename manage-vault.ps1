<#
.SYNOPSIS
  Owner-only helper for EWU Course Vault.
  Lets you add a Semester, add a Course, or upload/copy a Material file
  into `uploads/` and update `data/vault.js` cleanly.
#>

$ErrorActionPreference = 'Stop'
$VaultFile = Join-Path $PSScriptRoot 'data\vault.js'

function Format-FileSize($bytes) {
  if ($bytes -ge 1MB) { return "{0:N1} MB" -f ($bytes / 1MB) }
  if ($bytes -ge 1KB) { return "{0:N1} KB" -f ($bytes / 1KB) }
  return "$bytes B"
}

function Slugify($text) {
  return ($text.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
}

function Escape-JsString($str) {
  return $str.Replace('\', '\\').Replace("'", "\'")
}

Write-Host "`n=== EWU Course Vault — Owner Manager ===" -ForegroundColor Cyan
Write-Host "1) Add Semester"
Write-Host "2) Add Course"
Write-Host "3) Upload Material File (copies into uploads/ & updates data/vault.js)"
Write-Host "4) Add External Link (YouTube / Google Drive / GitHub)"
$choice = Read-Host "`nChoose an option (1-4)"

$content = Get-Content $VaultFile -Raw

switch ($choice) {
  '1' {
    $name = Read-Host "Semester Name (e.g. Spring 2027)"
    $status = Read-Host "Status (Current / Completed) [Current]"
    if ([string]::IsNullOrWhiteSpace($status)) { $status = 'Current' }
    $desc = Read-Host "Short Description"
    $id = Slugify $name

    $entry = @"
      {
        id: '$(Escape-JsString $id)',
        name: '$(Escape-JsString $name)',
        status: '$(Escape-JsString $status)',
        description: '$(Escape-JsString $desc)',
      },
"@
    $updated = $content -replace '(semesters:\s*\[)', "`$1`n$entry"
    Set-Content -Path $VaultFile -Value $updated -Encoding UTF8
    Write-Host "Added semester '$name' (id: $id) to data/vault.js" -ForegroundColor Green
  }

  '2' {
    $semId = Read-Host "Semester ID (e.g. fall-2026)"
    $code = (Read-Host "Course Code (e.g. CSE301)").ToUpper()
    $title = Read-Host "Course Title (e.g. Database Systems)"
    $credits = Read-Host "Credits [3.0]"
    if ([string]::IsNullOrWhiteSpace($credits)) { $credits = '3.0' }
    $instructor = Read-Host "Instructor Name"
    $color = Read-Host "Hex Accent Color [#6366f1]"
    if ([string]::IsNullOrWhiteSpace($color)) { $color = '#6366f1' }
    $desc = Read-Host "Course Description"
    $id = Slugify $code

    $entry = @"
      {
        id: '$(Escape-JsString $id)',
        semesterId: '$(Escape-JsString $semId)',
        code: '$(Escape-JsString $code)',
        title: '$(Escape-JsString $title)',
        credits: $credits,
        instructor: '$(Escape-JsString $instructor)',
        color: '$(Escape-JsString $color)',
        description: '$(Escape-JsString $desc)',
      },
"@
    $updated = $content -replace '(courses:\s*\[)', "`$1`n$entry"
    Set-Content -Path $VaultFile -Value $updated -Encoding UTF8
    Write-Host "Added course '$code' (id: $id) to data/vault.js" -ForegroundColor Green
  }

  '3' {
    $srcPath = (Read-Host "Full path to local file (PDF, PPTX, MD, MP4, etc.)").Trim('"')
    if (-not (Test-Path $srcPath)) {
      Write-Error "File not found: $srcPath"
    }
    $semFolder = Read-Host "Semester folder name (e.g. Fall-2026)"
    $courseId = Slugify (Read-Host "Course ID (e.g. cse103)")
    $courseFolder = $courseId.ToUpper()
    $title = Read-Host "Material Title (e.g. Lecture 02: Arrays)"
    $category = Read-Host "Category (Lecture/Slide/Note/Lab/Assignment/Past Paper/Reference) [Lecture]"
    if ([string]::IsNullOrWhiteSpace($category)) { $category = 'Lecture' }
    $lecNo = Read-Host "Lecture # (optional, e.g. 02)"
    $tagsRaw = Read-Host "Tags comma-separated (optional, e.g. arrays, midterm)"
    $desc = Read-Host "Short Summary (optional)"

    $destDir = Join-Path $PSScriptRoot "uploads\$semFolder\$courseFolder"
    New-Item -ItemType Directory -Force -Path $destDir | Out-Null
    $fileObj = Get-Item $srcPath
    $destPath = Join-Path $destDir $fileObj.Name
    Copy-Item -Path $srcPath -Destination $destPath -Force

    $relPath = "uploads/$semFolder/$courseFolder/$($fileObj.Name)"
    $sizeStr = Format-FileSize $fileObj.Length
    $dateStr = Get-Date -Format 'yyyy-MM-dd'
    $matId = "$courseId-$(Get-Date -Format 'yyyyMMddHHmmss')"
    $tagsArr = ($tagsRaw -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ } | ForEach-Object { "'$(Escape-JsString $_)'" }) -join ', '

    $entry = @"
      {
        id: '$(Escape-JsString $matId)',
        courseId: '$(Escape-JsString $courseId)',
        title: '$(Escape-JsString $title)',
        category: '$(Escape-JsString $category)',
        lectureNo: '$(Escape-JsString $lecNo)',
        filePath: '$(Escape-JsString $relPath)',
        fileName: '$(Escape-JsString $fileObj.Name)',
        fileSize: '$sizeStr',
        date: '$dateStr',
        tags: [$tagsArr],
        description: '$(Escape-JsString $desc)',
      },
"@
    $updated = $content -replace '(materials:\s*\[)', "`$1`n$entry"
    Set-Content -Path $VaultFile -Value $updated -Encoding UTF8
    Write-Host "Copied file to $relPath and added entry to data/vault.js" -ForegroundColor Green
  }

  '4' {
    $courseId = Slugify (Read-Host "Course ID (e.g. cse207)")
    $title = Read-Host "Material Title"
    $url = Read-Host "URL (YouTube / Google Drive / GitHub)"
    $category = Read-Host "Category [Lecture]"
    if ([string]::IsNullOrWhiteSpace($category)) { $category = 'Lecture' }
    $lecNo = Read-Host "Lecture # (optional)"
    $tagsRaw = Read-Host "Tags comma-separated (optional)"
    $desc = Read-Host "Short Summary (optional)"
    $dateStr = Get-Date -Format 'yyyy-MM-dd'
    $matId = "$courseId-link-$(Get-Date -Format 'yyyyMMddHHmmss')"
    $tagsArr = ($tagsRaw -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ } | ForEach-Object { "'$(Escape-JsString $_)'" }) -join ', '

    $entry = @"
      {
        id: '$(Escape-JsString $matId)',
        courseId: '$(Escape-JsString $courseId)',
        title: '$(Escape-JsString $title)',
        category: '$(Escape-JsString $category)',
        lectureNo: '$(Escape-JsString $lecNo)',
        url: '$(Escape-JsString $url)',
        date: '$dateStr',
        tags: [$tagsArr],
        description: '$(Escape-JsString $desc)',
      },
"@
    $updated = $content -replace '(materials:\s*\[)', "`$1`n$entry"
    Set-Content -Path $VaultFile -Value $updated -Encoding UTF8
    Write-Host "Added link entry to data/vault.js" -ForegroundColor Green
  }

  default {
    Write-Host "Cancelled." -ForegroundColor Yellow
  }
}
