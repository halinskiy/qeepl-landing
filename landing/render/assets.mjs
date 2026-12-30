export default () => `<link rel="icon" type="image/png" href="/media/icon.png">
<link rel="preload" href="/fonts/Geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/GeistMono-Regular.woff2" as="font" type="font/woff2" crossorigin>
<script>
document.documentElement.classList.add("js");
if (new URLSearchParams(location.search).get("grid") === "1") document.documentElement.classList.add("grid-debug");
</script>
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/variants.css">
<link rel="stylesheet" href="/pages.css">
<script defer src="/navigation.js"></script>
<script defer src="/consent.js"></script>
<script defer src="/seam.js"></script>
<script defer src="/ending.js"></script>`;
