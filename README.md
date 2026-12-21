# clip-kamai

## क्लिपकमाई चलाने का तरीका

यह परीक्षण ऐप `public/index.html` से चलता है। `server.js` Express सर्वर और `/api/chat` AI चैट API देता है। असली भुगतान चालू नहीं है।

### लोकल रन

1. `npm install` चलाएँ।
2. `OPENAI_API_KEY` environment variable में OpenAI API key सेट करें (चैट के लिए)।
3. `npm start` चलाएँ और `http://localhost:3000` खोलें।

### Firebase सेटअप

`public/index.html` में `config` object में अपने Firebase project's `apiKey`, `authDomain`, `projectId`, और `appId` भरें। Firebase Authentication में Email/Password और Google sign-in चालू करें, Firestore database बनाएँ, और अपने स्थानीय या Render domain को Authentication के Authorized domains में जोड़ें।

### Render पर डिप्लॉय

GitHub repository को Render में **New > Web Service** से जोड़ें। Build command `npm install` और Start command `npm start` रखें। Render के Environment में `OPENAI_API_KEY` सेट करें। ऐप में वीडियो दिखाने के लिए `public/clip1.mp4` और `public/clip2.mp4` जोड़ें।

**महत्वपूर्ण:** वीडियो देखने का इनाम और बैलेंस ब्राउज़र से Firestore में लिखा जाता है। इसे भरोसेमंद भुगतान या वास्तविक धन के लिए इस्तेमाल न करें; इसके लिए सर्वर-साइड सत्यापन और सुरक्षित भुगतान प्रणाली आवश्यक है।

मूल परीक्षण प्रोटोटाइप का HTML नीचे रखा गया है; डिप्लॉयमेंट के लिए ऊपर बताया गया `public/index.html` उपयोग करें।

## Android app shell

Android package बनाने के लिए Node dependencies install करें:

```bash
npm install
npm run android:add
npm run android:sync
npm run android:open
```

Android Studio में project open होने के बाद Gradle sync करें और **Build > Build APK(s)** से APK बनाएं। यह shell फिलहाल `public/` की वेब फाइलें bundle करता है। चैट API के लिए deployed server URL जोड़ने की ज़रूरत होगी; Firebase config भी Android app में भरना होगा।
<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0f5c4d">
<title>क्लिपकमाई</title>
<style>
body{margin:0;font-family:system-ui,sans-serif;background:#eef5f2;color:#14231f;padding-bottom:80px}
header{background:#0f5c4d;color:#fff;padding:16px;font-size:1.4rem;font-weight:700}
.page{display:none;padding:16px;max-width:520px;margin:auto}
.page.on{display:block}
.card{background:#fff;border-radius:10px;padding:12px;margin-bottom:14px}
video{width:100%;border-radius:6px;background:#000}
.s{color:#0f5c4d;font-weight:600}
input,.page button{box-sizing:border-box;width:100%;padding:12px;margin:6px 0;font-size:1rem}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#fff;border-top:1px solid #cbdcd6}
nav button{flex:1;padding:16px 4px;border:0;background:none;font-size:.95rem}
</style>
</head>
<body>
<header>क्लिपकमाई</header>
<main>
  <section id="home" class="page on"></section>
  <section id="wallet" class="page">
    <h2>वॉलेट</h2>
    <p>बैलेंस: ₹<span id="bal">0.00</span></p>
    <p>देखे गए वीडियो: <span id="cnt">0</span></p>
  </section>
  <section id="withdraw" class="page">
    <h2>निकासी</h2>
    <p>कम से कम ₹50, यूपीआई से।</p>
    <input id="upi" placeholder="यूपीआई आईडी">
    <button onclick="wd()">निकासी माँगें</button>
    <p id="msg"></p>
  </section>
  <section id="about" class="page">
    <h2>हमारे बारे में</h2>
    <p>क्लिपकमाई अभी टेस्टिंग में है। असली भुगतान अभी चालू नहीं है।</p>
  </section>
</main>
<nav>
  <button onclick="go('home')">होम</button>
  <button onclick="go('wallet')">वॉलेट</button>
  <button onclick="go('withdraw')">निकासी</button>
  <button onclick="go('about')">हमारे बारे में</button>
</nav>
<script>
const VIDEOS = [
  { id: "v1", title: "क्लिप 1", src: "clip1.mp4" },
  { id: "v2", title: "क्लिप 2", src: "clip2.mp4" }
];
const RATE = 0.10;
const MIN = 50;
const $ = id => document.getElementById(id);

let d;
try { d = JSON.parse(localStorage.getItem("ck")); } catch {}
if (!d || !Number.isFinite(d.bal) || !Array.isArray(d.seen)) d = { bal: 0, seen: [] };

function show() {
  $("bal").textContent = d.bal.toFixed(2);
  $("cnt").textContent = d.seen.length;
}
function save() {
  try { localStorage.setItem("ck", JSON.stringify(d)); } catch {}
  show();
}
function go(page) {
  document.querySelectorAll(".page").forEach(x => x.classList.remove("on"));
  document.querySelectorAll("video").forEach(v => v.pause());
  $(page).classList.add("on");
}
function wd() {
  if (d.bal < MIN) $("msg").textContent = "अभी ₹" + MIN + " पूरे नहीं हुए।";
  else if (!$("upi").value.trim()) $("msg").textContent = "यूपीआई आईडी डालें।";
  else $("msg").textContent = "भुगतान अभी चालू नहीं है, इसलिए रिक्वेस्ट दर्ज नहीं हुई।";
}

VIDEOS.forEach(info => {
  const card = document.createElement("div");
  card.className = "card";
  const title = document.createElement("h3");
  title.textContent = info.title;
  const video = document.createElement("video");
  video.src = info.src;
  video.controls = true;
  video.playsInline = true;
  video.setAttribute("controlslist", "nodownload");
  const status = document.createElement("p");
  status.className = "s";
  card.append(title, video, status);
  $("home").appendChild(card);

  let verified = 0, prev = 0, prevWall = 0;
  const sample = () => {
    prev = video.currentTime;
    prevWall = performance.now() / 1000;
  };
  const reject = () => {
    video.currentTime = verified;
    sample();
  };

  video.addEventListener("play", sample);
  video.addEventListener("seeked", sample);
  video.addEventListener("ratechange", () => {
    if (video.playbackRate !== 1) video.playbackRate = 1;
  });
  video.addEventListener("seeking", () => {
    if (video.currentTime > verified + 0.5) reject();
  });
  video.addEventListener("timeupdate", () => {
    if (video.paused || video.seeking) return;
    const elapsed = performance.now() / 1000 - prevWall;
    if (video.currentTime - prev > elapsed + 0.75) return reject();
    if (video.currentTime <= verified + elapsed + 0.75)
      verified = Math.max(verified, video.currentTime);
    sample();
  });
  video.addEventListener("ended", () => {
    if (d.seen.includes(info.id)) {
      status.textContent = "पहले ही देख चुके हैं।";
    } else if (!Number.isFinite(video.duration) || verified < video.duration - 1.5) {
      status.textContent = "वीडियो पूरा चलाएँ, फिर इनाम मिलेगा।";
    } else {
      d.seen.push(info.id);
      d.bal = Math.round((d.bal + RATE) * 100) / 100;
      save();
      status.textContent = "10 पैसे जुड़ गए!";
    }
  });
});
show();
</script>
</body>
</html>

