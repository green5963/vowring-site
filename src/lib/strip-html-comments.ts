/**
 * Markdown plugin (Sätteri, mdast): drop HTML comments before the page HTML is made.
 * Comments in content/pages/*.md are open review notes for the lawyer. They stay in the source
 * and must never reach the page (content/README.md, "Long-form pages"; tests/site checks it).
 */
const COMMENT = /<!--[\s\S]*?-->/g;

export const stripHtmlComments = {
  name: 'strip-html-comments',
  html(node: { value: string }, ctx: { removeNode(n: unknown): void; replaceNode(n: unknown, m: unknown): void }) {
    const rest = node.value.replace(COMMENT, '');
    if (rest === node.value) return;
    if (rest.trim() === '') ctx.removeNode(node);
    else ctx.replaceNode(node, { type: 'html', value: rest });
  },
};
