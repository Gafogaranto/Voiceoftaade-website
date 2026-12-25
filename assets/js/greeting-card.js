/* Personalised, link-based Christmas and New Year greeting cards. */
(function () {
  "use strict";

  const officialGreeting = {
    from: "Voiceoftaade Publications",
    to: "Our readers, supporters and the wider community",
    message: "To our readers, supporters, friends and everyone who has been part of our journey, Merry Christmas and a Happy New Year 2027. Thank you for every page explored, every idea shared, every conversation joined and every moment of encouragement. May this season bring peace and warmth, and may the year ahead open new paths to learning, creativity, meaningful connections and purposeful living."
  };
  const personalGreeting = {
    from: "",
    to: "Friends, family and loved ones",
    message: "May this Christmas bring warmth, peace and moments worth remembering. Wishing you a joyful season and a bright, meaningful New Year 2027. May the year ahead bring new opportunities, good company and many reasons to be grateful."
  };

  const params = new URLSearchParams(window.location.search);
  let isPersonalised = ["from", "to", "message"].some(function (key) { return params.has(key); });
  const card = document.getElementById("greetingCard");
  const senderNode = document.getElementById("greetingSender");
  const recipientNode = document.getElementById("greetingRecipient");
  const recipientWrap = document.getElementById("greetingRecipientWrap");
  const messageNode = document.getElementById("greetingMessage");
  const status = document.getElementById("greetingStatus");
  const shareButton = document.getElementById("shareGreeting");
  const copyButton = document.getElementById("copyGreetingLink");
  const linkPanel = document.getElementById("greetingLinkPanel");
  const linkInput = document.getElementById("greetingLink");
  const copyVisibleButton = document.getElementById("copyVisibleLink");
  const openEditorButton = document.getElementById("openGreetingEditor");
  const editor = document.getElementById("greetingEditor");
  const cancelButton = document.getElementById("cancelGreetingEdit");
  const fromInput = document.getElementById("greetingFrom");
  const toInput = document.getElementById("greetingTo");
  const messageInput = document.getElementById("greetingCustomMessage");
  const characterCount = document.getElementById("greetingCharacterCount");
  let current = readCardFromUrl();

  function clean(value, limit) {
    return String(value || "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, limit);
  }

  function readCardFromUrl() {
    if (!isPersonalised) return Object.assign({}, officialGreeting);
    return {
      from: clean(params.get("from"), 60) || "A friend",
      to: clean(params.get("to"), 90),
      message: clean(params.get("message"), 420) || personalGreeting.message
    };
  }

  function renderCard(data) {
    senderNode.textContent = data.from;
    messageNode.textContent = data.message;
    recipientNode.textContent = data.to;
    recipientWrap.hidden = !data.to;
    card.classList.toggle("greeting-card-personal", isPersonalised);
    document.title = (isPersonalised ? "A greeting from " + data.from : "Christmas and New Year Greeting") + " | Voiceoftaade Publications";
  }

  function updateLink(data, personal) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    if (personal) {
      url.searchParams.set("from", data.from);
      if (data.to) url.searchParams.set("to", data.to);
      url.searchParams.set("message", data.message);
    }
    window.history.replaceState({}, "", url.toString());
    linkInput.value = url.toString();
    linkPanel.hidden = false;
    return url.toString();
  }

  function showStatus(text) {
    status.textContent = text;
  }

  function populateEditor(data) {
    fromInput.value = data.from;
    toInput.value = data.to;
    messageInput.value = data.message;
    updateCharacterCount();
  }

  function updateCharacterCount() {
    characterCount.textContent = String(messageInput.value.length);
  }

  function openEditor() {
    populateEditor(personalGreeting);
    editor.hidden = false;
    openEditorButton.hidden = true;
    fromInput.focus();
  }

  function closeEditor() {
    editor.hidden = true;
    openEditorButton.hidden = false;
  }

  function buildPersonalGreeting(event) {
    event.preventDefault();
    const data = {
      from: clean(fromInput.value, 60),
      to: clean(toInput.value, 90),
      message: clean(messageInput.value, 420)
    };
    if (!data.from) {
      fromInput.setCustomValidity("Please add the name or organisation sending this greeting.");
      fromInput.reportValidity();
      fromInput.setCustomValidity("");
      return;
    }
    if (!data.message) {
      messageInput.setCustomValidity("Please write a greeting message.");
      messageInput.reportValidity();
      messageInput.setCustomValidity("");
      return;
    }
    current = data;
    isPersonalised = true;
    renderCard(current);
    updateLink(current, true);
    closeEditor();
    showStatus("Your personalised greeting is ready. Copy its link or share it with someone.");
    shareButton.textContent = "Share your greeting ↗";
    openEditorButton.textContent = "Create another greeting →";
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {}
    const temporary = document.createElement("textarea");
    temporary.value = text;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.appendChild(temporary);
    temporary.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (error) {}
    temporary.remove();
    return copied;
  }

  function getCurrentShareUrl() {
    const hasPersonalParams = ["from", "to", "message"].some(function (key) {
      return new URLSearchParams(window.location.search).has(key);
    });
    return updateLink(current, hasPersonalParams);
  }

  async function shareGreeting() {
    const url = getCurrentShareUrl();
    const title = "Christmas and New Year wishes";
    const shareText = current.from + " shared a Christmas and New Year greeting with you.";
    if (navigator.share) {
      try {
        await navigator.share({ title: title, text: shareText, url: url });
        showStatus("Your greeting has been shared.");
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    const copied = await copyText(url);
    showStatus(copied ? "Your card link has been copied. You can paste it into a message or social post." : "Copy the card link from the box below and share it.");
  }

  async function copyGreetingLink() {
    const url = getCurrentShareUrl();
    const copied = await copyText(url);
    linkPanel.hidden = false;
    showStatus(copied ? "Card link copied. The message and sender details are included in the link." : "Your card link is ready in the box below. Select and copy it to share.");
  }

  if (isPersonalised) {
    renderCard(current);
    linkInput.value = window.location.href;
    linkPanel.hidden = false;
    showStatus("This is a personalised greeting from " + current.from + ". You can share it again or create a new version.");
    shareButton.textContent = "Share your greeting ↗";
    openEditorButton.textContent = "Create your own greeting →";
  } else {
    renderCard(current);
  }

  document.getElementById("year").textContent = String(new Date().getFullYear());
  openEditorButton.addEventListener("click", openEditor);
  cancelButton.addEventListener("click", closeEditor);
  editor.addEventListener("submit", buildPersonalGreeting);
  messageInput.addEventListener("input", updateCharacterCount);
  shareButton.addEventListener("click", shareGreeting);
  copyButton.addEventListener("click", copyGreetingLink);
  copyVisibleButton.addEventListener("click", async function () {
    const copied = await copyText(linkInput.value);
    showStatus(copied ? "Card link copied." : "Select the link above and copy it.");
  });
})(); 
