/* =====================================================
   ANEMOS 3.1
   INTERFACCIA AMMINISTRAZIONE
===================================================== */

(function () {

    "use strict";

    let pannello = null;
    let utenti = [];

    function creaElemento(tag, classe, testo) {

        const elemento = document.createElement(tag);

        if (classe) elemento.className = classe;
        if (testo !== undefined) elemento.textContent = testo;

        return elemento;
    }

    function creaPannello() {

        if (pannello) return pannello;

        pannello = creaElemento("section", "anemos-admin");

        pannello.id = "anemos-admin-panel";
        pannello.hidden = true;

        const intestazione = creaElemento(
            "div", "anemos-admin-header"
        );

        const titolo = creaElemento(
            "h2", "", "Amministrazione ANEMOS"
        );

        const chiudi = creaElemento(
            "button", "anemos-admin-close", "✕"
        );

        chiudi.type = "button";
        chiudi.setAttribute("aria-label", "Chiudi amministrazione");

        chiudi.addEventListener("click", chiudiPannello);

        intestazione.append(titolo, chiudi);

        const ricerca = creaElemento(
            "input", "anemos-admin-search"
        );

        ricerca.type = "search";
        ricerca.placeholder = "Cerca per e-mail...";
        ricerca.setAttribute("aria-label", "Cerca utenti");

        ricerca.addEventListener("input", function () {
            mostraUtenti(ricerca.value);
        });

        const elenco = creaElemento(
            "div", "anemos-admin-list"
        );

        elenco.id = "anemos-admin-list";

        pannello.append(intestazione, ricerca, elenco);

        document.body.appendChild(pannello);

        return pannello;
    }

    function chiudiPannello() {

        if (pannello) pannello.hidden = true;

        utenti = [];

        const elenco = document.getElementById(
            "anemos-admin-list"
        );

        if (elenco) elenco.replaceChildren();
    }

    function mostraUtenti(filtro = "") {

        const elenco = document.getElementById(
            "anemos-admin-list"
        );

        if (!elenco) return;

        elenco.replaceChildren();

        const termine = filtro.trim().toLowerCase();

        const risultati = utenti.filter(function (utente) {

            return (utente.email || "")
                .toLowerCase()
                .includes(termine);

        });

        elenco.appendChild(
            creaElemento(
                "div",
                "anemos-admin-count",
                "Utenti: " + risultati.length + " / " + utenti.length
            )
        );

        risultati.forEach(function (utente) {

            const scheda = creaElemento(
                "div", "anemos-admin-user"
            );

            const email = creaElemento(
                "div",
                "anemos-admin-email",
                utente.email || "E-mail non disponibile"
            );

            const ruolo = utente.is_admin
                ? "Amministratore"
                : utente.is_operator
                    ? "Programmatore"
                    : "Utente";

            const badge = creaElemento(
                "span",
                "anemos-admin-role",
                ruolo
            );

            badge.dataset.role = utente.is_admin
                ? "admin"
                : utente.is_operator
                    ? "operator"
                    : "user";

            const data = creaElemento(
                "div",
                "anemos-admin-date",
                "Registrazione: " +
                new Date(utente.created_at)
                    .toLocaleDateString("it-IT")
            );

            scheda.append(email, badge, data);

                       const stato = creaElemento(
                "span",
                "anemos-admin-status",
                utente.is_suspended
                    ? "🔴 Sospeso"
                    : "🟢 Attivo"
            );

            stato.dataset.status = utente.is_suspended
                ? "suspended"
                : "active";

            scheda.appendChild(stato);

            if (!utente.is_admin) {

                const pulsante = creaElemento(
                    "button",
                    "anemos-admin-action",
                    utente.is_operator
                        ? "Revoca programmatore"
                        : "Nomina programmatore"
                );

                pulsante.type = "button";

                pulsante.addEventListener(
                    "click",
                    async function () {

                        pulsante.disabled = true;

                        try {
                            await modificaRuolo(utente);
                        } finally {
                            pulsante.disabled = false;
                        }

                    }
                );

                scheda.appendChild(pulsante);
                               const pulsanteStato = creaElemento(
                    "button",
                    "anemos-admin-action anemos-admin-suspend",
                    utente.is_suspended
                        ? "Riattiva utente"
                        : "Sospendi utente"
                );

                pulsanteStato.type = "button";

                pulsanteStato.dataset.status =
                    utente.is_suspended
                        ? "suspended"
                        : "active";

                pulsanteStato.addEventListener(
                    "click",
                    async function () {

                        pulsanteStato.disabled = true;

                        try {
                            await modificaSospensione(utente);
                        } finally {
                            pulsanteStato.disabled = false;
                        }

                    }
                );

                scheda.appendChild(pulsanteStato);
            }

            elenco.appendChild(scheda);

        });
    }

    async function modificaRuolo(utente) {

        const abilita = !utente.is_operator;

        const messaggio = abilita
            ? "Nominare programmatore " + utente.email + "?"
            : "Revocare il ruolo di programmatore a " +
                utente.email + "?";

        const confermato =
            await AnemosDialoghi.conferma(messaggio);

        if (!confermato) return;

        try {

            const successo = await AnemosAdmin.setOperator(
                utente.user_id,
                abilita
            );

            if (!successo) {
                throw new Error("Operazione non riuscita");
            }

            utente.is_operator = abilita;

            if (pannello && !pannello.hidden) {

                const ricerca = pannello.querySelector(
                    ".anemos-admin-search"
                );

                mostraUtenti(ricerca ? ricerca.value : "");

            }

            await AnemosDialoghi.successo(
                abilita
                    ? "Programmatore nominato."
                    : "Ruolo programmatore revocato."
            );

        } catch (errore) {

            console.error("ANEMOS Admin:", errore);

            await AnemosDialoghi.errore(
                "Impossibile modificare il ruolo."
            );

        }
    }
    async function modificaSospensione(utente) {

        const sospendi = !utente.is_suspended;

        const messaggio = sospendi
            ? "Sospendere l'utente " + utente.email + "?"
            : "Riattivare l'utente " + utente.email + "?";

        const confermato =
            await AnemosDialoghi.conferma(messaggio);

        if (!confermato) return;

        try {

            const successo = await AnemosAdmin.setSuspended(
                utente.user_id,
                sospendi
            );

            if (!successo) {
                throw new Error("Operazione non riuscita");
            }

            utente.is_suspended = sospendi;

            if (pannello && !pannello.hidden) {

                const ricerca = pannello.querySelector(
                    ".anemos-admin-search"
                );

                mostraUtenti(ricerca ? ricerca.value : "");

            }

            await AnemosDialoghi.successo(
                sospendi
                    ? "Stato impostato su Sospeso."
                    : "Utente riattivato."
            );

        } catch (errore) {

            console.error("ANEMOS Admin:", errore);

            await AnemosDialoghi.errore(
                "Impossibile modificare lo stato dell'utente."
            );

        }
    }
    async function apriPannello() {

        try {

            if (!(await AnemosAdmin.isAdmin())) {

                chiudiPannello();

                await AnemosDialoghi.errore(
                    "Accesso non autorizzato."
                );

                return;
            }

                        utenti = await AnemosAdmin.listUsers();

            const sospesi =
                await AnemosAdmin.listSuspended();

            const idSospesi = new Set(
                sospesi.map(s => s.user_id)
            );

            utenti.forEach(function (utente) {

                utente.is_suspended =
                    idSospesi.has(utente.user_id);

            });

            creaPannello();

            const ricerca = pannello.querySelector(
                ".anemos-admin-search"
            );

            ricerca.value = "";

            mostraUtenti();

            pannello.hidden = false;

            ricerca.focus();

        } catch (errore) {

            chiudiPannello();

            console.error("ANEMOS Admin:", errore);

            await AnemosDialoghi.errore(
                "Impossibile caricare gli utenti."
            );

        }
    }

    window.AnemosAdminUI = Object.freeze({
        apri: apriPannello,
        chiudi: chiudiPannello
    });
    /* ACCESSO AMMINISTRAZIONE */

    let verificaAccesso = 0;

    function inizializzaAccessoAdmin() {

        const account = document.getElementById(
            "anemos-auth-utente"
        );

        if (!account) return;

        const pulsante = creaElemento(
            "button",
            "anemos-admin-entry",
            "Amministrazione"
        );

        pulsante.id = "anemos-admin-entry";
        pulsante.type = "button";
        pulsante.hidden = true;

        pulsante.addEventListener("click", apriPannello);

        account.insertAdjacentElement(
            "afterend",
            pulsante
        );

        anemosSupabase.auth.onAuthStateChange(
            function (evento, sessione) {

                const verifica = ++verificaAccesso;

                pulsante.hidden = true;

                if (!sessione) {

                    chiudiPannello();
                    return;

                }

                setTimeout(async function () {

                    try {

                        const autorizzato =
                            await AnemosAdmin.isAdmin();

                        if (verifica !== verificaAccesso) {
                            return;
                        }

                        pulsante.hidden = !autorizzato;

                        if (!autorizzato) {
                            chiudiPannello();
                        }

                    } catch (errore) {

                        console.error("ANEMOS Admin:", errore);

                    }

                }, 0);

            }
        );
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            inizializzaAccessoAdmin
        );

    } else {

        inizializzaAccessoAdmin();

    }
})();
