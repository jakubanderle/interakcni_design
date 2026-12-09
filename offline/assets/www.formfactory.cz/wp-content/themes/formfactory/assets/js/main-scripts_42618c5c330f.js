/* COVER SLIDE GALLERY WITH CAPTION */
if (typeof coverGalleries !== 'function') {
	try {
		function coverGalleries(){
			var elements = document.querySelectorAll('.cover-gallery');
			elements.forEach(function(element) {
				new coverGallery(element);
			});
		}
		function coverGallery(element){
			this.element = element;
			this.children = element.querySelectorAll('figure');
			this.currentIndex = 1;
			this.currentSlide = -1;
			this.lengthSlides = this.children.length;
			this.speed = 8000;
			// change time by className start with "second-"
			const classArray = Array.from(element.classList);
			const foundElement = classArray.find(classelement => classelement.startsWith('second-'));
			if (foundElement) {
				this.speed = parseInt(foundElement.replace('second-', ''), 10) * 1000;
			}
			if(this.lengthSlides>1){
				const linkprev = document.createElement('a');
				linkprev.classList.add('btn-prev', 'btn-mobile');
				linkprev.innerHTML = '<span>Prev</span>';
				linkprev.href = '#';
				element.appendChild(linkprev);
				const linknext = document.createElement('a');
				linknext.classList.add('btn-next', 'btn-mobile');
				linknext.innerHTML = '<span>Next</span>';
				linknext.href = '#';
				element.appendChild(linknext);
				linkprev.addEventListener('click', (event) => {event.preventDefault(); this.coverGallerySlide(-1); console.log('prev');});
				linknext.addEventListener('click', (event) => {event.preventDefault(); this.coverGallerySlide(1); console.log('next');});
				
				// Swipe detekce
				let startX;
				element.addEventListener('touchstart', (event) => {
					startX = event.touches[0].clientX;
				});

				element.addEventListener('touchend', (event) => {
					const endX = event.changedTouches[0].clientX;
					const diffX = startX - endX;

					// Definování prahu pro swipe
					const swipeThreshold = 50; // Minimální vzdálenost pro považování za swipe

					if (diffX > swipeThreshold) {
						// Swipe left - přechod na další slide
						this.coverGallerySlide(1);
					} else if (diffX < -swipeThreshold) {
						// Swipe right - přechod na předchozí slide
						this.coverGallerySlide(-1);
					}
				});
			}
			// add figcaption if not exists
			this.children.forEach(function(figure) {
				let figcaption = figure.querySelector('figcaption');
				if(!figcaption){
					figcaption = document.createElement("figcaption");
					figure.appendChild(figcaption);
				}
			});
			this.coverGallerySlide = (direct = 1) => {
				this.currentIndex++;
				this.currentSlide = this.currentSlide + direct;
				if(this.currentSlide >= this.lengthSlides){
					this.currentSlide = 0;
				}
				if(this.currentSlide < 0){
					this.currentSlide = this.lengthSlides-1;
				}
				if(element.querySelector('.slideActive')){
					element.querySelector('.slideActive').classList.remove('slideActive');
				}
				this.children[this.currentSlide].classList.add('slideActive');
				this.children[this.currentSlide].querySelector('img').style.zIndex = this.currentIndex;
				clearInterval(this.interval);
				this.interval = setInterval(() => {
					this.coverGallerySlide();
				}, this.speed);
			};
			this.resetCounter = function(target, nfig) {
				this.currentSlide = nfig;
				if(this.element.querySelector('.slideActive')){
					this.element.querySelector('.slideActive').classList.remove('slideActive');
				}
				target.closest('.wp-block-image').classList.add('slideActive');
				this.currentIndex++;
				target.closest('.wp-block-image').querySelector('img').style.zIndex = this.currentIndex;
				clearInterval(this.interval);
				this.interval = setInterval(() => {
					this.coverGallerySlide();
				}, this.speed);
			}
			this.interval = setInterval(() => {
				this.coverGallerySlide();
			}, this.speed);
			this.figcaption = element.querySelectorAll('figcaption');
			
			this.figcaption.forEach((nfigcaption, index) => {
				nfigcaption.addEventListener('click', (event) => {this.resetCounter(event.currentTarget, index);});
			});
			this.coverGallerySlide();
		}
	} catch (error) { }
	document.addEventListener('DOMContentLoaded', coverGalleries);
}


