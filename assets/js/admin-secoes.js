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
    const selecaoSecao = document.getElementById('selecaoSecao');
    const tabelaBody = document.getElementById('secoesBody');
    const msgList = document.getElementById('secoesMsg');
    const msgForm = document.getElementById('secoesFormMsg');
    const form = document.getElementById('novaSecaoForm');
    const btnSalvarOrdem = document.getElementById('btnSalvarOrdemSecao');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN'){
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    async function carregarItens(){
      const secao = selecaoSecao.value;
      msgList.textContent = 'Carregando itens...';
      try{
        const res = await fetch(`/admin/secoes-home?secao=${encodeURIComponent(secao)}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erro ao carregar itens');
        const itens = await res.json();
        renderTabela(itens || []);
        msgList.textContent = '';
      }catch(err){
        console.error(err);
        msgList.textContent = 'Erro ao carregar itens da seção.';
      }
    }

    function renderTabela(lista){
      tabelaBody.innerHTML = '';
      if (!lista.length){
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 9;
        td.textContent = 'Nenhum item cadastrado para esta seção.';
        tr.appendChild(td);
        tabelaBody.appendChild(tr);
        return;
      }
      lista.forEach((item) => {
        const tr = document.createElement('tr');
        tr.dataset.id = item.id;
        tr.draggable = true;
        tr.classList.add('draggable-row');

        const tdId = document.createElement('td');
        tdId.textContent = item.id;

        const tdOrdem = document.createElement('td');
        const inpOrdem = document.createElement('input');
        inpOrdem.type = 'number';
        inpOrdem.min = '1';
        inpOrdem.value = item.ordem || 1;
        inpOrdem.className = 'admin-input admin-input--small';
        inpOrdem.name = 'ordem';
        tdOrdem.appendChild(inpOrdem);

        const tdTitulo = document.createElement('td');
        const inpTitulo = document.createElement('input');
        inpTitulo.type = 'text';
        inpTitulo.value = item.titulo || '';
        inpTitulo.className = 'admin-input';
        inpTitulo.name = 'titulo';
        tdTitulo.appendChild(inpTitulo);

        const tdSub = document.createElement('td');
        const inpSub = document.createElement('input');
        inpSub.type = 'text';
        inpSub.value = item.subtitulo || '';
        inpSub.className = 'admin-input';
        inpSub.name = 'subtitulo';
        tdSub.appendChild(inpSub);

        const tdDesc = document.createElement('td');
        const inpDesc = document.createElement('input');
        inpDesc.type = 'text';
        inpDesc.value = item.descricao || '';
        inpDesc.className = 'admin-input';
        inpDesc.name = 'descricao';
        tdDesc.appendChild(inpDesc);

        const tdLink = document.createElement('td');
        const inpLink = document.createElement('input');
        inpLink.type = 'text';
        inpLink.value = item.link_url || '';
        inpLink.className = 'admin-input';
        inpLink.name = 'link_url';
        tdLink.appendChild(inpLink);

        const tdImg = document.createElement('td');
        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'banner-img-wrapper';
        if (item.imagem_url){
          const img = document.createElement('img');
          img.src = item.imagem_url;
          img.alt = 'Preview';
          img.className = 'banner-thumb';
          imgWrapper.appendChild(img);
        } else {
          const span = document.createElement('span');
          span.textContent = 'Sem imagem';
          span.className = 'banner-noimage';
          imgWrapper.appendChild(span);
        }
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.name = 'imagem';
        tdImg.appendChild(imgWrapper);
        tdImg.appendChild(fileInput);

        const tdAtivo = document.createElement('td');
        const chkAtivo = document.createElement('input');
        chkAtivo.type = 'checkbox';
        chkAtivo.checked = item.ativo !== false;
        chkAtivo.name = 'ativo';
        tdAtivo.appendChild(chkAtivo);

        const tdAcoes = document.createElement('td');
        const btnSalvar = document.createElement('button');
        btnSalvar.type = 'button';
        btnSalvar.textContent = 'Salvar';
        btnSalvar.className = 'btn-primary btn-small btn-salvar-item';
        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-danger btn-small btn-excluir-item';
        tdAcoes.appendChild(btnSalvar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdId);
        tr.appendChild(tdOrdem);
        tr.appendChild(tdTitulo);
        tr.appendChild(tdSub);
        tr.appendChild(tdDesc);
        tr.appendChild(tdLink);
        tr.appendChild(tdImg);
        tr.appendChild(tdAtivo);
        tr.appendChild(tdAcoes);
        tabelaBody.appendChild(tr);
      });
    }

    async function salvarLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      const ordem = Number(tr.querySelector('input[name="ordem"]').value) || 1;
      const titulo = tr.querySelector('input[name="titulo"]').value.trim();
      const subtitulo = tr.querySelector('input[name="subtitulo"]').value.trim();
      const descricao = tr.querySelector('input[name="descricao"]').value.trim();
      const link_url = tr.querySelector('input[name="link_url"]').value.trim();
      const ativo = tr.querySelector('input[name="ativo"]').checked;

      const fd = new FormData();
      fd.append('ordem', ordem);
      fd.append('titulo', titulo);
      fd.append('subtitulo', subtitulo);
      fd.append('descricao', descricao);
      fd.append('link_url', link_url);
      fd.append('ativo', ativo ? 'true' : 'false');

      const fileInput = tr.querySelector('input[type="file"][name="imagem"]');
      if (fileInput && fileInput.files && fileInput.files[0]){
        fd.append('imagem', fileInput.files[0]);
      }

      try{
        const res = await fetch(`/admin/secoes-home/${id}`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}` },
          body: fd
        });
        if (!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao salvar item');
        }
        msgList.textContent = `Item ${id} salvo com sucesso.`;
        await carregarItens();
      }catch(err){
        console.error(err);
        msgList.textContent = `Erro ao salvar item: ${err.message}`;
      }
    }

    async function excluirLinha(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      if (!confirm('Tem certeza que deseja excluir (desativar) este item?')) return;
      try{
        const res = await fetch(`/admin/secoes-home/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao excluir');
        }
        msgList.textContent = `Item ${id} excluído (desativado).`;
        await carregarItens();
      }catch(err){
        console.error(err);
        msgList.textContent = `Erro ao excluir item: ${err.message}`;
      }
    }

    tabelaBody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr');
      if (!tr) return;
      if (e.target.classList.contains('btn-salvar-item')){
        salvarLinha(tr);
      }else if (e.target.classList.contains('btn-excluir-item')){
        excluirLinha(tr);
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msgForm.textContent = '';
      const secao = document.getElementById('novaSecao').value;
      const ordem = Number(document.getElementById('novaOrdemSecao').value) || 1;
      const titulo = document.getElementById('novoTituloSecao').value.trim();
      const subtitulo = document.getElementById('novoSubtituloSecao').value.trim();
      const descricao = document.getElementById('novaDescricaoSecao').value.trim();
      const link_url = document.getElementById('novoLinkSecao').value.trim();
      const imagemInput = document.getElementById('novaImagemSecao');
      const ativo = document.getElementById('novoAtivoSecao').checked;

      if (!imagemInput || !imagemInput.files || !imagemInput.files[0]){
        msgForm.textContent = 'Selecione uma imagem.';
        return;
      }

      const fd = new FormData();
      fd.append('secao', secao);
      fd.append('ordem', ordem);
      fd.append('titulo', titulo);
      fd.append('subtitulo', subtitulo);
      fd.append('descricao', descricao);
      fd.append('link_url', link_url);
      fd.append('ativo', ativo ? 'true' : 'false');
      fd.append('imagem', imagemInput.files[0]);

      try{
        const res = await fetch('/admin/secoes-home', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: fd
        });
        if (!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao cadastrar item');
        }
        msgForm.textContent = 'Item cadastrado com sucesso.';
        form.reset();
        document.getElementById('novaSecao').value = selecaoSecao.value;
        document.getElementById('novoAtivoSecao').checked = true;
        await carregarItens();
      }catch(err){
        console.error(err);
        msgForm.textContent = `Erro ao cadastrar item: ${err.message}`;
      }
    });

    // Drag and drop para reordenar
    let dragSrc = null;

    tabelaBody.addEventListener('dragstart', (e) => {
      const tr = e.target.closest('tr');
      if (!tr || !tr.dataset.id) return;
      dragSrc = tr;
      tr.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });

    tabelaBody.addEventListener('dragover', (e) => {
      if (!dragSrc) return;
      e.preventDefault();
      const tr = e.target.closest('tr');
      if (!tr || tr === dragSrc) return;
      const rect = tr.getBoundingClientRect();
      const offset = e.clientY - rect.top;
      const half = rect.height / 2;
      if (offset > half) {
        tr.after(dragSrc);
      } else {
        tr.before(dragSrc);
      }
    });

    tabelaBody.addEventListener('dragend', () => {
      if (dragSrc) dragSrc.classList.remove('dragging');
      dragSrc = null;
      atualizarOrdemVisual();
    });

    function atualizarOrdemVisual(){
      const linhas = Array.from(tabelaBody.querySelectorAll('tr[data-id]'));
      linhas.forEach((tr, idx) => {
        const inputOrdem = tr.querySelector('input[name="ordem"]');
        if (inputOrdem) inputOrdem.value = idx + 1;
      });
    }

    if (btnSalvarOrdem){
      btnSalvarOrdem.addEventListener('click', async () => {
        const linhas = Array.from(tabelaBody.querySelectorAll('tr[data-id]'));
        if (!linhas.length) return;
        msgList.textContent = 'Salvando ordenação...';
        for (const tr of linhas){
          await salvarLinha(tr);
        }
        msgList.textContent = 'Ordenação salva.';
      });
    }

    selecaoSecao.addEventListener('change', () => {
      carregarItens();
    });

    await carregarItens();
  }
})();
