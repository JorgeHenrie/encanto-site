document.addEventListener('DOMContentLoaded', async () => {
  const container = document.querySelector('.categorias-container');
  try {
    const res = await fetch('/categorias');
    if (!res.ok) {
      console.error('GET /categorias returned', res.status);
      return;
    }
    const cats = await res.json();
    console.debug('categorias_ui: fetched categorias', cats && cats.length, cats);
      // Se a API retornou objetos com `subcategorias`, usamos estrutura relacional
      let root = {};
      if (cats && cats.length > 0 && Object.prototype.hasOwnProperty.call(cats[0], 'subcategorias')) {
        // transformar em tree compatível com o código existente
        root.children = {};
        for (const c of cats) {
          const topName = c.nome;
          root.children[topName] = { name: topName, children: {}, ids: [c.id], descricao: c.descricao };
          // montar subcategorias hierarquia (parent_id)
          const subs = c.subcategorias || [];
          // criar map id->node for nesting
          const subMap = new Map();
          for (const s of subs) {
            subMap.set(s.id, { name: s.nome, children: {}, ids: [s.id], descricao: s.descricao, parent_id: s.parent_id });
          }
          // attach nodes to parents (parent_id) or to root.children[topName]
          for (const [id, node] of subMap.entries()) {
            if (node.parent_id) {
              const parentNode = subMap.get(node.parent_id);
              if (parentNode) parentNode.children[node.name] = node;
              else root.children[topName].children[node.name] = node; // fallback
            } else {
              root.children[topName].children[node.name] = node;
            }
          }
        }
      } else {
        // construir árvore a partir de nomes com '/'
        root = {};
        for (const c of cats) {
          const parts = c.nome.split('/').map(s => s.trim()).filter(Boolean);
          let node = root;
          for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            node.children = node.children || {};
            if (!node.children[part]) node.children[part] = { name: part, children: {}, ids: [] };
            node = node.children[part];
            if (i === parts.length - 1) node.ids.push(c.id);
          }
        }
      }

    // buildList: cria ul/li recursivamente (usada tanto no painel quanto no main-nav)
    function buildList(n) {
      const ul = document.createElement('ul');
      ul.className = 'dropdown-ul';
      for (const childKey of Object.keys(n.children || {})) {
        const item = n.children[childKey];
        const li = document.createElement('li');
        // title + link
        const titleWrap = document.createElement('div');
        titleWrap.className = 'submenu-toggle';
        const a = document.createElement('a');
        const id = item.ids && item.ids[0] ? item.ids[0] : '';
        a.href = id ? `categoria.html?categoriaId=${id}` : '#';
        a.textContent = item.name;
        titleWrap.appendChild(a);
        // caret if has children
        if (item.children && Object.keys(item.children).length > 0) {
          const caret = document.createElement('span');
          caret.className = 'caret';
          caret.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">\n                <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>\n              </svg>';
          titleWrap.appendChild(caret);
        }
        li.appendChild(titleWrap);
        if (item.children && Object.keys(item.children).length > 0) {
          const childUl = buildList(item);
          childUl.classList.add('submenu');
          li.appendChild(childUl);
          // toggle on title click (for mobile/keyboard)
          titleWrap.addEventListener('click', (e) => {
            if (e.target.tagName.toLowerCase() === 'a') return;
            e.preventDefault();
            li.classList.toggle('open');
          });
        }
        ul.appendChild(li);
      }
      return ul;
    }

    function renderNode(node) {
      const ul = document.createElement('ul');
      ul.className = 'cat-list';
      for (const key of Object.keys(node.children || {})) {
        const item = node.children[key];
        const li = document.createElement('li');
        li.className = 'cat-item';
        // title and nested children for left panel
        const id = item.ids && item.ids[0] ? item.ids[0] : '';
        const titleWrap = document.createElement('div');
        titleWrap.className = 'submenu-toggle';
        const a = document.createElement('a');
        a.href = id ? `categoria.html?categoriaId=${id}` : '#';
        a.textContent = item.name;
        titleWrap.appendChild(a);
        if (item.children && Object.keys(item.children).length > 0) {
          const caret = document.createElement('span');
          caret.className = 'caret';
          caret.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">\n                <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>\n              </svg>';
          titleWrap.appendChild(caret);
          const child = renderNode(item);
          child.classList.add('submenu');
          li.appendChild(child);
          titleWrap.addEventListener('click', (e)=>{ if (e.target.tagName.toLowerCase()==='a') return; e.preventDefault(); li.classList.toggle('open'); });
        }
        li.appendChild(titleWrap);
        ul.appendChild(li);
      }
      return ul;
    }

    // limpar e inserir na seção central (se existir)
    if (container) {
      container.innerHTML = '';
      const tree = renderNode(root);
      if (tree) container.appendChild(tree);
    }
    // também popular o menu principal (main-nav) com dropdowns
    const mainNav = document.querySelector('.main-nav');
    if (mainNav) {
      mainNav.innerHTML = '';
      const topKeys = Object.keys(root.children || {});
      console.debug('categorias_ui: mainNav top keys', topKeys);
      for (const key of topKeys) {
        const node = root.children[key];
        const hasChildren = node && Object.keys(node.children || {}).length > 0;
        if (!hasChildren) {
          const a = document.createElement('a');
          const id = node.ids && node.ids[0] ? node.ids[0] : '';
          a.href = id ? `categoria.html?categoriaId=${id}` : '#';
          a.textContent = node.name;
          mainNav.appendChild(a);
          continue;
        }
        const wrapper = document.createElement('div');
        wrapper.className = 'dropdown';
        const btn = document.createElement('button');
        btn.className = 'dropbtn';
        btn.type = 'button';
        btn.textContent = node.name;
        wrapper.appendChild(btn);
        const menu = document.createElement('div');
        menu.className = 'dropdown-content dark';
        // render nested children as lists
        function buildList(n) {
          const ul = document.createElement('ul');
          ul.className = 'dropdown-ul';
          for (const childKey of Object.keys(n.children || {})) {
            const it = n.children[childKey];
            const li = document.createElement('li');
            const a = document.createElement('a');
            const id = it.ids && it.ids[0] ? it.ids[0] : '';
            a.href = id ? `categoria.html?categoriaId=${id}` : '#';
            a.textContent = it.name;
            li.appendChild(a);
            if (it.children && Object.keys(it.children).length > 0) {
              li.appendChild(buildList(it));
            }
            ul.appendChild(li);
          }
          return ul;
        }
        menu.appendChild(buildList(node));
        wrapper.appendChild(menu);
        // click to toggle for mobile
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          wrapper.classList.toggle('open');
        });
        mainNav.appendChild(wrapper);
      }
      // close any open dropdown when clicking outside
      document.addEventListener('click', () => document.querySelectorAll('.dropdown.open').forEach(d=>d.classList.remove('open')));
    }
  } catch (err) {
    console.error('Erro categorias', err);
  }
});
