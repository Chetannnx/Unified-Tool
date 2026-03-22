(function () {
  'use strict';

  let iframeEl;
  let selectedField = "";

  const KEYBOARD_ORIGIN = "https://192.168.1.2:3003";

  // =========================
  // 🔥 SEND VALUE TO KEYBOARD
  // =========================
  function sendToKeyboard(value) {
    if (!iframeEl) return;

    iframeEl.contentWindow.postMessage({
      type: "setFieldName",
      name: selectedField,
      value: value || ""
    }, "*");

    console.log("➡️ Sent to keyboard:", selectedField, value);
  }

  // =========================
  // 🔥 RECEIVE FROM KEYBOARD
  // =========================
  function handleKeyboardMessage(event) {

    if (event.origin !== KEYBOARD_ORIGIN) return;
    if (!event.data) return;

    console.log("⬅️ Message:", event.data);

    // =========================
    // 🔥 KEY INPUT
    // =========================
    if (event.data.type === "keyboardInput") {

      const value = event.data.value;

      console.log("Keyboard Value:", value);

      // 🔥 WRITE TO CORRECT TAG
      switch (selectedField) {

        case "SetPoint":
          WebCC.Properties.SetPoint = value;
          break;

        case "SetParam":
          WebCC.Properties.SetParam = value;
          break;

        case "SetPressure":
          WebCC.Properties.SetPressure = value;
          break;
      }
    }

    // =========================
    // 🔥 ENTER → CLOSE KEYBOARD
    // =========================
    if (event.data.type === "keyboardEnter") {
      iframeEl.style.display = "none";
    }
  }

  // =========================
  // 🔥 TAG → CWC
  // =========================
  function setProperty(change) {

    // 🔥 WHICH FIELD SELECTED
    if (change.key === "SelectedField") {
      selectedField = change.value;
      console.log("✅ Selected Field:", selectedField);

      // 🔥 SEND CURRENT VALUE TO KEYBOARD
      let value = "";

      switch (selectedField) {
        case "SetPoint":
          value = WebCC.Properties.SetPoint;
          break;

        case "SetParam":
          value = WebCC.Properties.SetParam;
          break;

        case "SetPressure":
          value = WebCC.Properties.SetPressure;
          break;
      }

      sendToKeyboard(value);
    }

    // 🔥 UPDATE VALUE IF TAG CHANGES
    if (change.key === selectedField) {
      sendToKeyboard(change.value);
    }
  }

  // =========================
  // 🔥 INIT
  // =========================
  function initialize() {

    iframeEl = document.getElementById("keyboardFrame");

    if (!iframeEl) {
      console.error("❌ iframe not found");
      return;
    }

    window.addEventListener("message", handleKeyboardMessage);

    WebCC.onPropertyChanged.subscribe(setProperty);

    console.log("🚀 Multi-field keyboard ready");
  }

  // =========================
  // 🔥 START
  // =========================
  WebCC.start(
    function (result) {
      if (result) {
        initialize();
      } else {
        console.error("❌ CWC Failed");
      }
    },
    {
      methods: {},
      events: [],
      properties: {
        SetPoint: '',
        SetParam: '',
        SetPressure: '',
        SelectedField: ''
      }
    }
  );

})();