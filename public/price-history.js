const day = 86_400_000;

export function rangeStart(latest, months) {
  if (!months) return '';
  const date = new Date(latest + 'T00:00:00Z');
  const dayOfMonth = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - months);
  const lastDay = new Date(date);
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(dayOfMonth, lastDay.getUTCDate()));
  return date.toISOString().slice(0, 10);
}

// Keep the price already in effect when the range opens.
export function stepsInRange(steps, start) {
  const open = steps.findLastIndex(({ date }) => date <= start);
  if (open < 0) return steps;
  return [{ ...steps[open], date: start }, ...steps.slice(open + 1)];
}

export function stepAt(steps, date) {
  return steps.findLast((step) => step.date <= date);
}

// Round axis values. The range is at least 10% of the price, so a tiny change looks tiny.
export function axisTicks(low, high) {
  const middle = (low + high) / 2;
  const span = Math.max(high - low, high * 0.1);
  const rough = span / 2;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((size) => size * power).find((size) => size >= rough);
  const ticks = [];
  const from = Math.floor(Math.min(low, middle - span / 2) / step);
  const to = Math.ceil(Math.max(high, middle + span / 2) / step);
  for (let index = Math.max(0, from); index <= to; index++) ticks.push(Number((index * step).toFixed(2)));
  return ticks;
}

function priceText(amount, currency) {
  if (currency === 'GBP') return '£' + amount.toFixed(2);
  return (currency === 'HKD' ? 'HK$' : 'NT$') + amount.toLocaleString('en-GB');
}

// How a price compares with LEGO's full price.
export function againstFull(amount, fullPrice) {
  const percent = Math.round(100 * Math.abs(fullPrice - amount) / fullPrice);
  if (!percent) return 'the same as LEGO’s full price';
  return `${percent}% ${amount < fullPrice ? 'below' : 'above'} LEGO’s full price`;
}

function dateText(date, year) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC',
  });
}

function html(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function svgNode(name, attrs, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text) node.textContent = text;
  return node;
}

function press(buttons, active) {
  for (const button of buttons) button.setAttribute('aria-pressed', button === active);
}

