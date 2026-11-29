
window.onload = function() {

    // Recupero degli elementi HTML
    const nomeGiocatore = document.getElementById("NomeGiocatore");
    const submit = document.getElementById("submit");
    const recordAttuale = document.getElementById("record-attuale");


    // Recupero del record globale
    fetch("/record")
        .then(response => {
            
            // Controllo la sisposta
            if (!response.ok) {
                throw new Error("Errore HTTP: " + response.status);
            }

            return response.json();
        })
        .then(data => {

            if (data.name === "" && data.kills === 0) {
                // Nessun record disponibile
                recordAttuale.textContent = "Nessun record disponibile";

            }
            else {
                // Record disponibile
                recordAttuale.textContent = data.name + " - " + data.kills + " mostri sconfitti";
            }

        })
        .catch(error => {

            console.error(error);
            recordAttuale.textContent = "Impossibile recuperare il record";

        });

    
    // Controllo se esiste una partita in corso
    fetch("/state")
    .then(response => {

        if (response.status === 404) {
            // Nessuna partita attiva
            return null;
        }

        if (!response.ok) {
            throw new Error("Errore HTTP: " + response.status);
        }

        return response.json();
    })
    .then(data => {

        if (data !== null && data.status === "playing") {
            window.location.href = "game.html";
        }

    })
    .catch(error => {
        console.error("Errore nel recupero della partita:", error);
    });

    

    // Recupero i valori inseriti dall'utente
    submit.addEventListener("click", function(event) {

        event.preventDefault();

        const nome = nomeGiocatore.value.trim();    // trim() elimina gli spazzi iniziali e finali restituendo una nuova stringa
        const avatar = document.querySelector('input[name="avatar"]:checked').value;

        
        if (nome === "") {
            
            // Nome vuoto non valido
            alert("Inserisci un nome valido!");
            return;
            
        }
        else {
            
            // Nome valido
            console.log(nome);

            fetch("/start", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({name: nome, avatar: avatar})
            })
            .then(response => {

                if (!response.ok) {
                    throw new Error("Errore HTTP: " + response.status);
                }

                return response.json();
            })
            .then(data => {

                // Partita creata correttamente
                window.location.href = "game.html";

            })
            .catch(error => {

                console.error(error);
                alert("Impossibile avviare la partita!");

            });

        }

    });

}