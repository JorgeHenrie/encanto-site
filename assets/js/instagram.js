document.addEventListener('DOMContentLoaded', async () => {
    const track = document.querySelector('.instagram-track');
    const prevBtn = document.querySelector('.instagram-prev');
    const nextBtn = document.querySelector('.instagram-next');

    if (!track || !prevBtn || !nextBtn) return;

    let index = 0;
    const cardWidth = 280; // alinhado com outros sliders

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
        const res = await fetch('/secoes-home?secao=instagram');
        if (!res.ok) throw new Error('Erro ao carregar Instagram');
        const itens = await res.json();
        track.innerHTML = '';
        // tenta buscar link do cadastro de redes sociais, cai no padrão se der erro
        let instaLink = 'https://www.instagram.com/lojaencanto.modaintima1?igsh=cXhibW0zdTJpOXQw';
        try {
            const redesRes = await fetch('/redes-sociais');
            if (redesRes.ok) {
                const redes = await redesRes.json();
                const ig = (redes || []).find(r => (r.nome || '').toLowerCase() === 'instagram');
                if (ig && ig.url) instaLink = ig.url;
            }
        } catch (e) {
            console.warn('Falha ao carregar redes-sociais, usando link padrão do Instagram');
        }
        (itens || []).forEach(item => {
            if (!item.imagem_url) return;
            const card = document.createElement('div');
            card.className = 'insta-card';
            const a = document.createElement('a');
            a.href = item.link_url || instaLink;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            const img = document.createElement('img');
            img.src = item.imagem_url;
            img.alt = item.titulo || 'Instagram';
            a.appendChild(img);
            card.appendChild(a);
            track.appendChild(card);
        });
    } catch (err) {
        console.error(err);
    }

    setInterval(() => {
        if (!track.children.length) return;
        index = index < track.children.length - 3 ? index + 1 : 0;
        moveSlider();
    }, 4200);
});
