// Invite and host links are secrets, and the root layout's Vercel Analytics
// records page URLs. This hook drops every event from those pages.

export const ANALYTICS_GUARD_SCRIPT = `(function(){
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
  window.va("beforeSend",function(e){
    var p;try{p=new URL(e.url,location.origin).pathname}catch(_){return null}
    return /^\\/(invite|weddings\\/(host|admin))(\\/|$)/.test(p)?null:e;
  });
})();`;
