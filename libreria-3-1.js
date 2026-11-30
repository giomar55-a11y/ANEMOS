

/* =====================================================
   ANEMOS 3.1
   LIBRERIA ANEMODROMI v1.0

   Archivio locale degli Anemodromi salvati.

   Principi:
   - la sequenza completa è la fonte originale
   - i motori possono essere ricalcolati
   - l'Intento è obbligatorio
   - prima versione basata su localStorage
===================================================== */


const ANEMOS_LIBRERIA_CHIAVE =
    "ANEMOS_LIBRERIA_3_1";

const ANEMOS_LIBRERIA_VERSIONE =
    1;

const ANEMOS_TIPO_ANEMODROMO =
    "anemodromo";

const ANEMOS_TIPO_ANEMOSYSTEMA =
    "anemosystema";

function anemosSystemaCrea() {

    return {
        tipo:
            ANEMOS_TIPO_ANEMOSYSTEMA,

        blocchi: []
    };

}

function anemosSystemaAggiungiAnemodromo(
    anemosystema,
    anemodromo,
    cicli = 1
) {

    if (
        !anemosystema ||
        !Array.isArray(
            anemosystema.blocchi
        ) ||
        !anemodromo
    ) {
        return false;
    }

    const numeroCicli =
        Math.max(
            1,
            Math.floor(
                Number(cicli) || 1
            )
        );

    anemosystema.blocchi.push({
       id:
    (
              window.crypto &&
              window.crypto.randomUUID
                  ? window.crypto.randomUUID()
                  : Date.now().toString()
    ),
        cicli:
            numeroCicli,

        sequenza:
            anemosLibreriaClona(
                anemodromo
            )
    });

    return true;
}

function anemosSystemaImpostaCicli(
    anemosystema,
    bloccoId,
    cicli
) {

    if (
        !anemosystema ||
        !Array.isArray(
            anemosystema.blocchi
        )
    ) {
        return false;
    }

    const blocco =
        anemosystema.blocchi.find(
            elemento =>
                elemento.id === bloccoId
        );

    if (!blocco) {
        return false;
    }

    blocco.cicli =
        Math.max(
            1,
            Math.floor(
                Number(cicli) || 1
            )
        );

    return true;
}

function anemosSystemaEliminaBlocco(
    anemosystema,
    bloccoId
) {

    if (
        !anemosystema ||
        !Array.isArray(
            anemosystema.blocchi
        )
    ) {
        return false;
    }

    const indice =
        anemosystema.blocchi.findIndex(
            elemento =>
                elemento.id === bloccoId
        );

    if (indice === -1) {
        return false;
    }

    anemosystema.blocchi.splice(
        indice,
        1
    );

    return true;
}

function anemosSystemaSpostaBlocco(
    anemosystema,
    bloccoId,
    nuovoIndice
) {

    if (
        !anemosystema ||
        !Array.isArray(
            anemosystema.blocchi
        )
    ) {
        return false;
    }

    const indiceAttuale =
        anemosystema.blocchi.findIndex(
            elemento =>
                elemento.id === bloccoId
        );

    if (indiceAttuale === -1) {
        return false;
    }

    const indiceDestinazione =
        Math.max(
            0,
            Math.min(
                anemosystema.blocchi.length - 1,
                Math.floor(
                    Number(nuovoIndice) || 0
                )
            )
        );

    const [blocco] =
        anemosystema.blocchi.splice(
            indiceAttuale,
            1
        );

    anemosystema.blocchi.splice(
        indiceDestinazione,
        0,
        blocco
    );

    return true;
}

function anemosSystemaContaCicli(
    anemosystema
) {

    if (
        !anemosystema ||
        !Array.isArray(
            anemosystema.blocchi
        )
    ) {
        return 0;
    }

    return anemosystema.blocchi.reduce(
        function (
            totale,
            blocco
        ) {
            return totale +
                Math.max(
                    1,
                    Math.floor(
                        Number(
                            blocco.cicli
                        ) || 1
                    )
                );
        },
        0
    );
}

function anemosSystemaContaBlocchi(
    anemosystema
) {

    if (
        !anemosystema ||
        !Array.isArray(
            anemosystema.blocchi
        )
    ) {
        return 0;
    }

    return anemosystema.blocchi.length;
}

function anemosSystemaValido(
    anemosystema
) {

    return Boolean(
        anemosystema &&
        anemosystema.tipo ===
            ANEMOS_TIPO_ANEMOSYSTEMA &&
        Array.isArray(
            anemosystema.blocchi
        ) &&
        anemosystema.blocchi.length >= 2
    );
}

/* =====================================================
   LETTURA LIBRERIA
===================================================== */

function anemosLibreriaLeggi() {

    try {

        const dati =
            localStorage.getItem(
                ANEMOS_LIBRERIA_CHIAVE
            );

        if (!dati) {
            return [];
        }


        const libreria =
            JSON.parse(
                dati
            );


        if (
            !Array.isArray(libreria)
        ) {
            return [];
        }


        return libreria;

    } catch (errore) {

        return [];

    }
}

/* =====================================================
   LETTURA LIBRERIA DA SUPABASE
===================================================== */

async function anemosLibreriaLeggiSupabase() {

    try {

        const {
            data: sessionData,
            error: sessionError
        } =
            await anemosSupabase.auth.getSession();


        if (
            sessionError ||
            !sessionData.session
        ) {

            return {
                successo: false,
                motivo: "utente-non-autenticato",
                libreria: []
            };

        }


        const {
            data,
            error
        } =
            await anemosSupabase
                .from("anemodromi")
                .select(
    "id, user_id, nome, intento_id, note, sequenza, tipo, versione, created_at, updated_at"
)
                .order(
                    "created_at",
                    {
                        ascending: false
                    }
                );


        if (error) {

            return {
                successo: false,
                motivo: "errore-lettura",
                errore: error,
                libreria: []
            };

        }


        return {
    successo: true,
    libreria:
        (data || [])
            .map(
                anemosLibreriaVoceDaSupabase
            )
            .filter(Boolean)
};

    } catch (errore) {

        return {
            successo: false,
            motivo: "errore-lettura",
            errore: errore,
            libreria: []
        };

    }

}

/* =====================================================
   CONVERSIONE VOCE SUPABASE → FORMATO LIBRERIA ANEMOS
===================================================== */

function anemosLibreriaVoceDaSupabase(
    riga
) {

    if (!riga) {
        return null;
    }

    return {

        id:
            riga.id,

        versione:
            riga.versione,

        creatoIl:
            riga.created_at,

        nome:
    riga.nome,

tipo:
    riga.tipo ||
    ANEMOS_TIPO_ANEMODROMO,

intento:
    riga.intento_id,
        note:
            riga.note || "",

        sequenza:
            riga.sequenza

    };

}

/* =====================================================
   LETTURA LIBRERIA CON SORGENTE AUTOMATICA
===================================================== */

async function anemosLibreriaLeggiDisponibile() {

    const risultatoSupabase =
        await anemosLibreriaLeggiSupabase();

    if (
        risultatoSupabase &&
        risultatoSupabase.successo
    ) {

        return {
            successo: true,
            sorgente: "supabase",
            libreria:
                risultatoSupabase.libreria
        };

    }

    return {
        successo: false,
        sorgente: "supabase",
        motivo:
            risultatoSupabase
                ? risultatoSupabase.motivo
                : "errore-lettura",
        libreria: []
    };

}
/* =====================================================
   MIGRAZIONE LIBRERIA LOCALE → SUPABASE
===================================================== */

