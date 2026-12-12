(function(){
  var C = window.VA, win = document.getElementById('win'), form = document.getElementById('precalifica');
  var $ = function(i){ return document.getElementById(i); };
  var pasos = [].slice.call(form.querySelectorAll('.step')), total = pasos.length - 1, contacto = $('contacto');
  var cur = 0, data = {}, modo = 'agendar', motivo = '', enviado = false;
  /* Quien ya respondió las preguntas por DM llega con ?dm=agendar, ?dm=una-institucion o ?dm=demanda-reciente: pasa directo a sus datos. */
  var dm = new URLSearchParams(location.search).get('dm') || ''; if (!/^(agendar|una-institucion|demanda-reciente)$/.test(dm)) dm = '';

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
    $('qnav').style.display = ''; $('back').hidden = i === 0 || !!dm;
    if (pasos[i] === contacto) formulario();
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
  }

  /* Los datos se dejan en el formulario de GHL (misma subcuenta del calendario). Va incrustado con las respuestas
     del filtro en campos ocultos; cuando se envía, GHL avisa con «set-sticky-contacts» y se sigue al calendario. */
  var GHL = 'https://api.leadconnectorhq.com/widget/', eventoId = '';
  function resumen(){
    if (dm) return 'Respondió las preguntas por mensaje de Instagram';
    return [['Sueldo en deudas','sueldo'],['Instituciones','instituciones'],['2 o más deudas sobre $3 millones','dos_deudas'],['Demanda notificada','demanda'],['Monto total','monto']]
      .filter(function(x){ return data[x[1]] && (modo === 'agendar' || pasos.findIndex(function(p){ return p.dataset.name === x[1]; }) <= origen); })
      .map(function(x){ return x[0] + ': ' + data[x[1]]; }).join(' | ');
  }
  function ayudaGHL(){ if (window._vaEmbed) return; window._vaEmbed = 1; var s = document.createElement('script'); s.src = 'https://link.msgsndr.com/js/form_embed.js'; document.body.appendChild(s); }
  function marco(ruta, q, id, titulo){
    var f = document.createElement('iframe'); f.src = GHL + ruta + '?' + new URLSearchParams(q); f.id = id; f.title = titulo; f.scrolling = 'no'; return f;
  }
  function formulario(){
    var q = { prefiltro_resultado: modo === 'agendar' ? 'Califica' : 'Contactar: ' + (motivo === 'una-institucion' ? '1 sola institución' : 'demanda reciente'), prefiltro_respuestas: resumen() };
    var firma = JSON.stringify(q); if (data._form === firma) return; data._form = firma; enviado = false;
    var o = VAT.origen(); for (var k in o) if (/^(utm_|fbclid)/.test(k)) q[k] = o[k];
    var f = marco('form/' + C.FORMULARIO_ID, q, 'inline-' + C.FORMULARIO_ID, 'Tus datos de contacto');
    f.setAttribute('data-form-id', C.FORMULARIO_ID); f.setAttribute('data-layout-iframe-id', f.id); f.setAttribute('data-layout', "{'id':'INLINE'}");
    f.addEventListener('load', function(){ var c = $('datos').querySelector('.datos__carga'); if (c) c.remove(); });
    $('datos').innerHTML = '<p class="datos__carga">Cargando el formulario…</p>'; $('datos').appendChild(f); ayudaGHL();
  }
  function recibido(c){
    if (enviado) return; enviado = true;
    var n = (c.full_name || [c.first_name, c.last_name].filter(Boolean).join(' ') || '').trim(), partes = n.split(/\s+/), nom = c.first_name || partes[0] || '', ape = c.last_name || partes.slice(1).join(' ');
    eventoId = VAT.id('va'); try { sessionStorage.setItem('va_evento', eventoId); sessionStorage.removeItem('va_agendado'); } catch(_){}
    VAT.evento('Lead', { content_name: modo === 'agendar' ? 'Califica' : 'Contactar' }, eventoId);
    if (modo === 'agendar') calendario(nom, ape, c.email || '', c.phone || '');
    else { resultado('Recibido', 'ok', 'Listo' + (nom ? ', ' + nom : '') + '. Te vamos a escribir.', 'Un abogado de nuestro equipo revisa tu caso y te contacta por WhatsApp o correo.'); boton('Cerrar', 'btn--navy', cerrar); $('qnav').style.display = 'none'; }
  }
  form.addEventListener('submit', function(e){ e.preventDefault(); });

  function calendario(nom, ape, m, tel){
    var q = {}; if (nom) q.first_name = nom; if (ape) q.last_name = ape; if (m) q.email = m; if (tel) q.phone = tel;
    $('cal').innerHTML = ''; $('cal').appendChild(marco('booking/' + C.CALENDARIO_ID, q, C.CALENDARIO_ID + '_va', 'Calendario de Martina Sotomayor')); ayudaGHL();
    ver($('agenda')); win.classList.add('es-agenda'); $('qnav').style.display = 'none'; $('bar').style.width = '100%'; $('count').textContent = 'Elige tu hora';
  }
  function deGHL(e){ try { return /(^|\.)(leadconnectorhq|msgsndr|gohighlevel)\.com$/.test(new URL(e.origin).hostname); } catch(_){ return false; } }
  window.addEventListener('message', function(e){
    if (!deGHL(e)) return;
    var d = e.data, t = ''; try { t = typeof d === 'string' ? d : JSON.stringify(d); } catch(_){}
    var f = $('datos').querySelector('iframe');
    if (f && e.source === f.contentWindow && Array.isArray(d) && d[0] === 'set-sticky-contacts') {
      var c = {}; try { c = typeof d[2] === 'string' ? JSON.parse(d[2]) : (d[2] || {}); } catch(_){}
      if (c.email || c.phone) recibido(c);
    }
    // Respaldo: si el calendario avisa que se agendó y no redirige solo, se lleva a la página de gracias.
    if (/booking-complete|appointment_booked|appointment-booked/i.test(t)) setTimeout(function(){ location.href = C.GRACIAS_URL; }, 900);
  });

  var box = document.querySelector('.vsl'), v = box.querySelector('video');
  box.querySelector('button').addEventListener('click', function(){ box.classList.add('is-on'); v.controls = true; v.play(); VAT.evento('VideoLanding', {}, '', true); });
  if (dm) { if (dm !== 'agendar') { modo = 'contactar'; motivo = dm; } textos(); abrir(); mostrar(total); }
  else mostrar(0);
})();
