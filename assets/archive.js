(() => {
  "use strict";

  const seasons = window.BATTLECODE_SEASONS;
  const grid = document.querySelector("#season-grid");
  const search = document.querySelector("#season-search");
  const count = document.querySelector("#season-count");
  const empty = document.querySelector("#empty-results");
  const dialog = document.querySelector("#season-dialog");
  const closeButton = dialog.querySelector(".dialog-close");
  const tabs = [...dialog.querySelectorAll('[role="tab"]')];
  const resources = document.querySelector("#panel-resources");
  const rules = document.querySelector("#panel-rules");
  const setup = document.querySelector("#panel-setup");
  let activeSeason;
  let opener;
  let hasLocalBackups = false;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function link(label, href) {
    const anchor = element("a", "", label);
    anchor.href = href;
    if (/^https?:/i.test(href)) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    return anchor;
  }

  function imageFor(season, lazy) {
    const image = element("img");
    image.src = season.image.file;
    image.alt = season.image.alt;
    image.decoding = "async";
    if (lazy) image.loading = "lazy";
    return image;
  }

  function showSeason(season, button) {
    opener = button;
    const hash = "#season-" + season.year;
    if (location.hash !== hash) history.pushState({ fromArchive: true }, "", hash);
    openFromLocation();
  }

  function makeCard(season) {
    const card = element("button", "season-card");
    card.type = "button";
    card.setAttribute("aria-haspopup", "dialog");
    const media = element("span", "card-media");
    media.append(season.image ? imageFor(season, true) : element("span", "no-image", "No gameplay still recovered"));
    const description = element("span", "card-description");
    description.append(
      element("span", "eyebrow", season.year),
      element("span", "card-title", season.title),
      element("span", "card-summary", season.short)
    );
    card.append(media, description);
    card.addEventListener("click", () => showSeason(season, card));
    return card;
  }

  function renderSearch() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const card of grid.children) {
      card.hidden = !terms.every((term) => card.textContent.toLowerCase().includes(term));
      if (!card.hidden) visible += 1;
    }
    const oldest = seasons.at(-1).year;
    const newest = seasons[0].year;
    count.textContent = terms.length ? visible + " of " + seasons.length + " seasons" : seasons.length + " seasons · " + oldest + "–" + newest;
    empty.hidden = visible !== 0;
  }

  function resourceGroup(title, entries) {
    const group = element("section", "resource-group");
    group.append(element("h3", "", title));
    const list = element("ul", "resource-grid");
    for (const entry of entries) {
      const row = element("li", "resource-item");
      row.append(link(entry.label, entry.url));
      if (entry.note) row.append(element("small", "", entry.note));
      list.append(row);
    }
    group.append(list);
    return group;
  }

  function renderResources(season) {
    resources.replaceChildren();
    for (const [title, entries] of Object.entries(season.resources)) {
      if (!entries.length || (title === "Local backup" && !hasLocalBackups)) continue;
      resources.append(resourceGroup(title, entries));
    }
  }

  function renderRules(season) {
    rules.replaceChildren();
    if (!season.specs.length) {
      rules.append(
        element("h3", "", "Rules and surviving records"),
        element("p", "", season.specNote)
      );
      for (const entry of season.ruleSources ?? []) {
        const row = element("p");
        row.append(link(entry.label, entry.url));
        rules.append(row);
      }
      return;
    }
    for (const doc of season.specs) {
      const section = element("section", "specification");
      const header = element("div", "specification-header");
      header.append(element("h3", "", doc.label), link(doc.sourceLabel ?? "Open original", doc.url));
      if (doc.download) header.append(link("Open PDF", doc.download));
      else if (doc.file) header.append(link("Open document", doc.file));
      section.append(header);
      if (doc.note && !doc.file) section.append(element("p", "rule-note", doc.note));
      if (doc.file) {
        const frame = element("iframe", "spec-frame");
        frame.src = doc.file;
        frame.title = season.year + " " + doc.label;
        if (!doc.file.endsWith(".pdf")) frame.setAttribute("sandbox", "allow-same-origin allow-popups allow-popups-to-escape-sandbox");
        frame.loading = "lazy";
        section.append(frame);
      }
      rules.append(section);
    }
  }

  function renderSetup(season) {
    setup.replaceChildren();
    const info = season.setup;
    const status = element("div", "verification");
    status.append(element("strong", "", info.status), element("p", "", info.result));
    setup.append(status);
    const downloads = season.resources.Software;
    if (downloads?.length) setup.append(resourceGroup("Downloads", downloads));
    const steps = element("ol", "setup-steps");
    for (const step of info.steps) steps.append(element("li", "", step));
    setup.append(steps);
    if (info.command) {
      const block = element("pre");
      block.append(element("code", "", info.command));
      setup.append(block);
    }
    if (info.note) setup.append(element("p", "setup-note", info.note));
  }

  function activateTab(selected, focus = false) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
    if (selected.id === "tab-rules" && !rules.childElementCount) renderRules(activeSeason);
    if (focus) selected.focus();
  }

  function openFromLocation() {
    const match = /^#season-(\d{4})$/.exec(location.hash);
    const season = match && seasons.find((entry) => entry.year === Number(match[1]));
    if (!season) {
      if (dialog.open) dialog.close();
      return;
    }
    if (dialog.open && activeSeason === season) return;
    activeSeason = season;
    document.querySelector("#dialog-year").textContent = season.year;
    document.querySelector("#dialog-title").textContent = season.title;
    const intro = document.querySelector("#dialog-intro");
    const summary = element("div");
    summary.append(element("p", "", season.summary));
    if (season.winner) summary.append(element("p", "winner", "Winner · " + season.winner));
    intro.replaceChildren(summary);
    intro.classList.toggle("without-image", !season.image);
    if (season.image) {
      const figure = element("figure");
      const caption = element("figcaption");
      caption.append(link(season.image.label, season.image.url));
      figure.append(imageFor(season, false), caption);
      intro.append(figure);
    }
    renderResources(season);
    rules.replaceChildren();
    renderSetup(season);
    activateTab(tabs[0]);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  }

  function requestClose() {
    if (history.state?.fromArchive) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      dialog.close();
    }
  }

  const featured = seasons.find((season) => season.year === 2025 && season.image)
    ?? seasons.find((season) => season.image);
  if (featured) {
    const button = element("button", "feature-button");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    const picture = element("span", "feature-image");
    picture.append(imageFor(featured, false));
    const caption = element("span", "feature-caption");
    caption.append(element("span", "eyebrow", featured.year), element("span", "", featured.title));
    button.append(picture, caption);
    button.addEventListener("click", () => showSeason(featured, button));
    document.querySelector("#featured-season").append(button);
  }

  grid.append(...seasons.map(makeCard));
  search.addEventListener("input", renderSearch);
  renderSearch();

  for (const tab of tabs) tab.addEventListener("click", () => activateTab(tab));
  dialog.querySelector('[role="tablist"]').addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    const positions = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in positions)) return;
    event.preventDefault();
    activateTab(tabs[(positions[event.key] + tabs.length) % tabs.length], true);
  });
  closeButton.addEventListener("click", requestClose);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    requestClose();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) requestClose();
  });
  dialog.addEventListener("close", () => {
    rules.replaceChildren();
    const previous = opener;
    opener = undefined;
    if (previous?.isConnected && !previous.hidden) previous.focus({ preventScroll: true });
  });
  window.addEventListener("hashchange", openFromLocation);
  window.addEventListener("popstate", openFromLocation);
  openFromLocation();

  if (location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    const localLinks = element("script");
    localLinks.src = "backups/site-links.js";
    localLinks.addEventListener("load", () => {
      if (!window.BATTLECODE_LOCAL_BACKUPS) return;
      hasLocalBackups = true;
      for (const anchor of document.querySelectorAll("[data-local-archive]")) {
        anchor.href = anchor.dataset.localArchive;
        anchor.hidden = false;
      }
      if (dialog.open) renderResources(activeSeason);
    });
    document.head.append(localLinks);
  }
})();
