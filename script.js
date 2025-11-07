// === HEADER / NAV ===
const burgerBtn = document.querySelector('.burger__btn');
const nav = document.querySelector('.nav');
const navItems = document.querySelectorAll('.nav__item');
const headerLogo = document.querySelectorAll('.logo');

burgerBtn.addEventListener('click', () => {
  nav.classList.toggle('nav__active');
  burgerBtn.classList.toggle('burger__btn-active');
  document.body.classList.toggle('no-scroll');

  headerLogo.forEach(item => {
    item.classList.toggle('logo__hidden');
  });
});

navItems.forEach(item => {
  item.addEventListener('click', () => {
    nav.classList.toggle('nav__active');
    burgerBtn.classList.toggle('burger__btn-active');
    document.body.classList.remove('no-scroll');
  });
});

const year = document.querySelector('.year');
if (year) year.textContent = new Date().getFullYear();

// === LIBRARY HOVER (DESKTOP ONLY) ===
const libraryWrapp = document.querySelector('.library__wrapp');
if (libraryWrapp) {
  const mediaQuery = window.matchMedia('(min-width: 1200px)');

  function handleHoverEvents() {
    const items = libraryWrapp.querySelectorAll('.library__item');
    items.forEach(item => {
      item.addEventListener('mouseover', () => {
        const activeItem = libraryWrapp.querySelector('.library__active');
        if (activeItem && activeItem !== item) {
          activeItem.classList.remove('library__active');
        }
        item.classList.add('library__active');
      });
    });
  }

  function removeHoverEvents() {
    const items = libraryWrapp.querySelectorAll('.library__item');
    items.forEach(item => {
      const newItem = item.cloneNode(true);
      item.parentNode.replaceChild(newItem, item);
    });
  }

  if (mediaQuery.matches) handleHoverEvents();
  mediaQuery.addEventListener('change', (event) => {
    if (event.matches) handleHoverEvents();
    else removeHoverEvents();
  });
}

