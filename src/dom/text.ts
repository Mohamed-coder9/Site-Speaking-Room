/**
 * Découpe un titre en mots, chacun dans une enveloppe qui peut le faire
 * basculer à l'arrivée. On marche sur les nœuds de texte, jamais sur le HTML :
 * la mise en forme imbriquée (`.shine`, `<br>`) doit survivre intacte.
 */
export function splitWords(el: HTMLElement): void {
  if (el.dataset.split === 'done') return;
  let index = 0;

  const walk = (node: Node): void => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
        continue;
      }
      if (child.nodeType !== Node.TEXT_NODE) continue;

      const text = child.nodeValue ?? '';
      if (!text.trim()) continue;

      const doc = el.ownerDocument;
      const fragment = doc.createDocumentFragment();
      // On garde les blancs tels quels : le texte lu doit rester le même.
      for (const token of text.split(/(\s+)/)) {
        if (!token) continue;
        if (!token.trim()) {
          fragment.append(doc.createTextNode(token));
          continue;
        }
        const outer = doc.createElement('span');
        outer.setAttribute('data-word', '');
        outer.style.setProperty('--i', String(index));
        index += 1;
        const inner = doc.createElement('span');
        inner.className = 'w-in';
        inner.textContent = token;
        outer.append(inner);
        fragment.append(outer);
      }
      child.replaceWith(fragment);
    }
  };

  walk(el);
  el.dataset.split = 'done';
}
