document.addEventListener('DOMContentLoaded', async () => {
    const slidesContainer = document.querySelector('.banner-slider .slides');
    const dotsContainer = document.querySelector('.banner-slider .dots');
    const nextBtn = document.querySelector('.banner-slider .next');
    const prevBtn = document.querySelector('.banner-slider .prev');
    if (!slidesContainer || !dotsContainer || !nextBtn || !prevBtn) return;

    let currentIndex = 0;
    let slides = [];
    let dots = [];

    function showSlide(index) {
        if (!slides.length) return;
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
            if (dots[i]) dots[i].classList.toggle('active', i === index);
        });
    }

    function nextSlide() {
        if (!slides.length) return;
        currentIndex = (currentIndex + 1) % slides.length;
        showSlide(currentIndex);
    }

    function prevSlide() {
        if (!slides.length) return;
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        showSlide(currentIndex);
    }

    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    try {
        const res = await fetch('/banners');
        if (!res.ok) throw new Error('Erro ao carregar banners');
        const data = await res.json();
        const banners = Array.isArray(data) ? data : [];

        slidesContainer.innerHTML = '';
        dotsContainer.innerHTML = '';

        banners.forEach((b, idx) => {
            const slide = document.createElement('div');
            slide.className = 'slide';
            if (idx === 0) slide.classList.add('active');

            const img = document.createElement('img');
            img.src = b.imagem_url || '/assets/images/banner1.jpg';
            img.alt = b.titulo_grande || 'Banner';

            const content = document.createElement('div');
            content.className = 'slide-content';
            const h2 = document.createElement('h2');
            h2.textContent = b.titulo_pequeno || '';
            const h1 = document.createElement('h1');
            h1.textContent = b.titulo_grande || '';
            const btn = document.createElement('a');
            btn.className = 'btn-banner';
            btn.href = b.link_botao || '#';
            btn.textContent = b.texto_botao || 'CONFIRA';
            content.appendChild(h2);
            content.appendChild(h1);
            content.appendChild(btn);

            slide.appendChild(img);
            slide.appendChild(content);
            slidesContainer.appendChild(slide);

            const dot = document.createElement('span');
            dot.className = 'dot';
            if (idx === 0) dot.classList.add('active');
            dot.addEventListener('click', () => {
                currentIndex = idx;
                showSlide(currentIndex);
            });
            dotsContainer.appendChild(dot);
        });

        slides = Array.from(slidesContainer.querySelectorAll('.slide'));
        dots = Array.from(dotsContainer.querySelectorAll('.dot'));

        if (slides.length) {
            showSlide(0);
            setInterval(nextSlide, 5000);
        }
    } catch (err) {
        console.error(err);
    }
});

