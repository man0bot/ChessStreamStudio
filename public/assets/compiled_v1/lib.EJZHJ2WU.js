import {
  wireCropDialog
} from "./lib.YHPJEXI6.js";
import {
  spinnerHtml
} from "./lib.IWRKTI42.js";
import {
  text
} from "./lib.EIIKAAPN.js";
import {
  frag
} from "./lib.6LS3Y7DQ.js";

// ../bits/src/flairPicker.ts
async function flairPickerLoader(element) {
  var _a;
  const selectEl = element.querySelector("select");
  const pickerEl = element.querySelector(".flair-picker");
  const removeEl = element.querySelector(".emoji-remove");
  const isOpen = () => !pickerEl.classList.contains("none");
  const toggle = () => {
    if (isOpen() && (pickerEl.contains(document.activeElement) || document.activeElement === removeEl))
      selectEl.focus();
    pickerEl.classList.toggle("none");
  };
  const onEmojiSelect = (i) => {
    var _a2, _b;
    (_a2 = element.querySelector(".emoji-popup-button option")) == null ? void 0 : _a2.remove();
    if (i == null ? void 0 : i.id) selectEl.append(frag('<option value="' + i.id + '" selected></option>'));
    element.querySelector(".emoji-popup-button img").src = (_b = i == null ? void 0 : i.src) != null ? _b : "";
    toggle();
  };
  const onClick = async (e) => {
    if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    toggle();
    selectEl.focus();
  };
  await Promise.all([
    site.asset.loadCss({ key: "bits.flairPicker" }),
    site.asset.loadEsm("bits.flairPicker", {
      init: {
        element: pickerEl,
        onEmojiSelect,
        close: (e) => {
          if (!isOpen() || selectEl.contains(e.target)) return;
          toggle();
        }
      }
    })
  ]);
  ["mousedown", "keydown"].forEach((t) => selectEl.addEventListener(t, onClick));
  removeEl.addEventListener("click", () => onEmojiSelect());
  (_a = element.closest(".dialog-content")) == null ? void 0 : _a.addEventListener("click", (e) => {
    if (!isOpen() || [selectEl, pickerEl].some((el) => el.contains(e.target))) return;
    e.preventDefault();
    toggle();
  });
  if (!CSS.supports("selector(:has(option))")) {
    element.querySelector("img").style.display = "block";
    removeEl.style.display = "block";
  }
}

