/* ==== Data ==== */
/* ganti nama file gift1.gif..gift6.gif sesuai file yang kamu punya.
   Pastikan semua file ada di folder yang sama dengan index.html */
const data = [
  { tanya: "Cinta aku ga?", jawab: "Hehehe aku tau kok sayang ❤️", gift: "gift1.gif" },
  { tanya: "Kalau aku jadi kuyang kamu masih sayang ga?", jawab: "Awwww sayang banget ya 😳💕", gift: "gift2.gif" },
  { tanya: "Kalau jadi babi? Kamu masih sayang?", jawab: "Segitu besarnya ya rasa sayangnya 😭💕", gift: "gift3.gif" },
  { tanya: "Kalau aku jadi batu? Kamu masih sayang juga kah?", jawab: "Iiihhhh kamu sesayangg itu sama aku ya hehehe 😳❤️", gift: "gift4.gif" },
  { tanya: "Kalau aku peluk suga kamu masih sayang?", jawab: "Omg kamu ternyata sesayang itu, tapi tenang kamu tetap jadi satu satunya kok 💗", gift: "gift5.gif" },
  // tambahkan entry jika perlu (gift6, dst)
];

const totalGifts = data.length; // for final gallery

/* ==== Element references ==== */
const questionText = document.getElementById("question");
const gifImg = document.getElementById("gif");
const answerEl = document.getElementById("answer");
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const nextBtn = document.getElementById("next-btn");
const wrapper = document.getElementById("wrapper");
const yesSound = document.getElementById("yes-sound");

/* ==== State ==== */
let current = 0;
let noClickedOnce = false;

/* ==== Initialize UI ==== */
function safeSetGif(src) {
  // cek apakah file tersedia (attempt load); jika tidak, gunakan fallback
  gifImg.style.opacity = 0;
  const tmp = new Image();
  tmp.onload = () => {
    gifImg.src = src;
    // tampilkan setelah load
    requestAnimationFrame(() => {
      gifImg.style.transform = "translateY(0)";
      gifImg.style.opacity = 1;
    });
  };
  tmp.onerror = () => {
    // fallback gif jika tidak ada
    gifImg.src = "gift-fallback.gif"; // jika tidak ada, tampilkan fallback (buat file fallback atau ubah path)
    gifImg.style.opacity = 1;
  };
  tmp.src = src;
}

function renderCurrent() {
  // untuk transisi halus, kita toggle classes
  questionText.classList.add("hidden");
  gifImg.classList.add("hidden");
  answerEl.classList.add("hidden");

  setTimeout(() => {
    questionText.textContent = data[current].tanya;
    safeSetGif(data[current].gift);
    answerEl.textContent = "";
    answerEl.style.visibility = "hidden";

    // show elements
    questionText.classList.remove("hidden");
    gifImg.classList.remove("hidden");
    answerEl.classList.remove("hidden");

  }, 250);
}

/* tampilkan pertanyaan pertama */
renderCurrent();

/* ==== Sound play helper ==== */
function playYesSound() {
  if (!yesSound) return;
  try {
    yesSound.pause();
    yesSound.currentTime = 0;
    const playPromise = yesSound.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // could be autoplay restriction — but click should allow
        console.warn("Audio play prevented:", err);
      });
    }
  } catch (e) {
    console.warn("Audio error", e);
  }
}

/* ==== Button behaviors ==== */

/* YES click: show answer (permanen until next clicked) and play sound */
yesBtn.addEventListener("click", (e) => {
  // tampilkan jawaban
  answerEl.textContent = data[current].jawab;
  answerEl.style.visibility = "visible";

  // Visual: sedikit 'pop' pada gif sebagai reaksi
  gifImg.style.transform = "scale(1.02)";
  setTimeout(() => { gifImg.style.transform = "scale(1)"; }, 220);

  // play sound
  playYesSound();

  // sembunyikan tombol yes/no, tampilkan Next
  yesBtn.style.pointerEvents = "auto";
  yesBtn.style.opacity = "1";

  yesBtn.style.display = "none";
  noBtn.style.display = "none";
  nextBtn.style.display = "inline-block";
});

/* NO click: mulai mode evasive — tombol NO akan terbang acak saat mouseover
   but we only enable the evasive behavior after user clicked it once */
