package main

import (
    "encoding/json"
    "fmt"
    "time"
    "github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type SmartContract struct {
    contractapi.Contract
}

type User struct {
    DID         string    `json:"did"`        
    FullName    string    `json:"fullName"`
    UserData    string    `json:"userData"`
    PublicKey   string    `json:"publicKey"`
    Timestamp   time.Time `json:"timestamp"`
    Status      string    `json:"status"`
    Role        string    `json:"role"`         
    Organization string   `json:"organization"`
}

type StandardEHR struct {
    DID         string    `json:"did"`
    PatientName string    `json:"patientName"`
    IPFSHash    string    `json:"ipfsHash"`
    CreatedAt   time.Time `json:"createdAt"`
    UpdatedAt   time.Time `json:"updatedAt"`
    Version     int       `json:"version"`
    Status      string    `json:"status"` 
}

type EHRUpdateHistory struct {
    DID           string    `json:"did"`
    UpdateID      string    `json:"updateId"`
    PreviousHash  string    `json:"previousHash"`
    NewHash       string    `json:"newHash"`
    UpdatedBy     string    `json:"updatedBy"`
    UpdateReason  string    `json:"updateReason"`
    Timestamp     time.Time `json:"timestamp"`
}

type AccessLog struct {
    Action        string `json:"action"`
    Org           string `json:"org"`
    Timestamp     string `json:"timestamp"`
    Justification string `json:"justification"`
}

type AccessPermission struct {
    PermissionID    string    `json:"permissionId"`
    PatientDID      string    `json:"patientDID"`      
    ProviderDID     string    `json:"providerDID"`     
    PermissionType  string    `json:"permissionType"`  
    Purpose         string    `json:"purpose"`          
    GrantedAt       time.Time `json:"grantedAt"`
    ExpiresAt       time.Time `json:"expiresAt"`
    Status          string    `json:"status"`           
    ConsentGiven    bool      `json:"consentGiven"`
    Conditions      []string  `json:"conditions"`       
    GrantedBy       string    `json:"grantedBy"`      
}


type AccessRequest struct {
    RequestID       string    `json:"requestId"`
    RequesterDID    string    `json:"requesterDID"`     
    PatientDID      string    `json:"patientDID"`      
    RequestedAccess string    `json:"requestedAccess"` 
    Purpose         string    `json:"purpose"`
    RequestedAt     time.Time `json:"requestedAt"`
    ExpiresAt       time.Time `json:"expiresAt"`
    Status          string    `json:"status"`           
    Justification   string    `json:"justification"`
    UrgencyLevel    string    `json:"urgencyLevel"`    
}


func (s *SmartContract) CreateUser(ctx contractapi.TransactionContextInterface, did, fullName, userData, publicKey, role, organization, timestampStr string) error {
    timestamp, err := time.Parse(time.RFC3339, timestampStr)
    if err != nil {
        return fmt.Errorf("invalid timestamp format: %v", err)
    }

    exists, err := s.UserExists(ctx, did)
    if err != nil {
        return fmt.Errorf("failed to check if user exists: %v", err)
    }
    if exists {
        return fmt.Errorf("user already exists: %s", did)
    }

    ehrExists, err := s.StandardEHRExists(ctx, did)
    if err != nil {
        return fmt.Errorf("failed to check if standard EHR exists: %v", err)
    }
    if ehrExists {
        return fmt.Errorf("standard EHR already exists for DID: %s", did)
    }

    user := User{
        DID:          did,
        FullName:     fullName,
        UserData:     userData,
        PublicKey:    publicKey,
        Role:         role,
        Organization: organization,
        Timestamp:    timestamp,
        Status:       "active",
    }

    userJSON, err := json.Marshal(user)
    if err != nil {
        return fmt.Errorf("failed to marshal user: %v", err)
    }

    err = ctx.GetStub().PutState(did, userJSON)
    if err != nil {
        return fmt.Errorf("failed to put user state: %v", err)
    }

    if role == "patient" {
        err = s.initializeStandardEHR(ctx, did, fullName, timestamp)
        if err != nil {
            return fmt.Errorf("failed to initialize standard EHR: %v", err)
        }
    }

    return nil
}

func (s *SmartContract) UserExists(ctx contractapi.TransactionContextInterface, did string) (bool, error) {
    userJSON, err := ctx.GetStub().GetState(did)
    if err != nil {
        return false, fmt.Errorf("failed to read user: %v", err)
    }
    return userJSON != nil, nil
}

