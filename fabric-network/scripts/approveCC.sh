#!/bin/bash

CC_NAME=$1
CC_VERSION=$2
CHANNEL_NAME=$3

# import utils
. scripts/envVar.sh

# set environment variables
set -x
peer lifecycle chaincode approveformyorg -o orderer.example.com:7050 --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CC_NAME --version $CC_VERSION --init-required --package-id $PACKAGE_ID --sequence 1 >&log.txt
res=$?
set +x
cat log.txt
verifyResult $res "Chaincode definition approved on peer0.org1 on channel '$CHANNEL_NAME' failed"
echo "===================== Chaincode definition approved on peer0.org1 on channel '$CHANNEL_NAME' ===================== "
echo
