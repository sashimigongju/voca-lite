let vocabularyData = {};

const unitSelect = document.getElementById("unitSelect");
const studentNameInput = document.getElementById("studentName");
const makeTestButton = document.getElementById("makeTestButton");
const printButton = document.getElementById("printButton");
const testPaper = document.getElementById("testPaper");

async function loadVocabularyData() {
  try {
    const response = await fetch("words.json");

    if (!response.ok) {
      throw new Error("words.json 파일을 찾을 수 없습니다.");
    }

    vocabularyData = await response.json();

    const units = vocabularyData.units;

    Object.keys(units).forEach((unitNumber) => {
      const option = document.createElement("option");

      option.value = unitNumber;
      option.textContent =
        `Unit ${unitNumber} (${units[unitNumber].length}단어)`;

      unitSelect.appendChild(option);
    });
  } catch (error) {
    console.error(error);

    testPaper.innerHTML = `
      <p class="empty-message">
        단어 데이터를 불러오지 못했습니다.<br>
        words.json 파일의 위치와 내용을 확인해 주세요.
      </p>
    `;
  }
}

function makeTestPaper() {
  const selectedUnit = unitSelect.value;
  const studentName = studentNameInput.value.trim();

  if (!selectedUnit) {
    alert("Unit을 선택해 주세요.");
    return;
  }

  const words = vocabularyData.units[selectedUnit];

  const displayName = studentName || "________________";

  const wordHtml = words
    .map((word, index) => {
      return `
        <div class="word-item">
          <span class="word-number">${index + 1}.</span>
          <strong>${word}</strong>
          <span class="answer-line"></span>
        </div>
      `;
    })
    .join("");

  testPaper.innerHTML = `
    <h2 class="paper-title">
      능률보카 어원편 Lite Unit ${selectedUnit} 시험지
    </h2>

    <div class="paper-info">
      <span>이름: ${displayName}</span>
      <span>점수: ______ / ${words.length}</span>
    </div>

    <div class="word-list">
      ${wordHtml}
    </div>
  `;
}

makeTestButton.addEventListener("click", makeTestPaper);

printButton.addEventListener("click", () => {
  if (!unitSelect.value) {
    alert("먼저 Unit을 선택하고 시험지를 만들어 주세요.");
    return;
  }

  window.print();
});

loadVocabularyData();
console.log("단어 데이터 검증 시작");

fetch("words.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("words.json 파일을 찾을 수 없습니다.");
    }

    return response.json();
  })
  .then((data) => {
    const unitNumbers = Object.keys(data.units);
    const expectedUnits = Array.from(
      { length: 35 },
      (_, index) => String(index + 1)
    );

    const missingUnits = expectedUnits.filter(
      (unit) => !unitNumbers.includes(unit)
    );

    const extraUnits = unitNumbers.filter(
      (unit) => !expectedUnits.includes(unit)
    );

    if (missingUnits.length > 0) {
      console.error("없는 Unit:", missingUnits);
    }

    if (extraUnits.length > 0) {
      console.error("잘못된 Unit:", extraUnits);
    }

    expectedUnits.forEach((unit) => {
      const words = data.units[unit];

      if (words) {
        console.log(`Unit ${unit}: ${words.length}개`);
      }
    });

    if (missingUnits.length === 0 && extraUnits.length === 0) {
      console.log("✅ Unit 1~35 데이터 검증 완료");
    }
  })
  .catch((error) => {
    console.error("❌ words.json 오류:", error);
  });
  