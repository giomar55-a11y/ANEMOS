/* ANEMOS 3.1 — Sistema centralizzato di dialogo */

(function () {
    "use strict";

    let coda = Promise.resolve();

    function mostraDialogo(tipo, messaggio, titolo) {

        return new Promise((resolve) => {

            const configurazioni = {
                successo: { icona: "✓", titolo: "Operazione riuscita" },
                errore: { icona: "!", titolo: "Attenzione" },
                conferma: { icona: "?", titolo: "Conferma operazione" },
                info: { icona: "i", titolo: "Informazione" }
            };

            const config = configurazioni[tipo] || configurazioni.info;

            const overlay = document.createElement("div");
            overlay.className = "anemos-dialog-overlay";

            const finestra = document.createElement("div");
            finestra.className = "anemos-dialog anemos-dialog-" + tipo;
            finestra.setAttribute("role", "dialog");
            finestra.setAttribute("aria-modal", "true");
            finestra.setAttribute("aria-labelledby", "anemos-dialog-title");
            finestra.setAttribute("aria-describedby", "anemos-dialog-message");

            const icona = document.createElement("div");
            icona.className = "anemos-dialog-icon";
            icona.textContent = config.icona;
            icona.setAttribute("aria-hidden", "true");

            const intestazione = document.createElement("h3");
            intestazione.id = "anemos-dialog-title";
            intestazione.textContent = titolo || config.titolo;

            const testo = document.createElement("p");
            testo.id = "anemos-dialog-message";
            testo.className = "anemos-dialog-message";
            testo.textContent = messaggio;

            const pulsanti = document.createElement("div");
            pulsanti.className = "anemos-dialog-buttons";

            const precedenteFocus = document.activeElement;

            function chiudi(risultato) {
                document.removeEventListener("keydown", tastiera);
                overlay.remove();

                if (precedenteFocus && precedenteFocus.isConnected) {
                    precedenteFocus.focus();
                }

                resolve(risultato);
            }

            function tastiera(evento) {
                if (evento.key === "Escape") {
                    evento.preventDefault();
                    chiudi(false);
                }

                if (evento.key === "Tab") {
                    const elementi = Array.from(
                        pulsanti.querySelectorAll("button")
                    );

                    const primo = elementi[0];
                    const ultimo = elementi[elementi.length - 1];

                    if (evento.shiftKey && document.activeElement === primo) {
                        evento.preventDefault();
                        ultimo.focus();
                    } else if (!evento.shiftKey && document.activeElement === ultimo) {
                        evento.preventDefault();
                        primo.focus();
                    }
                }
            }

            if (tipo === "conferma") {
                const annulla = document.createElement("button");
                annulla.type = "button";
                annulla.className = "anemos-dialog-cancel";
                annulla.textContent = "Annulla";
                annulla.onclick = () => chiudi(false);
                pulsanti.appendChild(annulla);
            }

            const conferma = document.createElement("button");
            conferma.type = "button";
            conferma.className = "anemos-dialog-confirm";
            conferma.textContent = tipo === "conferma" ? "Conferma" : "OK";
            conferma.onclick = () => chiudi(true);

            pulsanti.appendChild(conferma);

            finestra.append(icona, intestazione, testo, pulsanti);
            overlay.appendChild(finestra);
            document.body.appendChild(overlay);

            document.addEventListener("keydown", tastiera);

            pulsanti.querySelector("button").focus();
        });
    }

    function accoda(tipo, messaggio, titolo) {
        const operazione = coda.then(
            () => mostraDialogo(tipo, messaggio, titolo)
        );

        coda = operazione.catch(() => {});
        return operazione;
    }

    window.AnemosDialoghi = {

        successo: (messaggio, titolo) =>
            accoda("successo", messaggio, titolo),

        errore: (messaggio, titolo) =>
            accoda("errore", messaggio, titolo),

        conferma: (messaggio, titolo) =>
            accoda("conferma", messaggio, titolo),

        info: (messaggio, titolo) =>
            accoda("info", messaggio, titolo)

    };

})();