func (s *SmartContract) GetUser(ctx contractapi.TransactionContextInterface, did string) (*User, error) {
    userJSON, err := ctx.GetStub().GetState(did)
    if err != nil {
        return nil, fmt.Errorf("failed to read user: %v", err)
    }
    if userJSON == nil {
        return nil, fmt.Errorf("user not found: %s", did)
    }

    var user User
    err = json.Unmarshal(userJSON, &user)
    if err != nil {
        return nil, fmt.Errorf("failed to unmarshal user: %v", err)
    }

    return &user, nil
}

func (s *SmartContract) UpdateUser(ctx contractapi.TransactionContextInterface, did, userData, timestampStr string) error {
    timestamp, err := time.Parse(time.RFC3339, timestampStr)
    if err != nil {
        return fmt.Errorf("invalid timestamp format: %v", err)
    }

    user, err := s.GetUser(ctx, did)
    if err != nil {
        return fmt.Errorf("failed to get user: %v", err)
    }

    user.UserData = userData
    user.Timestamp = timestamp

    userJSON, err := json.Marshal(user)
    if err != nil {
        return fmt.Errorf("failed to marshal updated user: %v", err)
    }

    return ctx.GetStub().PutState(did, userJSON)
}


func (s *SmartContract) StandardEHRExists(ctx contractapi.TransactionContextInterface, did string) (bool, error) {
    standardEHRKey := fmt.Sprintf("standardEHR_%s", did)
    ehrJSON, err := ctx.GetStub().GetState(standardEHRKey)
    if err != nil {
        return false, fmt.Errorf("failed to check standard EHR: %v", err)
    }
    return ehrJSON != nil, nil
}

func (s *SmartContract) initializeStandardEHR(ctx contractapi.TransactionContextInterface, did, patientName string, timestamp time.Time) error {
    standardEHRKey := fmt.Sprintf("standardEHR_%s", did)
    
    standardEHR := StandardEHR{
        DID:         did,
        PatientName: patientName,
        IPFSHash:    "",
        CreatedAt:   timestamp,
        UpdatedAt:   timestamp,
        Version:     1,
        Status:      "initialized",
    }

    standardEHRJSON, err := json.Marshal(standardEHR)
    if err != nil {
        return fmt.Errorf("failed to marshal standard EHR: %v", err)
    }

    return ctx.GetStub().PutState(standardEHRKey, standardEHRJSON)
}

func (s *SmartContract) GetStandardEHR(ctx contractapi.TransactionContextInterface, did string) (*StandardEHR, error) {
    standardEHRKey := fmt.Sprintf("standardEHR_%s", did)
    
    standardEHRJSON, err := ctx.GetStub().GetState(standardEHRKey)
    if err != nil {
        return nil, fmt.Errorf("failed to get standard EHR: %v", err)
    }
    if standardEHRJSON == nil {
        return nil, fmt.Errorf("standard EHR not found for DID: %s", did)
    }

    var standardEHR StandardEHR
    err = json.Unmarshal(standardEHRJSON, &standardEHR)
    if err != nil {
        return nil, fmt.Errorf("failed to unmarshal standard EHR: %v", err)
    }

    return &standardEHR, nil
}

func (s *SmartContract) UpdateStandardEHR(ctx contractapi.TransactionContextInterface, did, newIPFSHash, updatedBy, updateReason, timestampStr string) error {
    timestamp, err := time.Parse(time.RFC3339, timestampStr)
    if err != nil {
        return fmt.Errorf("invalid timestamp format: %v", err)
    }

    standardEHR, err := s.GetStandardEHR(ctx, did)
    if err != nil {
        return fmt.Errorf("failed to get standard EHR: %v", err)
    }

    previousHash := standardEHR.IPFSHash
    standardEHR.IPFSHash = newIPFSHash
    standardEHR.UpdatedAt = timestamp
    standardEHR.Version += 1
    standardEHR.Status = "active"

    standardEHRKey := fmt.Sprintf("standardEHR_%s", did)
    standardEHRJSON, err := json.Marshal(standardEHR)
    if err != nil {
        return fmt.Errorf("failed to marshal updated standard EHR: %v", err)
    }

    err = ctx.GetStub().PutState(standardEHRKey, standardEHRJSON)
    if err != nil {
        return fmt.Errorf("failed to update standard EHR: %v", err)
    }

    err = s.recordEHRUpdateHistory(ctx, did, previousHash, newIPFSHash, updatedBy, updateReason, timestamp)
    if err != nil {
        fmt.Printf("Warning: failed to record EHR update history: %v", err)
    }

    return nil
}