async function anemosLibreriaMigraLocaleSupabase() {

   const risultatoSupabase =
    await anemosLibreriaLeggiSupabase();

if (
    !risultatoSupabase.successo
) {
    return {
        successo: false,
        migrate: 0,
        motivo:
            risultatoSupabase.motivo
    };
}

if (
    risultatoSupabase.libreria.length > 0
) {
    return {
        successo: false,
        migrate: 0,
        motivo:
            "supabase-non-vuoto"
    };
}

    const libreriaLocale =
        anemosLibreriaLeggi();

    if (
        libreriaLocale.length === 0
    ) {
        return {
            successo: true,
            migrate: 0
        };
    }

    let migrate = 0;

    for (
        const voce of libreriaLocale
    ) {

        const risultato =
            await anemosLibreriaScriviSupabase(
                voce.nome,
                voce.intento,
                voce.note || "",
                voce.sequenza
            );

        if (
            !risultato.successo
        ) {
            return {
                successo: false,
                migrate: migrate,
                motivo:
                    risultato.motivo
            };
        }

        migrate += 1;
    }

    return {
        successo: true,
        migrate: migrate
    };

}

/* =====================================================
   SCRITTURA LIBRERIA SU SUPABASE
===================================================== */

async function anemosLibreriaScriviSupabase(
    nome,
    intentoId,
    note,
    sequenza,
    tipo = ANEMOS_TIPO_ANEMODROMO,
    sharedSourceId = null
) {
   try {

        const {
            data: sessionData,
            error: sessionError
        } =
            await anemosSupabase.auth.getSession();


        if (
            sessionError ||
            !sessionData.session
        ) {

            return {
                successo: false,
                motivo: "utente-non-autenticato"
            };

        }


        const utente =
            sessionData.session.user;


        const {
            data,
            error
        } =
            await anemosSupabase
                .from("anemodromi")
                .insert({
                    user_id: utente.id,
                    shared_source_id: sharedSourceId,
                    nome: String(nome ?? "").trim(),
                    intento_id: String(intentoId ?? "").trim(),
                    note: String(note ?? "").trim(),
sequenza: sequenza,
tipo: tipo,
versione: ANEMOS_LIBRERIA_VERSIONE
                })
                .select(
    "id, user_id, nome, intento_id, note, sequenza, tipo, versione, created_at, updated_at, shared_source_id"
)
                .single();


        if (error) {

            return {
                successo: false,
                motivo: "errore-scrittura",
                errore: error
            };

        }


        return {
            successo: true,
            voce: data
        };


    } catch (errore) {

        return {
            successo: false,
            motivo: "errore-scrittura",
            errore: errore
        };

    }

}

/* =====================================================
   MODIFICA LIBRERIA SU SUPABASE
===================================================== */

async function anemosLibreriaModificaSupabase(
    id,
    nome,
    intentoId,
    note,
    sequenza,
    tipo = ANEMOS_TIPO_ANEMODROMO
) {
    try {

        const {
            data: sessionData,
            error: sessionError
        } =
            await anemosSupabase.auth.getSession();

        if (
            sessionError ||
            !sessionData.session
        ) {
            return {
                successo: false,
                motivo: "utente-non-autenticato"
            };
        }

        const {
            data,
            error
        } =
            await anemosSupabase
                .from("anemodromi")
                .update({
                    nome: String(nome ?? "").trim(),
                    intento_id: String(intentoId ?? "").trim(),
                    note: String(note ?? "").trim(),
                    sequenza: sequenza,
                    tipo: tipo,
                    versione: ANEMOS_LIBRERIA_VERSIONE,
                    updated_at: new Date().toISOString()                })
                    .eq(
                    "id",
                    String(id)
                )
                .select(
    "id, user_id, nome, intento_id, note, sequenza, tipo, versione, created_at, updated_at"
)
                .single();

        if (error) {
            return {
                successo: false,
                motivo: "errore-modifica",
                errore: error
            };
        }

        return {
            successo: true,
            voce: data
        };

    } catch (errore) {
        return {
            successo: false,
            motivo: "errore-modifica",
            errore: errore
        };
    }

}

/* =====================================================
   ELIMINAZIONE LIBRERIA DA SUPABASE
===================================================== */

async function anemosLibreriaEliminaSupabase(
    id
) {

    try {

        const {
            data: sessionData,
            error: sessionError
        } =
            await anemosSupabase.auth.getSession();


        if (
            sessionError ||
            !sessionData.session
        ) {

            return {
                successo: false,
                motivo: "utente-non-autenticato"
            };

        }


        const {
    data,
    error
} =
    await anemosSupabase
        .from("anemodromi")
        .delete()
        .eq(
            "id",
            String(id)
        )
        .select("id")
        .single();

        if (error) {

            return {
                successo: false,
                motivo: "errore-eliminazione",
                errore: error
            };

        }


        return {
    successo: true,
    id: data.id
};

    } catch (errore) {

        return {
            successo: false,
            motivo: "errore-eliminazione",
            errore: errore
        };

    }

}

/* =====================================================
   SCRITTURA LIBRERIA
===================================================== */

function anemosLibreriaScrivi(
    libreria
) {

    if (
        !Array.isArray(libreria)
    ) {
        return false;
    }


    try {

        localStorage.setItem(
            ANEMOS_LIBRERIA_CHIAVE,
            JSON.stringify(
                libreria
            )
        );

        return true;

    } catch (errore) {

        return false;

    }
}


/* =====================================================
   COPIA INDIPENDENTE DELLA SEQUENZA

   Evita che successive modifiche nell'editor
   alterino l'Anemodromo già archiviato.
===================================================== */

function anemosLibreriaClona(
    valore
) {

    return JSON.parse(
        JSON.stringify(
            valore
        )
    );
}


/* =====================================================
   ID UNIVOCO
===================================================== */

function anemosLibreriaCreaId() {

    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID ===
            "function"
    ) {

        return crypto.randomUUID();

    }


    return (
        "anemos-" +
        Date.now() +
        "-" +
        Math.random()
            .toString(36)
            .slice(2, 10)
    );
}

/* =====================================================
   SALVATAGGIO ANEMODROMO
===================================================== */

function anemosLibreriaSalva(
    sequenza,
    nome,
    intentoId,
    note = ""
) {

    const nomePulito =
        String(
            nome ?? ""
        ).trim();

    const intentoPulito =
        String(
            intentoId ?? ""
        ).trim();

    const notePulite =
        String(
            note ?? ""
        ).trim();


    /*
       Nome e Intento sono obbligatori.
    */

    if (
        !nomePulito ||
        !intentoPulito ||
        !sequenza
    ) {

        return {
            successo: false,
            motivo: "dati-mancanti"
        };

    }


    /*
       La sequenza deve contenere
       almeno un Anemomero.
    */

    const anemomeri =
        anemosLibreriaClona(
            sequenza
        );


    if (
        !Array.isArray(
            anemomeri.anemodromi
        ) ||
        anemomeri.anemodromi.length === 0
    ) {

        return {
            successo: false,
            motivo: "sequenza-vuota"
        };

    }


    const voce = {

        id:
            anemosLibreriaCreaId(),

        versione:
            ANEMOS_LIBRERIA_VERSIONE,

        creatoIl:
            new Date().toISOString(),

        nome:
    nomePulito,

tipo:
    ANEMOS_TIPO_ANEMODROMO,

intento:
    intentoPulito,
        note:
            notePulite,

        sequenza:
            anemomeri

    };


    const libreria =
        anemosLibreriaLeggi();


    libreria.push(
        voce
    );


    const scritto =
        anemosLibreriaScrivi(
            libreria
        );


    if (!scritto) {

        return {
            successo: false,
            motivo: "errore-scrittura"
        };

    }


    return {
        successo: true,
        voce: voce
    };
}

