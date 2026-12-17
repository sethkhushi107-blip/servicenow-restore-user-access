// Business rule: Log deleted user roles for restore
// Table: sys_user_has_role | When: before | Delete: true | Order: 100
(function executeRule(current, previous /*null when async*/) {
    var audit = new GlideRecord('u_user_role_deletion_audit');
    audit.initialize();
    audit.setValue('u_user', current.getValue('user'));
    audit.setValue('u_role', current.getValue('role'));
    audit.setValue('u_is_deleted', true);
    audit.setValue('u_is_recovered', false);
    audit.insert();
})(current, previous);
