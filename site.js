"use strict";

const mobileNav = document.querySelector(".mobile-nav");
if (mobileNav) {
  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => { mobileNav.open = false; });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileNav.open) {
      mobileNav.open = false;
      mobileNav.querySelector("summary").focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (mobileNav.open && !mobileNav.contains(event.target)) mobileNav.open = false;
  });
}

const printButton = document.querySelector(".js-print");
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => {
    document.body.classList.add("print-program");
    window.print();
  });
  window.addEventListener("afterprint", () => {
    document.body.classList.remove("print-program");
  });
}
