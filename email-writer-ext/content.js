console.log("Email writer extension-content script loaded");
function getEmailContent() {
  const selectors = [
    ".h7",
    ".a3s.aiL",
    ".gmail_quote",
    '[role="presentation"]',
  ];
  for (const selector of selectors) {
    const content = document.querySelector(selector);
    if (content) {
      return content.innerText.trim(); // fixed typo: innerTect → innerText
    }
  }
  return "";
}

// expose for page/global context (prevents ReferenceError when handlers run)
window.getEmailContent = getEmailContent;

function findComposeToolBar() {
  const selectors = [".btC", ".aDh", '[role="toolbar"]', ".gU.Up"];
  for (const selector of selectors) {
    const toolbar = document.querySelector(selector);
    if (toolbar) {
      return toolbar;
    }
  }
  return null;
}

function createAIButton() {
  // wrapper holds the visible button and the dropdown menu
  const wrapper = document.createElement("div");
  wrapper.style.position = "relative";
  wrapper.style.display = "inline-block";

  const button = document.createElement("div");
  // keep Gmail classes to blend in but style override will make it purple
  button.className = "T-J J-J5-Ji aoO v7 T-I-atl L3";
  button.style.marginRight = "8px";
  button.style.backgroundColor = "#7c3aed"; // purple
  button.style.color = "#ffffff";
  button.style.padding = "6px 12px";
  button.style.borderRadius = "12px";
  button.style.display = "inline-flex";
  button.style.alignItems = "center";
  button.style.justifyContent = "center";
  button.style.cursor = "pointer";
  button.style.fontWeight = "500";
  button.style.boxShadow = "0 1px 3px rgba(0,0,0,0.12)";
  button.style.transition = "background-color 150ms ease";
  // label + caret so a dropdown arrow appears on the right
  const labelSpan = document.createElement("span");
  labelSpan.textContent = "AI Reply";

  // track generating state and helper to update UI in both label and menu
  let generating = false;
  function setGenerating(state) {
    generating = !!state;
    if (generating) {
      // show generating label on main button
      labelSpan.textContent = "Generating...";
      labelSpan.style.opacity = "0.95";
      // visually de-emphasize caret and prevent further clicks
      if (typeof caret !== "undefined" && caret) caret.style.opacity = "0.6";
      if (button) button.style.pointerEvents = "none";
      if (button) button.style.filter = "brightness(0.97)";
      // also update the menu Generate button state if visible
      if (typeof genBtn !== "undefined" && genBtn) {
        genBtn.disabled = true;
        genBtn.textContent = "Generating...";
      }
    } else {
      // restore default appearance
      labelSpan.textContent = "AI Reply";
      labelSpan.style.opacity = "1";
      if (typeof caret !== "undefined" && caret) caret.style.opacity = "0.95";
      if (button) button.style.pointerEvents = "auto";
      if (button) button.style.filter = "";
      if (typeof genBtn !== "undefined" && genBtn) {
        genBtn.disabled = false;
        genBtn.textContent = "Generate";
      }
    }
  }

  // vertical separator between label and caret (like Gmail Send button)
  const separator = document.createElement("span");
  separator.style.display = "inline-block";
  separator.style.width = "1px";
  separator.style.height = "18px";
  separator.style.margin = "0 8px";
  separator.style.background = "rgba(255,255,255,0.22)";
  separator.style.alignSelf = "center";

  const caret = document.createElement("span");
  caret.textContent = "▾";
  caret.style.fontSize = "12px";
  caret.style.opacity = "0.95";

  button.appendChild(labelSpan);
  button.appendChild(separator);
  button.appendChild(caret);
  button.setAttribute("role", "button");
  button.setAttribute("data-tooltip", "Generate AI Reply");
  button.tabIndex = 0;

  // create dropdown menu
  const menu = document.createElement("div");
  menu.style.position = "absolute";
  menu.style.top = "calc(100% + 8px)";
  // left-align the menu under the button and set a wider, but bounded width
  menu.style.left = "0";
  // increase dropdown width by 100px as requested
  menu.style.minWidth = "460px";
  menu.style.maxWidth = "620px";
  menu.style.fontSize = "13px";
  menu.style.zIndex = "9999";
  menu.style.padding = "10px";
  menu.style.borderRadius = "10px";
  menu.style.boxShadow = "0 6px 18px rgba(0,0,0,0.12)";
  // white to light purple gradient background
  menu.style.background = "linear-gradient(180deg,#ffffff 0%,#f3e8ff 100%)";
  menu.style.display = "none";
  menu.style.boxSizing = "border-box";
  menu.style.maxHeight = "320px";
  menu.style.overflowY = "auto";
  // prevent horizontal scrollbar by hiding horizontal overflow
  menu.style.overflowX = "hidden";

  // small arrow pointer above the menu to indicate origin
  const arrow = document.createElement("div");
  arrow.style.position = "absolute";
  arrow.style.top = "-6px";
  arrow.style.left = "16px";
  arrow.style.width = "0";
  arrow.style.height = "0";
  arrow.style.borderLeft = "6px solid transparent";
  arrow.style.borderRight = "6px solid transparent";
  arrow.style.borderBottom = "6px solid #f3e8ff"; // match menu gradient base
  menu.appendChild(arrow);

  // tone select
  const toneLabel = document.createElement("label");
  toneLabel.textContent = "Tone";
  toneLabel.style.fontSize = "12px";
  toneLabel.style.display = "block";
  toneLabel.style.marginBottom = "6px";

  const toneSelect = document.createElement("select");
  toneSelect.style.width = "100%";
  toneSelect.style.boxSizing = "border-box";
  toneSelect.style.padding = "6px";
  toneSelect.style.borderRadius = "6px";
  toneSelect.style.border = "1px solid #ddd";
  toneSelect.style.fontSize = "13px";
  [
    ["professional", "Professional"],
    ["formal", "Formal"],
    ["friendly", "Friendly"],
    ["casual", "Casual"],
    ["concise", "Concise"],
  ].forEach(([val, label]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = label;
    toneSelect.appendChild(opt);
  });

  // length select
  const lengthLabel = document.createElement("label");
  lengthLabel.textContent = "Length";
  lengthLabel.style.fontSize = "12px";
  lengthLabel.style.display = "block";
  lengthLabel.style.margin = "8px 0 6px";

  const lengthSelect = document.createElement("select");
  lengthSelect.style.width = "100%";
  lengthSelect.style.boxSizing = "border-box";
  lengthSelect.style.padding = "6px";
  lengthSelect.style.borderRadius = "6px";
  lengthSelect.style.border = "1px solid #ddd";
  lengthSelect.style.fontSize = "13px";
  [
    ["short", "Short"],
    ["medium", "Medium"],
    ["long", "Long"],
  ].forEach(([val, label]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = label;
    lengthSelect.appendChild(opt);
  });

  // suggestion small textarea (1-2 lines)
  const sugLabel = document.createElement("label");
  sugLabel.textContent = "Suggestion";
  sugLabel.style.fontSize = "12px";
  sugLabel.style.display = "block";
  sugLabel.style.margin = "8px 0 6px";

  const sugInput = document.createElement("textarea");
  // compact suggestion box (1-2 lines), visually smaller font
  sugInput.rows = 1;
  sugInput.style.height = "38px";
  sugInput.style.fontSize = "13px";
  sugInput.style.boxSizing = "border-box";
  sugInput.style.maxWidth = "100%";
  sugInput.placeholder = "Optional suggestion...";
  sugInput.style.width = "100%";
  sugInput.style.padding = "6px";
  sugInput.style.borderRadius = "6px";
  sugInput.style.border = "1px solid #ddd";
  sugInput.style.resize = "vertical";

  // action row
  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "8px";
  actions.style.marginTop = "10px";

  const genBtn = document.createElement("button");
  genBtn.textContent = "Generate";
  genBtn.style.flex = "1";
  // increase top padding to 10px as requested
  genBtn.style.padding = "14px 14px";
  genBtn.style.marginTop = "22px";
  genBtn.style.borderRadius = "8px";
  genBtn.style.border = "none";
  genBtn.style.backgroundColor = "#7c3aed";
  genBtn.style.color = "#fff";
  genBtn.style.cursor = "pointer";
  genBtn.style.fontSize = "13px";

  actions.appendChild(genBtn);

  // assemble menu: compact modern layout
  const topRow = document.createElement("div");
  topRow.style.display = "flex";
  topRow.style.gap = "8px";
  topRow.style.alignItems = "center";

  const toneWrap = document.createElement("div");
  toneWrap.style.display = "flex";
  toneWrap.style.flexDirection = "column";
  toneWrap.style.flex = "1";
  toneLabel.style.marginBottom = "4px";
  toneLabel.style.fontSize = "12px";
  toneSelect.style.height = "34px";
  toneSelect.style.padding = "4px 6px";
  toneWrap.appendChild(toneLabel);
  toneWrap.appendChild(toneSelect);

  const lengthWrap = document.createElement("div");
  lengthWrap.style.display = "flex";
  lengthWrap.style.flexDirection = "column";
  lengthWrap.style.width = "140px";
  lengthLabel.style.marginBottom = "4px";
  lengthSelect.style.height = "34px";
  lengthSelect.style.padding = "4px 6px";
  lengthWrap.appendChild(lengthLabel);
  lengthWrap.appendChild(lengthSelect);

  const genWrap = document.createElement("div");
  genWrap.style.display = "flex";
  genWrap.style.alignItems = "flex-end";
  genBtn.style.height = "36px";
  genBtn.style.padding = "10px 14px";
  genBtn.style.borderRadius = "8px";
  genWrap.appendChild(genBtn);

  topRow.appendChild(toneWrap);
  topRow.appendChild(lengthWrap);
  topRow.appendChild(genWrap);

  // suggestion area below
  sugLabel.style.marginTop = "8px";
  sugLabel.style.marginBottom = "6px";
  sugInput.style.height = "48px"; // slightly larger for 1-2 lines

  // append elements to menu
  menu.appendChild(topRow);
  menu.appendChild(sugLabel);
  menu.appendChild(sugInput);

  // clicking label triggers generate; clicking caret toggles menu
  async function doGenerate() {
    // prevent concurrent generation
    if (generating) return;
    setGenerating(true);
    try {
      const userSuggestion = (sugInput.value || "").toString().trim();
      const payload = {
        emailContent: getEmailContent(),
        tone: toneSelect.value,
        // primary key expected by backend (string)
        suggestions: userSuggestion,

        length: lengthSelect.value,
      };

      // helpful debug log so you can inspect the payload in DevTools Network/Console
      try {
        console.log("AI Reply payload:", payload);
      } catch (e) {}

      const response = await fetch("http://localhost:9090/api/email/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok)
        throw new Error("API request failed: " + response.status);

      const generatedReply = await response.text();
      const composeBox = document.querySelector(
        '[role="textbox"][g_editable="true"]'
      );
      if (composeBox) {
        composeBox.focus();
        document.execCommand("insertText", false, generatedReply);
      } else {
        console.error("Compose Box was not found");
        alert("Generated reply received but compose box was not found.");
      }
      // close menu after success
      menu.style.display = "none";
    } catch (error) {
      console.error("AI Reply error:", error);
      alert(
        "Failed to generate reply: " +
          (error && error.message ? error.message : error)
      );
    } finally {
      setGenerating(false);
    }
  }

  labelSpan.addEventListener("click", (e) => {
    e.stopPropagation();
    // direct generate
    doGenerate();
  });

  caret.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.style.display = menu.style.display === "none" ? "block" : "none";
  });

  // close on outside click
  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) {
      menu.style.display = "none";
    }
  });

  // Generate button uses same shared doGenerate function
  genBtn.addEventListener("click", async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    await doGenerate();
  });

  wrapper.appendChild(button);
  wrapper.appendChild(menu);
  return wrapper;
}

function injectButton() {
  const existingButton = document.querySelector(".ai-reply-generator");
  if (existingButton) existingButton.remove();

  const toolbar = findComposeToolBar();
  if (!toolbar) {
    console.log("toolbar not found");
    return;
  }

  console.log("toolbar found, creating AI Button");
  const wrapper = createAIButton();
  wrapper.classList.add("ai-reply-generator");
  toolbar.insertBefore(wrapper, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes);
    const hasComposeElements = addedNodes.some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE &&
        (node.matches('.aDh,.btC,[role="dialog"]') ||
          node.querySelector('.aDh,.btC,[role="dialog"]'))
    );
    if (hasComposeElements) {
      console.log("compose window detected");
      setTimeout(injectButton, 500);
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});
