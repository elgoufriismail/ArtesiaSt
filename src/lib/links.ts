/** Links that leave the site (Instagram, YouTube…) open in a new tab, without giving the new page access to ours. */
export const isExternal = (href?: string) => !!href && /^https?:\/\//.test(href);
export const externalProps = (href?: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