function anemosLibreriaSalvaAnemosystema(
    anemosystema,
    nome,
    note = ""
) {

    const nomePulito =
        String(nome ?? "").trim();

    const notePulite =
        String(note ?? "").trim();

    if (
        !nomePulito ||
        !anemosSystemaValido(anemosystema)
    ) {
        return {
            successo: false,
            motivo: "dati-mancanti"
        };
    }

    const voce = {

        id:
            anemosLibreriaCreaId(),

        versione:
            ANEMOS_LIBRERIA_VERSIONE,

        creatoIl:
            new Date().toISOString(),

        nome:
            nomePulito,

        tipo:
            ANEMOS_TIPO_ANEMOSYSTEMA,

        intento:
            "",

        note:
            notePulite,

        sequenza:
            anemosLibreriaClona(
                anemosystema
            )

    };

    const libreria =
        anemosLibreriaLeggi();

    libreria.push(voce);

    const scritto =
        anemosLibreriaScrivi(
            libreria
        );

    if (!scritto) {
        return {
            successo: false,
            motivo: "errore-scrittura"
        };
    }

    return {
        successo: true,
        voce: voce
    };
}

/* =====================================================
   SALVATAGGIO ANEMOSYSTEMA SU SUPABASE
===================================================== */

async function anemosLibreriaSalvaAnemosystemaSupabase(
    anemosystema,
    nome,
    note = ""
) {

    const nomePulito =
        String(nome ?? "").trim();

    const notePulite =
        String(note ?? "").trim();

    if (
        !nomePulito ||
        !anemosSystemaValido(anemosystema)
    ) {
        return {
            successo: false,
            motivo: "dati-mancanti"
        };
    }

    return await anemosLibreriaScriviSupabase(
        nomePulito,
        "",
        notePulite,
        anemosLibreriaClona(
            anemosystema
        ),
        ANEMOS_TIPO_ANEMOSYSTEMA
    );
}

/* =====================================================
   MODIFICA DATI VOCE LIBRERIA
===================================================== */

function anemosLibreriaModifica(
    id,
    nome,
    note = ""
) {

    const nomePulito =
        String(
            nome ?? ""
        ).trim();

    const notePulite =
        String(
            note ?? ""
        ).trim();


    if (
        !id ||
        !nomePulito
    ) {

        return {
            successo: false,
            motivo: "dati-mancanti"
        };

    }


    const libreria =
        anemosLibreriaLeggi();


    const voce =
        libreria.find(
            function (elemento) {
                return elemento.id === id;
            }
        );


    if (!voce) {

        return {
            successo: false,
            motivo: "non-trovato"
        };

    }


    voce.nome =
        nomePulito;

    voce.note =
        notePulite;


    const scritto =
        anemosLibreriaScrivi(
            libreria
        );


    if (!scritto) {

        return {
            successo: false,
            motivo: "errore-scrittura"
        };

    }


    return {
        successo: true,
        voce: voce
    };

}

/* =====================================================
   DUPLICA VOCE LIBRERIA
===================================================== */

function anemosLibreriaDuplica(
    id
) {

    if (!id) {

        return {
            successo: false,
            motivo: "dati-mancanti"
        };

    }


    const libreria =
        anemosLibreriaLeggi();


    const originale =
        libreria.find(
            function (elemento) {
                return elemento.id === id;
            }
        );


    if (!originale) {

        return {
            successo: false,
            motivo: "non-trovato"
        };

    }


    const copia =
        anemosLibreriaClona(
            originale
        );


    copia.id =
        anemosLibreriaCreaId();

    copia.creatoIl =
        new Date().toISOString();

    copia.nome =
        originale.nome + " copia";


    libreria.push(
        copia
    );


    const scritto =
        anemosLibreriaScrivi(
            libreria
        );


    if (!scritto) {

        return {
            successo: false,
            motivo: "errore-scrittura"
        };

    }


    return {
        successo: true,
        voce: copia
    };

}

/* =====================================================
   ELIMINA VOCE LIBRERIA
===================================================== */

function anemosLibreriaElimina(
    id
) {

    if (!id) {

        return {
            successo: false,
            motivo: "dati-mancanti"
        };

    }


    const libreria =
        anemosLibreriaLeggi();


    const nuovaLibreria =
        libreria.filter(
            function (elemento) {
                return elemento.id !== id;
            }
        );


    if (
        nuovaLibreria.length ===
        libreria.length
    ) {

        return {
            successo: false,
            motivo: "non-trovato"
        };

    }


    const scritto =
        anemosLibreriaScrivi(
            nuovaLibreria
        );


    if (!scritto) {

        return {
            successo: false,
            motivo: "errore-scrittura"
        };

    }


    return {
        successo: true
    };

}

function anemosConferma(
    messaggio,
    titolo = "Conferma"
) {

    return new Promise(
        function (resolve) {

            const overlay =
                document.getElementById(
                    "anemos-conferma-overlay"
                );

            const titoloElemento =
                document.getElementById(
                    "anemos-conferma-titolo"
                );

            const messaggioElemento =
                document.getElementById(
                    "anemos-conferma-messaggio"
                );

            const annulla =
                document.getElementById(
                    "anemos-conferma-annulla"
                );

            const conferma =
                document.getElementById(
                    "anemos-conferma-ok"
                );

            if (
                !overlay ||
                !messaggioElemento ||
                !annulla ||
                !conferma
            ) {
                resolve(false);
                return;
            }

            if (titoloElemento) {
                titoloElemento.textContent =
                    titolo;
            }

            messaggioElemento.textContent =
                messaggio;

            function chiudi(
                risultato
            ) {

                overlay.hidden = true;

                annulla.removeEventListener(
                    "click",
                    annullaAzione
                );

                conferma.removeEventListener(
                    "click",
                    confermaAzione
                );

                resolve(
                    risultato
                );
            }

            function annullaAzione() {
                chiudi(false);
            }

            function confermaAzione() {
                chiudi(true);
            }

            annulla.addEventListener(
                "click",
                annullaAzione
            );

            conferma.addEventListener(
                "click",
                confermaAzione
            );

            overlay.hidden = false;
        }
    );
}

