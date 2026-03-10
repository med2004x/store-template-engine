$payload = Get-Content "$PSScriptRoot\..\examples\preview-request.json" -Raw
Invoke-RestMethod -Method Post -Uri "http://localhost:8076/preview" -ContentType "application/json" -Body $payload
