// Preserve live nodes, focus, scroll and form values across changing card content.
export function patchChildren(target, source) {
    const desired = Array.from(source.childNodes);
    for (let i = 0; i < desired.length; i++) {
        const next = desired[i];
        const current = target.childNodes[i];
        if (!current) {
            target.append(next.cloneNode(true));
            continue;
        }
        if (current.nodeType !== next.nodeType || current.nodeName !== next.nodeName) {
            current.replaceWith(next.cloneNode(true));
            continue;
        }
        if (current instanceof Element && next instanceof Element) {
            for (const attr of Array.from(current.attributes))
                if (!next.hasAttribute(attr.name))
                    current.removeAttribute(attr.name);
            for (const attr of Array.from(next.attributes))
                if (current.getAttribute(attr.name) !== attr.value)
                    current.setAttribute(attr.name, attr.value);
            patchChildren(current, next);
        }
        else if (current.nodeValue !== next.nodeValue)
            current.nodeValue = next.nodeValue;
    }
    while (target.childNodes.length > desired.length)
        target.lastChild?.remove();
}
