<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>Klasbord · Stuur Bram · Route 18</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="bram-poppen.css">
<link rel="stylesheet" href="bord.css">
</head>
<body>
<!-- Klasbord voor de computer van het digibord (Stuur Bram, concept). Het bord verstuurt niets en praat niet met de laptops: geen fetch; de stand van de les staat alleen in
     sessionStorage van deze computer, zodat een herlaadknop niets kwijtraakt. Een nummer van een tweetal kan ook van het docentscherm op dezelfde computer komen (localStorage). -->
<main id="b" tabindex="-1"></main>
<p id="live" class="sr" aria-live="polite"></p>
<script src="bord-data.js"></script>
<script src="bram-regels.js"></script>
<script src="bram-poppen.js"></script>
<script src="bram-geluid.js"></script>
<script src="bram-qr.js"></script>
<script src="bord.js"></script>
</body>
</html>
