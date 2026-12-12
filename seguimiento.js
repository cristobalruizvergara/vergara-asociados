/* Seguimiento: Pixel de Meta (se activa solo al poner META_PIXEL_ID en embudo.config.json),
   captura de UTM / fbclid y helpers compartidos por la landing y la página de gracias. */
(function(){
  var C = window.VA || {};
  var Q = new URLSearchParams(location.search), CLAVES = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'];
  var guardado = {};
  try { guardado = JSON.parse(sessionStorage.getItem('va_origen') || '{}'); } catch(_){}
  CLAVES.forEach(function(k){ if (Q.get(k)) guardado[k] = Q.get(k).slice(0, 400); });
  if (guardado.fbclid && !guardado.fbc) guardado.fbc = 'fb.1.' + Date.now() + '.' + guardado.fbclid;
  try { sessionStorage.setItem('va_origen', JSON.stringify(guardado)); } catch(_){}

  if (C.META_PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
    s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.META_PIXEL_ID); fbq('track', 'PageView');
  }
  function cookie(n){ var m = document.cookie.match('(^|; )' + n + '=([^;]*)'); return m ? m[2] : ''; }
  window.VAT = {
    origen: function(){ var o = {}; for (var k in guardado) o[k] = guardado[k]; o.fbp = cookie('_fbp'); o.fbc = cookie('_fbc') || o.fbc || ''; return o; },
    id: function(p){ return p + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8); },
    evento: function(n, datos, id, propio){
      // Con CAPI_EN_GHL activo, Lead y Schedule los manda GHL por la API (ese paso no acepta ID de evento): el navegador no los repite.
      var porAPI = C.CAPI_EN_GHL && (n === 'Lead' || n === 'Schedule');
      try { if (window.fbq && !porAPI) fbq(propio ? 'trackCustom' : 'track', n, datos || {}, id ? { eventID: id } : undefined); } catch(_){}
      try { (window.dataLayer = window.dataLayer || []).push({ event: n, datos: datos || {} }); } catch(_){}
    }
  };
})();