func (s *SmartContract) recordEHRUpdateHistory(ctx contractapi.TransactionContextInterface, did, previousHash, newHash, updatedBy, updateReason string, timestamp time.Time) error {
    updateID := fmt.Sprintf("update_%s_%d", did, timestamp.UnixNano())
    
    updateHistory := EHRUpdateHistory{
        DID:           did,
        UpdateID:      updateID,
        PreviousHash:  previousHash,
        NewHash:       newHash,
        UpdatedBy:     updatedBy,
        UpdateReason:  updateReason,
        Timestamp:     timestamp,
    }

    historyJSON, err := json.Marshal(updateHistory)
    if err != nil {
        return fmt.Errorf("failed to marshal update history: %v", err)
    }

    historyKey := fmt.Sprintf("ehrHistory_%s", updateID)
    return ctx.GetStub().PutState(historyKey, historyJSON)
}

func (s *SmartContract) GetEHRUpdateHistory(ctx contractapi.TransactionContextInterface, did string) ([]*EHRUpdateHistory, error) {
    queryString := fmt.Sprintf(`{"selector":{"did":"%s"}}`, did)
    resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
    if err != nil {
        return nil, fmt.Errorf("failed to query EHR update history: %v", err)
    }
    defer resultsIterator.Close()

    var history []*EHRUpdateHistory
    for resultsIterator.HasNext() {
        queryResponse, err := resultsIterator.Next()
        if err != nil {
            return nil, fmt.Errorf("failed to iterate over update history: %v", err)
        }

        var updateHistory EHRUpdateHistory
        err = json.Unmarshal(queryResponse.Value, &updateHistory)
        if err != nil {
            continue
        }

        history = append(history, &updateHistory)
    }

    return history, nil
}

func (s *SmartContract) LogAccess(ctx contractapi.TransactionContextInterface, did, action, org, justification, logTimestampStr string) error {
    timestampParsed, err := time.Parse(time.RFC3339, logTimestampStr)
    if err != nil {
        return fmt.Errorf("invalid log timestamp format: %v", err)
    }

    accessLog := AccessLog{
        Action:        action,
        Org:           org,
        Timestamp:     timestampParsed.Format(time.RFC3339),
        Justification: justification,
    }

    logJSON, err := json.Marshal(accessLog)
    if err != nil {
        return fmt.Errorf("failed to marshal access log: %v", err)
    }

    logKey := fmt.Sprintf("accessLog_%s_%d", did, timestampParsed.UnixNano())
    return ctx.GetStub().PutState(logKey, logJSON)
}

func (s *SmartContract) GetAccessLogs(ctx contractapi.TransactionContextInterface, did string) ([]AccessLog, error) {
    queryString := fmt.Sprintf(`{"selector":{"_id":{"$regex":"accessLog_%s_.*"}}}`, did)
    resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
    if err != nil {
        return nil, fmt.Errorf("failed to get access logs: %v", err)
    }
    defer resultsIterator.Close()

    var accessLogs []AccessLog
    for resultsIterator.HasNext() {
        queryResponse, err := resultsIterator.Next()
        if err != nil {
            return nil, fmt.Errorf("failed to iterate over access logs: %v", err)
        }

        var accessLog AccessLog
        err = json.Unmarshal(queryResponse.Value, &accessLog)
        if err != nil {
            return nil, fmt.Errorf("failed to unmarshal access log: %v", err)
        }

        accessLogs = append(accessLogs, accessLog)
    }

    return accessLogs, nil
}

func (s *SmartContract) RequestEHRAccess(ctx contractapi.TransactionContextInterface, requesterDID, patientDID, accessType, purpose, justification, urgencyLevel, expirationHours, timestampStr string) error {
    timestamp, err := time.Parse(time.RFC3339, timestampStr)
    if err != nil {
        return fmt.Errorf("invalid timestamp format: %v", err)
    }

    // Validate users exist
    _, err = s.GetUser(ctx, requesterDID)
    if err != nil {
        return fmt.Errorf("requester not found: %v", err)
    }

    patient, err := s.GetUser(ctx, patientDID)
    if err != nil {
        return fmt.Errorf("patient not found: %v", err)
    }

    if patient.Role != "patient" {
        return fmt.Errorf("target user is not a patient")
    }

    hours := 24 
    if expirationHours != "" {
        if h, err := time.ParseDuration(expirationHours + "h"); err == nil {
            hours = int(h.Hours())
        }
    }

    requestID := fmt.Sprintf("access_req_%s_%s_%d", requesterDID, patientDID, timestamp.UnixNano())
    
    accessRequest := AccessRequest{
        RequestID:       requestID,
        RequesterDID:    requesterDID,
        PatientDID:      patientDID,
        RequestedAccess: accessType,
        Purpose:         purpose,
        RequestedAt:     timestamp,
        ExpiresAt:       timestamp.Add(time.Duration(hours) * time.Hour),
        Status:          "pending",
        Justification:   justification,
        UrgencyLevel:    urgencyLevel,
    }

    requestJSON, err := json.Marshal(accessRequest)
    if err != nil {
        return fmt.Errorf("failed to marshal access request: %v", err)
    }

    requestKey := fmt.Sprintf("accessRequest_%s", requestID)
    return ctx.GetStub().PutState(requestKey, requestJSON)
}

