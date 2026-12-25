// doen.html: hetzelfde blok als in de les. Een plan uit de QR-code staat achter de # (gaat niet naar een server).
'use strict';
window.VCDoen.start(document.getElementById('app'), { hash: true });
window.addEventListener('hashchange', () => window.VCDoen.start(document.getElementById('app'), { hash: true }));
