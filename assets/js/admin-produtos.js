// Página simples de admin para cadastrar produtos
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

  document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('produtoForm');
    const msg = document.getElementById('msg');
    const selectSub = document.getElementById('subcategoria');
    const importForm = document.getElementById('importForm');
    const csvFileInput = document.getElementById('csvFile');
    const importMsg = document.getElementById('importMsg');
    const imagemInput = document.getElementById('imagem');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN') {
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    // carregar subcategorias a partir de /categorias
    try {
      const res = await fetch('/categorias');
      if (!res.ok) throw new Error('Falha ao carregar categorias');
      const cats = await res.json();
      const options = [];
      (cats || []).forEach(c => {
        (c.subcategorias || []).forEach(s => {
          options.push({ id: s.id, label: `${c.nome} / ${s.nome}` });
        });
      });
      selectSub.innerHTML = '';
      if (options.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Nenhuma subcategoria cadastrada';
        selectSub.appendChild(opt);
        selectSub.disabled = true;
      } else {
        const first = document.createElement('option');
        first.value = '';
        first.textContent = 'Selecione...';
        selectSub.appendChild(first);
        options.forEach(o => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.label;
          selectSub.appendChild(opt);
        });
      }
    } catch (err) {
      console.error(err);
      selectSub.innerHTML = '<option value="">Erro ao carregar</option>';
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      const nome = document.getElementById('nome').value;
      const descricao = document.getElementById('descricao').value;
      const preco = document.getElementById('preco').value;
      const estoque = document.getElementById('estoque').value;
      const tamanho = document.getElementById('tamanho') ? document.getElementById('tamanho').value : '';
      const precoAtacado = document.getElementById('preco_atacado') ? document.getElementById('preco_atacado').value : '';
      const custoAdicional = document.getElementById('custo_adicional') ? document.getElementById('custo_adicional').value : '';
      const juros = document.getElementById('juros') ? document.getElementById('juros').value : '';
      const custoFixo = document.getElementById('custo_fixo') ? document.getElementById('custo_fixo').value : '';
      const custoTotal = document.getElementById('custo_total') ? document.getElementById('custo_total').value : '';
      const margem = document.getElementById('margem') ? document.getElementById('margem').value : '';
      const subcategoriaId = selectSub.value;

      if (!subcategoriaId) {
        msg.textContent = 'Escolha uma subcategoria.';
        return;
      }

      const formData = new FormData();
      formData.append('nome', nome);
      formData.append('descricao', descricao);
      formData.append('preco', preco || '0');
      formData.append('estoque', estoque || '0');
      formData.append('subcategoria_id', subcategoriaId);
      if (tamanho) formData.append('tamanho', tamanho);
      if (precoAtacado) formData.append('preco_atacado', precoAtacado);
      if (custoAdicional) formData.append('custo_adicional', custoAdicional);
      if (juros) formData.append('juros', juros);
      if (custoFixo) formData.append('custo_fixo', custoFixo);
      if (custoTotal) formData.append('custo_total', custoTotal);
      if (margem) formData.append('margem', margem);

      if (imagemInput && imagemInput.files && imagemInput.files[0]) {
        formData.append('imagem', imagemInput.files[0]);
      }
      try {
        const res = await fetch('/produtos', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        if (!res.ok) {
          const err = await res.json().catch(()=>({}));
          msg.textContent = err.error || 'Erro ao salvar produto';
          return;
        }
        msg.textContent = 'Produto salvo com sucesso!';
        form.reset();
      } catch (err) {
        console.error(err);
        msg.textContent = 'Erro de rede ao salvar produto';
      }
    });

    // importação CSV
    if (importForm && csvFileInput) {
      importForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        importMsg.textContent = '';
        const file = csvFileInput.files[0];
        if (!file) {
          importMsg.textContent = 'Selecione um arquivo CSV.';
          return;
        }
        const formData = new FormData();
        formData.append('file', file);
        try {
          const res = await fetch('/produtos/import', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
            },
            body: formData
          });
          const data = await res.json().catch(()=>({}));
          if (!res.ok || !data.success) {
            importMsg.textContent = data.error || 'Erro ao importar produtos';
            return;
          }
          importMsg.textContent = `Importação concluída. Produtos importados: ${data.imported}.`;
          importForm.reset();
        } catch (err) {
          console.error(err);
          importMsg.textContent = 'Erro de rede ao importar produtos';
        }
      });
    }
  });
})();
