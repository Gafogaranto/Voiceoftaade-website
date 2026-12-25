/* Date aware Christmas and New Year greeting for Voiceoftaade Publications. */
(function () {
  "use strict";
  const feature = document.querySelector("[data-seasonal-feature]");
  const announcement = document.querySelector("[data-seasonal-announcement]");
  if (!feature) return;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const values = {};
  parts.forEach(function (part) { if (part.type !== "literal") values[part.type] = part.value; });
  const today = values.year + "-" + values.month + "-" + values.day;
  const title = feature.querySelector("[data-seasonal-title]");
  const eyebrow = feature.querySelector("[data-seasonal-eyebrow]");
  const message = feature.querySelector("[data-seasonal-message]");
  const countdown = feature.querySelector("[data-seasonal-countdown]");
  const setAnnouncement = function (text) { if (announcement) announcement.textContent = text; };

  if (today >= "2026-12-24" && today <= "2026-12-26") {
    feature.hidden = false;
    eyebrow.textContent = "A SEASON OF GRATITUDE AND NEW BEGINNINGS";
    title.textContent = "Merry Christmas, and a thoughtful New Year.";
    message.textContent = "May your Christmas bring peace, generosity and meaningful moments. As 2027 approaches, may the coming year bring fresh perspectives, worthwhile connections and the courage to turn good ideas into purposeful action. Thank you for reading and growing with Voiceoftaade Publications.";
    setAnnouncement("MERRY CHRISTMAS · WARM WISHES FROM VOICEOFTAADE PUBLICATIONS");
  } else if (today >= "2026-12-27" && today <= "2026-12-30") {
    feature.hidden = false;
    eyebrow.textContent = "CLOSING THE YEAR WITH GRATITUDE";
    title.textContent = "The year is turning. Make room for what matters.";
    message.textContent = "Before the calendar turns, take a moment to recognise what you have learned, the people who have shaped your year and the ideas worth carrying forward. Thank you for making Voiceoftaade Publications part of your reading journey. Here is to a thoughtful 2027.";
    setAnnouncement("CLOSING 2026 WITH GRATITUDE · LOOKING AHEAD TO 2027");
  } else if (today === "2026-12-31") {
    feature.hidden = false;
    eyebrow.textContent = "THE FINAL PAGE OF 2026";
    title.textContent = "One year closes. A new chapter awaits.";
    message.textContent = "As 2026 comes to a close, we are grateful for every reader, every shared idea and every moment of reflection. May 2027 bring clearer perspectives, meaningful connections and purposeful beginnings.";
    setAnnouncement("FAREWELL 2026 · WELCOME, 2027");
  } else if (today >= "2027-01-01" && today <= "2027-01-07") {
    feature.hidden = false;
    eyebrow.textContent = "A NEW YEAR OF IDEAS, STORIES AND POSSIBILITIES";
    title.textContent = "Welcome to 2027.";
    message.textContent = "A new year brings room to learn, ask better questions and see familiar things from a fresh perspective. Thank you for being part of the Voiceoftaade reading community. May the year ahead be thoughtful, purposeful and full of meaningful discovery.";
    if (countdown) countdown.hidden = true;
    setAnnouncement("HAPPY NEW YEAR 2027 · MAY THE YEAR BRING PURPOSE AND POSSIBILITY");
  } else {
    feature.hidden = true;
    setAnnouncement("IDEAS · PERSPECTIVES · PURPOSE");
    return;
  }

  if (countdown && today < "2027-01-01") {
    const target = Date.parse("2027-01-01T00:00:00+01:00");
    const nodes = {
      days: countdown.querySelector("[data-countdown-days]"),
      hours: countdown.querySelector("[data-countdown-hours]"),
      minutes: countdown.querySelector("[data-countdown-minutes]"),
      seconds: countdown.querySelector("[data-countdown-seconds]")
    };
    const pad = function (number) { return String(number).padStart(2, "0"); };
    const tick = function () {
      const remaining = Math.max(0, target - Date.now());
      const seconds = Math.floor(remaining / 1000);
      nodes.days.textContent = pad(Math.floor(seconds / 86400));
      nodes.hours.textContent = pad(Math.floor((seconds % 86400) / 3600));
      nodes.minutes.textContent = pad(Math.floor((seconds % 3600) / 60));
      nodes.seconds.textContent = pad(seconds % 60);
      if (remaining <= 0) countdown.hidden = true;
    };
    tick();
    window.setInterval(tick, 1000);
  }
})();
