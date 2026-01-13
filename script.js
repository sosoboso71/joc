 // ------------------------------
// CONFIG + MASK STATES
// ------------------------------
let timer = 100;
let health = 100;
let usedWords = new Set();
let currentLetters = "";
let dictionary = new Set();

let dailyScores = {};
let globalScores = {};

let lastDay = new Date().getDate();

const monsterArea = document.getElementById("monsterArea");
const monsterSpeech = document.getElementById("monsterSpeech");
const healthBarFill = document.getElementById("healthBarFill");

// MASK GIF STATES
const MASK_NORMAL = "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExcjUxZTNzMXc4Y2s5Nm1vZGhmeDZlbzd2cDNrazF5ZDhzc3o2YTFlOSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/wnUB9QYPuTMnoS58rP/giphy.gif";
const MASK_WIN    = "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExY3YxbXR1aTZiNnZ6eWlmOHVpNnYza3d0aTU4MHJsZnhreHdudWtkdyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/9J8Z2Anvtv3zYxnoMt/giphy.gif";
const MASK_LOSE   = "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbDNjcDMzbXlpdWsyYmFydmcwZno0cW5vcWlyM3hvcTZ4c3g4eGdlYSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/AFv9OV4iuaBK5zcvrt/giphy.gif";
const MASK_HALF   = "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExcjJicXpnMDMwZXQwbHVuNnh4bHB4YnVqejcxZzhndjlkZGdoaDFpdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Ecjwpi4eOjsNPURQZd/giphy.gif";

// GIF normal la start
monsterArea.style.backgroundImage = `url('${MASK_NORMAL}')`;


// ------------------------------
// EFFECT ENGINE (FADE + SHAKE)
// ------------------------------
function setMaskGIF(url) {
    monsterArea.style.transition = "opacity 0.25s ease";
    monsterArea.style.opacity = 0;
    setTimeout(() => {
        monsterArea.style.backgroundImage = `url('${url}')`;
        monsterArea.style.opacity = 1;
    }, 250);
}

function monsterShakeStrong() {
    monsterArea.classList.add("monster-shake-strong");
    setTimeout(() => monsterArea.classList.remove("monster-shake-strong"), 350);
}

function monsterHitFlash() {
    monsterArea.classList.add("monster-hit");
    setTimeout(() => monsterArea.classList.remove("monster-hit"), 250);
}


// ------------------------------
// REPLICI
// ------------------------------
const linesDamage = [
    "{user}, ai dat tare! +10p",
    "Aoleu, {user}, asta chiar a durut! +10p",
    "Bravo, {user}! Mi-ai zguduit ego-ul! +10p",
    "{user}, nu te joci deloc! +10p",
    "Of, {user}, iar îmi scazi viața! +10p"
];

const linesPower = [
    "{user}, ai încurcat literele! -10p",
    "Hehe, {user}, îmi dai energie gratis! -10p",
    "Mă simt mai puternic, mulțumesc, {user}! -10p",
    "{user}, nu era chiar așa… -10p",
    "Ups, {user}, ai greșit și eu câștig! -10p"
];

const linesVictory = [
    "Timpul a expirat! Am câștigat runda!",
    "V-am ținut până la final! Eu câștig!",
    "Gata, runda asta a fost a mea!"
];

const linesDefeat = [
    "NUUU… m-ați doborât! Runda voastră!",
    "Of… recunosc, ați fost mai buni!",
    "Mă duc să-mi refac viața… ne vedem în runda următoare!"
];


// ------------------------------
// UTILITARE
// ------------------------------
function log(msg) {
    const logBox = document.getElementById("log");
    logBox.innerHTML += msg + "<br>";
    logBox.scrollTop = logBox.scrollHeight;
}

let speakTimeout = null;
function speak(text) {
    if (!text) return;
    monsterSpeech.innerText = text;
    monsterSpeech.style.opacity = 1;
    if (speakTimeout) clearTimeout(speakTimeout);
    speakTimeout = setTimeout(() => {
        monsterSpeech.style.opacity = 0;
    }, 3000);
}

function formatLine(template, user) {
    return template.replace("{user}", user);
}


// ------------------------------
// DICȚIONAR
// ------------------------------
fetch("https://raw.githubusercontent.com/kamilmielnik/romanian-dictionary/master/loc5.txt")
    .then(r => r.text())
    .then(text => {
        text.split("\n").forEach(w => {
            const word = w.trim().toLowerCase();
            if (word.length >= 3) dictionary.add(word);
        });
        log("Dicționar încărcat. Cuvinte: " + dictionary.size);
        generateLetters();
    });


