// =========================
// ELEMENTLER
// =========================

const homeScreen = document.getElementById("home-screen");
const chapterScreen = document.getElementById("chapter-screen");
const exerciseScreen = document.getElementById("exercise-screen");

const menuButtons = document.querySelectorAll(".menu-btn");

const chapterButtonsContainer =
  document.getElementById("chapter-buttons");

const chapterTitle =
  document.getElementById("chapter-title");

const backToHome =
  document.getElementById("back-to-home");

const backToChapters =
  document.getElementById("back-to-chapters");

const exerciseCard =
  document.getElementById("exercise-card");

const checkBtn =
  document.getElementById("check-btn");

const nextBtn =
  document.getElementById("next-btn");

const feedback =
  document.getElementById("feedback");

const exerciseModeLabel =
  document.getElementById("exercise-mode-label");

const questionCounter =
  document.getElementById("question-counter");

// =========================
// STATE
// =========================

let currentMode = "";
let currentChapter = 1;

let currentQuestions = [];
let currentQuestionIndex = 0;

let selectedWords = [];
let progress = loadProgress();

// =========================
// EKRAN DEĞİŞTİRME
// =========================

function showScreen(screen) {

  homeScreen.classList.remove("active");
  chapterScreen.classList.remove("active");
  exerciseScreen.classList.remove("active");

  screen.classList.add("active");
}

// =========================
// ANA MENÜ
// =========================

menuButtons.forEach(button => {

  button.addEventListener("click", () => {

    currentMode = button.dataset.mode;

    if (currentMode === "buchstabieren") {

      startBuchstabieren();
      return;
    }

    renderChapterButtons();

    showScreen(chapterScreen);
  });

});

// =========================
// KAPITEL BUTONLARI
// =========================

function renderChapterButtons() {
  chapterButtonsContainer.innerHTML = "";

  // Mevcut modda kullanıcının açık olan en yüksek bölümünü al
  const highestUnlocked = progress.unlockedChapters[currentMode] || 1;

  for (let i = 1; i <= 9; i++) {
    const button = document.createElement("button");
    button.className = "chapter-btn";
    button.innerText = `Kapitel ${i}`;

    // Eğer buton kullanıcının seviyesinden yüksekse kilitle
    if (i > highestUnlocked) {
      button.classList.add("locked");
      button.innerText += " 🔒";
      button.disabled = true;
    } else {
      button.addEventListener("click", () => {
        currentChapter = i;
        startExercise();
      });
    }

    chapterButtonsContainer.appendChild(button);
  }

  // KARIŞIK MODU BUTONU
  const mixedButton = document.createElement("button");
  mixedButton.className = "chapter-btn";
  mixedButton.innerText = "Karışık";

  // Eğer 9 bölüm bitmediyse (yani highestUnlocked 10 olmadıysa) Karışık mod kilitlidir
  if (highestUnlocked <= 9) {
    mixedButton.classList.add("locked");
    mixedButton.innerText += " 🔒";
    mixedButton.disabled = true;
  } else {
    mixedButton.addEventListener("click", () => {
      currentChapter = "mixed";
      startExercise();
    });
  }

  chapterButtonsContainer.appendChild(mixedButton);
}

// =========================
// EGZERSİZ BAŞLAT
// =========================

function startExercise() {

  currentQuestionIndex = 0;

  feedback.innerHTML = "";

  nextBtn.classList.add("hidden");

  checkBtn.classList.remove("hidden");

  loadQuestions();

  showQuestion();

  showScreen(exerciseScreen);
}

// =========================
// SORULARI YÜKLE
// =========================

function loadQuestions() {
  let allQuestions = [];

  // Veriyi moduna göre çek
  if (currentMode === "sentenceBuilder") {
    allQuestions = (currentChapter === "mixed") 
      ? Object.values(DATA.sentenceBuilder).flat() 
      : DATA.sentenceBuilder[currentChapter];
  } else if (currentMode === "miniDialogue") {
    allQuestions = DATA.miniDialogue[currentChapter];
  }

  // 1. Önce bölüm bitti mi kontrol et (tüm sorular tamamlandı mı?)
  const completedIds = getCompletedIds();
  if (completedIds.length >= allQuestions.length) {
    // Bölüm bitti, sıfırla ama kilitleri asla bozma
    progress[currentMode][currentChapter] = [];
    saveProgress();
  }

  // 2. Tamamlanmamışları filtrele
  const remainingQuestions = allQuestions.filter(q => !getCompletedIds().includes(q.id));
  
  // 3. Eğer hiç soru kalmadıysa, en baştan (tamamlananlardan) 10 tane çek (tekrarlatmak için)
  if (remainingQuestions.length === 0) {
    currentQuestions = allQuestions.slice(0, 10);
  } else {
    currentQuestions = remainingQuestions.slice(0, 10);
  }

  shuffleArray(currentQuestions);
}

