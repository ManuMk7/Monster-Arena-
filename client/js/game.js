
window.onload = function() {



    // ==========================================
    // RECUPERO DEGLI ELEMENTI HTML
    // ==========================================

    // Informazioni partita
    const nomeGiocatore = document.getElementById("NomeGiocatore");
    const numMostri = document.getElementById("num-mostri");
    const recordGlobale = document.getElementById("record-globale");

    // Barre HP e MP del giocatore
    const hpGiocatore = document.getElementById("hp-giocatore");
    const mpGiocatore = document.getElementById("mp-giocatore");
    const testoHpGiocatore = document.getElementById("testoHpGiocatore");
    const testoMp = document.getElementById("testoMp");

    // Informazioni mostro
    const nomeMostro = document.getElementById("NomeMostro");
    const hpMostro = document.getElementById("hp-mostro");
    const testoHpMostro = document.getElementById("testoHpMostro");

    // Pulsanti azioni
    const btnAttacco = document.getElementById("attacco");
    const btnMagia = document.getElementById("magia");
    const btnCura = document.getElementById("cura");

    // Game Over
    const gameOver = document.getElementById("game-over");
    const punteggioFinale = document.getElementById("punteggio-finale");
    const btnRestart = document.getElementById("restart");

    // Messaggio ultima azione
    const messaggioAzione = document.getElementById("messaggio-azione");


    // Emoji giocatori
    const emojiGiocatori = {
        drago: "🐉",
        golem: "🗿",
        spettro: "👻",
        demone: "👹"
    };

    // Emoji mostri
    const emojiMostri = {
        Slime: "🟢",
        Goblin: "👺",
        Orc: "🧌"
    };


    // ==========================================
    // RECUPERO DEL RECORD GLOBALE
    // ==========================================
    function aggiornaRecord() {

        fetch("/record")
        .then(response => {

            if (!response.ok) {
                throw new Error("Errore HTTP: " + response.status);
            }

            return response.json();
        })
        .then(data => {

            if (data.name === "" && data.kills === 0) {
                recordGlobale.textContent = "Nessun record disponibile";
            } else {
                recordGlobale.textContent =
                    "Record: " + data.name + " - " +
                    data.kills + " mostri sconfitti";
            }

        })
        .catch(error => {
            console.error("Errore nel recupero del record:", error);
            recordGlobale.textContent = "Record non disponibile";
        });
    }



    // ==========================================
    // AGGIORNAMENTO DELL'INTERFACCIA
    // ==========================================
    function aggiornaInterfaccia(data) {

        // Informazioni giocatore
        const emojiGiocatore = emojiGiocatori[data.avatar] || "👤";
        nomeGiocatore.textContent = emojiGiocatore + " " + data.name;
        numMostri.textContent = data.kills;

        // HP e MP giocatore
        hpGiocatore.max = data.maxHp;
        hpGiocatore.value = data.hp;

        mpGiocatore.max = data.maxMana;
        mpGiocatore.value = data.mana;

        testoHpGiocatore.textContent = data.hp + "/" + data.maxHp;

        testoMp.textContent =
            data.mana + "/" + data.maxMana;

        // Informazioni mostro
        const emojiMostro = emojiMostri[data.monster.name] || "👾";
        nomeMostro.textContent = emojiMostro + " " + data.monster.name;

        hpMostro.max = data.monster.maxHp;
        hpMostro.value = data.monster.hp;

        testoHpMostro.textContent = data.monster.hp + "/" + data.monster.maxHp;

        // Messaggio ultima azione
        messaggioAzione.textContent = data.message;

        // Controllo Game Over
        if (data.status === "lost") {

            gameOver.hidden = false;

            punteggioFinale.textContent =
                "Partita terminata! Mostri sconfitti: " + data.kills;

            // Disabilito i pulsanti delle azioni
            btnAttacco.disabled = true;
            btnMagia.disabled = true;
            btnCura.disabled = true;

            // Aggiorno il record dopo la fine della partita
            aggiornaRecord();

        } else {

            gameOver.hidden = true;

            // Gestione disponibilità delle azioni
            btnAttacco.disabled = false;
            btnMagia.disabled = data.mana < 15;
            btnCura.disabled = data.mana < 20;
        }
    }



    // ==========================================
    // RECUPERO DELLO STATO DELLA PARTITA
    // ==========================================

    fetch("/state")
    .then(response => {

        // Se non esiste una partita attiva errore + torno a index.html
        if (response.status === 404) {
            window.location.href = "index.html";
            throw new Error("Nessuna partita attiva");
        }

        if (!response.ok) {
            throw new Error("Errore HTTP: " + response.status);
        }

        return response.json();
    })
    .then(data => {

        // Aggiorno la schermata con i dati ricevuti
        aggiornaInterfaccia(data);

    })
    .catch(error => {
        console.error("Errore nel recupero della partita:", error);
    });



    // ==========================================
    // GESTIONE DELLE AZIONI
    // ==========================================

    function eseguiAzione(azione) {

        // Disabilito temporaneamente i pulsanti
        btnAttacco.disabled = true;
        btnMagia.disabled = true;
        btnCura.disabled = true;

        fetch("/" + azione, {
            method: "POST"
        })
        .then(response => {

            if (!response.ok) {
                return response.json().then(data => {
                    throw new Error(data.error || "Errore HTTP: " + response.status);
                });
            }

            return response.json();
        })
        .then(data => {

            // Aggiorno la schermata con il nuovo stato
            aggiornaInterfaccia(data);

        })
        .catch(error => {

            console.error("Errore durante l'azione:", error);
            messaggioAzione.textContent = error.message;

            // Riabilito i pulsanti in caso di errore
            btnAttacco.disabled = false;
            btnMagia.disabled = false;
            btnCura.disabled = false;
        });
    }



    // ==========================================
    // EVENTI DEI PULSANTI
    // ==========================================

    btnAttacco.addEventListener("click", function() {
        eseguiAzione("attack");
    });

    btnMagia.addEventListener("click", function() {
        eseguiAzione("magic");
    });

    btnCura.addEventListener("click", function() {
        eseguiAzione("heal");
    });



    // ==========================================
    // NUOVA PARTITA
    // ==========================================

    btnRestart.addEventListener("click", function() {
        window.location.href = "index.html";
    });



    // ==========================================
    // INIZIALIZZAZIONE
    // ==========================================

    aggiornaRecord();
};