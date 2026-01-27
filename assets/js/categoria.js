(function() {
  function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      categoriaId: params.get('categoriaId'),
      subcategoriaId: params.get('subcategoriaId'),
      tamanho: params.get('tamanho')
    };
  }

  function createCheckbox(name, value, labelText, checked) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = name;
    input.value = value;
    if (checked) input.checked = true;
    label.appendChild(input);
    const span = document.createElement('span');
    span.textContent = labelText;
    label.appendChild(span);
    return label;
  }

  function renderProdutos(produtos, filtros) {
    const grid = document.getElementById('produtos-grid');
    const empty = document.getElementById('produtos-empty');
    grid.innerHTML = '';

    let filtrados = produtos;

    if (filtros.subcategorias && filtros.subcategorias.size > 0) {
      filtrados = filtrados.filter(p => p.subcategoria_id && filtros.subcategorias.has(String(p.subcategoria_id)));
    }

    if (filtros.tamanhos && filtros.tamanhos.size > 0) {
      filtrados = filtrados.filter(p => p.tamanho && filtros.tamanhos.has(String(p.tamanho)));
    }

    if (filtros.ordenacao === 'preco-asc') {
      filtrados = filtrados.slice().sort((a, b) => (a.preco || 0) - (b.preco || 0));
    } else if (filtros.ordenacao === 'preco-desc') {
      filtrados = filtrados.slice().sort((a, b) => (b.preco || 0) - (a.preco || 0));
    } else {
      filtrados = filtrados.slice().sort((a, b) => (b.id || 0) - (a.id || 0));
    }

    if (!filtrados.length) {
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';

    filtrados.forEach(p => {
      const card = document.createElement('article');
      card.className = 'produto-card';

      const imgWrap = document.createElement('div');
      imgWrap.className = 'produto-card__image';
      const img = document.createElement('img');
      img.alt = p.nome || 'Produto';
      if (p.imagem_url) {
        img.src = p.imagem_url;
      } else {
        img.src = '/assets/images/logo/logo-encanto.png';
      }
      imgWrap.appendChild(img);

      const info = document.createElement('div');
      info.className = 'produto-card__info';

      const nome = document.createElement('h3');
      nome.textContent = p.nome || '';

      const preco = document.createElement('p');
      preco.className = 'produto-card__price';
      const valor = typeof p.preco === 'number' ? p.preco : 0;
      preco.textContent = valor ? `R$ ${valor.toFixed(2).replace('.', ',')}` : '';

      if (p.tamanho) {
        const tam = document.createElement('p');
        tam.className = 'produto-card__size';
        tam.textContent = `Tamanho: ${p.tamanho}`;
        info.appendChild(tam);
      }

      info.appendChild(nome);
      info.appendChild(preco);

      card.appendChild(imgWrap);
      card.appendChild(info);
      grid.appendChild(card);
    });
  }

  async function initCategoriaPage() {
    const { categoriaId } = getQueryParams();
    if (!categoriaId) return;

    const titulo = document.getElementById('categoria-title');
    const infoBox = document.getElementById('categoria-info');
    const subcatsContainer = document.getElementById('subcategorias-list');
    const tamanhosContainer = document.getElementById('tamanhos-list');
    const sortSelect = document.getElementById('sort-select');

    let todosProdutos = [];
    const filtros = {
      subcategorias: new Set(),
      tamanhos: new Set(),
      ordenacao: sortSelect.value
    };

    try {
      const [catRes, prodRes] = await Promise.all([
        fetch('/categorias'),
        fetch(`/produtos?categoriaId=${encodeURIComponent(categoriaId)}`)
      ]);

      if (!catRes.ok) throw new Error('Erro ao carregar categorias');
      if (!prodRes.ok) throw new Error('Erro ao carregar produtos');

      const categorias = await catRes.json();
      todosProdutos = await prodRes.json();

      const categoria = categorias.find(c => String(c.id) === String(categoriaId));
      if (categoria) {
        titulo.textContent = categoria.nome;
      } else {
        titulo.textContent = 'Produtos';
      }

      infoBox.textContent = `${todosProdutos.length} produto(s) encontrado(s)`;

      subcatsContainer.innerHTML = '';
      if (categoria && categoria.subcategorias && categoria.subcategorias.length) {
        categoria.subcategorias.forEach(sc => {
          const label = createCheckbox('subcategoria', String(sc.id), sc.nome, false);
          subcatsContainer.appendChild(label);
        });
      } else {
        const span = document.createElement('span');
        span.textContent = 'Nenhuma subcategoria cadastrada.';
        subcatsContainer.appendChild(span);
      }

      const tamanhosUnicos = Array.from(
        new Set(
          todosProdutos
            .map(p => p.tamanho)
            .filter(t => t && String(t).trim() !== '')
        )
      ).sort();

      tamanhosContainer.innerHTML = '';
      if (tamanhosUnicos.length) {
        tamanhosUnicos.forEach(tam => {
          const label = createCheckbox('tamanho', String(tam), String(tam), false);
          tamanhosContainer.appendChild(label);
        });
      } else {
        const span = document.createElement('span');
        span.textContent = 'Nenhum tamanho disponível.';
        tamanhosContainer.appendChild(span);
      }

      function atualizarFiltrosEDesenhar() {
        filtros.subcategorias.clear();
        filtros.tamanhos.clear();

        subcatsContainer.querySelectorAll('input[type="checkbox"]').forEach(inp => {
          if (inp.checked) filtros.subcategorias.add(inp.value);
        });

        tamanhosContainer.querySelectorAll('input[type="checkbox"]').forEach(inp => {
          if (inp.checked) filtros.tamanhos.add(inp.value);
        });

        renderProdutos(todosProdutos, filtros);
      }

      subcatsContainer.addEventListener('change', atualizarFiltrosEDesenhar);
      tamanhosContainer.addEventListener('change', atualizarFiltrosEDesenhar);

      sortSelect.addEventListener('change', () => {
        filtros.ordenacao = sortSelect.value;
        renderProdutos(todosProdutos, filtros);
      });

      renderProdutos(todosProdutos, filtros);
    } catch (err) {
      console.error(err);
      infoBox.textContent = 'Erro ao carregar produtos desta categoria.';
    }
  }

  document.addEventListener('DOMContentLoaded', initCategoriaPage);
})();
