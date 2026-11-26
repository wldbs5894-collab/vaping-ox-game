import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getDatabase, ref, set, get, update, onValue } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAGqS7mX2Drte99jXrUuNkkIOrn0jaYcow",
  authDomain: "vaping-ox-game.firebaseapp.com",
  projectId: "vaping-ox-game",
  databaseURL: "https://vaping-ox-game-default-rtdb.asia-southeast1.firebasedatabase.app",
  storageBucket: "vaping-ox-game.firebasestorage.app",
  messagingSenderId: "126117986754",
  appId: "1:126117986754:web:e39cf57c3a379f65a2565b",
  measurementId: "G-GZ2663EQRC"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const questions = [
  { q: "연초 담뱃잎이 아니라 '유사 니코틴(메틸니코틴 등)'으로 만든 액상은 니코틴이 아니므로 안전하고 중독되지 않는다.", a: "X", exp: "화학구조만 바꾼 유사 물질일 뿐 동일한 중독성과 독성을 가지며 안전성이 검증되지 않았습니다." },
  { q: "'무니코틴(0mg)'이라고 적혀 판매되는 과일향 액상 기기에서는 발암물질이 전혀 나오지 않는다.", a: "X", exp: "액상 용매와 향료가 가열되면서 포름알데히드 등 1급 발암물질이 생성되며 실제 니코틴이 검출되기도 합니다." },
  { q: "액상형 전자담배는 일반 연초 담배보다 화학물질이 훨씬 적게 들어 있어 건강에 큰 무리가 없다.", a: "X", exp: "가열 과정에서 수십 종의 미세입자, 중금속, 휘발성 유기화합물이 발생해 호흡기·심혈관계에 치명적입니다." },
  { q: "전자담배는 일반 담배처럼 피우고 난 뒤 목 따가움, 마른기침, 두통 같은 신체 부작용이 나타나지 않는다.", a: "X", exp: "프로필렌글리콜과 글리세린이 호흡기 점막을 자극해 구강 건조, 인후통, 기침, 메스꺼움을 유발합니다." },
  { q: "무니코틴·유사 니코틴 액상형 전자담배로 시작하더라도 나중에 일반 연초 담배를 피우게 될 가능성(관문 효과)이 높아진다.", a: "O", exp: "흡입 습관과 목 넘김 자극에 익숙해지면서 고농도 니코틴 액상이나 일반 담배로 넘어가는 관문 역할을 합니다." },
  { q: "일반 담배와 액상형 전자담배를 번갈아 피우는 것(이중 사용)은 일반 담배만 피우는 것보다 위험이 줄어든다.", a: "X", exp: "이중 사용자는 니코틴 노출량이 오히려 늘어나고 심장·폐 질환 위험이 단독 흡연자보다 더 높아집니다." },
  { q: "유사·무니코틴 전자담배 사용자가 내뿜는 연기는 단순한 수증기이므로 실내에서 피워도 주변 사람에게 해가 없다.", a: "X", exp: "기화된 에어로졸 속 미세독성물질이 실내 공기와 옷·벽지에 남아 2·3차 흡연 피해를 유발합니다." },
  { q: "SNS에서 파는 '비타민 스틱·아로마 흡입기'는 식약처가 인정한 안전한 금연 보조기기다.", a: "X", exp: "식약처는 어떤 액상형 전자담배나 비타민 흡입기도 금연 보조기기로 승인한 적이 없습니다." },
  { q: "2026년 담배사업법 개정 이후에도 규제를 피한 유사·무니코틴 제품이 유통되고 있어, 법적 담배가 아니라는 광고만 믿고 사면 위험하다.", a: "O", exp: "법망을 피한 풍선 효과 제품일 뿐 인체 유해성은 동일하며 청소년 사용 시 중독·건강 피해로 직결됩니다." },
  { q: "전자담배에 들어가는 리튬 배터리는 폭발 위험이 있으며, 액상을 영유아·반려동물이 삼키면 중독 사고가 날 수 있다.", a: "O", exp: "기기 폭발 화상 사고 및 잔류 액상에 의한 급성 독성 사고가 실제로 빈번하게 발생합니다." }
];

let timerInterval;