func (s *SmartContract) RespondToAccessRequest(ctx contractapi.TransactionContextInterface, requestID, patientDID, response, conditions, timestampStr string) error {
    timestamp, err := time.Parse(time.RFC3339, timestampStr)
    if err != nil {
        return fmt.Errorf("invalid timestamp format: %v", err)
    }

    requestKey := fmt.Sprintf("accessRequest_%s", requestID)
    requestJSON, err := ctx.GetStub().GetState(requestKey)
    if err != nil {
        return fmt.Errorf("failed to get access request: %v", err)
    }
    if requestJSON == nil {
        return fmt.Errorf("access request not found: %s", requestID)
    }

    var accessRequest AccessRequest
    err = json.Unmarshal(requestJSON, &accessRequest)
    if err != nil {
        return fmt.Errorf("failed to unmarshal access request: %v", err)
    }

    if accessRequest.PatientDID != patientDID {
        return fmt.Errorf("unauthorized: only the patient can respond to this request")
    }

    if accessRequest.Status != "pending" {
        return fmt.Errorf("request is no longer pending")
    }
    if timestamp.After(accessRequest.ExpiresAt) {
        accessRequest.Status = "expired"
    } else if response == "approve" {
        accessRequest.Status = "approved"
        
        err = s.createAccessPermission(ctx, &accessRequest, conditions, timestampStr, timestamp)
        if err != nil {
            return fmt.Errorf("failed to create access permission: %v", err)
        }
    } else {
        accessRequest.Status = "denied"
    }

    updatedRequestJSON, err := json.Marshal(accessRequest)
    if err != nil {
        return fmt.Errorf("failed to marshal updated request: %v", err)
    }

    return ctx.GetStub().PutState(requestKey, updatedRequestJSON)
}

func (s *SmartContract) createAccessPermission(ctx contractapi.TransactionContextInterface, request *AccessRequest, conditions, timestampStr string, timestamp time.Time) error {
    permissionID := fmt.Sprintf("perm_%s_%s_%d", request.RequesterDID, request.PatientDID, timestamp.UnixNano())
    
    var conditionsList []string
    if conditions != "" {
        err := json.Unmarshal([]byte(conditions), &conditionsList)
        if err != nil {
            conditionsList = []string{conditions} 
        }
    }

    permission := AccessPermission{
        PermissionID:   permissionID,
        PatientDID:     request.PatientDID,
        ProviderDID:    request.RequesterDID,
        PermissionType: request.RequestedAccess,
        Purpose:        request.Purpose,
        GrantedAt:      timestamp,
        ExpiresAt:      request.ExpiresAt,
        Status:         "active",
        ConsentGiven:   true,
        Conditions:     conditionsList,
        GrantedBy:      request.PatientDID,
    }

    permissionJSON, err := json.Marshal(permission)
    if err != nil {
        return fmt.Errorf("failed to marshal permission: %v", err)
    }

    permissionKey := fmt.Sprintf("permission_%s", permissionID)
    return ctx.GetStub().PutState(permissionKey, permissionJSON)
}


func (s *SmartContract) CheckEHRAccess(ctx contractapi.TransactionContextInterface, providerDID, patientDID, accessType string) (bool, error) {
    queryString := fmt.Sprintf(`{"selector":{"providerDID":"%s","patientDID":"%s","status":"active"}}`, providerDID, patientDID)
    resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
    if err != nil {
        return false, fmt.Errorf("failed to query permissions: %v", err)
    }
    defer resultsIterator.Close()

    currentTime := time.Now()
    
    for resultsIterator.HasNext() {
        queryResponse, err := resultsIterator.Next()
        if err != nil {
            continue
        }

        var permission AccessPermission
        err = json.Unmarshal(queryResponse.Value, &permission)
        if err != nil {
            continue
        }

        if permission.Status == "active" && currentTime.Before(permission.ExpiresAt) {
            if permission.PermissionType == "full" || permission.PermissionType == accessType {
                return true, nil
            }
        }
    }

    return false, nil
}