/* =====================================================
   INTERFACCIA SALVATAGGIO
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const pulsanteSalva =
            document.getElementById(
                "salva-anemodromo"
            );

       const pulsanteSalvaAnemosystema =
    document.getElementById(
        "salva-anemosystema"
    );

        const pannello =
            document.getElementById(
                "salva-libreria"
            );

        const pulsanteChiudi =
            document.getElementById(
                "chiudi-salva-libreria"
            );

        const pulsanteAnnulla =
            document.getElementById(
                "annulla-salva-libreria"
            );


        if (
            !pulsanteSalva ||
            !pannello
        ) {
            return;
        }


        function chiudiPannello() {

    delete pannello.dataset.modificaId;
    delete pannello.dataset.modificaIntento;
    delete pannello.dataset.modificaSequenza;
    delete pannello.dataset.modificaTipo;
    delete pannello.dataset.modificaOrigine;

    pulsanteConferma.textContent =
        "Salva nella Libreria";

    pannello.classList.remove(
        "aperto"
    );

}


        pulsanteSalva.addEventListener(
    "click",
    async function () {

       document.getElementById(
    "menu-azioni-anemodromo-pannello"
).hidden = true;

        const {
            data: sessionData
        } =
            await anemosSupabase.auth.getSession();

        if (
            !sessionData.session
        ) {

            await AnemosDialoghi.info(
    anemosOttieniLingua() === ANEMOS_LINGUA.ITALIANO
        ? "Per salvare un respiro nella Libreria devi accedere al tuo account ANEMOS."
        : "Per salvare un Anemodromo nella Libreria devi accedere al tuo account ANEMOS."
);
            return;

        }
                /*
                   Deve esistere almeno
                   un Anemomero.
                */

                if (
                    typeof anemos31 === "undefined" ||
                    !Array.isArray(
                        anemos31.anemodromi
                    ) ||
                    anemos31.anemodromi.length === 0
                ) {

                    await AnemosDialoghi.info(
    anemosOttieniLingua() === ANEMOS_LINGUA.ITALIANO
        ? "Crea almeno una fase respiratoria prima di salvare."
        : "Crea almeno un Anemomero prima di salvare."
);
                    return;

                }


                /*
                   L'Intento è obbligatorio.
                */

                if (
                    !anemos31.intento
                ) {

                    await AnemosDialoghi.info(
                        "Seleziona un Intento prima di salvare."
                    );

                    return;

                }


                /*
                   Nome già presente
                   nell'editor principale.
                */

                const nomePrincipale =
                    document.getElementById(
                        "nome-respirazione"
                    );

                const nomeSalvataggio =
                    document.getElementById(
                        "salva-libreria-nome"
                    );


                if (
                    nomePrincipale &&
                    nomeSalvataggio
                ) {

                    nomeSalvataggio.value =
                        nomePrincipale.value;

                }


                /*
                   Mostra il nome leggibile
                   dell'Intento selezionato.
                */

                const selettoreIntento =
                    document.getElementById(
                        "selettore-intento"
                    );

                const intentoAnteprima =
                    document.getElementById(
                        "salva-libreria-intento"
                    );


                if (
                    selettoreIntento &&
                    intentoAnteprima
                ) {

                    const opzione =
                        selettoreIntento.options[
                            selettoreIntento.selectedIndex
                        ];

                    intentoAnteprima.textContent =
                        opzione
                            ? opzione.textContent
                            : anemos31.intento;

                }


                /*
                   Recupera i risultati già
                   calcolati dal riepilogo.
                */

                const collegamenti = [

                    [
                        "durata-totale",
                        "salva-libreria-durata"
                    ],

                    [
                        "anemoschesi-esito",
                        "salva-libreria-anemoschesi"
                    ],

                    [
                        "anemobaros-esito",
                        "salva-libreria-anemobaros"
                    ],

                    [
                        "anemosinthesis-esito",
                        "salva-libreria-anemosinthesis"
                    ]

                ];


                collegamenti.forEach(
                    function (coppia) {

                        const origine =
                            document.getElementById(
                                coppia[0]
                            );

                        const destinazione =
                            document.getElementById(
                                coppia[1]
                            );


                        if (
                            origine &&
                            destinazione
                        ) {

                            destinazione.textContent =
                                origine.textContent;

                        }

                    }
                );


                /*
                   Apertura pannello.
                */
pannello.dataset.tipoSalvataggio =
    ANEMOS_TIPO_ANEMODROMO;

const etichettaNome =
    document.getElementById(
        "etichetta-nome-anemodromo"
    );

if (etichettaNome) {
    etichettaNome.textContent =
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? "Nome respiro"
            : "Nome Anemodromo";
}
                pannello.classList.add(
                    "aperto"
                );

            }
        );

        if (pulsanteSalvaAnemosystema) {

            pulsanteSalvaAnemosystema.addEventListener(
                "click",
                async function () {

                   document.getElementById(
    "menu-azioni-anemosystema-pannello"
).hidden = true;

                    const {
                        data: sessionData
                    } =
                        await anemosSupabase.auth.getSession();

                    if (
                        !sessionData.session
                    ) {

                       await AnemosDialoghi.info(
    anemosOttieniLingua() === ANEMOS_LINGUA.ITALIANO
        ? "Per salvare una respirazione nella Libreria devi accedere al tuo account ANEMOS."
        : "Per salvare un Anemosystema nella Libreria devi accedere al tuo account ANEMOS."
);
                        return;
                    }

                    if (
                        typeof anemosystemaCorrente === "undefined" ||
                        !anemosSystemaValido(
                            anemosystemaCorrente
                        )
                    ) {

                        await AnemosDialoghi.info(
    anemosOttieniLingua() === ANEMOS_LINGUA.ITALIANO
        ? "La respirazione deve contenere almeno 2 respiri."
        : "L'Anemosystema deve contenere almeno 2 Anemodromi."
);
                        return;
                    }

                    const nomePrincipale =
                        document.getElementById(
                            "nome-respirazione"
                        );

                    const nomeSalvataggio =
                        document.getElementById(
                            "salva-libreria-nome"
                        );

                    if (
                        nomePrincipale &&
                        nomeSalvataggio
                    ) {

                        nomeSalvataggio.value =
                            nomePrincipale.value;
                    }

                    pannello.dataset.tipoSalvataggio =
                        ANEMOS_TIPO_ANEMOSYSTEMA;

                   const etichettaNome =
    document.getElementById(
        "etichetta-nome-anemodromo"
    );

if (etichettaNome) {
    etichettaNome.textContent =
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? "Nome respirazione"
            : "Nome Anemosystema";
}

                    pannello.classList.add(
                        "aperto"
                    );
                }
            );
        }


        if (pulsanteChiudi) {
       

            pulsanteChiudi.addEventListener(
                "click",
                chiudiPannello
            );

        }


        if (pulsanteAnnulla) {

            pulsanteAnnulla.addEventListener(
                "click",
                chiudiPannello
            );

        }


        /*
           Tocco sullo sfondo:
           chiude il pannello.
        */

               pannello.addEventListener(
            "click",
            function (evento) {

                if (
                    evento.target === pannello
                ) {

                    chiudiPannello();

                }

            }
        );


        /*
           Conferma salvataggio
           nella Libreria.
        */

        const pulsanteConferma =
            document.getElementById(
                "conferma-salva-libreria"
            );


        if (pulsanteConferma) {

            pulsanteConferma.addEventListener(
    "click",
    async function () {
                    const campoNome =
                        document.getElementById(
                            "salva-libreria-nome"
                        );

                    const campoNote =
                        document.getElementById(
                            "salva-libreria-note"
                        );


                    const nome =
                        campoNome
                            ? campoNome.value.trim()
                            : "";

                    const note =
                        campoNote
                            ? campoNote.value.trim()
                            : "";


                    if (!nome) {

                        await AnemosDialoghi.info(
    anemosOttieniLingua() === ANEMOS_LINGUA.ITALIANO
        ? "Inserisci un nome."
        : "Inserisci un nome per l'Anemodromo."
);
                        return;

                    }


                    const modificaId =
    pannello.dataset.modificaId || "";


if (
    !modificaId &&
    pannello.dataset.tipoSalvataggio !==
        ANEMOS_TIPO_ANEMOSYSTEMA &&
    (
        typeof anemos31 === "undefined" ||
        !anemos31.intento
    )
) {

    await AnemosDialoghi.info(
        "Seleziona un Intento prima di salvare."
    );

    return;

}
                 
let risultato;


if (
    modificaId &&
    pannello.dataset.modificaOrigine === "condivisa"
) {

    risultato = await anemosCondivisaModifica(
        modificaId,
        {
            nome: nome,
            note: note,
            intento: pannello.dataset.modificaIntento || "",
            sequenza: JSON.parse(
                pannello.dataset.modificaSequenza
            ),
            tipo: pannello.dataset.modificaTipo ||
                ANEMOS_TIPO_ANEMODROMO
        }
    );

} else if (modificaId) {
    risultato =
    await anemosLibreriaModificaSupabase(
        modificaId,
        nome,
        pannello.dataset.modificaIntento || "",
        note,
        JSON.parse(
            pannello.dataset.modificaSequenza
        ),
        pannello.dataset.modificaTipo ||
            ANEMOS_TIPO_ANEMODROMO
    );
   
} else if (
    pannello.dataset.tipoSalvataggio ===
        ANEMOS_TIPO_ANEMOSYSTEMA
) {

    risultato =
        await anemosLibreriaSalvaAnemosystemaSupabase(
            anemosystemaCorrente,
            nome,
            note
        );

} else {

    risultato =
        await anemosLibreriaScriviSupabase(
            nome,
            anemos31.intento,
            note,
            anemos31
        );
}
                    if (
                        !risultato.successo
                    ) {

                        await AnemosDialoghi.errore(
    anemosOttieniLingua() === ANEMOS_LINGUA.ITALIANO
        ? "Non è stato possibile completare il salvataggio."
        : "Non è stato possibile salvare l'Anemodromo."
);
                        return;

                    }


                    /*
                       Mantiene sincronizzato
                       anche il nome principale.
                    */

                    const nomePrincipale =
                        document.getElementById(
                            "nome-respirazione"
                        );


                    if (nomePrincipale) {

                        nomePrincipale.value =
                            nome;

                    }


                    /*
                       Pulisce le note per
                       il prossimo salvataggio.
                    */

                    if (campoNote) {

                        campoNote.value = "";

                    }


                  const eraModifica =
    Boolean(
        pannello.dataset.modificaId
    );


delete pannello.dataset.modificaId;
delete pannello.dataset.modificaIntento;
delete pannello.dataset.modificaSequenza;
delete pannello.dataset.modificaTipo;
delete pannello.dataset.modificaOrigine;
       
pulsanteConferma.textContent =
    "Salva nella Libreria";


chiudiPannello();


if (eraModifica) {

    await AnemosDialoghi.successo(
        "Modifiche salvate."
    );

    await renderLibreria();

} else {
   
    const salvaRespirazione =
        pannello.dataset.tipoSalvataggio ===
        ANEMOS_TIPO_ANEMOSYSTEMA;

    await AnemosDialoghi.successo(
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? (
                salvaRespirazione
                    ? "Respirazione salvata nella Libreria."
                    : "Respiro salvato nella Libreria."
            )
            : (
                salvaRespirazione
                    ? "Anemosystema salvato nella Libreria."
                    : "Anemodromo salvato nella Libreria."
            )
    );

}
                }
            );

        }

    }
);

