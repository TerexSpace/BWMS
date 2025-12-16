# Exit on first error
$ErrorActionPreference = "Stop"

# Define Paths
$FABRIC_BIN_DIR = "C:/fabric/bin"
$FABRIC_CFG_PATH = "./"
$CRYPTO_CONFIG_PATH = "crypto-config"
$CHANNEL_ARTIFACTS_PATH = "channel-artifacts"

# Remove existing crypto material and channel artifacts
if (Test-Path -Path $CRYPTO_CONFIG_PATH) {
    Remove-Item -Recurse -Force $CRYPTO_CONFIG_PATH
}
if (Test-Path -Path $CHANNEL_ARTIFACTS_PATH) {
    Remove-Item -Recurse -Force $CHANNEL_ARTIFACTS_PATH
}

# Create directories
New-Item -ItemType Directory -Force -Path $CRYPTO_CONFIG_PATH
New-Item -ItemType Directory -Force -Path $CHANNEL_ARTIFACTS_PATH

# Generate Crypto Material
Write-Host "Generating crypto material..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "cryptogen generate --config=./crypto-config.yaml --output=./crypto-config"

# Generate Genesis Block
Write-Host "Generating genesis block..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "configtxgen -profile OneOrgOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block"

# Generate Channel Transaction
Write-Host "Generating channel configuration transaction..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "configtxgen -profile OneOrgChannel -outputCreateChannelTx ./channel-artifacts/channel.tx -channelID mychannel"

# Generate Anchor Peer Update
Write-Host "Generating anchor peer update for Org1MSP..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "configtxgen -profile OneOrgChannel -outputAnchorPeersUpdate ./channel-artifacts/Org1MSPanchors.tx -channelID mychannel -asOrg Org1MSP"

Write-Host "Done."
