(function () {
    "use strict";

    const INTERVALLO = 30000;

    let generazione = 0;
    let timer = null;
    let overlay = null;

    const elementiBloccati = new Set();

function bloccaInterazioni() {
    for (const elemento of document.body.children) {
        if (elemento === overlay) continue;
        if (elemento.inert) continue;

        elemento.inert = true;
        elementiBloccati.add(elemento);
    }
}

function ripristinaInterazioni() {
    for (const elemento of elementiBloccati) {
        elemento.inert = false;
    }

    elementiBloccati.clear();
}

    function blocca(titolo, messaggio, uscita) {
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "anemos-accesso-blocco";
            overlay.className = "anemos-accesso-blocco";
            overlay.setAttribute("role", "alertdialog");
            overlay.setAttribute("aria-modal", "true");
            document.body.appendChild(overlay);
        }

        overlay.replaceChildren();

        const pannello = document.createElement("div");
        pannello.className = "anemos-accesso-pannello";

        const intestazione = document.createElement("h2");
        intestazione.textContent = titolo;

        const testo = document.createElement("p");
        testo.textContent = messaggio;

        pannello.append(intestazione, testo);

        if (uscita) {
            const pulsante = document.createElement("button");
            pulsante.textContent = "Esci dall'account";

            pulsante.addEventListener("click", async function () {
                pulsante.disabled = true;

                try {
                    const { error } =
                        await anemosSupabase.auth.signOut();

                    if (error) throw error;

                    sblocca();
                } catch (errore) {
                    pulsante.disabled = false;
                    testo.textContent =
                        "Impossibile uscire. Riprova.";
                }
            });

            pannello.appendChild(pulsante);
        }

        overlay.appendChild(pannello);
        bloccaInterazioni();
    }

    function sblocca() {
    if (overlay) {
        overlay.remove();
        overlay = null;
    }

    ripristinaInterazioni();
}

async function verifica() {
    const controllo = ++generazione;

        try {
            const { data, error } =
                await anemosSupabase.auth.getSession();

            if (controllo !== generazione) return;
            if (error) throw error;

            if (!data.session) {
                sblocca();
                return;
            }

            const risultato =
                await anemosSupabase.rpc(
                    "anemos_is_suspended"
                );

            if (controllo !== generazione) return;
            if (risultato.error) throw risultato.error;

            if (risultato.data === true) {
                blocca(
                    "Account sospeso",
                    "L'accesso ad ANEMOS è stato sospeso. " +
                    "Contatta l'amministratore.",
                    true
                );
            } else if (risultato.data === false) {
                sblocca();
            } else {
                throw new Error("Stato non verificabile");
            }

        } catch (errore) {
            if (controllo !== generazione) return;

            console.error(
                "ANEMOS - Controllo accesso:",
                errore
            );

            blocca(
                "Accesso non verificabile",
                "Impossibile verificare lo stato " +
                "dell'account. Il controllo verrà ripetuto.",
                true
            );
        }
    }

    function inizializza() {
        blocca(
            "Verifica accesso",
            "Controllo dello stato dell'account...",
            false
        );

        anemosSupabase.auth.onAuthStateChange(
            function (evento, sessione) {
                generazione++;

                if (sessione) {
                    blocca(
                        "Verifica accesso",
                        "Controllo dello stato dell'account...",
                        false
                    );
                } else {
                    sblocca();
                }

                setTimeout(verifica, 0);
            }
        );

        timer = setInterval(verifica, INTERVALLO);

        window.addEventListener("focus", verifica);

        document.addEventListener(
            "visibilitychange",
            function () {
                if (!document.hidden) verifica();
            }
        );

        verifica();
    }

    document.addEventListener(
        "DOMContentLoaded",
        inizializza
    );

})();