// =========================
// SORU GÖSTER
// =========================

function showQuestion() {
  feedback.innerHTML = "";
  
  // Varsayılan: Kontrol Et görünür, Next gizli
  checkBtn.classList.remove("hidden");
  nextBtn.classList.add("hidden");

  // Eğer miniDialogue ise kontrol butonuna gerek yok, şıklar var
  if (currentMode === "miniDialogue") {
    checkBtn.classList.add("hidden");
  }

  const question = currentQuestions[currentQuestionIndex];
  if (!question) { /* ... mevcut hata kodu ... */ return; }

  questionCounter.innerText = `${currentQuestionIndex + 1} / ${currentQuestions.length}`;

  if (currentMode === "sentenceBuilder") renderSentenceBuilder(question);
  else if (currentMode === "miniDialogue") renderMiniDialogue(question);
}

// =========================
// CÜMLE KURMA
// =========================

function renderSentenceBuilder(question) {

  exerciseModeLabel.innerText =
    "Cümle Kurma";

  const shuffledWords =
    [...question.words];

  shuffleArray(shuffledWords);

  exerciseCard.innerHTML = `
  
    <h2>Cümleyi Kur</h2>

    <p style="margin-top:10px; color:#666;">
      ${question.translation}
    </p>

    <div id="answer-area"
      class="answer-area"
      style="margin-top:20px;">
    </div>

    <div id="word-bank"
      class="word-bank">
    </div>

  `;

  const wordBank =
    document.getElementById("word-bank");

  const answerArea =
    document.getElementById("answer-area");

  shuffledWords.forEach(word => {

    const button =
      document.createElement("button");

    button.className = "word-btn";

    button.innerText = word;

    button.addEventListener("click", () => {

      selectedWords.push(word);

      updateAnswerArea();

      button.disabled = true;

      button.style.opacity = "0.5";

    });

    wordBank.appendChild(button);

  });

}

// =========================
// CEVAP ALANI GÜNCELLE
// =========================
function updateAnswerArea() {

  const answerArea =
    document.getElementById("answer-area");

  answerArea.innerHTML = "";

  selectedWords.forEach((word, index) => {

    const button =
      document.createElement("button");

    button.className = "word-btn";

    button.innerText = word;

    button.addEventListener("click", () => {

      selectedWords.splice(index, 1);

      renderSentenceBuilder(
        currentQuestions[currentQuestionIndex]
      );

      selectedWords.forEach(selectedWord => {

        const buttons =
          document.querySelectorAll("#word-bank .word-btn");

        buttons.forEach(btn => {

          if (
            btn.innerText === selectedWord &&
            !btn.disabled
          ) {
            btn.disabled = true;
            btn.style.opacity = "0.5";
          }

        });

      });

      updateAnswerArea();

    });

    answerArea.appendChild(button);

  });

}

// =========================
// KONTROL ET
// =========================

checkBtn.addEventListener("click", () => {

  const question =
    currentQuestions[currentQuestionIndex];

  if (currentMode === "sentenceBuilder") {

    const userAnswer =
      selectedWords.join(" ").toLowerCase();

    const correctAnswer =
      question.correct.join(" ").toLowerCase();

    if (userAnswer === correctAnswer) {

  feedback.innerHTML = "Doğru ✅";

  feedback.className =
    "feedback correct";

  markQuestionAsCompleted(question.id);

} else {

      feedback.innerHTML =
        `Yanlış ❌ <br><br>
         Doğru cevap:<br>
         ${question.correct.join(" ")}`;

      feedback.className =
        "feedback wrong";
    }

  }

  checkBtn.classList.add("hidden");

  nextBtn.classList.remove("hidden");

});

// =========================
// SONRAKİ
// =========================

nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;

  if (currentQuestionIndex >= currentQuestions.length) {
    
    // KİLİT AÇMA MANTIĞI:
    // Eğer o Kapitel'deki tüm sorular bir kez tamamlandıysa kilit açılır.
    // Bunu kontrol etmek için o bölümün toplam soru sayısını bilmemiz lazım.
    let allQuestions = (currentMode === "sentenceBuilder") ? DATA.sentenceBuilder[currentChapter] : DATA.miniDialogue[currentChapter];
    
    if (getCompletedIds().length >= allQuestions.length) {
        if (currentChapter !== "mixed") {
            const highestUnlocked = progress.unlockedChapters[currentMode] || 1;
            if (currentChapter === highestUnlocked && highestUnlocked <= 9) {
                progress.unlockedChapters[currentMode] = highestUnlocked + 1;
                saveProgress();
            }
        }
    }

    exerciseCard.innerHTML = `
      <h2>Kapitel Tamamlandı 🎉</h2>
      <p>Bu bölümü başarıyla bitirdin! İstersen tekrar çözebilirsin.</p>
    `;
    feedback.innerHTML = "";
    nextBtn.classList.add("hidden");
    return;
  }
  showQuestion();
});


// 1. Diyaloğu başlatan fonksiyon (Artık diyalogu adım adım başlatacak)
function renderMiniDialogue(dialogue) {
  exerciseModeLabel.innerText = "Mini Diyalog";
  dialogueStep = 0; // Adımı sıfırla
  checkBtn.classList.add("hidden"); // Kontrol et butonu diyalogda gerekmez
  
  // Arayüzü hazırla
  exerciseCard.innerHTML = `
    <div class="dialogue-container" id="dialogue-box"></div>
    <div class="options-container" id="options-box"></div>
  `;
  
  // İlk adımı göster
  showNextDialogueStep(dialogue);
}

// 2. Her adımda yeni mesaj ve şıkları basan fonksiyon
function showNextDialogueStep(dialogue) {
  const dialogueBox = document.getElementById("dialogue-box");
  const optionsBox = document.getElementById("options-box");
  optionsBox.innerHTML = ""; // Eski şıkları sil

  // Sistem mesajını ekle
  const systemMsg = dialogue.messages[dialogueStep];
  dialogueBox.innerHTML += `<div class="msg system">${systemMsg.text}</div>`;

  // Kullanıcı şıklarını ekle
  const userTurn = dialogue.messages[dialogueStep + 1];
  userTurn.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerText = opt;
    btn.onclick = () => checkDialogueStep(opt, userTurn.correct, dialogue);
    optionsBox.appendChild(btn);
  });
}

// 3. Kullanıcı seçince doğru mu diye bakan ve sonraki adıma geçiren fonksiyon
function checkDialogueStep(selected, correct, dialogue) {
  if (selected === correct) {
    // Kullanıcının cevabını balon olarak ekle
    document.getElementById("dialogue-box").innerHTML += `<div class="msg user">${selected}</div>`;
    
    dialogueStep += 2; // Bir sonraki sistem mesajına atla
    
    if (dialogueStep < dialogue.messages.length) {
      showNextDialogueStep(dialogue); // Bir sonraki adımı göster
    } else {
      // BİTTİ
      feedback.innerHTML = "Harika! Diyaloğu tamamladın 🎉";
      feedback.className = "feedback correct";
      markQuestionAsCompleted(dialogue.id); // İlerlemeyi kaydet
      nextBtn.classList.remove("hidden"); // Next butonunu çıkar
    }
  } else {
    feedback.innerHTML = "Yanlış ❌ Lütfen tekrar dene.";
    feedback.className = "feedback wrong";
  }
}

// =========================
// BUCHSTABIEREN
// =========================

function startBuchstabieren() {
  showScreen(exerciseScreen);
  exerciseModeLabel.innerText = "Buchstabieren";
  questionCounter.innerText = "";

  checkBtn.classList.remove("hidden"); // Kontrol Et butonunu göster
  nextBtn.classList.add("hidden");     // Next butonunu gizle

  // Tamamlanmamışları al
  let completed = getCompletedIds(); // Buradaki "completed" artık SPELLING_DATA ID'lerini tutacak
  let remaining = SPELLING_DATA.filter(item => !completed.includes(item.id));
  
  // Eğer hepsi bittiyse sıfırla
 // Eğer hepsi bittiyse sıfırla
  if (remaining.length === 0) {
    progress["buchstabieren"]["all"] = []; // Sadece o modu temizle
    saveProgress();
    remaining = SPELLING_DATA;
  }

  const randomItem = remaining[Math.floor(Math.random() * remaining.length)];

  exerciseCard.innerHTML = `
    <h2>Dinle ve Yaz</h2>
    <button id="play-sound-btn" class="main-action-btn">🔊 Oynat</button>
    <input id="spelling-input" type="text" placeholder="Duyduğunu yaz..." />
  `;

  document.getElementById("play-sound-btn").onclick = () => speakWord(randomItem.text);

  checkBtn.onclick = () => {
    const input = document.getElementById("spelling-input").value.trim().toLowerCase();
    if (input === randomItem.text.toLowerCase()) {
      feedback.innerHTML = "Doğru ✅";
      feedback.className = "feedback correct";
      markQuestionAsCompleted(randomItem.id); // ID'yi kaydet, bir daha çıkmasın
      nextBtn.classList.remove("hidden");
      nextBtn.onclick = () => startBuchstabieren(); // Bir sonraki soruya geç
    } else {
      feedback.innerHTML = `Yanlış ❌ Cevap: ${randomItem.text}`;
      feedback.className = "feedback wrong";
    }
  };
}

