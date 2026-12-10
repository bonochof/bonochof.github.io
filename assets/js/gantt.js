(function () {
  var now = new Date();
  var yearStart = new Date(now.getFullYear(), 0, 1);
  var yearEnd = new Date(now.getFullYear() + 1, 0, 1);
  var NOW_FRAC = now.getFullYear() + (now - yearStart) / (yearEnd - yearStart);
  var THIS_YEAR = now.getFullYear();

  var gantts = document.querySelectorAll('.gantt');
  if (gantts.length === 0) return;

  var globalMin = Infinity;
  var dataMax = -Infinity;

  gantts.forEach(function (gantt) {
    gantt.querySelectorAll('.gantt-row').forEach(function (row) {
      var s = parseInt(row.dataset.start);
      var e = row.dataset.end ? parseInt(row.dataset.end) : NOW_FRAC;
      if (s < globalMin) globalMin = s;
      if (e > dataMax) dataMax = e;
    });
  });

  var scaleMin = globalMin;
  var range = NOW_FRAC - scaleMin;
  if (range <= 0) return;

  var TICK_STEP = 5;
  var ticks = [];
  for (var y = Math.ceil(scaleMin); y <= THIS_YEAR; y++) {
    if (y % TICK_STEP === 0) ticks.push(y);
  }

  gantts.forEach(function (gantt) {
    var rows = gantt.querySelectorAll('.gantt-row');

    rows.forEach(function (row) {
      var s = parseInt(row.dataset.start);
      var e = row.dataset.end ? parseInt(row.dataset.end) : NOW_FRAC;
      var bar = row.querySelector('.gantt-bar');
      if (!bar) return;

      var leftPct = (s - scaleMin) / range * 100;
      var widthPct = (e - s) / range * 100;
      if (widthPct < 3) widthPct = 3;
      if (leftPct + widthPct > 100) leftPct = 100 - widthPct;

      bar.style.left = leftPct + '%';
      bar.style.width = widthPct + '%';

      if (!row.dataset.end) {
        bar.classList.add('ongoing');
        row.classList.add('ongoing');
      }

      var periodEl = document.createElement('div');
      periodEl.className = 'gantt-period';
      if (!row.dataset.end) {
        periodEl.textContent = s + ' –';
      } else if (parseInt(row.dataset.end) === s) {
        periodEl.textContent = String(s);
      } else {
        periodEl.textContent = s + ' – ' + row.dataset.end;
      }
      row.insertBefore(periodEl, row.firstChild);

      var track = row.querySelector('.gantt-track');
      if (!track) return;
      var grid = document.createElement('div');
      grid.className = 'gantt-grid';
      for (var t = 0; t < ticks.length; t++) {
        var line = document.createElement('span');
        line.style.left = ((ticks[t] - scaleMin) / range * 100) + '%';
        grid.appendChild(line);
      }
      track.insertBefore(grid, track.firstChild);
    });

    var scale = gantt.querySelector('.gantt-scale');
    if (!scale) return;
    for (var t = 0; t < ticks.length; t++) {
      var span = document.createElement('span');
      span.textContent = ticks[t];
      span.style.left = ((ticks[t] - scaleMin) / range * 100) + '%';
      scale.appendChild(span);
    }
  });
})();