// ------------------------------
// LITERE DIN CUVINTE REALE + POP
// ------------------------------
function generateLetters() {
    if (dictionary.size === 0) {
        currentLetters = "--";
        document.getElementById("letters").innerText = currentLetters;
        return;
    }

    const words = Array.from(dictionary);
    const word = words[Math.floor(Math.random() * words.length)];

    currentLetters = word.substring(0, 2).toUpperCase();

    const lettersBox = document.getElementById("letters");
    lettersBox.innerText = currentLetters;

    lettersBox.classList.remove("letters-pop");
    void lettersBox.offsetWidth;
    lettersBox.classList.add("letters-pop");
}


// ------------------------------
// TIMER + RESET ZILNIC + RUNDA NOUĂ
// ------------------------------
setInterval(() => {
    const now = new Date();
    const day = now.getDate();
    if (day !== lastDay) {
        dailyScores = {};
        lastDay = day;
        log("Reset scor zilnic.");
    }

    if (timer > 0) {
        timer -= 1;

        const timerElement = document.getElementById("timer");
        timerElement.innerText = "Timp: " + timer;

        if (timer <= 5) {
            timerElement.classList.remove("timer-warning");
            timerElement.classList.add("timer-danger");
        } else if (timer <= 10) {
            timerElement.classList.remove("timer-danger");
            timerElement.classList.add("timer-warning");
        } else {
            timerElement.classList.remove("timer-warning", "timer-danger");
        }

        timerElement.classList.add("timer-shake");
        setTimeout(() => timerElement.classList.remove("timer-shake"), 150);

        if (timer <= 0) {
            timer = 0;
            setMaskGIF(MASK_WIN);
            monsterArea.classList.add("monster-victory");
            speak(linesVictory[Math.floor(Math.random() * linesVictory.length)]);

            setTimeout(() => {
                resetRound();
            }, 2000);
        }
    }
}, 1000);


// ------------------------------
// SCOR
// ------------------------------
function addScore(user, delta) {
    if (!user) return;
    if (!dailyScores[user]) dailyScores[user] = 0;
    if (!globalScores[user]) globalScores[user] = 0;
    dailyScores[user] += delta;
    globalScores[user] += delta;
}

function getSortedScores(obj) {
    return Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .filter(([_, score]) => score !== 0);
}

function showTopDaily() {
    const sorted = getSortedScores(dailyScores);
    if (sorted.length === 0) {
        speak("TOP ZILNIC: nimeni nu are puncte încă.");
        return;
    }
    let text = "TOP ZILNIC:\n";
    sorted.slice(0, 10).forEach(([user, score], idx) => {
        text += `${idx + 1}. ${user} – ${score}p\n`;
    });
    speak(text);
}

function showTopGlobal() {
    const sorted = getSortedScores(globalScores);
    if (sorted.length === 0) {
        speak("TOP GLOBAL: nimeni nu are puncte încă.");
        return;
    }
    let text = "TOP GLOBAL:\n";
    sorted.slice(0, 10).forEach(([user, score], idx) => {
        text += `${idx + 1}. ${user} – ${score}p\n`;
    });
    speak(text);
}

function showScoreFor(user) {
    if (!user) return;
    const sorted = getSortedScores(globalScores);
    if (sorted.length === 0 || !globalScores[user]) {
        speak(`${user}: nu ai puncte încă.`);
        return;
    }
    const index = sorted.findIndex(([u]) => u === user);
    const score = globalScores[user] || 0;
    const place = index >= 0 ? index + 1 : "?";
    speak(`${user} – locul ${place} global – ${score}p`);
}


// ------------------------------
// VIAȚĂ / HEALTH + EFECTE + GIF
// ------------------------------
function updateHealth() {
    if (health < 0) health = 0;
    if (health > 100) health = 100;

    document.getElementById("progress").innerText = "Viață: " + health + "%";
    healthBarFill.style.width = health + "%";

    const scale = 0.7 + (health / 100) * 0.3;
    monsterArea.style.transform = `scale(${scale})`;

    const healthFill = document.getElementById("healthBarFill");

    if (health <= 30) {
        healthFill.classList.remove("health-warning");
        healthFill.classList.add("health-danger");
    } else if (health <= 60) {
        healthFill.classList.remove("health-danger");
        healthFill.classList.add("health-warning");
    } else {
        healthFill.classList.remove("health-warning", "health-danger");
    }

    healthFill.classList.add("health-damage-flash");
    setTimeout(() => healthFill.classList.remove("health-damage-flash"), 250);

    monsterHitFlash();
    monsterShakeStrong();

    // GIF în funcție de viață
    if (health <= 0) {
        setMaskGIF(MASK_LOSE);
        monsterArea.classList.add("monster-defeated");
        speak(linesDefeat[Math.floor(Math.random() * linesDefeat.length)]);
        setTimeout(resetRound, 2000);
        return;
    } else if (health <= 30) {
        setMaskGIF(MASK_LOSE); // dacă vrei alt GIF de furie, îl punem aici
        monsterArea.classList.add("monster-furious");
    } else if (health <= 50) {
        setMaskGIF(MASK_HALF);
        monsterArea.classList.remove("monster-furious");
    } else {
        setMaskGIF(MASK_NORMAL);
        monsterArea.classList.remove("monster-furious");
    }
}


