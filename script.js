function formattaImporto(importo) {
    // .format formatta un importo Int o Float con le opzioni passate al costruttore.
    return formatterImporto.format(importo);
}


function formattaData(data) {
    // YYYY-MM-DD
    const dataArr = data.split("-").map(Number);
    // il formatter lavora con l'oggetto Date, quindi ne creo uno con i valori passati alla funzione.
    const dataObj = new Date(
        // mese - 1 perché l'array dei mesi di Date parte da 0.
        dataArr[0], dataArr[1] - 1, dataArr[2]
    );
    // restituisco la data formattata a stringa
    return formatterData.format(dataObj);
}


function creaTransazione(obj) {
    // createElement crea un elemento HTML del tipo passato e restituisce un oggetto HTML.
    const categoria = document.createElement("div");
    categoria.classList.add("categoria");
    categoria.textContent = obj.categoria;

    const data = document.createElement("div");
    data.classList.add("data");
    data.textContent = formattaData(obj.data);

    const fooInfo = document.createElement("div");
    fooInfo.classList.add("foo-info");
    // append aggiunge uno o piú oggetti (Node o String) ad un oggetto Node.
    // appendChild aggiunge SOLO un oggetto Node per volta e lo restituisce. 
    fooInfo.append(categoria, "-", data);

    const esercente = document.createElement("div");
    esercente.classList.add("esercente");
    esercente.textContent = obj.esercente;

    const informazioni = document.createElement("div");
    informazioni.classList.add("informazioni");
    informazioni.append(esercente, fooInfo)

    const immagine = document.createElement("img");
    immagine.src = obj.logo;
    immagine.alt = `Logo ${obj.esercente}`;

    const costo = document.createElement("div");
    costo.classList.add("costo");
    costo.textContent = formattaImporto(
        obj.tipo === "negativo" ? -obj.importo : obj.importo
    );
    costo.classList.add(obj.tipo);

    const transazione = document.createElement("div");
    transazione.classList.add("transazione");

    transazione.append(immagine, informazioni, costo);
    return transazione;
}


function mostraTransazioni(transazioni) {
    // .replaceChildren sostituisce i figli di un elemento HTML con il parametro passatogli. 
    transazioniElem.replaceChildren();
    for (const transazione of transazioni) {
        transazioniElem.appendChild(creaTransazione(transazione));
    }
}


function calcolaSaldo(transazioni) {
    let saldo = 0;
    for (const transazione of transazioni) {
        if (transazione.tipo === "positivo") {
            saldo += transazione.importo;
        } else {
            saldo -= transazione.importo;
        }
    }
    return saldo;
}


// crea un oggetto NumberFormat che ha nel construttore la localitá e un oggetto che contiene le opzioni di formattazione.
const formatterImporto = new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    signDisplay: "exceptZero" // permette di visualizzare il segno di un numero (escluso 0).
});

// crea un oggetto DateTimeFormat che prende localitá e un oggetto opzionale di parametri.
const formatterData = new Intl.DateTimeFormat("it-IT", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric"
});

const transazioniElem = document.getElementById("transazioni");
const saldoElem = document.getElementById("saldo");
let transazioni = []; // variabile per conservare i dati json (dati rimane nel suo scope locale)
// fetch esegue una richiesta GET e restituisce una Promise.
// se la Promise viene eseguita con successo, restituisce un oggetto Response.  
fetch("transazioni.json") // restituisce una Promise che attende la risposta HTTP.
    .then((response) => {
        // se lo status HTTP della risposta non é compreso tra gli errori 200 e 209
        console.log(`status: ${response.status}`);
        if (!response.ok) {
            throw new Error(`Errore HTTP: ${response.status}`);
        }
        // interpreta il body della Response in JSON e crea un oggetto Promise.
        return response.json(); // la Promise dovrebbe finire la conversione.
    })
    .then((dati) => {
        // conversione riuscita della Response.
        // console.log(dati); // una volta che la conversione é conclusa, la stampa.
        transazioni = dati; // dopo aver ricevuto tutti i dati, mostro i dati.
        mostraTransazioni(transazioni);
        const saldo = calcolaSaldo(transazioni);
        if (saldo < 0) {
            saldoElem.classList.remove("positivo");
            saldoElem.classList.add("negativo");
        }
        else if (saldo > 0) {
            saldoElem.classList.remove("negativo");
            saldoElem.classList.add("positivo");
        }
        else {
            saldoElem.classList.remove("positivo");
            saldoElem.classList.remove("negativo");
        }
        saldoElem.textContent = formattaImporto(saldo);
    })
    // except del python
    .catch((errore) => {
        // intercetta gli errori scatenati dalle Promise.
        console.error(errore);
    });