function enhance(chart) {
  const { asOf } = chart.dataset;
  const data = chart.querySelector('script');
  const series = JSON.parse(data.textContent);
  const ranges = html('div', 'trend-ranges');
  ranges.setAttribute('role', 'group');
  ranges.setAttribute('aria-label', 'Date range');
  const plot = html('div', 'trend-plot');
  const svg = svgNode('svg', { tabindex: 0, role: 'group' });
  const tip = html('div', 'trend-tip');
  tip.setAttribute('role', 'status');
  tip.hidden = true;
  plot.append(svg, tip);
  const summary = html('p', 'trend-summary');
  data.after(ranges, plot, summary);

  let market = series[0];
  let months = 0;
  let width = 0;
  let view;

  function draw() {
    const { currency, label, fullPrice } = market;
    const steps = stepsInRange(market.steps, rangeStart(asOf, months));
    const priced = steps.filter(({ amount }) => amount !== null);
    const amounts = priced.map(({ amount }) => amount);
    const low = Math.min(...amounts);
    const high = Math.max(...amounts);
    const now = steps.at(-1);
    const compared = !fullPrice ? '' : ` LEGO’s full price is ${priceText(fullPrice, currency)}${now.amount === null ? '' : `; the latest price is ${againstFull(now.amount, fullPrice).replace('LEGO’s full price', 'that')}`}.`;
    view = undefined;
    tip.hidden = true;
    svg.replaceChildren();
    // One price and nothing else is a sentence, not a chart.
    plot.hidden = !priced.length || (high - low < high * 0.01 && priced.length === steps.length);
    if (plot.hidden) {
      summary.textContent = priced.length
        ? `No ${low === high ? '' : 'real '}change recorded since ${dateText(steps[0].date, true)}. Lowest price: ${priceText(priced.at(-1).amount, currency)} at ${priced.at(-1).seller}.`
        : 'No price recorded in this range.';
      summary.textContent += compared;
      return;
    }
    const lowest = priced.findLast(({ amount }) => amount === low);
    const highest = priced.findLast(({ amount }) => amount === high);
    summary.textContent = low === high
      ? `The only price in this range is ${priceText(low, currency)}.`
      : `Lowest: ${priceText(low, currency)} from ${dateText(lowest.date)} at ${lowest.seller}. Highest: ${priceText(high, currency)} from ${dateText(highest.date)} at ${highest.seller}.`;
    summary.textContent += compared;

    width = Math.max(1, plot.clientWidth);
    const ticks = axisTicks(Math.min(low, fullPrice ?? low), Math.max(high, fullPrice ?? high));
    const tickText = (amount) => ticks.every(Number.isInteger) ? priceText(amount, currency).replace('.00', '') : priceText(amount, currency);
    const left = Math.max(...ticks.map((tick) => tickText(tick).length)) * 8 + 10;
    const right = width - 12;
    const top = 26;
    const bottom = 190;
    const first = Date.parse(steps[0].date);
    // Leave room after today, so a price that changed today still shows as a line.
    const today = Date.parse(asOf);
    const last = today + Math.max(day, (today - first) * 0.05);
    const x = (date) => left + (right - left) * (Date.parse(date) - first) / (last - first);
    const y = (amount) => bottom - (bottom - top) * (amount - ticks[0]) / (ticks.at(-1) - ticks[0]);
    svg.setAttribute('viewBox', `0 0 ${width} 220`);
    svg.setAttribute('aria-label', `${label} lowest price over time. ${summary.textContent} Use the left and right arrow keys to read each change.`);

    for (const tick of ticks) {
      svg.append(
        svgNode('line', { x1: left, x2: right, y1: y(tick), y2: y(tick), class: 'trend-grid' }),
        svgNode('text', { x: left - 8, y: y(tick) + 4, 'text-anchor': 'end' }, tickText(tick)),
      );
    }
    svg.append(
      svgNode('text', { x: left, y: 212 }, dateText(steps[0].date)),
      svgNode('text', { x: right, y: 212, 'text-anchor': 'end' }, dateText(asOf)),
    );

    // Solid where there was a price, dashed across times with none.
    let path = '';
    let area = '';
    let gap = '';
    let end;
    for (const [index, { date, amount }] of steps.entries()) {
      if (amount === null) continue;
      const from = x(date);
      const to = steps[index + 1] ? x(steps[index + 1].date) : right;
      const joined = index && steps[index - 1].amount !== null;
      path += `${joined ? 'L' : 'M'}${from} ${y(amount)}H${to}`;
      if (end && !joined) gap += `M${end}H${from}V${y(amount)}`;
      end = `${to} ${y(amount)}`;
      area += `M${from} ${bottom}V${y(amount)}H${to}V${bottom}Z`;
    }
    svg.append(svgNode('path', { d: area, class: 'trend-area' }), svgNode('path', { d: gap, class: 'trend-gap' }));
    if (fullPrice) {
      svg.append(svgNode('line', { x1: left, x2: right, y1: y(fullPrice), y2: y(fullPrice), class: 'trend-full' }));
    }
    svg.append(svgNode('path', { d: path, class: 'trend-line' }));
    const changes = steps.filter(({ amount }, index) => amount !== null && index && amount !== steps[index - 1].amount);
    for (const { date, amount } of changes) {
      svg.append(svgNode('circle', { cx: x(date), cy: y(amount), r: 5, class: 'trend-dot' }));
    }
    if (fullPrice) {
      // Keep the label on the side of the line away from the first price.
      const below = priced[0].amount > fullPrice * 1.005;
      svg.append(svgNode('text', { x: left + 4, y: y(fullPrice) + (below ? 17 : -8), class: 'trend-full-label' }, `LEGO full price ${priceText(fullPrice, currency)}`));
    }
    if (now.amount !== null) {
      svg.append(svgNode('text', { x: right, y: y(now.amount) - 10, 'text-anchor': 'end', class: 'trend-value' }, priceText(now.amount, currency)));
    }
    const cursor = svgNode('line', { y1: top, y2: bottom, x1: 0, x2: 0, class: 'trend-cursor', visibility: 'hidden' });
    svg.append(cursor);
    view = { steps, x, left, right, first, last, cursor, index: steps.length };
  }

  function show(date) {
    const step = stepAt(view.steps, date) ?? view.steps[0];
    const at = view.x(date);
    view.cursor.setAttribute('x1', at);
    view.cursor.setAttribute('x2', at);
    view.cursor.setAttribute('visibility', 'visible');
    tip.replaceChildren(
      html('span', '', dateText(date, true)),
      html('strong', '', step.amount === null ? 'No price recorded' : priceText(step.amount, market.currency)),
      html('span', '', step.seller ?? ''),
    );
    if (step.amount !== null && market.fullPrice) tip.append(html('span', '', againstFull(step.amount, market.fullPrice)));
    tip.hidden = false;
    tip.style.left = Math.max(0, at > width / 2 ? at - tip.offsetWidth - 10 : at + 10) + 'px';
  }

  function hide() {
    tip.hidden = true;
    view?.cursor.setAttribute('visibility', 'hidden');
  }

  const point = (event) => {
    if (!view) return;
    const at = Math.min(view.right, Math.max(view.left, event.clientX - svg.getBoundingClientRect().left));
    const time = view.first + (view.last - view.first) * (at - view.left) / (view.right - view.left);
    show(new Date(Math.min(Date.parse(asOf), Math.floor(time / day) * day)).toISOString().slice(0, 10));
  };
  svg.addEventListener('pointermove', point);
  svg.addEventListener('pointerdown', point);
  svg.addEventListener('pointerleave', hide);
  svg.addEventListener('blur', hide);
  svg.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide();
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move || !view) return;
    event.preventDefault();
    view.index = Math.min(view.steps.length - 1, Math.max(0, view.index + move));
    show(view.steps[view.index].date);
  });

  function drawRanges() {
    months = 0;
    const start = market.steps[0].date;
    const options = [[1, '1 month'], [3, '3 months'], [6, '6 months'], [12, '1 year']]
      .filter(([length]) => start < rangeStart(asOf, length));
    ranges.hidden = !options.length || market.steps.length < 2;
    const buttons = [...options, [0, 'All']].map(([length, label]) => {
      const button = html('button', '', label);
      button.type = 'button';
      button.addEventListener('click', () => {
        months = length;
        press(buttons, button);
        draw();
      });
      return button;
    });
    press(buttons, buttons.at(-1));
    ranges.replaceChildren(...buttons);
  }

  // The page ships the market summaries as plain text. Make them buttons here.
  const list = chart.querySelector('.trend-markets');
  const markets = [...list.children].map((card, index) => {
    const button = html('button', 'trend-market');
    button.type = 'button';
    button.append(...card.childNodes);
    button.addEventListener('click', () => {
      market = series[index];
      press(markets, button);
      drawRanges();
      draw();
    });
    return button;
  });
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', 'Market');
  list.replaceChildren(...markets);
  press(markets, markets[0]);

  drawRanges();
  draw();
  new ResizeObserver(() => {
    if (view && plot.clientWidth !== width) draw();
  }).observe(chart);
}

if (typeof document !== 'undefined') {
  for (const chart of document.querySelectorAll('[data-price-history]')) enhance(chart);
}