// ------------------------------
// RESET RUNDĂ
// ------------------------------
function resetRound() {
    health = 100;
    timer = 100;
    usedWords.clear();

    document.getElementById("timer").innerText = "Timp: " + timer;
    document.getElementById("progress").innerText = "Viață: 100%";
    healthBarFill.style.width = "100%";
    healthBarFill.classList.remove("health-warning", "health-danger");

    monsterArea.classList.remove(
        "monster-defeated",
        "monster-victory",
        "monster-furious",
        "monster-hit",
        "monster-shake-strong"
    );

    setMaskGIF(MASK_NORMAL);

    monsterArea.classList.add("monster-spawn");
    setTimeout(() => monsterArea.classList.remove("monster-spawn"), 500);

    generateLetters();
    speak("Rundă nouă! Hai să vedem ce puteți!");
}


// ------------------------------
// PROCESS WORD (LOGICA JOCULUI)
// ------------------------------
function processWord(user, word) {
    if (!word || word.length < 3) return;

    const w = word.toLowerCase();

    if (usedWords.has(w)) {
        log(`IGNORAT (${user}): ${word} (repetat)`);
        return;
    }

    if (!w.startsWith(currentLetters.toLowerCase())) {
        health += 10;
        if (health > 100) health = 100;

        speak(formatLine(linesPower[Math.floor(Math.random() * linesPower.length)], user));
        addScore(user, -10);
        updateHealth();
        usedWords.add(w);
        return;
    }

    if (!dictionary.has(w)) {
        health += 10;
        if (health > 100) health = 100;

        speak(formatLine(linesPower[Math.floor(Math.random() * linesPower.length)], user));
        addScore(user, -10);
        updateHealth();
        usedWords.add(w);
        return;
    }

    health -= 10;
    if (health < 0) health = 0;

    speak(formatLine(linesDamage[Math.floor(Math.random() * linesDamage.length)], user));
    addScore(user, +10);
    updateHealth();
    usedWords.add(w);

    log(`VALID (${user}): ${word} → -10HP`);
}


// ------------------------------
// HANDLE COMMANDS
// ------------------------------
function handleCommand(user, message) {
    const cmd = message.toLowerCase().trim();

    if (cmd === ".top") {
        const sorted = getSortedScores(dailyScores).slice(0, 5);

        if (sorted.length === 0) {
            speak("TOP ZILNIC: nimeni nu are puncte încă.");
            return;
        }

        let text = "TOP ZILNIC:\n";
        sorted.forEach(([u, score], i) => {
            text += `${i + 1}. ${u} – ${score}p\n`;
        });

        speak(text);
        return;
    }

    if (cmd === ".global") {
        const sorted = getSortedScores(globalScores).slice(0, 5);

        if (sorted.length === 0) {
            speak("TOP GLOBAL: nimeni nu are puncte încă.");
            return;
        }

        let text = "TOP GLOBAL:\n";
        sorted.forEach(([u, score], i) => {
            text += `${i + 1}. ${u} – ${score}p\n`;
        });

        speak(text);
        return;
    }

    if (cmd === ".scor") {
        const dailySorted = getSortedScores(dailyScores);
        const globalSorted = getSortedScores(globalScores);

        const dailyIndex = dailySorted.findIndex(([u]) => u === user);
        const globalIndex = globalSorted.findIndex(([u]) => u === user);

        const dailyPlace = dailyIndex >= 0 ? dailyIndex + 1 : "-";
        const globalPlace = globalIndex >= 0 ? globalIndex + 1 : "-";

        const score = globalScores[user] || 0;

        speak(`${user}: loc zilnic ${dailyPlace}, loc global ${globalPlace}, scor ${score}p`);
        return;
    }
}


// ------------------------------
// WEBSOCKET
// ------------------------------
const socket = new WebSocket("ws://localhost:62024");

socket.onopen = () => log("Conectat la IndoFinity WebSocket!");

socket.onmessage = (event) => {
    let packet;
    try { packet = JSON.parse(event.data); }
    catch { return; }

    if (packet.event === "chat") {
        const message = (packet.data.comment || "").trim();
        const user = packet.data.nickname || "Anonim";

        log(`CHAT (${user}): ${message}`);

        if (message.startsWith(".")) {
            handleCommand(user, message);
        } else if (message.startsWith("#")) {
            const word = message.substring(1).trim();
            processWord(user, word);
        }
    }
};