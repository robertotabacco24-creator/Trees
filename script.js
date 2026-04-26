// --- CONFIGURAZIONE E DATI ---
const similarity_dict = { 'leaf': 0, 'bark': 1, 'fruits': 2, 'flowers': 3, 'climate': 4 };
let tree_dict = {};
let gameState = {
    correctTree: null,
    options: [],
    questionsLeft: [],
    simList: [],
    isGameOver: false
};

// --- ELEMENTI DOM ---
const featureNameEl = document.getElementById('feature-name');
const featureValueEl = document.getElementById('feature-value');
const optionsContainer = document.getElementById('options-container');
const btnMore = document.getElementById('btn-more');
const btnStart = document.getElementById('btn-start');
const feedback = document.getElementById('status-message');

// --- CARICAMENTO DATI ---
// In un ambiente reale useresti fetch('/api/trees') dal tuo backend Python
// Qui simuliamo il caricamento del JSON
async function loadTrees() {
    try {
        // Nota: Se testi in locale senza server, il browser potrebbe bloccare fetch()
        const response = await fetch('alberi_gemini.json');
        tree_dict = await response.json();
        btnStart.disabled = false;
    } catch (err) {
        console.error("Errore caricamento JSON:", err);
        featureValueEl.innerText = "Errore: Assicurati di avere il file JSON e un server locale.";
    }
}

// --- LOGICA DEL GIOCO ---

function pickOption(list) {
    const idx = Math.floor(Math.random() * list.length);
    const item = list[idx];
    list.splice(idx, 1);
    return { item, remaining: list };
}

function startNewGame() {
    const allTrees = Object.keys(tree_dict);
    if (allTrees.length < 4) return;

    // Reset UI
    feedback.className = "hidden";
    optionsContainer.innerHTML = "";
    btnMore.disabled = false;
    btnStart.innerText = "Ricomincia";

    // Selezione Alberi (1 Corretto, 3 Sbagliati)
    let tempTrees = [...allTrees];
    const correct = pickOption(tempTrees).item;
    const w1 = pickOption(tempTrees).item;
    const w2 = pickOption(tempTrees).item;
    const w3 = pickOption(tempTrees).item;

    const options = [correct, w1, w2, w3].sort(() => Math.random() - 0.5);

    // Inizializza Stato
    gameState = {
        correctTree: correct,
        options: options,
        questionsLeft: Object.keys(tree_dict[correct]).filter(k => k !== 'similarity'),
        simList: options.map(t => tree_dict[t].similarity.split(' ')),
        isGameOver: false
    };

    renderOptions();
    nextQuestion();
}

function nextQuestion() {
    if (gameState.questionsLeft.length === 0) {
        endGame(false, "Non ci sono più indizi!");
        return;
    }

    const { item: question, remaining } = pickOption(gameState.questionsLeft);
    gameState.questionsLeft = remaining;

    // Mostra a video
    featureNameEl.innerText = question.toUpperCase();
    featureValueEl.innerText = tree_dict[gameState.correctTree][question];

    // Controllo logica "more" (similarity)
    let canContinue = true;
    if (similarity_dict.hasOwnProperty(question)) {
        const qId = similarity_dict[question];
        const count = gameState.simList.filter(s => s[qId] === String(qId)).length;
        if (count > 1) canContinue = false;
    } else if (question === 'technology') {
        canContinue = false;
    }

    if (!canContinue) {
        btnMore.disabled = true;
        feedback.innerText = "Indizi esauriti per questa sfida!";
        feedback.className = "error";
    }
}

function renderOptions() {
    optionsContainer.innerHTML = "";
    gameState.options.forEach(treeName => {
        const btn = document.createElement('button');
        btn.className = "option-btn";
        btn.innerText = treeName;
        btn.onclick = () => handleGuess(treeName);
        optionsContainer.appendChild(btn);
    });
}

function handleGuess(pickedName) {
    if (gameState.isGameOver) return;

    if (pickedName === gameState.correctTree) {
        endGame(true, "YOU GOT IT, you trees NERD! 🌳");
    } else {
        endGame(false, `UPS, sbagliato! Era: ${gameState.correctTree} ❌`);
    }
}

function endGame(win, message) {
    gameState.isGameOver = true;
    btnMore.disabled = true;
    feedback.innerText = message;
    feedback.className = win ? "success" : "error";
    feedback.classList.remove('hidden');
}

// --- EVENT LISTENERS ---
btnStart.addEventListener('click', startNewGame);
btnMore.addEventListener('click', nextQuestion);

// Avvio
loadTrees();