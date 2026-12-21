import { SITE } from '../src/content';
import { pageHtml } from '../src/dom/sections';
import { CSS, regles } from './helpers/css';
import { siteEntier } from './helpers/site';

test('aucun décor ne bouge derrière le contenu', () => {
  // Le fond de la page ne s'anime plus : ni fluide calculé, ni halos flous
  // qui dérivent au défilement. Ce qui bouge dans la page, c'est ce que le
  // lecteur regarde, pas ce qui est derrière.
  const html = siteEntier();
  for (const marque of ['class="sky"', 'orb-a', 'orb-b', 'orb-c', 'floor-box']) {
    expect(html, `${marque} ne doit plus être posé`).not.toContain(marque);
  }
  expect(html, 'aucun canevas de fond').not.toContain('canvas');
});

test('la feuille ne garde pas le style d’un décor absent', () => {
  // Une règle orpheline attend qu'on la remette par distraction.
  for (const regle of ['.sky', '.orb', '.orb-a', '.floor-box', '.floor', '.fluide']) {
    expect(CSS, `${regle} doit avoir disparu`).not.toMatch(
      new RegExp(`^\\${regle}\\s*[,{]`, 'm'),
    );
  }
  for (const t of ['--orb-a', '--orb-b', '--orb-c', '--grid-a', '--grid-b']) {
    expect(CSS, `le jeton ${t} doit avoir disparu`).not.toContain(t);
  }
});

test('le héros garde son globe et ses mots', () => {
  // Ce qui part, c'est le décor. Pas ce que le lecteur est venu lire.
  const accueil = pageHtml(SITE, '');
  expect(accueil).toContain('hero-logo');
  expect(accueil).toContain('globe-stage');
  expect(accueil).toContain(SITE.signature);
});

test('la souris du système reste la souris du système', () => {
  // « Prenez la souris. » Un curseur dessiné remplace celui que la personne
  // connaît : il ne change pas de forme sur un champ de saisie, il traîne
  // d'une image, et il disparaît si le script tombe.
  expect(CSS, 'rien ne masque le curseur').not.toMatch(/cursor:\s*none/);
  for (const regle of ['.cursor-dot', '.cursor-halo']) {
    expect(CSS, `${regle} doit avoir disparu`).not.toContain(regle);
  }
  expect(CSS).not.toContain('has-cursor');
});

test("la colonne du globe est tenue par une règle, pas par une liste", () => {
  // La contrainte était posée composant par composant (.roles, .activities,
  // .certifs, .disclaimer). Toute section ajoutée ensuite l'oubliait — et son
  // texte passait sous la sphère. Mesuré : 124 lignes illisibles sur
  // /formations.html à 1280 px, parce que neuf sections neuves l'ignoraient.
  //
  // La règle porte donc sur le contenu d'une section, et ce qui doit
  // traverser s'en exempte en le disant.
  const generique = regles().find(
    (r) => /\.wrap\b/.test(r.sel) && /globe-clear/.test(r.corps),
  );
  expect(generique, 'une règle doit réserver la colonne sur .wrap').toBeTruthy();
  expect(generique!.sel, 'le héros héberge le globe : il garde sa largeur').toMatch(
    /:not\(/,
  );
  // Une largeur maximale ne dit rien du bord droit et ne voit que les enfants
  // directs : c'est une réserve qu'il faut, posée sur le cadre.
  expect(generique!.corps).toMatch(/padding-inline-end/);
  expect(generique!.sel, 'le pied de page passe sous le globe lui aussi').toMatch(
    /footer/,
  );
});

test('aucune grille ne réclame plus de place que le téléphone n’en a', () => {
  // Mesuré : à 320 px, les cartes de .grid-2 débordaient de 8 px, parce que
  // minmax(330px, 1fr) réclame 330 px même quand la colonne en fait 280.
  // min(330px, 100%) laisse la piste se replier.
  const fautes = regles()
    .filter((r) => /grid-template-columns/.test(r.corps))
    .flatMap((r) => [...r.corps.matchAll(/minmax\(\s*(\d+)px/g)].map((m) => `${r.sel} : ${m[1]}px`));
  expect(fautes, 'une largeur minimale fixe ne sait pas se replier').toEqual([]);
});
