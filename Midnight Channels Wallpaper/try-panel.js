// ============================================================
//  TRY PANEL: the little settings box you see in a browser.
//  Wallpaper Engine has its own settings list (from project.json),
//  so there this file does nothing.
// ============================================================

if (!window.wallpaperRegisterAudioListener) {
  const panel = document.getElementById('try');

  const dropdown = (name, label, options) => `
    <label>${label}
      <select id="try-${name}">
        ${options.map(([value, text]) => `<option value="${value}"${settings[name] === value ? ' selected' : ''}>${text}</option>`).join('')}
      </select>
    </label>`;

  const slider = (name, label, min, max, step, value) => `
    <label>${label}
      <input id="try-${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
    </label>`;

  panel.innerHTML = [
    dropdown('color', 'Color', [['month', 'New every month'], ...Object.keys(COLORS).map(name => [name, name])]),
    dropdown('time', 'Time', [['auto', 'Follow the clock'], ['night', 'Night'], ['evening', 'Evening'], ['day', 'Day']]),
    slider('hour', 'Hour', 0, 24, 0.25, currentHour()),
    dropdown('scene', 'Scene', [['veil', 'Silk Veil'], ['both', 'Cubes and Veil'], ['cubes', 'Glass Cubes']]),
    dropdown('clock', 'Clock', [['glass', 'Glass rods'], ['digits', 'With numbers'], ['off', 'Off']]),
    dropdown('motion', 'Motion', [['ps2', 'Like the PS2'], ['calm', 'Calm, no flip']]),
    dropdown('stars', 'Stars', [['normal', 'Normal'], ['few', 'Few'], ['many', 'Many'], ['off', 'Off']]),
    dropdown('detail', 'Resolution', [['full', 'Full, up to 4K'], ['light', 'Lighter']]),
    slider('speed', 'Speed', 0, 300, 1, settings.speed),
    slider('height', 'Height', 20, 80, 1, settings.height),
  ].join('');
  panel.hidden = false;
  panel.onsubmit = event => event.preventDefault();

  panel.oninput = ({ target }) => {
    const name = target.id.replace('try-', '');
    if (name === 'hour') {
      pretendHour = Number(target.value);
      settings.time = 'auto';
      document.getElementById('try-time').value = 'auto';
    } else {
      settings[name] = target.type === 'range' ? Number(target.value) : target.value;
    }
    settingsChanged();
  };

  // hide the panel after 4 seconds without touching anything
  let idleTimer;
  const wakeUp = () => {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => document.body.classList.add('idle'), 4000);
  };
  for (const name of ['pointermove', 'pointerdown', 'keydown']) addEventListener(name, wakeUp);
  wakeUp();
}