/* =====================================================
   INTERFACCIA LIBRERIA
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const pulsanteApri =
            document.getElementById(
                "apri-libreria"
            );

        const libreriaPannello =
            document.getElementById(
                "libreria-anemodromi"
            );

        const pulsanteChiudi =
            document.getElementById(
                "chiudi-libreria"
            );

        const contenitore =
            document.getElementById(
                "libreria-risultati"
            );

        const filtroIntento =
            document.getElementById(
                "libreria-filtro-intento"
            );


        if (
            !pulsanteApri ||
            !libreriaPannello ||
            !contenitore
        ) {
            return;
        }


        /*
           Restituisce il nome leggibile
           dell'Intento partendo dal suo ID.
        */

        function nomeIntento(
            intentoId
        ) {

            const selettore =
                document.getElementById(
                    "selettore-intento"
                );


            if (selettore) {

                const opzione =
                    Array.from(
                        selettore.options
                    ).find(
                        function (voce) {

                            return (
                                voce.value ===
                                intentoId
                            );

                        }
                    );


                if (opzione) {

                    return opzione.textContent;

                }

            }


            return intentoId;

        }


        /*
           Popola il filtro Intento
           usando gli Intenti realmente
           presenti nella Libreria.
        */

        function aggiornaFiltroIntenti(
            libreria
        ) {

            if (!filtroIntento) {
                return;
            }


            const valoreAttuale =
                filtroIntento.value;


            filtroIntento.innerHTML =
                '<option value="">Tutti</option>';


            const intenti =
                [
                    ...new Set(
                        libreria
                            .map(
                                function (voce) {
                                    return voce.intento;
                                }
                            )
                            .filter(Boolean)
                    )
                ];


            intenti.forEach(
                function (intentoId) {

                    const opzione =
                        document.createElement(
                            "option"
                        );

                    opzione.value =
                        intentoId;

                    opzione.textContent =
                        nomeIntento(
                            intentoId
                        );

                    filtroIntento.appendChild(
                        opzione
                    );

                }
            );


            if (
                intenti.includes(
                    valoreAttuale
                )
            ) {

                filtroIntento.value =
                    valoreAttuale;

            }

        }


        /*
   Disegna le respirazioni
   realmente archiviate.

   Gli indici vengono ricalcolati
   dalla sequenza originale salvata.
*/

let sezioneLibreriaAttiva = "personale";

