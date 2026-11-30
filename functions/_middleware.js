// www.grupoac.com.ar → grupoac.com.ar (301), para que Google junte todo en una sola dirección.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'www.grupoac.com.ar') {
    url.hostname = 'grupoac.com.ar';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
