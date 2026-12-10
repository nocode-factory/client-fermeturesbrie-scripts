/* ================================================================== */
/* CONSTANTS                                                          */
/* ================================================================== */

/* ---------- LIBRARIES REGISTER ---------- */
// const gsap = window.gsap;

/* ---------- CONFIGURATION ---------- */
const config = {
  // Config values
};

/* ================================================================== */
/* UTILITIES                                                          */
/* ================================================================== */

/* ---------- HELPER FUNCTIONS ---------- */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) =>
  Array.from(context.querySelectorAll(selector));
const has = (selector, context = document) => !!$(selector, context);

/* ================================================================== */
/* GLOBAL FUNCTIONS                                                   */
/* ================================================================== */

/* ---------- Lenis ---------- */
function initLenis() {
  const lenis = new Lenis({
    autoRaf: true,
  });
}

/* ---------- Button Character Stagger ---------- */
function initButtonCharacterStagger() {
  const offsetIncrement = 0.01; // Transition offset increment
  const buttons = $$("[data-button-animate-chars]");

  buttons.forEach((button) => {
    const text = button.textContent;
    button.innerHTML = "";

    [...text].forEach((char, index) => {
      const span = document.createElement("span");
      span.textContent = char;
      span.style.transitionDelay = `${index * offsetIncrement}s`;

      if (char === " ") {
        span.style.whiteSpace = "pre";
      }

      button.appendChild(span);
    });
  });
}

/* ---------- Navbar ---------- */
function initNavigation() {
  if (!initNavigation._hasResizeListener) {
    initNavigation._hasResizeListener = true;
    window.addEventListener("resize", debounce(initNavigation, 200));
  }

  const isMobile = window.innerWidth < 768;
  if (isMobile && initNavigation._lastMode !== "mobile") {
    initMobileMenu();
    initNavigation._lastMode = "mobile";
  } else if (!isMobile && initNavigation._lastMode !== "desktop") {
    initDesktopDropdowns();
    initNavigation._lastMode = "desktop";
  }
}

function debounce(fn, delay) {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

function initMobileMenu() {
  const btn = document.querySelector("[data-menu-button]");
  const nav = document.querySelector("[data-menu-status]");
  if (!btn || !nav) return;

  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "mobile-navigation");
  nav.setAttribute("id", "mobile-navigation");
  nav.setAttribute("role", "navigation");
  nav.setAttribute("aria-label", "Main navigation");

  if (!btn._mobileClick) {
    btn._mobileClick = true;
    btn.addEventListener("click", () => {
      const open = nav.dataset.menuStatus === "open";
      nav.dataset.menuStatus = open ? "closed" : "open";
      btn.setAttribute("aria-expanded", !open);

      // Close all dropdowns when closing the menu
      if (open) {
        Array.from(document.querySelectorAll("[data-dropdown-toggle]")).forEach(
          (toggle) => {
            toggle.dataset.dropdownToggle = "closed";
            toggle.setAttribute("aria-expanded", "false");
          },
        );
      }
    });
  }

  Array.from(document.querySelectorAll("[data-dropdown-toggle]")).forEach(
    (toggle, i) => {
      const dd = toggle.nextElementSibling;
      if (!dd || !dd.classList.contains("nav-dropdown")) return;
      if (toggle._mobileDropdownInit) return;
      toggle._mobileDropdownInit = true;

      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-haspopup", "true");
      toggle.setAttribute("aria-controls", `dropdown-${i}`);

      dd.setAttribute("id", `dropdown-${i}`);
      dd.setAttribute("role", "menu");
      dd.querySelectorAll(".nav-dropdown__link")
        .forEach((link) => link.setAttribute("role", "menuitem"));

      toggle.addEventListener("click", () => {
        const open = toggle.dataset.dropdownToggle === "open";
        Array.from(document.querySelectorAll("[data-dropdown-toggle]"))
          .forEach((other) => {
            if (other !== toggle) {
              other.dataset.dropdownToggle = "closed";
              other.setAttribute("aria-expanded", "false");
              if (other === document.activeElement) other.blur();
            }
          });
        toggle.dataset.dropdownToggle = open ? "closed" : "open";
        toggle.setAttribute("aria-expanded", !open);
        if (open && toggle === document.activeElement) toggle.blur();
      });
    },
  );
}

function initDesktopDropdowns() {
  const toggles = Array.from(
    document.querySelectorAll("[data-dropdown-toggle]"),
  );
  const links = Array.from(
    document.querySelectorAll(".nav-link:not([data-dropdown-toggle])"),
  );

  toggles.forEach((toggle, i) => {
    const dd = toggle.nextElementSibling;
    if (!dd || !dd.classList.contains("nav-dropdown") || toggle._desktopInit) {
      return;
    }
    toggle._desktopInit = true;

    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-haspopup", "true");
    toggle.setAttribute("aria-controls", `desktop-dropdown-${i}`);

    dd.setAttribute("id", `desktop-dropdown-${i}`);
    dd.setAttribute("role", "menu");
    dd.setAttribute("aria-hidden", "true");
    dd.querySelectorAll(".nav-dropdown__link")
      .forEach((link) => link.setAttribute("role", "menuitem"));

    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      toggles.forEach((other) => {
        if (other !== toggle) {
          other.dataset.dropdownToggle = "closed";
          other.setAttribute("aria-expanded", "false");
          const otherDropdown = other.nextElementSibling;
          if (otherDropdown) otherDropdown.setAttribute("aria-hidden", "true");
        }
      });
      const open = toggle.dataset.dropdownToggle !== "open";
      toggle.dataset.dropdownToggle = "open";
      toggle.setAttribute("aria-expanded", "true");
      dd.setAttribute("aria-hidden", "false");
      if (open) {
        const first = dd.querySelector(".nav-dropdown__link");
        if (first) first.focus();
      }
    });

    toggle.addEventListener("mouseenter", () => {
      const anyOpen = toggles.some((x) => x.dataset.dropdownToggle === "open");
      toggles.forEach((other) => {
        if (other !== toggle) {
          other.dataset.dropdownToggle = "closed";
          other.setAttribute("aria-expanded", "false");
          const otherDropdown = other.nextElementSibling;
          if (otherDropdown) otherDropdown.setAttribute("aria-hidden", "true");
        }
      });
      if (anyOpen) {
        setTimeout(() => {
          toggle.dataset.dropdownToggle = "open";
          toggle.setAttribute("aria-expanded", "true");
          dd.setAttribute("aria-hidden", "false");
        }, 20);
      } else {
        toggle.dataset.dropdownToggle = "open";
        toggle.setAttribute("aria-expanded", "true");
        dd.setAttribute("aria-hidden", "false");
      }
    });

    dd.addEventListener("mouseleave", () => {
      toggle.dataset.dropdownToggle = "closed";
      toggle.setAttribute("aria-expanded", "false");
      dd.setAttribute("aria-hidden", "true");
    });

    toggle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle.click();
      } else if (e.key === "Escape") {
        toggle.dataset.dropdownToggle = "closed";
        toggle.setAttribute("aria-expanded", "false");
        dd.setAttribute("aria-hidden", "true");
        toggle.focus();
      }
    });

    dd.addEventListener("keydown", (e) => {
      const items = Array.from(dd.querySelectorAll(".nav-dropdown__link"));
      const idx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length].focus();
      } else if (e.key === "Escape") {
        e.preventDefault();
        toggle.dataset.dropdownToggle = "closed";
        toggle.setAttribute("aria-expanded", "false");
        dd.setAttribute("aria-hidden", "true");
        toggle.focus();
      } else if (e.key === "Tab" && !dd.contains(e.relatedTarget)) {
        toggle.dataset.dropdownToggle = "closed";
        toggle.setAttribute("aria-expanded", "false");
        dd.setAttribute("aria-hidden", "true");
      }
    });
  });

  links.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      toggles.forEach((toggle) => {
        toggle.dataset.dropdownToggle = "closed";
        toggle.setAttribute("aria-expanded", "false");
        const dd = toggle.nextElementSibling;
        if (dd) dd.setAttribute("aria-hidden", "true");
      });
    });
  });

  document.addEventListener("click", (e) => {
    const inside = toggles.some((toggle) => {
      const dd = toggle.nextElementSibling;
      return toggle.contains(e.target) || (dd && dd.contains(e.target));
    });
    if (!inside) {
      toggles.forEach((toggle) => {
        toggle.dataset.dropdownToggle = "closed";
        toggle.setAttribute("aria-expanded", "false");
        const dd = toggle.nextElementSibling;
        if (dd) dd.setAttribute("aria-hidden", "true");
      });
    }
  });
}

