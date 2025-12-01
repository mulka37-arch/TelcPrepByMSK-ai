/* ---------- Navigation System ---------- */

const homeScreen = document.getElementById("homeScreen");
const writingModule = document.getElementById("writingModule");
const readingModule = document.getElementById("readingModule");
const listeningModule = document.getElementById("listeningModule");
const speakingModule = document.getElementById("speakingModule");

const moduleButtons = document.querySelectorAll(".moduleBtn");
const backButtons = document.querySelectorAll(".backBtn");

moduleButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    homeScreen.classList.add("hidden");
    const target = btn.dataset.module + "Module";
    document.getElementById(target).classList.remove("hidden");
  });
});

backButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".module-section").forEach(m => m?.classList?.add("hidden"));
    writingModule.classList.add("hidden");
    readingModule.classList.add("hidden");
    listeningModule.classList.add("hidden");
    speakingModule.classList.add("hidden");
    homeScreen.classList.remove("hidden");
  });
});
/* ==============================================
   TELC WRITING TRAINER + SMART DICTIONARY SYSTEM
   ============================================== */

let studyMode = true;
let examFormatting = false;

// Persistent storage
let viewedTasks = JSON.parse(localStorage.getItem("telc_history")) || [];
let savedAnswers = JSON.parse(localStorage.getItem("telc_answers")) || {};
let userDictionary = JSON.parse(localStorage.getItem("userDictionary")) || {};

const writingData = { A1: [], A2: [], B1: [], B2: [] }; 
let currentTask = null;

// UI elements
let outputDiv, titleBox, taskBox, modelBox, modeBtn, formatBtn, nextBtn, levelSelect,
practiceInput, saveBtn, reviewBtn, historyList, speakBtn, translateBtn, popup, vocabBtn, vocabList;

document.addEventListener("DOMContentLoaded", () => {

  outputDiv = document.getElementById("output");
  titleBox = document.getElementById("title");
  taskBox = document.getElementById("task");
  modelBox = document.getElementById("model");
  modeBtn = document.getElementById("modeToggle");
  formatBtn = document.getElementById("formatToggle");
  nextBtn = document.getElementById("nextBtn");
  levelSelect = document.getElementById("levelSelect");
  practiceInput = document.getElementById("practiceBox");
  saveBtn = document.getElementById("saveBtn");
  reviewBtn = document.getElementById("reviewBtn");
  historyList = document.getElementById("historyList");
  speakBtn = document.getElementById("speakBtn");
  translateBtn = document.getElementById("translateSelectionBtn");
  popup = document.getElementById("popup");
  vocabBtn = document.getElementById("vocabBtn");
  vocabList = document.getElementById("vocabList");

  modeBtn.addEventListener("click", toggleMode);
  formatBtn.addEventListener("click", toggleFormatting);
  nextBtn.addEventListener("click", loadRandomTask);
  saveBtn.addEventListener("click", saveAnswer);
  reviewBtn.addEventListener("click", toggleHistory);
  speakBtn.addEventListener("click", speakGerman);
  translateBtn.addEventListener("click", translateSelection);
  vocabBtn.addEventListener("click", showVocabulary);
  popup.addEventListener("click", () => popup.classList.add("hidden"));

  updateHistoryDisplay();
  loadRandomTask();
});

/* ---------- Core Functions ---------- */

function toggleMode() {
  studyMode = !studyMode;
  modeBtn.innerText = studyMode ? "Mode: STUDY" : "Mode: EXAM";
  displayTask(currentTask);
}

function toggleFormatting() {
  examFormatting = !examFormatting;
  formatBtn.innerText = examFormatting ? "Format: EXAM STYLE" : "Format: NORMAL";
  modelBox.style.fontFamily = examFormatting ? "monospace" : "inherit";
}

function loadRandomTask() {
  const level = levelSelect.value;
  const items = writingData[level];
  currentTask = items[Math.floor(Math.random() * items.length)];

  if (!viewedTasks.includes(currentTask.id)) {
    viewedTasks.push(currentTask.id);
    localStorage.setItem("telc_history", JSON.stringify(viewedTasks));
  }

  displayTask(currentTask);
}

function displayTask(task) {
  if (!task) return;
  titleBox.innerHTML = `${task.id} — ${task.title}`;
  taskBox.innerHTML = studyMode ? task.taskEnglish : "";
  modelBox.innerHTML = task.modelGerman;
  practiceInput.value = savedAnswers[task.id] || "";
}

function saveAnswer() {
  savedAnswers[currentTask.id] = practiceInput.value;
  localStorage.setItem("telc_answers", JSON.stringify(savedAnswers));
  alert("Saved 👍");
}

/* ---------- History ---------- */
function toggleHistory() {
  historyList.classList.toggle("visible");
}

function updateHistoryDisplay() {
  historyList.innerHTML = viewedTasks.length === 0
    ? "<em>No saved tasks yet.</em>"
    : viewedTasks.map(id => `<div class="history-item" onclick="loadById('${id}')">${id}</div>`).join("");
}

function loadById(id) {
  const all = [...writingData.A1, ...writingData.A2, ...writingData.B1, ...writingData.B2];
  const found = all.find(t => t.id === id);
  if (found) {
    currentTask = found;
    displayTask(found);
  }
}

/* ---------- Speech ---------- */
function speakGerman() {
  const msg = new SpeechSynthesisUtterance(currentTask.modelGerman);
  msg.lang = "de-DE";
  speechSynthesis.cancel();
  speechSynthesis.speak(msg);
}

