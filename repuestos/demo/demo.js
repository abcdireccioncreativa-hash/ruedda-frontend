/* =====================================================================
   KARRERA REPUESTOS · MODO DEMO
   2 tiendas, 26 publicaciones y todos los flujos sin Supabase: la base
   vive en este navegador (localStorage) y nada sale de aquí.
   Se quita con:  python3 build.py 55
   ===================================================================== */
(function(){
'use strict';
var K = 'kr_demo_v1', KA = 'kr-demo-auth', KP = 'kr_demo_prueba', KC = 'kr_demo_carrito', VER = 1;
var F = '/repuestos/demo/', T0 = '2026-12-23T12:00:00.000Z';
var LS = { get: function(k){ try { return localStorage.getItem(k); } catch (e) { return null; } },
           set: function(k, v){ try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
           del: function(k){ try { localStorage.removeItem(k); } catch (e) {} } };
var qs = new URLSearchParams(location.search);
if (qs.has('demo')) { if (qs.get('demo') === '0') { [K, KA, KP, KC].forEach(LS.del); } else LS.set(KP, '1'); }
var PRUEBA = LS.get(KP) === '1';

/* ---------- fotos: AVIF en dos tamaños; el WebP queda para navegadores viejos ----------
   nombre: [huella de la miniatura (640), huella de la grande (1440), 14 px de anticipo] */
var FM = {"accesorios-1":["38271e2d","b00d55a2","UklGRnwAAABXRUJQVlA4IHAAAABwAgCdASoOAA4AA4BaJZgCdAYsZwe3pAE4StUYAP7oqM2Tlf02ZeOL4g05dnUQmnaF2cHcQ53NdrVHS93hM0mbNaQYD7vPXsrRL6W+NMMmRWw+2ZxHMyMnFSt9YhMmfAhNQzrNQnATJSbU5kh2wAAA"],"accesorios-2":["8b98c99b","9981fa20","UklGRmIAAABXRUJQVlA4IFYAAACwAgCdASoOAA4AA4BaJaQAD4cOABpbOnHEvzuYmgAA/vcRYvT0cZIFFDv36PeFAMv07C+nzKUzgIn7A7Q6SD69Wg6D5ovVP1LG1K0o+SAAaxTJZKcAAA=="],"aceites-1":["ac70b6a1","badfea6f","UklGRl4AAABXRUJQVlA4IFIAAACwAQCdASoOAA4AA4BaJZwAAlyrq4iQAP73ERSGyUdwNKRSM6MFqjXNogyzwbMMlVbJFOoULZu3yMGtdDeaqfwjIGrp85Y9js8CbGHw9ftEcAAA"],"aceites-2":["2ac2cb4f","cb347ae9","UklGRoIAAABXRUJQVlA4IHYAAABwAgCdASoOAA4AA4BaJbACdAYrnqc33Qg0HmoAAP73D/Mq3cYOyX3tkt46n2Jee60Olp81r1n2hLjIBKjAZMGTrQSwaTZJd+GA2XVciRQgmHYdC/JfQYoXLQ6lxXhwttxPEL86tZQpvvVXqlakxfmh50LOwAAA"],"baterias-1":["07150c60","fee8f5bb","UklGRn4AAABXRUJQVlA4IHIAAAAwAgCdASoOAA4AA4BaJbACdAYvXvOZ2dFQgAD+8nL1flwdev12VDNok+JewNJsM73i2Mdokecy1XZG/hWcXpLvrnPbUxet/c0Xd6bv63YzUyMikaKAeAfDf+GVugF8lJtNRTzfkvHXQOWvPI2nVesAAAA="],"baterias-1b":["f4c7f09b","2318e55d","UklGRoAAAABXRUJQVlA4IHQAAAAwAgCdASoOAA4AA4BaJbACdAD8v7TaxzfIcAD+Tj02sqzarqiGR5pEf2IWaJ9pvFxusonPBMSEtCZYRh5XVIZCOrigY/eLqVU6eGe7rTzZIInk/ZugBDcDnf6BxojODx3dVWg32Y8pnKBzPe8ipCbbngAAAA=="],"baterias-2":["3ae99e3f","c11efa98","UklGRngAAABXRUJQVlA4IGwAAADwAQCdASoOAA4AA4BaJYgCsAEMsPBKhWAA/vCvwuda3lDE4AhDayf79jcfLfmn3/ZaNWlmTLJj36neKVE6k2hRvN0VzLPagnq0Mx9FDyPoBzMxgJ7fZfxamWkAInAQjWOOkj+6AAZ0ojIAAAA="],"cauchos-1":["2d0190ef","d8dc8dd2","UklGRkQAAABXRUJQVlA4IDgAAADQAQCdASoOAA4AA4BaJZQCdADF5MloAAD+7PrjwgR1uETTjMWTaZu4QfxbUicM1dGIphHlaPxoAA=="],"cauchos-2":["5b4d1b94","e900c859","UklGRkgAAABXRUJQVlA4IDwAAADwAQCdASoOAA4AA4BaJZwAAqseBtcEhFAA/vKzQq3zRAJg1HWgpOsvLVEPrrxVktSbxB0JslxnQXCAAAA="],"distribucion-1":["79d7d490","c6885b64","UklGRnwAAABXRUJQVlA4IHAAAAAQAgCdASoOAA4AA4BaJQBOgMWMtEoAepugAP3vtBxB/6mhObRavVtcm4RI2j7IzQPq36ZeFWh6FeFBsBpIryRemuMyUrZt10becCdbXMKUOmei7MLQB3LbzbaLLelYNYKPej9aDT9GcbgVpD6paXgA"],"distribucion-1b":["2bdc7a7a","597c8cf9","UklGRnYAAABXRUJQVlA4IGoAAABwAgCdASoOAA4AA4BaJYwCdAYvX22zWRDSwgJQAP5NMKxCSrHxCWLNh0upTZAmlb3pmDo+SXPymZ8jph/dgFTuWA/OSwooLYNnCGCFGThd3VvIpyLqpyXz9O6NtTQ3v0qjpBtCBPCokAAA"],"distribucion-2":["66291027","bd3425d0","UklGRmwAAABXRUJQVlA4IGAAAADQAQCdASoOAA4AA4BaJZQC7AYwnYUevAD+6VW77iFH0bWVHobUCe7iJNQRh9AC9f8oLmToXMovITSkfHF41wmEdT20RkzACgVQqUlSZHuFn95Zuomh2hs2rPMtPjcAAAA="],"embrague-1":["54e3c2fd","305cc2f8","UklGRmQAAABXRUJQVlA4IFgAAAAwAgCdASoOAA4AA4BaJZwATgAJQwc/RbWaoAD+9UnDbyBXin3cSc8Nd2bHpmDYaRuMf0PA38TlTPp53gvvhfVeldpklTcr0amgth5NlyZhV0xxO73zwgAA"],"embrague-2":["b8f6480f","49a05c54","UklGRmgAAABXRUJQVlA4IFwAAACwAQCdASoOAA4AA4BaJYwC7AEfK0XAAP6hcqv3ysNysyu/Tb0sT8q625uIhfPj67b9/2oWuSWnK67+JoUTpsbffZhjzdxL3K11mhVwdw/XN1fu7Z7sJteTsdQAAA=="],"encendido-1":["6f7ceca1","9c6ec3ac","UklGRkIAAABXRUJQVlA4IDYAAADQAQCdASoOAA4AA4BaJaQAAlwwJDrggAD+9xFi5pfbDp2+MJHX8jTLfLGU2rtzvgggTFdgAAA="],"encendido-1b":["dfe34526","2cbc998d","UklGRl4AAABXRUJQVlA4IFIAAACQAQCdASoOAA4AA4BaJaQAASXkIAAA/vcPTh7zNP9oCgT94+sAhVy9yKv6xDeJN4quGOJ8lMNhSIfrwl55Hb9Y9+1HC2ipYoLObgklGlQAAAAA"],"encendido-2":["afa88daa","b4314b7e","UklGRmIAAABXRUJQVlA4IFYAAADQAQCdASoOAA4AA4BaJZwAAvzFfhvgAADJIp/YrpSHt8PqGb9jq3pFbCnMilVSR2wdgBi7Xo7vElyDPqCCJM110Vgc9Sg1vTw9zPwDAyMUrMTEfXmgAA=="],"filtros-1":["a1259ff0","31980e46","UklGRnYAAABXRUJQVlA4IGoAAABQAgCdASoOAA4AA4BaJQBYdsWg4T/aV/lBA5gA/vJy9ZFocxkyK2m3Dz4rysOr6nlaqOwy/0APGRnYCUsS7CY0bmbZVQ8BzsOA0ZLQUewr1UjA6hqaNBMYguO3nzZfrIiHe7nubwACC4AA"],"filtros-2":["5d9f2c27","25cf2dd2","UklGRlgAAABXRUJQVlA4IEwAAACQAQCdASoOAA4AA4BaJZQAAtrIUgAA/vcHqThi+eqye0xkGw444uk93VEgWO2BRU94QdKI0cYgTb4CupeOtR37XmjvArRK0XaARIAA"],"frenos-1":["3a535103","384f5e82","UklGRmYAAABXRUJQVlA4IFoAAAAQAgCdASoOAA4AA4BaJaQAAvgstX4r9/AAAP71ScPbSlY/N5y0QfmvgoVyKXHWmY9dsT4c4hLVT1GhuvfUWnqVGU1dzCgUo27LDAI8VtHldejCuzAI5dQqAAA="],"frenos-2":["4727b585","d58f2f4a","UklGRmwAAABXRUJQVlA4IGAAAAAQAgCdASoOAA4AA4BaJZwAD45MmrE2NPwAAP72RrUP5qQsflN/2eymnfg5mONLfO0SwSV6ir2tr8LBtKo/tYOLwf9YODT93i86O2RNBGPjQ08FfPEaxVVr8m9ds0pAAAA="],"iluminacion-1":["8ff8bd58","2ab189b5","UklGRmIAAABXRUJQVlA4IFYAAAAQAgCdASoOAA4AA4BaJZQAD4TwhJsaIuUAAP73CJnbDFem/VPBkviNOeKKm08x+xaknTU6Ay5V9XUDtJW7jJTZ05LiahaZJZWz/xafS/FHn3DCdxdAAA=="],"iluminacion-2":["f1f1e53b","33a3ff5d","UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoOAA4AA4BaJaQAAubQ8YWJzgAA/vcEsDrPNVGAMcou65Y0G6iFKRWbv6csUmtpHiumet0a69cX5Xk1eywAAA=="],"motor-1":["16f727b5","ea6b5d92","UklGRl4AAABXRUJQVlA4IFIAAABQAgCdASoOAA4AA4BaJZwAD4wQb1czmAf+VeAA/vcFGFmr7Po1i4Z61dy7UvAwjX6iVnVH8zyksygkqO5DgyAu1KpB7Uo3hKLT+fz0j2x/AAAA"],"motor-2":["0c2b87af","bac6c1c6","UklGRngAAABXRUJQVlA4IGwAAAAQAgCdASoOAA4AA4BaJYwAD4uwf4KAc5ewAMr4IPdPIXDENswVbe3CNo9mGjP01BHWEMpaV3Ku98Z61ZNnQKQaKdNJ3WZdcYFfI4iqzP7rRaBKi/hcoYFj985JfDdMioxnPg1QCd2Q7rloAAA="],"rodamientos-1":["b087c3fe","1285a286","UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoOAA4AA4BaJaQAAucPs6u9dwAA/vcEs/lJ0rV+uGMxF0QwvgjDy+nuTmg4OqAF957AAAAA"],"rodamientos-2":["3b2b4b0c","ee5ab44d","UklGRnQAAABXRUJQVlA4IGgAAAAQAgCdASoOAA4AA4BaJaQAD5CQWstqm2QAAP71SdxtkSD8uZgYMxj3H6fNIveum4XVWUF3cjyRLVDxw4xpvUI2pRiXBoZLk+s6daEwrGbgH5OI+uJJv7XPzkNA3ZJEWbC8Vxo1AAAAAA=="],"suspension-1":["018493f5","60fbe746","UklGRm4AAABXRUJQVlA4IGIAAAAwAgCdASoOAA4AA4BaJQAB8P4HkjITEOfSwAD+zvVsSIQ+9dacBsrZSUW0IIFEkqSiX3kenXi0DPKmoYqa0nUzxGWuiXzzLFzasHD90fHZhXyR3QqSnerdUD7IWwRLggAAAA=="],"suspension-1b":["67ee6fc2","9a74c1c8","UklGRmgAAABXRUJQVlA4IFwAAADwAQCdASoOAA4AA4BaJYwAAugz0EsXJ8AA/rydvNxKzzbi1X691LcpgIJpySyGBI+zfk9GGLmPQ2QcQfRPNPCgeWb+XJAijSOZq+TFyN6RfDWwRwN6o8oTy6IYAA=="],"suspension-2":["526caa1e","c49ad82c","UklGRogAAABXRUJQVlA4IHwAAAAQAgCdASoOAA4AA4BaJagAD4ovGfbYjYJgAP7p+f8vXuzANSLR7V5HaJIxTwwsIqdlOH9kTLXtySehL56IrGgAy8HsyV1uw86YyQKjlGEPfRdLvMc+eeALORupeiG9i82EpXZSiH6vOEvP6anpbQG59nqEutaeDMC2FAAA"]}, AVIF = LS.get('kr_avif') === '1';
var sabe = AVIF ? Promise.resolve() : new Promise(function(ok){ var i = new Image(); i.onload = function(){ if (i.width === 1) { AVIF = true; LS.set('kr_avif', '1'); } ok(); }; i.onerror = ok; setTimeout(ok, 400);
  i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAAGiAhoNCAyEx2Hh4Wd3HHHAsAAAJA1jjx9IcA='; });
function nombre(u){ var m = /\/repuestos\/demo\/([\w-]+)\.(?:webp|[mg]\.\w+\.avif)$/.exec(u || ''); return m && FM[m[1]] ? m[1] : null; }
function foto(u, z){ var n = nombre(u); return n && AVIF ? F + n + '.' + z + '.' + FM[n][z === 'g' ? 1 : 0] + '.avif' : u; }
function sirve(o){ return AVIF && o ? JSON.parse(JSON.stringify(o).replace(/\/repuestos\/demo\/[\w-]+\.webp/g, function(u){ return foto(u, 'm'); })) : o; }
var YA = {}, VIVAS = [];
function trae(u, pri){ return YA[u] || (YA[u] = new Promise(function(ok){ var i = new Image(); VIVAS.push(i); i.fetchPriority = pri || 'low'; i.onerror = ok; i.onload = function(){ i.decode().then(ok, ok); }; i.src = u; })); }

/* ---------- semilla ---------- */
var ST1 = 'dm-guaicamacuto', ST2 = 'dm-cabriales', WA = '584241399589';
/* [id, tienda, categoría, nombre, marca, n.º de parte, precio, stock, orígenes, modelo, medida, desde, hasta, condición, recomendada, fotos] */
var CAT = [
 ['frenos-delanteros', 1,'frenos','Conjunto de freno delantero: disco, mordaza y maza','Genérico','RG-FR-0118',138,3,['asiatico'],'Sedán compacto','Disco de 280 mm',2009,2017,'usado',0,['frenos-2']],
 ['disco-carboceramico-audi',2,'frenos','Disco carbocerámico con mordaza, eje delantero','Audi','AC-FR-0204',1650,1,['euro'],'RS 6 / RS 7','Disco de 420 mm',2013,2018,'usado',0,['frenos-1']],
 ['coilovers-skunk2',1,'suspension','Juego de 4 coilovers deportivos','Skunk2','RG-SU-0342',480,1,['asiatico'],'Honda Civic','Juego de 4',2001,2005,'usado',0,['suspension-1','suspension-1b']],
 ['espirales-skunk2',2,'suspension','Espirales deportivos, juego de 4','Skunk2','519-12-1001F',215,4,['asiatico'],'Honda Civic','Juego de 4',2001,2005,'usado',0,['suspension-2']],
 ['bloque-v8-aluminio',1,'motor','Bloque de motor V8 de aluminio, desarmado','Genérico','RG-MO-0077',2900,1,['americano'],'V8','8 cilindros',null,null,'usado',0,['motor-2']],
 ['pistones-bielas-ferrari',2,'motor','Pistones y bielas Ferrari, juego de exhibición','Ferrari','AC-MO-0015',2400,1,['euro'],'V8 / V12','Pistón, biela y pasador',null,null,'usado',0,['motor-1']],
 ['filtro-aceite-bosch-p2023',1,'filtros','Filtro de aceite sellado P 2023','Bosch','P 2023',9.5,24,['asiatico','americano'],'Daihatsu, Ford y Nissan','Rosca, unidad sellada',null,null,'nuevo',1,['filtros-1']],
 ['filtro-aceite-cartucho',2,'filtros','Filtro de aceite de cartucho con empaque','Genérico','AC-FI-0131',12,18,['euro'],'Motores diésel 1.4 y 1.6','Cartucho con o-ring',2005,2015,'nuevo',0,['filtros-2']],
 ['combo-motorcraft-5w30',1,'aceites','Combo de aceite 5W-30 y filtro, cambio completo','Motorcraft','RG-AC-0530',58,9,['americano'],'Ford','5 cuartos de 946 ml',null,null,'nuevo',1,['aceites-2']],
 ['aceite-mapo-5w30',2,'aceites','Aceite Fulltec C3 5W-30, 1 litro','mapo','40115001',14,30,['euro'],'VW, BMW, Mercedes-Benz','1 litro',null,null,'nuevo',0,['aceites-1']],
 ['bateria-gm-50ah',1,'baterias','Batería 12 V 50 Ah, 420 CCA','GM Genuine','RG-BA-0050',45,1,['americano','euro'],'Chevrolet','12 V, 50 Ah, 420 CCA',null,null,'usado',0,['baterias-2']],
 ['bateria-newpowa-100ah',2,'baterias','Batería de litio 12 V 100 Ah LiFePO4','Newpowa','AC-BA-1280',289,6,[],'Camper, winche y equipos 12 V','12 V, 100 Ah, 1280 Wh',null,null,'nuevo',1,['baterias-1','baterias-1b']],
 ['bujia-rosca-larga',1,'encendido','Bujía de electrodo estándar, rosca larga','Genérico','RG-EN-0009',6,60,['asiatico','americano'],'Gasolina','Rosca de 14 mm',null,null,'nuevo',0,['encendido-1','encendido-1b']],
 ['juego-bujias-v8',2,'encendido','Juego de 8 bujías para motor V8','Genérico','AC-EN-0088',44,7,['americano'],'V8 a gasolina','Juego de 8',null,null,'nuevo',0,['encendido-2']],
 ['plato-embrague-pesado',1,'embrague','Plato de presión de embrague tipo pull','Genérico','RG-EM-0430',320,2,['pesada'],'Camiones y autobuses','430 mm',null,null,'nuevo',0,['embrague-1']],
 ['embrague-nismo-twin',2,'embrague','Kit de embrague Super Coppermix Twin','NISMO','AC-EM-0026',1490,1,['asiatico'],'Nissan','Doble disco',null,null,'nuevo',1,['embrague-2']],
 ['kit-distribucion-gates',1,'distribucion','Kit de distribución PowerGrip con bomba de agua','Gates','RG-DI-0711',126,5,['euro'],'Correa, tensores y bomba','Kit completo',2004,2016,'nuevo',1,['distribucion-1','distribucion-1b']],
 ['correa-dentada-800-5m',2,'distribucion','Correa dentada Advanced 800 5M','Walther Flender','800 5M',24,11,[],'Transmisión sincrónica','800 mm, paso de 5 mm',null,null,'nuevo',0,['distribucion-2']],
 ['rodamiento-conico',1,'rodamientos','Rodamiento cónico de rueda con pista','Genérico','RG-RO-0302',16,22,['asiatico','americano'],'Maza de rueda','Cono y pista',null,null,'nuevo',0,['rodamientos-1']],
 ['rodamiento-skf-51208',2,'rodamientos','Rodamiento axial de bolas 51208','SKF','51208',28,8,[],'Uso general','40 × 68 × 19 mm',null,null,'nuevo',1,['rodamientos-2']],
 ['caucho-todo-terreno',1,'cauchos','Caucho todo terreno 265/70 R16','Genérico','RG-CA-2657',165,8,['asiatico','americano'],'Camionetas 4x4','265/70 R16',null,null,'nuevo',0,['cauchos-1']],
 ['caucho-calle-205',2,'cauchos','Caucho de calle 205/55 R16','Genérico','AC-CA-2055',78,12,['asiatico','euro'],'Sedán y hatchback','205/55 R16',null,null,'nuevo',0,['cauchos-2']],
 ['bombillo-osram-h4',1,'iluminacion','Bombillo halógeno H4 Bilux 60/55 W','Osram','64193L',7,40,['asiatico','euro','americano'],'Faros con base P43t','12 V, 60/55 W',null,null,'nuevo',1,['iluminacion-1']],
 ['faro-bmw-x1',2,'iluminacion','Faro delantero derecho, original','BMW','AC-IL-0048',420,1,['euro'],'X1 (F48)','Lado del copiloto',2016,2019,'usado',0,['iluminacion-2']],
 ['cables-auxiliares',1,'accesorios','Cables auxiliares para batería','Genérico','RG-AX-0003',24,16,[],'Todos','Pinzas aisladas',null,null,'nuevo',0,['accesorios-1']],
 ['gato-tijera',2,'accesorios','Gato de tijera mecánico','Genérico','AC-AX-0021',18,3,[],'Todos','Manual',null,null,'usado',0,['accesorios-2']]
];
var PARTES = [['frenos','Frenos'],['suspension','Suspension'],['motor','Motor'],['filtros','Filtros'],['aceites','Aceites'],['baterias','Baterias'],['encendido','Encendido / Electrico'],['embrague','Embrague'],['distribucion','Distribucion'],['rodamientos','Rodamientos'],['cauchos','Cauchos'],['iluminacion','Iluminacion'],['accesorios','Accesorios']];
var CUENTAS = [
 ['dm-u-cliente','Cliente demo','cliente@demo.invalid','buyer','Compra, oferta y chatea'],
 ['dm-u-guaica','Tienda Guaicamacuto','guaicamacuto@demo.invalid','seller','Panel de tienda en Caracas'],
 ['dm-u-cabri','Tienda Cabriales','cabriales@demo.invalid','seller','Panel de tienda en Valencia'],
 ['dm-u-equipo','Equipo Karrera','equipo@demo.invalid','admin','Panel de administración']
];
function dias(n){ return new Date(Date.parse(T0) - n * 864e5).toISOString(); }
function semilla(){
  var t = { products: [], stores: [], categories: [], part_categories: [], brands: [], members: [], orders: [], invoices: [], order_items: [],
    payment_methods: [], payment_confirmations: [], store_delivery_options: [], product_offers: [], private_messages: [], favorites: [], product_reviews: [], store_reviews: [],
    transactions: [], audit_log: [], unlisted_brands: [], service_requests: [], import_requests: [], search_log: [], mechanics: [], services: [], sponsors: [], home_dots: [], site_media: [], kyc: [] };
  t.config = { bs_rate: 948.97, commission_pct: 8, whatsapp_soporte: WA };
  [['euro','Euro'],['americano','Americanos'],['asiatico','Chinos / Japoneses'],['pesada','Linea pesada']].forEach(function(c, i){
    t.categories.push({ id: ['c-euro','c-am','c-as','c-pe'][i], origin: c[0], name: c[1], sort: i, active: true, image_url: null, hue: 210 }); });
  PARTES.forEach(function(c, i){ t.part_categories.push({ id: 'pc-' + c[0], key: c[0], name: c[1], sort: i, active: true, image_url: null }); });
  t.stores = [
    { id: ST1, owner_id: 'dm-u-guaica', name: 'Repuestos Guaicamacuto (demo)', kind: 'tienda', city: 'Caracas', whatsapp: WA, rif: 'J-00000000-0', status: 'licensed', verified: true, logo_url: F + 'tienda-1.svg', created_at: dias(3) },
    { id: ST2, owner_id: 'dm-u-cabri', name: 'Autopartes Cabriales (demo)', kind: 'tienda', city: 'Valencia', whatsapp: WA, rif: 'J-00000000-0', status: 'approved', verified: false, logo_url: F + 'tienda-2.svg', created_at: dias(2) }];
  CAT.forEach(function(r, i){
    var iso = new Date(Date.parse(T0) - i * 36e5).toISOString();
    t.products.push({ id: 'dm-' + r[0], store_id: r[1] === 1 ? ST1 : ST2, part_category_id: 'pc-' + r[2], name: r[3], brand: r[4], part_number: r[5], price_usd: r[6], stock: r[7],
      origins: r[8], model: r[9], medida: r[10], year_from: r[11], year_to: r[12], condition: r[13], serial: null, recommended: !!r[14], status: 'published',
      images: r[15].map(function(f){ return F + f + '.webp'; }), created_at: iso, published_at: iso, updated_at: iso });
    if (!t.brands.some(function(b){ return b.name === r[4]; })) t.brands.push({ id: 'dm-b' + t.brands.length, name: r[4], category: r[2], kind: 'part', oficial: !!r[14], active: true });
  });
  ['Toyota','Chevrolet','Ford','Hyundai','NGK','Brembo','Monroe','Valeo'].forEach(function(n){ t.brands.push({ id: 'dm-b' + t.brands.length, name: n, category: 'accesorios', kind: 'part', oficial: false, active: true }); });
  CUENTAS.forEach(function(c){ t.members.push({ id: c[0], user_id: c[0], full_name: c[1], email: c[2], phone: null, role: c[3], created_at: T0 }); });
  t.kyc = [{ user_id: 'dm-u-guaica', verified: true, estado: 'aprobada' }, { user_id: 'dm-u-cabri', verified: true, estado: 'aprobada' }];
  [ST1, ST2].forEach(function(s, i){
    [['pago_movil','DEMO, no pagues · 0414-000-0000 · Banco demo · J-00000000-0'],['transferencia','DEMO, no transfieras · Banco demo · 0000-0000-00'],['zelle','demo@demo.invalid'],['efectivo', i ? 'En la tienda, Valencia (demo)' : 'En la tienda, Caracas (demo)']]
      .forEach(function(m, j){ t.payment_methods.push({ id: 'dm-pm' + i + j, store_id: s, kind: m[0], details: { info: m[1] }, active: true }); });
    [['mrw',[], '24 a 72 horas hábiles'],['zoom',[], '24 a 72 horas hábiles'],['yummy', ['Caracas'], 'Mismo día'],['personal', i ? ['Valencia'] : ['Caracas'], 'A convenir']].forEach(function(d, j){
      if (i && d[0] === 'yummy') return;
      t.store_delivery_options.push({ id: 'dm-dl' + i + j, store_id: s, method: d[0], active: true, cities: d[1], eta_text: d[2], notes: null }); });
  });
  return { v: VER, n: 0, t: t };
}

/* ---------- base ---------- */
var D, crudo = '';
function lee(){
  var r = LS.get(K), o = null;
  if (r && r === crudo) return D;
  try { o = r && JSON.parse(r); } catch (e) {}
  if (o && o.v === VER) { D = o; crudo = r; } else { D = semilla(); graba(); }
  return D;
}
function graba(){ crudo = JSON.stringify(D); if (!LS.set(K, crudo)) crudo = ''; }
function T(n){ return D.t[n] || (D.t[n] = []); }
function uno(n, id, c){ return T(n).filter(function(x){ return x[c || 'id'] === id; })[0]; }
function nid(p){ return 'dm-' + p + (++D.n) + Math.random().toString(36).slice(2, 7); }
function ya(){ return new Date().toISOString(); }
function r2(n){ return Math.round(Number(n) * 100) / 100; }
function copia(o){ return o == null ? null : JSON.parse(JSON.stringify(o)); }
function falla(m, st, c){ var e = new Error(m); e.st = st || 400; e.c = c || 'P0001'; throw e; }
function llano(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function audita(e, id, a, u){ T('audit_log').push({ id: ++D.n, actor: u && u.id, entity: e, entity_id: String(id), action: a, at: ya() }); }

/* ---------- quién llama ---------- */
function b64(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function token(m){ return b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ iss: 'kr-demo', sub: m.id, email: m.email, role: 'authenticated', aud: 'authenticated', exp: Math.floor(Date.now() / 1000) + 31536e3 }) + '.ZGVtbw'; }
function sesion(m){ return { access_token: token(m), token_type: 'bearer', expires_in: 31536e3, expires_at: Math.floor(Date.now() / 1000) + 31536e3, refresh_token: 'demo-' + m.id, user: usuario(m) }; }
function usuario(m){ return { id: m.id, aud: 'authenticated', role: 'authenticated', email: m.email, app_metadata: { provider: 'demo' }, user_metadata: { full_name: m.full_name }, identities: [], created_at: T0 }; }
function quien(h){
  var t = String(h.get('authorization') || '').replace(/^Bearer /i, ''), p;
  try { p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; }
  if (!p || p.iss !== 'kr-demo') return null;
  var m = uno('members', p.sub); if (!m) return null;
  var s = uno('stores', m.id, 'owner_id');
  return { id: m.id, m: m, admin: m.role === 'admin', store: s ? s.id : null };
}
function exige(u){ if (!u) falla('Necesitas iniciar sesión.', 401); return u; }
function jefe(u){ if (!u || !u.admin) falla('no autorizado', 403); }
function duenio(u, sid){ if (!u || !(u.admin || u.store === sid)) falla('no autorizado', 403); }

/* qué filas puede ver cada quien (las mismas reglas de la base real) */
function visible(n, r, u){
  if (u && u.admin) return true;
  switch (n) {
    case 'products': return r.status === 'published' || !!(u && u.store === r.store_id);
    case 'stores': return r.status === 'approved' || r.status === 'licensed' || !!(u && u.id === r.owner_id);
    case 'orders': return !!u && (r.buyer_id === u.id || r.store_id === u.store);
    case 'payment_methods': return !!u && r.store_id === u.store;
    case 'product_offers': return !!u && (r.buyer_id === u.id || r.store_id === u.store);
    case 'private_messages': return !!u && (r.sender_id === u.id || r.receiver_id === u.id);
    case 'favorites': return !!u && r.user_id === u.id;
    case 'transactions': case 'audit_log': case 'members': case 'import_requests': case 'service_requests': case 'unlisted_brands': case 'invoices': case 'order_items': case 'search_log': case 'kyc': return false;
  }
  return true;
}
function escribe(n, r, u){
  if (u && u.admin) return;
  if (n === 'search_log') return;
  if (/^(import_requests|service_requests)$/.test(n)) { if (!PRUEBA) falla('En la demo las solicitudes no se guardan. Escríbenos por WhatsApp y te atendemos.'); return; }
  exige(u);
  if (n === 'private_messages') { if (r.sender_id !== u.id && r.receiver_id !== u.id) falla('no autorizado', 403); return; }
  if (/^(products|store_delivery_options)$/.test(n)) return duenio(u, r.store_id);
  if (n === 'unlisted_brands' || n === 'push_subscriptions' || n === 'tool_rentals') return;
  falla('no autorizado', 403);
}

/* ---------- PostgREST en chiquito ---------- */
function parte(s){ var o = [], d = 0, a = ''; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { o.push(a); a = ''; } else a += c; } if (a) o.push(a); return o; }
function cumple(r, col, e){
  var neg = e.indexOf('not.') === 0; if (neg) e = e.slice(4);
  var i = e.indexOf('.'), op = e.slice(0, i), v = e.slice(i + 1), x = r[col], ok;
  var num = typeof x === 'number', a = num ? x : String(x), b = num ? Number(v) : v;
  if (op === 'eq') ok = x != null && String(x) === v;
  else if (op === 'neq') ok = x != null && String(x) !== v;
  else if (op === 'gt') ok = x != null && a > b; else if (op === 'gte') ok = x != null && a >= b;
  else if (op === 'lt') ok = x != null && a < b; else if (op === 'lte') ok = x != null && a <= b;
  else if (op === 'is') ok = v === 'null' ? x == null : String(x) === v;
  else if (op === 'in') ok = parte(v.replace(/^\(|\)$/g, '')).map(function(q){ return q.replace(/^"|"$/g, ''); }).indexOf(String(x)) !== -1;
  else if (op === 'like' || op === 'ilike') ok = x != null && new RegExp('^' + v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/[%*]/g, '[\\s\\S]*') + '$', op === 'ilike' ? 'i' : '').test(String(x));
  else if (op === 'cs') ok = v.replace(/[{}]/g, '').split(',').every(function(q){ return (x || []).indexOf(q) !== -1; });
  else ok = true;
  return neg ? !ok : ok;
}
function logica(r, s, y){
  var l = parte(s.replace(/^\(|\)$/g, ''));
  var f = function(q){ var m = /^(and|or)(\(.*\))$/.exec(q); if (m) return logica(r, m[2], m[1] === 'and'); var i = q.indexOf('.'); return cumple(r, q.slice(0, i), q.slice(i + 1)); };
  return y ? l.every(f) : l.some(f);
}
var REL = { stores: { products: ['products', 'store_id', 1] }, orders: { invoices: ['invoices', 'order_id', 1], order_items: ['order_items', 'order_id', 1] },
  product_offers: { products: ['products', 'product_id', 0], stores: ['stores', 'store_id', 0] }, mechanics: { mechanic_specialties: ['mechanic_specialties', 'mechanic_id', 1] } };
var FUERA = { select: 1, order: 1, limit: 1, offset: 1, on_conflict: 1, columns: 1, or: 1, and: 1 };
function filtra(rows, q){
  q.forEach(function(v, k){
    if (k === 'or' || k === 'and') rows = rows.filter(function(r){ return logica(r, v, k === 'and'); });
    else if (!FUERA[k] && k.indexOf('.') < 0) rows = rows.filter(function(r){ return cumple(r, k, v); });
  });
  return rows;
}
function arma(n, r, q){
  var o = copia(r);
  parte(q.get('select') || '*').forEach(function(s){
    var m = /^(\w+)\((.*)\)$/.exec(s.trim()), rel = m && (REL[n] || {})[m[1]]; if (!rel) return;
    if (!rel[2]) { o[m[1]] = copia(uno(rel[0], r[rel[1]])) || null; return; }
    var l = T(rel[0]).filter(function(x){ return x[rel[1]] === r.id; });
    q.forEach(function(v, k){ if (k.indexOf(m[1] + '.') === 0) l = l.filter(function(x){ return cumple(x, k.slice(m[1].length + 1), v); }); });
    o[m[1]] = m[2] === 'count' ? [{ count: l.length }] : copia(l);
  });
  return o;
}
function R(body, st, h){ h = h || {}; h['content-type'] = 'application/json'; return new Response(body === undefined ? null : JSON.stringify(body), { status: st || 200, headers: h }); }
function tabla(n, met, q, h, body, u){
  var pref = h.get('prefer') || '', solo = /pgrst\.object/.test(h.get('accept') || ''), rows, tocadas = [];
  function sale(l, st){
    if (solo) { if (l.length !== 1) return R({ code: 'PGRST116', details: 'The result contains ' + l.length + ' rows', hint: null, message: 'JSON object requested, multiple (or no) rows returned' }, 406); return R(l[0], st); }
    return R(l, st, { 'content-range': (l.length ? '0-' + (l.length - 1) : '*') + '/' + l.length });
  }
  if (n === 'users') return sale(filtra(T('members').map(function(m){ var s = uno('stores', m.id, 'owner_id'); return { id: m.id, nombre: s ? s.name : m.full_name, username: null }; }), q));
  if (met === 'GET' || met === 'HEAD') {
    rows = filtra(T(n).filter(function(r){ return visible(n, r, u); }), q);
    (q.get('order') || '').split(',').filter(Boolean).reverse().forEach(function(o){
      var p = o.split('.'), s = p[1] === 'desc' ? -1 : 1, c = p[0];
      rows = rows.slice().sort(function(a, b){ var x = a[c], y = b[c]; return x === y ? 0 : x == null ? 1 : y == null ? -1 : (typeof x === 'string' ? x.localeCompare(y, 'es') : x - y) * s; });
    });
    var tot = rows.length, off = +(q.get('offset') || 0), lim = q.get('limit');
    rows = rows.slice(off, lim ? off + (+lim) : undefined);
    if (met === 'HEAD') return new Response(null, { status: 200, headers: { 'content-range': '*/' + tot } });
    return sale(rows.map(function(r){ return arma(n, r, q); }));
  }
  if (met === 'POST') {
    var conf = (q.get('on_conflict') || (n === 'site_media' ? 'key' : 'id')).split(','), une = /merge-duplicates/.test(pref);
    [].concat(body || []).forEach(function(x){
      escribe(n, x, u);
      var ya0 = une && T(n).filter(function(r){ return conf.every(function(c){ return r[c] != null && r[c] === x[c]; }); })[0];
      if (ya0) { Object.assign(ya0, x); tocadas.push(ya0); return; }
      var r = Object.assign({ id: nid('r'), created_at: ya() }, x);
      if (n === 'products') {
        var s = uno('stores', r.store_id) || {};
        r = Object.assign({ images: [], origins: [], recommended: false, condition: 'nuevo' }, r, { status: 'pending_review', published_at: null, updated_at: ya() });
        if (s.kind === 'particular' && T(n).filter(function(p){ return p.store_id === s.id; }).length >= 10) falla('Un particular puede tener hasta 10 publicaciones.');
      }
      if (n === 'private_messages') r.read = false;
      if (n === 'unlisted_brands') r.status = 'pending';
      if (n === 'service_requests' || n === 'import_requests') r.status = 'new';
      T(n).push(r); tocadas.push(r);
    });
    graba();
    if (n === 'private_messages') tocadas.forEach(contesta);
    return /return=representation/.test(pref) ? sale(copia(tocadas), 201) : R(undefined, 201);
  }
  rows = filtra(T(n).filter(function(r){ return visible(n, r, u); }), q);
  rows.forEach(function(r){ escribe(n, r, u); });
  if (met === 'PATCH') rows.forEach(function(r){ Object.assign(r, body); });
  if (met === 'DELETE') D.t[n] = T(n).filter(function(r){ return rows.indexOf(r) < 0; });
  graba();
  return /return=representation/.test(pref) ? sale(copia(rows)) : R(undefined, 204);
}

/* ---------- funciones del servidor ---------- */
function pasaFiltro(p, f, sinQ){
  if (p.status !== 'published') return false;
  if (f.origin && p.origins.length && p.origins.indexOf(f.origin) < 0) return false;
  if (f.part_category_id && p.part_category_id !== f.part_category_id) return false;
  if (f.store_id && p.store_id !== f.store_id) return false;
  if (f.brand && llano(p.brand) !== llano(f.brand)) return false;
  if (f.year) { var y = +f.year; if ((p.year_from && y < p.year_from) || (p.year_to && y > p.year_to)) return false; }
  return sinQ || true;
}
function busca(f){
  var base = T('products').filter(function(p){ return pasaFiltro(p, f); }), q = llano(f.q).trim(), loose = false;
  if (q) {
    var tx = function(p){ var c = uno('part_categories', p.part_category_id); return llano([p.name, p.brand, p.part_number, p.model, p.medida, c && c.name].join(' ')); };
    var raiz = function(w){ return w.length > 4 ? w.replace(/(es|s)$/, '') : w; };
    var w = q.split(/\s+/).map(raiz), sinG = q.replace(/[\s-]/g, '');
    var todo = base.filter(function(p){ var t = tx(p); return w.every(function(x){ return t.indexOf(x) >= 0; }) || llano(p.part_number).replace(/[\s-]/g, '').indexOf(sinG) >= 0; });
    if (!todo.length) { var ww = w.filter(function(x){ return x.length > 2; }); todo = base.filter(function(p){ var t = tx(p); return ww.some(function(x){ return t.indexOf(x) >= 0; }); }); loose = todo.length > 0; }
    base = todo;
  }
  base.sort(function(a, b){ return (b.recommended - a.recommended) || (a.created_at < b.created_at ? 1 : -1); });
  return { items: base, loose: loose };
}
var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function codigo(){
  var c; do { c = 'RR-' + Math.floor(Date.now() / 1000).toString(16).toUpperCase().slice(-6) + '-'; for (var i = 0; i < 4; i++) c += ABC[Math.floor(Math.random() * ABC.length)]; } while (uno('invoices', c, 'code'));
  return c;
}
function ordena(items, b, u, oferta){
  b = b || {};
  if (String(b.name || '').trim().length < 3) falla('Escribe nombre y apellido.');
  if (!/^\d{6,9}$/.test(String(b.ci || ''))) falla('Cédula inválida.');
  if (!/^\d{10,15}$/.test(String(b.phone || ''))) falla('WhatsApp inválido.');
  if (!items || !items.length) falla('El carrito está vacío.');
  var grupos = {}, orden = [];
  items.forEach(function(it){
    var p = uno('products', it.product_id), n = parseInt(it.qty, 10);
    if (!p || p.status !== 'published') falla('Un producto ya no está disponible.');
    if (!(n > 0)) falla('Cantidad inválida.');
    if (p.stock < n) falla('De "' + p.name + '" solo quedan ' + p.stock + '.');
    if (!grupos[p.store_id]) { grupos[p.store_id] = []; orden.push(p.store_id); }
    grupos[p.store_id].push([p, n]);
  });
  var out = orden.map(function(sid){
    var o = { id: nid('o'), store_id: sid, buyer_id: u ? u.id : null, guest_name: b.name, guest_ci: b.ci, guest_phone: b.phone, guest_city: b.city, status: 'created', channel: null, total_usd: 0,
      bs_rate: tasa(), access_token: nid('t'), tracking_code: null, delivery_method: null, delivery: null, sim: !!SIM, created_at: ya() };
    var its = grupos[sid].map(function(g){
      var pr = oferta ? Number(oferta.amount_usd) : g[0].price_usd;
      if (!o.sim) { g[0].stock -= g[1]; g[0].updated_at = ya(); }
      o.total_usd = r2(o.total_usd + pr * g[1]);
      return { id: nid('i'), order_id: o.id, product_id: g[0].id, name_snapshot: g[0].name, part_snapshot: g[0].part_number, name: g[0].name, part_number: g[0].part_number, qty: g[1], unit_price_usd: pr };
    });
    var inv = { id: nid('f'), order_id: o.id, code: codigo(), issued_at: ya() }, s = uno('stores', sid);
    T('orders').push(o); T('invoices').push(inv); its.forEach(function(x){ T('order_items').push(x); });
    T('transactions').push({ id: ++D.n, type: 'invoice', order_id: o.id, store_id: sid, amount_usd: o.total_usd, channel: null, created_at: ya() });
    audita('order', inv.code, 'create', u);
    return copia({ order: o, invoice: inv, items: its, store: { name: s.name, whatsapp: s.whatsapp, rif: s.rif } });
  });
  return out;
}
function tasa(){ return (window.DB && window.DB.config && Number(window.DB.config.bs_rate)) || D.t.config.bs_rate; }
function pedido(a, u){
  var o = uno('orders', a.p_order_id); if (!o) falla('orden no existe', 404);
  if (!(a.p_token && a.p_token === o.access_token) && !(u && (u.admin || u.id === o.buyer_id || u.store === o.store_id))) falla('no autorizado', 403);
  return o;
}
var PASOS = ['created', 'pending_payment', 'whatsapp', 'paid', 'packing', 'shipped', 'fulfilled'];
function estado(o, st, guia, u){
  if (PASOS.concat('cancelled', 'closed').indexOf(st) < 0) falla('estado inválido');
  if (st === 'cancelled' && o.status !== 'cancelled' && !o.sim) T('order_items').forEach(function(x){ var p = x.order_id === o.id && uno('products', x.product_id); if (p) p.stock += x.qty; });
  o.status = st; if (st === 'shipped' && guia) o.tracking_code = String(guia).trim();
  if (st === 'paid') T('transactions').push({ id: ++D.n, type: 'payment', order_id: o.id, store_id: o.store_id, amount_usd: o.total_usd, channel: o.channel, created_at: ya() });
  audita('order', (uno('invoices', o.id, 'order_id') || o).code || o.id, st, u);
  return copia(o);
}
function verPedido(code){
  var i = uno('invoices', String(code || '').toUpperCase(), 'code'); if (!i) return null;
  var o = uno('orders', i.order_id), s = uno('stores', o.store_id) || {};
  return copia({ invoice: { code: i.code, issued_at: i.issued_at }, order: { id: o.id, status: o.status, total_usd: o.total_usd, created_at: o.created_at, buyer_name: String(o.guest_name || '').split(' ')[0], phone_tail: String(o.guest_phone || '').slice(-4),
    tracking_code: o.tracking_code, buyer_id: o.buyer_id, delivery_method: o.delivery_method, delivery: o.delivery },
    items: T('order_items').filter(function(x){ return x.order_id === o.id; }), store: { name: s.name, whatsapp: s.whatsapp, rif: s.rif } });
}
/* el QR lleva las piezas (nada personal), así otro teléfono también puede abrir la orden */
function deQR(code){
  var m = /#\/factura\/([^/]+)\/(\d+x\d+(?:-\d+x\d+)*)$/.exec(location.hash || '');
  if (!m || decodeURIComponent(m[1]).toUpperCase() !== String(code).toUpperCase()) return null;
  var its = m[2].split('-').map(function(z){ var a = z.split('x'), c = CAT[+a[0]]; return c && { name: c[3], part_number: c[5], qty: Math.min(+a[1], 99), unit_price_usd: c[6], s: c[1] }; }).filter(Boolean);
  if (!its.length) return null;
  var s = uno('stores', its[0].s === 1 ? ST1 : ST2), seg = parseInt(code.split('-')[1], 16), hoy = Math.floor(Date.now() / 1000), f = (hoy & ~0xffffff) | seg; if (f > hoy) f -= 0x1000000;
  return { invoice: { code: code, issued_at: new Date(f * 1000).toISOString() }, order: { id: 'dm-qr', status: 'pending_payment', total_usd: r2(its.reduce(function(a, i){ return a + i.qty * i.unit_price_usd; }, 0)), created_at: ya(), buyer_name: 'demo', phone_tail: '0000', tracking_code: null, buyer_id: null },
    items: its, store: { name: s.name, whatsapp: s.whatsapp, rif: s.rif } };
}
function prom(l){ return [{ avg_rating: l.length ? Math.round(l.reduce(function(a, r){ return a + r.rating; }, 0) / l.length * 10) / 10 : 0, total: l.length }]; }
function opina(n, a, u, clave){
  exige(u); var o = uno('orders', a.p_order_id);
  if (!o || o.buyer_id !== u.id) falla('Esa orden no es tuya.');
  if (['paid','packing','shipped','fulfilled'].indexOf(o.status) < 0) falla('Solo puedes calificar pedidos pagados.');
  var pid = a.p_product_id || o.store_id;
  D.t[n] = T(n).filter(function(r){ return !(r.order_id === o.id && r[clave] === pid); });
  var r = { id: nid('c'), order_id: o.id, user_id: u.id, rating: Math.max(1, Math.min(5, +a.p_rating || 1)), comment: a.p_comment, created_at: ya() }; r[clave] = pid; T(n).push(r); return r;
}
function oferta(id){ var o = uno('product_offers', id); if (!o) falla('La oferta no existe.', 404); if (['pending','countered','accepted'].indexOf(o.status) >= 0 && o.expires_at < ya()) o.status = 'expired'; return o; }
function en48(){ return new Date(Date.now() + 1728e5).toISOString(); }
var PAGADAS = ['paid','packing','shipped','fulfilled'];
var FN = {
  ensure_member: function(a, u){ return u ? { id: u.id, full_name: u.m.full_name, email: u.m.email, phone: u.m.phone, role: u.m.role, store_id: u.store } : null; },
  public_config: function(){ return D.t.config; },
  search_products: function(a){ var r = busca(a.p_filters || {}), o = a.p_offset || 0; return { items: r.items.slice(o, o + (a.p_limit || 40)), total: r.items.length, loose: r.loose, limit: a.p_limit, offset: o }; },
  facet_counts: function(a){
    var f = a.p_filters || {}, sin = function(k){ var g = Object.assign({}, f); delete g[k]; return busca(g).items; }, po = sin('origin'), pp = sin('part_category_id');
    return { origins: T('categories').map(function(c){ return { id: c.id, name: c.name, origin: c.origin, sort: c.sort, count: po.filter(function(p){ return !p.origins.length || p.origins.indexOf(c.origin) >= 0; }).length }; }),
             parts: T('part_categories').map(function(c){ return { id: c.id, name: c.name, sort: c.sort, count: pp.filter(function(p){ return p.part_category_id === c.id; }).length }; }) };
  },
  create_order: function(a, u){ return ordena(a.p_items, a.p_buyer, u); },
  set_order_channel: function(a, u){ var o = pedido(a, u); if (['created','pending_payment','whatsapp'].indexOf(o.status) >= 0) { o.channel = a.p_channel; o.status = a.p_channel === 'whatsapp' ? 'whatsapp' : 'pending_payment'; } return copia(o); },
  order_payment_info: function(a, u){ var o = pedido(a, u), s = uno('stores', o.store_id);
    return { order_id: o.id, total_usd: o.total_usd, total_bs: r2(o.total_usd * o.bs_rate), methods: T('payment_methods').filter(function(m){ return m.store_id === o.store_id && m.active; }).map(function(m){ return { kind: m.kind, info: m.details.info }; }), store: { name: s.name, whatsapp: s.whatsapp } }; },
  submit_payment_confirmation: function(a, u){ var o = pedido(a, u), c = { id: nid('p'), order_id: o.id, kind: a.p_kind, reference: a.p_reference, amount_bs: a.p_amount_bs, status: 'pending', created_at: ya() }; T('payment_confirmations').push(c); return c; },
  list_payment_confirmations: function(a, u){ var o = uno('orders', a.p_order_id); if (o) duenio(u, o.store_id); return T('payment_confirmations').filter(function(c){ return c.order_id === a.p_order_id; }); },
  set_payment_confirmation_status: function(a, u){ var c = uno('payment_confirmations', a.p_id); if (!c) falla('no existe', 404); duenio(u, uno('orders', c.order_id).store_id); c.status = a.p_status; return c; },
  admin_set_order_status: function(a, u){ var o = uno('orders', a.p_id); if (!o) falla('orden no existe', 404); duenio(u, o.store_id); return estado(o, a.p_status, a.p_tracking, u); },
  find_invoice_public: function(a){ return verPedido(a.p_code) || deQR(a.p_code); },
  set_order_delivery: function(a, u){ var o = pedido(a, u); if (!T('store_delivery_options').some(function(d){ return d.store_id === o.store_id && d.method === a.p_method && d.active; })) falla('Esa tienda no ofrece esa entrega.'); o.delivery_method = a.p_method; o.delivery = a.p_data; return copia({ delivery_method: o.delivery_method, delivery: o.delivery }); },
  report_sale: function(a, u){ var p = uno('products', a.p_product_id); if (!p) falla('producto no existe', 404); duenio(u, p.store_id); if (!(a.p_qty > 0)) falla('cantidad inválida'); if (p.stock < a.p_qty) falla('solo tienes ' + p.stock + ' en stock'); p.stock -= a.p_qty; p.updated_at = ya();
    T('transactions').push({ id: ++D.n, type: 'sale_report', store_id: p.store_id, product_id: p.id, qty: a.p_qty, amount_usd: r2(p.price_usd * a.p_qty), created_at: ya() }); audita('sale_report', p.id, 'report', u); return { product_id: p.id, stock: p.stock }; },
  save_payment_method: function(a, u){ exige(u); if (!u.store) falla('no tienes tienda'); var m = T('payment_methods').filter(function(x){ return x.store_id === u.store && x.kind === a.p_kind; })[0]; if (!m) T('payment_methods').push(m = { id: nid('m'), store_id: u.store, kind: a.p_kind }); m.details = { info: a.p_info }; m.active = !!a.p_info; return m; },
  toggle_favorite: function(a, u){ exige(u); var n = T('favorites').length; D.t.favorites = T('favorites').filter(function(f){ return !(f.user_id === u.id && f.product_id === a.p_product_id); }); if (D.t.favorites.length < n) return false; D.t.favorites.push({ user_id: u.id, product_id: a.p_product_id }); return true; },
  admin_kpis: function(a, u){ jefe(u); var o = T('orders').filter(function(x){ return x.status !== 'cancelled'; }), s = function(l){ return r2(l.reduce(function(m, x){ return m + x.total_usd; }, 0)); }, g = s(o), c = function(n, f){ return T(n).filter(f).length; };
    return { gmv: g, cobrado: s(o.filter(function(x){ return PAGADAS.indexOf(x.status) >= 0; })), comision: r2(g * D.t.config.commission_pct / 100), ordenes: o.length, ticket: o.length ? r2(g / o.length) : 0, unidades: T('order_items').reduce(function(m, x){ return m + x.qty; }, 0),
      productos: c('products', function(p){ return p.status === 'published'; }), pend_productos: c('products', function(p){ return p.status === 'pending_review'; }), tiendas: c('stores', function(x){ return x.status === 'approved' || x.status === 'licensed'; }), pend_tiendas: c('stores', function(x){ return x.status === 'pending'; }),
      pend_marcas: c('unlisted_brands', function(b){ return b.status === 'pending'; }), pend_servicios: c('service_requests', function(b){ return b.status === 'new'; }), pend_import: c('import_requests', function(b){ return b.status === 'new'; }), sin_stock: c('products', function(p){ return p.status === 'published' && !p.stock; }), favoritos: T('favorites').length }; },
  admin_set_product_status: function(a, u){ jefe(u); var p = uno('products', a.p_id); if (!p) falla('producto no existe', 404); p.status = a.p_status; if (a.p_status === 'published' && !p.published_at) p.published_at = ya(); p.updated_at = ya(); audita('product', p.id, a.p_status, u); return copia(p); },
  admin_set_product_fields: function(a, u){ jefe(u); var p = uno('products', a.p_id); if (!p) falla('producto no existe', 404); Object.assign(p, a.p_fields, { updated_at: ya() }); audita('product', p.id, 'update', u); return copia(p); },
  admin_set_store_status: function(a, u){ jefe(u); var s = uno('stores', a.p_id); s.status = a.p_status; audita('store', s.id, a.p_status, u); return copia(s); },
  admin_set_store_verified: function(a, u){ jefe(u); var s = uno('stores', a.p_id); s.verified = a.p_value; audita('store', s.id, 'verified=' + a.p_value, u); return copia(s); },
  admin_resolve_unlisted_brand: function(a, u){ jefe(u); var b = uno('unlisted_brands', a.p_id); b.status = a.p_approve ? 'approved' : 'rejected'; if (a.p_approve && !uno('brands', b.name, 'name')) T('brands').push({ id: nid('b'), name: b.name, category: b.category || 'accesorios', kind: 'part', oficial: false, active: true }); return copia(b); },
  admin_ledger: function(a, u){ jefe(u); var pc = D.t.config.commission_pct; return T('stores').map(function(s){ var o = T('orders').filter(function(x){ return x.store_id === s.id; }), b = o.reduce(function(m, x){ return m + x.total_usd; }, 0); return { store_id: s.id, store_name: s.name, ordenes: o.length, bruto: r2(b), cobrado: r2(o.reduce(function(m, x){ return m + (PAGADAS.indexOf(x.status) >= 0 ? x.total_usd : 0); }, 0)), comision: r2(b * pc / 100), neto_tienda: r2(b * (100 - pc) / 100) }; }).filter(function(x){ return x.ordenes; }); },
  admin_export_orders: function(a, u){ jefe(u); return T('order_items').map(function(i){ var o = uno('orders', i.order_id), s = uno('stores', o.store_id) || {}; return { codigo: uno('invoices', o.id, 'order_id').code, fecha: o.created_at, estado: o.status, canal: o.channel || '', tienda: s.name, rif: s.rif || '', cliente: o.guest_name, cedula: o.guest_ci, telefono: o.guest_phone, ciudad: o.guest_city, producto: i.name, numero_parte: i.part_number || '', cantidad: i.qty, precio_unit_usd: i.unit_price_usd, total_usd: r2(i.qty * i.unit_price_usd), tasa_bs: o.bs_rate }; }); },
  admin_set_config: function(a, u){ jefe(u); Object.assign(D.t.config, a.p_patch); audita('config', 'app', 'update', u); return D.t.config; },
  admin_grant_role: function(a, u){ jefe(u); var m = uno('members', String(a.p_email).toLowerCase().trim(), 'email'); if (!m) falla('ese correo no tiene cuenta en la demo'); m.role = a.p_role; return { user_id: m.id, role: m.role }; },
  product_rating_summary: function(a){ return prom(T('product_reviews').filter(function(r){ return r.product_id === a.p_product_id; })); },
  store_rating_summary: function(a){ return prom(T('store_reviews').filter(function(r){ return r.store_id === a.p_store_id; })); },
  submit_product_review: function(a, u){ return opina('product_reviews', a, u, 'product_id'); },
  submit_store_review: function(a, u){ return opina('store_reviews', a, u, 'store_id'); },
  live_stats: function(){ var p = T('products').filter(function(x){ return x.status === 'published' && x.stock > 0; }), h = new Date(Date.now() - 6048e5).toISOString(), v = {}; p.forEach(function(x){ v[x.store_id] = 1; }); return { products: p.length, new_7d: p.filter(function(x){ return x.created_at > h; }).length, sellers: Object.keys(v).length, paid_30d: 0 }; },
  top_searches: function(){ var c = {}; T('search_log').forEach(function(s){ if (s.results > 0) c[llano(s.q)] = (c[llano(s.q)] || 0) + 1; }); return PRUEBA ? Object.keys(c).map(function(q){ return { q: q, n: c[q] }; }).sort(function(a, b){ return b.n - a.n; }).slice(0, 8) : []; },
  search_misses: function(a, u){ jefe(u); var c = {}; T('search_log').forEach(function(s){ if (!s.results) { var k = llano(s.q); c[k] = c[k] || { q: s.q, n: 0 }; c[k].n++; c[k].last_at = s.created_at; } }); return Object.keys(c).map(function(k){ return c[k]; }); },
  product_activity: function(a){ var p = uno('products', a.p_product_id); return p && { sold_30d: T('order_items').filter(function(i){ var o = i.product_id === p.id && uno('orders', i.order_id); return o && !o.sim && PAGADAS.indexOf(o.status) >= 0; }).reduce(function(m, i){ return m + i.qty; }, 0), published_at: p.published_at, updated_at: p.updated_at,
    open_offers: T('product_offers').filter(function(o){ return o.product_id === p.id && ['pending','countered'].indexOf(o.status) >= 0; }).length }; },
  my_kyc_status: function(a, u){ exige(u); var k = uno('kyc', u.id, 'user_id'); return k ? { verified: k.verified, estado: k.estado } : { verified: false, estado: null }; },
  submit_kyc: function(a, u){ exige(u); D.t.kyc = T('kyc').filter(function(k){ return k.user_id !== u.id; }); D.t.kyc.push({ user_id: u.id, verified: true, estado: 'aprobada' }); /* las fotos no se guardan */
    var s = uno('stores', u.id, 'owner_id'); if (s && s.kind === 'particular' && s.status === 'pending') s.status = 'approved'; return { verified: true, estado: 'aprobada' }; },
  refresh_my_seller: function(a, u){ return { store: copia(uno('stores', exige(u).id, 'owner_id')) || null, kyc: FN.my_kyc_status(a, u) }; },
  create_my_seller: function(a, u){ exige(u); if (uno('stores', u.id, 'owner_id')) falla('Ya tienes un perfil de vendedor.'); if (String(a.p_name || '').trim().length < 2) falla('Nombre inválido.');
    var s = { id: nid('s'), owner_id: u.id, name: a.p_name.trim(), kind: a.p_kind || 'tienda', city: a.p_city || null, whatsapp: String(a.p_whatsapp || '').replace(/\D/g, ''), rif: a.p_rif || null, status: 'pending', verified: false, logo_url: null, created_at: ya() }; T('stores').push(s); if (u.m.role === 'buyer') u.m.role = 'seller'; audita('store', s.id, 'create', u); return copia(s); },
  create_my_store: function(a, u){ return FN.create_my_seller(a, u); },
  make_offer: function(a, u){ exige(u); var p = uno('products', a.p_product_id), m = r2(a.p_amount); if (!p || p.status !== 'published') falla('Ese repuesto ya no está disponible.'); if (u.store === p.store_id) falla('Ese repuesto es tuyo.');
    if (m < r2(p.price_usd * .7)) falla('La oferta mínima es el 70% del precio.'); if (m >= p.price_usd) falla('Si ofreces el precio publicado, cómpralo directo.'); if (a.p_qty > p.stock) falla('Solo hay ' + p.stock + ' disponibles.');
    if (T('product_offers').some(function(o){ return o.buyer_id === u.id && o.product_id === p.id && ['pending','countered','accepted'].indexOf(oferta(o.id).status) >= 0; })) falla('Ya tienes una oferta abierta por este repuesto.');
    var o = { id: nid('of'), product_id: p.id, store_id: p.store_id, buyer_id: u.id, amount_usd: m, qty: a.p_qty || 1, counter_usd: null, message: a.p_message, status: 'pending', expires_at: en48(), created_at: ya() }; T('product_offers').push(o); return copia(o); },
  respond_offer: function(a, u){ var o = oferta(a.p_offer_id), p = uno('products', o.product_id); duenio(u, o.store_id); if (o.status !== 'pending') falla('Esa oferta ya no está pendiente.');
    if (a.p_action === 'counter') { if (!(a.p_counter > o.amount_usd && a.p_counter < p.price_usd)) falla('La contraoferta va entre la oferta y el precio publicado.'); o.counter_usd = r2(a.p_counter); }
    o.status = { accept: 'accepted', reject: 'rejected', counter: 'countered' }[a.p_action] || falla('acción inválida'); o.expires_at = en48(); return copia(o); },
  buyer_offer_action: function(a, u){ var o = oferta(a.p_offer_id); if (exige(u).id !== o.buyer_id) falla('no autorizado', 403);
    if (a.p_action === 'cancel') { if (o.status !== 'pending') falla('Esa oferta ya no está pendiente.'); o.status = 'cancelled'; }
    else { if (o.status !== 'countered') falla('No hay contraoferta activa.'); if (a.p_action === 'accept_counter') { o.amount_usd = o.counter_usd; o.status = 'accepted'; o.expires_at = en48(); } else o.status = 'rejected'; } return copia(o); },
  create_order_from_offer: function(a, u){ var o = oferta(a.p_offer_id); if (exige(u).id !== o.buyer_id) falla('no autorizado', 403); if (o.status !== 'accepted') falla('Esa oferta no está aceptada o venció.'); var r = ordena([{ product_id: o.product_id, qty: o.qty }], a.p_buyer, u, o); o.status = 'converted'; return r; },
  create_solicitud_rta: function(){ falla('En la demo las solicitudes no se guardan. Escríbenos por WhatsApp y te atendemos.'); },
  my_mechanic_profile: function(){ return null; }
};

/* la tienda demo contesta sola, y lo dice */
function contesta(m){
  var s = uno('stores', m.receiver_id, 'owner_id'); if (!s || uno('stores', m.sender_id, 'owner_id')) return;
  setTimeout(function(){
    lee(); var p = uno('products', m.source_id);
    var r = { id: nid('r'), sender_id: m.receiver_id, receiver_id: m.sender_id, source_id: m.source_id, source_type: 'repuesto', source_title: m.source_title, read: false, created_at: ya(),
      text: '¡Hola! ' + (p && p.stock > 0 ? 'Sí, está disponible: ' + p.stock + (p.stock === 1 ? ' unidad.' : ' unidades.') : 'Ahora mismo está agotado.') + ' (Respuesta automática de la demo.)' };
    T('private_messages').push(r); graba(); avisa('INSERT', 'private_messages', r);
  }, 2200);
}

/* ---------- tiempo real local ---------- */
var CAN = [];
function avisa(ev, tab, nuevo){ CAN.forEach(function(c){ if (c.vivo) c.h.forEach(function(h){ var f = /^(\w+)=eq\.(.*)$/.exec(h.f.filter || ''); if (h.f.event === ev && h.f.table === tab && (!f || String(nuevo[f[1]]) === f[2])) h.cb({ new: sirve(copia(nuevo)) }); }); }); }
window.addEventListener('storage', function(e){
  if (e.key !== K || !D || !e.newValue) return;
  var a = D; lee();
  T('private_messages').forEach(function(m){ if (!a.t.private_messages.some(function(x){ return x.id === m.id; })) avisa('INSERT', 'private_messages', m); });
  T('products').forEach(function(p){ var x = a.t.products.filter(function(y){ return y.id === p.id; })[0]; if (x && (x.stock !== p.stock || x.price_usd !== p.price_usd || x.status !== p.status)) avisa('UPDATE', 'products', p); });
});

/* ---------- la puerta: todo lo que la página le pide a Supabase entra aquí ---------- */
var FOTOS = {};
function achica(blob){ return new Promise(function(ok, no){
  var fr = new FileReader(), i = new Image(); fr.onerror = function(){ no(new Error('No pudimos leer la foto.')); }; fr.onload = function(){ i.src = fr.result; }; fr.readAsDataURL(blob); i.onerror = function(){ no(new Error('Esa foto no se pudo abrir.')); };
  i.onload = function(){ var k = Math.min(1, 640 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); var x = c.getContext('2d'); x.fillStyle = '#f3f3f1'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .78)); }; }); }
function cambiaFotos(o){ return JSON.parse(JSON.stringify(o), function(k, v){ if (typeof v === 'string' && nombre(v)) return F + nombre(v) + '.webp'; var m = typeof v === 'string' && /\/object\/public\/(.+?)(\?|$)/.exec(v); return m && FOTOS[decodeURIComponent(m[1])] || v; }); }
var red = window.fetch.bind(window);
async function puerta(entra, ini){
  var q = new Request(entra, ini), u = new URL(q.url);
  if (!/\.supabase\.co$/.test(u.hostname)) return red(entra, ini);
  await sabe; lee();
  var h = q.headers, met = q.method, yo = quien(h), r = u.pathname, cuerpo = null, m;
  try {
    if (r.indexOf('/auth/v1/') === 0) {
      if (r === '/auth/v1/user' && yo) return R(usuario(yo.m));
      if (r === '/auth/v1/logout') return R(undefined, 204);
      cuerpo = met === 'POST' ? await q.json().catch(function(){ return {}; }) : {};
      m = /^demo-(.+)$/.exec(cuerpo.refresh_token || ''); m = m && uno('members', m[1]);
      if (m) return R(sesion(m));
      if (r === '/auth/v1/signup' && PRUEBA) { /* la contraseña no se lee ni se guarda */
        var em = String(cuerpo.email || '').toLowerCase(), dt = cuerpo.data || {}; if (uno('members', em, 'email')) falla('Ese correo ya tiene cuenta en la demo.');
        m = { id: nid('u'), full_name: dt.full_name || 'Cliente', email: em, phone: dt.phone || null, role: 'buyer', created_at: ya() }; m.user_id = m.id; T('members').push(m); graba(); return R(sesion(m));
      }
      return R({ code: 400, msg: 'El inicio de sesión está en pausa mientras Karrera Repuestos corre en modo demo. Puedes comprar sin cuenta.' }, 400);
    }
    if (r.indexOf('/storage/v1/object/') === 0) {
      exige(yo); m = decodeURIComponent(r.slice('/storage/v1/object/'.length)); var b = await q.blob(), fd = null;
      if (/multipart/.test(h.get('content-type') || '')) { fd = await new Response(b, { headers: { 'content-type': h.get('content-type') } }).formData(); fd.forEach(function(v){ if (v instanceof Blob) b = v; }); }
      FOTOS[m] = await achica(b); return R({ Key: m, Id: m, path: m });
    }
    if (r.indexOf('/rest/v1/') !== 0) return R({});
    if (met !== 'GET' && met !== 'HEAD' && met !== 'DELETE') { cuerpo = await q.text(); cuerpo = cuerpo ? cambiaFotos(JSON.parse(cuerpo)) : null; lee(); }
    m = r.slice(9);
    if (m.indexOf('rpc/') === 0) {
      var f = FN[m.slice(4)], s = f ? f(cuerpo || {}, yo) : [];
      if (!/^(search_products|facet_counts|public_config|live_stats|top_searches|product_activity|find_invoice_public|ensure_member)$/.test(m.slice(4))) graba();
      return R(sirve(copia(s === undefined ? null : s)));
    }
    var rs = tabla(m, met, u.searchParams, h, cuerpo, yo);
    if (!rs.body || !/^(products|product_offers)$/.test(m)) return rs;
    return R(sirve(await rs.json()), rs.status, rs.headers.has('content-range') ? { 'content-range': rs.headers.get('content-range') } : {});
  } catch (e) {
    if (!e.st) console.error('[demo]', e);
    return R({ code: e.c || 'XX000', message: e.st ? e.message : 'Algo falló en la demo. Recarga la página.', details: null, hint: null }, e.st || 500);
  }
}

/* ---------- lo que se ve ---------- */
var SIM = null;
var CSS = '.dm-tag{position:absolute;right:8px;bottom:8px;z-index:1;padding:4px 8px;border-radius:6px;background:rgba(255,255,255,.92);color:#000;font-size:11px;font-weight:700;letter-spacing:-.01em;line-height:1.2}' +
'.dm-sim{margin:14px 0 0;padding:16px;border-radius:12px;background:var(--soft,#f3f3f1);display:grid;gap:10px}' +
'.dm-sim button{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:52px;border-radius:8px;background:#fff;color:#000;font-weight:700;font-size:16px;letter-spacing:-.025em;box-shadow:inset 0 0 0 1.5px #000;transition:background .2s,color .2s}' +
'.dm-sim button svg{width:13px;height:13px}.dm-sim button:active{background:#000;color:#fff}@media(hover:hover){.dm-sim button:hover{background:#000;color:#fff}}' +
'.dm-sim p{margin:0;font-size:13.5px;line-height:1.4;color:#5d5f62}.dm-sim b{color:#000}' +
'.dm-velo{position:fixed;inset:0;z-index:2147483000;cursor:default;touch-action:none}' +
'.dm-bar{position:fixed;z-index:2147483002;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(520px,calc(100vw - 20px));padding:12px 12px 14px 16px;border-radius:14px;background:#000;color:#fff;display:flex;align-items:center;gap:12px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.28)}' +
'.dm-bar div{flex:1;min-width:0}.dm-bar small{display:block;font-size:12px;color:#a9abad;font-variant-numeric:tabular-nums}.dm-bar b{display:block;font-size:15.5px;font-weight:600;letter-spacing:-.02em;line-height:1.25}' +
'.dm-bar button{flex:none;min-height:40px;padding:0 13px;border-radius:8px;background:#232425;color:#fff;font-size:13.5px;font-weight:600}.dm-bar button:focus-visible{outline:2px solid #fff;outline-offset:-3px}' +
'.dm-bar i{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#37A4FE;transform-origin:0 50%;transform:scaleX(0);transition:transform .5s cubic-bezier(.22,.8,.2,1)}' +
'.dm-dedo{position:fixed;z-index:2147483001;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(0,0,0,.2);box-shadow:inset 0 0 0 2px rgba(255,255,255,.95),0 0 0 1px rgba(0,0,0,.28);pointer-events:none;opacity:0;transition:transform .5s cubic-bezier(.3,.7,.2,1),opacity .3s,background .15s}.dm-dedo.on{opacity:1}.dm-dedo.toca{background:rgba(0,0,0,.5)}' +
'.dm-aqui{outline:2px solid #000!important;outline-offset:2px}' +
'.otrack.dm-viva .ot-line,.otrack.dm-viva .ot-dot{transition:background .5s,color .5s,box-shadow .5s}' +
'.dm-guia{animation:dmg .5s both}@keyframes dmg{from{opacity:0;transform:translateY(6px)}}' +
'.dm-pill{position:fixed;z-index:60;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:22px;background:#000;color:#fff;font-size:13.5px;font-weight:600;letter-spacing:-.01em;box-shadow:0 6px 20px rgba(0,0,0,.22)}.dm-pill span{color:#a9abad}' +
'.dm-cta{display:flex;width:100%;align-items:center;justify-content:space-between;gap:14px;text-align:left;padding:14px 16px;margin:0 0 8px;border-radius:10px;background:var(--soft,#f3f3f1);color:#000}.dm-cta b{display:block;font-size:16px;letter-spacing:-.02em}.dm-cta small{display:block;font-size:13px;color:#5d5f62}.dm-cta.on{box-shadow:inset 0 0 0 1.5px #000}.dm-cta i{font-style:normal;font-size:13px;font-weight:600}' +
'.dm-cods{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}.dm-cods button{min-height:40px;padding:0 12px;border-radius:8px;background:var(--soft,#f3f3f1);font-size:13px;font-weight:600}' +
'.dm-nota{margin:0 0 14px;padding:12px 14px;border-radius:10px;background:var(--soft,#f3f3f1);font-size:13.5px;line-height:1.4;color:#3c3e41}' +
'@media(prefers-reduced-motion:reduce){.dm-dedo{display:none}.dm-bar i,.otrack.dm-viva .ot-line,.otrack.dm-viva .ot-dot{transition:none}.dm-guia{animation:none}}@media print{.dm-pill,.dm-bar,.dm-dedo{display:none}}';

function ui(){
  var w = window, $ = w.$, esc = w.esc;
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  sb.channel = function(n){ var c = { n: n, h: [], vivo: false, on: function(t, f, cb){ c.h.push({ f: f, cb: cb }); return c; }, subscribe: function(){ c.vivo = true; CAN.push(c); return c; }, unsubscribe: function(){ c.vivo = false; } }; return c; };
  sb.removeChannel = function(c){ CAN = CAN.filter(function(x){ return x !== c; }); if (c) c.vivo = false; return Promise.resolve('ok'); };

  /* por adelantado: miniaturas y logos en cuanto la página está quieta, y la foto grande apenas el dedo o el mouse toca la tarjeta */
  var con = navigator.connection || {}, ahorra = con.saveData || /2g/.test(con.effectiveType || '');
  function adelanta(){ fetch('/repuestos/media/entrega.svg', { priority: 'low' }).catch(function(){}); sabe.then(function(){ if (AVIF) Object.keys(FM).forEach(function(n){ trae(foto(F + n + '.webp', 'm')); }); }); }
  function quieta(){ if (!ahorra) (w.requestIdleCallback || setTimeout)(adelanta, w.requestIdleCallback ? { timeout: 1200 } : 200); }
  if (document.readyState === 'complete') quieta(); else w.addEventListener('load', quieta);
  ['pointerover', 'touchstart', 'focusin'].forEach(function(e){ document.addEventListener(e, function(v){
    var c = !ahorra && v.target.closest && v.target.closest('[data-pid]'), i = c && c.querySelector('.ph img'), u = i && i.getAttribute('src'); if (u && nombre(u) && AVIF) trae(foto(u, 'g'), 'high'); }, { passive: true }); });

  /* si una simulación se cortó a la mitad, el carrito vuelve */
  var guardado = LS.get(KC); if (guardado != null) { LS.set('rr_cart_v1', guardado); LS.del(KC); }

  var card = w.productCard;
  w.productCard = function(p){ return card(p).replace('<span class="bd">', '<span class="bd" data-demo>').replace(/(<span class="ph">[\s\S]*?)(<\/span><span class="bd" data-demo>)/, '$1<span class="dm-tag">Demo</span>$2')
    .replace(/<img src="([^"]+)" alt="" loading="lazy">/, function(x, u){ var n = nombre(u); return n ? '<img src="' + u + '" alt="" width="640" height="640" decoding="async" style="background:url(data:image/webp;base64,' + FM[n][2] + ') center/cover">' : x; }); };

  var pinta = w.paintPDP;
  w.paintPDP = function(p, s){
    pinta(p, s);
    /* la miniatura ya está en memoria y sale al instante; la grande la reemplaza apenas baja */
    var hero = $('#pdpHero > img'), sube = function(){ var u = hero.getAttribute('src'), g = foto(u, 'g'); if (g !== u) trae(g, 'high').then(function(){ if (hero.getAttribute('src') === u) hero.src = g; }); };
    if (hero) { sube(); w.$$('#pdpHero [data-kimg]').forEach(function(b){ b.addEventListener('click', function(){ setTimeout(sube, 0); }); }); (p.images || []).slice(1).forEach(function(u){ trae(foto(u, 'g')); }); }
    var k = $('#pdpBody .kbuy'); if (!k) return;
    k = k.nextElementSibling && k.nextElementSibling.classList.contains('kst') ? k.nextElementSibling : k;
    k.insertAdjacentHTML('afterend', '<div class="dm-sim">' + (p.stock > 0 ? '<button type="button" id="dmSim"><svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2 .8v10.4L11 6z"/></svg>Simular compra</button>' : '') +
      '<p><b>Publicación demo.</b> No se cobra ni se envía nada.' + (p.stock > 0 ? ' Mira cómo compra un cliente, desde la orden hasta el rastreo.' : '') + '</p></div>');
    if ($('#dmSim')) $('#dmSim').onclick = function(){ simula(p); };
  };

  /* QR y enlaces de la orden abren aquí mismo, también en otro teléfono */
  w.facturaURL = function(code){
    lee(); var i = uno('invoices', code, 'code'), l = i ? T('order_items').filter(function(x){ return x.order_id === i.order_id; }).map(function(x){ return [CAT.findIndex(function(c){ return 'dm-' + c[0] === x.product_id; }), x.qty]; }) : [];
    return location.origin + location.pathname + '#/factura/' + encodeURIComponent(code) + (l.length && l.every(function(x){ return x[0] >= 0; }) ? '/' + l.map(function(x){ return x.join('x'); }).join('-') : '');
  };

  /* seguir pedido: los códigos de este equipo a la mano, y un botón para verlo avanzar */
  var sigue = w.SHEETS.track;
  w.SHEETS.track = function(){
    sigue(); lee(); var l = T('invoices').slice(-3).reverse(); if (!l.length) return;
    $('#tk_go').insertAdjacentHTML('beforebegin', '<div class="dm-cods">' + l.map(function(i){ return '<button type="button" data-dmc="' + esc(i.code) + '">' + esc(i.code) + '</button>'; }).join('') + '</div>');
    w.$$('[data-dmc]').forEach(function(b){ b.onclick = function(){ $('#tk_code').value = b.dataset.dmc; $('#tk_go').click(); }; });
  };
  var busca1 = w.trackOrderByCode;
  w.trackOrderByCode = function(code, no){
    return busca1(code, no).then(function(){
      lee(); var i = uno('invoices', String(code).toUpperCase(), 'code'), o = i && uno('orders', i.order_id), c = $('#sheetBody > [data-close]');
      if (SIM || !o || !c || !$('#sheetBody .otrack') || o.status === 'fulfilled' || o.status === 'cancelled') return;
      c.insertAdjacentHTML('beforebegin', '<button class="secondary" id="dmVer">Ver avanzar el pedido (demo)</button>');
      $('#dmVer').onclick = function(){ this.remove(); avanza(i.code, espera, function(){ return $('#sheet').classList.contains('on') && $('#sheetBody .otrack'); }).catch(function(){}); };
    });
  };

  /* entrar */
  var entra = w.SHEETS.login, crea = w.SHEETS.signup;
  w.SHEETS.login = function(){ entra(); $('#sheetBody h2').insertAdjacentHTML('afterend', PRUEBA ? cuentas() : '<p class="dm-nota">Karrera Repuestos está en modo demo y el inicio de sesión vuelve cuando termine. Puedes comprar sin cuenta.</p>'); };
  w.SHEETS.signup = function(){ crea(); $('#sheetBody h2').insertAdjacentHTML('afterend', '<p class="dm-nota">' + (PRUEBA ? 'Modo prueba: la cuenta queda solo en este equipo. Usa datos inventados.' : 'Karrera Repuestos está en modo demo y el registro vuelve cuando termine.') + '</p>'); };
  function cuentas(){
    var yo = w.STATE.session && w.STATE.session.id;
    return '<div style="margin:0 0 18px">' + CUENTAS.map(function(c){ return '<button type="button" class="dm-cta' + (yo === c[0] ? ' on' : '') + '" data-dmu="' + c[0] + '"><span><b>' + c[1] + '</b><small>' + c[4] + '</small></span><i>' + (yo === c[0] ? 'Dentro' : 'Entrar') + '</i></button>'; }).join('') + '</div>';
  }
  function entrar(id){
    lee(); var m = uno('members', id); if (!m) return;
    if (w.stopMessaging) { w.stopMessaging(); w.MK.kyc = null; }
    sb.auth.setSession(sesion(m)).then(function(){ return w.AUTH.hydrate(); }).then(function(){
      w.closeSheet(); w.renderAccount(); w.syncFavorites(); w.startMessaging(); pill(); w.toast('Entraste como ' + m.full_name);
      if (m.role === 'admin') { if (location.hash === '#/admin') w.renderAdmin(); else location.hash = '#/admin'; }
      else if (m.role === 'seller') w.SHEETS.storepanel(); else if (location.hash === '#/admin') location.hash = '#/';
    });
  }
  w.SHEETS.demo = function(){
    w.openSheet('<h2>Modo prueba</h2><p class="lead">Cambia de cuenta para ver cada lado. Todo queda en este equipo.</p>' + cuentas() +
      '<button class="secondary" id="dmFuera">Seguir sin cuenta</button><button class="secondary" id="dmCero">Reiniciar la demo</button><button class="secondary" id="dmSale">Salir del modo prueba</button>');
    $('#dmFuera').onclick = function(){ w.AUTH.signOut().then(function(){ w.stopMessaging(); w.MK.kyc = null; w.closeSheet(); w.renderAccount(); w.syncFavorites(); pill(); if (location.hash === '#/admin') location.hash = '#/'; }); };
    $('#dmCero').onclick = function(){ [K, KA, KC, 'rr_cart_v1'].forEach(LS.del); location.reload(); };
    $('#dmSale').onclick = function(){ location.href = location.pathname + '?demo=0'; };
  };
  document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-dmu],.dm-pill'); if (!t) return; if (t.dataset.dmu) entrar(t.dataset.dmu); else w.SHEETS.demo(); });
  function pill(){
    var p = document.querySelector('.dm-pill'); if (!PRUEBA) return;
    if (!p) { p = document.createElement('button'); p.type = 'button'; p.className = 'dm-pill'; document.body.appendChild(p); }
    p.innerHTML = '<span>Prueba</span>' + esc(w.STATE.session ? w.STATE.session.full_name : 'Sin cuenta');
  }
  var cta = w.renderAccount; w.renderAccount = function(){ cta(); pill(); }; pill();
  if (qs.get('demo') === '0') history.replaceState(null, '', location.pathname + location.hash);
}