/* COVER CONTENT ACCORDEON */
if (typeof funAccordions !== 'function') {
	try {
		function funAccordions(){
			const accordions = document.querySelectorAll(".content-accordions .content-accordion");
			if(accordions){
				accordions.forEach((element, index) => {
					const backgroundImage = window.getComputedStyle(element).getPropertyValue('background-image');
					element.style.backgroundImage = '';
					element.dataset.src = backgroundImage;
					element.addEventListener("mouseenter", (event) => {
						if(element.dataset.src && element.dataset.src != 'none'){
							accordionsBg = element.closest('.content-accordions').querySelector('.wp-block-cover__image-background');
							if(accordionsBg){
								accordionsBg.style.backgroundImage = element.dataset.src;
							}
						}
						const removeHover = element.closest('.content-accordions').querySelectorAll('.onhover');
						if(removeHover){
							removeHover.forEach(element2 => {
							  element2.classList.remove('onhover');
							});
						}
						element.classList.add('onhover');
					});
				});
			}
		}
	} catch (error) {}
	document.addEventListener('DOMContentLoaded', funAccordions);
}



/* SCRIPT CONTENT WORDCLOUD */
if (typeof funWorkoutClass !== 'function') {
	try {
		function funWorkoutClass(){
			const WorkoutClasses = document.querySelectorAll(".content-wordcloud .wp-block-cover__inner-container .wp-block-group.content-word .wp-block-heading");
			if(WorkoutClasses){
				WorkoutClasses.forEach((element, index) => {
					parentWordCloud = element.closest('.content-wordcloud');
					if (!('src' in parentWordCloud.dataset)) {
						startBg = window.getComputedStyle(parentWordCloud.querySelector('.wp-block-cover__image-background')).getPropertyValue('background-image');
						if(startBg && startBg != "none"){
							parentWordCloud.dataset.src = startBg;
						}
					}
					const eleBackgroundImage = window.getComputedStyle(element.parentElement).getPropertyValue('background-image');
					element.parentElement.style.backgroundImage = '';
					element.dataset.src = eleBackgroundImage;
					element.addEventListener("mouseenter", (event) => {
						console.log('over');
						parentWordCloud = element.closest('.content-wordcloud');
						parentWordCloud.classList.add('itis');
						if(element.dataset.src && element.dataset.src != 'none'){
							workoutClassesBg = parentWordCloud.querySelector('.wp-block-cover__image-background');
							if(workoutClassesBg){
								console.log('element.dataset.src');
								workoutClassesBg.style.backgroundImage = element.dataset.src;
							}
						}
						const removeHover = parentWordCloud.querySelectorAll('.onhover');
						if(removeHover){
							removeHover.forEach(element2 => {
							  element2.classList.remove('onhover');
							});
						}
						element.parentElement.classList.add('onhover');
						parentWordCloud.classList.add('blackoff');
					});
					element.addEventListener("mouseout", (event) => {
						parentWordCloud = element.closest('.content-wordcloud');
						parentWordCloud.classList.remove('blackoff');
						if('src' in parentWordCloud.dataset){
							parentWordCloud.querySelector('.wp-block-cover__image-background').style.backgroundImage = parentWordCloud.dataset.src;
						}
					});
				});
			}
		}
	} catch (error) {}
	document.addEventListener('DOMContentLoaded', funWorkoutClass);
}

/* GALLERY COLUMNS */
if (typeof galleriesColumns !== 'function') {
	try {
		function galleriesColumns(){
			var objGalleriesColumns = document.querySelectorAll('.gallery-columns');
			if(objGalleriesColumns.length){
				objGalleriesColumns.forEach(function(galleryColumns) {
					figuries = galleryColumns.querySelectorAll('figure.wp-block-image');
					// add figcaption if not exists
					figuries.forEach(function(figure) {
						img = figure.querySelector('img');
						if(img.hasAttribute('width') && img.hasAttribute('height')){
							width = img.getAttribute('width');
							height = img.getAttribute('height');
							figure.style.setProperty('--gal-row', Math.round(height/width/0.2));
						}
					});
				});
				window.addEventListener("resize", resizegGalleriesColumns);
				resizegGalleriesColumns();
			}
		}
		function resizegGalleriesColumns(){
			var objGalleriesColumns = document.querySelectorAll('.gallery-columns');
			if(objGalleriesColumns.length){
				objGalleriesColumns.forEach(function(galleryColumns) {
					let leftPoz = [];
					figuries = galleryColumns.querySelectorAll('figure.wp-block-image');
					// add figcaption if not exists
					figuries.forEach(function(figure) {
						poz = leftPoz.indexOf(figure.offsetLeft);
						if(poz == -1){
							leftPoz.push(figure.offsetLeft);
							poz = leftPoz.length-1;
						}
						figure.dataset.col = poz+1;
					});
				});
			}
		}
	} catch (error) { }
	document.addEventListener('DOMContentLoaded', galleriesColumns);

}

