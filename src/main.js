import './style.css';

const passwordInput = document.querySelector('#password-input');
const visibilityToggle = document.querySelector('#visibility-toggle');
const strengthLabel = document.querySelector('#strength-label');
const scoreMeter = document.querySelector('#score-meter');
const lengthValue = document.querySelector('#length-value');
const lengthDetail = document.querySelector('#length-detail');
const complexityValue = document.querySelector('#complexity-value');
const complexityDetail = document.querySelector('#complexity-detail');
const uniquenessValue = document.querySelector('#uniqueness-value');
const uniquenessDetail = document.querySelector('#uniqueness-detail');
const feedback = document.querySelector('#feedback');
const suggestionList = document.querySelector('#suggestion-list');
const generateButton = document.querySelector('#generate-button');

const commonPasswords = new Set([
  '123456', '123456789', '12345678', 'password', 'password1', 'qwerty',
  'qwerty123', 'admin', 'letmein', 'welcome', 'iloveyou', 'abc123',
  '111111', '123123', 'passw0rd', 'monkey', 'dragon', 'football',
]);

const strengthNames = ['Very weak', 'Weak', 'Fair', 'Strong', 'Excellent'];

function estimateEntropy(password, poolSize) {
  if (!password || poolSize === 0) return 0;
  return Math.round(password.length * Math.log2(poolSize));
}

function inspectPassword(password) {
  const classes = [/[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)];
  const poolSize = (classes[0] ? 26 : 0) + (classes[1] ? 26 : 0) + (classes[2] ? 10 : 0) + (classes[3] ? 33 : 0);
  const lower = password.toLowerCase();
  const hasCommonMatch = commonPasswords.has(lower);
  const repeatedCharacter = /(.)\1{2,}/u.test(password);
  const sequence = /(?:012|123|234|345|456|567|678|789|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|qwe|asd|zxc)/i.test(password);
  const distinctRatio = password.length ? new Set(password).size / password.length : 0;
  const entropy = estimateEntropy(password, poolSize);
  const warnings = [];

  if (hasCommonMatch) warnings.push('This is a commonly used password. Choose something less predictable.');
  if (password.length < 14) warnings.push('Use at least 14 characters; length is one of the biggest strength gains.');
  if (classes.filter(Boolean).length < 3) warnings.push('Mix at least three character types: lowercase, uppercase, numbers, and symbols.');
  if (repeatedCharacter || sequence) warnings.push('Repeated characters or familiar sequences make a password easier to guess.');
  if (distinctRatio < 0.6 && password.length > 0) warnings.push('Try using more different characters instead of repeating the same ones.');

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 14) score++;
  if (classes.filter(Boolean).length >= 3) score++;
  if (entropy >= 60) score++;
  if (hasCommonMatch) score = 0;
  else if (repeatedCharacter || sequence || distinctRatio < 0.6) score = Math.min(score, 1);
  else if (password.length < 8) score = 0;

  return { score, classes, entropy, warnings, hasCommonMatch, repeatedCharacter, sequence, distinctRatio };
}

function renderFeedback(result, password) {
  feedback.classList.toggle('has-warning', result.warnings.length > 0);
  feedback.querySelector('.feedback-mark').textContent = result.warnings.length ? '!' : '+';
  const message = password
    ? (result.warnings[0] ?? `Good foundation. Estimated entropy: about ${result.entropy} bits.`)
    : "Enter a password to see what's working and what could be stronger.";
  feedback.querySelector('p').textContent = message;
}

function analyze() {
  const password = passwordInput.value;
  const result = inspectPassword(password);
  const score = password ? result.score : 0;

  strengthLabel.textContent = password ? strengthNames[score] : 'Waiting for input';
  scoreMeter.setAttribute('aria-valuenow', String(score));
  scoreMeter.dataset.score = String(score);
  lengthValue.textContent = `${password.length} ${password.length === 1 ? 'char' : 'chars'}`;
  lengthDetail.textContent = password.length >= 14 ? 'Good length' : `${Math.max(0, 14 - password.length)} more to reach 14`;
  complexityValue.textContent = password ? `${result.classes.filter(Boolean).length} of 4 types` : '-';
  complexityDetail.textContent = password ? `${result.entropy} estimated bits` : 'Character variety';

  const predictable = result.hasCommonMatch || result.repeatedCharacter || result.sequence || result.distinctRatio < 0.6;
  uniquenessValue.textContent = password ? (predictable ? 'Predictable' : 'Less predictable') : '-';
  uniquenessDetail.textContent = password ? (predictable ? 'Common or repeated pattern' : 'No obvious common pattern') : 'Patterns & repeats';
  renderFeedback(result, password);
}

function secureIndex(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const randomValues = new Uint32Array(1);
  do {
    crypto.getRandomValues(randomValues);
  } while (randomValues[0] >= limit);
  return randomValues[0] % max;
}

function generatePassword(length = 20) {
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  const symbols = '!@#$%&*+-=?_';
  const groups = [lower, upper, digits, symbols];
  const chars = groups.map((group) => group[secureIndex(group.length)]);
  const alphabet = groups.join('');

  while (chars.length < length) chars.push(alphabet[secureIndex(alphabet.length)]);
  for (let index = chars.length - 1; index > 0; index--) {
    const swapIndex = secureIndex(index + 1);
    [chars[index], chars[swapIndex]] = [chars[swapIndex], chars[index]];
  }
  return chars.join('');
}

function renderSuggestions() {
  suggestionList.replaceChildren();
  for (let index = 0; index < 3; index++) {
    const password = generatePassword(index === 1 ? 24 : 20);
    const row = document.createElement('div');
    row.className = 'suggestion-row';
    const value = document.createElement('code');
    value.textContent = password;
    const copyButton = document.createElement('button');
    copyButton.className = 'copy-button';
    copyButton.type = 'button';
    copyButton.textContent = 'Copy';
    copyButton.setAttribute('aria-label', `Copy suggestion ${index + 1}`);
    copyButton.addEventListener('click', async () => {
      await navigator.clipboard.writeText(password);
      copyButton.textContent = 'Copied';
      window.setTimeout(() => { copyButton.textContent = 'Copy'; }, 1400);
    });
    row.append(value, copyButton);
    suggestionList.append(row);
  }
}

passwordInput.addEventListener('input', analyze);
visibilityToggle.addEventListener('click', () => {
  const shouldShow = passwordInput.type === 'password';
  passwordInput.type = shouldShow ? 'text' : 'password';
  visibilityToggle.setAttribute('aria-label', shouldShow ? 'Hide password' : 'Show password');
  visibilityToggle.title = shouldShow ? 'Hide password' : 'Show password';
});
generateButton.addEventListener('click', renderSuggestions);

analyze();
renderSuggestions();