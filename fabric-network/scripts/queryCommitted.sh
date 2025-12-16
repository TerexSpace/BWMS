#!/bin/bash

CC_NAME=$1
CHANNEL_NAME=$2

# import utils
. scripts/envVar.sh

# set environment variables
set -x
peer lifecycle chaincode querycommitted --channelID $CHANNEL_NAME --name $CC_NAME >&log.txt
res=$?
set +x
cat log.txt
verifyResult $res "Query committed on channel '$CHANNEL_NAME' failed"
echo "===================== Query committed successful on channel '$CHANNEL_NAME' ===================== "
echo
