// UI action: Restore user profile Access
// Table: sys_user | Form button: true | Condition: gs.hasRole('admin')
(function() {
    try {
        var inputs = {};
        inputs['usersysid'] = current.getUniqueValue();

        sn_fd.FlowAPI.getRunner()
            .subflow('global.restore_user_profile_and_its_access')
            .inForeground()
            .withInputs(inputs)
            .run();

        gs.addInfoMessage('User profile access restored.');
    } catch (ex) {
        var message = ex.message || String(ex);
        gs.error('Restore user profile: ' + message);
        gs.addErrorMessage('Restore failed: ' + message);
    }
    action.setRedirectURL(current);
})();