/* ---------- simulación: maneja la compra de verdad, paso por paso ---------- */
var QUIETO = matchMedia('(prefers-reduced-motion:reduce)');
function espera(ms){ return new Promise(function(ok, no){
  var s = SIM, q = ms; (function t(){ if (s && s.fin) return no('fin'); if (!s || !s.pausa) q -= 50; if (q <= 0) return ok(); setTimeout(t, 50); })(); }); }
function pintaEstado(o){
  var w = window, t = w.$('#sheetBody .otrack'); if (!t) return;
  if (!t.classList.contains('dm-viva')) { t.classList.add('dm-viva'); void t.offsetWidth; }
  var c = w.otIndex(o.status);
  [].forEach.call(t.children, function(x, i){ x.className = 'ot-step ' + (i < c ? 'done' : i === c ? 'now' : ''); x.querySelector('.ot-dot').innerHTML = i < c || o.status === 'fulfilled' ? '&#10003;' : i + 1; });
  var l = t.nextElementSibling; l.innerHTML = 'Estado: <b>' + w.esc(w.ORDER_STATUS_LABEL[o.status]) + '</b>';
  if (o.tracking_code && !w.$('#sheetBody .dm-guia')) l.insertAdjacentHTML('afterend', '<p class="lead dm-guia" style="margin-top:-8px">Número de guía: <b class="mono">' + w.esc(o.tracking_code) + '</b></p>');
}
async function avanza(code, esp, sigue, dice){
  var hitos = [['paid', 'La tienda confirma el pago.'], ['packing', 'Embala la pieza.'], ['shipped', 'La despacha y carga el número de guía.'], ['fulfilled', 'El cliente la recibe. Pedido entregado.']];
  for (var i = 0; i < 4; i++) {
    lee(); var inv = uno('invoices', code, 'code'), o = uno('orders', inv.order_id);
    if (PASOS.indexOf(o.status) >= PASOS.indexOf(hitos[i][0])) continue;
    if (dice) dice(i, hitos[i][1]); await esp(dice ? 700 : 900);
    if (!sigue()) return; lee(); o = uno('orders', inv.order_id);
    estado(o, hitos[i][0], hitos[i][0] === 'shipped' && !o.tracking_code ? 'DEMO-' + String(Date.now()).slice(-8) : null); graba(); pintaEstado(o);
    await esp(dice ? 1900 : 1100);
  }
}
async function simula(p){
  if (SIM) return;
  var w = window, $ = w.$, S = SIM = { fin: false, pausa: false }, con = !!w.STATE.session, tot = con ? 8 : 9, n = 0, code = null, foco = document.activeElement, ini = Date.now();
  LS.set(KC, JSON.stringify(w.STATE.cart)); var carro = copia(w.STATE.cart);
  var velo = document.createElement('div'), bar = document.createElement('section'), dedo = document.createElement('div');
  velo.className = 'dm-velo'; dedo.className = 'dm-dedo'; bar.className = 'dm-bar'; bar.setAttribute('aria-label', 'Simulación de compra');
  bar.innerHTML = '<div aria-live="polite"><small></small><b></b></div><button type="button" data-a="p">Pausar</button><button type="button" data-a="x">Salir</button><i></i>';
  document.body.append(velo, dedo, bar);
  var bp = bar.querySelector('[data-a=p]');
  function pausa(){ S.pausa = !S.pausa; bp.textContent = S.pausa ? 'Seguir' : 'Pausar'; }
  function salir(){ S.fin = true; }
  function tecla(e){ if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); salir(); } }
  bp.onclick = velo.onclick = pausa; bar.querySelector('[data-a=x]').onclick = salir;
  document.addEventListener('keydown', tecla, true); window.addEventListener('hashchange', salir);
  bp.focus({ preventScroll: true });
  function dice(t){ n++; bar.querySelector('small').textContent = n + ' de ' + tot; bar.querySelector('b').textContent = t; bar.querySelector('i').style.transform = 'scaleX(' + n / tot + ')'; }
  async function el(s, ms){ for (var t = 0; t < (ms || 7000); t += 100) { var e = $(s); if (e && e.offsetParent !== null && !e.disabled) return e; await espera(100); } throw new Error('no apareció ' + s); }
  async function apunta(e){
    var r = e.getBoundingClientRect(), hoja = $('#sheet'), top = bar.getBoundingClientRect().bottom + 12;
    if (r.top < top || r.bottom > innerHeight - 12) { e.scrollIntoView({ block: 'center', behavior: QUIETO.matches ? 'auto' : 'smooth' }); await espera(QUIETO.matches ? 60 : 520); r = e.getBoundingClientRect(); }
    dedo.style.transform = 'translate(' + (r.left + Math.min(r.width / 2, r.width - 24)) + 'px,' + (r.top + r.height / 2) + 'px)'; dedo.classList.add('on'); await espera(560);
  }
  async function toca(s){ var e = typeof s === 'string' ? await el(s) : s; await apunta(e); dedo.classList.add('toca'); await espera(190); dedo.classList.remove('toca'); if (S.fin) throw 'fin'; e.click(); await espera(260); }
  async function pon(s, v){
    var e = await el(s); await apunta(e); e.classList.add('dm-aqui');
    if (e.tagName === 'SELECT' || QUIETO.matches) e.value = v;
    else { e.value = ''; for (var i = 1; i <= v.length; i++) { e.value = v.slice(0, i); await espera(50); } }
    e.dispatchEvent(new Event('input', { bubbles: true })); await espera(160); e.classList.remove('dm-aqui');
  }
  var bien = false, motivo = null;
  try {
    dice('El cliente toca comprar ahora.'); await espera(700); await toca('#btnBuy');
    if (!con) { dice('Compra sin crear cuenta.'); await espera(700); await toca('#ck_guest'); }
    dice('Deja sus datos.'); await pon('#gs_name', 'María Pérez'); await pon('#gs_ci', '12345678'); await pon('#gs_wa', '04140000000'); await pon('#gs_city', 'Mérida'); await toca('#gs_go');
    dice('Elige cómo se lo entregan.'); await el('.dl-opt'); await espera(700);
    var mrw = $('.dl-opt[data-m=mrw]') || $('.dl-opt[data-m=zoom]');
    if (mrw) { await toca(mrw); await pon('#dv_state', 'Mérida'); await pon('#dv_agency', 'MRW Av. Las Américas'); await toca('#dv_go'); } else await toca('.dl-opt.ws');
    dice('Sale su orden, con código y QR.'); var cod = await el('#sheetBody .inv .code'); code = cod.textContent.trim(); await espera(1600);
    var qr = $('#sheetBody .qr'); if (qr) { qr.scrollIntoView({ block: 'center', behavior: QUIETO.matches ? 'auto' : 'smooth' }); await espera(2000); }
    await toca('#inv_pay');
    dice('Paga y manda la referencia.'); await el('[data-pm]'); await espera(800); await toca('[data-pm="0"]'); await espera(700); await pon('#pm_ref', '000123456'); await toca('#pm_confirm');
    await espera(900); dedo.classList.remove('on');
    n = tot - 3; await w.trackOrderByCode(code); $('#sheet').scrollTop = 0;
    dice('La tienda confirma el pago y embala.'); 
    await avanza(code, espera, function(){ return !S.fin && !!$('#sheetBody .otrack'); }, function(i, t){ if (i === 2) dice('Despacha y carga el número de guía.'); if (i === 3) dice('El cliente lo sigue hasta recibirlo.'); });
    await espera(900); bien = true;
  } catch (e) { motivo = e; if (e !== 'fin') console.warn('[demo] simulación', e); }
  /* todo queda como estaba */
  SIM = null; S.fin = true; document.removeEventListener('keydown', tecla, true); window.removeEventListener('hashchange', salir);
  velo.remove(); dedo.remove(); bar.remove(); w.STATE.cart = carro; w.STATE.pendingOrder = null; LS.del(KC); w.syncCart();
  if (!bien) { w.closeSheet(); if (motivo !== 'fin') w.toast('La simulación se detuvo. Intenta otra vez.'); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); return; }
  w.openSheet('<h2>Así compra un cliente.</h2><p class="lead">De la ficha a la entrega en ' + Math.round((Date.now() - ini) / 1000) + ' segundos. En una compra real la tienda confirma el pago y despacha a su ritmo. El pedido <b class="mono">' + w.esc(code) + '</b> quedó guardado en este equipo.</p>' +
    '<a class="primary" style="display:grid;place-items:center;text-decoration:none" href="#/factura/' + encodeURIComponent(code) + '">Ver el pedido</a><button class="secondary" id="dmOtra">Ver otra vez</button><button class="secondary" data-close>Cerrar</button>');
  $('#sheet').scrollTop = 0; $('#dmOtra').onclick = function(){ w.closeSheet(); simula(p); };
}

lee();
window.KR_DEMO = { foto: foto, fetch: puerta, ui: ui, storageKey: KA, prueba: PRUEBA };
})();
