/* Personalised greeting cards with artwork export and varied message suggestions. */
(function () {
  "use strict";

  const officialGreeting = {
    from: "Voiceoftaade Publications",
    to: "Our readers, supporters and the wider community",
    message: "To our readers, supporters, friends and everyone who has been part of our journey, Merry Christmas and a Happy New Year 2027. Thank you for every page explored, every idea shared, every conversation joined and every moment of encouragement. May this season bring peace and warmth, and may the year ahead open new paths to learning, creativity, meaningful connections and purposeful living."
  };

  const messageSets = {
    heartfelt: {
      open: [
        "As this special season arrives, I am thinking of the people who make life meaningful.",
        "Sending warm thoughts and sincere appreciation your way this Christmas.",
        "May this festive season remind you that the smallest moments can hold the greatest meaning.",
        "With a grateful heart, I am wishing you a Christmas filled with kindness and warmth.",
        "This season offers another reason to pause, appreciate and celebrate the people around us.",
        "May the kindness you share return to you in thoughtful and unexpected ways."
      ],
      middle: [
        "May your home be filled with peace, laughter and the comfort of good company.",
        "I hope you find time for rest, heartfelt conversations and memories worth keeping.",
        "May joy meet you in ordinary moments and may the people you cherish feel close.",
        "Wishing you gentle days, genuine connection and many reasons to smile.",
        "May the season bring light to your plans and warmth to every gathering.",
        "May you feel appreciated, encouraged and surrounded by people who wish you well."
      ],
      future: [
        "May 2027 give you fresh beginnings, meaningful progress and room to become.",
        "May the coming year bring new opportunities and the courage to welcome them.",
        "May the year ahead reward your patience with growth and your effort with fulfilment.",
        "May 2027 be a year of clearer direction, stronger connections and purposeful steps.",
        "May you carry the best lessons forward and meet the new year with hope.",
        "May the next chapter bring discovery, steady progress and reasons to be grateful."
      ],
      close: [
        "Merry Christmas and a beautiful New Year to you and yours.",
        "Wishing you a peaceful Christmas and a bright beginning to 2027.",
        "With warm wishes for the season and the year ahead.",
        "May your celebrations be meaningful and your new year full of promise.",
        "Sending appreciation today and good wishes for every tomorrow.",
        "Enjoy the season, treasure the moments and welcome 2027 with hope."
      ]
    },
    cheerful: {
      open: [
        "It is time for good cheer, bright moments and memories worth celebrating.",
        "Let the season bring a little extra colour, laughter and joy into your days.",
        "Sending a bundle of festive cheer and a whole lot of good wishes.",
        "May your Christmas sparkle with laughter and your new year start on a happy note.",
        "Here is a little festive reminder to celebrate the good things and share the joy.",
        "May the holidays bring happy surprises and plenty of reasons to smile."
      ],
      middle: [
        "Make room for good food, wonderful company and the stories you will retell.",
        "May every gathering bring laughter and every quiet moment bring contentment.",
        "Wishing you cheerful days, memorable moments and a generous helping of joy.",
        "May your celebrations be lively, your heart be light and your days be bright.",
        "May the season deliver sweet memories and delightful moments with your favourite people.",
        "Enjoy the little traditions, create a few new ones and share the happiness around."
      ],
      future: [
        "May 2027 arrive with exciting possibilities and plenty of good news.",
        "Here is to fresh adventures, happy discoveries and progress worth celebrating.",
        "May the new year bring bold ideas, joyful experiences and wonderful connections.",
        "May 2027 give you many opportunities to laugh, learn and thrive.",
        "Wishing you a year filled with bright plans and the energy to pursue them.",
        "May the next chapter be colourful, rewarding and full of lovely surprises."
      ],
      close: [
        "Merry Christmas and a wonderfully happy New Year!",
        "Have a joyful festive season and an excellent start to 2027!",
        "Sending smiles, good cheer and warm wishes for the year ahead.",
        "Celebrate well and step into 2027 with a happy heart.",
        "Here is to good times now and even brighter days ahead.",
        "Happy holidays to you and everyone you hold dear!"
      ]
    },
    professional: {
      open: [
        "As the year draws to a close, I would like to express my sincere appreciation.",
        "Season's greetings, with gratitude for the trust and goodwill shared this year.",
        "The festive season offers a welcome moment to recognise meaningful relationships.",
        "Thank you for the conversations, collaboration and encouragement throughout the year.",
        "As we reflect on the year, I am grateful for the connections made and lessons shared.",
        "Please accept my warm wishes and appreciation at this special time of year."
      ],
      middle: [
        "Your support and contribution have made this year more meaningful.",
        "May the holiday period offer time to rest, reconnect and celebrate shared achievements.",
        "I value the opportunity to stay connected and look forward to continued growth.",
        "Wishing you and your team peace, wellbeing and an enjoyable festive break.",
        "May this season bring renewed perspective and time for what matters most.",
        "Thank you for being part of a year shaped by ideas, effort and shared progress."
      ],
      future: [
        "May 2027 bring sustainable progress, fresh opportunities and rewarding partnerships.",
        "I wish you success in your plans and confidence in the opportunities ahead.",
        "May the new year bring clarity, productive collaboration and meaningful achievements.",
        "Here is to continued learning, purposeful work and positive outcomes in 2027.",
        "May the coming year support your ambitions and open valuable new possibilities.",
        "Wishing you a year of sound decisions, steady growth and shared success."
      ],
      close: [
        "Merry Christmas and best wishes for a successful New Year.",
        "With appreciation and warm regards for the festive season.",
        "Season's greetings and every good wish for 2027.",
        "Thank you again, and may the year ahead be rewarding.",
        "Warmest wishes to you, your colleagues and your loved ones.",
        "Wishing you a peaceful festive season and a positive start to the new year."
      ]
    },
    hopeful: {
      open: [
        "Every new chapter begins with the possibility of seeing things differently.",
        "May this season remind you that hope can grow even in quiet beginnings.",
        "As one year gives way to another, may you find fresh reasons to believe in what is possible.",
        "A new year is not a promise that everything will be easy; it is an invitation to begin again.",
        "May the holidays give you space to breathe, reflect and imagine what comes next.",
        "Let this season be a gentle reminder that progress can begin with one thoughtful step."
      ],
      middle: [
        "May you recognise how far you have come and give yourself room to keep learning.",
        "May courage meet uncertainty and may patience help you stay with what matters.",
        "Wishing you the strength to release what no longer serves your purpose and nurture what does.",
        "May every challenge teach you something useful and every kindness remind you of possibility.",
        "May you find clarity in reflection and encouragement in the people who walk beside you.",
        "May you keep making room for curiosity, compassion and meaningful change."
      ],
      future: [
        "May 2027 bring new perspectives and the determination to turn good ideas into action.",
        "May the year ahead open doors to learning, fulfilment and purposeful living.",
        "May your next steps be guided by wisdom and strengthened by hope.",
        "May you discover opportunities where you once saw only uncertainty.",
        "May the coming year bring growth that is steady, meaningful and true to your values.",
        "May 2027 help you move closer to the life and contribution you hope to build."
      ],
      close: [
        "Merry Christmas and may the New Year meet you with possibility.",
        "Wishing you a season of peace and a year of purposeful beginnings.",
        "Carry hope forward and give your next chapter room to unfold.",
        "May your Christmas be restful and your 2027 full of promise.",
        "Warm wishes for a thoughtful season and a hopeful year ahead.",
        "Here is to fresh perspectives and meaningful steps in 2027."
      ]
    },
    faith: {
      open: [
        "At this season of celebration, I am grateful for the gift of life and the people around us.",
        "May this Christmas draw your heart towards gratitude, peace and kindness.",
        "As we celebrate the season, may faith and thankfulness renew your spirit.",
        "This festive moment is a welcome reminder to count our blessings and share goodness.",
        "May the love and hope of this season bring comfort and encouragement to you.",
        "With gratitude for today and hope for tomorrow, I am sending you warm wishes."
      ],
      middle: [
        "May God grant you peace, wisdom and strength for the days ahead.",
        "May your home know kindness, your heart know calm and your path be guided by grace.",
        "May you find reasons to give thanks and opportunities to be a blessing to others.",
        "May faith sustain you, love surround you and hope keep your spirit encouraged.",
        "May this season bring renewed gratitude and a deeper appreciation for life's gifts.",
        "Wishing you moments of reflection, generous hearts and the comfort of community."
      ],
      future: [
        "May 2027 bring wisdom for each decision and courage for every worthwhile beginning.",
        "May the year ahead be filled with grace, purposeful growth and meaningful opportunities.",
        "May God guide your steps and strengthen you for the good work ahead.",
        "May the coming year deepen your gratitude and bring peace to your journey.",
        "May you be blessed with discernment, supportive relationships and renewed hope.",
        "May the new year bring goodness to your plans and kindness to the lives you touch."
      ],
      close: [
        "Merry Christmas and a blessed New Year to you and your loved ones.",
        "With prayers for peace, gratitude and a hopeful 2027.",
        "May grace and goodness accompany you through the coming year.",
        "Wishing you a joyful Christmas and a year filled with blessings.",
        "Peace and warm wishes to you this season and always.",
        "May your celebrations be joyful and your new year richly blessed."
      ]
    }
  };

  const params = new URLSearchParams(window.location.search);
  let isPersonalised = ["from", "to", "message"].some(function (key) { return params.has(key); });
  const canvas = document.getElementById("greetingCard");
  const ctx = canvas.getContext("2d");
  const altText = document.getElementById("greetingCardAlt");
  const status = document.getElementById("greetingStatus");
  const shareButton = document.getElementById("shareGreeting");
  const downloadButton = document.getElementById("downloadGreeting");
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
  const toneInput = document.getElementById("greetingTone");
  const generateButton = document.getElementById("generateMessage");
  const characterCount = document.getElementById("greetingCharacterCount");

  function clean(value, limit) {
    return String(value || "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, limit);
  }

  function readCardFromUrl() {
    if (!isPersonalised) return Object.assign({}, officialGreeting);
    return {
      from: clean(params.get("from"), 60) || "A friend",
      to: clean(params.get("to"), 90),
      message: clean(params.get("message"), 420) || "Wishing you a peaceful festive season and a hopeful New Year."
    };
  }

  let current = readCardFromUrl();

  function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function generateMessage(tone) {
    const set = messageSets[tone] || messageSets.heartfelt;
    let used = [];
    try { used = JSON.parse(sessionStorage.getItem("vtGreetingRecentDrafts") || "[]"); } catch (error) {}
    let message = "";
    for (let attempt = 0; attempt < 30; attempt += 1) {
      message = [pick(set.open), pick(set.middle), pick(set.future), pick(set.close)].join(" ");
      if (!used.includes(message)) break;
    }
    used.unshift(message);
    try { sessionStorage.setItem("vtGreetingRecentDrafts", JSON.stringify(used.slice(0, 24))); } catch (error) {}
    return message;
  }

  function roundRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function drawStar(cx, cy, outer, inner, points, fill) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / points;
      const radius = i % 2 === 0 ? outer : inner;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawTree(cx, top) {
    const leaves = ["#1b5a40", "#174b38", "#205f43"];
    ctx.save();
    ctx.shadowColor = "rgba(227,190,113,.22)";
    ctx.shadowBlur = 45;
    ctx.fillStyle = "#d4b36f";
    ctx.fillRect(cx - 19, top + 330, 38, 74);
    for (let i = 0; i < 4; i += 1) {
      const y = top + 62 + i * 75;
      const half = 116 + i * 33;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx - half, y + 142);
      ctx.lineTo(cx + half, y + 142);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(cx - half, y, cx + half, y + 142);
      gradient.addColorStop(0, leaves[i % leaves.length]);
      gradient.addColorStop(1, "#0e352b");
      ctx.fillStyle = gradient;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    drawStar(cx, top + 34, 34, 15, 5, "#f1d58e");
    const lights = [
      [-64,116],[-14,150],[58,184],[-98,218],[14,243],[103,273],[-30,304],[-138,331],[72,360],[0,386]
    ];
    lights.forEach(function (point, index) {
      const colours = ["#f2d58f", "#e6a46e", "#fff2cc", "#cb6b58"];
      ctx.beginPath();
      ctx.shadowColor = colours[index % colours.length];
      ctx.shadowBlur = 23;
      ctx.fillStyle = colours[index % colours.length];
      ctx.arc(cx + point[0], top + point[1], 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.restore();
  }

  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    words.forEach(function (word) {
      const test = line ? line + " " + word : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function fitFont(text, maxWidth, maxLines, startSize, family, weight) {
    let size = startSize;
    let lines = [];
    while (size >= 31) {
      const font = weight + " " + size + "px " + family;
      lines = wrapLines(text, maxWidth, font);
      if (lines.length <= maxLines) return { size: size, lines: lines, font: font };
      size -= 2;
    }
    const font = weight + " 31px " + family;
    return { size: 31, lines: wrapLines(text, maxWidth, font).slice(0, maxLines), font: font };
  }

  function drawCenteredLines(lines, y, font, colour, lineHeight) {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    lines.forEach(function (line, index) {
      ctx.fillText(line, 900, y + index * lineHeight, 1450);
    });
  }

  function renderCard(data) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f7efdf";
    ctx.fillRect(0, 0, w, h);

    // Editorial split composition: illustrated tree panel, no portrait photography.
    ctx.save();
    ctx.fillStyle = "#123b2d";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(690, 0); ctx.lineTo(690, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(330, 950, 30, 330, 950, 700);
    glow.addColorStop(0, "rgba(222,185,111,.18)");
    glow.addColorStop(1, "rgba(222,185,111,0)");
    ctx.fillStyle = glow; ctx.fillRect(0,0,690,h);
    ctx.strokeStyle = "rgba(226,194,135,.72)"; ctx.lineWidth = 3;
    roundRect(34,34,622,h-68,18); ctx.stroke();
    ctx.strokeStyle = "rgba(226,194,135,.28)"; ctx.lineWidth = 2;
    roundRect(49,49,592,h-98,14); ctx.stroke();

    // Soft festive lights behind the tree.
    for (let i=0;i<24;i++) {
      const x=105+((i*97)%470), y=160+((i*181)%1870);
      ctx.beginPath(); ctx.fillStyle = i%2 ? "rgba(247,218,157,.26)" : "rgba(255,244,213,.17)";
      ctx.arc(x,y, i%4===0?5:2.5,0,Math.PI*2); ctx.fill();
    }
    drawTree(345, 720);
    // Larger baubles and ribbon details.
    [[125,430,"#b95b4d"],[555,570,"#d7b66e"],[120,1260,"#d7b66e"],[560,1510,"#b95b4d"],[180,1800,"#d7b66e"]].forEach(([x,y,c])=>{
      ctx.beginPath(); ctx.fillStyle=c; ctx.arc(x,y,24,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle="rgba(255,244,218,.7)"; ctx.lineWidth=3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x,y-24); ctx.lineTo(x,y-42); ctx.stroke();
    });
    ctx.fillStyle="#ead7ad"; ctx.font="700 24px Arial"; ctx.textAlign="center"; ctx.letterSpacing="5px";
    ctx.fillText("VOICEOFTAADE",345,2110);
    ctx.font="500 18px Arial"; ctx.letterSpacing="3px";
    ctx.fillText("PUBLICATIONS",345,2145);
    ctx.restore();

    // Right hand greeting panel.
    ctx.fillStyle="#8e2938"; ctx.font="800 23px Arial"; ctx.textAlign="center"; ctx.letterSpacing="5px";
    ctx.fillText("SEASON'S GREETINGS",1240,205);
    ctx.fillStyle="#b28b4c"; ctx.fillRect(850,245,780,2);

    // A small illustrated Santa hat, used as a festive accent rather than a photograph.
    ctx.save(); ctx.translate(1240,365); ctx.rotate(-.12);
    ctx.fillStyle="#a92f3c"; ctx.beginPath(); ctx.moveTo(-105,35); ctx.quadraticCurveTo(-35,-95,82,-102); ctx.quadraticCurveTo(45,-5,105,35); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#fffaf0"; ctx.beginPath(); ctx.ellipse(0,37,116,24,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(88,-95,25,0,Math.PI*2); ctx.fill();
    ctx.restore();

    ctx.fillStyle="#173b2e"; ctx.font="600 83px Georgia"; ctx.letterSpacing="-2px";
    ctx.fillText("Merry",1240,590);
    ctx.fillText("Christmas",1240,690);
    ctx.fillStyle="#a32f3e"; ctx.font="italic 48px Georgia"; ctx.letterSpacing="0px";
    ctx.fillText("and",1240,775);
    ctx.fillStyle="#173b2e"; ctx.font="600 67px Georgia";
    ctx.fillText("Happy New Year",1240,875);
    ctx.fillStyle="#a32f3e"; ctx.font="700 96px Georgia";
    ctx.fillText("2027",1240,1000);

    ctx.fillStyle="#a17b40"; ctx.font="800 20px Arial"; ctx.letterSpacing="5px";
    ctx.fillText(data.to ? "A WISH FOR" : "WITH GRATITUDE",1240,1115);
    ctx.letterSpacing="0px";
    const recipient = data.to ? fitFont(data.to,760,2,32,"Arial","600") : null;
    if (recipient) {
      ctx.fillStyle="#284a3a"; ctx.font=recipient.font;
      recipient.lines.forEach((line,i)=>ctx.fillText(line,1240,1170+i*43,780));
    }
    const messageTop = data.to ? 1275 : 1190;
    const body = fitFont(data.message,760,12,30,"Arial","400");
    ctx.font=body.font; ctx.fillStyle="#4d574d"; ctx.textAlign="center";
    body.lines.forEach((line,i)=>ctx.fillText(line,1240,messageTop+i*47,790));

    ctx.strokeStyle="rgba(163,47,62,.38)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(870,1900); ctx.lineTo(1610,1900); ctx.stroke();
    ctx.fillStyle="#a17b40"; ctx.font="800 19px Arial"; ctx.letterSpacing="4px";
    ctx.fillText("WARM WISHES FROM",1240,1960);
    ctx.letterSpacing="0px";
    const sender=fitFont(data.from,770,2,42,"Georgia","600");
    ctx.fillStyle="#173b2e"; ctx.font=sender.font;
    sender.lines.forEach((line,i)=>ctx.fillText(line,1240,2030+i*51,790));

    ctx.fillStyle="#8e2938"; ctx.font="600 18px Arial"; ctx.letterSpacing="2px";
    ctx.fillText("READ · REFLECT · LIVE DELIBERATELY",1240,2180);
    ctx.letterSpacing="0px";

    // Fine gold corner accents on the cream panel.
    ctx.strokeStyle="rgba(177,139,76,.45)"; ctx.lineWidth=2;
    [[730,45,1,1],[1750,45,-1,1],[730,2205,1,-1],[1750,2205,-1,-1]].forEach(([x,y,sx,sy])=>{
      ctx.beginPath(); ctx.moveTo(x,y+sy*72); ctx.lineTo(x,y); ctx.lineTo(x+sx*72,y); ctx.stroke();
    });
    altText.textContent = "Voiceoftaade Publications Christmas and New Year 2027 greeting card. An illustrated glowing Christmas tree on a deep green panel, with a cream and burgundy greeting panel. From " + data.from + ". To " + (data.to || "everyone") + ". Message: " + data.message;
    canvas.setAttribute("aria-label",altText.textContent);
  }

  function showStatus(text) {
    status.textContent = text;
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
    const draft = generateMessage(toneInput.value);
    populateEditor({
      from: "",
      to: "Friends, family and loved ones",
      message: draft
    });
    editor.hidden = false;
    openEditorButton.hidden = true;
    fromInput.focus();
  }

  function closeEditor() {
    editor.hidden = true;
    openEditorButton.hidden = false;
  }

  function updateMessageSuggestion() {
    const message = generateMessage(toneInput.value);
    messageInput.value = message.slice(0, 420);
    updateCharacterCount();
    showStatus("A fresh " + toneInput.options[toneInput.selectedIndex].text.toLowerCase() + " message has been suggested. Edit it freely before building your card.");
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
      messageInput.setCustomValidity("Please write a greeting or use the message generator.");
      messageInput.reportValidity();
      messageInput.setCustomValidity("");
      return;
    }
    current = data;
    isPersonalised = true;
    renderCard(current);
    updateLink(current, true);
    closeEditor();
    showStatus("Your personalised greeting is ready. Download the card image and share the same design with its unique link.");
    shareButton.textContent = "Share card + link ↗";
    openEditorButton.textContent = "Create another greeting →";
  }

  function makePngFile() {
    const dataUrl = canvas.toDataURL("image/png");
    const base64 = dataUrl.split(",")[1];
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "image/png" });
    const safeName = (current.from || "Voiceoftaade").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 45) || "greeting";
    return new File([blob], safeName + "-christmas-new-year-2027.png", { type: "image/png" });
  }

  function downloadFile(file) {
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
  }

  function currentUrl() {
    return updateLink(current, isPersonalised);
  }

  function downloadGreeting() {
    try {
      const file = makePngFile();
      downloadFile(file);
      showStatus("Your high-resolution Christmas and New Year card has been downloaded as a PNG image.");
    } catch (error) {
      showStatus("Your browser could not export the image. Please try a current version of Chrome, Edge, Safari or Firefox.");
    }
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

  function shareGreeting() {
    let file;
    try {
      file = makePngFile();
    } catch (error) {
      showStatus("The card image could not be prepared. Please use Download card image and try sharing the link again.");
      return;
    }
    const url = currentUrl();
    const title = "Christmas and New Year wishes";
    const shareText = current.from + " shared a Christmas and New Year greeting with you.";
    downloadFile(file);

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      showStatus("Your card image has been downloaded. The share sheet will include the same image and its personalised link.");
      navigator.share({ title: title, text: shareText, url: url, files: [file] }).catch(async function (error) {
        if (error && error.name === "AbortError") return;
        const copied = await copyText(url);
        showStatus(copied ? "Card image downloaded and link copied. You can share both together." : "Card image downloaded. Your personalised link is ready in the box below.");
      });
      return;
    }

    if (navigator.share) {
      showStatus("Card image downloaded. Your browser will share the matching personalised link.");
      navigator.share({ title: title, text: shareText, url: url }).catch(async function (error) {
        if (error && error.name === "AbortError") return;
        const copied = await copyText(url);
        showStatus(copied ? "Card image downloaded and link copied. Share both with your recipient." : "Card image downloaded. Copy the personalised link below.");
      });
      return;
    }

    copyText(url).then(function (copied) {
      showStatus(copied ? "Card image downloaded and its matching link copied. Attach the PNG wherever you share the link." : "Card image downloaded. Copy the personalised link from the box below to share it.");
    });
  }

  function copyGreetingLink() {
    const url = currentUrl();
    copyText(url).then(function (copied) {
      showStatus(copied ? "The personalised card link has been copied." : "Your personalised link is ready in the box below.");
    });
  }

  if (isPersonalised) {
    renderCard(current);
    linkInput.value = window.location.href;
    linkPanel.hidden = false;
    showStatus("This is a personalised greeting from " + current.from + ". Download the image or share it with its matching link.");
    shareButton.textContent = "Share card + link ↗";
    openEditorButton.textContent = "Create your own greeting →";
  } else {
    renderCard(current);
  }

  document.getElementById("year").textContent = String(new Date().getFullYear());
  openEditorButton.addEventListener("click", openEditor);
  cancelButton.addEventListener("click", closeEditor);
  editor.addEventListener("submit", buildPersonalGreeting);
  messageInput.addEventListener("input", updateCharacterCount);
  toneInput.addEventListener("change", updateMessageSuggestion);
  generateButton.addEventListener("click", updateMessageSuggestion);
  downloadButton.addEventListener("click", downloadGreeting);
  shareButton.addEventListener("click", shareGreeting);
  copyButton.addEventListener("click", copyGreetingLink);
  copyVisibleButton.addEventListener("click", function () {
    copyText(linkInput.value).then(function (copied) {
      showStatus(copied ? "Card link copied." : "Select the link above and copy it.");
    });
  });
})();