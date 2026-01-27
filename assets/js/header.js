// header.js - atualiza o header com saudação quando houver token
(function(){
  function parseJwt(token){
    try{
      const payload = token.split('.')[1];
      const json = decodeURIComponent(atob(payload).split('').map(function(c){
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(json);
    }catch(e){return null}
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    const userArea = document.getElementById('userArea');
    const userLink = document.getElementById('userLink');
    if(!userArea || !userLink) return;
    const token = localStorage.getItem('authToken');
    if(!token){
      userLink.textContent = 'Minha conta';
      userLink.href = 'login.html';
      return;
    }
    const payload = parseJwt(token);
    if(!payload || !payload.nome){
      // fallback: apenas mostrar 'Minha conta'
      userLink.textContent = 'Minha conta';
      userLink.href = 'login.html';
      return;
    }
    // usar apenas o primeiro nome
    const rawName = String(payload.nome || '').trim();
    let firstName = rawName.split(/\s+/)[0] || rawName;
    if (firstName) firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1);
    // mostrar saudação e ícone de logout
    userArea.innerHTML = `<a href=\"login.html\" class=\"greeting\">Olá, ${firstName}</a> <button id=\"btnLogout\" class=\"btn-logout\" aria-label=\"Sair\">\n+      <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M16 17L21 12L16 7\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M21 12H9\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M3 5V19\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>`;
    const btn = document.getElementById('btnLogout');
    if (btn) btn.addEventListener('click', ()=>{ localStorage.removeItem('authToken'); location.reload(); });
  });
})();