/* scroll page up show header */
var scrollEvent = new Event('scroll');

window.addEventListener("DOMContentLoaded", () => {

	const body = document.body;
	const scrollUp = "scroll-up";
	const scrollDown = "scroll-down";
	const scrolled = "scrolled";
	let lastScroll = 0;

	window.addEventListener("scroll", () => {
	  const currentScroll = window.pageYOffset;
	  if (currentScroll <= 0) {
		body.classList.remove(scrollUp);
		return;
	  }

	  if (currentScroll > lastScroll && !(body.classList.contains(scrollDown))) {
		// down
		body.classList.remove(scrollUp);
		body.classList.add(scrollDown);
	  } else if (currentScroll < lastScroll && body.classList.contains(scrollDown)) {
		// up
		body.classList.remove(scrollDown);
		body.classList.add(scrollUp);
	  }
	  lastScroll = currentScroll;
		
	  if (currentScroll > 40 && !(body.classList.contains(scrolled))) {
		// down
		body.classList.add(scrolled);
	  } else if (currentScroll <= 40 && body.classList.contains(scrolled)) {
		// top
		body.classList.remove(scrolled);
	  }
	});

});
// Spuštění události "scroll"
window.dispatchEvent(scrollEvent);


/* SCROLL BOX  */
if (typeof scrollBoxes !== 'function') {
	try {
		function scrollBoxes() {
			const sliders = document.querySelectorAll('.scroll-box');
			sliders.forEach(slider => {
				new ScrollBox(slider);
			});
		}

		class ScrollBox {
			constructor(slider) {
				this.slider = slider;
				this.links = this.slider.querySelectorAll('a');
				this.isDown = false;
				this.move = false;
				this.startX = 0;
				this.scrollLeft = 0;

				this.addEventListeners();
			}

			addEventListeners() {
				this.slider.addEventListener('mousedown', (e) => this.handleMouseDown(e));
				this.slider.addEventListener('mouseleave', () => this.handleMouseLeave());
				this.slider.addEventListener('mouseup', () => this.handleMouseUp());
				this.slider.addEventListener('mousemove', (e) => this.handleMouseMove(e));

				this.links.forEach(link => {
					link.addEventListener("click", (e) => this.handleClick(e));
					link.addEventListener('mousedown', () => this.handleLinkMouseDown());
					link.addEventListener('mousemove', () => this.handleLinkMouseMove());
					link.addEventListener("dragstart", (e) => this.handleDragStart(e));
				});
			}

			handleMouseDown(e) {
				e.preventDefault();
				this.isDown = true;
				this.slider.classList.add('active');
				this.startX = e.pageX - this.slider.offsetLeft;
				this.scrollLeft = this.slider.scrollLeft;
			}

			handleMouseLeave() {
				this.isDown = false;
				this.slider.classList.remove('active');
			}

			handleMouseUp() {
				this.isDown = false;
				this.slider.classList.remove('active');
			}

			handleMouseMove(e) {
				if (!this.isDown) return;
				e.preventDefault();
				const x = e.pageX - this.slider.offsetLeft;
				const walk = (x - this.startX);
				this.slider.scrollLeft = this.scrollLeft - walk;
			}

			handleClick(e) {
				if (this.move) {
					e.preventDefault();
				}
			}

			handleLinkMouseDown() {
				this.move = false;
			}

			handleLinkMouseMove() {
				this.move = true;
			}

			handleDragStart(e) {
				e.preventDefault();
			}
		}

		document.addEventListener('DOMContentLoaded', scrollBoxes);
	} catch (error) {
		console.error('An error occurred:', error);
	}
}

// path: /assets/js/banners-slider.js

