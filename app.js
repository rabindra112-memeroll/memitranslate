// Memi Translate - front-end logic
const $ = function (id) { return document.getElementById(id); };

const source = $("source");
const target = $("target");
const tone = $("tone");
const text = $("text");
const count = $("count");
const go = $("go");
const msg = $("msg");
const result = $("result");
const nativeOut = $("native");
const romanOut = $("roman");
const romanWrap = $("romanwrap");
const notesOut = $("notes");
const engine = $("engine");

const ROMAN = { hi: true, ja: true, ko: true, "zh-CN": true };
let last = null;

function setMsg(value, bad) {
  msg.textContent = value || "";
  msg.className = bad ? "msg bad" : "msg";
}

function updateCount() {
  count.textContent = text.value.length + " / 1000";
}

text.addEventListener("input", updateCount);
updateCount();

$("clear").onclick = function () {
  text.value = "";
  updateCount();
  result.hidden = true;
  setMsg("");
  text.focus();
};

$("examples").onclick = function (event) {
  const b = event.target.closest("button[data-text]");
  if (!b) return;
  text.value = b.dataset.text;
  source.value = b.dataset.source;
  updateCount();
  text.focus();
};

$("swap").onclick = function () {
  const from = source.value;
  const to = target.value;
  if (from === "hi-Latn") {
    // Hinglish is only a source option; swap to Hindi native
    source.value = to;
    target.value = "hi";
  } else {
    source.value = to;
    target.value = from;
  }
};

async function translate() {
  const value = text.value.trim();
  if (!value) {
    setMsg("Please write something first.", true);
    text.focus();
    return;
  }

  go.disabled = true;
  setMsg("Translating...");
  result.hidden = true;

  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text: value,
        source: source.value,
        target: target.value,
        tone: tone.value
      })
    });

    const data = await res.json().catch(function () { return {}; });

    if (!res.ok) {
      const messages = {
        400: data.error || "Please check the text and try again.",
        429: data.error || "Daily free limit reached. Please try again later.",
        500: "The translator is not ready yet. Please try again.",
        502: "The AI service did not answer. Please try again."
      };
      setMsg(messages[res.status] || data.error || "Could not translate. Please try again.", true);
      return;
    }

    last = data;
    nativeOut.textContent = data.translation_native || "";
    romanOut.textContent = data.translation_roman || "";
    romanWrap.hidden = !data.translation_roman;
    notesOut.textContent = data.notes || "";
    notesOut.hidden = !data.notes;
    engine.textContent = data.engine || "Gemini";
    result.hidden = false;
    setMsg("");
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) {
    setMsg("Network error. Check your internet and try again.", true);
  } finally {
    go.disabled = false;
  }
}

go.onclick = translate;

$("again").onclick = function () {
  result.hidden = true;
  text.focus();
};

text.addEventListener("keydown", function (event) {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    translate();
  }
});

document.querySelectorAll(".copy").forEach(function (button) {
  button.onclick = async function () {
    const what = button.dataset.copy;
    const value = what === "native" ? nativeOut.textContent : romanOut.textContent;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = "Copied";
      setTimeout(function () { button.textContent = "Copy"; }, 1200);
    } catch (e) {
      setMsg("Could not copy. Select the text and copy it manually.", true);
    }
  };
});

$("share").onclick = async function () {
  if (!last) return;
  const payload = (last.translation_native || "") +
    (last.translation_roman ? "\n" + last.translation_roman : "");
  try {
    if (navigator.share) {
      await navigator.share({ title: "Memi Translate", text: payload });
    } else {
      await navigator.clipboard.writeText(payload);
      setMsg("Copied. Paste it anywhere.");
    }
  } catch (e) {
    // user closed the share sheet
  }
};
