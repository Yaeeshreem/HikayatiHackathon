let mediaRecorder;
let audioChunks = [];

let currentPage = 0;
let pages = [];
let images = [];

const loadingBox = document.getElementById("loadingBox");
const resultBox = document.getElementById("resultBox");
const slideImg = document.getElementById("slideImg");
const slideText = document.getElementById("slideText");
const pageIndicator = document.getElementById("pageIndicator");
const dotsBox = document.getElementById("dots");
const storyTitle = document.getElementById("storyTitle");
const moralText = document.getElementById("moralText");
const pdfBtn = document.getElementById("pdfBtn");

function showLoading(show) {
  loadingBox.style.display = show ? "flex" : "none";}

function showResult(show) {
  resultBox.style.display = show ? "block" : "none";}

function renderPage() {
  if (!pages.length) return;
  const page = pages[currentPage];
  slideText.textContent = page.text || "";
  slideImg.src = images[currentPage] || "";
  pageIndicator.textContent = `Page ${currentPage + 1}/${pages.length}`;
  dotsBox.innerHTML = "";
  pages.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "dot" + (i === currentPage ? " active" : "");
    d.onclick = () => {
      currentPage = i;
      renderPage();};
    dotsBox.appendChild(d);
  });}

async function sendAudioToBackend(file) {
  showLoading(true);
  showResult(false);
  const formData = new FormData();
  formData.append("audio", file);
  const res = await fetch("/api/process", {
    method: "POST",
    body: formData
  });
  const data = await res.json();
  showLoading(false);
  if (data.error) {
    alert(data.error);
    return;
}
  pages = data.pages || [];
  images = data.images || [];
  currentPage = 0;
  storyTitle.textContent = data.title || "Your Story";
  moralText.textContent = data.moral || "";
  pdfBtn.href = data.pdf_url || "#";
  showResult(true);
  renderPage();
}

document.getElementById("audioFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  await sendAudioToBackend(file);
});
document.getElementById("recordBtn").addEventListener("click", async () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    return;
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  mediaRecorder = new MediaRecorder(stream);
  audioChunks = [];
  mediaRecorder.ondataavailable = (event) => {
    audioChunks.push(event.data);
  };
  mediaRecorder.onstop = async () => {
    const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
    const file = new File([audioBlob], "recording.webm", { type: "audio/webm" });
    await sendAudioToBackend(file);
  };
  mediaRecorder.start();
  alert("Recording started 🎙️\nClick again to stop.");
});

document.getElementById("prevBtn").addEventListener("click", () => {
  if (!pages.length) return;
  currentPage = (currentPage - 1 + pages.length) % pages.length;
  renderPage();
});
document.getElementById("nextBtn").addEventListener("click", () => {
  if (!pages.length) return;
  currentPage = (currentPage + 1) % pages.length;
  renderPage();
});

document.getElementById("tryAgainBtn").addEventListener("click", () => {
  location.reload();
});
