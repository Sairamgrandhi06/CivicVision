# Analytics & Dashboard Verification Script
$ErrorActionPreference = "Continue"

Write-Host "============================================"
Write-Host "  ANALYTICS & DASHBOARD VERIFICATION"
Write-Host "============================================"
Write-Host ""

# Login as Admin
$body = @{ email = "admin@civicvision.ai"; password = "Admin@123" } | ConvertTo-Json
try {
    $login = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method POST -ContentType "application/json" -Body $body
    $adminToken = $login.data.accessToken
    Write-Host "[PASS] Admin login successful"
} catch {
    Write-Host "[FAIL] Admin login: $($_.Exception.Message)"
    exit 1
}
$adminHeaders = @{ Authorization = "Bearer $adminToken" }

# Login as Citizen
$citizenBody = @{ email = "citizen@civicvision.ai"; password = "Citizen@123" } | ConvertTo-Json
try {
    $citizenLogin = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method POST -ContentType "application/json" -Body $citizenBody
    $citizenToken = $citizenLogin.data.accessToken
    Write-Host "[PASS] Citizen login successful"
} catch {
    Write-Host "[FAIL] Citizen login: $($_.Exception.Message)"
}
$citizenHeaders = @{ Authorization = "Bearer $citizenToken" }

# Login as Officer
$officerBody = @{ email = "officer@civicvision.ai"; password = "Officer@123" } | ConvertTo-Json
try {
    $officerLogin = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method POST -ContentType "application/json" -Body $officerBody
    $officerToken = $officerLogin.data.accessToken
    Write-Host "[PASS] Officer login successful"
} catch {
    Write-Host "[FAIL] Officer login: $($_.Exception.Message)"
}
$officerHeaders = @{ Authorization = "Bearer $officerToken" }

Write-Host ""

# === STEP 1: Admin Dashboard ===
Write-Host "=== STEP 1: Admin Dashboard (Live PostgreSQL) ==="
try {
    $dash = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/admin/dashboard" -Headers $adminHeaders
    $d = $dash.data
    Write-Host "[PASS] Total Users: $($d.totalUsers)"
    Write-Host "[PASS] Total Citizens: $($d.totalCitizens)"
    Write-Host "[PASS] Total Officers: $($d.totalOfficers)"
    Write-Host "[PASS] Total Complaints: $($d.totalComplaints)"
    Write-Host "[PASS] Pending: $($d.pendingComplaints)"
    Write-Host "[PASS] In Progress: $($d.inProgressComplaints)"
    Write-Host "[PASS] Resolved: $($d.resolvedComplaints)"
    Write-Host "[PASS] Closed: $($d.closedComplaints)"
    Write-Host "[PASS] Today: $($d.todayComplaints)"
    Write-Host "[PASS] Monthly: $($d.monthlyComplaints)"
    Write-Host "[PASS] Resolution Rate: $($d.resolutionRate)%"
    Write-Host "[PASS] SLA Compliance: $($d.slaCompliance)%"
} catch {
    Write-Host "[FAIL] Admin Dashboard: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 2: Executive Telemetry (Analytics) ===
Write-Host "=== STEP 2: Executive Telemetry ==="
try {
    $telemetry = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/telemetry" -Headers $adminHeaders
    $t = $telemetry.data
    Write-Host "[PASS] Telemetry: complaints=$($t.totalComplaints) sla=$($t.slaCompliancePercentage)% avgResolution=$($t.averageResolutionHours)h"
} catch {
    Write-Host "[FAIL] Telemetry: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 3: Chart Data ===
Write-Host "=== STEP 3: Chart Data (Category, Status, Priority, Monthly) ==="
try {
    $charts = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/charts" -Headers $adminHeaders
    $c = $charts.data
    Write-Host "[PASS] Category Distribution: $($c.categoryDistribution.Count) categories"
    Write-Host "[PASS] Status Distribution: $($c.statusDistribution.Count) statuses"
    Write-Host "[PASS] Priority Distribution: $($c.priorityDistribution.Count) priorities"
    Write-Host "[PASS] Monthly Trends: $($c.monthlyTrends.Count) months"
} catch {
    Write-Host "[FAIL] Charts: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 4: GIS Data ===
Write-Host "=== STEP 4: GIS Data (Map Pins) ==="
try {
    $gis = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/gis" -Headers $adminHeaders
    Write-Host "[PASS] GIS Pins: $($gis.data.totalPins) complaint locations"
} catch {
    Write-Host "[FAIL] GIS: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 5: Hotspots ===
Write-Host "=== STEP 5: Hotspots (Heatmap Data) ==="
try {
    $hotspots = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/hotspots" -Headers $adminHeaders
    Write-Host "[PASS] Hotspots: $($hotspots.data.Count) hotspot clusters"
} catch {
    Write-Host "[FAIL] Hotspots: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 6: Citizen Dashboard ===
Write-Host "=== STEP 6: Citizen Dashboard ==="
try {
    $citizenDash = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/citizen-dashboard" -Headers $citizenHeaders
    $cd = $citizenDash.data
    Write-Host "[PASS] My Complaints: $($cd.totalComplaints)"
    Write-Host "[PASS] Pending: $($cd.pendingComplaints)"
    Write-Host "[PASS] Resolved: $($cd.resolvedComplaints)"
    Write-Host "[PASS] Recent Activity: $($cd.recentActivity.Count) entries"
} catch {
    Write-Host "[FAIL] Citizen Dashboard: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 7: Officer Analytics ===
Write-Host "=== STEP 7: Officer Analytics ==="
try {
    $offAnalytics = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/officer-dashboard" -Headers $officerHeaders
    $oa = $offAnalytics.data
    Write-Host "[PASS] Assigned: $($oa.totalAssigned)"
    Write-Host "[PASS] Resolved: $($oa.resolvedCount)"
    Write-Host "[PASS] Performance Score: $($oa.performanceScore)%"
    Write-Host "[PASS] Avg Resolution: $($oa.averageResolutionHours)h"
} catch {
    Write-Host "[FAIL] Officer Analytics: $($_.Exception.Message)"
}

Write-Host ""

# === STEP 8: Monthly Trends ===
Write-Host "=== STEP 8: Monthly Trends ==="
try {
    $trends = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/analytics/monthly-trends" -Headers $adminHeaders
    Write-Host "[PASS] Monthly Trends: $($trends.data.monthlyTrends.Count) data points"
} catch {
    Write-Host "[FAIL] Monthly Trends: $($_.Exception.Message)"
}

Write-Host ""
Write-Host "============================================"
Write-Host "  VERIFICATION COMPLETE"
Write-Host "============================================"