/* ================================================================== */
/* PAGE-SPECIFIC FUNCTIONS                                           */
/* ================================================================== */

/* ---------- Dropdown / FAQ ---------- */
function initAccordionCSS() {
  const items = $$('[data-dropdown="item"]');
  if (items.length === 0) return;

  items.forEach((item) => {
    const toggle = $("[data-dropdown-toggle]", item);
    if (!toggle) return;

    toggle.addEventListener("click", () => {
      const isOpen = item.getAttribute("data-state") === "open";

      // Close siblings (Accordion behavior)
      items.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.setAttribute("data-state", "closed");
        }
      });

      // Toggle current item
      item.setAttribute("data-state", isOpen ? "closed" : "open");

      // Refresh Lenis / ScrollTrigger after animation duration (0.6s)
      setTimeout(() => {
        if (window.lenis) window.lenis.resize();
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }, 600);
    });
  });
}

/* ---------- Swiper General ---------- */
function initSwiperGeneral() {
  const groups = $$('[data-swiper="group"]');
  if (groups.length === 0) return;

  groups.forEach((group) => {
    const swiper = $(".swiper-group", group);
    if (!swiper || swiper.swiper) return;

    const prevBtn = $('[data-swiper="prev"]', group);
    const nextBtn = $('[data-swiper="next"]', group);
    const pagination = $('[data-swiper="pagination"]', group);

    // Slides per view
    const viewAttr = group.dataset.swiperView;
    let desktopView = 1.5;
    let mobileView = 1.15;

    if (viewAttr) {
      const views = viewAttr.split(",").map((v) => {
        const trimmed = v.trim();
        return trimmed === "auto" ? "auto" : parseFloat(trimmed);
      });
      if (views.length >= 2) {
        desktopView = views[0];
        mobileView = views[1];
      } else if (views.length === 1) {
        desktopView = views[0];
      }
    }

    // Space between
    const spaceAttr = group.dataset.swiperSpace;
    let desktopSpace = 20;
    let mobileSpace = 16;

    if (spaceAttr) {
      const spaces = spaceAttr.split(",").map((v) => parseFloat(v.trim()));
      if (spaces.length >= 2) {
        desktopSpace = spaces[0];
        mobileSpace = spaces[1];
      } else if (spaces.length === 1) {
        desktopSpace = spaces[0];
      }
    }

    // Centered
    const centerAttr = group.dataset.swiperCenter;
    const isCentered = centerAttr === "false" ? false : true;

    // Direction
    const directionAttr = group.dataset.swiperDirection;
    const isVerticalDesktop = directionAttr === "vertical";

    // Autoplay, loop, speed
    const autoplayAttr = group.dataset.swiperAutoplay;
    const hasAutoplay = autoplayAttr === "true";

    const loopAttr = group.dataset.swiperLoop;
    const hasLoop = loopAttr === "true";

    const speedAttr = group.dataset.swiperSpeed;

    // Breakpoints
    const breakpoints = {};

    if (isVerticalDesktop) {
      // Mobile / tablet : horizontal
      breakpoints[768] = {
        slidesPerView: desktopView,
        spaceBetween: desktopSpace,
        direction: "horizontal",
      };
      // Desktop : vertical
      breakpoints[992] = {
        slidesPerView: desktopView,
        spaceBetween: desktopSpace,
        direction: "vertical",
      };
    } else {
      // Toujours horizontal
      breakpoints[768] = {
        slidesPerView: desktopView,
        spaceBetween: desktopSpace,
        direction: "horizontal",
      };
      breakpoints[992] = {
        slidesPerView: desktopView,
        spaceBetween: desktopSpace,
        direction: "horizontal",
      };
    }

    const config = {
      slidesPerView: mobileView,
      spaceBetween: mobileSpace,
      grabCursor: true,
      direction: "horizontal", // mobile par défaut
      loop: hasLoop,
      slideActiveClass: "active",
      slideNextClass: "next",
      slidePrevClass: "prev",
      centeredSlides: isCentered,
      initialSlide: 0,
      observer: true,
      observeParents: true,
      effect: "slide",
      breakpoints: breakpoints,
    };

    if (speedAttr) {
      config.speed = parseFloat(speedAttr);
    }

    if (hasAutoplay) {
      config.autoplay = {
        delay: 4000,
        disableOnInteraction: false,
      };
    }

    if (prevBtn && nextBtn) {
      config.navigation = {
        prevEl: prevBtn,
        nextEl: nextBtn,
      };
    }

    if (pagination) {
      config.pagination = {
        el: pagination,
        clickable: true,
      };
    }

    new Swiper(swiper, config);
  });
}

// Note: The Javascript is optional. Read the documentation below how to use the CSS Only version.

function initTabSystem() {
  const wrappers = document.querySelectorAll('[data-tabs="wrapper"]');

  wrappers.forEach((wrapper) => {
    const contentItems = wrapper.querySelectorAll('[data-tabs="content-item"]');
    const visualItems = wrapper.querySelectorAll('[data-tabs="visual-item"]');

    const autoplay = wrapper.dataset.tabsAutoplay === "true";
    const autoplayDuration = parseInt(wrapper.dataset.tabsAutoplayDuration) ||
      5000;

    let activeContent = null; // keep track of active item/link
    let activeVisual = null;
    let isAnimating = false;
    let progressBarTween = null; // to stop/start the progress bar

    function startProgressBar(index) {
      if (progressBarTween) progressBarTween.kill();
      const bar = contentItems[index].querySelector(
        '[data-tabs="item-progress"]',
      );
      if (!bar) return;

      // In this function, you can basically do anything you want, that should happen as a tab is active
      // Maybe you have a circle filling, some other element growing, you name it.
      gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
      progressBarTween = gsap.to(bar, {
        scaleX: 1,
        duration: autoplayDuration / 1000,
        ease: "power1.inOut",
        onComplete: () => {
          if (!isAnimating) {
            const nextIndex = (index + 1) % contentItems.length;
            switchTab(
              nextIndex,
            ); // once bar is full, set next to active – this is important
          }
        },
      });
    }

    function switchTab(index) {
      if (isAnimating || contentItems[index] === activeContent) return;

      isAnimating = true;
      if (progressBarTween) progressBarTween.kill(); // Stop any running progress bar here

      const outgoingContent = activeContent;
      const outgoingVisual = activeVisual;
      const outgoingBar = outgoingContent?.querySelector(
        '[data-tabs="item-progress"]',
      );

      const incomingContent = contentItems[index];
      const incomingVisual = visualItems[index];
      const incomingBar = incomingContent.querySelector(
        '[data-tabs="item-progress"]',
      );

      outgoingContent?.classList.remove("active");
      outgoingVisual?.classList.remove("active");
      incomingContent.classList.add("active");
      incomingVisual.classList.add("active");

      const tl = gsap.timeline({
        defaults: { duration: 0.65, ease: "power3" },
        onComplete: () => {
          activeContent = incomingContent;
          activeVisual = incomingVisual;
          isAnimating = false;
          if (autoplay) startProgressBar(index); // Start autoplay bar here
        },
      });

      // Wrap 'outgoing' in a check to prevent warnings on first run of the function
      // Of course, during first run (on page load), there's no 'outgoing' tab yet!
      if (outgoingContent) {
        outgoingContent.classList.remove("active");
        outgoingVisual?.classList.remove("active");
        tl.set(outgoingBar, { transformOrigin: "right center" })
          .to(outgoingBar, { scaleX: 0, duration: 0.3 }, 0)
          .to(outgoingVisual, { autoAlpha: 0, xPercent: 3 }, 0)
          .to(outgoingContent.querySelector('[data-tabs="item-details"]'), {
            height: 0,
          }, 0);
      }

      incomingContent.classList.add("active");
      incomingVisual.classList.add("active");
      tl.fromTo(incomingVisual, { autoAlpha: 0, xPercent: 3 }, {
        autoAlpha: 1,
        xPercent: 0,
      }, 0.3)
        .fromTo(
          incomingContent.querySelector(
            '[data-tabs="item-details"]',
          ),
          { height: 0 },
          { height: "auto" },
          0,
        )
        .set(incomingBar, { scaleX: 0, transformOrigin: "left center" }, 0);
    }

    // on page load, set first to active
    // idea: you could wrap this in a scrollTrigger
    // so it will only start once a user reaches this section
    switchTab(0);

    // switch tabs on click
    contentItems.forEach((item, i) =>
      item.addEventListener("click", () => {
        if (item === activeContent) return; // ignore click if current one is already active
        switchTab(i);
      })
    );
  });
}

