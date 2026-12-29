/**
 * The contact address, kept away from address harvesters: it is never written out in the page
 * source, the scripts, llms.txt or the sitemap. It is put together from pieces only after a
 * person clicks, so a crawler that just loads the page (even one that runs scripts) does not see it.
 */
import { useState } from 'react';

// Pieces on purpose. Do not replace with the full address: that would put it in the script file.
const MAILBOX = ['p', 't', 't'];
const DOMAIN = ['opiola', 'dev'];

function assembleAddress() {
  return `${MAILBOX.join('')}${String.fromCharCode(64)}${DOMAIN.join('.')}`;
}

export default function ContactEmail() {
  const [address, setAddress] = useState(null);

  if (address === null) {
    return (
      <button type="button" className="privacy-inline-button" onClick={() => setAddress(assembleAddress())}>
        pokaż adres e-mail
      </button>
    );
  }

  return <a href={`mailto:${address}`}>{address}</a>;
}