async function renderLibreria() {

    const risultato =
        sezioneLibreriaAttiva === "condivisa"
            ? await anemosCondivisaLeggi()
            : await anemosLibreriaLeggiDisponibile();
    const libreria =
        risultato.libreria;

  let respirazioniPubblicate = [];

if (sezioneLibreriaAttiva === "personale") {

    const utente = await anemosCondivisaUtente();

    if (utente) {

        const { data, error } = await anemosSupabase
            .from("anemos_shared_library")
            .select("id, source_id")
            .eq("author_id", utente.id);

        if (!error) {
            respirazioniPubblicate = data || [];
        }
    }
} 

   let respirazioniPersonali = [];

if (sezioneLibreriaAttiva === "condivisa") {

    const utente = await anemosCondivisaUtente();

    if (utente) {

        const { data, error } = await anemosSupabase
            .from("anemodromi")
            .select("id, shared_source_id")
            .eq("user_id", utente.id);

        if (!error) {
            respirazioniPersonali = data || [];
        }
    }
}

   if (
    !risultato.successo &&
    risultato.motivo ===
        "utente-non-autenticato"
) {

    contenitore.innerHTML = "";

    const messaggio =
        document.createElement(
            "div"
        );

    messaggio.className =
        "libreria-vuota";

    messaggio.textContent =
        "Accedi al tuo account ANEMOS per usare la Libreria.";

    contenitore.appendChild(
        messaggio
    );

    return;
}

    aggiornaFiltroIntenti(
        libreria
    );


    contenitore.innerHTML = "";


    if (
        libreria.length === 0
    ) {

        const vuota =
            document.createElement(
                "div"
            );

        vuota.className =
            "libreria-vuota";

        vuota.textContent =
    anemosOttieniLingua() ===
    ANEMOS_LINGUA.ITALIANO
        ? "Nessun respiro salvato."
        : "Nessun Anemodromo salvato.";
        contenitore.appendChild(
            vuota
        );

        return;

    }


        /*
       Legge i filtri correnti.
    */

    const ricerca =
        (
            document.getElementById(
                "libreria-ricerca"
            )?.value || ""
        )
        .trim()
        .toLowerCase();
   
const filtroTipo =
    document.getElementById(
        "libreria-filtro-tipo"
    )?.value || "";

    const filtroIntento =
        document.getElementById(
            "libreria-filtro-intento"
        )?.value || "";


    const filtroAnemobaros =
        document.getElementById(
            "libreria-filtro-anemobaros"
        )?.value || "";


    const filtroAnemosinthesis =
        document.getElementById(
            "libreria-filtro-anemosinthesis"
        )?.value || "";


    /*
       Ricalcola gli indici di ogni
       Anemodromo salvato.

       I valori non vengono congelati
       nella Libreria: vengono sempre
       ricavati dai motori attuali.
    */

    const vociValutate =
        libreria
            .map(
                function (voce) {

    const tipo =
        voce.tipo ||
        ANEMOS_TIPO_ANEMODROMO;

    if (
        tipo ===
        ANEMOS_TIPO_ANEMOSYSTEMA
    ) {

        return {
            voce,
            risultatoAnemoschesi: null,
            risultatoAnemobaros: null,
            risultatoAnemosinthesis: null
        };

    }

    return {

        voce,

        risultatoAnemoschesi:
            valutaAnemodromoPerIntentoAnemoschesi(
                voce.sequenza
            ),

        risultatoAnemobaros:
            calcolaAnemobaros(
                voce.sequenza
            ),

        risultatoAnemosinthesis:
            calcolaAnemosinthesis(
                voce.sequenza
            )

    };

}
            )


            /*
               FILTRI
            */

            .filter(
                function (elemento) {

                    const voce =
                        elemento.voce;

                   if (
    filtroTipo &&
    (voce.tipo || ANEMOS_TIPO_ANEMODROMO) !==
        filtroTipo
) {
    return false;
}

                    if (
                        ricerca &&
                        !(
                            voce.nome || ""
                        )
                        .toLowerCase()
                        .includes(
                            ricerca
                        )
                    ) {

                        return false;

                    }


                    if (
                        filtroIntento &&
                        voce.intento !==
                            filtroIntento
                    ) {

                        return false;

                    }


                    if (
    filtroAnemobaros &&
    (
        !elemento.risultatoAnemobaros ||
        elemento.risultatoAnemobaros.livello !==
            filtroAnemobaros
    )
) {

    return false;

}


if (
    filtroAnemosinthesis &&
    (
        !elemento.risultatoAnemosinthesis ||
        elemento.risultatoAnemosinthesis.livello !==
            filtroAnemosinthesis
    )
) {

    return false;

}

                    return true;

                }
            )


            /*
               ANEMOSCHESI non è un filtro.

               Ordina invece i risultati
               dal più coerente al meno
               coerente con l'Intento.
            */

            .sort(
    function (a, b) {

        const punteggioA =
            a.risultatoAnemoschesi
                ? a.risultatoAnemoschesi
                    .punteggioComplessivo
                : -1;

        const punteggioB =
            b.risultatoAnemoschesi
                ? b.risultatoAnemoschesi
                    .punteggioComplessivo
                : -1;

        return (
            punteggioB -
            punteggioA
        );

    }
);

    /*
       Nessun risultato dopo i filtri.
    */

    if (
        vociValutate.length === 0
    ) {

        const vuota =
            document.createElement(
                "div"
            );

        vuota.className =
            "libreria-vuota";

        vuota.textContent =
    anemosOttieniLingua() ===
    ANEMOS_LINGUA.ITALIANO
        ? "Nessun elemento corrisponde ai filtri."
        : "Nessun Anemodromo corrisponde ai filtri.";
       contenitore.appendChild(
            vuota
        );

        return;

    }


    vociValutate.forEach(
        function (elemento) {

            const voce =
                elemento.voce;

            const risultatoAnemoschesi =
                elemento.risultatoAnemoschesi;

            const risultatoAnemobaros =
                elemento.risultatoAnemobaros;

            const risultatoAnemosinthesis =
                elemento.risultatoAnemosinthesis;

            /*
               Durata totale.

               ANEMOBAROS la calcola già
               comprendendo Anemomeri e apnee.
            */

            const durata =
                risultatoAnemobaros &&
                risultatoAnemobaros.dettaglio
                    ? risultatoAnemobaros
                        .dettaglio
                        .durataTotale
                    : 0;


            const card =
                document.createElement(
                    "article"
                );

            card.className =
                "libreria-card";


            /*
               NOME
            */

            const titolo =
                document.createElement(
                    "h3"
                );

            titolo.textContent =
                voce.nome;


            /*
               INTENTO + DURATA
            */

            const meta =
                document.createElement(
                    "div"
                );
           meta.className =
    "libreria-card-meta";

            const tipoVoceMeta =
    voce.tipo ||
    ANEMOS_TIPO_ANEMODROMO;

if (
    tipoVoceMeta ===
    ANEMOS_TIPO_ANEMOSYSTEMA
) {

    meta.textContent =
    anemosOttieniLingua() ===
    ANEMOS_LINGUA.ITALIANO
        ? "RESPIRAZIONE"
        : "ANEMOSYSTEMA";
   
} else {

    meta.textContent =
        nomeIntento(
            voce.intento
        ) +
        " · " +
        durata +
        " s";

}

            /*
               INDICI
            */

            const indici =
                document.createElement(
                    "div"
                );

            indici.className =
                "libreria-card-indici";

           const tipoVoce =
    voce.tipo ||
    ANEMOS_TIPO_ANEMODROMO;

if (
    tipoVoce ===
    ANEMOS_TIPO_ANEMOSYSTEMA
) {

    const schedaSistema =
        document.createElement(
            "div"
        );

    schedaSistema.className =
        "libreria-card-indice";

    const numeroBlocchi =
        anemosSystemaContaBlocchi(
            voce.sequenza
        );

    const numeroCicli =
        anemosSystemaContaCicli(
            voce.sequenza
        );

    schedaSistema.innerHTML =
    "<span>" +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? "RESPIRAZIONE"
            : "ANEMOSYSTEMA"
    ) +
    "</span>" +
    "<strong>" +
    numeroBlocchi +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? " respiri · "
            : " blocchi · "
    ) +
    numeroCicli +
    " cicli</strong>";
   
    indici.appendChild(
        schedaSistema
    );

}

           if (
    tipoVoce ===
    ANEMOS_TIPO_ANEMODROMO
) {


            const schedaAnemoschesi =
                document.createElement(
                    "div"
                );

            schedaAnemoschesi.className =
                "libreria-card-indice";

           schedaAnemoschesi.innerHTML =
    "<span>" +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? "COERENZA"
            : "ANEMOSCHESI"
    ) +
    "</span>" +
              "<strong>" +
                Math.round(
                    risultatoAnemoschesi
                        .punteggioComplessivo
                ) +
                "%</strong>";


            const schedaAnemobaros =
                document.createElement(
                    "div"
                );

            schedaAnemobaros.className =
                "libreria-card-indice";

            schedaAnemobaros.innerHTML =
    "<span>" +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? "INTENSITÀ"
            : "ANEMOBAROS"
    ) +
    "</span>" +
               "<strong>" +
                risultatoAnemobaros.anemobaros +
                "/100 · " +
                risultatoAnemobaros.simbolo +
                " " +
                risultatoAnemobaros.livello +
                "</strong>";


            const schedaAnemosinthesis =
                document.createElement(
                    "div"
                );

            schedaAnemosinthesis.className =
                "libreria-card-indice";

            schedaAnemosinthesis.innerHTML =
    "<span>" +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO
            ? "COMPLESSITÀ"
            : "ANEMOSINTHESIS"
    ) +
    "</span>" +
                "<strong>" +
                risultatoAnemosinthesis
                    .anemosinthesis +
                "/100 · " +
                risultatoAnemosinthesis.simbolo +
                " " +
                risultatoAnemosinthesis.livello +
                "</strong>";


            indici.appendChild(
                schedaAnemoschesi
            );

            indici.appendChild(
                schedaAnemobaros
            );

            indici.appendChild(
                schedaAnemosinthesis
            );

              }


            /*
               AZIONI

               Per ora vengono predisposti
               i pulsanti. CARICA verrà
               collegato nel passaggio
               successivo.
            */

            const azioni =
                document.createElement(
                    "div"
                );

            azioni.className =
                "libreria-card-azioni";


            const carica =
                document.createElement(
                    "button"
                );

            carica.type =
                "button";

            carica.textContent =
                "CARICA";

            carica.dataset.id =
                voce.id;

                       /*
               CARICA

               Mantiene l'oggetto anemos31
               esistente e ne sostituisce
               soltanto il contenuto.
            */

            carica.addEventListener(
                "click",
                function () {

                    const sequenzaCaricata =
                        anemosLibreriaClona(
                            voce.sequenza
                        );

                   const tipoCaricato =
    voce.tipo ||
    ANEMOS_TIPO_ANEMODROMO;

if (
    tipoCaricato ===
    ANEMOS_TIPO_ANEMOSYSTEMA
) {

    anemosystemaCorrente =
        sequenzaCaricata;

    const nomePrincipale =
        document.getElementById(
            "nome-respirazione"
        );

    if (nomePrincipale) {

        nomePrincipale.value =
            voce.nome;

    }

    const sezioneIntento =
        document.getElementById(
            "intento-anemoschesi"
        );

    const areaSistema =
        document.getElementById(
            "anemosystema-area"
        );

    if (sezioneIntento) {

        sezioneIntento.hidden =
            true;

    }

    if (areaSistema) {

        areaSistema.hidden =
            false;

    }

    libreriaPannello.classList.remove(
        "aperta"
    );

    renderAnemosystema();

const timelineSistema =
    document.querySelector(
        "#anemosystema-area .timeline-scroll"
    );

if (timelineSistema) {

    timelineSistema.scrollLeft = 0;

}

return;
}


                    /*
                       Svuota lo stato corrente
                       senza sostituire anemos31.
                    */

                    Object.keys(
                        anemos31
                    ).forEach(
                        function (chiave) {

                            delete anemos31[
                                chiave
                            ];

                        }
                    );


                    /*
                       Copia nello stato ANEMOS
                       la respirazione archiviata.
                    */

                    Object.assign(
                        anemos31,
                        sequenzaCaricata
                    );


                    /*
                       Ripristina il nome.
                    */

                    const nomePrincipale =
                        document.getElementById(
                            "nome-respirazione"
                        );


                    if (nomePrincipale) {

                        nomePrincipale.value =
                            voce.nome;

                    }


                    /*
                       Ripristina l'Intento
                       nel selettore visibile.
                    */

                    const selettoreIntento =
                        document.getElementById(
                            "selettore-intento"
                        );


                    if (selettoreIntento) {

                        selettoreIntento.value =
                            anemos31.intento || "";

                    }


                    /*
                       Nessun Anemomero deve
                       rimanere selezionato
                       dal lavoro precedente.
                    */

                    if (
                        typeof anemodromoSelezionatoId !==
                        "undefined"
                    ) {

                        anemodromoSelezionatoId =
                            null;

                    }


                    const editor =
                        document.getElementById(
                            "editor-anemodromo"
                        );


                    if (editor) {

                        editor.classList.remove(
                            "aperto"
                        );

                    }


                                       /*
                       Chiude subito la Libreria
                       prima del rendering.
                    */

                    libreriaPannello.classList.remove(
                        "aperta"
                    );


                    /*
                       Ridisegna l'intera app.

                       Il render principale aggiorna
                       anche durata, indici e stato
                       dei pulsanti IN / ES.
                    */

                  
                                       /*
                       Feedback visivo
                       del caricamento.
                    */

                    const feedback =
                        document.getElementById(
                            "feedback-caricamento"
                        );


                    if (feedback) {

                        feedback.textContent =
                            "✓ “" +
                            voce.nome +
                            "” caricato";

                        feedback.classList.add(
                            "visibile"
                        );


                        setTimeout(
                            function () {

                                feedback.classList.remove(
                                    "visibile"
                                );

                            },
                            2000
                        );

                    }

                    renderAnemos31();
                   
                }
            );


            const anemogramma =
                document.createElement(
                    "button"
                );

            anemogramma.type =
                "button";

            anemogramma.textContent =
    anemosOttieniLingua() ===
    ANEMOS_LINGUA.ITALIANO
        ? "ANIMAZIONE"
        : "ANEMOGRAMMA";

            anemogramma.dataset.id =
                voce.id;
           
