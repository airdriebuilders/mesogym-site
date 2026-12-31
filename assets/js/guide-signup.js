/* Meso Gym — Free Guide Sign-up Form Controller
   Set GUIDE_SIGNUP_ENDPOINT to the deployed backend URL after owner approval and Quinn QA audit.
   While empty, the form stays in safe preview mode and never posts or swallows email addresses. */
(function () {
  // RELEASE STEP: set to 'https://europe-west2-meso-lab-app.cloudfunctions.net/guideSignupApi/api/guide/signup' at release time.
  var GUIDE_SIGNUP_ENDPOINT = 'https://europe-west2-meso-lab-app.cloudfunctions.net/guideSignupApi/api/guide/signup';
  var form = document.getElementById('guide-signup-form');
  if (!form) return;

  var emailInput = form.querySelector('#g-email');
  var guideBox = form.querySelector('#g-consent-guide');
  var tipsBox = form.querySelector('#g-consent-tips');
  var honeyInput = form.querySelector('input[name="_honey"]');
  var errBox = form.querySelector('.form-errors');
  var errList = errBox ? errBox.querySelector('ul') : null;
  var noticeBox = form.querySelector('.guide-notice');
  var submitBtn = form.querySelector('button[type="submit"]');

  function clearFeedback() {
    if (errBox) errBox.hidden = true;
    if (errList) errList.innerHTML = '';
  }

  function showErrors(msgs) {
    if (!errBox || !errList) return;
    errList.innerHTML = '';
    msgs.forEach(function (m) {
      var li = document.createElement('li');
      li.textContent = m;
      errList.appendChild(li);
    });
    errBox.hidden = false;
    errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function showNotice(title, detail) {
    if (!noticeBox) return;
    noticeBox.innerHTML = '';
    var strong = document.createElement('strong');
    strong.textContent = title;
    noticeBox.appendChild(strong);
    if (detail) {
      noticeBox.appendChild(document.createTextNode(' ' + detail));
    }
    noticeBox.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearFeedback();

    var email = (emailInput && emailInput.value || '').trim();
    var errors = [];
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.push('Please enter a valid email address.');
    }
    if (!guideBox || !guideBox.checked) {
      errors.push('Please check “Email me the free guide” to receive the guide.');
    }
    if (errors.length) {
      showErrors(errors);
      return;
    }

    if (!GUIDE_SIGNUP_ENDPOINT) {
      showNotice(
        'Sign-ups open soon.',
        'Email delivery isn’t live yet, so nothing was sent or stored. You can try the demo right now on mesogym.com.'
      );
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    fetch(GUIDE_SIGNUP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email,
        consent_guide: Boolean(guideBox && guideBox.checked),
        consent_tips: Boolean(tipsBox && tipsBox.checked),
        _honey: (honeyInput && honeyInput.value) || '',
        source_page: window.location.pathname || '/beginner-workout-plan.html'
      })
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.data || !res.data.ok) {
          showErrors([(res.data && res.data.error) || 'Something went wrong. Please try again.']);
          return;
        }
        showNotice('Check your inbox.', res.data.message || 'We’ve sent your confirmation email.');
        form.reset();
      })
      .catch(function () {
        showErrors(['Could not connect right now. Please try again in a moment.']);
      })
      .finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
  });
})();