// =========================
// SESLENDİRME
// =========================

// =========================
// SESLENDİRME (TANE TANE)
// =========================
function speakWord(text) {
  speechSynthesis.cancel(); // Öncekini durdur

  // Karakterleri ayır
  let characters = text.toLowerCase().split("");
  let index = 0;

  function playNext() {
    if (index >= characters.length) return;

    let char = characters[index];
    
    // Harfleri Almanca doğal okunuşuyla Google'a gönderiyoruz
    // Google'ın gizli okuma URL'si:
    let charToRead = char;
    if (char === ".") charToRead = "punkt";
    if (char === "@") charToRead = "ät";
    if (char === " ") charToRead = "pause";
    
    // Google TTS URL (İnternetin en kaliteli okuma motoru)
    let url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=de&client=tw-ob&q=${encodeURIComponent(charToRead)}`;
    
    const audio = new Audio(url);
    audio.play();

    audio.onended = () => {
      setTimeout(() => {
        index++;
        playNext();
      }, 700); // 700ms bekleme
    };
  }

  playNext();
}
// =========================
// GERİ BUTONLARI
// =========================

backToHome.addEventListener("click", () => {

  showScreen(homeScreen);

});

backToChapters.addEventListener("click", () => {

  if (currentMode === "buchstabieren") {

    showScreen(homeScreen);

  } else {

    showScreen(chapterScreen);

  }

});

// =========================
// SHUFFLE
// =========================

function shuffleArray(array) {

  for (
    let i = array.length - 1;
    i > 0;
    i--
  ) {

    const j =
      Math.floor(
        Math.random() * (i + 1)
      );

    [array[i], array[j]] =
      [array[j], array[i]];
  }

}

// =========================
// PROGRESS SYSTEM
// =========================

function loadProgress() {
  const savedProgress = localStorage.getItem("deutschA1Progress");

  if (savedProgress) {
    let parsed = JSON.parse(savedProgress);
    // Eski kaydedilmiş verilerde kilit sistemi yoksa diye varsayılan ekliyoruz
    if (!parsed.unlockedChapters) {
      parsed.unlockedChapters = {
        sentenceBuilder: 1,
        grammarTransformer: 1,
        miniDialogue: 1
      };
    }
    return parsed;
  }

  return {
    sentenceBuilder: {},
    grammarTransformer: {},
    miniDialogue: {},
    unlockedChapters: {
      sentenceBuilder: 1,
      grammarTransformer: 1,
      miniDialogue: 1
    }
  };
}

function saveProgress() {
  localStorage.setItem(
    "deutschA1Progress",
    JSON.stringify(progress)
  );
}

function getProgressKey() {
  return `${currentMode}-${currentChapter}`;
}

function getCompletedIds() {
  // Eğer mod buchstabieren ise, bölüm yerine "all" anahtarını kullan
  const chapterKey = currentMode === "buchstabieren" ? "all" : currentChapter;

  if (!progress[currentMode]) {
    progress[currentMode] = {};
  }

  if (!progress[currentMode][chapterKey]) {
    progress[currentMode][chapterKey] = [];
  }

  return progress[currentMode][chapterKey];
}

function markQuestionAsCompleted(questionId) {
  const completedIds = getCompletedIds();

  if (!completedIds.includes(questionId)) {
    completedIds.push(questionId);
  }

  saveProgress();
}

function resetChapterProgressIfFinished(allQuestions) {

  const completedIds = getCompletedIds();

  if (completedIds.length >= allQuestions.length) {

    progress[currentMode][currentChapter] = [];

    saveProgress();
  }
}