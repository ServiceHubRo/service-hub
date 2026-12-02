/**
 * The support agent's routes (A2). Panou, Solicitări, Căutare, the Help Center (A4) and Proceduri (A5).
 * Cont is the agent's own account.
 */
/** Panou: the agent's overview, the first page after sign-in (Eduard, 2 Dec 2026). */
export const SUPPORT_PANOU_PATH = '/suport/panou';
export const SUPPORT_REQUESTS_PATH = '/suport/solicitari';
export const SUPPORT_SEARCH_PATH = '/suport/cautare';
/** Centrul de ajutor (A4): every published article, with the audience filter. */
export const SUPPORT_HELP_PATH = '/suport/ajutor';
/** Proceduri interne (A5): the library, one procedure, its editor, the category responsibles. */
export const SUPPORT_PROCEDURES_PATH = '/suport/proceduri';
/** Sugestii de verificat (A3c2b1), reached from Solicitări. */
export const SUPPORT_TEXT_REVIEWS_PATH = '/suport/sugestii-de-verificat';

/** One request (A3a). */
export const supportRequestPath = (id: string) => `${SUPPORT_REQUESTS_PATH}?solicitare=${id}`;

/** One account's card, reached from a search or a request. */
export const supportAccountPath = (id: string) => `${SUPPORT_SEARCH_PATH}/${id}`;
