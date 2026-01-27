document.addEventListener('DOMContentLoaded', async () => {
    const track = document.querySelector('.encantos-track');
    const prevBtn = document.querySelector('.encanto-prev');
    const nextBtn = document.querySelector('.encanto-next');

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
        const res = await fetch('/secoes-home?secao=encantos');
        if (!res.ok) throw new Error('Erro ao carregar encantos');
        const itens = await res.json();
        track.innerHTML = '';
        (itens || []).forEach(item => {
            if (!item.imagem_url) return;
            const card = document.createElement('div');
            card.className = 'encanto-card';
            const img = document.createElement('img');
            img.src = item.imagem_url;
            img.alt = item.titulo || 'Encanto';
            const h3 = document.createElement('h3');
            h3.textContent = item.titulo || '';
            const p = document.createElement('p');
            p.textContent = item.subtitulo || item.descricao || '';
            card.appendChild(img);
            card.appendChild(h3);
            card.appendChild(p);
            track.appendChild(card);
        });
    } catch (err) {
        console.error(err);
    }

    setInterval(() => {
        if (!track.children.length) return;
        index = index < track.children.length - 3 ? index + 1 : 0;
        moveSlider();
    }, 4000);
});