/* BANNERS SLIDER */
if (typeof bannersSlider !== 'function') {
  (function () {
    class BannerSlider {
      constructor(element) {
        this.element = element;
        this.slides = Array.from(element.querySelectorAll(':scope > *'));
        this.length = this.slides.length;
        if (this.length < 2) return; // proč: bez 2+ slidů nemá smysl slider

        this.current = 0;
        this.timer = null;
        this.tick = this.resolveSpeed(element);
        this.z = 1; // proč: jednoduché vrstvení bez reflow

        this.buildUI();
        this.bindEvents();
        this.updateActive();
        this.startAuto();
      }

      resolveSpeed(el) {
        // proč: řízení rychlosti přes třídu "second-<n>" na rodiči kontejneru
        const parent = el.parentElement;
        if (!parent) return 8000;
        const cls = Array.from(parent.classList).find(c => c.startsWith('second-'));
        const s = cls ? parseInt(cls.replace('second-', ''), 10) : 8;
        return Number.isFinite(s) && s > 0 ? s * 1000 : 8000;
      }

      buildUI() {
        // prev/next
        const prev = document.createElement('a');
        prev.className = 'btn-prev btn-mobile';
        prev.href = '#';
        prev.innerHTML = '<span>Prev</span>';
        const next = document.createElement('a');
        next.className = 'btn-next btn-mobile';
        next.href = '#';
        next.innerHTML = '<span>Next</span>';
        this.element.appendChild(prev);
        this.element.appendChild(next);
        this.prevBtn = prev;
        this.nextBtn = next;

        // tablist
        const ul = document.createElement('ul');
        ul.className = 'tablist';
        ul.setAttribute('role', 'tablist');

        this.slides.forEach((slide, i) => {
          slide.classList.add('banner-slide');

          const n = String(i + 1).padStart(2, '0');
          const li = document.createElement('li');
          li.setAttribute('role', 'presentation');

          const a = document.createElement('a');
          a.href = `#${n}`;
          a.setAttribute('role', 'tab');
          a.setAttribute('aria-controls', `banner-slide-${i}`);
          a.setAttribute('tabindex', '-1'); // proč: pouze aktivní má být focusable
          a.innerHTML = `<span>${n}</span>`;

          li.appendChild(a);
          ul.appendChild(li);

          // ids pro ARIA
          slide.id = slide.id || `banner-slide-${i}`;
        });

        this.element.appendChild(ul);
        this.tablist = ul;
        this.tabs = Array.from(ul.querySelectorAll('li'));
        this.tabLinks = Array.from(ul.querySelectorAll('a'));
      }

      bindEvents() {
        this.prevBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.prev();
        });
        this.nextBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.next();
        });

        this.tabLinks.forEach((a, idx) => {
          a.addEventListener('click', (e) => {
            e.preventDefault();
            this.goTo(idx);
          });
        });

        // swipe
        let startX = 0;
        this.element.addEventListener(
          'touchstart',
          (e) => {
            const t = e.touches && e.touches[0];
            if (!t || e.touches.length > 1) return; // proč: ignoruj multi-touch
            startX = t.clientX;
          },
          { capture: true, passive: true }
        );

        this.element.addEventListener(
          'touchend',
          (e) => {
            const t = e.changedTouches && e.changedTouches[0];
            if (!t) return;
            const delta = startX - t.clientX;
            const threshold = 50;
            if (delta > threshold) this.next();
            else if (delta < -threshold) this.prev();
          },
          { capture: true, passive: true }
        );

        // klávesnice pro taby (Left/Right)
        this.tablist.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            this.next();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            this.prev();
          }
        }, { capture: true });
      }

      startAuto() {
        this.stopAuto();
        this.timer = setInterval(() => this.next(), this.tick);
      }

      stopAuto() {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
      }

      restartAuto() {
        this.startAuto();
      }

      next() {
        this.goTo(this.current + 1);
      }

      prev() {
        this.goTo(this.current - 1);
      }

      goTo(index) {
        // wrap
        const len = this.length;
        const nextIndex = ((index % len) + len) % len;
        if (nextIndex === this.current) {
          this.restartAuto();
          return;
        }
        this.current = nextIndex;
        this.updateActive();
        this.restartAuto();
      }

      updateActive() {
        // odznačit
        const prevSlide = this.element.querySelector('.banner-slide.slideActive');
        if (prevSlide) prevSlide.classList.remove('slideActive');

        const prevTab = this.tablist.querySelector('li.slideActive');
        if (prevTab) {
          prevTab.classList.remove('slideActive');
          const prevA = prevTab.querySelector('a[role="tab"]');
          if (prevA) {
            prevA.setAttribute('aria-selected', 'false');
            prevA.setAttribute('tabindex', '-1');
          }
        }

        // označit aktuální
        const slide = this.slides[this.current];
        const li = this.tabs[this.current];
        const a = this.tabLinks[this.current];

        slide.classList.add('slideActive');
        slide.style.zIndex = String(++this.z);

        li.classList.add('slideActive');
        a.setAttribute('aria-selected', 'true');
        a.setAttribute('tabindex', '0');
      }
    }

    function bannersSlider() {
      const elements = document.querySelectorAll(".banners-slider > [class*='banners']");
      if (!elements || elements.length === 0) return;

      elements.forEach((el) => {
        if (el.childElementCount > 1) new BannerSlider(el);
      });
    }

    // export do closure pro původní guard
    window.bannersSlider = bannersSlider;

    document.addEventListener('DOMContentLoaded', bannersSlider);
  })();
}