noBtn.addEventListener("click", (e) => {
  // set flag to start evasive behavior
  noClickedOnce = true;

  // sedikit reaksi
  noBtn.style.transform = "translateY(-6px)";
  setTimeout(() => { noBtn.style.transform = "translateY(0)"; }, 180);
});

/* mouseover handler for NO — only active once clicked previously */
noBtn.addEventListener("mouseover", (e) => {
  if (!noClickedOnce) return;
  // pindahkan ke posisi acak di dalam wrapper, tapi constrained agar tetap terlihat
  const wrapRect = wrapper.getBoundingClientRect();
  const btnW = noBtn.offsetWidth;
  const btnH = noBtn.offsetHeight;

  const minX = wrapRect.left + 12;
  const maxX = wrapRect.right - btnW - 12;
  const minY = wrapRect.top + 120;
  const maxY = wrapRect.bottom - btnH - 60;

  const randX = Math.random() * (maxX - minX) + minX;
  const randY = Math.random() * (maxY - minY) + minY;

  // convert to wrapper-relative position
  const left = randX - wrapRect.left;
  const top = randY - wrapRect.top;

  noBtn.style.position = "absolute";
  noBtn.style.left = left + "px";
  noBtn.style.top = top + "px";
});

/* NEXT click: maju ke pertanyaan berikutnya; jika selesai, tampilkan final gallery */
nextBtn.addEventListener("click", (e) => {
  current++;
  if (current < data.length) {
    // restore button positions & visibility (yes on left, no on right)
    yesBtn.style.display = "inline-block";
    noBtn.style.display = "inline-block";
    // reset absolute pos for noBtn to right
    noBtn.style.position = "absolute";
    noBtn.style.left = "auto";
    noBtn.style.right = "28px";
    noBtn.style.top = "auto";
    noClickedOnce = false;

    // hide next
    nextBtn.style.display = "none";

    // render next content with transition
    renderCurrent();
  } else {
    // semua pertanyaan selesai => tampilkan pesan akhir, dan gallery semua gift
    questionText.textContent = "UDAH SELESAI 😭❤️";
    answerEl.textContent = "Kamu lucu banget sumpah 😳💕";
    answerEl.style.visibility = "visible";
    yesBtn.style.display = "none";
    noBtn.style.display = "none";
    nextBtn.style.display = "none";

    // append di bawah answer
    wrapper.appendChild(gallery);
    // Kita juga scroll animasi kecil
    gallery.scrollIntoView({ behavior: "smooth", block: "end" });
  }
});

/* ==== Particles hearts (canvas) ==== */
(function initHearts(){
  const canvas = document.getElementById("heart-canvas");
  const ctx = canvas.getContext("2d");
  let W, H, particles;

  function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  window.addEventListener("resize", resize);
  resize();

  function rand(min, max){ return Math.random()*(max-min)+min; }

  function Heart(){
    this.x = rand(0, W);
    this.y = rand(-H, -20);
    this.size = rand(10, 28);
    this.speedY = rand(10, 30) / 100; // pelan
    this.speedX = rand(-0.3, 0.3);
    this.alpha = rand(0.6, 1);
    this.hue = Math.floor(rand(320, 360));
    this.draw = function(){
      ctx.save();
      ctx.globalAlpha = this.alpha * 0.95;
      ctx.translate(this.x, this.y);
      ctx.scale(this.size/24, this.size/24);
      // draw simple heart path
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.bezierCurveTo(12,-34, 44,-20, 0,34);
      ctx.bezierCurveTo(-44,-20, -12,-34, 0,-10);
      ctx.closePath();
      ctx.fillStyle = `hsla(${this.hue}, 90%, 60%, ${this.alpha})`;
      ctx.shadowColor = `hsla(${this.hue}, 100%, 70%, ${this.alpha})`;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.restore();
    };
    this.update = function(){
      this.y += this.speedY;
      this.x += this.speedX;
      this.alpha -= 0.0006;
      if(this.y > H + 40 || this.alpha <= 0){
        this.x = rand(0, W);
        this.y = rand(-H, -20);
        this.alpha = rand(0.6, 1);
        this.size = rand(10, 28);
        this.speedY = rand(10, 30)/100;
      }
    };
  }

  particles = [];
  for(let i=0;i<32;i++) particles.push(new Heart());

  function animate(){
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<particles.length;i++){
      particles[i].update();
      particles[i].draw();
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ==== Accessibility / Prevent accidental drags ==== */
gifImg.draggable = false;