function initVimeoLightboxAdvanced() {
  // Single lightbox container
  const lightbox = document.querySelector("[data-vimeo-lightbox-init]");
  if (!lightbox) return;

  // Open & close buttons
  const openButtons = document.querySelectorAll(
    '[data-vimeo-lightbox-control="open"]',
  );
  const closeButtons = document.querySelectorAll(
    '[data-vimeo-lightbox-control="close"]',
  );

  // Core elements inside lightbox
  let iframe = lightbox.querySelector("iframe"); // ← now let
  const placeholder = lightbox.querySelector(".vimeo-lightbox__placeholder");
  const calcEl = lightbox.querySelector(".vimeo-lightbox__calc");
  const wrapEl = lightbox.querySelector(".vimeo-lightbox__calc-wrap");
  const playerContainer = lightbox.querySelector(
    "[data-vimeo-lightbox-player]",
  );

  // State
  let player = null;
  let currentVideoID = null;
  let videoAspectRatio = null;
  let globalMuted = lightbox.getAttribute("data-vimeo-muted") === "true";
  const isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
  const playedOnce = new Set(); // track first play on touch

  // Format time (seconds → "m:ss")
  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  }

  // Clamp wrap height
  function clampWrapSize(ar) {
    const w = calcEl.offsetWidth;
    const h = calcEl.offsetHeight;
    wrapEl.style.maxWidth = Math.min(w, h / ar) + "px";
  }

  // Adjust sizing in "cover" mode
  function adjustCoverSizing() {
    if (!videoAspectRatio) return;
    const cH = playerContainer.offsetHeight;
    const cW = playerContainer.offsetWidth;
    const r = cH / cW;
    const wEl = lightbox.querySelector(".vimeo-lightbox__iframe");
    if (r > videoAspectRatio) {
      wEl.style.width = (r / videoAspectRatio * 100) + "%";
      wEl.style.height = "100%";
    } else {
      wEl.style.height = (videoAspectRatio / r * 100) + "%";
      wEl.style.width = "100%";
    }
  }

  // Close & pause lightbox
  function closeLightbox() {
    lightbox.setAttribute("data-vimeo-activated", "false");
    if (player) {
      player.pause();
      lightbox.setAttribute("data-vimeo-playing", "false");
    }
  }

  // Wire Escape key & close buttons
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
  closeButtons.forEach((btn) => btn.addEventListener("click", closeLightbox));

  // Setup Vimeo Player event handlers
  function setupPlayerEvents() {
    // Hide placeholder when playback starts
    player.on("play", () => {
      lightbox.setAttribute("data-vimeo-loaded", "true");
      lightbox.setAttribute("data-vimeo-playing", "true");
    });
    // Close on video end
    player.on("ended", closeLightbox);

    // Paused
    player.on("pause", () => {
      lightbox.setAttribute("data-vimeo-playing", "false");
    });

    // Duration UI
    const durEl = lightbox.querySelector("[data-vimeo-duration]");
    player.getDuration().then((d) => {
      if (durEl) durEl.textContent = formatTime(d);
      lightbox.querySelectorAll('[data-vimeo-control="timeline"],progress')
        .forEach((el) => el.max = d);
    });

    // Timeline & progress updates
    const tl = lightbox.querySelector('[data-vimeo-control="timeline"]');
    const pr = lightbox.querySelector("progress");
    player.on("timeupdate", (data) => {
      if (tl) tl.value = data.seconds;
      if (pr) pr.value = data.seconds;
      if (durEl) durEl.textContent = formatTime(Math.trunc(data.seconds));
    });
    if (tl) {
      ["input", "change"].forEach((evt) =>
        tl.addEventListener(evt, (e) => {
          const v = e.target.value;
          player.setCurrentTime(v);
          if (pr) pr.value = v;
        })
      );
    }

    // Hover → hide controls after a timeout
    let hoverTimer;
    playerContainer.addEventListener("mousemove", () => {
      lightbox.setAttribute("data-vimeo-hover", "true");
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        lightbox.setAttribute("data-vimeo-hover", "false");
      }, 3000);
    });

    // Fullscreen toggle on player container
    const fsBtn = lightbox.querySelector('[data-vimeo-control="fullscreen"]');
    if (fsBtn) {
      const isFS = () =>
        document.fullscreenElement || document.webkitFullscreenElement;
      if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
        fsBtn.style.display = "none";
      }
      fsBtn.addEventListener("click", () => {
        if (isFS()) {
          lightbox.setAttribute("data-vimeo-fullscreen", "false");
          (document.exitFullscreen || document.webkitExitFullscreen).call(
            document,
          );
        } else {
          lightbox.setAttribute("data-vimeo-fullscreen", "true");
          (playerContainer.requestFullscreen ||
            playerContainer.webkitRequestFullscreen)
            .call(playerContainer);
        }
      });
      ["fullscreenchange", "webkitfullscreenchange"].forEach((evt) =>
        document.addEventListener(
          evt,
          () =>
            lightbox.setAttribute(
              "data-vimeo-fullscreen",
              isFS() ? "true" : "false",
            ),
        )
      );
    }
  }

  // Run sizing logic
  async function runSizing() {
    const mode = lightbox.getAttribute("data-vimeo-update-size");
    const w = await player.getVideoWidth();
    const h = await player.getVideoHeight();
    const ar = h / w;
    const bef = lightbox.querySelector(".vimeo-lightbox__before");

    if (mode === "true") {
      if (bef) bef.style.paddingTop = (ar * 100) + "%";
      clampWrapSize(ar);
    } else if (mode === "cover") {
      videoAspectRatio = ar;
      if (bef) bef.style.paddingTop = "0%";
      adjustCoverSizing();
    } else {
      clampWrapSize(ar);
    }
  }

  // Re-run sizing on viewport resize
  window.addEventListener("resize", () => {
    if (player) runSizing();
  });

  // Open or switch video
  async function openLightbox(id, placeholderBtn) {
    // Enter loading state immediately
    lightbox.setAttribute("data-vimeo-activated", "loading");
    lightbox.setAttribute("data-vimeo-loaded", "false");

    // — FULL RESET if new video ID —
    if (player && id !== currentVideoID) {
      await player.pause();
      await player.unload();

      // Replace old iframe with a fresh one
      const oldIframe = iframe;
      const newIframe = document.createElement("iframe");
      newIframe.className = oldIframe.className;
      newIframe.setAttribute("allow", oldIframe.getAttribute("allow"));
      newIframe.setAttribute("frameborder", "0");
      newIframe.setAttribute("allowfullscreen", "true");
      newIframe.setAttribute("allow", "autoplay; encrypted-media");
      oldIframe.parentNode.replaceChild(newIframe, oldIframe);

      // Reset state
      iframe = newIframe;
      player = null;
      currentVideoID = null;
      lightbox.setAttribute("data-vimeo-playing", "false");
    }

    // Update placeholder image attributes
    if (placeholderBtn) {
      ["src", "srcset", "sizes", "alt", "width"].forEach((attr) => {
        const val = placeholderBtn.getAttribute(attr);
        if (val != null) placeholder.setAttribute(attr, val);
      });
    }

    // Build a brand-new player if needed
    if (!player) {
      iframe.src =
        `https://player.vimeo.com/video/${id}?api=1&background=1&autoplay=0&loop=0&muted=0`;
      player = new Vimeo.Player(iframe);
      setupPlayerEvents();
      currentVideoID = id;
      await runSizing();
    }

    // Now sizing is ready — show lightbox
    lightbox.setAttribute("data-vimeo-activated", "true");

    // Autoplay logic
    if (!isTouch) {
      player.setVolume(globalMuted ? 0 : 1).then(() => {
        lightbox.setAttribute("data-vimeo-playing", "true");
        setTimeout(() => player.play(), 50);
      });
    } else if (playedOnce.has(currentVideoID)) {
      player.setVolume(globalMuted ? 0 : 1).then(() => {
        lightbox.setAttribute("data-vimeo-playing", "true");
        player.play();
      });
    }
  }

  // Internal controls
  lightbox.querySelector('[data-vimeo-control="play"]').addEventListener(
    "click",
    () => {
      if (isTouch) {
        if (!playedOnce.has(currentVideoID)) {
          player.setVolume(0).then(() => {
            lightbox.setAttribute("data-vimeo-playing", "true");
            player.play();
            if (!globalMuted) {
              setTimeout(() => {
                player.setVolume(1);
                lightbox.setAttribute("data-vimeo-muted", "false");
              }, 100);
            }
            playedOnce.add(currentVideoID);
          });
        } else {
          player.setVolume(globalMuted ? 0 : 1).then(() => {
            lightbox.setAttribute("data-vimeo-playing", "true");
            player.play();
          });
        }
      } else {
        player.setVolume(globalMuted ? 0 : 1).then(() => {
          lightbox.setAttribute("data-vimeo-playing", "true");
          setTimeout(() => player.play(), 50);
        });
      }
    },
  );

  lightbox.querySelector('[data-vimeo-control="pause"]').addEventListener(
    "click",
    () => {
      player.pause();
    },
  );

  lightbox.querySelector('[data-vimeo-control="mute"]').addEventListener(
    "click",
    () => {
      globalMuted = !globalMuted;
      player.setVolume(globalMuted ? 0 : 1).then(() =>
        lightbox.setAttribute(
          "data-vimeo-muted",
          globalMuted ? "true" : "false",
        )
      );
    },
  );

  // Wire up open buttons
  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const vid = btn.getAttribute("data-vimeo-lightbox-id");
      const img = btn.querySelector("[data-vimeo-lightbox-placeholder]");
      openLightbox(vid, img);
    });
  });
}

