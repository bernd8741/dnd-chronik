(() => {
  "use strict";
  const data = window.CHRONIK;
  if (!data || !Array.isArray(data.chapters) || !Array.isArray(data.characters)) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]));
  const chapterList = $("#chapter-list");
  const reader = $("#kapitel-leser");
  let active = Math.max(0, data.chapters.length - 1);
  const readerAudio = $("#reader-audio");
  const readerAudioWrap = $("#reader-audio-wrap");
  const readerAudioDownload = $("#reader-audio-download");
  const readerGallery = $("#reader-gallery");
  const readerGalleryList = $("#reader-gallery-list");

  function chapterDate(chapter) {
    if (chapter.date) {
      const parsed = new Date(`${chapter.date}T12:00:00`);
      if (!Number.isNaN(parsed.valueOf())) {
        return new Intl.DateTimeFormat("de-AT", {day:"2-digit", month:"long", year:"numeric"}).format(parsed) + (chapter.time ? ` · ${chapter.time} Uhr` : "");
      }
    }
    return chapter.dateLabel || "Datum noch offen";
  }


  function renderDmTribute() {
    const mount = $("#dm-tribute-banner");
    const tribute = data.website && data.website.dmTribute;
    if (!mount || !tribute || !tribute.image) return;
    mount.innerHTML = `
      <details class="sidebar-dm-tribute">
        <summary class="sidebar-dm-teaser">
          <img src="${esc(tribute.image)}" alt="${esc(tribute.imageAlt || "Dungeon Master")}" loading="lazy" decoding="async">
          <span class="sidebar-dm-headings">
            <span class="sidebar-dm-eyebrow">Unser Dungeon Master</span>
            <strong>${esc(tribute.title || "Der Hüter der Geschichten")}</strong>
            <small>Die Geschichte hinter den Geschichten</small>
          </span>
          <span class="sidebar-dm-toggle" aria-hidden="true">⌄</span>
        </summary>
        <div class="sidebar-dm-story">
          ${(Array.isArray(tribute.paragraphs) ? tribute.paragraphs : []).map(p => "<p>" + esc(p) + "</p>").join("")}
        </div>
      </details>`;
  }

  function renderChapters() {
    chapterList.innerHTML = data.chapters.map((chapter, index) => `
      <button type="button" class="chapter-nav-item ${index === active ? "is-active" : ""}" data-chapter="${index}" aria-current="${index === active ? "true" : "false"}">
        <span class="chapter-nav-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="chapter-nav-text"><span class="chapter-nav-kicker">${esc(chapter.label)}</span><strong>${esc(chapter.title)}</strong><small>${esc(chapterDate(chapter))}</small></span>
        <span class="chapter-nav-arrow" aria-hidden="true">↗</span>
      </button>`).join("");
    $("#hero-chapter-count").textContent = $("#chapter-counter").textContent = String(data.chapters.length).padStart(2,"0");
  }

  function renderReader() {
    const chapter = data.chapters[active];

    // Stoppe die alte Hörfassung sofort, bevor ein anderes Kapitel erscheint.
    readerAudio.pause();
    readerAudio.removeAttribute("src");
    readerAudio.load();
    const audioPath = typeof chapter.audio === "string" ? chapter.audio.trim() : "";
    readerAudioWrap.hidden = !audioPath;
    if (audioPath) {
      readerAudio.src = audioPath;
      readerAudio.setAttribute("aria-label", "Hörfassung: " + chapter.title);
      readerAudioDownload.href = audioPath;
    } else {
      readerAudioDownload.removeAttribute("href");
    }

    const additionalImages = Array.isArray(chapter.images) ? chapter.images : [];
    const imageItems = additionalImages.flatMap((media, index) => media && typeof media.src === "string" && media.src.trim()
      ? [`<figure><button type="button" class="reader-gallery-button" data-gallery-image="${index}" aria-label="Bild vergrößern: ${esc(media.alt || "Szenenbild")}"><img src="${esc(media.src)}" alt="${esc(media.alt || chapter.title)}" loading="lazy" decoding="async"></button>${media.caption ? `<figcaption>${esc(media.caption)}</figcaption>` : ""}</figure>`]
      : []);
    const inlineImages = chapter.inlineImages === true;
    readerGallery.hidden = inlineImages || imageItems.length === 0;
    readerGalleryList.innerHTML = inlineImages ? "" : imageItems.join("");
    $("#reader-image").src = chapter.image;
    $("#reader-image").alt = chapter.imageAlt || chapter.title;
    $("#reader-image-mark").textContent = chapter.label;
    $("#reader-label").textContent = chapter.label.toUpperCase();
    $("#reader-date").textContent = chapterDate(chapter);
    if (chapter.date) $("#reader-date").setAttribute("datetime", chapter.date + (chapter.time ? `T${chapter.time}` : ""));
    else $("#reader-date").removeAttribute("datetime");
    $("#reader-title").textContent = chapter.title;
    $("#reader-subtitle").textContent = chapter.subtitle || "";

    const paragraphMarkup = (chapter.paragraphs || []).map((paragraph, paragraphIndex) => {
      let markup = '<p>' + esc(paragraph).replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>") + '</p>';
      if (inlineImages) {
        additionalImages.forEach((media, index) => {
          if (!media || !media.src || Number(media.afterParagraph) !== paragraphIndex) return;
          markup += '<figure class="reader-inline-figure"><button type="button" class="reader-inline-button" data-inline-image="' + index +
            '" aria-label="Bild vergrößern: ' + esc(media.alt || "Szenenbild") +
            '"><img src="' + esc(media.src) + '" alt="' + esc(media.alt || chapter.title) +
            '" loading="lazy" decoding="async"></button>' +
            (media.caption ? '<figcaption>' + esc(media.caption) + '</figcaption>' : "") +
            '</figure>';
        });
      }
      return markup;
    }).join("");
    $("#reader-prose").innerHTML = (chapter.state === "draft" ? '<div class="draft-indicator">✧ Szenenentwurf · noch keine bestätigte Spielhandlung</div>' : "")
      + paragraphMarkup;
    $("#reader-location").textContent = chapter.location || "Ort unbekannt";
    $("#prev-chapter").disabled = active === 0;
    $("#next-chapter").disabled = active === data.chapters.length - 1;
    [...chapterList.querySelectorAll("[data-chapter]")].forEach((el, idx) => {
      el.classList.toggle("is-active", idx === active);
      el.setAttribute("aria-current", idx === active ? "true" : "false");
    });
  }

  function chooseChapter(index, scroll = false) {
    active = Math.min(data.chapters.length - 1, Math.max(0, Number(index)));
    renderReader();
    if (history.replaceState) history.replaceState(null, "", `#${data.chapters[active].id}`);
    if (scroll) reader.scrollIntoView({behavior: scroll === "instant" ? "instant" : "smooth", block: "start"});
  }

  chapterList.addEventListener("click", (evt) => {
    const target = evt.target.closest("[data-chapter]");
    if (target) chooseChapter(target.dataset.chapter, window.innerWidth < 850);
  });
  $("#prev-chapter").addEventListener("click", () => chooseChapter(active - 1, "instant"));
  $("#next-chapter").addEventListener("click", () => chooseChapter(active + 1, "instant"));

  function renderCharacters() {
    $("#characters").innerHTML = data.characters.map((c, index) => `
      <article class="character-card accent-${esc(c.color)}">
        <div class="character-photo ${!c.image ? "is-placeholder" : ""}">
          ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.imageAlt)}">` : `<div class="placeholder-graphic" aria-label="Porträt folgt"><span class="placeholder-rune">✦</span><span class="placeholder-initial">${esc(c.name.slice(0,1))}</span><span class="placeholder-caption">PORTRÄT FOLGT</span></div>`}
          <div class="character-index">0${index+1}</div>
          <div class="character-photo-gradient"></div>
          <div class="character-photo-tag">${esc(c.species)} · ${esc(c.height)}</div>
        </div>
        <div class="character-info">
          <div class="character-overline">${esc(c.role)}</div>
          <h3>${esc(c.name)}</h3>
          <div class="character-class">${esc(c.characterClass)}</div>
          <p>${esc(c.description)}</p>
          <button class="character-link" type="button" data-character="${esc(c.id)}" aria-label="Mehr zu ${esc(c.name)} erfahren">Charakter ansehen <span aria-hidden="true">↗</span></button>
        </div>
      </article>`).join("");
  }

  function renderTimeline() {
    $("#timeline").innerHTML = data.chapters.map((c, i) => `
      <button type="button" class="timeline-entry" data-timeline="${i}" aria-label="${esc(c.label)} öffnen: ${esc(c.title)}">
        <div class="timeline-marker"><span>${String(i+1).padStart(2,"0")}</span></div>
        <div class="timeline-text"><div class="timeline-event">${esc(c.session)} <span>·</span> ${esc(chapterDate(c))}</div><h3>${esc(c.title)}</h3><p>${esc(c.summary || "")}</p><div class="timeline-place">⌖ ${esc(c.location)}</div></div>
        <div class="timeline-more" aria-hidden="true">↗</div>
      </button>`).join("");
    $("#timeline").addEventListener("click", (evt) => {
      const target = evt.target.closest("[data-timeline]");
      if (target) chooseChapter(target.dataset.timeline, true);
    });
  }

  const detailDialog = $("#detail-dialog");
  $("#characters").addEventListener("click", (evt) => {
    const btn = evt.target.closest("[data-character]");
    if (!btn) return;
    const c = data.characters.find(ch => ch.id === btn.dataset.character);
    if (!c) return;
    $("#detail-body").innerHTML = `
      <div class="detail-layout">
        <div class="detail-image ${c.image ? "" : "detail-no-photo"}">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.imageAlt)}">` : '<div class="detail-placeholder">✦</div>'}</div>
        <div class="detail-copy">
          <div class="section-kicker">EINTRAG AUS DER GEFÄHRTENGALERIE</div>
          <h2 id="detail-title">${esc(c.name)}</h2><div class="detail-role">${esc(c.role)} · ${esc(c.characterClass)}</div>
          <p>${esc(c.description)}</p>
          <dl class="detail-facts"><div><dt>Volk</dt><dd>${esc(c.species)}</dd></div><div><dt>Größe</dt><dd>${esc(c.height)}</dd></div><div><dt>Alter</dt><dd>${esc(c.age)}</dd></div></dl>
          ${c.sheet ? `
          <section class="detail-sheet" aria-label="Charakterbogen-Werte von ${esc(c.name)}">
            <h3>Charakterwerte · D&amp;D 2024</h3>
            <div class="sheet-stats">${Object.entries(c.sheet.abilities).map(([k,v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>
            <div class="sheet-meta">
              <span><b>RK</b> ${esc(c.sheet.ac)}</span>
              <span><b>Max. TP</b> ${esc(c.sheet.hp)}</span>
              <span><b>Bewegung</b> ${esc(c.sheet.speed)}</span>
            </div>
            <p class="sheet-note">Werte aus den bestätigten Charakterbögen, nicht der aktuelle Kampfzustand.</p>
            <div class="sheet-features">${c.sheet.features.map(t => `<span>${esc(t)}</span>`).join("")}</div>
          </section>` : ""}
          ${Array.isArray(c.backstory) && c.backstory.length ? `
          <section class="detail-backstory" aria-label="Vorgeschichte von ${esc(c.name)}">
            <h3>Vorgeschichte</h3>
            ${c.backstory.map(p => `<p>${esc(p)}</p>`).join("")}
          </section>` : ""}
          <div class="detail-quote-label">LEITSPRUCH · ENTWURF</div><blockquote>„${esc(c.quote)}“</blockquote>
          <div class="detail-specialties">${c.specialties.map(t => `<span>${esc(t)}</span>`).join("")}</div>
        </div>
      </div>`;
    detailDialog.showModal();
  });
  $("#detail-close").addEventListener("click", () => detailDialog.close());
  detailDialog.addEventListener("click", (evt) => {if (evt.target === detailDialog) detailDialog.close();});

  const imageDialog = $("#image-dialog");
  function openChapterImage(src, alt, caption) {
    $("#image-dialog-img").src = src;
    $("#image-dialog-img").alt = alt || caption;
    $("#image-dialog-caption").textContent = caption;
    imageDialog.showModal();
  }
  $("#reader-expand").addEventListener("click", () => {
    const c = data.chapters[active];
    openChapterImage(c.image, c.imageAlt, c.title);
  });
  readerGalleryList.addEventListener("click", (evt) => {
    const button = evt.target.closest("[data-gallery-image]");
    if (!button) return;
    const chapter = data.chapters[active];
    const image = Array.isArray(chapter.images) ? chapter.images[Number(button.dataset.galleryImage)] : null;
    if (!image || !image.src) return;
    openChapterImage(image.src, image.alt || chapter.title, image.caption || chapter.title);
  });

  $("#reader-prose").addEventListener("click", (evt) => {
    const button = evt.target.closest("[data-inline-image]");
    if (!button) return;
    const chapter = data.chapters[active];
    const media = Array.isArray(chapter.images) ? chapter.images[Number(button.dataset.inlineImage)] : null;
    if (media && media.src) openChapterImage(media.src, media.alt || chapter.title, media.caption || chapter.title);
  });
  $("#image-close").addEventListener("click", () => imageDialog.close());
  imageDialog.addEventListener("click", (evt) => {if (evt.target === imageDialog) imageDialog.close();});

  const menuBtn = $("#menu-toggle");
  menuBtn.addEventListener("click", () => {
    const expanded = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!expanded));
    $("#main-nav").classList.toggle("open", !expanded);
  });
  $("#main-nav").addEventListener("click", (evt) => {
    if (evt.target.closest("a")) {
      $("#main-nav").classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  renderDmTribute();
  renderChapters();
  renderCharacters();
  renderTimeline();
  const hashId = decodeURIComponent(location.hash.slice(1));
  const found = data.chapters.findIndex(c => c.id === hashId);
  if (found >= 0) active = found;
  renderReader();
})();