anemogramma.addEventListener(
    "click",
    function () {

        creaPannelloAnemogramma(
            anemosLibreriaClona(
                voce.sequenza
            )
        );

    }
);

            const menu =
                document.createElement(
                    "button"
                );

            menu.type =
                "button";

            menu.textContent =
                "⋯";

            menu.dataset.id =
                voce.id;

           menu.addEventListener(
    "click",
    function () {

        const menuEsistente =
            card.querySelector(
                ".libreria-menu-azioni"
            );


        if (menuEsistente) {

            menuEsistente.remove();

            return;

        }


        const pannelloMenu =
            document.createElement(
                "div"
            );

        pannelloMenu.className =
            "libreria-menu-azioni";


        const modifica =
            document.createElement(
                "button"
            );

        modifica.type =
            "button";

        modifica.textContent =
            "Rinomina / Note";
       
modifica.addEventListener(
    "click",
async function () {
        const pannello =
            document.getElementById(
                "salva-libreria"
            );

        const nome =
            document.getElementById(
                "salva-libreria-nome"
            );

        const note =
            document.getElementById(
                "salva-libreria-note"
            );

        const intento =
            document.getElementById(
                "salva-libreria-intento"
            );

        const conferma =
            document.getElementById(
                "conferma-salva-libreria"
            );


        if (
            !pannello ||
            !nome ||
            !note ||
            !conferma
        ) {
            return;
        }


        nome.value =
            voce.nome || "";

        note.value =
            voce.note || "";


        if (intento) {

            intento.textContent =
                nomeIntento(
                    voce.intento
                );

        }


        pannello.dataset.modificaId =
            voce.id;
   pannello.dataset.modificaOrigine =
    voce.origine === "condivisa"
        ? "condivisa"
        : "personale";

       pannello.dataset.modificaIntento =
    voce.intento || "";

   pannello.dataset.modificaTipo =
    voce.tipo ||
    ANEMOS_TIPO_ANEMODROMO;

pannello.dataset.modificaSequenza =
    JSON.stringify(
        voce.sequenza
    );

        conferma.textContent =
            "Salva modifiche";

        const pannelloLibreria =
    document.getElementById(
        "libreria-anemodromi"
    );


if (pannelloLibreria) {

    pannelloLibreria.classList.remove(
        "aperta"
    );

}

        pannello.classList.add(
            "aperto"
        );

    }
);

        const duplica =
            document.createElement(
                "button"
            );

        duplica.type =
            "button";

        duplica.textContent =
            "Duplica";

       duplica.addEventListener(
    "click",
    async function () {

       const tipoNome =
    anemosOttieniLingua() ===
    ANEMOS_LINGUA.ITALIANO
        ? (
            voce.tipo ===
            ANEMOS_TIPO_ANEMOSYSTEMA
                ? "Respirazione"
                : "Respiro"
        )
        : (
            voce.tipo ===
            ANEMOS_TIPO_ANEMOSYSTEMA
                ? "Anemosystema"
                : "Anemodromo"
        );
       
        const risultato =
    await anemosLibreriaScriviSupabase(
        voce.nome + " copia",
        voce.intento,
        voce.note || "",
        anemosLibreriaClona(
            voce.sequenza
        ),
        voce.tipo ||
            ANEMOS_TIPO_ANEMODROMO
    );
       
        if (
            !risultato.successo
        ) {

            await AnemosDialoghi.errore(
    "Non è stato possibile duplicare " +
    tipoNome +
    "."
);
            return;

        }


        renderLibreria();


        await AnemosDialoghi.successo(
    tipoNome +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO &&
        voce.tipo ===
        ANEMOS_TIPO_ANEMOSYSTEMA
            ? " duplicata."
            : " duplicato."
    )
);
    }
);
       
        const elimina =
            document.createElement(
                "button"
            );

        elimina.type =
            "button";

        elimina.textContent =
            "Elimina";

        elimina.className =
            "libreria-menu-elimina";

        elimina.addEventListener(
    "click",
    async function () {

        const tipoNome =
    anemosOttieniLingua() ===
    ANEMOS_LINGUA.ITALIANO
        ? (
            voce.tipo ===
            ANEMOS_TIPO_ANEMOSYSTEMA
                ? "Respirazione"
                : "Respiro"
        )
        : (
            voce.tipo ===
            ANEMOS_TIPO_ANEMOSYSTEMA
                ? "Anemosystema"
                : "Anemodromo"
        );
        const conferma =
            await AnemosDialoghi.conferma(
                "Vuoi eliminare \"" +
                voce.nome +
                "\" dalla Libreria?",
                "Elimina " + tipoNome
            );

        if (!conferma) {
            return;
        }

        const risultato =
            await anemosLibreriaEliminaSupabase(
                voce.id
            );

        if (
            !risultato.successo
        ) {

            await AnemosDialoghi.errore(
                "Non è stato possibile eliminare " +
                tipoNome +
                "."
            );

            return;
        }

        renderLibreria();

        await AnemosDialoghi.successo(
    tipoNome +
    (
        anemosOttieniLingua() ===
        ANEMOS_LINGUA.ITALIANO &&
        voce.tipo ===
        ANEMOS_TIPO_ANEMOSYSTEMA
            ? " eliminata."
            : " eliminato."
    )
);
    }
);
       
        if (!voce.autoreId) {

    pannelloMenu.appendChild(modifica);

    pannelloMenu.appendChild(duplica);

    pannelloMenu.appendChild(elimina);

}
if (
    voce.autoreId &&
    !respirazioniPersonali.some(function (personale) {
        return (
            personale.id === voce.sourceId ||
            personale.shared_source_id === voce.id
        );
    })
) {

    const salvaPersonale =
        document.createElement("button");

    salvaPersonale.type = "button";

    salvaPersonale.textContent =
        "Salva nella Libreria Personale";

    salvaPersonale.addEventListener(
        "click",
        async function () {

            salvaPersonale.disabled = true;

            try {

                const risultato =
                    await anemosCondivisaSalvaPersonale(voce);

                if (risultato.successo) {

                    await AnemosDialoghi.successo("Salvato nella Libreria Personale.");

renderLibreria();

                } else {

                    await AnemosDialoghi.errore("Salvataggio non riuscito.");

                }

            } catch (errore) {

                await AnemosDialoghi.errore("Errore durante il salvataggio.");

            } finally {

                salvaPersonale.disabled = false;

            }

        }
    );

    pannelloMenu.appendChild(salvaPersonale);

}
if (!voce.autoreId) {

    anemosCondivisaProgrammatore()
        .then(function (programmatore) {

            if (!programmatore) {
                return;
            }

            const pubblica =
                document.createElement("button");

            pubblica.type = "button";

            const pubblicazioneEsistente =
    respirazioniPubblicate.find(function (pubblicazione) {
        return pubblicazione.source_id === voce.id;
    });

pubblica.textContent = pubblicazioneEsistente
    ? "Aggiorna pubblicazione"
    : "Pubblica nella Libreria Condivisa";

            pubblica.addEventListener(
                "click",
                async function () {

                    if (!(await AnemosDialoghi.conferma(
    pubblicazioneEsistente
        ? "Vuoi aggiornare questa pubblicazione nella Libreria Condivisa?"
        : "Vuoi pubblicare questa respirazione nella Libreria Condivisa?"
))) {
    return;
}
                    pubblica.disabled = true;

                    try {

                        const risultato =
                            pubblicazioneEsistente
    ? await anemosCondivisaModifica(
        pubblicazioneEsistente.id,
        voce
    )
    : await anemosCondivisaPubblica(voce);

                        if (risultato.successo) {

                            await AnemosDialoghi.successo(
    pubblicazioneEsistente
        ? "Pubblicazione aggiornata."
        : "Pubblicazione riuscita."
);

renderLibreria();

                        } else {

                            await AnemosDialoghi.errore("Pubblicazione non riuscita.");

                        }

                    } catch (errore) {

                        await AnemosDialoghi.errore("Errore durante la pubblicazione.");

                    } finally {

                        pubblica.disabled = false;

                    }

                }
            );

            pannelloMenu.appendChild(pubblica);

        })
        .catch(function (errore) {

            console.error(errore);

        });

}
       if (voce.autoreId) {

    Promise.all([
        anemosCondivisaUtente(),
        anemosCondivisaProgrammatore()
    ])
    .then(function ([utente, programmatore]) {

        if (
            !utente ||
            !programmatore ||
            utente.id !== voce.autoreId
        ) {
            return;
        }

        const eliminaCondivisa =
            document.createElement("button");

        eliminaCondivisa.type = "button";

        eliminaCondivisa.textContent =
            "Elimina pubblicazione";

        eliminaCondivisa.className =
            "libreria-menu-elimina";

        eliminaCondivisa.addEventListener(
            "click",
            async function () {

                if (!(await AnemosDialoghi.conferma(
    "Vuoi eliminare questa pubblicazione dalla Libreria Condivisa?"
))) {
    return;
}

                eliminaCondivisa.disabled = true;

                try {

                    const risultato =
                        await anemosCondivisaElimina(voce.id);

                    if (risultato.successo) {

                        await renderLibreria();

                        await AnemosDialoghi.successo("Pubblicazione eliminata.");

                    } else {

                        await AnemosDialoghi.errore("Eliminazione non riuscita.");

                    }

                } catch (errore) {

                    await AnemosDialoghi.errore("Errore durante l'eliminazione.");

                } finally {

                    eliminaCondivisa.disabled = false;

                }

            }
        );

        pannelloMenu.appendChild(eliminaCondivisa);

    })
    .catch(function (errore) {
        console.error(errore);
    });

}
        card.appendChild(
            pannelloMenu
        );

    }
);

            azioni.appendChild(
    carica
);

