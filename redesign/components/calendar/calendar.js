(() => {
  function init() {
    const events = [...document.querySelectorAll('.event[meta\\:id]')];
    if (!events.length) return;

    const key = 'ff-demo-reservations:' + location.pathname;
    let booked = new Set();

    try {
      booked = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
    } catch (_) {}

    const save = () => {
      try {
        localStorage.setItem(key, JSON.stringify([...booked]));
      } catch (_) {}
    };

    const id = e => e.getAttribute('meta:id');
    const field = (e, selector) =>
      e.querySelector(selector)?.textContent.trim() || 'Neuvedeno';

    const capacity = 20;

    const availability = e => Number(id(e).slice(-3)) % 29 - 8;
    const waiting = e => Math.max(0, -availability(e));
    const free = e => Math.max(
      0,
      availability(e) - Number(booked.has(id(e)))
    );

    const make = (tag, text, cls) => {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    };

    const dialog = make('dialog', '', 'ff-booking-dialog');
    document.body.append(dialog);

    const list = document.querySelector('#calendar_registered_meetings');

    function update() {
      events.forEach(e => {
        const a = e.querySelector('.availability');

        if (a) {
          a.textContent = booked.has(id(e))
            ? 'Rezervováno'
            : waiting(e) > 0
              ? `Čeká: ${waiting(e)}`
              : free(e) === 0
                ? 'Obsazeno'
                : `${free(e)}/${capacity} volných`;
        }
      });

      if (!list) return;

      list.replaceChildren();

      const selected = events.filter(e => booked.has(id(e)));
      if (!selected.length) return;

      list.append(make('h2', 'Moje rezervace'));

      selected.forEach(e => {
        const row = make('div', '', 'ff-booking-row');

        row.append(make(
          'span',
          `${field(e, '.event_name')} · ${field(e, '.eventlength')}`
        ));

        const b = make('button', 'Zrušit rezervaci');
        b.type = 'button';

        b.onclick = () => {
          if (confirm('Opravdu chcete zrušit rezervaci?')) {
            booked.delete(id(e));
            save();
            update();
          }
        };

        row.append(b);
        list.append(row);
      });
    }

    function open(e, message = '') {
      dialog.replaceChildren();

      const close = make('button', '×', 'ff-booking-close');
      close.type = 'button';
      close.setAttribute('aria-label', 'Zavřít');
      close.onclick = () => dialog.close();

      dialog.append(close, make('h2', field(e, '.event_name')));

      const table = make('dl');
      const date = e.closest('td');

      const day = date && e.closest('table')
        ?.querySelectorAll('thead tr:last-child td, thead tr:last-child th')
        [date.cellIndex]?.querySelector('[meta\\:date]');

      const details = [
        ['Datum', day?.getAttribute('meta:date') || 'Dle rozvrhu'],
        ['Čas', field(e, '.eventlength')],
        ['Instruktor', field(e, '.instructor')],
        ['Místnost', field(e, '.room')],
        ['Volná místa', free(e) === 0
          ? 'Obsazeno'
          : `${free(e)} z ${capacity}`]
      ];

      if (waiting(e) > 0) {
        details.push(['Čekací listina', `${waiting(e)} osob`]);
      }

      for (const [label, value] of details) {
        table.append(make('dt', label), make('dd', value));
      }

      dialog.append(table);

      if (message) {
        const status = make('p', message, 'ff-booking-status');
        status.setAttribute('role', 'status');
        dialog.append(status);
      }

      const already = booked.has(id(e));

      const button = make(
        'button',
        already
          ? 'Zrušit rezervaci'
          : free(e) === 0
            ? 'Lekce je obsazena'
            : 'Rezervovat lekci',
        'ff-booking-action'
      );

      button.type = 'button';

      button.onclick = () => {
        if (already && !confirm('Opravdu chcete zrušit rezervaci?')) return;
        if (!already && !free(e)) return;

        if (!already && !confirm(
          `Opravdu chcete rezervovat tuto lekci?\n\n` +
          `Lekce: ${field(e, '.event_name')}\n` +
          `Datum: ${day?.getAttribute('meta:date') || 'Dle rozvrhu'}\n` +
          `Čas: ${field(e, '.eventlength')}`
        )) return;

        if (already) {
          booked.delete(id(e));
        } else {
          booked.add(id(e));
        }

        save();
        update();

        open(e, already
          ? 'Rezervace byla zrušena.'
          : 'Rezervace byla úspěšně vytvořena.'
        );
      };

      button.disabled = !already && !free(e);

      dialog.append(
        button,
        make(
          'p',
          'Školní prototyp – rezervace a obsazenost jsou simulované.',
          'ff-booking-note'
        )
      );

      if (!dialog.open) dialog.showModal();
    }

    document.addEventListener('click', ev => {
      const e = ev.target.closest('.event[meta\\:id]');
      if (!e) return;

      ev.preventDefault();
      ev.stopImmediatePropagation();
      open(e);
    }, true);

    events.forEach(e => {
      e.tabIndex = 0;
      e.setAttribute('role', 'button');

      e.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          open(e);
        }
      });
    });

    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();