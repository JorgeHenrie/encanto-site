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
    const msgEl = document.getElementById('categoriasMsg');
    const tbody = document.getElementById('categoriasBody');
    const formNova = document.getElementById('novaCategoriaForm');
    const campoNomeNovo = document.getElementById('novaCategoriaNome');
    const campoDescNova = document.getElementById('novaCategoriaDesc');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN') {
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    let categorias = [];

    async function carregarCategorias(){
      msgEl.textContent = 'Carregando categorias...';
      try {
        const res = await fetch('/admin/categorias', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erro ao carregar categorias');
        categorias = await res.json();
        renderTabela();
        msgEl.textContent = '';
      } catch (err) {
        console.error(err);
        msgEl.textContent = 'Erro ao carregar categorias.';
      }
    }

    function renderTabela(){
      tbody.innerHTML = '';
      if (!categorias || !categorias.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 4;
        td.textContent = 'Nenhuma categoria encontrada.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }

      categorias.forEach(c => {
        const tr = document.createElement('tr');
        tr.dataset.id = c.id;

        const tdId = document.createElement('td');
        tdId.textContent = c.id;

        const tdNome = document.createElement('td');
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.value = c.nome || '';
        inpNome.name = 'nome';
        inpNome.className = 'admin-input';
        tdNome.appendChild(inpNome);

        const tdDesc = document.createElement('td');
        const inpDesc = document.createElement('input');
        inpDesc.type = 'text';
        inpDesc.value = c.descricao || '';
        inpDesc.name = 'descricao';
        inpDesc.className = 'admin-input';
        tdDesc.appendChild(inpDesc);

        const tdAcoes = document.createElement('td');
        const btnSalvar = document.createElement('button');
        btnSalvar.type = 'button';
        btnSalvar.textContent = 'Salvar';
        btnSalvar.className = 'btn-primary btn-small btn-salvar-cat';
        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-danger btn-small btn-excluir-cat';
        tdAcoes.appendChild(btnSalvar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdId);
        tr.appendChild(tdNome);
        tr.appendChild(tdDesc);
        tr.appendChild(tdAcoes);
        tbody.appendChild(tr);
      });
    }

    async function salvarLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      const nome = tr.querySelector('input[name="nome"]').value.trim();
      const descricao = tr.querySelector('input[name="descricao"]').value.trim();

      if (!nome) {
        alert('O nome da categoria não pode ficar vazio.');
        return;
      }

      try {
        const res = await fetch(`/admin/categorias/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ nome, descricao })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Erro ao salvar categoria');
        }
        const atualizado = await res.json();
        const idx = categorias.findIndex(cat => cat.id === id);
        if (idx !== -1) categorias[idx] = atualizado;
        msgEl.textContent = `Categoria ${id} salva com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao salvar categoria ${id}: ${err.message}`;
      }
    }

    async function excluirLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;
      try {
        const res = await fetch(`/admin/categorias/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Erro ao excluir categoria');
        categorias = categorias.filter(cat => cat.id !== id);
        renderTabela();
        msgEl.textContent = `Categoria ${id} excluída com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao excluir categoria ${id}: ${err.message}`;
      }
    }

    tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr');
      if (!tr) return;
      if (e.target.classList.contains('btn-salvar-cat')) {
        salvarLinha(tr);
      } else if (e.target.classList.contains('btn-excluir-cat')) {
        excluirLinha(tr);
      }
    });

    if (formNova && campoNomeNovo) {
      formNova.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = campoNomeNovo.value.trim();
        const descricao = campoDescNova ? campoDescNova.value.trim() : '';
        if (!nome) {
          alert('Informe o nome da categoria.');
          return;
        }
        try {
          const res = await fetch('/admin/categorias', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ nome, descricao })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || 'Erro ao criar categoria');
          categorias.push(data);
          renderTabela();
          formNova.reset();
          msgEl.textContent = 'Categoria criada com sucesso.';
        } catch (err) {
          console.error(err);
          msgEl.textContent = `Erro ao criar categoria: ${err.message}`;
        }
      });
    }

    await carregarCategorias();
  }
})();
