const year = document.querySelector("#year");
const emailButton = document.querySelector("#copy-email");
const emailStatus = document.querySelector("#email-status");
let emailStatusTimer;

emailButton?.addEventListener("click", async () => {
  const email = emailButton.dataset.email;
  clearTimeout(emailStatusTimer);
  emailStatus.textContent = "";
  try {
    await navigator.clipboard.writeText(email);
    emailStatus.textContent = "Email address copied.";
    emailStatusTimer = setTimeout(() => { emailStatus.textContent = ""; }, 3000);
  } catch {
    emailStatus.textContent = `Copy manually: ${email}`;
  }
});

document.querySelectorAll(".copy-citation").forEach((button) => {
  const article = button.closest("article");
  const status = article.querySelector(".citation-status");
  let statusTimer;

  button.addEventListener("click", async () => {
    const authors = [...article.querySelectorAll(".publication-authors button")]
      .map((author) => author.textContent.trim()).join(", ");
    const title = article.querySelector("h3").textContent.trim().replace(/\.$/, "");
    const source = article.querySelector(".citation-source").textContent.trim();
    const doi = article.querySelector('a[href^="https://doi.org/"]')?.href;
    const citation = [`${authors}. ${title}. ${source}`, doi].filter(Boolean).join(" ");

    clearTimeout(statusTimer);
    status.textContent = "";
    try {
      await navigator.clipboard.writeText(citation);
      status.textContent = "Citation copied.";
      statusTimer = setTimeout(() => { status.textContent = ""; }, 3000);
    } catch {
      status.textContent = `Copy manually: ${citation}`;
    }
  });
});

const navLinks = [...document.querySelectorAll("nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

year.textContent = new Date().getFullYear();

const sectionObserver = new IntersectionObserver(
  (entries) => {
    if (window.scrollY < 120) {
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === "#about";
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      return;
    }

    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${visible.target.id}`;
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  },
  { rootMargin: "-25% 0px -60%", threshold: [0, 0.2, 0.6] }
);

sections.forEach((section) => sectionObserver.observe(section));
navLinks[0].setAttribute("aria-current", "true");

document.querySelectorAll('a[href="#"]').forEach((link) => {
  link.addEventListener("click", (event) => event.preventDefault());
});

const authorCard = document.querySelector("#author-card");
const authorName = authorCard?.querySelector("strong");
const authorAffiliation = authorCard?.querySelector(".author-affiliation");
const authorRole = authorCard?.querySelector(".author-role");
let activeAuthor;
let closeAuthorTimer;

function hideAuthorCard() {
  if (!activeAuthor) return;
  clearTimeout(closeAuthorTimer);
  activeAuthor?.removeAttribute("aria-describedby");
  activeAuthor = undefined;
  authorCard.hidden = true;
}

function positionAuthorCard() {
  const anchor = activeAuthor.getBoundingClientRect();
  const { width, height } = authorCard.getBoundingClientRect();
  const gap = 8;
  const left = Math.max(12, Math.min(anchor.left, document.documentElement.clientWidth - width - 12));
  const top = anchor.bottom + gap + height <= window.innerHeight
    ? anchor.bottom + gap
    : Math.max(8, anchor.top - gap - height);
  authorCard.style.left = `${left}px`;
  authorCard.style.top = `${top}px`;
}

function showAuthorCard(author) {
  hideAuthorCard();
  activeAuthor = author;
  authorName.textContent = author.textContent.trim();
  const affiliations = author.dataset.affiliation.split("\n").map((affiliation) => {
    const item = document.createElement("li");
    item.textContent = affiliation;
    return item;
  });
  authorAffiliation.replaceChildren(...affiliations);
  authorRole.textContent = author.dataset.role || "";
  authorRole.hidden = !author.dataset.role;
  authorCard.hidden = false;
  author.setAttribute("aria-describedby", authorCard.id);
  positionAuthorCard();
}

function scheduleAuthorCardClose() {
  clearTimeout(closeAuthorTimer);
  closeAuthorTimer = setTimeout(hideAuthorCard, 200);
}

document.querySelectorAll(".publication-authors button").forEach((author) => {
  author.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") showAuthorCard(author);
  });
  author.addEventListener("pointerleave", () => {
    if (activeAuthor === author && document.activeElement !== author) scheduleAuthorCardClose();
  });
  author.addEventListener("focus", () => showAuthorCard(author));
  author.addEventListener("blur", hideAuthorCard);
  author.addEventListener("click", () => showAuthorCard(author));
});

authorCard?.addEventListener("pointerenter", () => clearTimeout(closeAuthorTimer));
authorCard?.addEventListener("pointerleave", () => {
  if (document.activeElement !== activeAuthor) scheduleAuthorCardClose();
});
document.addEventListener("pointerdown", (event) => {
  if (activeAuthor && !activeAuthor.contains(event.target) && !authorCard.contains(event.target)) {
    hideAuthorCard();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideAuthorCard();
});
window.addEventListener("resize", hideAuthorCard);
window.addEventListener("scroll", () => {
  if (activeAuthor) positionAuthorCard();
}, { passive: true });
