# PRAHARI-X Entity Relationship Diagram

## Core Entities

- `User`
  - belongs to `Role`
  - creates `AuditLog`
  - assigned to `CaseRecord`

- `CrimeCategory`
  - connects to `CaseRecord`
  - connects to `FIR`

- `CaseRecord`
  - has many `FIR`
  - has many `Person`
  - has many `Vehicle`
  - has many `Location`
  - has many `Evidence`
  - has many `CrimeLink`
  - has many `Prediction`
  - has many `CyberInvestigation`

- `Person`
  - often linked with `Vehicle`, `Location`, `CaseRecord`
  - participates in `EntityResolution`

- `CrimeLink`
  - links two cases or entities to represent hidden associations

- `NetworkNode`
  - connected with `NetworkEdge`
  - supports graph intelligence queries

- `CyberInvestigation`
  - stores URL, domain, IP, threat score, and risk analysis

- `EntityResolution`
  - stores duplicate identity scores and confidence results

## Relationship Summary

- User -> CaseRecord (1:N)
- CaseRecord -> FIR (1:N)
- CaseRecord -> Person (1:N)
- CaseRecord -> Vehicle (1:N)
- CaseRecord -> Location (1:N)
- CaseRecord -> Evidence (1:N)
- CaseRecord -> Prediction (1:N)
- CaseRecord -> CyberInvestigation (1:N)
- CaseRecord -> CrimeLink (1:N)
- NetworkNode <-> NetworkEdge (N:M)

## ER Diagram Representation

```
User --< AuditLog
User --< CaseRecord
CrimeCategory --< CaseRecord
CaseRecord --< FIR
CaseRecord --< Person
CaseRecord --< Vehicle
CaseRecord --< Location
CaseRecord --< Evidence
CaseRecord --< CrimeLink
CaseRecord --< Prediction
CaseRecord --< CyberInvestigation
NetworkNode --< NetworkEdge >-- NetworkNode
Person --< EntityResolution
```

## Notes

- Semantic search and entity resolution will leverage `pgvector`.
- Graph intelligence will use `Neo4j` to represent `NetworkNode` and `NetworkEdge` graphs.
- Audit logs record all user actions and role-based permission events.
