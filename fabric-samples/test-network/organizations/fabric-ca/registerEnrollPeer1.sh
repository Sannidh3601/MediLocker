#!/bin/bash
export PATH=$PATH:/home/naagaraj/fabric-samples/bin

ORG=org1
CA_NAME=ca.${ORG}.example.com
PEER_NAME=peer1
PEER_PASS=peer1pw
DOMAIN=${ORG}.example.com
FABRIC_CA_CLIENT_HOME=../fabric-ca/clients/${ORG}/peers/${PEER_NAME}

echo ">> Setting up Fabric CA client for $PEER_NAME"

export FABRIC_CA_CLIENT_HOME=${FABRIC_CA_CLIENT_HOME}

fabric-ca-client enroll -u https://admin:adminpw@localhost:7054 --caname ${CA_NAME} --tls.certfiles ../fabric-ca/ca/${ORG}/tls-cert.pem

echo ">> Registering ${PEER_NAME}"
fabric-ca-client register --caname ${CA_NAME} --id.name ${PEER_NAME} --id.secret ${PEER_PASS} --id.type peer --tls.certfiles ../fabric-ca/ca/${ORG}/tls-cert.pem

echo ">> Enrolling MSP for ${PEER_NAME}"
fabric-ca-client enroll -u https://${PEER_NAME}:${PEER_PASS}@localhost:7054 --caname ${CA_NAME} -M ${FABRIC_CA_CLIENT_HOME}/msp --csr.hosts ${PEER_NAME}.${DOMAIN} --tls.certfiles ../fabric-ca/ca/${ORG}/tls-cert.pem

echo ">> Enrolling TLS for ${PEER_NAME}"
fabric-ca-client enroll -u https://${PEER_NAME}:${PEER_PASS}@localhost:7054 --caname ${CA_NAME} -M ${FABRIC_CA_CLIENT_HOME}/tls --enrollment.profile tls --csr.hosts ${PEER_NAME}.${DOMAIN} --csr.hosts=localhost --tls.certfiles ../fabric-ca/ca/${ORG}/tls-cert.pem

echo ">> Organizing TLS files"
cp ${FABRIC_CA_CLIENT_HOME}/tls/tlscacerts/* ${FABRIC_CA_CLIENT_HOME}/tls/ca.crt
cp ${FABRIC_CA_CLIENT_HOME}/tls/signcerts/* ${FABRIC_CA_CLIENT_HOME}/tls/server.crt
cp ${FABRIC_CA_CLIENT_HOME}/tls/keystore/* ${FABRIC_CA_CLIENT_HOME}/tls/server.key

echo "✅ Peer1 registered and enrolled."
