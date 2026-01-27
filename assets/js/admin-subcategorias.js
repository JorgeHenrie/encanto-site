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
    const msgEl = document.getElementById('subcatsMsg');
    const tbody = document.getElementById('subcatsBody');
    const filtroCategoria = document.getElementById('filtroCategoriaSub');
    const formNova = document.getElementById('novaSubcatForm');
    const campoCategoriaNova = document.getElementById('novaCategoriaId');
    const campoParentNova = document.getElementById('novaParentId');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN') {
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    let categorias = [];
    let subcategorias = [];

    async function carregarCategorias(){
      try {
        const res = await fetch('/categorias');
        if (!res.ok) throw new Error('Erro ao carregar categorias');
        categorias = await res.json();
        popularSelectCategorias();
      } catch (err) {
        console.error(err);
        msgEl.textContent = 'Erro ao carregar categorias.';
      }
    }

    function popularSelectCategorias(){
      if (!filtroCategoria || !campoCategoriaNova) return;
      filtroCategoria.innerHTML = '<option value="">Todas</option>';
      campoCategoriaNova.innerHTML = '<option value="">Selecione...</option>';
      categorias.forEach(c => {
        const opt1 = document.createElement('option');
        opt1.value = c.id;
        opt1.textContent = c.nome;
        filtroCategoria.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = c.id;
        opt2.textContent = c.nome;
        campoCategoriaNova.appendChild(opt2);
      });
    }

    function popularParentsParaCategoria(categoriaId){
      campoParentNova.innerHTML = '<option value="">(sem pai)</option>';
      const catIdNum = categoriaId ? Number(categoriaId) : null;
      subcategorias
        .filter(s => !catIdNum || s.categoria_id === catIdNum)
        .forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.id;
          opt.textContent = s.nome;
          campoParentNova.appendChild(opt);
        });
    }

    async function carregarSubcategorias(){
      msgEl.textContent = 'Carregando subcategorias...';
      try {
        let url = '/admin/subcategorias';
        const catId = filtroCategoria && filtroCategoria.value ? filtroCategoria.value : '';
        if (catId) url += `?categoriaId=${encodeURIComponent(catId)}`;
        const res = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erro ao carregar subcategorias');
        subcategorias = await res.json();
        renderTabela();
        popularParentsParaCategoria(campoCategoriaNova.value || catId);
        msgEl.textContent = '';
      } catch (err) {
        console.error(err);
        msgEl.textContent = 'Erro ao carregar subcategorias.';
      }
    }

    function nomeCategoria(id){
      const c = categorias.find(cat => cat.id === id);
      return c ? c.nome : '';
    }

    function nomeParent(id){
      if (!id) return '';
      const s = subcategorias.find(sub => sub.id === id);
      return s ? s.nome : '';
    }

    function renderTabela(){
      tbody.innerHTML = '';
      if (!subcategorias || !subcategorias.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.textContent = 'Nenhuma subcategoria encontrada.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }

      subcategorias.forEach(s => {
        const tr = document.createElement('tr');
        tr.dataset.id = s.id;

        const tdId = document.createElement('td');
        tdId.textContent = s.id;

        const tdCat = document.createElement('td');
        tdCat.textContent = nomeCategoria(s.categoria_id);

        const tdNome = document.createElement('td');
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.value = s.nome || '';
        inpNome.name = 'nome';
        inpNome.className = 'admin-input';
        tdNome.appendChild(inpNome);

        const tdDesc = document.createElement('td');
        const inpDesc = document.createElement('input');
        inpDesc.type = 'text';
        inpDesc.value = s.descricao || '';
        inpDesc.name = 'descricao';
        inpDesc.className = 'admin-input';
        tdDesc.appendChild(inpDesc);

        const tdPai = document.createElement('td');
        tdPai.textContent = nomeParent(s.parent_id);

        const tdAcoes = document.createElement('td');
        const btnSalvar = document.createElement('button');
        btnSalvar.type = 'button';
        btnSalvar.textContent = 'Salvar';
        btnSalvar.className = 'btn-primary btn-small btn-salvar-sub';
        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-danger btn-small btn-excluir-sub';
        tdAcoes.appendChild(btnSalvar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdId);
        tr.appendChild(tdCat);
        tr.appendChild(tdNome);
        tr.appendChild(tdDesc);
        tr.appendChild(tdPai);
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
        alert('O nome da subcategoria não pode ficar vazio.');
        return;
      }
      try {
        const res = await fetch(`/admin/subcategorias/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ nome, descricao })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Erro ao salvar subcategoria');
        }
        const atualizado = await res.json();
        const idx = subcategorias.findIndex(s => s.id === id);
        if (idx !== -1) subcategorias[idx] = atualizado;
        msgEl.textContent = `Subcategoria ${id} salva com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao salvar subcategoria ${id}: ${err.message}`;
      }
    }

    async function excluirLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      if (!confirm('Tem certeza que deseja excluir esta subcategoria?')) return;
      try {
        const res = await fetch(`/admin/subcategorias/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Erro ao excluir subcategoria');
        }
        subcategorias = subcategorias.filter(s => s.id !== id);
        tr.remove();
        msgEl.textContent = `Subcategoria ${id} excluída com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao excluir subcategoria ${id}: ${err.message}`;
      }
    }

    tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr');
      if (!tr) return;
      if (e.target.classList.contains('btn-salvar-sub')) {
        salvarLinha(tr);
      } else if (e.target.classList.contains('btn-excluir-sub')) {
        excluirLinha(tr);
      }
    });

    if (filtroCategoria) {
      filtroCategoria.addEventListener('change', () => {
        carregarSubcategorias();
      });
    }

    if (campoCategoriaNova) {
      campoCategoriaNova.addEventListener('change', () => {
        popularParentsParaCategoria(campoCategoriaNova.value);
      });
    }

    if (formNova) {
      formNova.addEventListener('submit', async (e) => {
        e.preventDefault();
        const categoria_id = campoCategoriaNova.value;
        const parent_id = campoParentNova.value || null;
        const nome = document.getElementById('novaNome').value.trim();
        const descricao = document.getElementById('novaDescricao').value.trim() || null;

        if (!categoria_id) {
          alert('Selecione a categoria.');
          return;
        }
        if (!nome) {
          alert('Informe o nome da subcategoria.');
          return;
        }

        try {
          const res = await fetch('/admin/subcategorias', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ categoria_id, parent_id, nome, descricao })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Erro ao criar subcategoria');
          }
          subcategorias.push(data);
          renderTabela();
          popularParentsParaCategoria(campoCategoriaNova.value);
          formNova.reset();
          msgEl.textContent = 'Subcategoria criada com sucesso.';
        } catch (err) {
          console.error(err);
          msgEl.textContent = `Erro ao criar subcategoria: ${err.message}`;
        }
      });
    }

    await carregarCategorias();
    await carregarSubcategorias();
  }
})();
