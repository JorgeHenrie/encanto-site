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
    const msgList = document.getElementById('bannersMsg');
    const msgForm = document.getElementById('bannerFormMsg');
    const tbody = document.getElementById('bannersBody');
    const form = document.getElementById('novoBannerForm');
    const btnSalvarOrdem = document.getElementById('btnSalvarOrdem');

    const token = localStorage.getItem('authToken');
    const payload = token && parseJwt(token);
    if (!token || !payload || payload.tipo !== 'ADMIN') {
      alert('Apenas administrador pode acessar esta página.');
      window.location.href = 'login.html';
      return;
    }

    async function carregarBanners(){
      msgList.textContent = 'Carregando banners...';
      try{
        const res = await fetch('/admin/banners', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erro ao carregar banners');
        const banners = await res.json();
        renderTabela(banners || []);
        msgList.textContent = '';
      }catch(err){
        console.error(err);
        msgList.textContent = 'Erro ao carregar banners.';
      }
    }

    function renderTabela(lista){
      tbody.innerHTML = '';
      if (!lista.length){
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 9;
        td.textContent = 'Nenhum banner cadastrado.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }
      lista.forEach((b, index) => {
        const tr = document.createElement('tr');
        tr.dataset.id = b.id;
        tr.draggable = true;
        tr.classList.add('draggable-row');

        const tdId = document.createElement('td');
        tdId.textContent = b.id;

        const tdOrdem = document.createElement('td');
        const inpOrdem = document.createElement('input');
        inpOrdem.type = 'number';
        inpOrdem.min = '1';
        inpOrdem.value = b.ordem || 1;
        inpOrdem.className = 'admin-input admin-input--small';
        inpOrdem.name = 'ordem';
        tdOrdem.appendChild(inpOrdem);

        const tdTP = document.createElement('td');
        const inpTP = document.createElement('input');
        inpTP.type = 'text';
        inpTP.value = b.titulo_pequeno || '';
        inpTP.className = 'admin-input';
        inpTP.name = 'titulo_pequeno';
        tdTP.appendChild(inpTP);

        const tdTG = document.createElement('td');
        const inpTG = document.createElement('input');
        inpTG.type = 'text';
        inpTG.value = b.titulo_grande || '';
        inpTG.className = 'admin-input';
        inpTG.name = 'titulo_grande';
        tdTG.appendChild(inpTG);

        const tdTxtBtn = document.createElement('td');
        const inpTxtBtn = document.createElement('input');
        inpTxtBtn.type = 'text';
        inpTxtBtn.value = b.texto_botao || 'CONFIRA';
        inpTxtBtn.className = 'admin-input';
        inpTxtBtn.name = 'texto_botao';
        tdTxtBtn.appendChild(inpTxtBtn);

        const tdLinkBtn = document.createElement('td');
        const inpLinkBtn = document.createElement('input');
        inpLinkBtn.type = 'text';
        inpLinkBtn.value = b.link_botao || '#';
        inpLinkBtn.className = 'admin-input';
        inpLinkBtn.name = 'link_botao';
        tdLinkBtn.appendChild(inpLinkBtn);

        const tdImg = document.createElement('td');
        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'banner-img-wrapper';
        if (b.imagem_url){
          const img = document.createElement('img');
          img.src = b.imagem_url;
          img.alt = 'Preview do banner';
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
        chkAtivo.checked = b.ativo !== false;
        chkAtivo.name = 'ativo';
        tdAtivo.appendChild(chkAtivo);

        const tdAcoes = document.createElement('td');
        const btnSalvar = document.createElement('button');
        btnSalvar.type = 'button';
        btnSalvar.textContent = 'Salvar';
        btnSalvar.className = 'btn-primary btn-small btn-salvar-banner';
        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-danger btn-small btn-excluir-banner';
        tdAcoes.appendChild(btnSalvar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdId);
        tr.appendChild(tdOrdem);
        tr.appendChild(tdTP);
        tr.appendChild(tdTG);
        tr.appendChild(tdTxtBtn);
        tr.appendChild(tdLinkBtn);
        tr.appendChild(tdImg);
        tr.appendChild(tdAtivo);
        tr.appendChild(tdAcoes);
        tbody.appendChild(tr);
      });
    }

    async function salvarBanner(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      const ordem = Number(tr.querySelector('input[name="ordem"]').value) || 1;
      const titulo_pequeno = tr.querySelector('input[name="titulo_pequeno"]').value.trim();
      const titulo_grande = tr.querySelector('input[name="titulo_grande"]').value.trim();
      const texto_botao = tr.querySelector('input[name="texto_botao"]').value.trim() || 'CONFIRA';
      const link_botao = tr.querySelector('input[name="link_botao"]').value.trim() || '#';
      const ativo = tr.querySelector('input[name="ativo"]').checked;

      const fd = new FormData();
      fd.append('ordem', ordem);
      fd.append('titulo_pequeno', titulo_pequeno);
      fd.append('titulo_grande', titulo_grande);
      fd.append('texto_botao', texto_botao);
      fd.append('link_botao', link_botao);
      fd.append('ativo', ativo ? 'true' : 'false');
      const fileInput = tr.querySelector('input[type="file"][name="imagem"]');
      if (fileInput && fileInput.files && fileInput.files[0]){
        fd.append('imagem', fileInput.files[0]);
      }

      try{
        const res = await fetch(`/admin/banners/${id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: fd
        });
        if (!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao salvar banner');
        }
        msgList.textContent = `Banner ${id} salvo com sucesso.`;
        await carregarBanners();
      }catch(err){
        console.error(err);
        msgList.textContent = `Erro ao salvar banner: ${err.message}`;
      }
    }

    async function excluirBanner(tr){
      const id = Number(tr.dataset.id);
      if (!id) return;
      if (!confirm(`Tem certeza que deseja excluir (desativar) o banner ${id}?`)) return;
      try{
        const res = await fetch(`/admin/banners/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao excluir banner');
        }
        msgList.textContent = `Banner ${id} excluído (desativado).`;
        await carregarBanners();
      }catch(err){
        console.error(err);
        msgList.textContent = `Erro ao excluir banner: ${err.message}`;
      }
    }

    tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr');
      if (!tr) return;
      if (e.target.classList.contains('btn-salvar-banner')){
        salvarBanner(tr);
      }else if (e.target.classList.contains('btn-excluir-banner')){
        excluirBanner(tr);
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msgForm.textContent = '';
      const ordem = Number(document.getElementById('novoOrdem').value) || 1;
      const titulo_pequeno = document.getElementById('novoTituloPequeno').value.trim();
      const titulo_grande = document.getElementById('novoTituloGrande').value.trim();
      const texto_botao = document.getElementById('novoTextoBotao').value.trim() || 'CONFIRA';
      const link_botao = document.getElementById('novoLinkBotao').value.trim() || '#';
      const imagemArquivo = document.getElementById('novoImagemArquivo');
      const ativo = document.getElementById('novoAtivo').checked;

      if (!titulo_pequeno || !titulo_grande || !imagemArquivo || !imagemArquivo.files || !imagemArquivo.files[0]){
        msgForm.textContent = 'Preencha títulos e selecione uma imagem.';
        return;
      }

      const fd = new FormData();
      fd.append('ordem', ordem);
      fd.append('titulo_pequeno', titulo_pequeno);
      fd.append('titulo_grande', titulo_grande);
      fd.append('texto_botao', texto_botao);
      fd.append('link_botao', link_botao);
      fd.append('ativo', ativo ? 'true' : 'false');
      fd.append('imagem', imagemArquivo.files[0]);

      try{
        const res = await fetch('/admin/banners', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: fd
        });
        if (!res.ok){
          const data = await res.json().catch(()=>({}));
          throw new Error(data.error || 'Erro ao cadastrar banner');
        }
        msgForm.textContent = 'Banner cadastrado com sucesso.';
        form.reset();
        document.getElementById('novoTextoBotao').value = 'CONFIRA';
        document.getElementById('novoLinkBotao').value = '#';
        document.getElementById('novoAtivo').checked = true;
        await carregarBanners();
      }catch(err){
        console.error(err);
        msgForm.textContent = `Erro ao cadastrar banner: ${err.message}`;
      }
    });

    // Drag and drop para reordenar linhas
    let dragSrc = null;

    tbody.addEventListener('dragstart', (e) => {
      const tr = e.target.closest('tr');
      if (!tr || !tr.dataset.id) return;
      dragSrc = tr;
      tr.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });

    tbody.addEventListener('dragover', (e) => {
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

    tbody.addEventListener('dragend', () => {
      if (dragSrc) dragSrc.classList.remove('dragging');
      dragSrc = null;
      atualizarOrdemVisual();
    });

    function atualizarOrdemVisual(){
      const linhas = Array.from(tbody.querySelectorAll('tr[data-id]'));
      linhas.forEach((tr, idx) => {
        const inputOrdem = tr.querySelector('input[name="ordem"]');
        if (inputOrdem) inputOrdem.value = idx + 1;
      });
    }

    if (btnSalvarOrdem){
      btnSalvarOrdem.addEventListener('click', async () => {
        const linhas = Array.from(tbody.querySelectorAll('tr[data-id]'));
        if (!linhas.length) return;
        msgList.textContent = 'Salvando ordenação...';
        for (const tr of linhas){
          await salvarBanner(tr);
        }
        msgList.textContent = 'Ordenação salva.';
      });
    }

    await carregarBanners();
  }
})();