// === [1] 진행자(host.html) 로직 ===
if (document.getElementById("host-container")) {
  set(ref(db, "game"), { status: "waiting", currentIndex: 0, players: {} });

  onValue(ref(db, "game/players"), (snapshot) => {
    const players = snapshot.val() || {};
    const list = Object.values(players);
    document.getElementById("player-count").innerText = list.length;
    document.getElementById("player-list").innerHTML = list.map(p => `<li>${p.name}</li>`).join("");
    document.getElementById("answer-count").innerText = list.filter(p => p.answer !== "").length;
  });

  document.getElementById("start-btn").onclick = () => startQuestion(0);
  document.getElementById("show-answer-btn").onclick = () => finishQuestion();

  function startQuestion(index) {
    if (index >= questions.length) {
      alert("모든 퀴즈가 종료되었습니다!");
      return;
    }
    get(ref(db, "game/players")).then((snap) => {
      const players = snap.val() || {};
      Object.keys(players).forEach(id => {
        update(ref(db, `game/players/${id}`), { answer: "" });
      });
    });

    update(ref(db, "game"), { status: "playing", currentIndex: index });
    document.getElementById("waiting-screen").style.display = "none";
    document.getElementById("result-screen").style.display = "none";
    document.getElementById("quiz-screen").style.display = "block";
    document.getElementById("q-number").innerText = `${index + 1} / ${questions.length}`;
    document.getElementById("q-text").innerText = questions[index].q;

    let timeLeft = 15;
    document.getElementById("timer").innerText = timeLeft;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timeLeft--;
      document.getElementById("timer").innerText = timeLeft;
      if (timeLeft <= 0) finishQuestion();
    }, 1000);
  }

  function finishQuestion() {
    clearInterval(timerInterval);
    get(ref(db, "game")).then((snap) => {
      const data = snap.val();
      const idx = data.currentIndex;
      const correct = questions[idx].a;
      const players = data.players || {};

      Object.keys(players).forEach(id => {
        if (players[id].answer === correct) {
          players[id].score += 100;
          update(ref(db, `game/players/${id}`), { score: players[id].score });
        }
      });

      update(ref(db, "game"), { status: "result" });
      document.getElementById("quiz-screen").style.display = "none";
      document.getElementById("result-screen").style.display = "block";
      document.getElementById("correct-answer").innerText = `정답: ${correct}`;
      document.getElementById("explanation-text").innerText = questions[idx].exp;

      const sorted = Object.values(players).sort((a, b) => b.score - a.score).slice(0, 5);
      document.getElementById("leaderboard").innerHTML = sorted.map(p => `<li>${p.name} - ${p.score}점</li>`).join("");

      document.getElementById("next-btn").onclick = () => startQuestion(idx + 1);
    });
  }
}

// === [2] 학생(index.html) 로직 ===
if (document.getElementById("student-container")) {
  let myId = null;

  document.getElementById("join-btn").onclick = () => {
    const name = document.getElementById("nickname-input").value.trim();
    if (!name) return alert("이름을 입력하세요!");
    myId = "user_" + Date.now();
    set(ref(db, `game/players/${myId}`), { name: name, answer: "", score: 0 });
    document.getElementById("login-screen").style.display = "none";
    document.getElementById("wait-screen").style.display = "block";
  };

  document.getElementById("btn-o").onclick = () => submitAnswer("O");
  document.getElementById("btn-x").onclick = () => submitAnswer("X");

  function submitAnswer(ans) {
    if (!myId) return;
    update(ref(db, `game/players/${myId}`), { answer: ans });
    document.getElementById("play-screen").style.display = "none";
    document.getElementById("wait-msg").innerText = `[${ans}] 선택 완료! 결과를 기다리세요.`;
    document.getElementById("wait-screen").style.display = "block";
  }

  onValue(ref(db, "game"), (snap) => {
    const data = snap.val();
    if (!data || !myId) return;
    const me = data.players ? data.players[myId] : null;
    if (!me) return;

    if (data.status === "playing" && me.answer === "") {
      document.getElementById("wait-screen").style.display = "none";
      document.getElementById("feedback-screen").style.display = "none";
      document.getElementById("play-screen").style.display = "block";
      document.getElementById("student-q-num").innerText = `${data.currentIndex + 1}번 문제`;
    } else if (data.status === "result") {
      document.getElementById("wait-screen").style.display = "none";
      document.getElementById("play-screen").style.display = "none";
      document.getElementById("feedback-screen").style.display = "block";
      const correct = questions[data.currentIndex].a;
      document.getElementById("result-msg").innerText = me.answer === correct ? "정답입니다! (+100점)" : `아쉽네요! 정답은 ${correct}입니다.`;
      document.getElementById("student-exp").innerText = questions[data.currentIndex].exp;
      document.getElementById("my-score").innerText = me.score;
    }
  });
}