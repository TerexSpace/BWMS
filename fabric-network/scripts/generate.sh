#!/bin/bash
# Exit on first error
set -e

# Define Paths
export FABRIC_CFG_PATH=${PWD}
export CRYPTO_CONFIG_PATH=${PWD}/crypto-config
export CHANNEL_ARTIFACTS_PATH=${PWD}/channel-artifacts

# Remove existing crypto material and channel artifacts
rm -rf ./crypto-config
rm -rf ./channel-artifacts

# Create directories
mkdir -p crypto-config
mkdir -p channel-artifacts

# Generate Crypto Material
echo "Generating crypto material..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "cryptogen generate --config=./crypto-config.yaml --output=./crypto-config"

# Generate Genesis Block
echo "Generating genesis block..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "configtxgen -profile OneOrgOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block"

# Generate Channel Transaction
echo "Generating channel configuration transaction..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "configtxgen -profile OneOrgChannel -outputCreateChannelTx ./channel-artifacts/channel.tx -channelID mychannel"

# Generate Anchor Peer Update
echo "Generating anchor peer update for Org1MSP..."
docker run --rm -v ${PWD}:/work -w /work hyperledger/fabric-tools:2.4 sh -c "configtxgen -profile OneOrgChannel -outputAnchorPeersUpdate ./channel-artifacts/Org1MSPanchors.tx -channelID mychannel -asOrg Org1MSP"

echo "Done."
