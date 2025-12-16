#!/bin/bash

CC_NAME=$1
CHANNEL_NAME=$2

# import utils
. scripts/envVar.sh

# set environment variables
set -x
peer chaincode invoke -o orderer.example.com:7050 --tls --cafile $ORDERER_CA -C $CHANNEL_NAME -n $CC_NAME --isInit -c '{"Args":[]}' >&log.txt
res=$?
set +x
cat log.txt
verifyResult $res "Chaincode instantiation on channel '$CHANNEL_NAME' failed"
echo "===================== Chaincode is instantiated on channel '$CHANNEL_NAME' ===================== "
echo
