document.addEventListener('DOMContentLoaded', async () => {
    const track = document.querySelector('.colecoes-track');
    const prevBtn = document.querySelector('.colecoes-prev');
    const nextBtn = document.querySelector('.colecoes-next');

    if (!track || !prevBtn || !nextBtn) return;

    let index = 0;
    const cardWidth = 280; // largura + gap

    function moveSlider() {
        track.style.transform = `translateX(${-index * cardWidth}px)`;
    }

    nextBtn.addEventListener('click', () => {
        if (index < track.children.length - 3) {
            index++;
            moveSlider();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (index > 0) {
            index--;
            moveSlider();
        }
    });

    try {
        const res = await fetch('/secoes-home?secao=colecoes');
        if (!res.ok) throw new Error('Erro ao carregar coleções');
        const itens = await res.json();
        track.innerHTML = '';
        (itens || []).forEach(item => {
            if (!item.imagem_url) return;
            const card = document.createElement('div');
            card.className = 'colecao-card';
            const img = document.createElement('img');
            img.src = item.imagem_url;
            img.alt = item.titulo || 'Coleção';
            const h3 = document.createElement('h3');
            h3.textContent = item.titulo || '';
            card.appendChild(img);
            card.appendChild(h3);
            track.appendChild(card);
        });
    } catch (err) {
        console.error(err);
    }

    setInterval(() => {
        if (!track.children.length) return;
        index = index < track.children.length - 3 ? index + 1 : 0;
        moveSlider();
    }, 4500);
});