// === SLIDER ===
document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector(".slider__track");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const prevBtn = document.querySelector(".slider__btn.prev");
  const nextBtn = document.querySelector(".slider__btn.next");
  const viewport = document.querySelector(".slider__viewport");

  if (!track || slides.length === 0 || !prevBtn || !nextBtn || !viewport) return;

  // Базовые настройки
  const baseConfig = {
    slideWidth: parseInt(viewport.dataset.slideWidth) || 636,
    activeSlideWidth: parseInt(viewport.dataset.activeSlideWidth) || 636,
    gap: parseInt(viewport.dataset.gap) || 166,
    visibleSlides: parseInt(viewport.dataset.visibleSlides) || 3
  };

  // Мобильная конфигурация (для экранов ≤ 850px)
  const mobileConfig = {
    slideWidth: 280,
    activeSlideWidth: 280, // Активный слайд той же ширины
    gap: 10,
    visibleSlides: 1 // Показываем один слайд для центрирования
  };

  const originalLength = slides.length;
  let currentConfig = { ...baseConfig };
  let viewportWidth = viewport.offsetWidth;

  let initialIndex = slides.findIndex(s => s.classList.contains("active"));
  if (initialIndex === -1) initialIndex = 4;

  // Функция для определения текущей конфигурации
  function getCurrentConfig() {
    const isMobile = window.innerWidth <= 850;
    return isMobile ? mobileConfig : baseConfig;
  }

  // Функция для применения размеров
  function applySlideSizes(config) {
    slides.forEach(slide => {
      slide.style.width = `${config.slideWidth}px`;
      if (slide.classList.contains("active")) {
        slide.style.width = `${config.activeSlideWidth}px`;
      }
    });
  }

  // Инициализация размеров
  currentConfig = getCurrentConfig();
  applySlideSizes(currentConfig);

  // Добавляем клоны с правильными размерами
  const clonesBefore = slides.slice(-currentConfig.visibleSlides).reverse().map(s => {
    const clone = s.cloneNode(true);
    clone.dataset.clone = "before";
    clone.style.width = `${currentConfig.slideWidth}px`;
    return clone;
  });
  const clonesAfter = slides.slice(0, currentConfig.visibleSlides).map(s => {
    const clone = s.cloneNode(true);
    clone.dataset.clone = "after";
    clone.style.width = `${currentConfig.slideWidth}px`;
    return clone;
  });
  clonesBefore.forEach(c => track.prepend(c));
  clonesAfter.forEach(c => track.append(c));

  const allSlides = Array.from(track.querySelectorAll(".slide"));
  let totalWidth = currentConfig.slideWidth + currentConfig.gap;
  track.style.width = `${allSlides.length * totalWidth}px`;

  let positionIndex = currentConfig.visibleSlides + initialIndex;
  let isTransitioning = false;

  function updateActive(instant = false) {
    allSlides.forEach(slide => {
      slide.classList.remove("active");
      slide.style.width = `${currentConfig.slideWidth}px`;
    });

    const activeSlide = allSlides[positionIndex];
    if (!activeSlide) return;

    activeSlide.classList.add("active");
    activeSlide.style.width = `${currentConfig.activeSlideWidth}px`;

    const slideCenter = positionIndex * totalWidth + currentConfig.activeSlideWidth / 2;
    const translateX = viewportWidth / 2 - slideCenter;

    track.style.transition = instant ? "none" : "transform 0.6s ease";
    track.style.transform = `translate3d(${translateX}px, 0, 0)`;
  }

  function nextSlide() {
    if (isTransitioning) return;
    isTransitioning = true;
    positionIndex++;

    const nextSlide = allSlides[positionIndex];
    const prevSlide = allSlides[positionIndex - 1];
    if (nextSlide) {
      nextSlide.classList.add("active");
      nextSlide.style.width = `${currentConfig.activeSlideWidth}px`;
    }
    if (prevSlide) {
      prevSlide.classList.remove("active");
      prevSlide.style.width = `${currentConfig.slideWidth}px`;
    }

    updateActive();

    track.addEventListener(
      "transitionend",
      () => {
        if (positionIndex >= currentConfig.visibleSlides + originalLength) {
          positionIndex = currentConfig.visibleSlides;
          requestAnimationFrame(() => {
            track.style.transition = "none";
            updateActive(true);
            requestAnimationFrame(() => {
              track.style.transition = "transform 0.6s ease";
              isTransitioning = false;
            });
          });
        } else {
          isTransitioning = false;
        }
      },
      { once: true }
    );
  }

  function prevSlide() {
    if (isTransitioning) return;
    isTransitioning = true;
    positionIndex--;

    const prevSlide = allSlides[positionIndex];
    const nextSlide = allSlides[positionIndex + 1];
    if (prevSlide) {
      prevSlide.classList.add("active");
      prevSlide.style.width = `${currentConfig.activeSlideWidth}px`;
    }
    if (nextSlide) {
      nextSlide.classList.remove("active");
      nextSlide.style.width = `${currentConfig.slideWidth}px`;
    }

    updateActive();

    track.addEventListener(
      "transitionend",
      () => {
        if (positionIndex < currentConfig.visibleSlides) {
          positionIndex = currentConfig.visibleSlides + originalLength - 1;
          requestAnimationFrame(() => {
            track.style.transition = "none";
            updateActive(true);
            requestAnimationFrame(() => {
              track.style.transition = "transform 0.6s ease";
              isTransitioning = false;
            });
          });
        } else {
          isTransitioning = false;
        }
      },
      { once: true }
    );
  }

  // Свайпы
  let startX = 0;
  track.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
  });
  track.addEventListener("touchend", e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
  });

  nextBtn.addEventListener("click", nextSlide);
  prevBtn.addEventListener("click", prevSlide);

  // Обработчик изменения размера окна
  function handleResize() {
    const newViewportWidth = viewport.offsetWidth;
    const newConfig = getCurrentConfig();

    if (newViewportWidth !== viewportWidth || JSON.stringify(newConfig) !== JSON.stringify(currentConfig)) {
      viewportWidth = newViewportWidth;
      currentConfig = newConfig;

      totalWidth = currentConfig.slideWidth + currentConfig.gap;

      allSlides.forEach(slide => {
        slide.style.width = slide.classList.contains("active")
          ? `${currentConfig.activeSlideWidth}px`
          : `${currentConfig.slideWidth}px`;
      });

      track.style.width = `${allSlides.length * totalWidth}px`;

      updateActive(true);
    }
  }

  // Инициализируем debounce для resize
  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(handleResize, 100);
  });

  // Инициализируем слайдер
  updateActive(true);
});