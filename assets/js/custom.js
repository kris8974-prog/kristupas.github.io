/* LD11: all form behavior stays in this file. */
(() => {
  'use strict';
  const menu = document.querySelector('.mobile-nav-toggle');
  menu?.addEventListener('click', () => {
    const expanded = document.body.classList.contains('mobile-nav-active');
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? 'Užverti meniu' : 'Atverti meniu');
  });

  const form = document.querySelector('#feedback-form');
  if (!form) return;
  const fields = [...form.querySelectorAll('input')];
  const submit = form.querySelector('[type="submit"]');
  const results = document.querySelector('#form-results');
  const touched = new Set();
  const phone = form.elements.phone;

  function formatPhone(value) {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('370')) digits = digits.slice(3);
    // A Lithuanian mobile number has eight national digits, starting with 6.
    digits = digits.slice(0, 8);
    if (!digits) return '';
    return '+370 ' + digits.slice(0, 3) + (digits.length > 3 ? ' ' + digits.slice(3) : '');
  }

  function errorFor(field) {
    const value = field.value.trim();
    if (!value) return 'Šis laukas privalomas.';
    if (['firstName', 'lastName'].includes(field.name) && !/^\p{L}+$/u.test(value)) return 'Naudokite tik raides.';
    if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Įveskite tinkamą el. pašto adresą.';
    if (field.name === 'phone' && !/^\+370 6\d{2} \d{5}$/.test(value)) return 'Įveskite 8 skaitmenis, pradedant 6 (+370 6xx xxxxx).';
    if (field.name.startsWith('rating') && (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 10)) return 'Įveskite sveikąjį skaičių nuo 1 iki 10.';
    return '';
  }

  function validate() {
    let valid = true;
    fields.forEach(field => {
      const error = errorFor(field);
      if (error) valid = false;
      const showError = touched.has(field.name) && Boolean(error);
      field.setAttribute('aria-invalid', String(showError));
      document.getElementById(field.id + '-error').textContent = showError ? error : '';
    });
    submit.disabled = !valid;
    return valid;
  }

  fields.forEach(field => {
    field.addEventListener('input', () => {
      if (field === phone) {
        // Preserve the caret's national-digit position when editing in the middle.
        const before = field.value.slice(0, field.selectionStart ?? field.value.length);
        let count = before.replace(/\D/g, '').length;
        if (field.value.replace(/\D/g, '').startsWith('370')) count = Math.max(0, count - 3);
        field.value = formatPhone(field.value);
        const caret = Math.min(field.value.length, 5 + count + (count > 3 ? 1 : 0));
        field.setSelectionRange(caret, caret);
      }
      touched.add(field.name);
      validate();
    });
    field.addEventListener('blur', () => { touched.add(field.name); validate(); });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    fields.forEach(field => touched.add(field.name));
    if (!validate()) return;
    const data = Object.fromEntries(fields.map(field => [field.name, field.name.startsWith('rating') ? Number(field.value) : field.value.trim()]));
    const average = (data.rating1 + data.rating2 + data.rating3) / 3;
    console.log(data);
    results.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = 'Jūsų pateikti duomenys';
    results.append(heading);
    const labels = {firstName: 'Vardas', lastName: 'Pavardė', email: 'El. paštas', phone: 'Tel. Numeris', address: 'Adresas', rating1: 'Svetainės aiškumas', rating2: 'Projektų pristatymas', rating3: 'Svetainės dizainas'};
    Object.entries(data).forEach(([key, value]) => {
      const row = document.createElement('p');
      row.textContent = `${labels[key]}: ${value}`;
      results.append(row);
    });
    const summary = document.createElement('p');
    summary.textContent = `${data.firstName} ${data.lastName}: ${average.toLocaleString('lt-LT', {maximumFractionDigits: 2})}`;
    results.append(summary);
    results.hidden = false;
  });

  form.addEventListener('reset', () => {
    touched.clear();
    results.replaceChildren();
    results.hidden = true;
    fields.forEach(field => {
      field.removeAttribute('aria-invalid');
      document.getElementById(field.id + '-error').textContent = '';
    });
    submit.disabled = true;
  });
  validate();
})();