// ../bits/src/bits.ts
function initModule(args) {
  switch (args.fn) {
    case "autoForm":
      return autoForm(args);
    case "colorizeYesNoTable":
      return colorizeYesNoTable();
    case "contact":
      return contact();
    case "dailyFeed":
      return dailyFeed();
    case "embedReasonToggle":
      return embedReasonToggle();
    case "eventCountdown":
      return eventCountdown();
    case "faq":
      return faq();
    case "importer":
      return importer();
    case "pmAll":
      return pmAll();
    case "relayForm":
      return relayForm();
    case "setAssetInfo":
      return setAssetInfo();
    case "streamerSubscribe":
      return streamerSubscribe();
    case "thanksReport":
      return thanksReport();
    case "titleRequest":
      return titleRequest();
    case "validateEmail":
      return validateEmail();
    case "emailErrorCheck":
      return emailErrorCheck();
    case "appealTopicSelect":
      return appealTopicSelect();
    default:
      console.error("Unknown bits function", args.fn);
  }
}
function autoForm({ selector, ops }) {
  const el = document.querySelector(selector);
  const oplist = ops.split(" ");
  if (!el || oplist.length === 0) return;
  if (oplist.includes("focus")) el.focus();
  if (oplist.includes("begin")) el.setSelectionRange(0, 0);
}
function colorizeYesNoTable() {
  document.querySelectorAll(".slist td").forEach((td) => {
    if (td.textContent === "YES") td.style.color = "green";
    else if (td.textContent === "NO") td.style.color = "red";
  });
}
function contact() {
  location.hash || (location.hash = "#help-root");
  contactEmail();
}
function contactEmail() {
  $("a.contact-email-obfuscated").one("click", function() {
    $(this).html("...");
    setTimeout(() => {
      const address = atob(this.dataset.email);
      $(this).html(address).attr("href", `mailto:${address}`);
    }, 300);
    return false;
  });
}
function dailyFeed() {
  $(".emoji-details").each(function() {
    flairPickerLoader(this);
  });
}
function embedReasonToggle() {
  const el = document.getElementById("form3-reason");
  el.addEventListener("change", () => {
    $(".report-reason").addClass("none").filter(".report-reason-" + el.value).removeClass("none");
  });
}
var SECOND = 1e3;
var MINUTE = SECOND * 60;
var HOUR = MINUTE * 60;
var DAY = HOUR * 24;
function eventCountdown() {
  $(".event .countdown").each(function() {
    if (!this.dataset.seconds) return;
    const $el = $(this);
    const seconds = parseInt(this.dataset.seconds) - 1;
    const target = Date.now() + seconds * 1e3;
    const redraw = function() {
      const distance = target - Date.now();
      if (distance > 0) {
        $el.find(".days").text(Math.floor(distance / DAY).toString());
        $el.find(".hours").text(Math.floor(distance % DAY / HOUR).toString());
        $el.find(".minutes").text(Math.floor(distance % HOUR / MINUTE).toString());
        $el.find(".seconds").text(
          Math.floor(distance % MINUTE / SECOND).toString().padStart(2, "0")
        );
      } else {
        clearInterval(interval);
        site.reload();
      }
    };
    const interval = setInterval(redraw, SECOND);
    redraw();
  });
}
function faq() {
  if (location.hash) {
    const target = document.querySelector(location.hash);
    const details = target == null ? void 0 : target.closest("details");
    if (details) {
      details.open = true;
    }
  }
  document.querySelectorAll("details > summary").forEach((summary) => {
    summary.addEventListener("click", () => {
      const details = summary.closest("details");
      if (!(details == null ? void 0 : details.id)) return;
      history.replaceState(null, "", `#${details.id}`);
    });
  });
}
function importer() {
  const $form = $("main.importer form");
  $form.on("submit", () => setTimeout(() => $form.html(spinnerHtml), 50));
  $form.find("input[type=file]").on("change", function() {
    var _a;
    const file = (_a = this.files) == null ? void 0 : _a[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      var _a2;
      return $form.find("textarea").val((_a2 = e.target) == null ? void 0 : _a2.result);
    };
    reader.readAsText(file);
  });
}
function pmAll() {
  $(".copy-url-button").on("click", function(e) {
    $("#form3-message").val($("#form3-message").val() + e.target.dataset.copyurl + "\n");
  });
}
function relayForm() {
  wireCropDialog({
    aspectRatio: 2 / 1,
    post: { url: $(".relay-image-edit").attr("data-post-url"), field: "image" },
    selectClicks: $(".select-image, .drop-target"),
    selectDrags: $(".drop-target")
  });
  const $source = $("#form3-syncSource");
  const showSource = () => $(".relay-form__sync").each(function() {
    this.classList.toggle("none", !this.classList.contains(`relay-form__sync-${$source.val()}`));
  });
  $source.on("change", showSource);
  showSource();
}
var githubRepoRoot = "https://github.com/lichess-org/lila";
function setAssetInfo() {
  $("#asset-version-date").text(site.info.date);
  $("#asset-version-commit").attr("href", githubRepoRoot + "/commits/" + site.info.commit).attr("target", "_blank").find("pre").text(site.info.commit.slice(0, 7));
  $("#asset-version-upcoming").attr("href", githubRepoRoot + "/compare/" + site.info.commit + "...master").attr("target", "_blank").find("pre").text("...");
}
function streamerSubscribe() {
  $(".streamer-show").on("change", ".streamer-subscribe input", (e) => {
    const target = e.target;
    const action = target.dataset.action;
    if (action) {
      const url = new URL(action, location.href);
      url.searchParams.set("set", String(target.checked));
      text(url.pathname + url.search, { method: "post" });
      url.searchParams.set("set", String(!target.checked));
      target.dataset.action = url.pathname + url.search;
    }
  });
}
function titleRequest() {
  $(".title-image-edit").each(function() {
    wireCropDialog({
      post: { url: $(this).attr("data-post-url"), field: "image" },
      selectClicks: $(this).find(".drop-target"),
      selectDrags: $(this).find(".drop-target")
    });
  });
}
function thanksReport() {
  const $button = $("button.report-block");
  $button.one("click", function() {
    $button.find("span").text("Blocking...");
    fetch($button.data("action"), { method: "post" }).then(
      async (res) => $button.find("span").text(res.ok ? "Blocked!" : "Block error")
    );
  });
}
function validateEmail() {
  const email = document.getElementById("new-email");
  const currentError = "This is already your current email.";
  email.setCustomValidity(currentError);
  email.addEventListener("input", function() {
    email.setCustomValidity(email.validity.patternMismatch ? currentError : "");
  });
}
function emailErrorCheck() {
  const fetchError = async (backoff) => {
    const error = await text("/dev/email-error");
    if (error) {
      $(".email-confirm-banner").addClass("error").html(`<a href="/signup/check-your-email">We sent the email, but it was rejected.</a><code></code>`);
      $(".email-confirm-banner code").text(error);
    } else setTimeout(() => fetchError(backoff * 1.5), backoff);
  };
  fetchError(3e3);
}
function appealTopicSelect() {
  $(".appeal-filters").on("change", function() {
    location.href = `/appeal/queue?topic=${this.value}`;
  });
}

export {
  initModule,
  contactEmail
};
//# sourceMappingURL=lib.EJZHJ2WU.js.map
