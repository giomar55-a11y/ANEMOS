/* =====================================================
   ANEMOS 3.1
   MODULO AMMINISTRAZIONE
===================================================== */

(function () {

    "use strict";

    async function isAdmin() {

        const { data, error } = await anemosSupabase.rpc(
            "anemos_is_admin"
        );

        if (error) {
            console.error("ANEMOS Admin:", error);
            return false;
        }

        return data === true;
    }

    async function listUsers() {

        const { data, error } = await anemosSupabase.rpc(
            "anemos_admin_list_users"
        );

        if (error) {
            throw error;
        }

        return data || [];
    }

    async function setOperator(userId, enabled) {

        const { data, error } = await anemosSupabase.rpc(
            "anemos_admin_set_operator",
            {
                p_user_id: userId,
                p_enabled: enabled
            }
        );

        if (error) {
            throw error;
        }

        return data === true;
    }

        async function listSuspended() {

        const { data, error } = await anemosSupabase.rpc(
            "anemos_admin_list_suspended"
        );

        if (error) {
            throw error;
        }

        return data || [];
    }

    async function setSuspended(userId, enabled) {

        const { data, error } = await anemosSupabase.rpc(
            "anemos_admin_set_suspended",
            {
                p_user_id: userId,
                p_enabled: enabled
            }
        );

        if (error) {
            throw error;
        }

        return data === true;
    }

    window.AnemosAdmin = Object.freeze({
        isAdmin,
        listUsers,
        setOperator,
        listSuspended,
        setSuspended
    });
})();
