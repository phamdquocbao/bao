let yesScale = 1;
let noClickCount = 0;
let selectedDate = "";
let selectedTime = "";
let selectedFood = "";

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const typingText = document.getElementById("typingText");
const yayOverlay = document.getElementById("yayOverlay");
const proposalCard = document.getElementById("proposalCard");
const reactionText = document.getElementById("reactionText");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const musicText = musicToggle.querySelector(".music-text");
const noProgressDots = document.querySelectorAll(".no-progress span");
const initialNoText = noBtn.innerText;
const initialReactionText = reactionText.innerText;
const maxNoClicks = 4;

const questionText = "Will you go on a date with me? \u{1F97A}";

const noTexts = [
  "Are you sure? \u{1F97A}",
  "Think again \u{1F62D}",
  "Last chance \u{1F494}",
  "No disappeared \u{1F61D}"
];

const reactionTexts = [
  "Wait... that was not part of the plan.",
  "The Yes button is getting stronger.",
  "Careful. One more No and it is gone.",
  "Okay, No has officially left the chat."
];

// EmailJS config
const emailPublicKey = "YOUR_PUBLIC_KEY";
const emailServiceId = "YOUR_SERVICE_ID";
const emailTemplateId = "YOUR_TEMPLATE_ID";
const isEmailConfigured = ![emailPublicKey, emailServiceId, emailTemplateId].some(value => value.startsWith("YOUR_"));

if (window.emailjs && isEmailConfigured) {
  emailjs.init(emailPublicKey);
}

bgMusic.volume = 0.42;

musicToggle.addEventListener("click", toggleMusic);

document.addEventListener("pointerdown", () => {
  if (bgMusic.paused) {
    playMusic();
  }
}, { once: true });

bgMusic.addEventListener("error", () => {
  musicToggle.classList.remove("playing");
  musicText.innerText = "Add blue.mp3";
});

let textIndex = 0;
const questionChars = Array.from(questionText);

function typeQuestion() {
  if (textIndex < questionChars.length) {
    typingText.innerHTML += questionChars[textIndex];
    textIndex++;
    setTimeout(typeQuestion, 52);
  }
}

typeQuestion();

function playMusic() {
  return bgMusic.play()
    .then(() => {
      musicToggle.classList.add("playing");
      musicText.innerText = "Music on";
    })
    .catch(() => {
      musicToggle.classList.remove("playing");
      musicText.innerText = "Play music";
    });
}

function toggleMusic() {
  if (bgMusic.paused) {
    playMusic();
    return;
  }

  bgMusic.pause();
  musicToggle.classList.remove("playing");
  musicText.innerText = "Play music";
}

yesBtn.addEventListener("click", () => {
  celebrateYes();
});

noBtn.addEventListener("click", () => {
  makeYesBigger();
});

function makeYesBigger() {
  if (noClickCount >= maxNoClicks) {
    return;
  }

  noClickCount++;
  yesScale = 1 + noClickCount * 0.48;

  yesBtn.style.transform = `scale(${yesScale})`;
  yesBtn.style.boxShadow = `0 ${16 + noClickCount * 4}px ${36 + noClickCount * 8}px rgba(255, 79, 145, ${0.32 + noClickCount * 0.08})`;
  noBtn.style.transform = `scale(${Math.max(0.62, 1 - noClickCount * 0.12)})`;
  noBtn.innerText = noTexts[noClickCount - 1];
  reactionText.innerText = reactionTexts[noClickCount - 1];
  updateNoProgress();
  shakeProposalCard();
  burstAroundButton(noBtn, noClickCount + 2);

  if (noClickCount >= maxNoClicks) {
    noBtn.classList.add("vanish");
    noBtn.disabled = true;

    setTimeout(() => {
      noBtn.style.display = "none";
      yesBtn.innerText = "YES \u{1F496}";
      yesBtn.style.transform = "scale(3.15)";
    }, 420);
  }
}

function resetYesButton() {
  yesScale = 1;
  noClickCount = 0;
  yesBtn.removeAttribute("style");
  noBtn.removeAttribute("style");
  noBtn.classList.remove("vanish");
  noBtn.disabled = false;
  noBtn.style.display = "inline-block";
  noBtn.innerText = initialNoText;
  reactionText.innerText = initialReactionText;
  updateNoProgress();
}

