# Exit on first error
$ErrorActionPreference = "Stop"

# Generate crypto material
Write-Host "Generating crypto material..."
cd fabric-network/scripts
./generate.ps1
cd ../..

# Start the network
Write-Host "Starting the network..."
docker-compose up -d