const tipoAzioni =
    voce.tipo ||
    ANEMOS_TIPO_ANEMODROMO;

if (
    tipoAzioni ===
    ANEMOS_TIPO_ANEMODROMO
) {

    azioni.appendChild(
        anemogramma
    );

}

azioni.appendChild(
    menu
);

            /*
               COMPOSIZIONE CARD
            */

            card.appendChild(
                titolo
            );

            card.appendChild(
                meta
            );

            card.appendChild(
                indici
            );

            card.appendChild(
                azioni
            );


            contenitore.appendChild(
                card
            );

        }
    );

}

        /*
           Aggiornamento immediato
           dei risultati della Libreria
           quando cambiano i filtri.
        */
const pulsantePersonale =
    document.getElementById("libreria-personale");

const pulsanteCondivisa =
    document.getElementById("libreria-condivisa");

function selezionaSezioneLibreria(sezione) {

    sezioneLibreriaAttiva = sezione;

    pulsantePersonale?.classList.toggle(
        "attiva",
        sezione === "personale"
    );

    pulsanteCondivisa?.classList.toggle(
        "attiva",
        sezione === "condivisa"
    );

    renderLibreria();
}

pulsantePersonale?.addEventListener("click", function () {
    selezionaSezioneLibreria("personale");
});

pulsanteCondivisa?.addEventListener("click", function () {
    selezionaSezioneLibreria("condivisa");
});
const filtroTipoLibreria =
    document.getElementById(
        "libreria-filtro-tipo"
    );
       
        const ricercaLibreria =
            document.getElementById(
                "libreria-ricerca"
            );

        const filtroAnemobarosLibreria =
            document.getElementById(
                "libreria-filtro-anemobaros"
            );

        const filtroAnemosinthesisLibreria =
            document.getElementById(
                "libreria-filtro-anemosinthesis"
            );

       if (filtroTipoLibreria) {

    filtroTipoLibreria.addEventListener(
        "change",
        renderLibreria
    );

}

        if (ricercaLibreria) {

            ricercaLibreria.addEventListener(
                "input",
                renderLibreria
            );

        }


        if (filtroIntento) {

            filtroIntento.addEventListener(
                "change",
                renderLibreria
            );

        }


        if (filtroAnemobarosLibreria) {

            filtroAnemobarosLibreria.addEventListener(
                "change",
                renderLibreria
            );

        }


        if (filtroAnemosinthesisLibreria) {

            filtroAnemosinthesisLibreria.addEventListener(
                "change",
                renderLibreria
            );

        }       

        /*
           Apertura Libreria.
        */

        pulsanteApri.addEventListener(
            "click",
            function () {

                renderLibreria();

                libreriaPannello.classList.add(
                    "aperta"
                );

            }
        );


        /*
           Chiusura Libreria.
        */

        if (pulsanteChiudi) {

            pulsanteChiudi.addEventListener(
                "click",
                function () {

                    libreriaPannello.classList.remove(
                        "aperta"
                    );

                }
            );

        }

    }
);