func (s *SmartContract) GetPatientAccessPermissions(ctx contractapi.TransactionContextInterface, patientDID string) ([]*AccessPermission, error) {
    queryString := fmt.Sprintf(`{"selector":{"patientDID":"%s"}}`, patientDID)
    resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
    if err != nil {
        return nil, fmt.Errorf("failed to query permissions: %v", err)
    }
    defer resultsIterator.Close()

    var permissions []*AccessPermission
    for resultsIterator.HasNext() {
        queryResponse, err := resultsIterator.Next()
        if err != nil {
            continue
        }

        var permission AccessPermission
        err = json.Unmarshal(queryResponse.Value, &permission)
        if err != nil {
            continue
        }

        permissions = append(permissions, &permission)
    }

    return permissions, nil
}

func (s *SmartContract) GetPatientAccessRequests(ctx contractapi.TransactionContextInterface, patientDID string) ([]*AccessRequest, error) {
    queryString := fmt.Sprintf(`{"selector":{"patientDID":"%s"}}`, patientDID)
    resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
    if err != nil {
        return nil, fmt.Errorf("failed to query access requests: %v", err)
    }
    defer resultsIterator.Close()

    var requests []*AccessRequest
    for resultsIterator.HasNext() {
        queryResponse, err := resultsIterator.Next()
        if err != nil {
            continue
        }

        var request AccessRequest
        err = json.Unmarshal(queryResponse.Value, &request)
        if err != nil {
            continue
        }

        requests = append(requests, &request)
    }

    return requests, nil
}

// NEW: Revoke Access Permission
func (s *SmartContract) RevokeEHRAccess(ctx contractapi.TransactionContextInterface, permissionID, revokedBy, reason, timestampStr string) error {
    // Validate timestamp format
    _, err := time.Parse(time.RFC3339, timestampStr)
    if err != nil {
        return fmt.Errorf("invalid timestamp format: %v", err)
    }

    permissionKey := fmt.Sprintf("permission_%s", permissionID)
    permissionJSON, err := ctx.GetStub().GetState(permissionKey)
    if err != nil {
        return fmt.Errorf("failed to get permission: %v", err)
    }
    if permissionJSON == nil {
        return fmt.Errorf("permission not found: %s", permissionID)
    }

    var permission AccessPermission
    err = json.Unmarshal(permissionJSON, &permission)
    if err != nil {
        return fmt.Errorf("failed to unmarshal permission: %v", err)
    }

    // Only patient or the provider can revoke
    if revokedBy != permission.PatientDID && revokedBy != permission.ProviderDID {
        return fmt.Errorf("unauthorized: only patient or provider can revoke this permission")
    }

    permission.Status = "revoked"

    updatedPermissionJSON, err := json.Marshal(permission)
    if err != nil {
        return fmt.Errorf("failed to marshal updated permission: %v", err)
    }

    s.LogAccess(ctx, permission.PatientDID, "revoke_access", "", fmt.Sprintf("Permission %s revoked by %s. Reason: %s", permissionID, revokedBy, reason), timestampStr)

    return ctx.GetStub().PutState(permissionKey, updatedPermissionJSON)
}

func (s *SmartContract) GetStandardEHRWithPermission(ctx contractapi.TransactionContextInterface, patientDID, requesterDID string) (*StandardEHR, error) {
  
    if patientDID == requesterDID {
        return s.GetStandardEHR(ctx, patientDID)
    }

    hasAccess, err := s.CheckEHRAccess(ctx, requesterDID, patientDID, "read")
    if err != nil {
        return nil, fmt.Errorf("failed to check access: %v", err)
    }
    if !hasAccess {
        return nil, fmt.Errorf("access denied: no valid permission to access patient's EHR")
    }

    // Log the access
    s.LogAccess(ctx, patientDID, "read_ehr", "", fmt.Sprintf("EHR accessed by %s", requesterDID), time.Now().Format(time.RFC3339))

    return s.GetStandardEHR(ctx, patientDID)
}


func main() {
    chaincode, err := contractapi.NewChaincode(new(SmartContract))
    if err != nil {
        fmt.Printf("Error creating EHR chaincode: %v", err)
        return
    }

    if err := chaincode.Start(); err != nil {
        fmt.Printf("Error starting EHR chaincode: %v", err)
    }
}
