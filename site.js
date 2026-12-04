"use strict";

const mobileMenu = document.querySelector(".mobile-nav");
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => { mobileMenu.open = false; });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.open) {
    mobileMenu.open = false;
    mobileMenu.querySelector("summary").focus();
  }
});

const organization = document.getElementById("org");
const category = document.getElementById("kind");
const details = document.getElementById("detail");
const feedback = document.getElementById("feedback");
const manual = document.getElementById("copy-manual");
const manualText = document.getElementById("copy-text");

function getInquiry() {
  for (const field of [organization, category, details]) {
    field.setCustomValidity(field.value.trim() ? "" : "항목을 작성해 주세요.");
    if (!field.reportValidity()) return null;
  }
  return [
    "한국AI부정방지협회 기관·기업 문의서", "",
    "기관·기업명: " + organization.value.trim(),
    "문의 분야: " + category.value, "",
    "문의 내용", details.value.trim()
  ].join("\n");
}

for (const field of [organization, category, details]) {
  field.addEventListener("input", () => {
    field.setCustomValidity("");
    feedback.textContent = "";
    manual.hidden = true;
  });
}
document.querySelector(".inquiry-actions").hidden = false;

document.getElementById("download").addEventListener("click", () => {
  const text = getInquiry();
  if (!text) return;
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], {type: "text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "KAIMPA_기관문의서.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  feedback.textContent = "문의서 다운로드를 요청했습니다. 작성 내용은 기기에만 저장됩니다.";
});

document.getElementById("copy").addEventListener("click", async () => {
  const text = getInquiry();
  if (!text) return;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = "문의서 내용을 복사했습니다.";
      return;
    } catch {
      // The visitor can still select and copy the complete inquiry below.
    }
  }
  manual.hidden = false;
  manualText.value = text;
  manualText.focus();
  manualText.select();
  feedback.textContent = "아래 선택된 내용을 복사해 주세요.";
});
