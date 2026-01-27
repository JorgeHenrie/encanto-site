document.addEventListener('DOMContentLoaded', async () => {
	const grid = document.getElementById('produtosGrid');
	if (!grid) return;

	try {
		const res = await fetch('/produtos');
		if (!res.ok) {
			console.error('GET /produtos retornou', res.status);
			grid.innerHTML = '<p>Não foi possível carregar os produtos.</p>';
			return;
		}

		const produtos = await res.json();
		if (!Array.isArray(produtos) || produtos.length === 0) {
			grid.innerHTML = '<p>Nenhum produto cadastrado ainda.</p>';
			return;
		}

		grid.innerHTML = '';
		produtos.forEach(p => {
			const card = document.createElement('article');
			card.className = 'produto-card';

			const img = document.createElement('img');
			img.alt = p.nome || 'Produto';
			// se vier imagem_url do backend, usar, senão placeholder
			if (p.imagem_url) {
				img.src = p.imagem_url;
			} else {
				img.src = '../assets/images/lingerie1.jpg';
			}

			const title = document.createElement('h3');
			title.textContent = p.nome || 'Produto sem nome';

			const price = document.createElement('p');
			const precoNum = Number(p.preco || 0);
			price.className = 'preco';
			price.textContent = precoNum.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

			card.appendChild(img);
			card.appendChild(title);
			card.appendChild(price);

			grid.appendChild(card);
		});
	} catch (err) {
		console.error('Erro ao carregar produtos', err);
		grid.innerHTML = '<p>Erro de rede ao carregar produtos.</p>';
	}
});
