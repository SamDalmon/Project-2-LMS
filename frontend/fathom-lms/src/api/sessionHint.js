import { SESSION_HINT_COOKIE } from "../constants";

const EXPIRED_COOKIE_DATE = new Date(0).toUTCString(); // "Thu, 01 Jan 1970 00:00:00 GMT"

export function hasSessionHint() {
  return document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith(`${SESSION_HINT_COOKIE}=`));
}

export function clearSessionHint() {
  document.cookie = `${SESSION_HINT_COOKIE}=; expires=${EXPIRED_COOKIE_DATE}; path=/`;
}
