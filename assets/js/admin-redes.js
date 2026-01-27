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

  document.addEventListener('DOMContentLoaded', init);

  async function init(){
    const msgEl = document.getElementById('redesMsg');
    const tbody = document.getElementById('redesBody');
    const form = document.getElementById('novaRedeForm');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN') {
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    let links = [];

    async function carregar(){
      msgEl.textContent = 'Carregando redes sociais...';
      try {
        const res = await fetch('/admin/redes-sociais', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erro ao carregar redes sociais');
        links = await res.json();
        renderTabela();
        msgEl.textContent = '';
      } catch (err) {
        console.error(err);
        msgEl.textContent = 'Erro ao carregar redes sociais.';
      }
    }

    function renderTabela(){
      tbody.innerHTML = '';
      if (!links || !links.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7;
        td.textContent = 'Nenhum link cadastrado.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }

      links.forEach(l => {
        const tr = document.createElement('tr');
        tr.dataset.id = l.id;

        const tdId = document.createElement('td');
        tdId.textContent = l.id;

        const tdNome = document.createElement('td');
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.value = l.nome || '';
        inpNome.name = 'nome';
        inpNome.className = 'admin-input';
        tdNome.appendChild(inpNome);

        const tdLabel = document.createElement('td');
        const inpLabel = document.createElement('input');
        inpLabel.type = 'text';
        inpLabel.value = l.label || '';
        inpLabel.name = 'label';
        inpLabel.className = 'admin-input';
        tdLabel.appendChild(inpLabel);

        const tdUrl = document.createElement('td');
        const inpUrl = document.createElement('input');
        inpUrl.type = 'text';
        inpUrl.value = l.url || '';
        inpUrl.name = 'url';
        inpUrl.className = 'admin-input';
        tdUrl.appendChild(inpUrl);

        const tdOrdem = document.createElement('td');
        const inpOrdem = document.createElement('input');
        inpOrdem.type = 'number';
        inpOrdem.min = '1';
        inpOrdem.value = l.ordem || 1;
        inpOrdem.name = 'ordem';
        inpOrdem.className = 'admin-input admin-input--small';
        tdOrdem.appendChild(inpOrdem);

        const tdAtivo = document.createElement('td');
        const chkAtivo = document.createElement('input');
        chkAtivo.type = 'checkbox';
        chkAtivo.name = 'ativo';
        chkAtivo.checked = l.ativo !== false;
        tdAtivo.appendChild(chkAtivo);

        const tdAcoes = document.createElement('td');
        const btnSalvar = document.createElement('button');
        btnSalvar.type = 'button';
        btnSalvar.textContent = 'Salvar';
        btnSalvar.className = 'btn-primary btn-small btn-salvar-rede';
        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-danger btn-small btn-excluir-rede';
        tdAcoes.appendChild(btnSalvar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdId);
        tr.appendChild(tdNome);
        tr.appendChild(tdLabel);
        tr.appendChild(tdUrl);
        tr.appendChild(tdOrdem);
        tr.appendChild(tdAtivo);
        tr.appendChild(tdAcoes);
        tbody.appendChild(tr);
      });
    }

    async function salvarLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      const nome = tr.querySelector('input[name="nome"]').value.trim();
      const label = tr.querySelector('input[name="label"]').value.trim();
      const url = tr.querySelector('input[name="url"]').value.trim();
      const ordemStr = tr.querySelector('input[name="ordem"]').value;
      const ativo = tr.querySelector('input[name="ativo"]').checked;

      if (!nome || !label || !url) {
        alert('Nome, rótulo e URL são obrigatórios.');
        return;
      }

      try {
        const res = await fetch(`/admin/redes-sociais/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ nome, label, url, ordem: Number(ordemStr) || 1, ativo })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Erro ao salvar');
        const idx = links.findIndex(x => x.id === id);
        if (idx !== -1) links[idx] = data;
        renderTabela();
        msgEl.textContent = `Link ${id} salvo com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao salvar link ${id}: ${err.message}`;
      }
    }

    async function excluirLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      if (!confirm('Tem certeza que deseja excluir este link?')) return;
      try {
        const res = await fetch(`/admin/redes-sociais/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Erro ao excluir');
        links = links.filter(x => x.id !== id);
        renderTabela();
        msgEl.textContent = `Link ${id} excluído com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao excluir link ${id}: ${err.message}`;
      }
    }

    tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr');
      if (!tr) return;
      if (e.target.classList.contains('btn-salvar-rede')) {
        salvarLinha(tr);
      } else if (e.target.classList.contains('btn-excluir-rede')) {
        excluirLinha(tr);
      }
    });

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = document.getElementById('novaNomeRede').value.trim();
        const label = document.getElementById('novaLabelRede').value.trim();
        const url = document.getElementById('novaUrlRede').value.trim();
        const ordemStr = document.getElementById('novaOrdemRede').value;
        const ativo = document.getElementById('novaAtivoRede').checked;

        if (!nome || !label || !url) {
          alert('Nome, rótulo e URL são obrigatórios.');
          return;
        }

        try {
          const res = await fetch('/admin/redes-sociais', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ nome, label, url, ordem: Number(ordemStr) || 1, ativo })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || 'Erro ao criar link');
          links.push(data);
          renderTabela();
          form.reset();
          msgEl.textContent = 'Link criado com sucesso.';
        } catch (err) {
          console.error(err);
          msgEl.textContent = `Erro ao criar link: ${err.message}`;
        }
      });
    }

    await carregar();
  }
})();
