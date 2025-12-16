#!/bin/bash

CC_NAME=$1

# import utils
. scripts/envVar.sh

# set environment variables
set -x
peer lifecycle chaincode install ${CC_NAME}.tar.gz >&log.txt
res=$?
set +x
cat log.txt
verifyResult $res "Chaincode installation on peer0.org1 has failed"
echo "===================== Chaincode is installed on peer0.org1 ===================== "
echo