function celebrateYes() {
  yayOverlay.classList.add("show");
  burstAroundButton(yesBtn, 14);

  if (window.confetti) {
    confetti({
      particleCount: 180,
      spread: 120,
      startVelocity: 45,
      origin: { y: 0.58 }
    });
  }

  setTimeout(() => {
    yayOverlay.classList.remove("show");
    resetYesButton();
    showPage(2);
  }, 1350);
}

function updateNoProgress() {
  noProgressDots.forEach((dot, index) => {
    dot.classList.toggle("active", index < noClickCount);
  });
}

function shakeProposalCard() {
  proposalCard.classList.remove("shake");
  void proposalCard.offsetWidth;
  proposalCard.classList.add("shake");
}

function burstAroundButton(button, count) {
  const rect = button.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  for (let index = 0; index < count; index++) {
    const heart = document.createElement("span");
    heart.className = "pop-heart";
    heart.innerHTML = "\u{1F496}";
    heart.style.left = `${centerX}px`;
    heart.style.top = `${centerY}px`;
    heart.style.setProperty("--heart-x", `${(Math.random() - 0.5) * 150}px`);
    heart.style.animationDelay = `${index * 0.035}s`;

    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1100);
  }
}

function showPage(pageNumber) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  document.querySelectorAll(".step").forEach(step => {
    step.classList.remove("active");
  });

  document.getElementById(`page${pageNumber}`).classList.add("active");
  setPageTheme(pageNumber);
  createPageSparkles();

  if (pageNumber <= 4) {
    document.querySelectorAll(".step")[pageNumber - 1].classList.add("active");
  }
}

function setPageTheme(pageNumber) {
  document.body.classList.remove("page-time", "page-food", "page-confirm", "page-success");

  if (pageNumber === 2) {
    document.body.classList.add("page-time");
  }

  if (pageNumber === 3) {
    document.body.classList.add("page-food");
  }

  if (pageNumber === 4) {
    document.body.classList.add("page-confirm");
  }
}

function createPageSparkles() {
  for (let index = 0; index < 10; index++) {
    const sparkle = document.createElement("span");
    sparkle.className = "page-sparkle";
    sparkle.innerHTML = index % 2 === 0 ? "\u{2726}" : "\u{1F496}";
    sparkle.style.left = `${Math.random() * 100}vw`;
    sparkle.style.top = `${Math.random() * 100}vh`;
    sparkle.style.animationDelay = `${index * 0.04}s`;

    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 1200);
  }
}

function goToFood() {
  selectedDate = document.getElementById("dateInput").value;
  selectedTime = document.getElementById("timeInput").value;

  if (!selectedDate || !selectedTime) {
    alert("Please choose both date and time \u{1F97A}");
    return;
  }

  showPage(3);
}

function chooseFood(food, selectedCard) {
  selectedFood = food;

  document.querySelectorAll(".food-card").forEach(card => {
    card.classList.remove("selected");
  });

  selectedCard.classList.add("selected");
  burstAroundButton(selectedCard, 8);

  document.getElementById("summaryDate").innerText = selectedDate;
  document.getElementById("summaryTime").innerText = selectedTime;
  document.getElementById("summaryFood").innerText = selectedFood;

  setTimeout(() => {
    showPage(4);
  }, 520);
}

function confirmSave() {
  fetch("https://script.google.com/macros/s/AKfycbxYfNr3cB17jnZ08nr-TfL2sGIRtEYH7jqHnVeEBU6OP9OoL4pwlFkT-hNW4weW8ADd/exec", {
    method: "POST",
    body: JSON.stringify({
      date: selectedDate,
      time: selectedTime,
      food: selectedFood
    })
  })
    .then(() => {
      showSuccess();
    })
    .catch(() => {
      alert("Khong gui duoc mail. Ban kiem tra lai Google Apps Script nhe!");
    });
}

function showSuccess() {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  document.querySelectorAll(".step").forEach(step => {
    step.classList.remove("active");
  });

  document.getElementById("successPage").classList.add("active");
  document.body.classList.remove("page-time", "page-food", "page-confirm");
  document.body.classList.add("page-success");
  createPageSparkles();

  if (window.confetti) {
    confetti({
      particleCount: 250,
      spread: 180,
      origin: { y: 0.6 }
    });
  }

  startFallingHearts();
}

function startFallingHearts() {
  setInterval(() => {
    const heart = document.createElement("div");
    heart.classList.add("falling-heart");
    heart.innerHTML = "\u{1F496}";

    heart.style.left = Math.random() * 100 + "vw";
    heart.style.animationDuration = Math.random() * 2 + 3 + "s";

    document.body.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 5000);
  }, 250);
}
