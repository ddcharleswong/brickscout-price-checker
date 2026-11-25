export function rangeStart(latest, months) {
  if (!months) return '';
  const date = new Date(latest + 'T00:00:00Z');
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - months);
  const lastDay = new Date(date);
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(day, lastDay.getUTCDate()));
  return date.toISOString().slice(0, 10);
}

export function pointsInRange(points, start) {
  return points.filter(([date]) => date >= start);
}

const styles = [
  ['#1965b0', '●', ''],
  ['#a42757', '■', '6 3'],
  ['#10765d', '▲', '2 3'],
  ['#90500f', '◆', '8 3 2 3'],
  ['#6546a1', '✚', '4 3'],
  ['#4b5563', '✕', '10 4'],
];

function svgElement(name, attrs, label) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (label) node.textContent = label;
  return node;
}

function controls(label) {
  const group = document.createElement('div');
  group.className = 'static-history-controls';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  return group;
}

function button(group, label, selected, onClick) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.setAttribute('aria-pressed', selected);
  control.addEventListener('click', onClick);
  group.append(control);
  return control;
}

function enhance(chart) {
  const { latest, priceHistory: currency } = chart.dataset;
  const series = JSON.parse(chart.querySelector('script').textContent);
  const ranges = controls('Recorded date range');
  const toggles = controls('Recorded price series');
  const svg = svgElement('svg', { role: 'group', 'aria-label': `Recorded price chart in ${currency}` });
  const detail = document.createElement('p');
  detail.className = 'static-history-detail';
  detail.setAttribute('role', 'status');
  chart.append(ranges, toggles, svg, detail);
  chart.hidden = false;

  let start = '';
  const visible = series.map(() => true);
  const money = new Intl.NumberFormat('en-GB', {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: currency === 'GBP' ? 2 : 0,
    maximumFractionDigits: 3,
  });
  const price = (amount) => {
    if (currency === 'TWD') return 'NT$' + amount.toLocaleString('en-GB');
    if (currency === 'HKD') return 'HK$' + amount.toLocaleString('en-GB');
    return money.format(amount);
  };

  let width;
  function draw() {
    width = Math.max(1, chart.clientWidth);
    const plotted = series.map(([, , points], index) => visible[index] ? pointsInRange(points, start) : []);
    const points = plotted.flat();
    svg.replaceChildren();
    svg.toggleAttribute('hidden', !points.length);
    detail.textContent = points.length
      ? 'Select a point to see its recorded price.'
      : 'No recorded points for the selected range and series.';
    if (!points.length) return;

    const dates = points.map(([date]) => date).sort((a, b) => a.localeCompare(b));
    const first = Date.parse(dates[0]);
    const last = Date.parse(dates.at(-1));
    const amounts = points.map(([, amount]) => amount);
    const low = Math.min(...amounts);
    const high = Math.max(...amounts);
    svg.setAttribute('viewBox', `0 0 ${width} 178`);
    const left = Math.min(width / 3, Math.max(price(low).length, price(high).length) * 8 + 12);
    const right = width - 13;
    const x = (date) => first === last ? (left + right) / 2 : left + (right - left) * (Date.parse(date) - first) / (last - first);
    const y = (amount) => low === high ? 78 : 138 - 120 * (amount - low) / (high - low);
    for (const amount of low === high ? [low] : [high, low]) {
      svg.append(
        svgElement('line', { x1: left, x2: right, y1: y(amount), y2: y(amount), class: 'history-gridline' }),
        svgElement('text', { x: left - 8, y: y(amount) + 4, 'text-anchor': 'end' }, price(amount)),
      );
    }
    svg.append(svgElement('text', { x: first === last ? x(dates[0]) : left, y: 168, 'text-anchor': first === last ? 'middle' : 'start' }, dates[0]));
    if (first !== last) {
      svg.append(svgElement('text', { x: right, y: 168, 'text-anchor': 'end' }, dates.at(-1)));
    }

    // Draw lines first so they cannot cover the focusable points.
    for (const [index, checks] of plotted.entries()) {
      if (checks.length < 2) continue;
      const [colour, , dash] = styles[index % styles.length];
      svg.append(svgElement('polyline', {
        points: checks.map(([date, amount]) => `${x(date)},${y(amount)}`).join(' '),
        fill: 'none', stroke: colour, 'stroke-width': 2, 'stroke-dasharray': dash,
      }));
    }
    for (const [index, checks] of plotted.entries()) {
      const [seller, market] = series[index];
      const [colour, marker] = styles[index % styles.length];
      for (const [date, amount] of checks) {
        const label = `${seller} · ${market} · ${date} · ${price(amount)} ${currency}`;
        const point = svgElement('g', {
          class: 'history-point', tabindex: 0, role: 'button', 'aria-label': label,
          transform: `translate(${x(date)} ${y(amount)})`,
        });
        point.append(
          svgElement('circle', { r: 12, fill: 'transparent' }),
          svgElement('text', { fill: colour, 'text-anchor': 'middle', y: 5, 'aria-hidden': 'true' }, marker),
        );
        const show = () => { detail.textContent = label; };
        point.addEventListener('pointerenter', show);
        point.addEventListener('focus', show);
        point.addEventListener('click', show);
        point.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          show();
        });
        svg.append(point);
      }
    }
  }

  for (const [label, months] of [['1 Month', 1], ['3 Months', 3], ['6 Months', 6], ['1 Year', 12], ['All', 0]]) {
    button(ranges, label, !months, (event) => {
      for (const control of ranges.children) control.setAttribute('aria-pressed', control === event.currentTarget);
      start = rangeStart(latest, months);
      draw();
    });
  }
  for (const [index, [seller, market]] of series.entries()) {
    const [colour, marker] = styles[index % styles.length];
    const toggle = button(toggles, `${seller} · ${market}`, true, () => {
      visible[index] = !visible[index];
      toggle.setAttribute('aria-pressed', visible[index]);
      draw();
    });
    const swatch = document.createElement('span');
    swatch.style.color = colour;
    swatch.textContent = marker + ' ';
    swatch.setAttribute('aria-hidden', 'true');
    toggle.prepend(swatch);
  }

  draw();
  new ResizeObserver(() => {
    if (chart.clientWidth !== width) draw();
  }).observe(chart);
}

if (typeof document !== 'undefined') {
  for (const chart of document.querySelectorAll('[data-price-history]')) enhance(chart);
  const observations = document.querySelector('#price-observations');
  for (const link of document.querySelectorAll('a[href="#price-observations"]')) {
    link.addEventListener('click', () => { observations.open = true; });
  }
}