/* ---------- Vimeo ---------- */
function initVimeoPlayer() {
  // Select all elements that have [data-vimeo-player-init]
  const vimeoPlayers = document.querySelectorAll("[data-vimeo-player-init]");

  vimeoPlayers.forEach(function (vimeoElement, index) {
    // Add Vimeo URL ID to the iframe [src]
    // Looks like: https://player.vimeo.com/video/1019191082
    const vimeoVideoID = vimeoElement.getAttribute("data-vimeo-video-id");
    if (!vimeoVideoID) return;
    const vimeoVideoURL =
      `https://player.vimeo.com/video/${vimeoVideoID}?api=1&background=1&autoplay=0&loop=0&muted=1`;
    vimeoElement.querySelector("iframe").setAttribute("src", vimeoVideoURL);

    // Assign an ID to each element
    const videoIndexID = "vimeo-player-advanced-index-" + index;
    vimeoElement.setAttribute("id", videoIndexID);

    const iframeID = vimeoElement.id;
    const player = new Vimeo.Player(iframeID);

    // Update Aspect Ratio if [data-vimeo-update-size="true"]
    if (vimeoElement.getAttribute("data-vimeo-update-size") === "true") {
      player.getVideoWidth().then(function (width) {
        player.getVideoHeight().then(function (height) {
          const beforeEl = vimeoElement.querySelector(".vimeo-player__before");
          if (beforeEl) {
            beforeEl.style.paddingTop = (height / width) * 100 + "%";
          }
        });
      });
    }

    // Update sizing if [data-vimeo-update-size="cover"]
    let videoAspectRatio;

    if (vimeoElement.getAttribute("data-vimeo-update-size") === "cover") {
      player.getVideoWidth().then(function (width) {
        player.getVideoHeight().then(function (height) {
          videoAspectRatio = height / width;
          const beforeEl = vimeoElement.querySelector(".vimeo-player__before");
          if (beforeEl) {
            beforeEl.style.paddingTop = "0%";
          }
          adjustVideoSizing();
        });
      });
    }

    // Function to adjust video sizing (to cover the video)
    function adjustVideoSizing() {
      const containerRatio = vimeoElement.offsetHeight /
        vimeoElement.offsetWidth;

      const iframeWrapper = vimeoElement.querySelector(".vimeo-player__iframe");
      if (iframeWrapper && videoAspectRatio) {
        if (containerRatio > videoAspectRatio) {
          // Container is taller relative to the video
          const widthFactor = containerRatio / videoAspectRatio;
          iframeWrapper.style.width = widthFactor * 100 + "%";
          iframeWrapper.style.height = "100%";
        } else {
          // Container is wider relative to the video
          const heightFactor = videoAspectRatio / containerRatio;
          iframeWrapper.style.height = heightFactor * 100 + "%";
          iframeWrapper.style.width = "100%";
        }
      }
    }

    // Adjust video sizing on resize
    if (vimeoElement.getAttribute("data-vimeo-update-size") === "cover") {
      window.addEventListener("resize", adjustVideoSizing);
    }

    // Loaded & play
    player.on("play", function () {
      vimeoElement.setAttribute("data-vimeo-loaded", "true");
      vimeoElement.setAttribute("data-vimeo-playing", "true");
    });

    // Autoplay
    if (vimeoElement.getAttribute("data-vimeo-autoplay") === "false") {
      // Autoplay = false
      player.setVolume(1);
      player.pause();
    } else {
      // Autoplay = true
      player.setVolume(0);
      vimeoElement.setAttribute("data-vimeo-muted", "true");

      // If paused-by-user === false, do scroll-based autoplay
      if (vimeoElement.getAttribute("data-vimeo-paused-by-user") === "false") {
        function checkVisibility() {
          const rect = vimeoElement.getBoundingClientRect();
          const inView = rect.top < window.innerHeight && rect.bottom > 0;
          inView ? vimeoPlayerPlay() : vimeoPlayerPause();
        }

        // Initial check
        checkVisibility();

        // Handle scroll
        window.addEventListener("scroll", checkVisibility);
      }
    }

    // Function: Play Video
    function vimeoPlayerPlay() {
      vimeoElement.setAttribute("data-vimeo-activated", "true");
      vimeoElement.setAttribute("data-vimeo-playing", "true");
      player.play();
    }

    // Function: Pause Video
    function vimeoPlayerPause() {
      player.pause();
    }

    // Paused
    player.on("pause", function () {
      vimeoElement.setAttribute("data-vimeo-playing", "false");
    });

    // Click: Play
    const playBtn = vimeoElement.querySelector('[data-vimeo-control="play"]');
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        // Always set volume to 0 first to avoid pop
        player.setVolume(0);
        vimeoPlayerPlay();

        // If muted attribute is 'true', keep volume at 0, else 1
        if (vimeoElement.getAttribute("data-vimeo-muted") === "true") {
          player.setVolume(0);
        } else {
          player.setVolume(1);
        }
      });
    }

    // Click: Pause
    const pauseBtn = vimeoElement.querySelector('[data-vimeo-control="pause"]');
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        vimeoPlayerPause();
        // If paused by user => kill the scroll-based autoplay
        if (vimeoElement.getAttribute("data-vimeo-autoplay") === "true") {
          vimeoElement.setAttribute("data-vimeo-paused-by-user", "true");
          // Removing scroll listener (if you’d like)
          window.removeEventListener("scroll", checkVisibility);
        }
      });
    }

    // Click: Mute
    const muteBtn = vimeoElement.querySelector('[data-vimeo-control="mute"]');
    if (muteBtn) {
      muteBtn.addEventListener("click", function () {
        if (vimeoElement.getAttribute("data-vimeo-muted") === "false") {
          player.setVolume(0);
          vimeoElement.setAttribute("data-vimeo-muted", "true");
        } else {
          player.setVolume(1);
          vimeoElement.setAttribute("data-vimeo-muted", "false");
        }
      });
    }

    // Fullscreen
    // Check if Fullscreen API is supported
    const fullscreenSupported = !!(
      document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      document.mozFullScreenEnabled ||
      document.msFullscreenEnabled
    );

    const fullscreenBtn = vimeoElement.querySelector(
      '[data-vimeo-control="fullscreen"]',
    );

    // Hide the fullscreen button if not supported
    if (!fullscreenSupported && fullscreenBtn) {
      fullscreenBtn.style.display = "none";
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener("click", () => {
        const fullscreenElement = document.getElementById(iframeID);
        if (!fullscreenElement) return;

        const isFullscreen = document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement;

        if (isFullscreen) {
          // Exit fullscreen
          vimeoElement.setAttribute("data-vimeo-fullscreen", "false");
          (document.exitFullscreen ||
            document.webkitExitFullscreen ||
            document.mozCancelFullScreen ||
            document.msExitFullscreen).call(document);
        } else {
          // Enter fullscreen
          vimeoElement.setAttribute("data-vimeo-fullscreen", "true");
          (fullscreenElement.requestFullscreen ||
            fullscreenElement.webkitRequestFullscreen ||
            fullscreenElement.mozRequestFullScreen ||
            fullscreenElement.msRequestFullscreen).call(fullscreenElement);
        }
      });
    }

    const handleFullscreenChange = () => {
      const isFullscreen = document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement;

      vimeoElement.setAttribute(
        "data-vimeo-fullscreen",
        isFullscreen ? "true" : "false",
      );
    };

    // Add event listeners for fullscreen changes (with vendor prefixes)
    [
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "msfullscreenchange",
    ]
      .forEach((event) => {
        document.addEventListener(event, handleFullscreenChange);
      });

    // Convert seconds to mm:ss
    function secondsTimeSpanToHMS(s) {
      let h = Math.floor(s / 3600);
      s -= h * 3600;
      let m = Math.floor(s / 60);
      s -= m * 60;
      return m + ":" + (s < 10 ? "0" + s : s);
    }

    // Duration
    const vimeoDuration = vimeoElement.querySelector("[data-vimeo-duration]");
    player.getDuration().then(function (duration) {
      if (vimeoDuration) {
        vimeoDuration.textContent = secondsTimeSpanToHMS(duration);
      }
      // Update timeline + progress max
      const timelineAndProgress = vimeoElement.querySelectorAll(
        '[data-vimeo-control="timeline"], progress',
      );
      timelineAndProgress.forEach((el) => {
        el.setAttribute("max", duration);
      });
    });

    // Timeline
    const timelineElem = vimeoElement.querySelector(
      '[data-vimeo-control="timeline"]',
    );
    const progressElem = vimeoElement.querySelector("progress");

    function updateTimelineValue() {
      player.getDuration().then(function () {
        const timeVal = timelineElem.value;
        player.setCurrentTime(timeVal);
        if (progressElem) {
          progressElem.value = timeVal;
        }
      });
    }

    if (timelineElem) {
      ["input", "change"].forEach((evt) => {
        timelineElem.addEventListener(evt, updateTimelineValue);
      });
    }

    // Progress Time & Timeline (timeupdate)
    player.on("timeupdate", function (data) {
      if (timelineElem) {
        timelineElem.value = data.seconds;
      }
      if (progressElem) {
        progressElem.value = data.seconds;
      }
      if (vimeoDuration) {
        vimeoDuration.textContent = secondsTimeSpanToHMS(
          Math.trunc(data.seconds),
        );
      }
    });

    // Hide controls after hover on Vimeo player
    let vimeoHoverTimer;
    vimeoElement.addEventListener("mousemove", function () {
      if (vimeoElement.getAttribute("data-vimeo-hover") === "false") {
        vimeoElement.setAttribute("data-vimeo-hover", "true");
      }
      clearTimeout(vimeoHoverTimer);
      vimeoHoverTimer = setTimeout(vimeoHoverTrue, 3000);
    });

    function vimeoHoverTrue() {
      vimeoElement.setAttribute("data-vimeo-hover", "false");
    }

    // Video Ended
    function vimeoOnEnd() {
      if (vimeoElement.getAttribute("data-vimeo-autoplay") === "false") {
        vimeoElement.setAttribute("data-vimeo-activated", "false");
        vimeoElement.setAttribute("data-vimeo-playing", "false");
        player.unload();
      } else {
        player.play();
      }
    }
    player.on("ended", vimeoOnEnd);
  });
}

