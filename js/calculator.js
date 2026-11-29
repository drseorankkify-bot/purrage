(function () {
  'use strict';

  var form = document.getElementById('age-form');
  var ageInput = document.getElementById('cat-age');
  var monthsInput = document.getElementById('cat-months');
  var dobInput = document.getElementById('cat-dob');
  var breedSelect = document.getElementById('cat-breed');
  var ageLabel = document.getElementById('age-label');
  var ageUnit = document.getElementById('age-unit');
  var ageHint = document.getElementById('age-hint');
  var resultPanel = document.getElementById('result-panel');
  var calcCard = document.querySelector('.calculator-card');
  var resultTopline = resultPanel.querySelector('.result-topline');
  var humanAge = document.getElementById('human-age');
  var resultAgeUnit = resultPanel.querySelector('.result-age small');
  var resultStage = document.getElementById('result-stage');
  var resultStageDescription = document.getElementById('result-stage-description');
  var resultNote = document.getElementById('result-note');
  var resultSeven = document.getElementById('result-seven');
  var resultLifespan = document.getElementById('result-lifespan');
  var resultLifestyle = document.getElementById('result-lifestyle');
  var resultVet = document.getElementById('result-vet');
  var resultNextLink = document.getElementById('result-next-link');
  var resultBreedLink = document.getElementById('result-breed-link');
  var ageError = document.getElementById('age-error');
  var resultReset = document.getElementById('result-reset');
  var copyButton = document.getElementById('copy-result');
  var stageCards = document.querySelectorAll('[data-life-stage]');
  var directionButtons = document.querySelectorAll('.direction-btn');
  var modeButtons = document.querySelectorAll('.mode-btn');
  var catOnly = document.querySelectorAll('[data-cat-only]');
  var yearsMonthsRow = document.getElementById('years-months-row');
  var yearsField = document.getElementById('years-field');
  var monthsField = document.getElementById('months-field');
  var dobField = document.getElementById('dob-field');

  var lifeStageDescriptions = {
    Kitten: 'Still growing into those tiny paws and a big personality.',
    Junior: 'Curious, confident, and learning the rhythms of the world.',
    Prime: 'In their most playful, capable, and adventurous years.',
    Mature: 'A steady, self-assured companion who knows what they like.',
    Senior: 'Settled, wise, and deserving of a little extra softness.',
    Geriatric: 'A wonderfully seasoned cat with a lifetime of stories.',
  };

  // Where to go next for each life stage.
  var stageLinks = {
    Kitten: ['/kitten-age-chart/', 'Kitten age chart'],
    Junior: ['/cat-life-stages/', 'Cat life stages'],
    Prime: ['/cat-feeding-guide/', 'Cat feeding guide'],
    Mature: ['/healthy-cat-weight/', 'Healthy cat weight'],
    Senior: ['/senior-cat-care/', 'Senior cat care routine'],
    Geriatric: ['/senior-cat-health/', 'Senior cat health guide'],
  };

  var lifestyleNotes = {
    indoor: 'Living indoors avoids outdoor risks such as road injuries and fights with other animals.',
    'indoor-outdoor': 'Supervised outdoor time, such as a garden, a catio or a harness, keeps outdoor risks such as road injuries and fights lower.',
    outdoor: 'Outdoor-only cats face more risks, including road injuries, fights and getting lost. Keeping your cat in at night and adding supervised outdoor space can reduce them.',
  };

  var MAX_CAT_AGE = 30;
  var MAX_HUMAN_AGE = 24 + (MAX_CAT_AGE - 2) * 4; // 136

  var direction = 'cat-to-human';
  var mode = 'years';
  var lastSummary = '';

  function validateCatAge(catAgeInYears) {
    if (
      typeof catAgeInYears !== 'number' ||
      !Number.isFinite(catAgeInYears) ||
      catAgeInYears < 0 ||
      catAgeInYears > MAX_CAT_AGE
    ) {
      throw new Error('Please enter a cat age between 0 and ' + MAX_CAT_AGE + ' years.');
    }

    return catAgeInYears;
  }

  function validateHumanAge(humanAgeInYears) {
    if (
      typeof humanAgeInYears !== 'number' ||
      !Number.isFinite(humanAgeInYears) ||
      humanAgeInYears < 0 ||
      humanAgeInYears > MAX_HUMAN_AGE
    ) {
      throw new Error('Please enter a human age between 0 and ' + MAX_HUMAN_AGE + ' years.');
    }

    return humanAgeInYears;
  }

  function calculateCatAge(catAgeInYears) {
    var age = validateCatAge(catAgeInYears);

    if (age <= 1) {
      return age * 15;
    }

    if (age <= 2) {
      return 15 + ((age - 1) * 9);
    }

    return 24 + ((age - 2) * 4);
  }

  // Inverse of calculateCatAge: given a human-equivalent age, return the cat's age in years.
  function calculateHumanToCatAge(humanAgeInYears) {
    var age = validateHumanAge(humanAgeInYears);

    if (age <= 15) {
      return age / 15;
    }

    if (age <= 24) {
      return 1 + ((age - 15) / 9);
    }

    return 2 + ((age - 24) / 4);
  }

  function getLifeStage(catAgeInYears) {
    var age = validateCatAge(catAgeInYears);

    if (age < 0.5) return 'Kitten';
    if (age < 2) return 'Junior';
    if (age < 6) return 'Prime';
    if (age < 10) return 'Mature';
    if (age < 14) return 'Senior';
    return 'Geriatric';
  }

  window.calculateCatAge = calculateCatAge;
  window.calculateHumanToCatAge = calculateHumanToCatAge;
  window.getLifeStage = getLifeStage;

  function numberOrNull(input) {
    var v = input.value.trim();
    return v === '' ? null : Number(v);
  }

  function clearErrors() {
    ageError.textContent = '';
    ageInput.removeAttribute('aria-invalid');
    monthsInput.removeAttribute('aria-invalid');
    dobInput.removeAttribute('aria-invalid');
  }

  function fail(message, field) {
    ageError.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    field.focus();
    return null;
  }

  // Read the entered age and return it as a number of years (cat years in cat-to-human
  // mode, human years in human-to-cat mode), or null after showing an error.
  function readAge() {
    clearErrors();

    if (direction === 'human-to-cat') {
      var human = numberOrNull(ageInput);
      if (human === null) return fail('Add your age in years.', ageInput);
      if (!Number.isFinite(human) || human < 0 || human > MAX_HUMAN_AGE) {
        return fail('Please enter a number between 0 and ' + MAX_HUMAN_AGE + ' years.', ageInput);
      }
      return human;
    }

    if (mode === 'dob') {
      var raw = dobInput.value;
      if (!raw) return fail('Add your cat’s date of birth, or a best guess.', dobInput);
      var dob = new Date(raw + 'T00:00:00');
      var now = new Date();
      if (isNaN(dob.getTime()) || dob > now) {
        return fail('Please choose a date in the past.', dobInput);
      }
      var years = Math.round(((now - dob) / (365.25 * 24 * 60 * 60 * 1000)) * 12) / 12;
      if (years > MAX_CAT_AGE) {
        return fail('Please enter a date within the last ' + MAX_CAT_AGE + ' years.', dobInput);
      }
      return years;
    }

    var y = numberOrNull(ageInput);
    var m = numberOrNull(monthsInput);
    if (y === null && m === null) return fail('Add your cat’s age in years, months, or both.', ageInput);
    if (y !== null && (!Number.isFinite(y) || y < 0 || y > MAX_CAT_AGE)) {
      return fail('Please enter years between 0 and ' + MAX_CAT_AGE + '.', ageInput);
    }
    if (m !== null && (!Number.isFinite(m) || m < 0 || m > 11)) {
      return fail('Please enter months between 0 and 11.', monthsInput);
    }
    var total = (y || 0) + (m || 0) / 12;
    if (total > MAX_CAT_AGE) {
      return fail('Please enter an age of ' + MAX_CAT_AGE + ' years or less.', ageInput);
    }
    return total;
  }

  function formatAge(age) {
    return Number.isInteger(age) ? String(age) : age.toFixed(1);
  }

  function describeCatAge(years) {
    var totalMonths = Math.round(years * 12);
    var y = Math.floor(totalMonths / 12);
    var m = totalMonths % 12;
    var parts = [];
    if (y > 0) parts.push(y + (y === 1 ? ' year' : ' years'));
    if (m > 0) parts.push(m + (m === 1 ? ' month' : ' months'));
    return parts.length ? parts.join(' ') : 'under 1 month';
  }

  function updateLifeStageGuide(activeStage) {
    stageCards.forEach(function (card) {
      var isCurrent = card.getAttribute('data-life-stage') === activeStage;
      card.classList.toggle('is-current', isCurrent);

      if (isCurrent) {
        card.setAttribute('aria-current', 'true');
      } else {
        card.removeAttribute('aria-current');
      }
    });
  }

  function selectedLifestyle() {
    var checked = form.querySelector('input[name="lifestyle"]:checked');
    return checked ? checked.value : '';
  }

  function setItem(el, text) {
    el.textContent = text || '';
    el.hidden = !text;
  }

  function fitCard() {
    // The result panel is absolutely positioned over the card, so let the card grow to fit it.
    calcCard.style.minHeight = '';
    var needed = resultPanel.scrollHeight;
    if (needed > calcCard.offsetHeight) calcCard.style.minHeight = needed + 'px';
  }

  function showResult(entered) {
    var catAgeInYears, displayAge, lifeStage;
    var catToHuman = direction === 'cat-to-human';

    if (catToHuman) {
      catAgeInYears = entered;
      displayAge = calculateCatAge(entered);
      lifeStage = getLifeStage(catAgeInYears);

      resultTopline.lastChild.textContent = ' Their approximate human age';
      resultAgeUnit.textContent = 'years old';
      resultNote.textContent = 'This estimate uses the classic 15 / 9 / 4 rule; real aging is wonderfully individual.';
    } else {
      catAgeInYears = calculateHumanToCatAge(entered);
      displayAge = catAgeInYears;
      lifeStage = getLifeStage(catAgeInYears);

      resultTopline.lastChild.textContent = ' Their approximate cat age';
      resultAgeUnit.textContent = 'years old (in cat years)';
      resultNote.textContent = 'This estimate reverses the classic 15 / 9 / 4 rule; real aging is wonderfully individual.';
    }

    humanAge.textContent = formatAge(displayAge);
    resultStage.textContent = lifeStage;
    resultStageDescription.textContent = lifeStageDescriptions[lifeStage];
    updateLifeStageGuide(lifeStage);

    // Extra context under the result.
    if (catToHuman) {
      var seven = Math.round(catAgeInYears * 7);
      setItem(resultSeven, 'The old “×7” rule would say ' + seven + '. This estimate says ' + formatAge(displayAge) + '.');
      var lifestyle = selectedLifestyle();
      setItem(resultLifestyle, lifestyle ? lifestyleNotes[lifestyle] + ' Lifestyle does not change the age estimate.' : '');
      setItem(resultLifespan, 'In an English study of 4,009 cats, the median age at death was 14.0 years. Your cat is ' + describeCatAge(catAgeInYears) + ' old.');
    } else {
      setItem(resultSeven, '');
      setItem(resultLifestyle, '');
      setItem(resultLifespan, '');
    }
    setItem(resultVet, catAgeInYears >= 10 ? 'Cats aged 10 and over should see a vet at least every six months (AAHA/AAFP guidelines).' : '');

    var link = stageLinks[lifeStage];
    resultNextLink.href = link[0];
    resultNextLink.textContent = link[1];

    var breed = catToHuman && breedSelect.value ? breedSelect : null;
    if (breed) {
      resultBreedLink.href = '/' + breed.value + '-lifespan/';
      resultBreedLink.textContent = 'The ' + breed.options[breed.selectedIndex].text + ' lifespan guide';
      resultBreedLink.hidden = false;
    } else {
      resultBreedLink.hidden = true;
    }

    lastSummary = (catToHuman
      ? 'My cat (' + describeCatAge(catAgeInYears) + ') is about ' + formatAge(displayAge) + ' in human years: ' + lifeStage + ' stage.'
      : 'A person aged ' + formatAge(entered) + ' is about ' + formatAge(displayAge) + ' in cat years: ' + lifeStage + ' stage.') +
      ' Calculated at https://www.purrage.com/';

    form.hidden = false;
    resultPanel.hidden = false;
    fitCard();

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'calculate_cat_age', { direction: direction, input_mode: mode, life_stage: lifeStage });
    }

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resultPanel.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
  }

  function hideResult() {
    resultPanel.hidden = true;
    calcCard.style.minHeight = '';
    updateLifeStageGuide(null);
  }

  function applyVisibility() {
    var catToHuman = direction === 'cat-to-human';
    catOnly.forEach(function (el) { el.hidden = !catToHuman; });

    if (catToHuman) {
      var dobMode = mode === 'dob';
      yearsMonthsRow.hidden = dobMode;
      dobField.hidden = !dobMode;
      modeButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-mode') === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      ageHint.textContent = dobMode
        ? 'A best guess is fine for a rescue cat.'
        : 'Decimals are welcome, like 0.5 or 1.5. You can also add months.';
    } else {
      yearsMonthsRow.hidden = false;
      dobField.hidden = true;
      ageHint.textContent = 'Decimals are welcome, like 30 or 42.5.';
    }
  }

  function setMode(newMode) {
    mode = newMode;
    clearErrors();
    applyVisibility();
    (mode === 'dob' ? dobInput : ageInput).focus();
  }

  function setDirection(newDirection) {
    direction = newDirection;
    mode = 'years';
    clearErrors();
    hideResult();
    ageInput.value = '';
    monthsInput.value = '';
    dobInput.value = '';

    directionButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-direction') === direction;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (direction === 'cat-to-human') {
      ageLabel.textContent = 'Cat’s age: years';
      ageUnit.textContent = 'yr';
      ageInput.setAttribute('max', String(MAX_CAT_AGE));
      ageInput.setAttribute('placeholder', '1.5');
    } else {
      ageLabel.textContent = 'Your age in years';
      ageUnit.textContent = 'yr';
      ageInput.setAttribute('max', String(MAX_HUMAN_AGE));
      ageInput.setAttribute('placeholder', '30');
    }

    applyVisibility();
    ageInput.focus();
  }

  directionButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setDirection(btn.getAttribute('data-direction'));
    });
  });

  modeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setMode(btn.getAttribute('data-mode'));
    });
  });

  // A date of birth cannot be in the future.
  (function setMaxDob() {
    var d = new Date();
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    dobInput.setAttribute('max', d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
  })();

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var entered = readAge();
    if (entered !== null) showResult(entered);
  });

  form.addEventListener('reset', function () {
    window.setTimeout(function () {
      mode = 'years';
      clearErrors();
      hideResult();
      applyVisibility();
      (direction === 'cat-to-human' && mode === 'dob' ? dobInput : ageInput).focus();
    }, 0);
  });

  resultReset.addEventListener('click', function () {
    form.reset();
  });

  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var text = lastSummary;
      var done = function () {
        copyButton.textContent = 'Copied';
        window.setTimeout(function () { copyButton.textContent = 'Copy result'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
      }
    });
  }

  applyVisibility();
})();
