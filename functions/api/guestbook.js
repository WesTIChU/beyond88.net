import {guestbook} from '../../worker/guestbook.mjs';
export function onRequest({request,env}){return guestbook(request,env)}