/* ---------- Filter setup ---------- */

function initBasicFilterSetupMultiMatch() {
  const transitionDelay = 300;
  const groups = [...document.querySelectorAll("[data-filter-group]")];

  groups.forEach((group) => {
    const buttonsContainer = group.querySelector(".filter-buttons");
    const buttons = [...group.querySelectorAll("[data-filter-target]")];
    const items = [...group.querySelectorAll("[data-filter-name]")];

    // Create and append indicator
    const indicator = document.createElement("div");
    indicator.classList.add("filter-indicator");
    buttonsContainer.appendChild(indicator);

    // Wrap button text in spans for z-index layering
    buttons.forEach((btn) => {
      const text = btn.textContent;
      btn.innerHTML = `<span>${text}</span>`;
    });

    // collect names once (init only)
    items.forEach((item) => {
      const cs = item.querySelectorAll("[data-filter-name-collect]");
      if (!cs.length) return;
      const seen = new Set(),
        out = [];
      cs.forEach((c) => {
        const v = (c.getAttribute("data-filter-name-collect") || "").trim()
          .toLowerCase();
        if (v && !seen.has(v)) {
          seen.add(v);
          out.push(v);
        }
      });
      if (out.length) item.setAttribute("data-filter-name", out.join(" "));
    });

    // cache tokens
    const itemTokens = new Map();
    items.forEach((el) => {
      const tokens =
        ((el.getAttribute("data-filter-name") || "").trim().toLowerCase()
          .split(/\s+/)).filter(Boolean);
      itemTokens.set(el, new Set(tokens));
    });

    // state helpers
    const setItemState = (el, on) => {
      const next = on ? "active" : "not-active";
      if (el.getAttribute("data-filter-status") !== next) {
        el.setAttribute("data-filter-status", next);
        el.setAttribute("aria-hidden", on ? "false" : "true");
      }
    };
    const setButtonState = (btn, on) => {
      const next = on ? "active" : "not-active";
      if (btn.getAttribute("data-filter-status") !== next) {
        btn.setAttribute("data-filter-status", next);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      }
    };

    let activeTarget = null;
    const itemMatches = (el) => {
      if (!activeTarget || activeTarget === "all") return true;
      return itemTokens.get(el).has(activeTarget);
    };

    const paint = (rawTarget) => {
      const target = (rawTarget || "").trim().toLowerCase();
      activeTarget = (!target || target === "all") ? "all" : target;

      items.forEach((el) => {
        if (el._ft) clearTimeout(el._ft);
        const next = itemMatches(el);
        const cur = el.getAttribute("data-filter-status");
        if (cur === "active" && transitionDelay > 0) {
          el.setAttribute("data-filter-status", "transition-out");
          el._ft = setTimeout(() => {
            setItemState(el, next);
            el._ft = null;
          }, transitionDelay);
        } else if (transitionDelay > 0) {
          el._ft = setTimeout(() => {
            setItemState(el, next);
            el._ft = null;
          }, transitionDelay);
        } else {
          setItemState(el, next);
        }
      });

      buttons.forEach((btn) => {
        const t = (btn.getAttribute("data-filter-target") || "").trim()
          .toLowerCase();
        const isActive = (activeTarget === "all" && t === "all") || (t && t ===
            activeTarget);
        setButtonState(btn, isActive);

        if (isActive) {
          indicator.style.width = `${btn.offsetWidth}px`;
          indicator.style.height = `${btn.offsetHeight}px`;
          indicator.style.left = `${btn.offsetLeft}px`;
          indicator.style.top = `${btn.offsetTop}px`;
        }
      });
    };

    // Update position on resize
    window.addEventListener("resize", () => {
      paint(activeTarget);
    });

    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-target]");
      if (btn && group.contains(btn)) {
        paint(btn.getAttribute("data-filter-target"));
      }
    });

    // Initialize indicator position
    const currentActive = buttons.find((b) =>
      b.getAttribute("data-filter-status") === "active"
    );
    if (currentActive) {
      paint(currentActive.getAttribute("data-filter-target"));
    } else {
      paint("all");
    }
  });
}

