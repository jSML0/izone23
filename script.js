// IZONE23 — shared behaviour: hero canvas, reveal, tabs, enquiry prefill.
(function () {
  // Reveal on scroll
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // Tabs (training page): one course in context at a time
  var tabs = document.querySelectorAll('.tab[data-panel]');
  if (tabs.length) {
    function activate(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        var panel = document.getElementById(t.getAttribute('data-panel'));
        if (panel) panel.hidden = !on;
      });
      if (history.replaceState) history.replaceState(null, '', '#' + tab.getAttribute('data-panel'));
    }
    tabs.forEach(function (tab) { tab.addEventListener('click', function () { activate(tab); }); });
    var fromHash = document.querySelector('.tab[data-panel="' + location.hash.slice(1) + '"]');
    if (fromHash) activate(fromHash);
  }

  // Enquiry prefill from ?service= and ?context=
  var form = document.getElementById('enquiry-form');
  if (form) {
    var params = new URLSearchParams(location.search);
    var service = params.get('service');
    var context = params.get('context');
    var select = document.getElementById('service');
    if (service && select) {
      Array.prototype.forEach.call(select.options, function (o) {
        if (o.value === service) select.value = service;
      });
    }
    var message = document.getElementById('message');
    if (context && message && !message.value) {
      message.value = 'I am interested in ' + context + '. ';
    }
  }

  // Hero canvas: chaos converging into target rings (original IZONE23 motif)
  var canvas = document.getElementById('targetSpiralCanvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ctx = canvas.getContext('2d');
  var width, height, center;
  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
    center = { x: width * 0.68, y: height * 0.42 };
  }
  resize();
  window.addEventListener('resize', resize);
  var points = [];
  for (var i = 0; i < 140; i++) {
    var ring = i % 5;
    points.push({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.9,
      radius: ring === 0 ? 15 : ring * 40,
      angle: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.01,
      size: Math.random() * 1.5 + 1,
      alpha: Math.random() * 0.5 + 0.2
    });
  }
  var timeline = 0;
  function animate() {
    ctx.clearRect(0, 0, width, height);
    timeline += 0.0035;
    var cycle = timeline % 2;
    var phase = cycle < 0.6 ? 'chaos' : (cycle < 1.3 ? 'converge' : 'target');
    points.forEach(function (p) {
      if (phase === 'chaos') {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      } else {
        p.angle += p.speed;
        var tx = center.x + Math.cos(p.angle) * p.radius;
        var ty = center.y + Math.sin(p.angle) * p.radius;
        var rate = phase === 'converge' ? 0.04 : 0.09;
        p.x += (tx - p.x) * rate;
        p.y += (ty - p.y) * rate;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(42,255,192,' + p.alpha + ')';
      ctx.fill();
    });
    if (phase !== 'chaos') {
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.beginPath();
      ctx.moveTo(center.x - 150, center.y); ctx.lineTo(center.x + 150, center.y);
      ctx.moveTo(center.x, center.y - 150); ctx.lineTo(center.x, center.y + 150);
      ctx.stroke();
    }
    requestAnimationFrame(animate);
  }
  animate();
})();
