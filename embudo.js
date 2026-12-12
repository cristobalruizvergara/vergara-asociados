(function(){
  var C = window.VA, win = document.getElementById('win'), form = document.getElementById('precalifica');
  var $ = function(i){ return document.getElementById(i); };
  var pasos = [].slice.call(form.querySelectorAll('.step')), total = pasos.length - 1, contacto = $('contacto');
  var cur = 0, data = {}, modo = 'agendar', motivo = '', enviado = false;

  /* Reglas del filtro. «no» = no califica y no se agenda. «contactar» = no renegocia, pero puede haber otra vía. */
  var FINES = {
    'sin-ingresos':    { tipo:'no', t:'Por ahora no calificas para renegociar', p:'La renegociación se paga con tus ingresos, así que la ley pide demostrarlos. Si tu situación cambia, escríbenos y lo revisamos.' },
    'solo-planilla':   { tipo:'no', t:'Por ahora no calificas para renegociar', p:'La ley pide deudas vencidas con al menos 2 instituciones. Los descuentos por planilla se pagan directo de tu sueldo, por eso no cuentan.' },
    'monto-bajo':      { tipo:'no', t:'Con ese monto no te conviene', p:'Tu deuda es baja para un procedimiento de renegociación o liquidación. Si en algún momento cambia, escríbenos y lo revisamos.' },
    'una-institucion': { tipo:'contactar', t:'La renegociación pide 2 o más acreedores', p:'Con 1 sola institución no se puede renegociar por esta ley. Puede haber una estrategia judicial para tu caso. ¿Quieres que te contactemos?' },
    'demanda-reciente':{ tipo:'contactar', t:'Con una demanda reciente no se puede renegociar', p:'Pero podemos revisar tu caso y ver si te sirve una liquidación o una defensa judicial. ¿Quieres que te contactemos?' }
  };

  function ver(el){ pasos.forEach(function(s){ s.classList.toggle('is-on', s === el); }); $('result').classList.toggle('is-on', el === $('result')); $('agenda').classList.toggle('is-on', el === $('agenda')); win.scrollTop = 0; }
  function mostrar(i){
    cur = i; ver(pasos[i]);
    $('bar').style.width = (i / total * 100 + (i < total ? 8 : 0)) + '%';
    $('count').textContent = i < total ? (i + 1) + ' de ' + total : 'Último paso';
    $('qnav').style.display = ''; $('back').hidden = i === 0;
    if (pasos[i] === contacto && window.innerWidth > 720) $('f-nombre').focus();
  }
  function abrir(e){
    if (e) e.preventDefault();
    if (!win.open) { win.showModal(); document.documentElement.style.overflow = 'hidden'; }
    if (!data._abierto) { data._abierto = 1; VAT.evento('PrefiltroAbierto', {}, '', true); }
  }
  function cerrar(){ win.close(); }
  win.addEventListener('close', function(){ document.documentElement.style.overflow = ''; });
  win.addEventListener('click', function(e){ if (e.target === win && !$('agenda').classList.contains('is-on')) cerrar(); });
  $('cerrar').addEventListener('click', cerrar);
  document.querySelectorAll('[data-abrir]').forEach(function(a){ a.addEventListener('click', abrir); });
  if (location.hash === '#precalifica' || location.hash === '#agendar') abrir();

  form.addEventListener('click', function(e){
    // «click» y no «change»: así también avanza si vuelve atrás y toca la misma respuesta
    var t = e.target; if (t.type !== 'radio') return;
    form.querySelectorAll('input[name=' + t.name + ']').forEach(function(r){ r.closest('.opt').classList.toggle('is-sel', r.checked); });
    data[t.name] = t.value;
    var fin = t.dataset.fin || '', aqui = cur;
    setTimeout(function(){ if (cur !== aqui) return; fin ? final(fin) : siguiente(); }, 240);
  });
  function siguiente(){
    modo = 'agendar'; motivo = '';
    if (cur + 1 === total) textos();
    mostrar(cur + 1);
    if (cur === total) VAT.evento('PrefiltroCalifica', {}, '', true);
  }
  $('back').addEventListener('click', function(){
    if ($('result').classList.contains('is-on') || (pasos[cur] === contacto && modo === 'contactar')) { modo = 'agendar'; return mostrar(origen); }
    if (cur > 0) mostrar(cur - 1);
  });

  var origen = 0;
  function boton(txt, clase, fn, href){
    var b = document.createElement(href ? 'a' : 'button'); b.className = 'btn btn--block ' + clase; b.textContent = txt;
    if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener'; } else { b.type = 'button'; b.addEventListener('click', fn); }
    $('r-btns').appendChild(b);
  }
  function resultado(tag, cls, t, p){
    $('r-tag').textContent = tag; $('r-tag').className = 'result__tag ' + cls; $('r-title').textContent = t; $('r-text').textContent = p; $('r-btns').innerHTML = '';
    ver($('result')); $('bar').style.width = '100%'; $('count').textContent = 'Resultado';
  }
  function final(k){
    var f = FINES[k]; origen = cur; motivo = k;
    resultado(f.tipo === 'no' ? 'No califica por ahora' : 'Hay otra vía', f.tipo === 'no' ? '' : 'warn', f.t, f.p);
    $('back').hidden = false; $('qnav').style.display = '';
    if (f.tipo === 'contactar') {
      boton('Sí, contáctenme', 'btn--navy', function(){ modo = 'contactar'; textos(); mostrar(total); });
      boton('No, gracias', 'btn--line', cerrar);
    } else boton('Seguirnos en Instagram', 'btn--navy', null, C.IG_URL);
    VAT.evento('PrefiltroNoCalifica', { motivo: k }, '', true);
  }
  function textos(){
    var a = modo === 'agendar';
    $('c-tag').textContent = a ? 'Tu caso califica' : 'Te contactamos'; $('c-tag').className = 'result__tag ' + (a ? 'ok' : 'warn');
    $('c-t').textContent = a ? '¿A nombre de quién agendamos?' : '¿A quién le escribimos?';
    $('c-h').textContent = a ? 'Después eliges el día y la hora de tu llamada gratuita con Martina.' : 'Un abogado de nuestro equipo revisa tu caso y te escribe.';
    $('c-btn').textContent = a ? 'Elegir mi horario' : 'Enviar mis datos';
  }

  function err(k, msg){ $('e-' + k).textContent = msg; $('f-' + k).setAttribute('aria-invalid', msg ? 'true' : 'false'); return !msg; }
  ['nombre','tel','mail'].forEach(function(k){ $('f-' + k).addEventListener('input', function(){ err(k, ''); }); });
  function telefono(v){
    var mas = v.trim().charAt(0) === '+', d = v.replace(/[^0-9]/g, '');
    if (mas && d.slice(0, 2) !== '56') return d.length >= 9 && d.length <= 15 ? '+' + d : '';
    if (d.slice(0, 2) === '56') d = d.slice(2);
    if (d.length === 8) d = '9' + d;
    return d.length === 9 && d.charAt(0) === '9' ? '+56' + d : '';
  }

  form.addEventListener('submit', function(e){
    e.preventDefault(); if (pasos[cur] !== contacto || !contacto.classList.contains('is-on')) return;
    var n = $('f-nombre').value.trim().replace(/\s+/g, ' '), tel = telefono($('f-tel').value), m = $('f-mail').value.trim().toLowerCase();
    var ok = [err('nombre', n.length >= 2 ? '' : 'Escribe tu nombre.'), err('tel', tel ? '' : 'Revisa tu número. Ejemplo: +56 9 1234 5678'), err('mail', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m) ? '' : 'Revisa tu correo.')];
    if (ok.indexOf(false) > -1) { form.querySelector('#contacto [aria-invalid=true]').focus(); return; }
    var partes = n.split(' '), nom = partes.shift(), ape = partes.join(' ');
    var id = VAT.id('va'); try { sessionStorage.setItem('va_evento', id); sessionStorage.removeItem('va_agendado'); } catch(_){}
    enviar({
      first_name: nom, last_name: ape, full_name: n, phone: tel, email: m,
      prefiltro_resultado: modo === 'agendar' ? 'Califica' : 'Contactar: ' + (motivo === 'una-institucion' ? '1 sola institución' : 'demanda reciente'),
      prefiltro_respuestas: [['Sueldo en deudas','sueldo'],['Instituciones','instituciones'],['2 o más deudas sobre $3 millones','dos_deudas'],['Demanda notificada','demanda'],['Monto total','monto']]
        .filter(function(x){ return data[x[1]] && (modo === 'agendar' || pasos.findIndex(function(p){ return p.dataset.name === x[1]; }) <= origen); })
        .map(function(x){ return x[0] + ': ' + data[x[1]]; }).join(' | '),
      califica: modo === 'agendar' ? 'si' : 'no', fuente: 'Landing Vergara', event_id: id, pagina: location.origin + location.pathname, navegador: navigator.userAgent
    });
    VAT.evento('Lead', { content_name: modo === 'agendar' ? 'Califica' : 'Contactar' }, id);
    if (modo === 'agendar') calendario(nom, ape, m, tel);
    else { resultado('Recibido', 'ok', 'Listo, ' + nom + '. Te vamos a escribir.', 'Un abogado de nuestro equipo revisa tu caso y te contacta por WhatsApp o correo.'); boton('Cerrar', 'btn--navy', cerrar); $('qnav').style.display = 'none'; }
  });

  function enviar(d){
    if (enviado || !C.LEAD_ENDPOINT) return; enviado = true;
    var o = VAT.origen(); for (var k in o) d[k] = o[k];
    fetch(C.LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), keepalive: true }).catch(function(){ enviado = false; });
  }
  function calendario(nom, ape, m, tel){
    var q = new URLSearchParams({ first_name: nom, last_name: ape, email: m, phone: tel });
    var f = document.createElement('iframe'); f.src = 'https://api.leadconnectorhq.com/widget/booking/' + C.CALENDARIO_ID + '?' + q; f.id = C.CALENDARIO_ID + '_va'; f.title = 'Calendario de Martina Sotomayor'; f.scrolling = 'no';
    $('cal').innerHTML = ''; $('cal').appendChild(f);
    var s = document.createElement('script'); s.src = 'https://link.msgsndr.com/js/form_embed.js'; document.body.appendChild(s);
    ver($('agenda')); win.classList.add('es-agenda'); $('qnav').style.display = 'none'; $('bar').style.width = '100%'; $('count').textContent = 'Elige tu hora';
  }
  // Respaldo: si el calendario avisa que se agendó y no redirige solo, se lleva a la página de gracias.
  window.addEventListener('message', function(e){
    if (!/(^|\.)(leadconnectorhq|msgsndr|gohighlevel)\.com$/.test((function(){ try { return new URL(e.origin).hostname; } catch(_){ return ''; } })())) return;
    var t = ''; try { t = typeof e.data === 'string' ? e.data : JSON.stringify(e.data); } catch(_){}
    if (/booking-complete|appointment_booked|appointment-booked/i.test(t)) setTimeout(function(){ location.href = C.GRACIAS_URL; }, 900);
  });

  var box = document.querySelector('.vsl'), v = box.querySelector('video');
  box.querySelector('button').addEventListener('click', function(){ box.classList.add('is-on'); v.controls = true; v.play(); VAT.evento('VideoLanding', {}, '', true); });
  mostrar(0);
})();
