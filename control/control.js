(function () {
  'use strict';

  let inputElement;
  let iframeElement;

  function updateIframe(cardNo) {
    if (!iframeElement) return;
    const url = `https://localhost:3002/tees?CARD_NO=${encodeURIComponent(cardNo || '')}`;
    iframeElement.src = url;
  }

  function setProperty(change) {
    if (!inputElement) return;

    switch (change.key) {
      case 'CardNo':
        if (inputElement.value !== change.value) {
          inputElement.value = change.value ?? '';
          updateIframe(change.value ?? '');
        }
        break;
    }
  }

  function onInputChange(event) {
    const newValue = event.target.value;
    WebCC.setProperty('CardNo', newValue);
    WebCC.raiseEvent('onChange', { value: newValue });

    updateIframe(newValue);
  }

  function initializeInput() {
    inputElement = document.getElementById('myInputField');
    iframeElement = document.getElementById('myIframe');

    if (!inputElement) {
      console.error("❌ Input element not found!");
      return;
    }
    if (!iframeElement) {
      console.error("❌ Iframe element not found!");
      return;
    }

    inputElement.addEventListener('input', onInputChange);
    inputElement.addEventListener('change', onInputChange);

    const currentCardNo = WebCC.Properties.CardNo;
    setProperty({ key: 'CardNo', value: currentCardNo });
    updateIframe(currentCardNo);

    WebCC.onPropertyChanged.subscribe(setProperty);
  }

  WebCC.start(
    function (result) {
      if (result) {
        console.log("✅ Connected to Unified Runtime");
        initializeInput();
      } else {
        console.error("❌ Connection to Unified Runtime failed");
      }
    },
    {
      methods: {},
      events: ['onChange'],
      properties: {
        CardNo: 'Enter text...',
      }
    },
    [],
    10000
  );
})();