/* ---------- Init Tabs ---------- */
function initTabsNamed() {
  const transitionDelay = 300;
  const groups = [...document.querySelectorAll("[data-tab-group]")];

  groups.forEach((group) => {
    // Select inputs by their named attributes
    const buttonsContainer = group.querySelector(".tab-buttons");
    const buttons = [...group.querySelectorAll("[data-tab-btn]")];
    const panes = [...group.querySelectorAll("[data-tab-pane]")];

    // 1. Setup Indicator & Spans
    const indicator = document.createElement("div");
    indicator.classList.add("tab-indicator");
    buttonsContainer.appendChild(indicator);

    buttons.forEach((btn) => {
      const text = btn.textContent;
      if (!btn.querySelector("span")) btn.innerHTML = `<span>${text}</span>`;
    });

    // 2. Logic to update state by Name
    const update = (targetName) => {
      // Update Buttons & Indicator
      buttons.forEach((btn) => {
        const name = btn.getAttribute("data-tab-btn");
        const isActive = name === targetName;
        // Simplified status attribute
        btn.setAttribute("data-status", isActive ? "active" : "not-active");

        if (isActive) {
          indicator.style.width = `${btn.offsetWidth}px`;
          indicator.style.height = `${btn.offsetHeight}px`;
          indicator.style.left = `${btn.offsetLeft}px`;
          indicator.style.top = `${btn.offsetTop}px`;
        }
      });

      // Update Panes with transition logic
      panes.forEach((pane) => {
        if (pane._ft) clearTimeout(pane._ft);

        const name = pane.getAttribute("data-tab-pane");
        const isActive = name === targetName;
        const currentStatus = pane.getAttribute("data-status");

        if (isActive) {
          pane.setAttribute("data-status", "active");
        } else {
          if (currentStatus === "active") {
            pane.setAttribute("data-status", "transition-out");
            pane._ft = setTimeout(() => {
              pane.setAttribute("data-status", "not-active");
              pane._ft = null;
            }, transitionDelay);
          } else if (currentStatus !== "transition-out") {
            pane.setAttribute("data-status", "not-active");
          }
        }
      });
    };

    // 3. Event Listeners
    buttonsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab-btn]");
      if (!btn) return;

      const targetName = btn.getAttribute("data-tab-btn");
      if (targetName) update(targetName);
    });

    window.addEventListener("resize", () => {
      const activeBtn = buttons.find((b) =>
        b.getAttribute("data-status") === "active"
      );
      if (activeBtn) update(activeBtn.getAttribute("data-tab-btn"));
    });

    // 4. Init (First button active by default)
    if (buttons.length > 0) {
      update(buttons[0].getAttribute("data-tab-btn"));
    }
  });
}

/* ---------- Init Before / After ---------- */
function initBeforeAfterSplitSlider() {
  const splitters = document.querySelectorAll('[data-splitter="wrap"]');

  const setupSplitter = (splitter) => {
    const handle = splitter.querySelector('[data-splitter="handle"]');
    const after = splitter.querySelector('[data-splitter="after"]');

    let bounds = splitter.getBoundingClientRect();
    let currentPercent =
      parseFloat(splitter.getAttribute("data-splitter-initial")) || 50;

    const setPositions = (percent) => {
      bounds = splitter.getBoundingClientRect();
      const positionX = (percent / 100) * bounds.width;
      gsap.set(handle, { x: positionX, left: "unset" });
      gsap.set(after, { clipPath: `inset(0 0 0 ${percent}%)` });
    };

    setPositions(currentPercent);

    Draggable.create(handle, {
      type: "x",
      bounds: splitter,
      cursor: "ew-resize",
      activeCursor: "grabbing",
      onDrag() {
        currentPercent = (this.x / bounds.width) * 100;
        gsap.set(after, { clipPath: `inset(0 0 0 ${currentPercent}%)` });
      },
    });

    window.addEventListener("resize", () => setPositions(currentPercent));
  };

  splitters.forEach(setupSplitter);
}

/* ---------- Init Modal ---------- */
function initModalBasic() {
  const modalGroups = document.querySelectorAll("[data-modal-group-status]");
  const modals = document.querySelectorAll("[data-modal-name]");
  const modalTargets = document.querySelectorAll("[data-modal-target]");

  // Open modal on Click
  modalTargets.forEach((modalTarget) => {
    modalTarget.addEventListener("click", function () {
      const modalTargetName = this.getAttribute("data-modal-target");
      const targetModalElement = document.querySelector(
        `[data-modal-name="${modalTargetName}"]`,
      );

      // Close all active states first (optional, but cleaner)
      closeAllModals();

      // Activate clicked target button
      document.querySelectorAll(`[data-modal-target="${modalTargetName}"]`)
        .forEach((btn) => btn.setAttribute("data-modal-status", "active"));

      // Activate clicked modal
      if (targetModalElement) {
        targetModalElement.setAttribute("data-modal-status", "active");

        // Find and activate the parent group of this modal
        const parentGroup = targetModalElement.closest(
          "[data-modal-group-status]",
        );
        if (parentGroup) {
          parentGroup.setAttribute("data-modal-group-status", "active");
          document.body.style.overflow = "hidden";
        } else if (modalGroups.length > 0) {
          // Fallback: if modal is not inside a group, open the first group (legacy behavior)
          modalGroups[0].setAttribute("data-modal-group-status", "active");
          document.body.style.overflow = "hidden";
        }
      }
    });
  });

  // Auto open modal based on 'appear-on-scroll' attribute (Timer)
  modalGroups.forEach((group) => {
    if (group.hasAttribute("appear-on-scroll")) {
      const delaySeconds = parseFloat(group.getAttribute("appear-on-scroll"));

      if (!isNaN(delaySeconds)) {
        setTimeout(() => {
          // Find target modal: prioritize one inside the group
          const targetModal = group.querySelector("[data-modal-name]");

          if (targetModal) {
            // Reset all first
            closeAllModals();

            // Activate specific modal and group
            targetModal.setAttribute("data-modal-status", "active");
            group.setAttribute("data-modal-group-status", "active");
            document.body.style.overflow = "hidden";
          }
        }, delaySeconds * 1000);
      }
    }
  });

  // Close modal
  document.querySelectorAll("[data-modal-close]").forEach((closeBtn) => {
    closeBtn.addEventListener("click", closeAllModals);
  });

  // Close modal on `Escape` key
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAllModals();
    }
  });

  // Function to close all modals and groups
  function closeAllModals() {
    modalTargets.forEach((target) =>
      target.setAttribute("data-modal-status", "not-active")
    );
    modals.forEach((modal) =>
      modal.setAttribute("data-modal-status", "not-active")
    );
    modalGroups.forEach((group) =>
      group.setAttribute("data-modal-group-status", "not-active")
    );
    document.body.style.overflow = "";
  }
}

