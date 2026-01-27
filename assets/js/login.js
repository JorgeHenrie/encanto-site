document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const msg = document.getElementById('message');

  // abas
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.target;
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(target).classList.remove('hidden');
      msg.textContent = '';
    });
  });

  // login
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const email = document.getElementById('loginEmail').value;
    const senha = document.getElementById('loginSenha').value;
    try {
      const res = await fetch('http://localhost:3000/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
      if (!res.ok) {
        const err = await res.json();
        msg.textContent = err.error || 'Falha ao autenticar';
        return;
      }
      const data = await res.json();
      localStorage.setItem('authToken', data.token);
      window.location.href = 'index.html';
    } catch (err) {
      msg.textContent = 'Erro de rede';
    }
  });

  // registro
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const nome = document.getElementById('nome').value;
    const email = document.getElementById('regEmail').value;
    const senha = document.getElementById('regSenha').value;
    try {
      const res = await fetch('http://localhost:3000/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, senha })
      });
      if (!res.ok) {
        const err = await res.json();
        msg.textContent = err.error || 'Erro ao criar conta';
        return;
      }
      // após criar conta, tentar login automático
      const loginRes = await fetch('http://localhost:3000/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
      if (loginRes.ok) {
        const data = await loginRes.json();
        localStorage.setItem('authToken', data.token);
        window.location.href = 'index.html';
      } else {
        msg.textContent = 'Conta criada. Faça login.';
      }
    } catch (err) {
      msg.textContent = 'Erro de rede';
    }
  });
});
