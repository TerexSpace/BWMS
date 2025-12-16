#!/bin/bash
# Exit on first error
set -e

# Generate crypto material
echo "Generating crypto material..."
cd fabric-network/scripts
./generate.sh
cd ../..

# Start the network
echo "Starting the network..."
docker-compose up -d
