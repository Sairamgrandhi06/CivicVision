$ErrorActionPreference = "Stop"
try {
    [void](Invoke-RestMethod -Uri "http://localhost:8001/" -TimeoutSec 3)
    Write-Host "[PASS] FastAPI AI Service: HEALTHY"
} catch {
    Write-Host "[FAIL] FastAPI AI Service: $($_.Exception.Message)"
}

try {
    $body = @{ email = "admin@civicvision.ai"; password = "Admin@123" } | ConvertTo-Json
    [void](Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method POST -ContentType "application/json" -Body $body)
    Write-Host "[PASS] Spring Boot Backend: ONLINE & AUTHENTICATED"
} catch {
    Write-Host "[FAIL] Spring Boot Backend: $($_.Exception.Message)"
}

try {
    $fe = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing
    Write-Host "[PASS] React Frontend: UP (Status $($fe.StatusCode)) on http://localhost:3000"
} catch {
    Write-Host "[FAIL] React Frontend: $($_.Exception.Message)"
}
