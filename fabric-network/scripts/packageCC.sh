#!/bin/bash

CC_NAME=$1
CC_SRC_PATH=$2
CC_RUNTIME_LANGUAGE=$3
CC_VERSION=$4

# import utils
. scripts/envVar.sh

# set environment variables
set -x
peer lifecycle chaincode package ${CC_NAME}.tar.gz --path ${CC_SRC_PATH} --lang ${CC_RUNTIME_LANGUAGE} --label ${CC_NAME}_${CC_VERSION} >&log.txt
res=$?
set +x
cat log.txt
verifyResult $res "Chaincode packaging has failed"
echo "===================== Chaincode is packaged on peer0.org1 ===================== "
echo