/* ---------- Lightbox setup ---------- */

function createLightbox(container, {
  onStart,
  onOpen,
  onClose,
  onCloseComplete,
} = {}) {
  const elements = {
    wrapper: container.querySelector('[data-lightbox="wrapper"]'),
    triggers: container.querySelectorAll('[data-lightbox="trigger"]'),
    triggerParents: container.querySelectorAll(
      '[data-lightbox="trigger-parent"]',
    ),
    items: container.querySelectorAll('[data-lightbox="item"]'),
    nav: container.querySelectorAll('[data-lightbox="nav"]'),
    counter: {
      current: container.querySelector('[data-lightbox="counter-current"]'),
      total: container.querySelector('[data-lightbox="counter-total"]'),
    },
    buttons: {
      prev: container.querySelector('[data-lightbox="prev"]'),
      next: container.querySelector('[data-lightbox="next"]'),
      close: container.querySelector('[data-lightbox="close"]'),
    },
  };

  // Create our main timeline that will coordinate all animations
  const mainTimeline = gsap.timeline();

  // ————————— COUNTER ————————— //
  if (elements.counter.total) {
    elements.counter.total.textContent = elements.triggers.length;
  }

  // ————————— CLOSE FUNCTION ————————— //
  function closeLightbox() {
    // on close callback
    onClose?.();

    // First, we clear any running animations to prevent conflicts
    mainTimeline.clear();
    gsap.killTweensOf([
      elements.wrapper,
      elements.nav,
      elements.triggerParents,
      elements.items,
      container.querySelector('[data-lightbox="original"]'),
    ]);

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: () => {
        elements.wrapper.classList.remove("is-active");

        // Show all hidden images in lightbox items
        elements.items.forEach((item) => {
          item.classList.remove("is-active");
          const lightboxImage = item.querySelector("img");
          if (lightboxImage) {
            lightboxImage.style.display = "";
          }
        });

        // Clear any lingering transform properties on the original image
        const originalImg = container.querySelector(
          '[data-lightbox="original"]',
        );
        if (originalImg) gsap.set(originalImg, { clearProps: "all" });

        // Remove the fixed height from the trigger parent
        const originalParent = container.querySelector(
          '[data-lightbox="original-parent"]',
        );
        if (originalParent) {
          originalParent.parentElement.style.removeProperty("height");
        }

        // on close complete callback
        onCloseComplete?.();
      },
    });

    // First, find and move back the original item
    const originalItem = container.querySelector('[data-lightbox="original"]');
    const originalParent = container.querySelector(
      '[data-lightbox="original-parent"]',
    );

    if (originalItem && originalParent) {
      // Before moving the item back, clear its transforms
      gsap.set(originalItem, { clearProps: "all" });
      // Move the item back to its original parent
      originalParent.appendChild(originalItem);
      originalParent.removeAttribute("data-lightbox");
      originalItem.removeAttribute("data-lightbox");
    }

    // Find active slide
    let activeLightboxSlide = container.querySelector(
      '[data-lightbox="item"].is-active',
    );

    // Return animation
    tl.to(elements.triggerParents, {
      autoAlpha: 1,
      duration: 0.5,
      stagger: 0.03,
      overwrite: true,
    })
      .to(elements.nav, {
        autoAlpha: 0,
        y: "1rem",
        duration: 0.4,
        stagger: 0,
      }, "<")
      .to(elements.wrapper, {
        backgroundColor: "rgba(0,0,0,0)",
        duration: 0.4,
      }, "<")
      .to(activeLightboxSlide, {
        autoAlpha: 0,
        duration: 0.4,
      }, "<")
      .set([elements.items, activeLightboxSlide, elements.triggerParents], {
        clearProps: "all",
      });

    // Add this timeline to our main timeline
    mainTimeline.add(tl);
  }

  // ————————— CLICK-OUTSIDE FUNCTIONALITY ————————— //
  function handleOutsideClick(event) {
    if (event.detail === 0) {
      return;
    }

    const clickedElement = event.target;
    const isOutside = !clickedElement.closest(
      '[data-lightbox="item"].is-active img, [data-lightbox="nav"], [data-lightbox="close"], [data-lightbox="trigger"]',
    );

    if (isOutside) {
      closeLightbox();
    }
  }

  // ————————— TOGGLE ACTIVE ITEM IN LIGHTBOX ————————— //
  function updateActiveItem(index) {
    elements.items.forEach((item) => item.classList.remove("is-active"));
    elements.items[index].classList.add("is-active");

    if (elements.counter.current) {
      elements.counter.current.textContent = index + 1;
    }
  }

  // ————————— CLICK TO OPEN ————————— //
  elements.triggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => {
      // On start of open callback
      onStart?.();

      // Clear any running animations before starting new ones
      mainTimeline.clear();
      gsap.killTweensOf([
        elements.wrapper,
        elements.nav,
        elements.triggerParents,
      ]);

      const img = trigger.querySelector("img");
      const state = Flip.getState(img);

      // Store the trigger's current height before the FLIP animation
      // So the grid does not collapse
      const triggerRect = trigger.getBoundingClientRect();
      trigger.parentElement.style.height = `${triggerRect.height}px`;

      // Save element and parent that was clicked
      trigger.setAttribute("data-lightbox", "original-parent");
      img.setAttribute("data-lightbox", "original");

      // Set correct lightbox item to visible
      updateActiveItem(index);

      // Start listening for clicks outside of lightbox
      container.addEventListener("click", handleOutsideClick);

      const tl = gsap.timeline({
        onComplete: () => {
          // On open callback
          onOpen?.();
        },
      });
      elements.wrapper.classList.add("is-active");
      const targetItem = elements.items[index];

      // Hide the original image in the lightbox item
      const lightboxImage = targetItem.querySelector("img");
      if (lightboxImage) {
        lightboxImage.style.display = "none";
      }

      // Fade out other grid items
      elements.triggerParents.forEach((otherTrigger) => {
        if (otherTrigger !== trigger) {
          gsap.to(otherTrigger, {
            autoAlpha: 0,
            duration: 0.4,
            stagger: 0.02,
            overwrite: true,
          });
        }
      });

      // Flip clicked image into lightbox
      if (!targetItem.contains(img)) {
        targetItem.appendChild(img);
        tl.add(
          Flip.from(state, {
            targets: img,
            absolute: true,
            duration: 0.6,
            ease: "power2.inOut",
          }),
          0,
        );
      }

      // Animate in our navigation and background
      tl.to(elements.wrapper, {
        backgroundColor: "rgba(0,0,0,0.75)",
        duration: 0.6,
      }, 0)
        .fromTo(elements.nav, {
          autoAlpha: 0,
          y: "1rem",
        }, {
          autoAlpha: 1,
          y: "0rem",
          duration: 0.6,
          stagger: { each: 0.05, from: "center" },
        }, 0.2);

      // Add this timeline to our main timeline
      mainTimeline.add(tl);
    });
  });

  // ————————— NAV BUTTONS ————————— //
  if (elements.buttons.next) {
    elements.buttons.next.addEventListener("click", () => {
      const currentIndex = Array.from(elements.items).findIndex((item) =>
        item.classList.contains("is-active")
      );
      const nextIndex = (currentIndex + 1) % elements.items.length;
      updateActiveItem(nextIndex);
    });
  }

  if (elements.buttons.prev) {
    elements.buttons.prev.addEventListener("click", () => {
      const currentIndex = Array.from(elements.items).findIndex((item) =>
        item.classList.contains("is-active")
      );
      const prevIndex = (currentIndex - 1 + elements.items.length) %
        elements.items.length;
      updateActiveItem(prevIndex);
    });
  }

  if (elements.buttons.close) {
    elements.buttons.close.addEventListener("click", closeLightbox);
  }

  // ————————— KEYBOARD NAV ————————— //
  document.addEventListener("keydown", (event) => {
    if (!elements.wrapper.classList.contains("is-active")) return;
    switch (event.key) {
      case "Escape":
        closeLightbox();
        break;
      case "ArrowRight":
        elements.buttons.next?.click();
        break;
      case "ArrowLeft":
        elements.buttons.prev?.click();
        break;
    }
  });
}

