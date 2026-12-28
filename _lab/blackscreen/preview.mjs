import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative, dirname } from "node:path";

const root = fileURLToPath(new URL("../../blackscreen/", import.meta.url));
const output = resolve(process.argv[2] || "motion-preview.html");
const base = relative(dirname(output), root);
const page = readFileSync(resolve(root, "index.html"), "utf8");
const controls = `
<aside lang="fr" aria-label="Étude de mouvement">
  <strong>Aperçu des animations</strong>
  <select aria-label="Variante">
    <option value="soft">A · Fondu</option>
    <option value="lift" selected>B · Déplacement doux</option>
    <option value="off">C · Statique</option>
  </select>
  <a href="#examples">Exemples</a><a href="#sync">Appareils</a><a href="#breaks">Pauses</a>
  <button type="button">Rejouer</button>
</aside>
<style>
  aside { position:sticky; top:0; z-index:5; display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap: .4rem 1rem; padding:.45rem; background:#172a2e; font-size:.9rem; }
  aside :is(select,button) { font:inherit; padding:.5rem; border-radius:.6rem; }
  aside a { padding:.55rem .1rem; }
  section { scroll-margin-top:var(--bar); }
  @media (prefers-reduced-motion:no-preference) {
    body:not([data-mode="off"]) :is(label,.button) { transition:background-color .2s, color .2s; }
    body[data-mode="lift"] .button:is(:hover,:focus-visible) span { transform:translateY(3px); }
  }
</style>
<script>
  const picker = document.querySelector("select");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = [...document.querySelectorAll("#examples,#sync,#breaks")];
  const visible = new Set();
  const running = new Map();
  function stop(scene) {
    running.get(scene)?.forEach(animation => animation.cancel());
    running.delete(scene);
  }
  function play(scene) {
    stop(scene);
    if (reduced.matches || picker.value === "off") return;
    const elements = [...scene.querySelectorAll("article > div, .shared, .devices > div, .settings > div")].filter(el=>el.offsetWidth);
    const lift = picker.value === "lift";
    running.set(scene, elements.map((el,i) => el.animate([
      {opacity:.25, transform:lift ? "translateY(14px)" : "none"},
      {opacity:1, transform:"none"}
    ],{duration:lift ? 480 : 350, delay:i*75, fill:"backwards", easing:"cubic-bezier(.22,1,.36,1)"})));
  }
  function replay() {
    document.body.dataset.mode = picker.value;
    visible.forEach(play);
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) { visible.add(target); play(target); }
      else { visible.delete(target); stop(target); }
    }
  });
  scenes.forEach(scene=>observer.observe(scene));
  new ResizeObserver(([entry])=>document.body.style.setProperty("--bar",entry.target.offsetHeight+"px")).observe(document.querySelector("aside"));
  document.querySelector("fieldset").addEventListener("change",()=>play(document.querySelector("#examples")));
  picker.addEventListener("change", replay);
  document.querySelector("aside button").addEventListener("click",replay);
  reduced.addEventListener("change", replay);
  replay();
</script>`;
const preview = page.replace('  <script defer src="experience.js"></script>', '').replace(/(src|href)="(?!#)/g, '$1="' + base + '/')
  .replace("<head>", '<head><meta name="robots" content="noindex">')
  .replace("<header", controls.split("<script>")[0] + "<header")
  .replace("</body>", "<script>" + controls.split("<script>")[1] + "</body>");
writeFileSync(output, preview);
