
# ReliefLink – Entity Relationship Diagram

```mermaid
erDiagram

    USERS ||--o| PARTNER_ORGANIZATIONS : has
    USERS ||--o| COORDINATOR_PROFILES : has
    USERS ||--o| VOLUNTEER_PROFILES : has

    USERS ||--o{ VERIFICATION_DOCUMENTS : uploads
    USERS ||--o{ VERIFICATION_RECORDS : undergoes
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ AUDIT_EVENTS : performs

    USERS ||--o{ VERIFICATION_RECORDS : reviews

    DISASTER_EVENTS ||--o{ AFFECTED_AREAS : contains
    AFFECTED_AREAS ||--o{ NEED_REPORTS : receives

    VOLUNTEER_PROFILES ||--o{ NEED_REPORTS : submits
    COORDINATOR_PROFILES ||--o{ NEED_REPORTS : reviews

    NEED_REPORTS ||--o{ NEED_REPORT_ITEMS : contains
    RESOURCE_CATEGORIES ||--o{ NEED_REPORT_ITEMS : categorizes

    PARTNER_ORGANIZATIONS ||--o{ RESOURCE_OFFERS : provides
    RESOURCE_CATEGORIES ||--o{ RESOURCE_OFFERS : classifies

    NEED_REPORTS ||--o{ NGO_RESOURCE_REQUESTS : generates
    PARTNER_ORGANIZATIONS ||--o{ NGO_RESOURCE_REQUESTS : receives
    COORDINATOR_PROFILES ||--o{ NGO_RESOURCE_REQUESTS : sends

    NGO_RESOURCE_REQUESTS ||--o{ NGO_RESOURCE_REQUEST_ITEMS : contains
    RESOURCE_OFFERS ||--o{ NGO_RESOURCE_REQUEST_ITEMS : references

    NGO_RESOURCE_REQUEST_ITEMS ||--o{ ALLOCATIONS : creates

    ALLOCATIONS ||--o{ DISPATCH_TASKS : assigned_for
    VOLUNTEER_PROFILES ||--o{ DISPATCH_TASKS : delivers
    COORDINATOR_PROFILES ||--o{ DISPATCH_TASKS : assigns

    DISPATCH_TASKS ||--o{ DELIVERY_PROOFS : has

    USERS {
        BIGINT user_id PK
        VARCHAR name
        VARCHAR email
        VARCHAR password
        VARCHAR role
        VARCHAR account_status
    }

    PARTNER_ORGANIZATIONS {
        BIGINT organization_id PK
        BIGINT user_id FK
        VARCHAR organization_name
        VARCHAR certificate
        VARCHAR verification_status
        VARCHAR address
    }

    COORDINATOR_PROFILES {
        BIGINT coordinator_id PK
        BIGINT user_id FK
        VARCHAR experience
        VARCHAR government_document
        VARCHAR verification_status
    }

    VOLUNTEER_PROFILES {
        BIGINT volunteer_id PK
        BIGINT user_id FK
        VARCHAR government_id_document
        VARCHAR area
        VARCHAR verification_status
    }

    VERIFICATION_DOCUMENTS {
        BIGINT document_id PK
        BIGINT user_id FK
        VARCHAR document_type
        VARCHAR file_path
    }

    VERIFICATION_RECORDS {
        BIGINT verification_id PK
        BIGINT user_id FK
        BIGINT reviewer_id FK
        VARCHAR status
        TEXT remarks
    }

    DISASTER_EVENTS {
        BIGINT disaster_id PK
        VARCHAR disaster_type
        VARCHAR disaster_name
        DATE event_date
    }

    AFFECTED_AREAS {
        BIGINT area_id PK
        BIGINT disaster_id FK
        VARCHAR area_name
        DECIMAL latitude
        DECIMAL longitude
    }

    NEED_REPORTS {
        BIGINT report_id PK
        BIGINT area_id FK
        BIGINT volunteer_id FK
        BIGINT coordinator_id FK
        VARCHAR urgency
        VARCHAR status
        TEXT description
    }

    NEED_REPORT_ITEMS {
        BIGINT item_id PK
        BIGINT report_id FK
        BIGINT category_id FK
        DECIMAL required_quantity
    }

    RESOURCE_CATEGORIES {
        BIGINT category_id PK
        VARCHAR category_name
        VARCHAR unit
    }

    RESOURCE_OFFERS {
        BIGINT offer_id PK
        BIGINT organization_id FK
        BIGINT category_id FK
        DECIMAL available_quantity
    }

    NGO_RESOURCE_REQUESTS {
        BIGINT request_id PK
        BIGINT report_id FK
        BIGINT organization_id FK
        BIGINT coordinator_id FK
        VARCHAR status
    }

    NGO_RESOURCE_REQUEST_ITEMS {
        BIGINT request_item_id PK
        BIGINT request_id FK
        BIGINT offer_id FK
        DECIMAL requested_quantity
        DECIMAL accepted_quantity
    }

    ALLOCATIONS {
        BIGINT allocation_id PK
        BIGINT request_item_id FK
        DECIMAL allocated_quantity
        VARCHAR status
    }

    DISPATCH_TASKS {
        BIGINT task_id PK
        BIGINT allocation_id FK
        BIGINT volunteer_id FK
        BIGINT coordinator_id FK
        VARCHAR delivery_status
    }

    DELIVERY_PROOFS {
        BIGINT proof_id PK
        BIGINT task_id FK
        VARCHAR proof_file
        TEXT remarks
        DATETIME submitted_at
    }

    NOTIFICATIONS {
        BIGINT notification_id PK
        BIGINT user_id FK
        TEXT message
        VARCHAR status
    }

    AUDIT_EVENTS {
        BIGINT audit_id PK
        BIGINT user_id FK
        VARCHAR action
        DATETIME created_at
    }
```