/* ---------- Smart Dictionary & Translation ---------- */
async function translateSelection() {
  let text = window.getSelection().toString().trim();
  if (!text) return alert("Highlight a word or sentence first.");

  const cleaned = text.toLowerCase().replace(/[.,!?;]/g, "");

  // If already saved
  if (userDictionary[cleaned]) {
    popup.innerHTML = `<strong>${text}</strong><br><br>${userDictionary[cleaned].meaning}`;
    popup.classList.remove("hidden");
    return;
  }

  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=de|en`);
    const data = await res.json();
    const meaning = data.responseData.translatedText;

    popup.innerHTML = `<strong>${text}</strong><br><br>${meaning}`;
    popup.classList.remove("hidden");

    // Save to user dictionary
    userDictionary[cleaned] = { meaning, added: new Date().toLocaleString() };
    localStorage.setItem("userDictionary", JSON.stringify(userDictionary));

  } catch {
    popup.innerHTML = "⚠️ No internet — cannot translate.";
    popup.classList.remove("hidden");
  }
}

/* ---------- Display Vocabulary List ---------- */
function showVocabulary() {
  vocabList.classList.toggle("hidden");

  if (!Object.keys(userDictionary).length) {
    vocabList.innerHTML = "<em>No words saved yet.</em>";
    return;
  }

  vocabList.innerHTML = Object.entries(userDictionary)
    .map(([word, info]) => 
      `<div class="vocab-item"><strong>${word}</strong><br>${info.meaning}<br><small>${info.added}</small></div>`
    )
    .join("");
}
writingData.A1 = [
  {
      id: "a1-1",
      title: "Ask about a German course",
      tag: "course / info",
      taskEnglish:
        "You want to join a German course. Write an email to the language school. Ask for start date, time and price.",
      modelGerman:
        "Betreff: Deutschkurs\n\nSehr geehrte Damen und Herren,\n\nich möchte gern einen Deutschkurs machen. Können Sie mir bitte sagen, wann der Kurs beginnt und wie lange er dauert? Wie viel kostet der Kurs?\n\nIch freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-2",
      title: "Register for a German course",
      tag: "course / registration",
      taskEnglish:
        "You already have information about a German course. Now you want to register. Write a short email.",
      modelGerman:
        "Betreff: Anmeldung zum Deutschkurs\n\nSehr geehrte Damen und Herren,\n\nich möchte mich für den Deutschkurs A1 anmelden. Der Kurs beginnt am 5. Mai. Bitte schicken Sie mir die Informationen zur Anmeldung.\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-3",
      title: "Ask about opening hours",
      tag: "info / opening hours",
      taskEnglish:
        "You want to visit a library. Write an email and ask when it is open and if it is also open on Saturday.",
      modelGerman:
        "Betreff: Öffnungszeiten der Bibliothek\n\nSehr geehrte Damen und Herren,\n\nich möchte Ihre Bibliothek besuchen. Können Sie mir bitte sagen, wann die Bibliothek geöffnet ist? Ist die Bibliothek auch am Samstag geöffnet?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-4",
      title: "Make a doctor appointment",
      tag: "health / appointment",
      taskEnglish:
        "You are sick and need an appointment with a doctor. Write an email to the doctor’s office.",
      modelGerman:
        "Betreff: Termin beim Arzt\n\nSehr geehrte Damen und Herren,\n\nich bin krank und brauche einen Termin. Ich habe Kopfschmerzen und Fieber. Haben Sie diese Woche einen Termin für mich?\n\nBitte schreiben Sie mir zurück.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-5",
      title: "Cancel a doctor appointment",
      tag: "health / cancel",
      taskEnglish:
        "You already have a doctor’s appointment, but you cannot come. Write an email and cancel.",
      modelGerman:
        "Betreff: Terminabsage\n\nSehr geehrte Damen und Herren,\n\nich habe einen Termin am Donnerstag um 10 Uhr. Leider kann ich nicht kommen. Ich bin auf einer Reise.\n\nKönnen wir einen neuen Termin machen?\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-6",
      title: "Accept a birthday invitation",
      tag: "friends / invitation",
      taskEnglish:
        "Your friend invited you to a birthday party. Write an email and say you will come.",
      modelGerman:
        "Betreff: Deine Geburtstagsparty\n\nLiebe Anna,\n\nvielen Dank für deine Einladung. Ich komme sehr gern zu deiner Geburtstagsparty am Samstag. Um wie viel Uhr soll ich kommen? Soll ich etwas mitbringen?\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a1-7",
      title: "Decline a birthday invitation",
      tag: "friends / decline",
      taskEnglish:
        "Your friend invited you to a birthday party, but you cannot come. Write an email.",
      modelGerman:
        "Betreff: Deine Einladung\n\nLiebe Anna,\n\nvielen Dank für deine Einladung. Leider kann ich am Samstag nicht kommen. Ich habe einen Termin mit meiner Familie.\n\nEs tut mir leid. Wir sehen uns bald.\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a1-8",
      title: "Book a hotel room",
      tag: "hotel / booking",
      taskEnglish:
        "You want to stay in a hotel for two nights. Write an email to the hotel and ask for a room.",
      modelGerman:
        "Betreff: Zimmerreservierung\n\nSehr geehrte Damen und Herren,\n\nich möchte ein Zimmer für zwei Nächte reservieren. Ich komme am 10. Juni und fahre am 12. Juni. Haben Sie ein Einzelzimmer für mich? Wie viel kostet eine Nacht?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-9",
      title: "Ask about a part-time job",
      tag: "job / info",
      taskEnglish:
        "You see a notice for a part-time job in a shop. Write an email and ask for more information.",
      modelGerman:
        "Betreff: Teilzeitstelle\n\nSehr geehrte Damen und Herren,\n\nich habe Ihre Anzeige für eine Teilzeitstelle im Geschäft gelesen. Ich interessiere mich für die Arbeit. Können Sie mir bitte Informationen zu Arbeitszeit und Lohn schicken?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-10",
      title: "Change an appointment",
      tag: "appointment / change",
      taskEnglish:
        "You have an appointment at the office, but you need a new time. Write an email.",
      modelGerman:
        "Betreff: Neuer Termin\n\nSehr geehrte Damen und Herren,\n\nich habe einen Termin am Montag um 15 Uhr. Leider kann ich nicht kommen. Können wir bitte einen neuen Termin machen, zum Beispiel am Mittwoch?\n\nIch freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-11",
      title: "Ask neighbour for help (feed pet)",
      tag: "neighbour / help",
      taskEnglish:
        "You travel for a few days and ask your neighbour to feed your cat.",
      modelGerman:
        "Betreff: Kannst du mir helfen?\n\nLiebe Nachbarin, lieber Nachbar,\n\nich fahre drei Tage weg. Kannst du bitte meine Katze füttern? Das Futter steht in der Küche. Ich komme am Sonntag zurück.\n\nVielen Dank!\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a1-12",
      title: "Write to a friend: you moved",
      tag: "friend / move",
      taskEnglish:
        "You moved to a new flat. Write an email to your friend and give the new address.",
      modelGerman:
        "Betreff: Meine neue Wohnung\n\nHallo Maria,\n\nich habe eine neue Wohnung. Sie ist in der Bahnhofstraße 10, 2. Stock. Die Wohnung ist klein, aber schön. Komm mich doch mal besuchen!\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a1-13",
      title: "Ask school about parents’ meeting",
      tag: "school / info",
      taskEnglish:
        "You got a note about a parents’ meeting but you need more information. Write to the school.",
      modelGerman:
        "Betreff: Elternabend\n\nSehr geehrte Damen und Herren,\n\nich habe Informationen zum Elternabend bekommen. Können Sie mir bitte sagen, um wie viel Uhr das Treffen beginnt? In welchem Raum ist das?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-14",
      title: "Ask library about membership",
      tag: "library / info",
      taskEnglish:
        "You want to become a member of the library. Ask about price and documents.",
      modelGerman:
        "Betreff: Bibliotheksausweis\n\nSehr geehrte Damen und Herren,\n\nich möchte Mitglied in Ihrer Bibliothek werden. Wie viel kostet der Ausweis im Jahr? Welche Dokumente brauche ich?\n\nVielen Dank für Ihre Hilfe.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-15",
      title: "Ask about sports club",
      tag: "sport / club",
      taskEnglish:
        "You want to join a sports club. Ask about training times and price.",
      modelGerman:
        "Betreff: Sportverein\n\nSehr geehrte Damen und Herren,\n\nich möchte in Ihrem Sportverein trainieren. Können Sie mir bitte sagen, wann das Training ist und wie viel der Beitrag pro Monat kostet?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-16",
      title: "Reserve a table at a restaurant",
      tag: "restaurant / booking",
      taskEnglish:
        "You want to reserve a table for four people on Saturday evening.",
      modelGerman:
        "Betreff: Tischreservierung\n\nSehr geehrte Damen und Herren,\n\nich möchte einen Tisch für vier Personen reservieren. Der Termin ist am Samstag um 19 Uhr. Haben Sie zu dieser Zeit einen Tisch frei?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-17",
      title: "Ask about bus timetable",
      tag: "transport / info",
      taskEnglish:
        "You want to go to the city by bus. Ask about bus number and times.",
      modelGerman:
        "Betreff: Busverbindung\n\nSehr geehrte Damen und Herren,\n\nich möchte mit dem Bus in die Stadt fahren. Können Sie mir bitte sagen, welche Buslinie ich nehmen soll und wie oft der Bus fährt?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-18",
      title: "Ask for repair service at home",
      tag: "repair / home",
      taskEnglish:
        "Your washing machine is broken. Write to a repair service and ask for an appointment.",
      modelGerman:
        "Betreff: Reparatur der Waschmaschine\n\nSehr geehrte Damen und Herren,\n\nmeine Waschmaschine ist kaputt. Können Sie bitte zu mir nach Hause kommen und die Maschine reparieren? Haben Sie diese Woche einen Termin?\n\nIch freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a1-19",
      title: "Thank-you email after a party",
      tag: "thanks / friend",
      taskEnglish:
        "You were at a friend’s party and want to say thank you.",
      modelGerman:
        "Betreff: Danke für die Party\n\nHallo Tom,\n\nvielen Dank für die schöne Party gestern. Das Essen und die Musik waren toll. Ich hatte viel Spaß.\n\nWir sehen uns bald.\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a1-20",
      title: "Simple complaint (room too noisy)",
      tag: "hotel / complaint",
      taskEnglish:
        "You stayed in a hotel. The room was very noisy. Write a simple email.",
      modelGerman:
        "Betreff: Ihr Hotelzimmer\n\nSehr geehrte Damen und Herren,\n\nich war letzte Woche in Ihrem Hotel. Mein Zimmer war sehr laut in der Nacht. Ich konnte nicht gut schlafen.\n\nBitte verbessern Sie das.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
  {
    id: "A1-21",
    title: "Ask about swimming course",
    tag: "course / info",
    taskEnglish:
      "You want to join a swimming course at a sports center. Ask about date, time, price and what you need to bring.",
    modelGerman: `Betreff: Schwimmkurs

Sehr geehrte Damen und Herren,

ich möchte gern an Ihrem Schwimmkurs teilnehmen. Können Sie mir bitte sagen, wann der Kurs beginnt und an welchen Tagen er stattfindet? Ich möchte auch wissen, wie viel der Kurs kostet und ob ich etwas mitbringen muss, zum Beispiel eine Badekappe.

Ich freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-22",
    title: "Ask about course certificate",
    tag: "course / certification",
    taskEnglish:
      "You finished a course and need a certificate. Ask when you can pick it up.",
    modelGerman: `Betreff: Kurszertifikat

Sehr geehrte Damen und Herren,

ich habe letzte Woche den Deutschkurs bei Ihnen beendet. Ich brauche ein Zertifikat, weil ich es für meinen Arbeitgeber brauche. Können Sie mir bitte sagen, wann ich das Zertifikat abholen kann und ob ich dafür einen Termin brauche?

Vielen Dank im Voraus und freundliche Grüße

…`
  },
  {
    id: "A1-23",
    title: "Register for evening yoga",
    tag: "sport / registration",
    taskEnglish:
      "You want to register for a yoga class in the evening. Ask for available places.",
    modelGerman: `Betreff: Yogakurs am Abend

Sehr geehrte Damen und Herren,

ich interessiere mich für Ihren Yogakurs am Abend. Gibt es noch freie Plätze und wann findet der Kurs statt? Ich möchte auch wissen, wie viel der Kurs kostet.

Bitte schreiben Sie mir zurück.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-24",
    title: "Ask for address clarification",
    tag: "info / address",
    taskEnglish:
      "You have an appointment but are unsure about the address.",
    modelGerman: `Betreff: Ihre Adresse

Sehr geehrte Damen und Herren,

ich habe einen Termin bei Ihnen am Mittwoch. Können Sie mir bitte noch einmal die genaue Adresse schicken? Ich bin nicht sicher, ob ich richtig bin.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-25",
    title: "Request babysitter",
    tag: "family / help",
    taskEnglish: "You need someone to take care of your child.",
    modelGerman: `Betreff: Babysitter gesucht

Hallo,

ich suche eine Betreuung für mein Kind. Können Sie mir bitte sagen, ob Sie am Freitag Zeit haben? Mein Kind ist vier Jahre alt und sehr freundlich.

Ich freue mich auf Ihre Antwort.

Viele Grüße
…`
  },
  {
    id: "A1-26",
    title: "Inform change of phone number",
    tag: "info / update",
    taskEnglish:
      "You changed your phone number and want to inform someone.",
    modelGerman: `Betreff: Neue Telefonnummer

Hallo,

ich habe eine neue Telefonnummer. Die alte Nummer funktioniert nicht mehr. Meine neue Nummer ist: 0176 4444 2222.

Bitte speichern Sie die Nummer.

Viele Grüße
…`
  },
  {
    id: "A1-27",
    title: "RSVP to picnic invitation",
    tag: "invitation / accept",
    taskEnglish:
      "You are invited to a picnic and accept. Ask what to bring.",
    modelGerman: `Betreff: Picknick

Hallo Sara,

vielen Dank für deine Einladung zum Picknick. Ich komme gern am Sonntag. Soll ich etwas mitbringen? Vielleicht Getränke oder Salat?

Ich freue mich.

Viele Grüße
…`
  },
  {
    id: "A1-28",
    title: "Decline invitation politely",
    tag: "invitation / decline",
    taskEnglish:
      "You cannot attend an event. Apologize and give a reason.",
    modelGerman: `Betreff: Einladung

Hallo Thomas,

vielen Dank für deine Einladung. Leider kann ich am Samstag nicht kommen, weil ich arbeiten muss. Es tut mir leid.

Wir sehen uns bald.

Viele Grüße
…`
  },
  {
    id: "A1-29",
    title: "Ask bus station for timetable",
    tag: "transport / info",
    taskEnglish: "You want to know when the bus goes to the city.",
    modelGerman: `Betreff: Busfahrplan

Sehr geehrte Damen und Herren,

ich möchte wissen, wann der Bus zur Stadt fährt. Können Sie mir bitte die Zeiten schicken? Fährt der Bus auch am Sonntag?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-30",
    title: "Ask about gym trial",
    tag: "sports / trial",
    taskEnglish: "You want to test a gym. Ask for a trial visit.",
    modelGerman: `Betreff: Probetraining

Sehr geehrte Damen und Herren,

ich möchte gern in Ihrem Fitnessstudio trainieren. Gibt es ein Probetraining? Wann kann ich kommen?

Ich freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-31",
    title: "Ask about hairdresser appointment",
    tag: "appointment / service",
    taskEnglish:
      "You want to get a haircut. Ask about available times and the price.",
    modelGerman: `Betreff: Termin beim Friseur

Sehr geehrte Damen und Herren,

ich möchte gern einen Termin zum Haareschneiden machen. Wann haben Sie einen freien Termin? Was kostet ein Haarschnitt?

Vielen Dank und freundliche Grüße

…`
  },
  {
    id: "A1-32",
    title: "Ask about supermarket opening hours",
    tag: "info / hours",
    taskEnglish: "You want to know if a store is open on Sunday.",
    modelGerman: `Betreff: Öffnungszeiten

Sehr geehrte Damen und Herren,

ich möchte wissen, wann Ihr Geschäft geöffnet ist. Haben Sie auch am Sonntag offen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-33",
    title: "Confirm appointment",
    tag: "appointment / confirm",
    taskEnglish:
      "You received an appointment and want to confirm it.",
    modelGerman: `Betreff: Terminbestätigung

Sehr geehrte Damen und Herren,

vielen Dank für den Termin am Freitag um 10 Uhr. Ich komme gern.

Mit freundlichen Grüßen

…`
  },
  {
    id: "A1-34",
    title: "Book a taxi",
    tag: "transport / booking",
    taskEnglish: "You need a taxi tomorrow morning.",
    modelGerman: `Betreff: Taxi reservieren

Sehr geehrte Damen und Herren,

ich brauche morgen um 9 Uhr ein Taxi. Können Sie bitte eines schicken? Die Adresse ist Gartenstraße 5.

Danke und freundliche Grüße

…`
  },
  {
    id: "A1-35",
    title: "Ask about school documents",
    tag: "school / info",
    taskEnglish:
      "You need school documents for your child. Ask what to bring.",
    modelGerman: `Betreff: Dokumente für die Schule

Sehr geehrte Damen und Herren,

ich brauche Dokumente für mein Kind. Können Sie mir bitte sagen, welche Papiere ich mitbringen muss?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-36",
    title: "Ask for directions",
    tag: "info / directions",
    taskEnglish:
      "You want to know how to get to the train station.",
    modelGerman: `Betreff: Wegbeschreibung

Hallo,

kannst du mir bitte sagen, wie ich zum Bahnhof komme? Ich bin neu in der Stadt und kenne den Weg nicht.

Vielen Dank.

Viele Grüße
…`
  },
  {
    id: "A1-37",
    title: "Request class materials",
    tag: "school / request",
    taskEnglish: "You missed class and need the materials.",
    modelGerman: `Betreff: Unterrichtsmaterial

Hallo,

ich konnte gestern nicht in den Kurs kommen. Kannst du mir bitte die Hausaufgaben und Materialien schicken?

Vielen Dank!

Viele Grüße
…`
  },
  {
    id: "A1-38",
    title: "Inform late arrival",
    tag: "appointment / delay",
    taskEnglish: "You will be late to class or work.",
    modelGerman: `Betreff: Verspätung

Hallo,

ich komme heute später. Der Bus ist zu spät. Ich bin in etwa 20 Minuten da.

Viele Grüße
…`
  },
  {
    id: "A1-39",
    title: "Ask for product availability",
    tag: "shopping / info",
    taskEnglish:
      "You want to know if a store has an item in stock.",
    modelGerman: `Betreff: Produktanfrage

Sehr geehrte Damen und Herren,

ich suche einen Drucker. Haben Sie einen auf Lager? Wie viel kostet er?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-40",
    title: "Inform travel dates",
    tag: "travel / info",
    taskEnglish:
      "You want to inform someone about your travel dates.",
    modelGerman: `Betreff: Meine Reise

Hallo,

ich reise nächste Woche nach Berlin. Ich bin vom 5. bis 10. Mai weg.

Wir sehen uns danach.

Viele Grüße
…`
  },
  {
    id: "A1-41",
    title: "Ask to borrow a book",
    tag: "friends / help",
    taskEnglish:
      "You want to borrow a book from a friend. Ask politely and say why.",
    modelGerman: `Betreff: Dein Buch

Hallo Lisa,

ich möchte dein Deutschbuch ausleihen. Ich habe nächste Woche eine Prüfung und möchte noch üben. Kannst du mir das Buch bis Freitag geben?

Vielen Dank.

Viele Grüße
…`
  },
  {
    id: "A1-42",
    title: "Inform about change of address",
    tag: "info / update",
    taskEnglish:
      "You moved to a new flat and want to inform an office about your new address.",
    modelGerman: `Betreff: Neue Adresse

Sehr geehrte Damen und Herren,

ich bin umgezogen und habe jetzt eine neue Adresse. Meine neue Adresse ist: Marktstraße 12, 2. Etage, 12345 Musterstadt.

Bitte ändern Sie meine Daten.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-43",
    title: "Ask about school holiday dates",
    tag: "school / info",
    taskEnglish:
      "You want to know when the school holidays start and end.",
    modelGerman: `Betreff: Schulferien

Sehr geehrte Damen und Herren,

ich möchte wissen, wann die Schulferien beginnen und wann sie enden. Können Sie mir bitte die genauen Daten schicken?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-44",
    title: "Ask about lost item",
    tag: "lost & found / info",
    taskEnglish:
      "You lost your bag on the bus. Ask the bus company if they found it.",
    modelGerman: `Betreff: Verlorene Tasche

Sehr geehrte Damen und Herren,

ich habe gestern meine Tasche im Bus verloren. Die Tasche ist schwarz und klein. Haben Sie sie gefunden?

Bitte schreiben Sie mir eine Nachricht.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-45",
    title: "Ask to visit a friend",
    tag: "friends / visit",
    taskEnglish:
      "You want to visit a friend at home. Ask if and when you can come.",
    modelGerman: `Betreff: Besuch

Hallo Amir,

ich möchte dich besuchen. Hast du am Sonntag Zeit? Wenn ja, um wie viel Uhr soll ich kommen?

Ich freue mich auf dich.

Viele Grüße
…`
  },
  {
    id: "A1-46",
    title: "Ask about parking",
    tag: "car / info",
    taskEnglish:
      "You are coming by car to a course or office. Ask if there is parking.",
    modelGerman: `Betreff: Parkplatz

Sehr geehrte Damen und Herren,

ich komme mit dem Auto zu Ihrem Kurs. Gibt es einen Parkplatz bei Ihrem Gebäude? Muss ich für den Parkplatz bezahlen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-47",
    title: "Ask about library card renewal",
    tag: "library / renewal",
    taskEnglish:
      "Your library card is old. Ask how to renew it and what to bring.",
    modelGerman: `Betreff: Bibliotheksausweis

Sehr geehrte Damen und Herren,

mein Bibliotheksausweis ist alt. Ich möchte ihn verlängern. Was muss ich dafür mitbringen? Kostet die Verlängerung etwas?

Vielen Dank für Ihre Hilfe.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-48",
    title: "Ask if children can join an event",
    tag: "family / event",
    taskEnglish:
      "You want to go to an event and ask if you can bring your children.",
    modelGerman: `Betreff: Veranstaltung mit Kindern

Sehr geehrte Damen und Herren,

ich möchte an Ihrer Veranstaltung teilnehmen. Darf ich meine zwei Kinder mitbringen? Sie sind 6 und 8 Jahre alt.

Ich freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-49",
    title: "Ask about menu for allergy",
    tag: "health / food",
    taskEnglish:
      "You want to eat in a restaurant but you have an allergy. Ask if they have suitable food.",
    modelGerman: `Betreff: Essen und Allergie

Sehr geehrte Damen und Herren,

ich möchte in Ihrem Restaurant essen. Ich habe eine Allergie gegen Nüsse. Haben Sie Gerichte ohne Nüsse?

Bitte schreiben Sie mir zurück.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A1-50",
    title: "Ask for simple information about a course room",
    tag: "course / info",
    taskEnglish:
      "You are not sure in which room your course takes place. Ask for the room number.",
    modelGerman: `Betreff: Kursraum

Sehr geehrte Damen und Herren,

ich mache bei Ihnen einen Deutschkurs. Ich weiß nicht, in welchem Raum der Kurs ist. Können Sie mir bitte die Raumnummer schicken?

Vielen Dank.

Mit freundlichen Grüßen
…`
  }
];
writingData.A2 = [
  {
      id: "a2-1",
      title: "Ask for detailed course info",
      tag: "course / info",
      taskEnglish:
        "You want to attend a German course and need more details: level, duration, price and exam.",
      modelGerman:
        "Betreff: Informationen zum Deutschkurs\n\nSehr geehrte Damen und Herren,\n\nich interessiere mich für Ihren Deutschkurs A2 und möchte gern mehr Informationen bekommen. Können Sie mir bitte schreiben, wie lange der Kurs dauert, wie oft der Unterricht pro Woche stattfindet und wie hoch die Kursgebühr ist? Gibt es am Ende eine Prüfung und bekomme ich ein Zertifikat?\n\nVielen Dank im Voraus für Ihre Hilfe.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-2",
      title: "Complain about a late delivery",
      tag: "online order / complaint",
      taskEnglish:
        "You ordered a product online. It is very late and you are not happy. Write an email.",
      modelGerman:
        "Betreff: Verspätete Lieferung\n\nSehr geehrte Damen und Herren,\n\nam 5. März habe ich bei Ihnen ein Paket bestellt, aber ich habe es bis heute nicht erhalten. In Ihrer Bestätigung stand, dass die Lieferung nach drei Tagen kommt. Das ist jetzt schon zwei Wochen her.\n\nBitte teilen Sie mir mit, wann ich die Ware bekomme oder ob Sie mir das Geld zurückzahlen können.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-3",
      title: "Change a course time",
      tag: "course / change",
      taskEnglish:
        "You are in a German course in the evening but want to change to a morning course.",
      modelGerman:
        "Betreff: Änderung des Kurstermins\n\nSehr geehrte Damen und Herren,\n\nich besuche bei Ihnen zurzeit den Deutschkurs A2 am Abend. Leider kann ich wegen meiner Arbeit nicht mehr am Abend kommen. Deshalb möchte ich gern in einen Kurs am Vormittag wechseln.\n\nKönnen Sie mir bitte sagen, ob es einen freien Platz im Vormittagskurs gibt?\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-4",
      title: "Ask about kindergarten place",
      tag: "family / kindergarten",
      taskEnglish:
        "You want a place in a kindergarten for your child. Ask about free places, time and costs.",
      modelGerman:
        "Betreff: Kindergartenplatz für mein Kind\n\nSehr geehrte Damen und Herren,\n\nmein Kind ist drei Jahre alt und ich suche einen Kindergartenplatz. Können Sie mir bitte mitteilen, ob Sie noch freie Plätze haben und ab wann mein Kind kommen kann? Ich möchte auch wissen, wie lange die Betreuung am Tag dauert und wie hoch die Kosten sind.\n\nVielen Dank für Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-5",
      title: "Explain why you miss a course day",
      tag: "course / excuse",
      taskEnglish:
        "You missed your German course yesterday. Write to your teacher and explain why.",
      modelGerman:
        "Betreff: Entschuldigung für meine Abwesenheit\n\nLiebe Frau Müller,\n\nich konnte gestern leider nicht zum Deutschkurs kommen, weil ich krank war. Ich hatte starke Kopfschmerzen und musste den ganzen Tag im Bett bleiben. Können Sie mir bitte sagen, welche Hausaufgaben wir haben und was wir im Unterricht gemacht haben?\n\nVielen Dank für Ihre Hilfe.\n\nViele Grüße\nIhr/e …"
    },
    {
      id: "a2-6",
      title: "Ask about gym membership",
      tag: "fitness / info",
      taskEnglish:
        "You want to join a gym. Ask about opening hours, contract time and price.",
      modelGerman:
        "Betreff: Fitnessstudio – Anfrage\n\nSehr geehrte Damen und Herren,\n\nich möchte Mitglied in Ihrem Fitnessstudio werden und habe einige Fragen. Wie sind Ihre Öffnungszeiten und gibt es auch Kurse am Wochenende? Wie lange läuft der Vertrag und wie viel kostet die Mitgliedschaft pro Monat?\n\nIch freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-7",
      title: "Invite a friend to an event",
      tag: "friends / invitation",
      taskEnglish:
        "You want to invite a friend to a city festival. Give date, time and place.",
      modelGerman:
        "Betreff: Stadtfest – kommst du mit?\n\nHallo Alex,\n\nam Samstag ist ein großes Stadtfest im Zentrum. Es gibt Musik, Essen und viele Stände. Möchtest du mit mir gehen? Wir können uns um 16 Uhr vor dem Rathaus treffen.\n\nSag mir bitte Bescheid, ob du Zeit hast.\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a2-8",
      title: "Explain why you are late with payment",
      tag: "money / explanation",
      taskEnglish:
        "You could not pay an invoice on time. Explain the reason and when you will pay.",
      modelGerman:
        "Betreff: Verspätete Zahlung\n\nSehr geehrte Damen und Herren,\n\nich habe Ihre Rechnung vom 1. April erhalten, aber ich konnte sie leider nicht pünktlich bezahlen, weil mein Gehalt zu spät gekommen ist. Ich entschuldige mich dafür.\n\nIch werde den Betrag bis zum 10. April überweisen.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-9",
      title: "Ask landlord to repair something",
      tag: "flat / repair",
      taskEnglish:
        "You live in a flat and something is broken (for example, heating). Ask your landlord to repair it.",
      modelGerman:
        "Betreff: Reparatur in der Wohnung\n\nSehr geehrter Herr / sehr geehrte Frau …,\n\nin meiner Wohnung funktioniert die Heizung seit zwei Tagen nicht mehr. Es ist jetzt sehr kalt und ich kann die Wohnung nicht gut benutzen.\n\nKönnen Sie bitte so schnell wie möglich einen Handwerker schicken und die Heizung reparieren lassen?\n\nVielen Dank für Ihre Unterstützung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-10",
      title: "Ask about train ticket options",
      tag: "travel / info",
      taskEnglish:
        "You want to travel to another city by train. Ask about ticket types and price.",
      modelGerman:
        "Betreff: Zugticket nach Berlin\n\nSehr geehrte Damen und Herren,\n\nich möchte nächste Woche nach Berlin fahren und brauche Informationen zu den Tickets. Gibt es ein Tagesticket oder ein Wochenendticket? Wie viel kosten die Tickets und muss ich im Internet reservieren?\n\nVielen Dank im Voraus.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-11",
      title: "Write a short complaint about noise",
      tag: "neighbours / complaint",
      taskEnglish:
        "Your neighbour is often loud at night. Write a polite complaint to the house management.",
      modelGerman:
        "Betreff: Lärm in der Nacht\n\nSehr geehrte Damen und Herren,\n\nich wohne in der Wohnung 3B. Mein Nachbar in der Wohnung 3C macht oft in der Nacht sehr laute Musik, besonders nach 23 Uhr. Ich kann dann nicht schlafen und bin am nächsten Tag sehr müde.\n\nIch bitte Sie, mit meinem Nachbarn zu sprechen, damit es ruhiger wird.\n\nVielen Dank.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-12",
      title: "Explain a delay at work",
      tag: "work / explanation",
      taskEnglish:
        "You are late for work because of traffic. Write a short email to your boss.",
      modelGerman:
        "Betreff: Verspätung\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich komme heute etwas später zur Arbeit, weil es einen großen Stau auf der Autobahn gibt. Der Bus steht seit 30 Minuten im Verkehr.\n\nIch komme so schnell wie möglich ins Büro und entschuldige mich für die Verspätung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-13",
      title: "Ask about exam registration",
      tag: "exam / registration",
      taskEnglish:
        "You want to take a language exam. Ask about registration date, fee and results.",
      modelGerman:
        "Betreff: Anmeldung zur Sprachprüfung\n\nSehr geehrte Damen und Herren,\n\nich möchte im Sommer eine Sprachprüfung machen und habe dazu einige Fragen. Bis wann kann ich mich anmelden und wie hoch ist die Prüfungsgebühr? Wann bekomme ich das Ergebnis der Prüfung?\n\nIch freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-14",
      title: "Ask about a language tandem",
      tag: "language / tandem",
      taskEnglish:
        "You saw a notice for a language tandem. You want to practise German and English.",
      modelGerman:
        "Betreff: Sprachtandem\n\nHallo,\n\nich habe Ihre Anzeige für ein Sprachtandem gelesen. Ich spreche gut Englisch und möchte mein Deutsch verbessern. Haben Sie Interesse, sich einmal pro Woche zu treffen und beide Sprachen zu üben?\n\nIch freue mich auf Ihre Antwort.\n\nViele Grüße\nIhr/e …"
    },
    {
      id: "a2-15",
      title: "Explain why you cannot visit a friend",
      tag: "friends / excuse",
      taskEnglish:
        "You wanted to visit a friend but you cannot come. Explain politely.",
      modelGerman:
        "Betreff: Unser Treffen\n\nLiebe Sarah,\n\nich wollte dich am Sonntag besuchen, aber leider kann ich nicht kommen. Meine Eltern sind zu Besuch und ich muss mich um sie kümmern.\n\nEs tut mir sehr leid. Können wir uns nächste Woche treffen?\n\nViele Grüße\nDein/e …"
    },
    {
      id: "a2-16",
      title: "Ask hotel to change room",
      tag: "hotel / change",
      taskEnglish:
        "You are in a hotel and you are not happy with your room. Ask politely for another room.",
      modelGerman:
        "Betreff: Bitte um Zimmerwechsel\n\nSehr geehrte Damen und Herren,\n\nich bin Gast in Ihrem Hotel und wohne im Zimmer 205. Leider ist das Zimmer sehr laut, weil es direkt an der Straße liegt. Deshalb kann ich nachts schlecht schlafen.\n\nKönnen Sie mir bitte ein ruhigeres Zimmer geben?\n\nVielen Dank für Ihre Hilfe.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-17",
      title: "Ask about childcare during course",
      tag: "course / childcare",
      taskEnglish:
        "You want to join a course but you have a small child. Ask if there is childcare.",
      modelGerman:
        "Betreff: Kinderbetreuung während des Kurses\n\nSehr geehrte Damen und Herren,\n\nich möchte gern an Ihrem Kurs teilnehmen, aber ich habe ein kleines Kind. Gibt es während des Kurses eine Kinderbetreuung oder können Sie mir eine Möglichkeit empfehlen?\n\nIch freue mich auf Ihre Information.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-18",
      title: "Ask for a confirmation letter",
      tag: "office / document",
      taskEnglish:
        "You need a written confirmation from an office for another application.",
      modelGerman:
        "Betreff: Bitte um Bestätigung\n\nSehr geehrte Damen und Herren,\n\nfür eine andere Bewerbung brauche ich eine schriftliche Bestätigung von Ihrem Amt. Können Sie mir bitte ein Schreiben schicken, in dem steht, dass ich bei Ihnen registriert bin?\n\nVielen Dank für Ihre Unterstützung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-19",
      title: "Complain about bad internet in flat",
      tag: "flat / internet",
      taskEnglish:
        "Your internet connection at home is very bad. Write to the provider.",
      modelGerman:
        "Betreff: Schlechte Internetverbindung\n\nSehr geehrte Damen und Herren,\n\nich habe seit einigen Wochen Probleme mit meiner Internetverbindung. Das Internet ist sehr langsam und manchmal funktioniert es gar nicht. Ich arbeite oft von zu Hause und brauche eine stabile Verbindung.\n\nBitte prüfen Sie die Leitung und teilen Sie mir mit, was Sie tun können.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "a2-20",
      title: "Ask about holiday for your child at school",
      tag: "school / holiday",
      taskEnglish:
        "You want to take your child out of school for a few days. Ask if it is possible.",
      modelGerman:
        "Betreff: Beurlaubung meines Kindes\n\nSehr geehrte Damen und Herren,\n\nwir möchten in den Ferien früher wegfahren und ich möchte mein Kind für zwei Tage vom Unterricht befreien lassen. Ist das möglich? Mein Kind besucht die Klasse 4b.\n\nBitte teilen Sie mir mit, ob ich einen Antrag ausfüllen muss.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
  {
    id: "A2-51",
    title: "Ask for German course details",
    tag: "course / info",
    taskEnglish:
      "You want to join a German course and need full information: time, price, duration, and materials.",
    modelGerman: `Betreff: Informationen zum Deutschkurs A2

Sehr geehrte Damen und Herren,

ich interessiere mich für Ihren Deutschkurs A2. Können Sie mir bitte schreiben, wann der Kurs beginnt und wie lange er dauert? Ich möchte auch wissen, wie viel der Kurs kostet und ob ich Bücher kaufen muss. Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.

Vielen Dank im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-52",
    title: "Change course schedule",
    tag: "course / changes",
    taskEnglish:
      "You study in an evening course but now want to switch to the morning group.",
    modelGerman: `Betreff: Kurswechsel

Sehr geehrte Damen und Herren,

ich besuche zurzeit den Abendkurs, aber die Uhrzeit ist für mich schwierig, weil ich jetzt länger arbeiten muss. Deshalb möchte ich gern in den Kurs am Vormittag wechseln. Können Sie mir bitte sagen, ob dort noch ein Platz frei ist? Ich möchte den Kurs weiter machen, weil er mir wichtig ist.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-53",
    title: "Request bus information",
    tag: "transport / info",
    taskEnglish:
      "You want to travel to another city by bus. Ask timetable, price, and connection.",
    modelGerman: `Betreff: Busverbindung nach Köln

Sehr geehrte Damen und Herren,

ich möchte nächste Woche nach Köln fahren und brauche Informationen. Wann fährt der Bus und wie lange dauert die Fahrt? Ich möchte auch wissen, wie viel ein Ticket kostet. Gibt es eine Rückfahrt am gleichen Tag?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-54",
    title: "Cancel appointment and request new one",
    tag: "appointment / cancel",
    taskEnglish:
      "You have an appointment but must cancel. Ask for a new date.",
    modelGerman: `Betreff: Terminverschiebung

Sehr geehrte Damen und Herren,

ich habe am Freitag einen Termin bei Ihnen, aber ich kann leider nicht kommen, weil ich krank bin. Können wir bitte einen neuen Termin machen? Ich habe nächste Woche am Mittwoch oder Donnerstag Zeit.

Vielen Dank für Ihre Hilfe.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-55",
    title: "Ask about gym membership",
    tag: "fitness / info",
    taskEnglish:
      "Ask about contract duration, trial training, price.",
    modelGerman: `Betreff: Fitnessstudio – Anfrage

Sehr geehrte Damen und Herren,

ich möchte Mitglied in Ihrem Fitnessstudio werden. Können Sie mir bitte sagen, wie viel die Mitgliedschaft kostet und wie lange der Vertrag läuft? Gibt es ein Probetraining? Ich möchte gern mehr Sport machen, weil ich gesund bleiben möchte.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-56",
    title: "Ask school about homework support",
    tag: "school / help",
    taskEnglish:
      "Your child needs help with homework. Ask if there is support or tutoring.",
    modelGerman: `Betreff: Hausaufgabenhilfe für mein Kind

Sehr geehrte Damen und Herren,

mein Sohn hat Schwierigkeiten mit den Hausaufgaben und braucht Unterstützung. Gibt es bei Ihnen eine Hausaufgabenbetreuung oder Nachhilfe? Wenn ja, wann und wie viel kostet das Angebot? Ich möchte, dass er besser lernen kann.

Ich freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-57",
    title: "Ask landlord for repair",
    tag: "housing / repair",
    taskEnglish:
      "Something in your apartment is broken. Ask for repairs.",
    modelGerman: `Betreff: Reparatur in der Wohnung

Sehr geehrter Herr / sehr geehrte Frau …,

in meiner Wohnung funktioniert die Heizung nicht richtig. Es ist jetzt kalt und ich brauche dringend eine Reparatur. Können Sie bitte einen Techniker schicken? Ich bin meistens am Nachmittag zu Hause.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-58",
    title: "Ask library about lost card",
    tag: "library / lost",
    taskEnglish: "You lost your library card. Ask what to do.",
    modelGerman: `Betreff: Bibliotheksausweis verloren

Sehr geehrte Damen und Herren,

ich habe meinen Bibliotheksausweis verloren und weiß nicht, was ich machen soll. Können Sie mir bitte sagen, ob ich einen neuen Ausweis bekommen kann und was das kostet? Ich brauche den Ausweis, weil ich oft Bücher ausleihe.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-59",
    title: "RSVP to invitation politely",
    tag: "invitation / accept",
    taskEnglish:
      "Accept an invitation to a dinner and ask details.",
    modelGerman: `Betreff: Einladung zum Abendessen

Liebe Anna,

vielen Dank für deine Einladung am Samstag. Ich komme sehr gern. Um wie viel Uhr soll ich da sein? Soll ich etwas mitbringen? Ich freue mich, weil wir uns lange nicht gesehen haben.

Viele Grüße
…`
  },
  {
    id: "A2-60",
    title: "Decline invitation politely",
    tag: "invitation / decline",
    taskEnglish:
      "Decline an invitation and give a reason.",
    modelGerman: `Betreff: Deine Einladung

Lieber Max,

vielen Dank für deine Einladung zur Party. Leider kann ich nicht kommen, weil meine Eltern zu Besuch sind. Es tut mir leid. Vielleicht können wir uns nächste Woche treffen. Das würde mich freuen.

Viele Grüße
…`
  },
  {
    id: "A2-61",
    title: "Ask café about student discount",
    tag: "shopping / info",
    taskEnglish: "Ask if there is student discount and Wi-Fi.",
    modelGerman: `Betreff: Studentenrabatt

Sehr geehrte Damen und Herren,

ich habe gesehen, dass viele Studenten in Ihrem Café sitzen. Gibt es bei Ihnen einen Studentenrabatt? Ich möchte auch wissen, ob Sie kostenloses WLAN anbieten, weil ich dort lernen möchte.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-62",
    title: "Request refund",
    tag: "complaint / refund",
    taskEnglish: "You bought something that does not work.",
    modelGerman: `Betreff: Rückerstattung

Sehr geehrte Damen und Herren,

ich habe letzte Woche bei Ihnen Kopfhörer gekauft, aber sie funktionieren nicht. Ich habe sie schon zweimal ausprobiert. Ich möchte sie zurückgeben und mein Geld zurückbekommen. Können Sie mir bitte helfen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-63",
    title: "Ask colleague to exchange work shift",
    tag: "work / schedule",
    taskEnglish: "Ask politely to swap work shift.",
    modelGerman: `Betreff: Diensttausch

Hallo Julia,

ich habe am Freitag Spätdienst, aber ich habe einen Arzttermin. Kannst du mit mir tauschen und meinen Dienst übernehmen? Ich könnte dafür am Samstag deinen Dienst machen.

Sag mir bitte Bescheid.

Viele Grüße
…`
  },
  {
    id: "A2-64",
    title: "Ask about babysitter availability",
    tag: "family / childcare",
    taskEnglish: "Ask offer, price and availability.",
    modelGerman: `Betreff: Babysitter gesucht

Sehr geehrte Damen und Herren,

ich suche eine Betreuung für mein Kind. Haben Sie freie Plätze? Ich möchte wissen, wie viel eine Stunde kostet und ob die Betreuung auch am Wochenende möglich ist. Ich brauche Unterstützung, weil ich arbeiten muss.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-65",
    title: "Ask doctor for medical certificate",
    tag: "health / document",
    taskEnglish:
      "You missed class because you were sick. Ask for a certificate.",
    modelGerman: `Betreff: Ärztliche Bescheinigung

Sehr geehrte Damen und Herren,

ich war letzte Woche krank und konnte nicht zum Kurs kommen. Können Sie mir bitte eine ärztliche Bescheinigung ausstellen? Mein Lehrer braucht das Dokument.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-66",
    title: "Ask office about forms",
    tag: "office / documents",
    taskEnglish:
      "You need documents for registration. Ask which ones.",
    modelGerman: `Betreff: Dokumente für Anmeldung

Sehr geehrte Damen und Herren,

ich möchte mich bei Ihnen anmelden. Welche Dokumente brauche ich dafür? Muss ich vorher einen Termin machen oder kann ich einfach kommen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-67",
    title: "Ask about children’s course",
    tag: "school / info",
    taskEnglish:
      "Ask if your child can join a music or sports course.",
    modelGerman: `Betreff: Kurs für Kinder

Sehr geehrte Damen und Herren,

ich habe gesehen, dass Sie einen Musik- oder Sportkurs für Kinder anbieten. Können Sie mir bitte sagen, ab welchem Alter der Kurs ist? Wie oft findet der Kurs statt und was kostet er?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-68",
    title: "Ask travel agency for offer",
    tag: "travel / booking",
    taskEnglish: "Ask price, hotel and date.",
    modelGerman: `Betreff: Urlaubsangebot

Sehr geehrte Damen und Herren,

ich möchte im Sommer in den Urlaub fahren und brauche ein Angebot. Können Sie mir bitte schreiben, welche Hotels Sie empfehlen und wie viel eine Woche kostet? Ich möchte ans Meer fahren, weil ich dort entspannen kann.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-69",
    title: "Ask school for meeting",
    tag: "school / meeting",
    taskEnglish: "You want a meeting with a teacher.",
    modelGerman: `Betreff: Termin mit Lehrer

Sehr geehrte Frau / sehr geehrter Herr …,

ich möchte gern mit Ihnen über die Leistung meines Kindes sprechen. Haben Sie nächste Woche Zeit für ein Gespräch? Ich bevorzuge den Nachmittag, weil ich am Vormittag arbeite.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-70",
    title: "Request course certificate again",
    tag: "course / document",
    taskEnglish:
      "You lost your certificate and need a new copy.",
    modelGerman: `Betreff: Neues Zertifikat

Sehr geehrte Damen und Herren,

ich habe mein Kurszertifikat verloren und brauche ein neues. Können Sie mir bitte ein neues Dokument ausstellen? Muss ich dafür bezahlen?

Vielen Dank im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-71",
    title: "Ask roommate to reduce noise",
    tag: "housing / neighbour",
    taskEnglish: "Ask politely to be quieter.",
    modelGerman: `Betreff: Bitte um Ruhe

Hallo,

ich möchte dich freundlich bitten, abends leiser zu sein. Ich muss früh aufstehen und brauche Schlaf. Ich hoffe, dass wir eine gute Lösung finden.

Vielen Dank.

Viele Grüße
…`
  },
  {
    id: "A2-72",
    title: "Ask for work confirmation",
    tag: "work / document",
    taskEnglish: "You need a document proving employment.",
    modelGerman: `Betreff: Arbeitsbestätigung

Sehr geehrte Damen und Herren,

ich brauche eine Arbeitsbestätigung für meine Bewerbung. Können Sie mir bitte das Dokument ausstellen? Ich benötige es diese Woche, weil die Frist bald endet.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-73",
    title: "Ask friend about weekend plan",
    tag: "friends / plan",
    taskEnglish: "Informal message about plan.",
    modelGerman: `Betreff: Wochenende

Hallo Maria,

wie geht es dir? Hast du dieses Wochenende Zeit? Ich möchte einen Ausflug machen. Vielleicht können wir zusammen fahren. Sag mir bitte Bescheid.

Liebe Grüße
…`
  },
  {
    id: "A2-74",
    title: "Ask internet provider about speed",
    tag: "service / inquiry",
    taskEnglish: "Internet is slow, ask why.",
    modelGerman: `Betreff: Internetverbindung

Sehr geehrte Damen und Herren,

mein Internet ist seit zwei Wochen sehr langsam. Können Sie bitte prüfen, ob es ein Problem gibt? Ich brauche schnelles Internet, weil ich zu Hause arbeite.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-75",
    title: "Order food for event",
    tag: "event / food",
    taskEnglish: "You need catering. Ask options.",
    modelGerman: `Betreff: Catering für Veranstaltung

Sehr geehrte Damen und Herren,

ich plane eine kleine Feier und brauche Essen für etwa 20 Personen. Welche Angebote haben Sie? Können Sie vegetarische Gerichte machen? Bitte schicken Sie mir Preise.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-76",
    title: "Ask teacher about exam topics",
    tag: "school / exam",
    taskEnglish: "Ask what to study for the test.",
    modelGerman: `Betreff: Prüfungsthemen

Hallo Frau / Herr …,

ich möchte wissen, welche Themen in der Prüfung wichtig sind. Können Sie mir bitte sagen, was ich lernen soll? Ich möchte gut vorbereitet sein.

Vielen Dank.

Viele Grüße
…`
  },
  {
    id: "A2-77",
    title: "Ask doctor about allergy test",
    tag: "health / appointment",
    taskEnglish:
      "You need allergy test. Ask cost and appointment.",
    modelGerman: `Betreff: Allergietest

Sehr geehrte Damen und Herren,

ich möchte einen Allergietest machen. Können Sie mir bitte sagen, wie viel der Test kostet und wann ich einen Termin bekommen kann? Ich habe oft Beschwerden und möchte wissen, warum.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-78",
    title: "Ask workplace about vacation",
    tag: "work / holiday",
    taskEnglish: "Ask if you can take vacation.",
    modelGerman: `Betreff: Urlaub

Sehr geehrte Frau / sehr geehrter Herr …,

ich möchte im Juli Urlaub nehmen. Ist das möglich? Ich brauche die Zeit, weil meine Familie mich besuchen möchte. Bitte sagen Sie mir, ob der Urlaub genehmigt werden kann.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-79",
    title: "Ask about payment options",
    tag: "shopping / info",
    taskEnglish:
      "You want to know if card payment is possible.",
    modelGerman: `Betreff: Bezahlung

Sehr geehrte Damen und Herren,

ich möchte bei Ihnen einkaufen. Kann ich mit Karte bezahlen oder nur mit Bargeld? Ich habe keine große Summe bar dabei.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-80",
    title: "Book hotel room with view",
    tag: "travel / booking",
    taskEnglish: "Ask special request.",
    modelGerman: `Betreff: Zimmerbuchung

Sehr geehrte Damen und Herren,

ich möchte ein Doppelzimmer für zwei Nächte reservieren. Haben Sie ein Zimmer mit Balkon oder Blick auf das Meer? Wie viel kostet das? Ich reise nächste Woche.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-81",
    title: "Ask for volunteer work",
    tag: "social / volunteer",
    taskEnglish: "Ask schedule and tasks.",
    modelGerman: `Betreff: Ehrenamt

Sehr geehrte Damen und Herren,

ich möchte gern ehrenamtlich arbeiten. Welche Aufgaben gibt es bei Ihnen und wie viele Stunden pro Woche muss ich arbeiten? Ich möchte helfen, weil mir soziale Arbeit wichtig ist.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-82",
    title: "Ask student office about scholarship",
    tag: "education / funding",
    taskEnglish: "Ask requirements.",
    modelGerman: `Betreff: Stipendium

Sehr geehrte Damen und Herren,

ich habe gehört, dass es ein Stipendium gibt. Können Sie mir bitte sagen, welche Voraussetzungen ich erfüllen muss und wie ich mich bewerben kann? Ich möchte weiter lernen, aber das Geld ist ein Problem.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-83",
    title: "Request payment extension",
    tag: "finance / request",
    taskEnglish:
      "You cannot pay now; ask new deadline.",
    modelGerman: `Betreff: Zahlungsfrist

Sehr geehrte Damen und Herren,

ich kann die Rechnung im Moment nicht bezahlen, weil mein Gehalt zu spät kommt. Könnten Sie mir bitte eine längere Zahlungsfrist geben? Ich kann den Betrag nächste Woche überweisen.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-84",
    title: "Ask about return policy",
    tag: "shopping / info",
    taskEnglish: "You want to exchange an item.",
    modelGerman: `Betreff: Umtausch

Sehr geehrte Damen und Herren,

ich habe bei Ihnen eine Jacke gekauft, aber sie ist zu klein. Kann ich die Jacke umtauschen? Brauche ich den Kassenbon? Ich möchte die richtige Größe kaufen.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-85",
    title: "Ask school about exam result date",
    tag: "school / info",
    taskEnglish: "Ask when results are ready.",
    modelGerman: `Betreff: Prüfungsergebnis

Sehr geehrte Damen und Herren,

ich habe letzte Woche die Prüfung gemacht. Können Sie mir bitte sagen, wann die Ergebnisse fertig sind? Ich bin sehr gespannt und ein bisschen nervös.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-86",
    title: "Ask about cultural event",
    tag: "event / info",
    taskEnglish: "Ask date, ticket, program.",
    modelGerman: `Betreff: Kulturveranstaltung

Sehr geehrte Damen und Herren,

ich habe gesehen, dass Sie eine Veranstaltung zum Thema Musik anbieten. Wann findet sie statt und wie viel kostet ein Ticket? Gibt es ein Programm oder einen Flyer zum Lesen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-87",
    title: "Ask about private teacher",
    tag: "education / tutoring",
    taskEnglish: "Ask frequency and cost.",
    modelGerman: `Betreff: Privatunterricht

Sehr geehrte Damen und Herren,

ich möchte privaten Deutschunterricht nehmen. Haben Sie freie Plätze und wie viel kostet eine Stunde? Wie oft ist der Unterricht? Ich möchte schnell lernen.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-88",
    title: "Message to friend about moving",
    tag: "personal / moving",
    taskEnglish: "Inform friend and invite them.",
    modelGerman: `Betreff: Neue Wohnung

Hallo Sofia,

ich habe eine neue Wohnung gefunden! Sie ist größer und hat einen Balkon. Du musst unbedingt vorbei kommen. Nächste Woche habe ich Zeit.

Liebe Grüße
…`
  },
  {
    id: "A2-89",
    title: "Ask dog trainer about course",
    tag: "pet / training",
    taskEnglish: "Ask schedule and rules.",
    modelGerman: `Betreff: Hundetraining

Sehr geehrte Damen und Herren,

ich habe einen jungen Hund und möchte einen Kurs besuchen. Wann findet der Kurs statt und welche Regeln gibt es? Ich möchte meinen Hund gut trainieren.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-90",
    title: "Ask workplace for training opportunity",
    tag: "work / training",
    taskEnglish: "Ask availability and cost.",
    modelGerman: `Betreff: Weiterbildung

Sehr geehrte Frau / sehr geehrter Herr …,

ich möchte gern eine Weiterbildung machen. Gibt es Angebote in unserer Firma? Wenn ja, wie kann ich mich anmelden und wer bezahlt die Kosten?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-91",
    title: "Ask rental company about bicycle",
    tag: "rental / info",
    taskEnglish: "Ask price and deposit.",
    modelGerman: `Betreff: Fahrradverleih

Sehr geehrte Damen und Herren,

ich möchte ein Fahrrad mieten. Wie viel kostet das pro Tag und muss ich eine Kaution bezahlen? Ich brauche das Fahrrad am Wochenende.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-92",
    title: "Ask supermarket about delivery service",
    tag: "shopping / delivery",
    taskEnglish: "Ask availability.",
    modelGerman: `Betreff: Lieferservice

Sehr geehrte Damen und Herren,

ich möchte bei Ihnen einkaufen. Haben Sie einen Lieferservice? Wenn ja, wie viel kostet er und wann liefern Sie? Ich habe keinen Transport.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-93",
    title: "Ask dentist for emergency appointment",
    tag: "health / urgent",
    taskEnglish: "Tooth pain.",
    modelGerman: `Betreff: Notfalltermin beim Zahnarzt

Sehr geehrte Damen und Herren,

ich habe starke Zahnschmerzen und brauche dringend einen Termin. Haben Sie heute oder morgen Zeit? Ich hoffe auf eine schnelle Antwort.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-94",
    title: "Ask friend to help move",
    tag: "personal / help",
    taskEnglish: "Ask for help and offer food.",
    modelGerman: `Betreff: Umzug

Hallo Ben,

ich ziehe nächste Woche um und brauche Hilfe. Kannst du kommen? Ich gebe Pizza und Kaffee aus. Sag mir bitte Bescheid.

Danke!

…`
  },
  {
    id: "A2-95",
    title: "Ask daycare about opening hours",
    tag: "childcare / info",
    taskEnglish: "Ask schedule.",
    modelGerman: `Betreff: Öffnungszeiten Kita

Sehr geehrte Damen und Herren,

ich suche eine Kita für mein Kind. Können Sie mir bitte Ihre Öffnungszeiten schicken? Ist die Kita auch in den Ferien offen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-96",
    title: "Ask hotel about accessibility",
    tag: "travel / disability",
    taskEnglish: "Question about elevator.",
    modelGerman: `Betreff: Barrierefreiheit im Hotel

Sehr geehrte Damen und Herren,

ich möchte ein Zimmer bei Ihnen buchen. Gibt es im Hotel einen Aufzug? Ich reise mit einer Person, die nicht gut laufen kann.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-97",
    title: "Ask workplace for uniform",
    tag: "work / equipment",
    taskEnglish: "Request uniform.",
    modelGerman: `Betreff: Arbeitskleidung

Sehr geehrte Damen und Herren,

ich habe letzte Woche in der Firma begonnen. Ich brauche Arbeitskleidung. Können Sie mir bitte sagen, wo ich sie bekomme und was ich bestellen muss?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-98",
    title: "Ask bank about opening account",
    tag: "finance / info",
    taskEnglish: "Ask requirements.",
    modelGerman: `Betreff: Kontoeröffnung

Sehr geehrte Damen und Herren,

ich möchte ein Bankkonto eröffnen. Welche Dokumente brauche ich und wie lange dauert die Eröffnung? Gibt es Gebühren für das Konto?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "A2-99",
    title: "Ask about language tandem",
    tag: "language / practice",
    taskEnglish: "Ask meeting schedule.",
    modelGerman: `Betreff: Sprachtandem

Hallo,

ich suche jemanden, mit dem ich Deutsch üben kann. Hast du Zeit für ein Treffen einmal pro Woche? Wir können Deutsch und Englisch sprechen.

Viele Grüße
…`
  },
  {
    id: "A2-100",
    title: "Ask company about internship",
    tag: "work / internship",
    taskEnglish: "Ask requirements.",
    modelGerman: `Betreff: Praktikum

Sehr geehrte Damen und Herren,

ich suche ein Praktikum und habe Interesse an Ihrer Firma. Welche Voraussetzungen brauche ich und wie lange dauert das Praktikum? Ich möchte Berufserfahrung sammeln.

Vielen Dank.

Mit freundlichen Grüßen
…`
  }
];
writingData.B1 = [
  {
      id: "b1-1",
      title: "Formal request for course change",
      tag: "course / change",
      taskEnglish:
        "You are in a B1 course in the evening but now you have a new job. You want to move to a morning course. Explain the situation and ask politely.",
      modelGerman:
        "Betreff: Bitte um Wechsel in den Vormittagskurs\n\nSehr geehrte Damen und Herren,\n\nich besuche zurzeit Ihren Deutschkurs B1 am Abend. Vor kurzem habe ich eine neue Arbeit begonnen und muss jetzt jeden Tag bis spät abends arbeiten. Aus diesem Grund ist es für mich schwierig, weiterhin am Abendkurs teilzunehmen.\n\nIch möchte Sie daher freundlich bitten, mich in einen Vormittagskurs zu wechseln, wenn dort ein Platz frei ist. Es wäre für mich sehr hilfreich, weil ich Deutsch für meine Arbeit brauche.\n\nIch danke Ihnen im Voraus für Ihre Unterstützung und freue mich auf Ihre Rückmeldung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-2",
      title: "Complaint about a language course",
      tag: "course / complaint",
      taskEnglish:
        "You are not satisfied with your language course (for example: too many students, teacher often late). Write a formal complaint.",
      modelGerman:
        "Betreff: Beschwerde über den Deutschkurs B1\n\nSehr geehrte Damen und Herren,\n\nich nehme seit vier Wochen an Ihrem Deutschkurs B1 teil. Leider bin ich mit dem Kurs nicht ganz zufrieden. In der Gruppe sind über zwanzig Teilnehmer, sodass ich wenig Gelegenheit habe zu sprechen. Außerdem kommt die Lehrkraft häufig zu spät, weshalb der Unterricht oft kürzer ist.\n\nIch finde das sehr schade, weil ich gern aktiv lernen und meine Sprachkenntnisse verbessern möchte. Ich bitte Sie daher, die Situation zu prüfen und nach einer Lösung zu suchen, zum Beispiel eine kleinere Gruppe zu bilden.\n\nVielen Dank für Ihre Aufmerksamkeit. Ich freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-3",
      title: "Ask for flexible working hours",
      tag: "work / request",
      taskEnglish:
        "You work part-time and want more flexible working hours. Explain why and what you suggest.",
      modelGerman:
        "Betreff: Anfrage zu flexiblen Arbeitszeiten\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich arbeite seit sechs Monaten Teilzeit in Ihrem Unternehmen und bin mit meiner Tätigkeit sehr zufrieden. Allerdings habe ich zurzeit ein Problem mit meinen Arbeitszeiten, weil ich am Nachmittag einen Deutschkurs besuche und mich auch um meine Familie kümmern muss.\n\nDeshalb möchte ich Sie höflich fragen, ob es möglich ist, meine Arbeitszeiten etwas flexibler zu gestalten. Ich könnte zum Beispiel an einigen Tagen früher beginnen und dafür früher gehen. So könnte ich meine Arbeit, den Kurs und meine Familie besser kombinieren.\n\nIch hoffe, dass wir gemeinsam eine gute Lösung finden können und bedanke mich im Voraus für Ihre Rückmeldung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-4",
      title: "Explain a problem with your landlord",
      tag: "flat / problem",
      taskEnglish:
        "You have already spoken with your landlord about a problem (for example, mould or heating), but nothing changed. Now you write a formal letter to the house management.",
      modelGerman:
        "Betreff: Erneute Bitte um Reparatur in der Wohnung\n\nSehr geehrte Damen und Herren,\n\nich wohne seit einem Jahr in Ihrer Wohnung in der Musterstraße 5. Bereits vor zwei Monaten habe ich meinen Vermieter darüber informiert, dass es im Schlafzimmer Schimmel an den Wänden gibt. Leider wurde das Problem bis heute nicht behoben.\n\nDer Schimmel wird immer größer und ich mache mir Sorgen um meine Gesundheit. Daher bitte ich Sie dringend, einen Termin für eine Besichtigung und Reparatur zu vereinbaren. Ich bin bereit, tagsüber einen Termin zu ermöglichen.\n\nIch hoffe auf eine schnelle Lösung und danke Ihnen für Ihre Unterstützung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-5",
      title: "Apply for a part-time job",
      tag: "job / application",
      taskEnglish:
        "You saw an advertisement for a part-time job in a café. Write an email and introduce yourself, explain your experience and why you are interested.",
      modelGerman:
        "Betreff: Bewerbung als Aushilfe im Café\n\nSehr geehrte Damen und Herren,\n\nmit großem Interesse habe ich Ihre Anzeige für eine Aushilfsstelle in Ihrem Café gelesen. Gern möchte ich mich hiermit um diese Stelle bewerben. Ich bin 28 Jahre alt, komme aus Indien und lebe seit einem Jahr in Deutschland.\n\nIn meiner Heimat habe ich bereits in einem Restaurant gearbeitet und habe Erfahrung im Service. Ich bin freundlich, zuverlässig und arbeite gern mit Menschen zusammen. Außerdem lerne ich zurzeit Deutsch auf dem Niveau B1 und möchte meine Sprachkenntnisse im Alltag verbessern.\n\nIch würde mich sehr freuen, wenn ich die Möglichkeit für ein persönliches Gespräch bekomme.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-6",
      title: "Explain why you cannot attend a seminar",
      tag: "course / excuse",
      taskEnglish:
        "You registered for a one-day seminar but you cannot attend. Explain the reason and ask for another date or solution.",
      modelGerman:
        "Betreff: Absage des Seminars und Bitte um neuen Termin\n\nSehr geehrte Damen und Herren,\n\nfür den 15. Juni habe ich mich zu Ihrem Seminar „Kommunikation im Beruf“ angemeldet. Leider kann ich an diesem Tag nicht teilnehmen, weil ein wichtiger Termin in meiner Firma dazwischen gekommen ist.\n\nIch finde das Thema sehr interessant und möchte das Seminar trotzdem besuchen. Gibt es einen neuen Termin oder ein ähnliches Angebot, an dem ich teilnehmen kann? Oder ist es möglich, sich online Unterlagen anzusehen?\n\nIch freue mich auf Ihre Rückmeldung und danke Ihnen im Voraus.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-7",
      title: "Complain about a damaged product",
      tag: "online order / complaint",
      taskEnglish:
        "You bought a product online, but it arrived damaged. Describe the situation and say what you want.",
      modelGerman:
        "Betreff: Reklamation wegen beschädigter Ware\n\nSehr geehrte Damen und Herren,\n\nam 3. Mai habe ich in Ihrem Online-Shop ein Küchengerät bestellt. Das Paket ist gestern angekommen, aber das Gerät war beschädigt. Das Gehäuse hat einen großen Riss und das Gerät funktioniert nicht richtig.\n\nIch bitte Sie um einen Austausch des Produkts oder um eine Rückerstattung des Kaufpreises. Im Anhang finden Sie Fotos von der beschädigten Ware.\n\nIch hoffe auf eine schnelle Antwort und bedanke mich für Ihre Mühe.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-8",
      title: "Ask for information about a further education course",
      tag: "education / info",
      taskEnglish:
        "You are interested in a further education course related to your profession. Ask about requirements, costs and schedule.",
      modelGerman:
        "Betreff: Anfrage zu Ihrer Fortbildung\n\nSehr geehrte Damen und Herren,\n\nich habe auf Ihrer Webseite Informationen zu Ihrer Fortbildung im Bereich „Gesundheitsmanagement“ gelesen und interessiere mich sehr dafür. Könnten Sie mir bitte mitteilen, welche Voraussetzungen ich für diesen Kurs erfüllen muss und wie hoch die Teilnahmegebühr ist?\n\nAußerdem möchte ich gern wissen, an welchen Tagen der Unterricht stattfindet und ob die Teilnahme berufsbegleitend möglich ist.\n\nVielen Dank im Voraus für Ihre Informationen.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-9",
      title: "Describe a problem at work and suggest solutions",
      tag: "work / problem",
      taskEnglish:
        "You have a problem in your team (for example, bad communication or unclear tasks). Write to your boss, describe the problem and suggest solutions.",
      modelGerman:
        "Betreff: Verbesserung der Zusammenarbeit im Team\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich möchte Ihnen kurz von einem Problem in unserem Team berichten. In letzter Zeit gibt es immer wieder Missverständnisse, weil die Aufgaben nicht klar verteilt sind. Dadurch entstehen Fehler und manche Kollegen sind unzufrieden.\n\nIch denke, es wäre hilfreich, wenn wir in einer Teamsitzung die Aufgaben genauer besprechen und feste Verantwortlichkeiten festlegen. Außerdem könnten wir regelmäßige kurze Besprechungen einführen, damit jeder weiß, was zu tun ist.\n\nIch hoffe, Sie finden meinen Vorschlag sinnvoll und freue mich über eine Rückmeldung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-10",
      title: "Ask for help with childcare and work",
      tag: "family / work",
      taskEnglish:
        "You have a small child and your working time is difficult to manage. Write to your boss and ask for support.",
      modelGerman:
        "Betreff: Bitte um Unterstützung bei der Arbeitszeit\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich arbeite sehr gern in Ihrem Unternehmen, aber im Moment fällt es mir schwer, Arbeit und Familie zu verbinden. Mein Kind ist noch klein und ich muss es morgens in die Kita bringen und am Nachmittag wieder abholen.\n\nIch möchte Sie deshalb höflich bitten, zu prüfen, ob ich meine Arbeitszeit etwas flexibler gestalten kann, zum Beispiel mit Gleitzeit oder einem Homeoffice-Tag pro Woche. So könnte ich meine Aufgaben weiterhin zuverlässig erfüllen.\n\nIch würde mich sehr über eine positive Rückmeldung freuen.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-11",
      title: "Ask for information about moving to another branch",
      tag: "work / transfer",
      taskEnglish:
        "You want to move to another branch of your company in another city. Ask HR for information and explain your reasons.",
      modelGerman:
        "Betreff: Anfrage zum Wechsel in eine andere Filiale\n\nSehr geehrte Damen und Herren,\n\nich arbeite seit zwei Jahren in der Filiale München und bin grundsätzlich sehr zufrieden. Da meine Familie nach Hamburg umzieht, möchte ich gern wissen, ob es möglich ist, in eine Hamburger Filiale zu wechseln.\n\nKönnten Sie mir bitte mitteilen, welche Voraussetzungen dafür notwendig sind und ob es dort aktuell freie Stellen gibt? Ich würde meine Arbeit gern im Unternehmen fortsetzen.\n\nVielen Dank für Ihre Unterstützung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-12",
      title: "Explain why you want to cancel a contract",
      tag: "contract / cancel",
      taskEnglish:
        "You want to cancel a contract (for example, internet or mobile) because you are not satisfied. Explain your reasons.",
      modelGerman:
        "Betreff: Kündigung meines Vertrages\n\nSehr geehrte Damen und Herren,\n\nhiermit kündige ich meinen Internetvertrag fristgerecht zum nächstmöglichen Zeitpunkt. In den letzten Monaten gab es häufig Störungen, und die versprochene Geschwindigkeit wurde oft nicht erreicht. Trotz mehrerer Anrufe hat sich die Situation nicht dauerhaft verbessert.\n\nBitte schicken Sie mir eine schriftliche Bestätigung der Kündigung sowie das genaue Vertragsende.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-13",
      title: "Write a feedback email after a course",
      tag: "course / feedback",
      taskEnglish:
        "You finished a course and want to give feedback (positive and one suggestion).",
      modelGerman:
        "Betreff: Feedback zum Kurs „Deutsch im Beruf“\n\nSehr geehrte Damen und Herren,\n\nich habe letzte Woche Ihren Kurs „Deutsch im Beruf“ abgeschlossen und möchte Ihnen gern ein kurzes Feedback geben. Besonders gut haben mir die vielen Sprechübungen und die praxisnahen Rollenspiele gefallen. Dadurch konnte ich mich im Beruf sicherer ausdrücken.\n\nEin Vorschlag: Es wäre hilfreich, wenn wir mehr schriftliche Übungen zu E-Mails im Büro machen könnten.\n\nVielen Dank für den interessanten Kurs.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-14",
      title: "Explain why you are changing your flat",
      tag: "flat / move",
      taskEnglish:
        "You are moving to another flat. Inform your landlord and explain why.",
      modelGerman:
        "Betreff: Kündigung der Wohnung\n\nSehr geehrter Herr / sehr geehrte Frau …,\n\nhiermit kündige ich die Wohnung in der Musterstraße 10 fristgerecht zum 30. September. Der Grund für meinen Auszug ist, dass ich eine neue Arbeitsstelle in einer anderen Stadt gefunden habe und deshalb umziehen muss.\n\nIch bedanke mich für die bisher gute Zusammenarbeit und werde die Wohnung am Ende der Mietzeit sauber übergeben.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-15",
      title: "Explain a problem during a trip",
      tag: "travel / complaint",
      taskEnglish:
        "During a trip with a travel agency there were problems (for example, hotel, bus, guide). You complain by email.",
      modelGerman:
        "Betreff: Beschwerde über die Reise nach Prag\n\nSehr geehrte Damen und Herren,\n\nich habe bei Ihnen eine Reise nach Prag gebucht. Leider gab es während der Reise mehrere Probleme. Das Hotel war nicht wie beschrieben, die Zimmer waren alt und nicht sehr sauber. Außerdem war der Busfahrer oft unpünktlich, sodass wir einige Programmpunkte verpasst haben.\n\nIch bin deshalb enttäuscht, weil ich eine bessere Organisation erwartet habe. Ich bitte Sie um eine teilweise Rückerstattung des Preises oder ein anderes Angebot als Entschädigung.\n\nIch hoffe auf eine faire Lösung und freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-16",
      title: "Ask school about support for your child",
      tag: "school / support",
      taskEnglish:
        "Your child has difficulties in school. Write to the teacher and ask for a meeting.",
      modelGerman:
        "Betreff: Bitte um Gesprächstermin wegen meines Kindes\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich mache mir Sorgen um die Leistungen meines Kindes in Ihrem Unterricht. In den letzten Monaten sind die Noten schlechter geworden, und zu Hause ist es schwierig, die Hausaufgaben allein zu erklären.\n\nIch möchte gern mit Ihnen über mögliche Unterstützung sprechen. Können wir einen Termin für ein Gespräch vereinbaren, zum Beispiel nächste Woche am Nachmittag?\n\nIch danke Ihnen im Voraus.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-17",
      title: "Request for information about volunteer work",
      tag: "social / volunteer",
      taskEnglish:
        "You want to do some volunteer work. Ask an organisation about tasks and time requirements.",
      modelGerman:
        "Betreff: Anfrage zu ehrenamtlicher Mitarbeit\n\nSehr geehrte Damen und Herren,\n\nich interessiere mich für eine ehrenamtliche Tätigkeit in Ihrer Organisation. Ich arbeite zurzeit Teilzeit und habe an einigen Nachmittagen und am Wochenende Zeit.\n\nKönnten Sie mir bitte mitteilen, in welchen Bereichen Sie Unterstützung brauchen und wie viele Stunden pro Woche ungefähr notwendig sind? Ich möchte gern etwas Sinnvolles tun und neue Erfahrungen sammeln.\n\nIch freue mich auf Ihre Antwort.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-18",
      title: "Explain why you want to change your course level",
      tag: "course / level",
      taskEnglish:
        "You feel your course level is too easy or too difficult. Write to the school and explain.",
      modelGerman:
        "Betreff: Bitte um Wechsel in einen anderen Kurs\n\nSehr geehrte Damen und Herren,\n\nich nehme zurzeit am Deutschkurs B1 teil. Nach einigen Wochen habe ich das Gefühl, dass der Kurs für mich zu leicht ist. Viele Themen kenne ich schon aus früheren Kursen.\n\nIch würde daher gern in einen Kurs auf dem Niveau B2 wechseln, wenn es einen freien Platz gibt. Ich möchte meine Deutschkenntnisse weiter verbessern und neue Herausforderungen haben.\n\nVielen Dank für Ihre Prüfung und eine kurze Rückmeldung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b1-19",
      title: "Ask for information about renting a room",
      tag: "flat / renting",
      taskEnglish:
        "You saw an advertisement for a room in a shared flat. Ask for information and introduce yourself.",
      modelGerman:
        "Betreff: Anfrage zum WG-Zimmer\n\nHallo,\n\nich habe Ihre Anzeige für ein WG-Zimmer gelesen und interessiere mich dafür. Ich bin 30 Jahre alt, komme aus Indien und arbeite als Apotheker. Ich bin ruhig, ordentlich und koche gern.\n\nKönnen Sie mir bitte sagen, ab wann das Zimmer frei ist, wie hoch die Miete ist und wie viele Personen in der Wohnung wohnen? Ich würde mich freuen, wenn wir einen Besichtigungstermin vereinbaren könnten.\n\nViele Grüße\nIhr/e …"
    },
    {
      id: "b1-20",
      title: "Explain reason for late registration",
      tag: "course / registration",
      taskEnglish:
        "You want to register for a course but the official deadline is over. Explain why you are late.",
      modelGerman:
        "Betreff: Späte Anmeldung zum Kurs\n\nSehr geehrte Damen und Herren,\n\nich habe erst gestern von Ihrem Kurs „Deutsch im Beruf“ erfahren und möchte mich gern anmelden. Leider habe ich gesehen, dass die Anmeldefrist schon vorbei ist.\n\nDer Grund für meine späte Anmeldung ist, dass ich gerade erst nach Deutschland gekommen bin und noch nicht alle Informationen kannte. Ich hoffe, dass es trotzdem möglich ist, am Kurs teilzunehmen.\n\nVielen Dank für Ihre Rückmeldung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
  {
    id: "B1-21",
    title: "Complaint about delayed delivery",
    tag: "complaint / delivery",
    taskEnglish:
      "You ordered something online, but it arrived very late. Write a formal complaint including expectations.",
    modelGerman: `Betreff: Beschwerde wegen verspäteter Lieferung

Sehr geehrte Damen und Herren,

ich habe am 3. März einen Laptop in Ihrem Online-Shop bestellt. Die Lieferzeit sollte laut Beschreibung drei Tage dauern. Leider habe ich die Lieferung erst nach zwölf Tagen erhalten. Das war sehr ärgerlich, weil ich den Laptop dringend für meine Arbeit brauchte.

Ich bitte Sie um eine Entschuldigung und um eine teilweise Rückerstattung oder einen Gutschein. Andernfalls werde ich keine weiteren Bestellungen bei Ihnen machen.

Ich hoffe auf eine schnelle Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-22",
    title: "Formal request for information",
    tag: "official / request",
    taskEnglish:
      "You need clear information about a certificate process.",
    modelGerman: `Betreff: Anfrage zum Zertifikatsprozess

Sehr geehrte Damen und Herren,

ich habe Ihre Webseite gelesen, aber einige Informationen fehlen. Ich möchte wissen, welche Unterlagen ich für das Zertifikat einreichen muss und wie lange die Bearbeitung dauert. Außerdem interessiert mich, ob eine persönliche Abgabe notwendig ist oder ob ich die Dokumente per Post schicken kann.

Ich danke Ihnen im Voraus für Ihre Unterstützung und freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-23",
    title: "Apology letter with explanation",
    tag: "apology / personal",
    taskEnglish:
      "You missed an important meeting and must apologize.",
    modelGerman: `Betreff: Entschuldigung wegen des verpassten Termins

Liebe Frau / lieber Herr …,

ich möchte mich herzlich dafür entschuldigen, dass ich den Termin gestern verpasst habe. Ich hatte einen unerwarteten Notfall und konnte Sie nicht rechtzeitig informieren. Das war keine Absicht, und ich hoffe, Sie können meine Situation verstehen.

Können wir bitte einen neuen Termin vereinbaren? Ich bin nächste Woche flexibel und kann mich nach Ihrer Zeit richten.

Noch einmal entschuldige ich mich für die Umstände.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-24",
    title: "Job application letter",
    tag: "work / application",
    taskEnglish:
      "Apply for a job and include qualifications and motivation.",
    modelGerman: `Betreff: Bewerbung als Verkäufer/in

Sehr geehrte Damen und Herren,

mit großem Interesse habe ich Ihre Stellenanzeige gelesen und möchte mich hiermit als Verkäufer/in in Ihrem Unternehmen bewerben. Ich habe drei Jahre Berufserfahrung in diesem Bereich und arbeite gern mit Menschen. Freundlichkeit, Zuverlässigkeit und Teamarbeit gehören zu meinen Stärken.

Über die Einladung zu einem persönlichen Gespräch freue ich mich sehr.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-25",
    title: "Ask for course extension",
    tag: "course / request",
    taskEnglish:
      "Your course expires soon, but you need more time to complete it.",
    modelGerman: `Betreff: Anfrage zur Kursverlängerung

Sehr geehrte Damen und Herren,

mein Onlinekurs endet nächste Woche, aber ich konnte aus beruflichen Gründen nicht regelmäßig teilnehmen. Deshalb möchte ich fragen, ob es möglich ist, die Kursdauer zu verlängern. Ich würde gern den Kurs erfolgreich abschließen.

Ich freue mich über eine positive Rückmeldung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-26",
    title: "Request refund for damaged product",
    tag: "refund / complaint",
    taskEnglish:
      "The item you received is damaged. Request a refund.",
    modelGerman: `Betreff: Reklamation – beschädigte Ware

Sehr geehrte Damen und Herren,

ich habe vor zwei Tagen ein Paket von Ihnen erhalten. Leider war der Inhalt beschädigt. Die Verpackung war zwar geschlossen, aber das Produkt weist deutliche Schäden auf. Deshalb möchte ich das Produkt zurücksenden und bitte um eine vollständige Rückerstattung oder einen Ersatz.

Ich freue mich auf eine schnelle Rückmeldung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-27",
    title: "Ask for price reduction",
    tag: "finance / negotiation",
    taskEnglish:
      "You want to negotiate a lower price for a long-term service.",
    modelGerman: `Betreff: Anfrage nach Rabatt

Sehr geehrte Damen und Herren,

ich interessiere mich für Ihr Angebot, aber der Preis ist für mich momentan zu hoch. Da ich den Service langfristig nutzen möchte, möchte ich freundlich fragen, ob es möglich ist, einen Rabatt zu bekommen.

Vielen Dank im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-28",
    title: "Explain missing deadline",
    tag: "work / explanation",
    taskEnglish:
      "You missed a deadline and must explain why and propose a new date.",
    modelGerman: `Betreff: Erklärung einer verspäteten Abgabe

Sehr geehrte/r Herr/Frau …,

ich möchte mich entschuldigen, dass ich die Aufgabe nicht rechtzeitig abgegeben habe. Ich hatte technische Probleme und konnte die Datei nicht rechtzeitig hochladen. Ich werde die Aufgabe spätestens morgen fertigstellen.

Vielen Dank für Ihr Verständnis.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-29",
    title: "Suggest meeting arrangements",
    tag: "meeting / organization",
    taskEnglish:
      "Suggest a date and place for a meeting and ask for confirmation.",
    modelGerman: `Betreff: Treffen – Terminvorschlag

Hallo …,

vielen Dank für deine Nachricht. Ich schlage vor, dass wir uns am Donnerstag um 18 Uhr im Café Central treffen. Passt dir dieser Termin? Wenn nicht, nenn mir bitte eine Alternative.

Viele Grüße
…`
  },
  {
    id: "B1-30",
    title: "Feedback about event",
    tag: "feedback / review",
    taskEnglish:
      "You attended an event and want to give feedback.",
    modelGerman: `Betreff: Feedback zur Veranstaltung

Sehr geehrte Damen und Herren,

ich habe an Ihrer Veranstaltung letzte Woche teilgenommen und möchte Ihnen gern Feedback geben. Mir hat besonders gefallen, dass die Themen sehr interessant waren und die Organisation gut geklappt hat. Ein Verbesserungsvorschlag wäre, längere Pausen einzuplanen.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-31",
    title: "Offer help to a friend",
    tag: "personal / help",
    taskEnglish:
      "A friend is moving. Offer help and ask what time you should come.",
    modelGerman: `Betreff: Hilfe beim Umzug

Hallo …,

ich habe gehört, dass du bald umziehst. Wenn du möchtest, helfe ich dir gern. Sag mir bitte, wann ich kommen soll und ob ich etwas mitbringen soll.

Liebe Grüße
…`
  },
  {
    id: "B1-32",
    title: "Ask for explanation about bill",
    tag: "finance / clarification",
    taskEnglish:
      "You received a bill but don’t understand some details.",
    modelGerman: `Betreff: Nachfrage zur Rechnung

Sehr geehrte Damen und Herren,

ich habe die Rechnung erhalten, aber einige Punkte sind mir nicht klar. Können Sie mir bitte erklären, warum mir zusätzliche Gebühren berechnet wurden?

Vielen Dank im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-33",
    title: "Request volunteering information",
    tag: "social / volunteering",
    taskEnglish:
      "Ask time schedule, requirements and tasks.",
    modelGerman: `Betreff: Anfrage zum Ehrenamt

Sehr geehrte Damen und Herren,

ich interessiere mich für eine ehrenamtliche Tätigkeit in Ihrem Verein. Können Sie mir bitte sagen, welche Aufgaben es gibt, wie viele Stunden pro Woche notwendig sind und ob ich Qualifikationen brauche?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-34",
    title: "Request change of booking",
    tag: "travel / change",
    taskEnglish:
      "Your travel booking date is wrong. Request change.",
    modelGerman: `Betreff: Änderung der Buchung

Sehr geehrte Damen und Herren,

ich habe letzte Woche eine Reise bei Ihnen gebucht. Leider ist das Datum falsch. Die Reise sollte am 12. beginnen, aber in der Bestätigung steht der 19. Können Sie das bitte korrigieren?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-35",
    title: "Reject an offer politely",
    tag: "business / response",
    taskEnglish:
      "Reject an offer politely and give a short reason.",
    modelGerman: `Betreff: Angebot – Rückmeldung

Sehr geehrte Damen und Herren,

vielen Dank für Ihr Angebot. Leider kann ich es nicht annehmen, weil der Preis mein Budget überschreitet. Ich werde mich jedoch in Zukunft gern wieder bei Ihnen melden.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-36",
    title: "Ask for cooperation",
    tag: "business / request",
    taskEnglish:
      "Propose a cooperation and explain benefits.",
    modelGerman: `Betreff: Vorschlag zur Zusammenarbeit

Sehr geehrte Damen und Herren,

ich möchte Ihnen gern eine Zusammenarbeit vorschlagen. Ich denke, dass wir gemeinsam neue Kunden gewinnen und von einem Austausch profitieren können. Wenn Sie Interesse haben, können wir gern einen Gesprächstermin vereinbaren.

Ich freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-37",
    title: "Ask neighbor about noise problem",
    tag: "housing / issue",
    taskEnglish:
      "Ask politely to reduce noise during late hours.",
    modelGerman: `Betreff: Bitte um Ruhe

Hallo,

ich möchte dich freundlich bitten, abends etwas leiser zu sein. In letzter Zeit ist der Lärm nach 22 Uhr sehr laut, und ich habe Schwierigkeiten zu schlafen. Ich hoffe, dass wir eine gute Lösung finden.

Viele Grüße
…`
  },
  {
    id: "B1-38",
    title: "Request replacement document",
    tag: "official / request",
    taskEnglish:
      "You lost an official document and need a replacement.",
    modelGerman: `Betreff: Ersatzdokument

Sehr geehrte Damen und Herren,

ich habe mein Dokument verloren und benötige einen Ersatz. Können Sie mir bitte sagen, welche Schritte notwendig sind und welche Kosten entstehen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-39",
    title: "Give review for a product",
    tag: "review / feedback",
    taskEnglish:
      "Give positive and negative points about a product you used.",
    modelGerman: `Betreff: Produktbewertung

Sehr geehrte Damen und Herren,

ich möchte Ihnen eine Rückmeldung zu Ihrem Produkt geben. Es funktioniert gut und ist einfach zu benutzen. Allerdings ist die Batterie sehr schwach und muss oft geladen werden. Ich hoffe, dass Sie das in Zukunft verbessern.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-40",
    title: "Ask for volunteer certificate",
    tag: "volunteer / document",
    taskEnglish:
      "You volunteered in an organization and need proof for your CV.",
    modelGerman: `Betreff: Bestätigung ehrenamtlicher Tätigkeit

Sehr geehrte Damen und Herren,

ich habe in den letzten sechs Monaten bei Ihnen ehrenamtlich gearbeitet. Ich brauche nun eine schriftliche Bestätigung für meine Bewerbung. Können Sie mir bitte ein Dokument ausstellen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-41",
    title: "Follow-up on unanswered message",
    tag: "communication / reminder",
    taskEnglish:
      "You wrote before but received no answer. Send reminder.",
    modelGerman: `Betreff: Erinnerung an meine Anfrage

Sehr geehrte Damen und Herren,

vor zwei Wochen habe ich Ihnen eine Nachricht geschickt, aber bisher keine Antwort erhalten. Ich möchte höflich nachfragen, ob Sie meine Anfrage bereits bearbeiten.

Ich freue mich auf Ihre Rückmeldung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-42",
    title: "Explain personal situation",
    tag: "personal / explanation",
    taskEnglish:
      "Explain personal problem and ask for understanding.",
    modelGerman: `Betreff: Bitte um Verständnis

Liebe/r …,

ich möchte dir erklären, warum ich mich in letzter Zeit wenig gemeldet habe. Ich hatte viele private Probleme und war emotional sehr belastet. Ich hoffe, du kannst das verstehen.

Viele Grüße
…`
  },
  {
    id: "B1-43",
    title: "Request advice",
    tag: "personal / help",
    taskEnglish:
      "Ask a friend or colleague for advice about an important decision.",
    modelGerman: `Betreff: Brauche deinen Rat

Hallo …,

ich muss eine wichtige Entscheidung treffen und bin unsicher. Kannst du mir bitte helfen und deine Meinung sagen? Wir können telefonieren oder uns treffen.

Viele Grüße
…`
  },
  {
    id: "B1-44",
    title: "Ask for payment plan",
    tag: "finance / payment",
    taskEnglish:
      "You cannot pay full amount at once. Request installment option.",
    modelGerman: `Betreff: Anfrage zur Ratenzahlung

Sehr geehrte Damen und Herren,

ich habe Ihre Rechnung erhalten, aber kann den gesamten Betrag im Moment nicht bezahlen. Gibt es die Möglichkeit einer Ratenzahlung?

Ich danke Ihnen im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-45",
    title: "Formal letter requesting clarification",
    tag: "official / clarity",
    taskEnglish:
      "You received unclear information and need clarification.",
    modelGerman: `Betreff: Bitte um Klärung

Sehr geehrte Damen und Herren,

vielen Dank für Ihre Nachricht. Leider sind einige Informationen unklar. Können Sie mir bitte genauer erklären, was ich als nächstes tun muss?

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-46",
    title: "Invitation to a formal event",
    tag: "invitation / formal",
    taskEnglish:
      "Invite someone formally and include details.",
    modelGerman: `Betreff: Einladung zur Feier

Sehr geehrte Frau / sehr geehrter Herr …,

hiermit lade ich Sie herzlich zu meiner Abschlussfeier ein. Die Veranstaltung findet am Samstag um 18 Uhr im Kulturhaus statt. Ich würde mich sehr freuen, wenn Sie kommen.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-47",
    title: "Decline politely with reason",
    tag: "invite / decline",
    taskEnglish: "Decline invitation politely.",
    modelGerman: `Betreff: Ihre Einladung

Sehr geehrte/r …,

vielen Dank für Ihre Einladung. Leider kann ich nicht teilnehmen, weil ich an diesem Tag beruflich unterwegs bin. Ich wünsche Ihnen aber eine schöne Veranstaltung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-48",
    title: "Ask for feedback",
    tag: "communication / request",
    taskEnglish:
      "Ask someone for feedback about work or project.",
    modelGerman: `Betreff: Bitte um Feedback

Hallo …,

kannst du dir bitte kurz Zeit nehmen und mir Feedback zu meinem Projekt geben? Deine Meinung ist mir wichtig.

Viele Grüße
…`
  },
  {
    id: "B1-49",
    title: "Ask for extension",
    tag: "deadline / request",
    taskEnglish:
      "You need more time to finish something. Ask politely.",
    modelGerman: `Betreff: Verlängerung der Abgabefrist

Sehr geehrte Damen und Herren,

ich arbeite gerade an der Aufgabe, aber ich brauche etwas mehr Zeit. Wäre es möglich, die Abgabefrist um drei Tage zu verlängern?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B1-50",
    title: "Negotiate appointment time",
    tag: "appointment / negotiation",
    taskEnglish:
      "Suggest alternative time if original doesn't work.",
    modelGerman: `Betreff: Terminänderung

Sehr geehrte Damen und Herren,

vielen Dank für den vorgeschlagenen Termin. Leider kann ich zu dieser Zeit nicht. Könnten wir den Termin vielleicht auf Freitag Vormittag verschieben?

Mit freundlichen Grüßen
…`
  }
];
writingData.B2 = [
  {
      id: "b2-1",
      title: "Formal complaint about customer service",
      tag: "service / complaint",
      taskEnglish:
        "You had a very bad experience with customer service on the phone. Write a formal complaint email.",
      modelGerman:
        "Betreff: Beschwerde über den telefonischen Kundenservice\n\nSehr geehrte Damen und Herren,\n\nich wende mich an Sie, weil ich mit Ihrem telefonischen Kundenservice sehr unzufrieden bin. Am 10. Juni habe ich mehrmals versucht, Ihr Servicezentrum zu erreichen. Obwohl ich lange in der Warteschleife war, wurde mein Anruf zweimal einfach beendet. Beim dritten Versuch war der Mitarbeiter sehr unfreundlich und hat mein Problem nicht ernst genommen.\n\nIch erwarte von einem professionellen Unternehmen, dass Kunden respektvoll behandelt werden und dass ihre Anliegen sorgfältig geprüft werden. Ich bitte Sie daher, diesen Vorfall zu prüfen und mir mitzuteilen, welche Schritte Sie unternehmen, um Ihren Service zu verbessern.\n\nÜber eine schriftliche Rückmeldung würde ich mich freuen.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-2",
      title: "Request for flexible working model",
      tag: "work / model",
      taskEnglish:
        "You want to suggest a flexible working model (for example, home office) to your company. Argue politely.",
      modelGerman:
        "Betreff: Vorschlag für ein flexibles Arbeitsmodell\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich arbeite seit drei Jahren in Ihrem Unternehmen und schätze die Zusammenarbeit sehr. Da in unserer Abteilung viele Aufgaben am Computer erledigt werden, möchte ich Ihnen gern ein flexibles Arbeitsmodell mit der Möglichkeit zum Homeoffice vorschlagen.\n\nMeiner Meinung nach könnte dies mehrere Vorteile bringen: Wir würden Fahrzeiten sparen, könnten konzentrierter arbeiten und hätten gleichzeitig mehr Zeit für Familie und Erholung. Erste Erfahrungen während der Pandemie haben gezeigt, dass Homeoffice gut funktionieren kann.\n\nSelbstverständlich bin ich bereit, klare Ziele zu vereinbaren und regelmäßig Bericht zu erstatten. Ich würde mich freuen, wenn wir dieses Thema in einem persönlichen Gespräch genauer besprechen könnten.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-3",
      title: "Explain a conflict with a colleague",
      tag: "work / conflict",
      taskEnglish:
        "You have a conflict with a colleague and want help from your boss. Describe the situation and ask for mediation.",
      modelGerman:
        "Betreff: Bitte um Gespräch wegen Konflikt im Team\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nin den letzten Monaten ist es zu Spannungen zwischen einem Kollegen und mir gekommen. Wir haben unterschiedliche Arbeitsweisen, und leider kommt es dadurch immer wieder zu Missverständnissen, die das ganze Team belasten.\n\nIch habe bereits versucht, das Problem direkt mit ihm zu besprechen, jedoch ohne Erfolg. Deshalb möchte ich Sie um Unterstützung bitten. Vielleicht wäre ein gemeinsames Gespräch sinnvoll, bei dem Sie als neutrale Person dabei sind, damit wir eine konstruktive Lösung finden können.\n\nMir ist ein gutes Arbeitsklima sehr wichtig, und ich hoffe, dass wir die Situation gemeinsam verbessern können.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-4",
      title: "Ask for scholarship or financial support",
      tag: "education / support",
      taskEnglish:
        "You want to attend a further education course but it is expensive. Ask an organisation for financial support.",
      modelGerman:
        "Betreff: Anfrage zu finanzieller Unterstützung für Fortbildung\n\nSehr geehrte Damen und Herren,\n\nich habe großes Interesse daran, an der Fortbildung „Projektmanagement im Gesundheitswesen“ teilzunehmen. Leider übersteigen die Kursgebühren derzeit meine finanziellen Möglichkeiten.\n\nIch möchte Sie daher höflich fragen, ob es Stipendien, Ratenzahlungen oder andere Formen der finanziellen Unterstützung gibt, die ich beantragen kann. Da ich im sozialen Bereich arbeite, wäre diese Fortbildung eine wichtige Chance für meine berufliche Entwicklung.\n\nIch würde mich sehr freuen, wenn Sie mir Informationen zu möglichen Förderprogrammen schicken könnten.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-5",
      title: "Formal letter to city about public transport",
      tag: "city / suggestion",
      taskEnglish:
        "You are unhappy with public transport in your area. Write to the city and explain the problems and suggestions.",
      modelGerman:
        "Betreff: Verbesserung des öffentlichen Nahverkehrs\n\nSehr geehrte Damen und Herren,\n\nich nutze regelmäßig den öffentlichen Nahverkehr in unserer Stadt und möchte einige Punkte ansprechen, die aus meiner Sicht verbesserungswürdig sind. Besonders am Abend fahren die Busse sehr selten, sodass viele Menschen lange warten müssen oder auf das Auto angewiesen sind.\n\nIch schlage vor, den Fahrplan zu überprüfen und die Taktung am Abend zu erhöhen. Zudem wäre es hilfreich, wenn aktuelle Informationen zu Verspätungen über eine App oder Anzeigetafeln besser sichtbar wären.\n\nIch danke Ihnen, dass Sie sich mit meinem Anliegen beschäftigen, und hoffe, dass sich in Zukunft etwas ändert.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-6",
      title: "Explain decision to change career path",
      tag: "career / change",
      taskEnglish:
        "You want to change your career path and apply for a new study program. Explain your motivation and background.",
      modelGerman:
        "Betreff: Bewerbung für den Studiengang Gesundheitsökonomie\n\nSehr geehrte Damen und Herren,\n\nhiermit bewerbe ich mich für den Studiengang Gesundheitsökonomie an Ihrer Hochschule. Nach mehreren Jahren Berufserfahrung als Apotheker habe ich gemerkt, dass mich besonders die organisatorischen und wirtschaftlichen Aspekte im Gesundheitswesen interessieren.\n\nIch möchte mein Fachwissen erweitern und lernen, wie man Prozesse im Gesundheitssystem effizienter gestalten kann. Ihre Hochschule bietet genau die Inhalte, die ich mir für meine berufliche Zukunft wünsche.\n\nIch freue mich, wenn Sie meine Bewerbung berücksichtigen.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-7",
      title: "Ask for changes in rental contract",
      tag: "flat / contract",
      taskEnglish:
        "You are generally satisfied with your flat but want to change something in your rental contract (for example, parking or pets).",
      modelGerman:
        "Betreff: Anfrage zur Änderung meines Mietvertrages\n\nSehr geehrter Herr / sehr geehrte Frau …,\n\nich wohne seit zwei Jahren in Ihrer Wohnung in der Gartenstraße und bin im Allgemeinen sehr zufrieden. Da ich mir nun einen Hund anschaffen möchte, würde ich gern wissen, ob Haustiere in der Wohnung erlaubt sind und ob der Mietvertrag entsprechend angepasst werden kann.\n\nAußerdem interessiert mich, ob es möglich ist, einen festen Stellplatz für mein Auto zu mieten, da die Parkplatzsituation in letzter Zeit schwieriger geworden ist.\n\nIch freue mich über eine Rückmeldung und danke Ihnen im Voraus.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-8",
      title: "Complain about a course but stay constructive",
      tag: "course / feedback",
      taskEnglish:
        "You are not happy with a course (methods, organisation) but you want to stay polite and constructive.",
      modelGerman:
        "Betreff: Rückmeldung zum Kurs „Deutsch B2“\n\nSehr geehrte Damen und Herren,\n\nich besuche derzeit Ihren Kurs „Deutsch B2“ und möchte Ihnen gern eine Rückmeldung geben. Grundsätzlich finde ich die Inhalte interessant, jedoch habe ich den Eindruck, dass wir sehr viel Grammatik im Buch machen und wenig Gelegenheit zum freien Sprechen haben.\n\nDa ich mich vor allem im Alltag sicherer ausdrücken möchte, würde ich mir mehr Diskussionen, Rollenspiele und Gruppenarbeiten wünschen. Vielleicht könnten Sie dies bei der Planung der nächsten Einheiten berücksichtigen.\n\nIch hoffe, Sie verstehen meine Kritik als konstruktiven Vorschlag und danke Ihnen für Ihre Arbeit.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-9",
      title: "Ask for recommendation letter",
      tag: "work / reference",
      taskEnglish:
        "You are leaving your company and need a recommendation letter. Ask your boss politely.",
      modelGerman:
        "Betreff: Bitte um ein Empfehlungsschreiben\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nwie Sie wissen, werde ich unser Unternehmen zum 30. September verlassen, da ich eine neue berufliche Herausforderung im Ausland angenommen habe. In den letzten Jahren habe ich viel gelernt und die Zusammenarbeit mit Ihnen und dem Team sehr geschätzt.\n\nDa ich mich auch in Zukunft im Gesundheitsbereich bewerben möchte, wäre ein Empfehlungsschreiben von Ihnen für mich sehr wertvoll. Ich würde mich freuen, wenn Sie meine wichtigsten Aufgaben und Stärken kurz beschreiben könnten.\n\nVielen Dank im Voraus für Ihre Unterstützung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-10",
      title: "Explain why you cannot attend a conference",
      tag: "work / conference",
      taskEnglish:
        "You were invited to a professional conference but you cannot attend. Explain why and stay polite.",
      modelGerman:
        "Betreff: Absage zur Konferenzteilnahme\n\nSehr geehrte Damen und Herren,\n\nvielen Dank für die Einladung zu Ihrer Konferenz im Oktober. Leider muss ich Ihnen mitteilen, dass ich in diesem Jahr nicht teilnehmen kann, da ich im gleichen Zeitraum an einem wichtigen Projekt in meiner Firma arbeite.\n\nIch finde das Thema der Konferenz sehr spannend und würde mich freuen, wenn ich bei einer zukünftigen Veranstaltung wieder die Möglichkeit zur Teilnahme bekomme.\n\nIch wünsche Ihnen eine erfolgreiche Veranstaltung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-11",
      title: "Respond to a customer complaint (as company)",
      tag: "service / response",
      taskEnglish:
        "You work for a company and a customer complained about a product. Write a polite response.",
      modelGerman:
        "Betreff: Ihre Reklamation vom 3. Mai\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nvielen Dank für Ihre Nachricht und dass Sie uns auf das Problem mit unserem Produkt aufmerksam gemacht haben. Es tut uns sehr leid, dass Sie schlechte Erfahrungen gemacht haben. So etwas entspricht nicht unserem Qualitätsstandard.\n\nWir möchten Ihnen als Entschuldigung ein Ersatzprodukt zusenden und Ihnen zusätzlich einen Gutschein für Ihren nächsten Einkauf anbieten. Bitte teilen Sie uns mit, an welche Adresse wir das Paket schicken sollen.\n\nWir hoffen, dass wir Ihr Vertrauen in unser Unternehmen wiederherstellen können.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-12",
      title: "Explain disagreement with a decision",
      tag: "work / disagreement",
      taskEnglish:
        "You do not agree with a decision in your company. You want to express your opinion politely.",
      modelGerman:
        "Betreff: Rückmeldung zur neuen Arbeitsregelung\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich möchte Ihnen eine kurze Rückmeldung zur neuen Arbeitsregelung geben. Ich verstehe, dass Sie die Arbeitszeiten einheitlich gestalten möchten. Allerdings sehe ich einige Nachteile, insbesondere für Mitarbeiter mit Kindern oder weiten Arbeitswegen.\n\nMeiner Meinung nach wäre ein Modell mit mehr Flexibilität sinnvoller. Man könnte zum Beispiel Kernarbeitszeiten festlegen und außerhalb dieser Zeiten Gleitzeit erlauben.\n\nIch hoffe, dass Sie meinen Vorschlag als konstruktiven Beitrag verstehen.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-13",
      title: "Ask for detailed feedback after an interview",
      tag: "job / feedback",
      taskEnglish:
        "You had a job interview but did not get the job. You want feedback to improve.",
      modelGerman:
        "Betreff: Bitte um Feedback zu meinem Vorstellungsgespräch\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nich bedanke mich noch einmal für die Einladung zu dem Bewerbungsgespräch am 12. Mai. Obwohl ich die Stelle leider nicht bekommen habe, würde ich gern wissen, welche Gründe dafür entscheidend waren.\n\nEin kurzes Feedback zu meiner Bewerbung und meinem Auftreten würde mir sehr helfen, mich für zukünftige Bewerbungen zu verbessern.\n\nIch danke Ihnen im Voraus für Ihre Rückmeldung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-14",
      title: "Ask for cooperation between two institutions",
      tag: "business / cooperation",
      taskEnglish:
        "You represent an organisation and want to cooperate with another institution. Propose a meeting.",
      modelGerman:
        "Betreff: Vorschlag einer Kooperation\n\nSehr geehrte Damen und Herren,\n\nich vertrete die Organisation „Gesund leben e.V.“ und wir beschäftigen uns mit Gesundheitsbildung für Migrantinnen und Migranten. Wir haben gesehen, dass Ihre Institution ähnliche Ziele verfolgt.\n\nDaher möchten wir gern prüfen, ob eine Zusammenarbeit möglich ist, zum Beispiel bei gemeinsamen Informationsveranstaltungen oder Projekten. Gern würden wir Ihnen in einem persönlichen Gespräch unsere Ideen vorstellen.\n\nWenn Sie Interesse haben, schlagen Sie uns bitte einen Termin für ein Treffen vor.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-15",
      title: "Propose improvements in a course",
      tag: "course / improvement",
      taskEnglish:
        "You attend a B2 course and have concrete suggestions to improve it.",
      modelGerman:
        "Betreff: Vorschläge zur Verbesserung des B2-Kurses\n\nSehr geehrte Damen und Herren,\n\nich nehme gerade an Ihrem B2-Kurs teil und möchte Ihnen einige Vorschläge machen. Der Kurs ist inhaltlich interessant, jedoch haben wir wenig Gelegenheit, gemeinsam über aktuelle Themen zu diskutieren.\n\nIch fände es hilfreich, wenn wir regelmäßig kurze Präsentationen oder Debatten zu Alltagsthemen halten könnten. So würden wir nicht nur Grammatik üben, sondern auch unseren Wortschatz erweitern und freier sprechen lernen.\n\nIch hoffe, dass Sie meine Ideen in der weiteren Planung berücksichtigen können.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-16",
      title: "Explain why you need a document urgently",
      tag: "office / urgent",
      taskEnglish:
        "You need an official document (certificate, confirmation) urgently. Explain the situation.",
      modelGerman:
        "Betreff: Dringende Bitte um Ausstellung eines Dokuments\n\nSehr geehrte Damen und Herren,\n\nfür eine wichtige Bewerbung benötige ich eine aktuelle Meldebescheinigung von Ihrem Amt. Leider habe ich erst gestern erfahren, dass ich das Dokument bis Ende der Woche einreichen muss.\n\nDaher möchte ich Sie höflich bitten, die Bescheinigung so schnell wie möglich auszustellen. Wenn nötig, kann ich persönlich vorbeikommen, um die Unterlagen abzuholen.\n\nIch danke Ihnen für Ihre Unterstützung.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-17",
      title: "Inform about a change of name or status",
      tag: "office / change",
      taskEnglish:
        "You changed your name (for example, after marriage) and must inform an institution.",
      modelGerman:
        "Betreff: Mitteilung über Namensänderung\n\nSehr geehrte Damen und Herren,\n\nhiermit möchte ich Sie darüber informieren, dass ich geheiratet habe und nun einen neuen Familiennamen trage. Mein bisheriger Name lautet …, mein neuer Name lautet … .\n\nIch bitte Sie, meine Daten in Ihrem System zu aktualisieren und mir eine kurze Bestätigung zu schicken, sobald die Änderung vorgenommen wurde.\n\nVielen Dank für Ihre Mithilfe.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-18",
      title: "Notify of longer absence from course",
      tag: "course / absence",
      taskEnglish:
        "You will be absent from your course for a longer time. Inform the course provider and explain.",
      modelGerman:
        "Betreff: Längere Abwesenheit vom Kurs\n\nSehr geehrte Damen und Herren,\n\nich möchte Sie darüber informieren, dass ich aus gesundheitlichen Gründen in den nächsten vier Wochen nicht am Kurs teilnehmen kann. Mein Arzt hat mir geraten, eine Pause einzulegen.\n\nIch möchte den Kurs aber auf keinen Fall abbrechen und hoffe, dass ich nach dieser Zeit wieder einsteigen kann. Bitte teilen Sie mir mit, ob ich Unterlagen oder Aufgaben per E-Mail bekommen kann, damit ich den Anschluss nicht verliere.\n\nVielen Dank für Ihr Verständnis.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-19",
      title: "Formal invitation to a professional event",
      tag: "event / invitation",
      taskEnglish:
        "You organise a small professional event and want to invite partners formally.",
      modelGerman:
        "Betreff: Einladung zur Informationsveranstaltung\n\nSehr geehrte Damen und Herren,\n\nwir möchten Sie herzlich zu unserer Informationsveranstaltung zum Thema „Gesundheit am Arbeitsplatz“ einladen. Die Veranstaltung findet am 15. Oktober um 18 Uhr in unseren Räumen in der Musterstraße 12 statt.\n\nEs wird kurze Vorträge sowie Zeit für Fragen und Austausch geben. Über Ihre Teilnahme würden wir uns sehr freuen. Bitte teilen Sie uns bis zum 1. Oktober mit, ob Sie kommen können.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
    {
      id: "b2-20",
      title: "Formal response to a complaint",
      tag: "service / response",
      taskEnglish:
        "You answer a formal complaint as a company representative. You accept the criticism and offer a solution.",
      modelGerman:
        "Betreff: Ihre Beschwerde vom 10. Juli\n\nSehr geehrte Frau / sehr geehrter Herr …,\n\nvielen Dank für Ihre E-Mail, in der Sie uns über Ihre negative Erfahrung mit unserem Service informieren. Wir bedauern sehr, dass es zu diesen Unannehmlichkeiten gekommen ist, und entschuldigen uns ausdrücklich dafür.\n\nWir haben den Vorfall intern besprochen und werden Maßnahmen ergreifen, damit sich so etwas in Zukunft nicht wiederholt. Als Wiedergutmachung möchten wir Ihnen einen Preisnachlass auf Ihre nächste Bestellung anbieten.\n\nWir hoffen, dass Sie uns trotz dieses Vorfalls weiterhin Ihr Vertrauen schenken.\n\nMit freundlichen Grüßen\nIhr/e …"
    },
  {
    id: "B2-21",
    title: "Formal complaint about customer service",
    tag: "complaint / service",
    taskEnglish:
      "Write a professional complaint describing what happened, why it was unacceptable, and what solution you expect.",
    modelGerman: `Betreff: Beschwerde über Kundenservice

Sehr geehrte Damen und Herren,

ich möchte mich über den Kundenservice beschweren. Vor zwei Wochen habe ich versucht, telefonisch eine wichtige Frage zu klären. Leider wurde ich mehrfach weiterverbunden und niemand konnte mir helfen. Zudem war der Ton der Mitarbeiter unfreundlich.

Ich erwarte eine schriftliche Stellungnahme und eine Verbesserung des Service. Andernfalls werde ich mein Konto kündigen.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-22",
    title: "Formal request for extension with justification",
    tag: "deadline / formal request",
    taskEnglish:
      "Request an extension and justify it clearly.",
    modelGerman: `Betreff: Antrag auf Fristverlängerung

Sehr geehrte Damen und Herren,

hiermit möchte ich eine Verlängerung der Abgabefrist beantragen. Aufgrund unerwarteter beruflicher Verpflichtungen konnte ich nicht wie geplant weiterarbeiten. Ich bitte um eine Verlängerung bis zum 20. Februar.

Für Ihr Verständnis danke ich Ihnen.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-23",
    title: "Formal inquiry about scholarship eligibility",
    tag: "education / inquiry",
    taskEnglish:
      "Ask about criteria, documents and deadlines.",
    modelGerman: `Betreff: Anfrage zum Stipendium

Sehr geehrte Damen und Herren,

ich habe auf Ihrer Webseite gelesen, dass Sie ein Stipendium anbieten. Könnten Sie mir bitte genauere Informationen zu den Voraussetzungen, der Bewerbungsfrist und den erforderlichen Dokumenten zusenden?

Ich danke Ihnen im Voraus und freue mich auf Ihre Rückmeldung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-24",
    title: "Professional apology with corrective action plan",
    tag: "work / apology",
    taskEnglish:
      "Apologize formally and present a solution.",
    modelGerman: `Betreff: Entschuldigung und Maßnahmenplan

Sehr geehrte Damen und Herren,

ich möchte mich aufrichtig dafür entschuldigen, dass der Bericht nicht rechtzeitig eingereicht wurde. Dafür übernehme ich die volle Verantwortung. Um solche Situationen in Zukunft zu vermeiden, habe ich einen Zeitplan erstellt und werde regelmäßig Zwischenstände übermitteln.

Vielen Dank für Ihr Verständnis.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-25",
    title: "Formal request for reimbursement of travel costs",
    tag: "refund / official",
    taskEnglish:
      "Request reimbursement and attach proof.",
    modelGerman: `Betreff: Erstattung von Reisekosten

Sehr geehrte Damen und Herren,

hiermit bitte ich um die Erstattung meiner Reisekosten in Höhe von 128,50 Euro. Die Quittungen habe ich beigefügt. Die Kosten sind im Rahmen der Dienstreise am 14. April entstanden.

Ich danke Ihnen im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-26",
    title: "Formal professional recommendation request",
    tag: "career / request",
    taskEnglish:
      "Ask for reference letter and explain purpose.",
    modelGerman: `Betreff: Bitte um Empfehlungsschreiben

Sehr geehrte/r Frau/Herr …,

ich möchte Sie höflich bitten, mir ein Empfehlungsschreiben auszustellen. Ich bewerbe mich auf eine neue Stelle, und Ihre Referenz wäre für mich sehr wertvoll.

Vielen Dank im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-27",
    title: "Formal business negotiation",
    tag: "business / negotiation",
    taskEnglish:
      "Respond to an offer and negotiate price or contract duration.",
    modelGerman: `Betreff: Rückmeldung zu Ihrem Angebot

Sehr geehrte Damen und Herren,

vielen Dank für Ihr Angebot. Der Inhalt entspricht weitgehend unseren Vorstellungen. Allerdings ist der Preis höher als erwartet. Können Sie mir bitte ein angepasstes Angebot mit längerfristigem Vertrag zusenden?

Ich freue mich auf Ihre Rückmeldung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-28",
    title: "Formal complaint about public service",
    tag: "public / complaint",
    taskEnglish:
      "Describe issue and propose improvement.",
    modelGerman: `Betreff: Beschwerde über öffentlichen Service

Sehr geehrte Damen und Herren,

ich möchte mich über die Situation an der Bushaltestelle "City Park" beschweren. Die Busse sind regelmäßig verspätet und oft überfüllt. Ich schlage vor, zusätzliche Busse einzusetzen, besonders während der Stoßzeiten.

Vielen Dank für Ihre Aufmerksamkeit.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-29",
    title: "Request official confirmation letter",
    tag: "official / confirmation",
    taskEnglish:
      "Request official written confirmation with details.",
    modelGerman: `Betreff: Bitte um schriftliche Bestätigung

Sehr geehrte Damen und Herren,

ich bitte Sie um eine schriftliche Bestätigung über meine Teilnahme an Ihrem Programm. Bitte fügen Sie auch das Datum und die Dauer hinzu.

Vielen Dank im Voraus.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-30",
    title: "Request cancellation of contract",
    tag: "contract / cancellation",
    taskEnglish:
      "Formally cancel a contract and request written confirmation.",
    modelGerman: `Betreff: Kündigung des Vertrags

Sehr geehrte Damen und Herren,

hiermit kündige ich meinen Vertrag fristgerecht zum nächstmöglichen Termin. Bitte senden Sie mir eine schriftliche Bestätigung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-31",
    title: "Write a structured argument (pro and contra)",
    tag: "argumentation / opinion",
    taskEnglish:
      "Write argument for or against a topic.",
    modelGerman: `Thema: Sollten Handys im Unterricht erlaubt sein?

Meiner Meinung nach sollten Handys im Unterricht erlaubt sein, weil sie beim Lernen helfen können. Zum Beispiel können Schüler schnell Informationen recherchieren oder Vokabeltrainer nutzen. Außerdem fördert der Umgang mit digitalen Medien wichtige Kompetenzen.

Auf der anderen Seite besteht die Gefahr, dass Handys ablenken. Manche Schüler könnten statt zu lernen spielen oder soziale Medien nutzen.

Mein Fazit: Handys sollten erlaubt sein, aber nur unter klaren Regeln.`
  },
  {
    id: "B2-32",
    title: "Write formal suggestion for improvement",
    tag: "suggestion / improvement",
    taskEnglish:
      "Suggest an improvement for a school, workplace or service.",
    modelGerman: `Betreff: Vorschlag zur Verbesserung

Sehr geehrte Damen und Herren,

ich habe eine Idee, wie wir unsere Arbeitsabläufe verbessern könnten. Wenn wir regelmäßige Teammeetings einführen, könnten wir Missverständnisse vermeiden und Projekte effizienter planen.

Ich freue mich auf Ihr Feedback.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-33",
    title: "Write a semi-formal invitation",
    tag: "invite / semi-formal",
    taskEnglish:
      "Invite someone politely with details.",
    modelGerman: `Betreff: Einladung

Liebe/r …,

ich möchte dich herzlich zu meiner Feier einladen. Die Veranstaltung findet am Samstag um 19 Uhr in meinem Garten statt. Essen und Getränke sind organisiert.

Ich würde mich sehr freuen, wenn du kommen kannst.

Viele Grüße
…`
  },
  {
    id: "B2-34",
    title: "Complaint about noise disturbance",
    tag: "housing / complaint",
    taskEnglish:
      "Describe the issue and ask for solution.",
    modelGerman: `Betreff: Lärmbeschwerde

Sehr geehrte Damen und Herren,

seit mehreren Wochen kommt es regelmäßig zu lautem Lärm im Treppenhaus, besonders spät am Abend. Das beeinträchtigt meinen Schlaf und meine Arbeit. Ich bitte Sie, dieses Problem so schnell wie möglich zu lösen.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-35",
    title: "Professional feedback request",
    tag: "career / feedback",
    taskEnglish:
      "Ask for structured feedback on your performance.",
    modelGerman: `Betreff: Bitte um professionelles Feedback

Sehr geehrte/r …,

ich möchte mich beruflich weiterentwickeln und würde gern wissen, wie Sie meine Arbeit einschätzen. Könnten Sie mir bitte schriftliches Feedback geben oder einen kurzen Gesprächstermin anbieten?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-36",
    title: "Ask for extension on project with justification",
    tag: "project / extension",
    taskEnglish:
      "Provide reason and alternative deadline.",
    modelGerman: `Betreff: Verlängerung der Projektfrist

Sehr geehrte Damen und Herren,

wegen unvorhergesehener technischer Probleme konnte ich das Projekt nicht wie geplant abschließen. Ich bitte daher höflich um eine Verlängerung bis zum 10. Mai.

Vielen Dank für Ihr Verständnis.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-37",
    title: "Explain disagreement in professional tone",
    tag: "professional / tone",
    taskEnglish:
      "Write disagreement respectfully.",
    modelGerman: `Betreff: Rückmeldung zu Ihrer Entscheidung

Sehr geehrte Damen und Herren,

vielen Dank für Ihre Antwort. Ich respektiere Ihre Entscheidung, bin jedoch anderer Meinung. Meiner Meinung nach sollte der Vorschlag noch einmal überprüft werden, da wichtige Punkte nicht berücksichtigt wurden.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-38",
    title: "Proposal for collaboration",
    tag: "business / proposal",
    taskEnglish:
      "Propose collaboration and highlight advantages.",
    modelGerman: `Betreff: Kooperationsvorschlag

Sehr geehrte Damen und Herren,

ich möchte Ihnen eine Zusammenarbeit vorschlagen. Ich bin überzeugt, dass beide Seiten davon profitieren könnten. Wir sollten in einem Gespräch die Details klären.

Ich freue mich auf Ihre Rückmeldung.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-39",
    title: "Ask for clarification on regulations",
    tag: "official / clarity",
    taskEnglish:
      "Ask detailed questions regarding new regulations.",
    modelGerman: `Betreff: Rückfrage zu neuen Regelungen

Sehr geehrte Damen und Herren,

ich habe die neuen Regelungen gelesen, jedoch sind einige Punkte unklar. Können Sie mir bitte genauer erklären, wie die neuen Bestimmungen in der Praxis umgesetzt werden sollen?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-40",
    title: "Formal explanation of absence",
    tag: "official / explanation",
    taskEnglish:
      "Explain absence with reason and expected return.",
    modelGerman: `Betreff: Erklärung meiner Abwesenheit

Sehr geehrte Damen und Herren,

ich war in den letzten Tagen krank und konnte deshalb nicht teilnehmen. Ich werde voraussichtlich nächste Woche wieder verfügbar sein. Bei Bedarf kann ich ein Attest einreichen.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-41",
    title: "Official warning request",
    tag: "official / request",
    taskEnglish:
      "Ask for written confirmation regarding policy violation.",
    modelGerman: `Betreff: Schriftliche Bestätigung

Sehr geehrte Damen und Herren,

ich bitte Sie um eine schriftliche Bestätigung der Entscheidung vom 12. März. Ich möchte die Information zu Dokumentationszwecken aufbewahren.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-42",
    title: "Media complaint",
    tag: "public / complaint",
    taskEnglish:
      "Write formal complaint to an organization about unfair media or advertisement.",
    modelGerman: `Betreff: Beschwerde über Werbung

Sehr geehrte Damen und Herren,

ich möchte mich über Ihre aktuelle Werbung beschweren. Meiner Meinung nach vermittelt sie ein falsches Bild und ist irreführend. Ich bitte Sie, den Inhalt zu überarbeiten.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-43",
    title: "Ask for document translation",
    tag: "official / help",
    taskEnglish:
      "Request official translation service.",
    modelGerman: `Betreff: Anfrage zur Übersetzung

Sehr geehrte Damen und Herren,

ich brauche eine beglaubigte Übersetzung meiner Dokumente. Können Sie mir bitte sagen, welche Kosten entstehen und wie lange die Bearbeitung dauert?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-44",
    title: "Provide detailed feedback after event",
    tag: "feedback / event",
    taskEnglish:
      "Give structured criticism and praise.",
    modelGerman: `Betreff: Rückmeldung zur Veranstaltung

Sehr geehrte Damen und Herren,

ich möchte Ihnen Feedback zur Veranstaltung geben. Besonders positiv fand ich die Organisation und die freundliche Atmosphäre. Allerdings waren einige Vorträge zu lang und schwer verständlich.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-45",
    title: "Formal clarification of misunderstanding",
    tag: "communication / correction",
    taskEnglish:
      "Correct a misunderstanding politely and provide clarification.",
    modelGerman: `Betreff: Klärung eines Missverständnisses

Sehr geehrte Damen und Herren,

ich möchte ein Missverständnis klären. Ich habe nicht gesagt, dass ich das Projekt ablehne, sondern dass ich mehr Zeit benötige, um es zu prüfen.

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-46",
    title: "Professional request for appointment",
    tag: "appointment / formal",
    taskEnglish:
      "Request formal appointment and availability.",
    modelGerman: `Betreff: Terminanfrage

Sehr geehrte Damen und Herren,

ich möchte gern einen Termin mit Ihnen vereinbaren, um wichtige Fragen zu besprechen. Bitte teilen Sie mir mit, wann Sie Zeit haben.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-47",
    title: "Ask about internship evaluation criteria",
    tag: "education / evaluation",
    taskEnglish:
      "Ask for evaluation system and expectations.",
    modelGerman: `Betreff: Bewertungskriterien für Praktikum

Sehr geehrte Damen und Herren,

ich möchte mehr über die Bewertungskriterien des Praktikums erfahren. Welche Punkte sind besonders wichtig?

Vielen Dank.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-48",
    title: "Formal acknowledgment of request",
    tag: "official / communication",
    taskEnglish:
      "Confirm receipt and inform about next step.",
    modelGerman: `Betreff: Bestätigung des Eingangs

Sehr geehrte Damen und Herren,

hiermit bestätige ich den Eingang Ihrer Nachricht. Ich werde die Informationen prüfen und melde mich in den nächsten Tagen bei Ihnen.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-49",
    title: "Respond professionally to criticism",
    tag: "work / communication",
    taskEnglish:
      "Acknowledge feedback and propose improvements.",
    modelGerman: `Betreff: Rückmeldung zum Feedback

Sehr geehrte Damen und Herren,

vielen Dank für Ihr offenes Feedback. Ich nehme Ihre Hinweise ernst und werde versuchen, die genannten Punkte zu verbessern.

Mit freundlichen Grüßen
…`
  },
  {
    id: "B2-50",
    title: "Request cancellation with reason",
    tag: "contract / cancellation",
    taskEnglish:
      "Cancel formal agreement and give professional reasoning.",
    modelGerman: `Betreff: Kündigung des Vertrags

Sehr geehrte Damen und Herren,

ich möchte den Vertrag zum nächstmöglichen Zeitpunkt kündigen. Der Grund dafür ist, dass sich meine berufliche Situation verändert hat und ich den Service nicht weiter benötige.

Bitte senden Sie mir eine schriftliche Bestätigung.

Mit freundlichen Grüßen
…`
  }
];
/* ========= UMLAUT KEYBOARD FUNCTION ========= */

document.addEventListener("DOMContentLoaded", () => {
  const keys = document.querySelectorAll(".uKey");
  const textArea = document.getElementById("practiceBox");

  keys.forEach(key => {
    key.addEventListener("click", () => {
      const symbol = key.innerText;

      // Insert at cursor position
      const start = textArea.selectionStart;
      const end = textArea.selectionEnd;
      const text = textArea.value;

      textArea.value = text.substring(0, start) + symbol + text.substring(end);

      // Reset cursor after insertion
      textArea.selectionStart = textArea.selectionEnd = start + symbol.length;

      textArea.focus();
    });
  });
});