function initLightbox() {
  if (typeof gsap === "undefined" || typeof Flip === "undefined") {
    console.warn(
      "Antigravity: GSAP or Flip plugin not found. Lightbox disabled.",
    );
    return;
  }

  gsap.registerPlugin(Flip);
  gsap.defaults({
    ease: "power4.inOut",
    duration: 0.8,
  });

  let wrappers = document.querySelectorAll("[data-gallery]");
  wrappers.forEach((wrapper) => {
    createLightbox(wrapper);
  });
}
/* ---------- Draggable Marquee ---------- */
function initDraggableMarquee() {
  const wrappers = $$("[data-draggable-marquee-init]");

  const getNumberAttr = (el, name, fallback) => {
    const value = parseFloat(el.getAttribute(name));
    return Number.isFinite(value) ? value : fallback;
  };

  wrappers.forEach((wrapper) => {
    const initAttr = wrapper.getAttribute("data-draggable-marquee-init");
    if (initAttr === "initialized") return;

    let isVertical = wrapper.hasAttribute("data-vertical");
    const hasMobileHorizontal = wrapper.hasAttribute("data-mobile-horizontal");

    if (isVertical && hasMobileHorizontal && window.innerWidth <= 767) {
      isVertical = false;
    }

    const collection = $("[data-draggable-marquee-collection]", wrapper);
    const list = $("[data-draggable-marquee-list]", wrapper);
    if (!collection || !list) return;

    const duration = getNumberAttr(wrapper, "data-duration", 20);
    const multiplier = getNumberAttr(wrapper, "data-multiplier", 40);
    const sensitivity = getNumberAttr(wrapper, "data-sensitivity", 0.01);

    const axis = isVertical ? "y" : "x";
    const sizeProp = isVertical ? "height" : "width";
    const scrollProp = isVertical ? "scrollHeight" : "scrollWidth";

    const wrapperSize = wrapper.getBoundingClientRect()[sizeProp];
    const listSize = list[scrollProp] || list.getBoundingClientRect()[sizeProp];

    if (!wrapperSize || !listSize) return;

    // Make enough duplicates to cover screen
    const minRequiredSize = wrapperSize + listSize + 2;
    while (collection[scrollProp] < minRequiredSize) {
      const listClone = list.cloneNode(true);
      listClone.setAttribute("data-draggable-marquee-clone", "");
      listClone.setAttribute("aria-hidden", "true");
      collection.appendChild(listClone);
    }

    const wrapVal = gsap.utils.wrap(-listSize, 0);

    gsap.set(collection, {
      [axis]: 0,
    });

    const animConfig = {
      [axis]: -listSize,
      duration,
      ease: "none",
      repeat: -1,
      onReverseComplete: () => marqueeLoop.progress(1),
      modifiers: {
        [axis]: (val) => wrapVal(parseFloat(val)) + "px",
      },
    };

    const marqueeLoop = gsap.to(collection, animConfig);

    const initialDirectionAttr =
      (wrapper.getAttribute("data-direction") || "left")
        .toLowerCase();
    const hasReverseAttribute = wrapper.hasAttribute("data-reverse");

    // Check for explicit reverse directions or the reverse attribute
    const isReverse = initialDirectionAttr === "right" ||
      initialDirectionAttr === "down" ||
      initialDirectionAttr === "bottom" ||
      hasReverseAttribute;

    const baseDirection = isReverse ? -1 : 1;

    const timeScale = {
      value: baseDirection,
    };

    const updateDirectionAttr = (dirVal) => {
      const dir = dirVal < 0
        ? (isVertical ? "bottom" : "right")
        : (isVertical ? "top" : "left");
      wrapper.setAttribute("data-direction", dir);
    };

    updateDirectionAttr(baseDirection);
    if (baseDirection < 0) marqueeLoop.progress(1);

    function applyTimeScale() {
      marqueeLoop.timeScale(timeScale.value);
      updateDirectionAttr(timeScale.value);
    }

    applyTimeScale();

    // Drag observer
    const observerConfig = {
      target: wrapper,
      type: "pointer,touch",
      preventDefault: true,
      debounce: false,
    };

    const onChangeHandler = (observerEvent) => {
      const velocity = isVertical
        ? observerEvent.velocityY
        : observerEvent.velocityX;
      let velocityTimeScale = velocity * -sensitivity;
      velocityTimeScale = gsap.utils.clamp(
        -multiplier,
        multiplier,
        velocityTimeScale,
      );

      gsap.killTweensOf(timeScale);

      const restingDirection = velocityTimeScale < 0 ? -1 : 1;

      gsap.timeline({
        onUpdate: applyTimeScale,
      })
        .to(timeScale, {
          value: velocityTimeScale,
          duration: 0.1,
          overwrite: true,
        })
        .to(timeScale, {
          value: restingDirection,
          duration: 1.0,
        });
    };

    if (isVertical) {
      observerConfig.onChangeY = onChangeHandler;
    } else {
      observerConfig.onChangeX = onChangeHandler;
    }

    const marqueeObserver = Observer.create(observerConfig);

    // Pause marquee when scrolled out of view
    ScrollTrigger.create({
      trigger: wrapper,
      start: "top bottom",
      end: "bottom top",
      onEnter: () => {
        marqueeLoop.resume();
        applyTimeScale();
        marqueeObserver.enable();
      },
      onEnterBack: () => {
        marqueeLoop.resume();
        applyTimeScale();
        marqueeObserver.enable();
      },
      onLeave: () => {
        marqueeLoop.pause();
        marqueeObserver.disable();
      },
      onLeaveBack: () => {
        marqueeLoop.pause();
        marqueeObserver.disable();
      },
    });

    wrapper.setAttribute("data-draggable-marquee-init", "initialized");
  });
}

/* ---------- PAGE SCRIPTS ---------- */
function initPageScripts() {
  has('[data-dropdown="item"]') && initAccordionCSS();
  has('[data-swiper="group"]') && initSwiperGeneral();
  has('[data-tabs="wrapper"]') && initTabSystem();
  has("[data-vimeo-player-init]") && initVimeoPlayer();
  has("[data-filter-group]") && initBasicFilterSetupMultiMatch();
  has('[data-tabs="wrapper"]') && initTabsNamed();
  has("[data-modal-group-status]") && initModalBasic();
  has("[data-gallery]") && initLightbox();
  has("[data-draggable-marquee-init]") && initDraggableMarquee();
}

/* ================================================================== */
/* INIT FUNCTIONS                                                     */
/* ================================================================== */

/* ---------- GLOBAL SCRIPTS ---------- */
function initGlobalScripts() {
  initLenis();
  if (window.innerWidth >= 992) {
    initButtonCharacterStagger();
  }
  initNavigation();
  initBeforeAfterSplitSlider();
}

function main() {
  initGlobalScripts();
  initPageScripts();
}

main();
