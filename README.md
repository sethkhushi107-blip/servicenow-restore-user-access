# ServiceNow: Restore User Access

Restore a user's removed roles in one click, with an audit record of each removal.

Built with a custom table, a business rule, a subflow and a UI action.

![Walkthrough of the restore process](media/demo.gif)

[Watch the walkthrough in higher quality (MP4)](media/demo.mp4)

## The problem

When a role is removed from a user, ServiceNow deletes the matching row in `sys_user_has_role`. Giving access back means finding out which roles were removed and adding each one again by hand.

## How it works

```mermaid
flowchart TD
    A[Role removed from user] --> B[Business rule on sys_user_has_role]
    B --> C[(User Role Deletion Audit)]
    D[Admin clicks Restore user profile Access] --> E[UI action passes the user sys_id]
    E --> F[Subflow looks up roles not yet recovered]
    C --> F
    F --> G[For each audit record]
    G --> H[Create sys_user_has_role record]
    H --> I[Send email]
    I --> J[Mark audit record as recovered]
```

## Components

| Component | Name | Purpose |
|---|---|---|
| Table | `u_user_role_deletion_audit` | Stores each removed role |
| Business rule | Log deleted user roles for restore | Before delete on `sys_user_has_role`; writes the audit record |
| Subflow | Restore user profile and its access | Restores the roles and marks them as recovered |
| UI action | Restore user profile Access | Admin-only button on the User form |

### Audit table fields

| Field | Type |
|---|---|
| `u_user` | Reference (User) |
| `u_role` | Reference (Role) |
| `u_is_deleted` | True/False |
| `u_is_recovered` | True/False |
| `u_recoveredby` | Reference (User), not filled in yet |
| `u_recoveredon` | Date/Time, not filled in yet |

### Subflow

**Input:** `usersysid` (String), the sys_id of the user to restore.

1. **Look Up Records** on the audit table: user matches the input, deleted is true, recovered is false
2. **For Each** record found:
   1. **Create Record** in `sys_user_has_role`: user from the input, role from the audit record
   2. **Send Email**
   3. **Update Record** on the audit record: recovered set to true

Marking each record as recovered stops a second click from restoring the same role again.

## Setup

1. Create the `u_user_role_deletion_audit` table with the fields above.
2. Create a **before delete** business rule on `sys_user_has_role` using [`scripts/business-rule.js`](scripts/business-rule.js).
3. Build and publish the subflow described above.
4. Create a UI action on `sys_user` using [`scripts/ui-action.js`](scripts/ui-action.js), with the condition `gs.hasRole('admin')`.

Try it in a non-production instance first, because it grants roles.

## Test it

1. Remove a role from a test user.
2. Check that a record appears in User Role Deletion Audit.
3. Open the user and click **Restore user profile Access**.
4. Check that the role is back and the audit record shows recovered as true.

## Limitations

- Only roles removed after the business rule is active can be restored.
- The button shows for admins even when there is nothing to restore.
- The subflow does not check whether the user already has the role.
- One email is sent per role.

## Planned improvements

- [ ] Fill in who restored each role and when
- [ ] Show the button only when there are roles to restore
- [ ] Skip roles the user already has
- [ ] Send one summary email per restore
- [ ] Return the number of restored roles as a subflow output

## Credit

Based on the tutorial [Subflows in ServiceNow Explained with Real-Time Use Case](https://www.youtube.com/watch?v=-pYn7THYDXA) by Servicenow Training & Placement.
