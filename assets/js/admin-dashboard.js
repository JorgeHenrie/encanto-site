// Painel do Administrador - lista e permite CRUD básico de produtos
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
    const msgEl = document.getElementById('adminMsg');
    const tbody = document.getElementById('produtosBody');
    const searchInput = document.getElementById('admin-search');
    const searchBtn = document.getElementById('admin-search-btn');
    const filtroCategoria = document.getElementById('filtroCategoria');
    const filtroSubcategoria = document.getElementById('filtroSubcategoria');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const pageInfo = document.getElementById('pageInfo');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN') {
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    let produtos = [];
    const produtosById = new Map();
    let subMap = new Map(); // subcategoria_id -> label "Categoria / Subcategoria"
    let categorias = [];

    // paginação em memória
    let currentPage = 1;
    const pageSize = 20;

    async function carregarDados(){
      msgEl.textContent = 'Carregando produtos...';
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch('/produtos'),
          fetch('/categorias')
        ]);
        if (!prodRes.ok) throw new Error('Erro ao carregar produtos');
        if (!catRes.ok) throw new Error('Erro ao carregar categorias');
        produtos = await prodRes.json();
        categorias = await catRes.json();

        subMap = new Map();
        (categorias || []).forEach(c => {
          (c.subcategorias || []).forEach(s => {
            subMap.set(s.id, `${c.nome} / ${s.nome}`);
          });
        });

        popularFiltros();

        produtosById.clear();
        produtos.forEach(p => produtosById.set(p.id, p));

        currentPage = 1;
        renderTabela(produtos);
        msgEl.textContent = '';
      } catch (err) {
        console.error(err);
        msgEl.textContent = 'Erro ao carregar dados de produtos.';
      }
    }

    function filtrarPorNome(lista){
      const termo = (searchInput.value || '').trim().toUpperCase();
      if (!termo) return lista;
      return lista.filter(p => String(p.nome || '').toUpperCase().includes(termo));
    }

    function filtrarPorCategoria(lista){
      const catId = filtroCategoria && filtroCategoria.value ? Number(filtroCategoria.value) : null;
      const subId = filtroSubcategoria && filtroSubcategoria.value ? Number(filtroSubcategoria.value) : null;
      if (!catId && !subId) return lista;
      return lista.filter(p => {
        const label = subMap.get(p.subcategoria_id);
        if (!label) return false;
        // encontrar categoria/subcategoria reais
        let matchCat = true;
        let matchSub = true;
        if (catId) {
          matchCat = categorias.some(c => c.id === catId && (c.subcategorias || []).some(s => s.id === p.subcategoria_id));
        }
        if (subId) {
          matchSub = p.subcategoria_id === subId;
        }
        return matchCat && matchSub;
      });
    }

    function aplicarFiltros(lista){
      let dados = filtrarPorNome(lista);
      dados = filtrarPorCategoria(dados);
      return dados;
    }

    function renderTabela(lista){
      const filtrados = aplicarFiltros(lista);
      const total = filtrados.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;

      const start = (currentPage - 1) * pageSize;
      const end = start + pageSize;
      const dados = filtrados.slice(start, end);

      tbody.innerHTML = '';
      if (!dados.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 8;
        td.textContent = 'Nenhum produto encontrado.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        if (pageInfo) pageInfo.textContent = '';
        if (btnPrev) btnPrev.disabled = true;
        if (btnNext) btnNext.disabled = true;
        return;
      }

      if (pageInfo) pageInfo.textContent = `Página ${currentPage} de ${totalPages} (${total} produto(s))`;
      if (btnPrev) btnPrev.disabled = currentPage <= 1;
      if (btnNext) btnNext.disabled = currentPage >= totalPages;

      dados.forEach(p => {
        const tr = document.createElement('tr');
        tr.dataset.id = p.id;
        const tdId = document.createElement('td');
        tdId.textContent = p.id;

        const tdNome = document.createElement('td');
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.value = p.nome || '';
        inpNome.className = 'admin-input';
        inpNome.name = 'nome';
        tdNome.appendChild(inpNome);

        const tdTam = document.createElement('td');
        const inpTam = document.createElement('input');
        inpTam.type = 'text';
        inpTam.value = p.tamanho || '';
        inpTam.className = 'admin-input admin-input--small';
        inpTam.name = 'tamanho';
        tdTam.appendChild(inpTam);

        const tdPreco = document.createElement('td');
        const inpPreco = document.createElement('input');
        inpPreco.type = 'number';
        inpPreco.step = '0.01';
        inpPreco.min = '0';
        inpPreco.value = typeof p.preco === 'number' ? p.preco.toFixed(2) : '';
        inpPreco.className = 'admin-input admin-input--small';
        inpPreco.name = 'preco';
        tdPreco.appendChild(inpPreco);

        const tdEstoque = document.createElement('td');
        const inpEstoque = document.createElement('input');
        inpEstoque.type = 'number';
        inpEstoque.min = '0';
        inpEstoque.value = typeof p.estoque === 'number' ? p.estoque : 0;
        inpEstoque.className = 'admin-input admin-input--small';
        inpEstoque.name = 'estoque';
        tdEstoque.appendChild(inpEstoque);

        const tdCat = document.createElement('td');
        const selSub = document.createElement('select');
        selSub.name = 'subcategoria_id';
        selSub.className = 'admin-select';
        const optVazia = document.createElement('option');
        optVazia.value = '';
        optVazia.textContent = 'Sem categoria';
        selSub.appendChild(optVazia);
        (categorias || []).forEach(c => {
          (c.subcategorias || []).forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = `${c.nome} / ${s.nome}`;
            if (p.subcategoria_id === s.id) opt.selected = true;
            selSub.appendChild(opt);
          });
        });
        tdCat.appendChild(selSub);

        const tdAtivo = document.createElement('td');
        const chkAtivo = document.createElement('input');
        chkAtivo.type = 'checkbox';
        chkAtivo.checked = p.ativo !== false;
        chkAtivo.name = 'ativo';
        tdAtivo.appendChild(chkAtivo);

        const tdAcoes = document.createElement('td');
        const btnSalvar = document.createElement('button');
        btnSalvar.type = 'button';
        btnSalvar.textContent = 'Salvar';
        btnSalvar.className = 'btn-primary btn-small btn-salvar';
        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-danger btn-small btn-excluir';
        tdAcoes.appendChild(btnSalvar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdId);
        tr.appendChild(tdNome);
        tr.appendChild(tdTam);
        tr.appendChild(tdPreco);
        tr.appendChild(tdEstoque);
        tr.appendChild(tdCat);
        tr.appendChild(tdAtivo);
        tr.appendChild(tdAcoes);
        tbody.appendChild(tr);
      });
    }

    async function salvarLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      const original = produtos.find(p => p.id === id);
      if (!original) return;

      const nome = tr.querySelector('input[name="nome"]').value.trim();
      const tamanho = tr.querySelector('input[name="tamanho"]').value.trim() || null;
      const precoStr = tr.querySelector('input[name="preco"]').value;
      const estoqueStr = tr.querySelector('input[name="estoque"]').value;
      const ativo = tr.querySelector('input[name="ativo"]').checked;
      const subStr = tr.querySelector('select[name="subcategoria_id"]').value;

      const preco = Number(precoStr.replace(',', '.')) || 0;
      const estoque = Number(estoqueStr) || 0;
      const subcategoria_id = subStr ? Number(subStr) : null;

      const body = {
        ...original,
        nome,
        tamanho,
        preco,
        estoque,
        ativo,
        subcategoria_id
      };

      try {
        const res = await fetch(`/produtos/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(body)
        });
        if (!res.ok) {
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao salvar');
        }
        const atualizado = await res.json();
        // atualizar cache local
        const idx = produtos.findIndex(p => p.id === id);
        if (idx !== -1) produtos[idx] = atualizado;
        msgEl.textContent = `Produto ${id} salvo com sucesso.`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao salvar produto ${id}: ${err.message}`;
      }
    }

    async function excluirLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      if (!confirm(`Tem certeza que deseja excluir (desativar) o produto ${id}?`)) return;
      try {
        const res = await fetch(`/produtos/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) {
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao excluir');
        }
        // remover da lista
        produtos = produtos.filter(p => p.id !== id);
        tr.remove();
        msgEl.textContent = `Produto ${id} excluído (desativado).`;
      } catch (err) {
        console.error(err);
        msgEl.textContent = `Erro ao excluir produto ${id}: ${err.message}`;
      }
    }

    tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr');
      if (!tr) return;
      if (e.target.classList.contains('btn-salvar')) {
        salvarLinha(tr);
      } else if (e.target.classList.contains('btn-excluir')) {
        excluirLinha(tr);
      }
    });

    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', () => { currentPage = 1; renderTabela(produtos); });
      searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') { currentPage = 1; renderTabela(produtos); }
      });
    }

    function popularFiltros(){
      if (!filtroCategoria || !filtroSubcategoria) return;
      // categorias
      filtroCategoria.innerHTML = '<option value="">Todas</option>';
      categorias.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.nome;
        filtroCategoria.appendChild(opt);
      });

      // subcategorias (todas inicialmente)
      atualizarFiltroSubcategorias();

      filtroCategoria.addEventListener('change', () => {
        atualizarFiltroSubcategorias();
        currentPage = 1;
        renderTabela(produtos);
      });
      filtroSubcategoria.addEventListener('change', () => {
        currentPage = 1;
        renderTabela(produtos);
      });
    }

    function atualizarFiltroSubcategorias(){
      if (!filtroSubcategoria) return;
      const catId = filtroCategoria && filtroCategoria.value ? Number(filtroCategoria.value) : null;
      filtroSubcategoria.innerHTML = '<option value="">Todas</option>';
      categorias.forEach(c => {
        if (catId && c.id !== catId) return;
        (c.subcategorias || []).forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.id;
          opt.textContent = `${c.nome} / ${s.nome}`;
          filtroSubcategoria.appendChild(opt);
        });
      });
    }

    if (btnPrev && btnNext) {
      btnPrev.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage--;
          renderTabela(produtos);
        }
      });
      btnNext.addEventListener('click', () => {
        currentPage++;
        renderTabela(produtos);
      });
    }

    await carregarDados();
  }
})();
