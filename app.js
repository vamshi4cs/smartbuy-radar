const toggle = document.getElementById("languageToggle");
const languages = ["en", "te", "hi"];
const nextLabel = { en: "తెలుగు", te: "हिन्दी", hi: "English" };
let currentLanguage = "en";

function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-en][data-te][data-hi]").forEach((element) => {
    element.textContent = element.dataset[language];
  });
  toggle.textContent = nextLabel[language];
  toggle.setAttribute("aria-label", "Switch language; current language: " + language);
}

toggle.addEventListener("click", () => {
  const nextIndex = (languages.indexOf(currentLanguage) + 1) % languages.length;
  setLanguage(languages[nextIndex]);
});

document.getElementById("year").textContent = new Date().getFullYear();
