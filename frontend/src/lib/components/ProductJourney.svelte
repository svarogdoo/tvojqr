<script lang="ts">
  import { homepageCopy } from "$lib/homepageCopy";
  import { language } from "$lib/stores/language";
  import { onMount } from "svelte";

  const stepCount = 5;
  const panameMenuImage =
    "https://pub-e2af383507a44b5b8e7458cf487429f7.r2.dev/projects/c9b71089cebc4dc7bce8bc4c0cceb8e6/languages/default/d3d3477cb54c42e8a9ba29cf2bb56df9.webp";

  let storyShell: HTMLDivElement;
  let storyStage: HTMLDivElement;
  let qrMount: HTMLDivElement;
  let activeStep = 0;
  let reducedMotion = false;
  let componentMounted = false;
  let qrRequested = false;

  function splitHighlight(title: string, highlight: string) {
    const start = title
      .toLocaleLowerCase()
      .indexOf(highlight.toLocaleLowerCase());

    return start < 0
      ? { before: title, highlight: "", after: "" }
      : {
          before: title.slice(0, start),
          highlight: title.slice(start, start + highlight.length),
          after: title.slice(start + highlight.length),
        };
  }

  $: copy = homepageCopy[$language].journey;
  $: questionBreak = copy.question.lastIndexOf(" ");
  $: redesignTitle = splitHighlight(
    copy.redesign.title,
    copy.redesign.highlight,
  );
  $: setupTitle = splitHighlight(copy.setup.title, copy.setup.highlight);

  function updateActiveStep() {
    if (!storyShell || !storyStage || reducedMotion) return;

    const shellTop = window.scrollY + storyShell.getBoundingClientRect().top;
    const scrollableDistance = Math.max(
      storyShell.offsetHeight - storyStage.offsetHeight,
      1,
    );
    const progress = Math.min(
      1,
      Math.max(0, (window.scrollY - shellTop) / scrollableDistance),
    );
    const nextStep = Math.min(stepCount - 1, Math.floor(progress * stepCount));

    if (nextStep === activeStep) return;

    const activeScene = storyShell.querySelector<HTMLElement>(
      ".story-scene.is-active",
    );
    const moveFocus = activeScene?.contains(document.activeElement) ?? false;

    activeStep = nextStep;
    if (activeStep >= 1) void ensureQrCode();

    if (moveFocus) {
      window.requestAnimationFrame(() => {
        storyStage.focus({ preventScroll: true });
      });
    }
  }

  function scrollToStep(index: number) {
    if (!storyShell || !storyStage || reducedMotion) return;

    const shellTop = window.scrollY + storyShell.getBoundingClientRect().top;
    const scrollableDistance = Math.max(
      storyShell.offsetHeight - storyStage.offsetHeight,
      1,
    );
    const targetProgress = (index + 0.5) / stepCount;

    window.scrollTo({
      top: shellTop + scrollableDistance * targetProgress,
      behavior: "smooth",
    });
  }

  async function ensureQrCode() {
    if (qrRequested || !componentMounted || !qrMount) return;
    qrRequested = true;

    const { default: QRCodeStyling } = await import("qr-code-styling");
    if (!componentMounted || !qrMount) return;

    const qrCode = new QRCodeStyling({
      data: "https://hostingqr.com",
      width: 160,
      height: 160,
      margin: 5,
      qrOptions: { errorCorrectionLevel: "Q" },
      dotsOptions: { color: "#3f4d40", type: "rounded" },
      backgroundOptions: { color: "#ffffff" },
      cornersSquareOptions: { color: "#3f4d40", type: "extra-rounded" },
      cornersDotOptions: { color: "#3f4d40", type: "dot" },
    });

    qrCode.append(qrMount);
  }

  onMount(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animationFrame = 0;
    componentMounted = true;

    const queueUpdate = () => {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        updateActiveStep();
      });
    };

    const updateMotionPreference = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) void ensureQrCode();
      queueUpdate();
    };

    updateMotionPreference();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    motionQuery.addEventListener("change", updateMotionPreference);

    return () => {
      componentMounted = false;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      motionQuery.removeEventListener("change", updateMotionPreference);
      qrMount?.replaceChildren();
    };
  });
</script>

<section id="services" class="journey-section">
  <div class="ambient-shape ambient-one" aria-hidden="true"></div>
  <div class="ambient-shape ambient-two" aria-hidden="true"></div>
  <div class="ambient-shape ambient-three" aria-hidden="true"></div>

  <header class="journey-intro">
    <h1>
      {copy.question.slice(0, questionBreak + 1)}<span class="headline-accent"
        >{copy.question.slice(questionBreak + 1)}</span
      >
    </h1>
    <div class="process-cue">
      <svg viewBox="0 0 40 150" fill="none" aria-hidden="true">
        <path
          class="cue-line"
          pathLength="1"
          d="M18 3c0 13 16 13 16 27S6 44 6 29c0-10 12-10 12 3v104"
        />
        <path class="cue-arrowhead" d="m10 128 8 9 8-9" />
      </svg>
      <span>{copy.processHint}</span>
    </div>
  </header>

  <div class="story-scroll" bind:this={storyShell}>
    <div class="story-stage" bind:this={storyStage} tabindex="-1">
      <div class="story-scenes">
        <article
          class="story-scene split-stage product-stage"
          class:is-active={activeStep === 0}
        >
          <div class="stage-heading">
            <span>{copy.process.step} 1 {copy.process.of} {stepCount}</span>
            <h2>{copy.process.chooseTitle}</h2>
          </div>
          <section class="split-panel product-panel">
            <div class="panel-copy">
              <h3>{copy.imageMenu.title}</h3>
              <p>{copy.imageMenu.description}</p>
            </div>
            <div class="phone-preview image-phone" aria-hidden="true">
              <span class="phone-speaker"></span>
              <span class="phone-screen image-menu-screen">
                <img src={panameMenuImage} alt="" />
              </span>
            </div>
          </section>

          <section class="split-panel product-panel">
            <div class="panel-copy">
              <h3>{copy.webMenu.title}</h3>
              <p>{copy.webMenu.description}</p>
            </div>
            <div class="phone-preview web-phone" aria-hidden="true">
              <span class="phone-speaker"></span>
              <span class="phone-screen web-menu-screen">
                <span class="web-menu-hero">
                  <span class="web-menu-mark">L</span>
                  <span><strong>Luna</strong><small>Kitchen & Bar</small></span>
                </span>
                <span class="web-menu-tabs"><b>Menu</b><span>Drinks</span></span
                >
                <span class="web-menu-section">Starters</span>
                <span class="web-menu-item">
                  <span><b>Bruschetta</b><small>Tomato, basil</small></span>
                  <strong>€8</strong>
                </span>
                <span class="web-menu-item">
                  <span><b>Burrata</b><small>Seasonal tomatoes</small></span>
                  <strong>€12</strong>
                </span>
              </span>
            </div>
          </section>
        </article>

        <article
          class="story-scene split-stage free-stage"
          class:is-active={activeStep === 1}
        >
          <div class="stage-heading">
            <span>{copy.process.step} 2 {copy.process.of} {stepCount}</span>
            <h2>{copy.process.prepareTitle}</h2>
          </div>
          <section class="split-panel free-panel">
            <div class="free-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="m4 20 8.5-8.5M14 3l1.2 3.8L19 8l-3.8 1.2L14 13l-1.2-3.8L9 8l3.8-1.2L14 3Z"
                ></path>
              </svg>
            </div>
            <h3>
              {redesignTitle.before}{#if redesignTitle.highlight}<mark
                  >{redesignTitle.highlight}</mark
                >{/if}{redesignTitle.after}
            </h3>
            <p>{copy.redesign.description}</p>
          </section>

          <section class="split-panel free-panel">
            <div class="free-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="3"></circle>
                <path
                  d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"
                ></path>
              </svg>
            </div>
            <h3>
              {setupTitle.before}{#if setupTitle.highlight}<mark
                  >{setupTitle.highlight}</mark
                >{/if}{setupTitle.after}
            </h3>
            <p>{copy.setup.description}</p>
          </section>
        </article>

        <article
          class="story-scene grouped-stage"
          class:is-active={activeStep === 2}
        >
          <div class="stage-heading">
            <span>{copy.process.step} 3 {copy.process.of} {stepCount}</span>
            <h2>{copy.process.guestsTitle}</h2>
          </div>
          <div class="grouped-cards">
            <div class="merged-card">
              <div class="translation-visual" aria-hidden="true">
                <div><span>🇬🇧</span><strong>Menu</strong></div>
                <div><span>🇪🇸</span><strong>Menú</strong></div>
                <div><span>🇮🇹</span><strong>Menù</strong></div>
                <div><span>🇭🇷</span><strong>Jelovnik</strong></div>
              </div>
              <div class="merged-copy">
                <h3>{copy.translations.title}</h3>
                <p>{copy.translations.description}</p>
              </div>
            </div>
            <div class="merged-card">
              <div class="qr-scene-visual">
                <div class="qr-orbit" aria-hidden="true"></div>
                <div class="qr-visual" bind:this={qrMount}></div>
              </div>
              <div class="merged-copy">
                <h3>{copy.qrCode.title}</h3>
                <p>{copy.qrCode.description}</p>
              </div>
            </div>
          </div>
        </article>

        <article
          class="story-scene grouped-stage"
          class:is-active={activeStep === 3}
        >
          <div class="stage-heading">
            <span>{copy.process.step} 4 {copy.process.of} {stepCount}</span>
            <h2>{copy.process.manageTitle}</h2>
          </div>
          <div class="grouped-cards">
            <div class="merged-card">
              <div class="maps-visual" aria-hidden="true">
                <div class="mini-map">
                  <span class="maps-label">Google Maps</span>
                  <svg class="map-pin" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"
                    ></path>
                  </svg>
                </div>
                <div class="business-preview">
                  <div>
                    <strong>Luna Kitchen & Bar</strong>
                    <span><b>4.9</b> ★★★★★</span>
                  </div>
                  <span class="menu-link">Menu</span>
                </div>
              </div>
              <div class="merged-copy">
                <h3>{copy.googleMaps.title}</h3>
                <p>{copy.googleMaps.description}</p>
              </div>
            </div>
            <div class="merged-card">
              <div class="editor-visual" aria-hidden="true">
                <div class="editor-header">
                  <span></span><span></span><span></span>
                </div>
                <div class="editor-row">
                  <div>
                    <strong>Bruschetta</strong><small>Tomato, basil</small>
                  </div>
                  <span>€8</span>
                </div>
                <div class="editor-row editor-row-active">
                  <div>
                    <strong>Fresh pasta</strong><small>Herbs, parmesan</small>
                  </div>
                  <span>€16</span>
                </div>
                <div class="editor-save">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="m5 12 4 4L19 6"></path>
                  </svg>
                </div>
              </div>
              <div class="merged-copy">
                <h3>{copy.changes.title}</h3>
                <p>{copy.changes.description}</p>
              </div>
            </div>
          </div>
        </article>

        <article
          class="story-scene final-stage"
          class:is-active={activeStep === 4}
        >
          <div class="final-card">
            <span class="final-step"
              >{copy.process.step} 5 {copy.process.of} {stepCount}</span
            >
            <h2>{copy.process.launchTitle}</h2>
            <p>{copy.process.launchDescription}</p>
            <div class="contact-actions">
              <a href="/contact">{copy.contact.contactAction}</a>
              <a href="/pricing">{copy.contact.pricingAction}</a>
            </div>
          </div>
        </article>
      </div>

      <nav class="story-progress" aria-label={copy.process.progressLabel}>
        {#each Array(stepCount) as _, index}
          <button
            type="button"
            class:is-active={activeStep === index}
            aria-current={activeStep === index ? "step" : undefined}
            aria-label={`${copy.process.step} ${index + 1} ${copy.process.of} ${stepCount}`}
            on:click={() => scrollToStep(index)}
          >
            <span aria-hidden="true"></span>
          </button>
        {/each}
      </nav>
    </div>
  </div>
</section>

<style>
  .journey-section {
    position: relative;
    overflow: clip;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    background: #f8f7f2;
  }

  .ambient-shape {
    position: absolute;
    border-radius: 50%;
    background: rgba(221, 228, 216, 0.58);
    pointer-events: none;
  }

  .ambient-one {
    top: -8rem;
    left: -11rem;
    width: 22rem;
    height: 22rem;
  }

  .ambient-two {
    top: -6rem;
    right: -12rem;
    width: 24rem;
    height: 24rem;
  }

  .ambient-three {
    right: -16rem;
    bottom: 8rem;
    width: 30rem;
    height: 30rem;
    opacity: 0.65;
  }

  .journey-intro {
    position: relative;
    z-index: 2;
    max-width: 48rem;
    margin-inline: auto;
    padding: 7rem 1rem 0.5rem;
    text-align: center;
  }

  .journey-intro h1,
  .story-scene h2,
  .story-scene h3 {
    font-family: Georgia, "Times New Roman", serif;
  }

  .journey-intro h1 {
    max-width: 22rem;
    margin-inline: auto;
    color: #292c29;
    font-size: clamp(2.2rem, 9vw, 4.75rem);
    font-weight: 600;
    line-height: 0.98;
    letter-spacing: -0.045em;
  }

  .headline-accent {
    color: #526856;
  }

  .process-cue {
    display: flex;
    width: fit-content;
    margin: 1.1rem auto 0;
    align-items: center;
    gap: 0.75rem;
    text-align: left;
  }

  .process-cue svg {
    width: 2.25rem;
    height: 8.8rem;
    overflow: visible;
    stroke: #526856;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .process-cue span {
    width: 6.5rem;
    color: #526856;
    font-family: "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive;
    font-size: clamp(0.88rem, 2vw, 1.05rem);
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: 0.01em;
    transform: rotate(-2deg);
  }

  .cue-line {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: cue-draw 2.8s ease-in-out infinite;
  }

  .cue-arrowhead {
    opacity: 0;
    animation: cue-arrow 2.8s ease-in-out infinite;
  }

  @keyframes cue-draw {
    0%,
    12% {
      opacity: 0;
      stroke-dashoffset: 1;
    }
    22% {
      opacity: 1;
    }
    68%,
    82% {
      opacity: 1;
      stroke-dashoffset: 0;
    }
    100% {
      opacity: 0;
      stroke-dashoffset: 0;
    }
  }

  @keyframes cue-arrow {
    0%,
    58% {
      opacity: 0;
      transform: translateY(-0.25rem);
    }
    70%,
    84% {
      opacity: 1;
      transform: translateY(0);
    }
    100% {
      opacity: 0;
      transform: translateY(0.2rem);
    }
  }

  .story-scroll {
    position: relative;
    z-index: 1;
    height: calc(100svh + 625svh);
    margin-top: clamp(-10rem, -18svh, -7rem);
  }

  .story-stage {
    position: sticky;
    top: 0;
    height: 100svh;
    overflow: hidden;
  }

  .story-stage:focus {
    outline: 3px solid rgba(82, 104, 86, 0.3);
    outline-offset: -4px;
  }

  .story-progress {
    position: absolute;
    z-index: 20;
    bottom: 0.75rem;
    left: 50%;
    display: flex;
    align-items: center;
    transform: translateX(-50%);
  }

  .story-progress button {
    display: grid;
    width: 2rem;
    height: 2rem;
    cursor: pointer;
    place-items: center;
    border-radius: 9999px;
  }

  .story-progress button:focus-visible {
    outline: 3px solid rgba(82, 104, 86, 0.28);
    outline-offset: -2px;
  }

  .story-progress span {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 9999px;
    background: rgba(82, 104, 86, 0.35);
    transition:
      width 220ms ease,
      background-color 220ms ease;
  }

  .story-progress button.is-active span {
    width: 1.25rem;
    background: #526856;
  }

  .story-scenes {
    position: relative;
    width: min(100%, 72rem);
    height: 100%;
    margin-inline: auto;
    padding: 5.5rem 0.75rem 1rem;
  }

  .story-scene {
    position: absolute;
    inset: 5.5rem 0.75rem 1rem;
    opacity: 0;
    transform: translateY(2rem) scale(0.98);
    visibility: hidden;
    transition:
      opacity 480ms ease,
      transform 650ms cubic-bezier(0.2, 0.7, 0.2, 1),
      visibility 0s linear 650ms;
  }

  .story-scene.is-active {
    opacity: 1;
    transform: translateY(0) scale(1);
    visibility: visible;
    transition-delay: 0s;
  }

  .stage-heading {
    grid-column: 1 / -1;
    align-self: start;
    text-align: center;
  }

  .stage-heading span,
  .final-step {
    display: block;
    color: #728073;
    font-size: 0.64rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .stage-heading h2 {
    margin-top: 0.25rem;
    color: #354337;
    font-size: clamp(1.25rem, 5vw, 2rem);
    font-weight: 600;
    line-height: 1.05;
    letter-spacing: -0.03em;
  }

  .split-stage {
    inset: 50% 0.75rem auto;
    display: grid;
    height: min(calc(100% - 8rem), 31rem);
    grid-template-rows: auto repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
    transform: translateY(calc(-50% + 2rem)) scale(0.98);
  }

  .split-stage.is-active {
    transform: translateY(-50%) scale(1);
  }

  .free-stage {
    height: min(calc(100% - 8rem), 24rem);
  }

  .grouped-stage {
    inset: calc(50% + 2rem) 0.75rem auto;
    display: grid;
    height: min(calc(100% - 8rem), 34rem);
    grid-template-rows: auto minmax(0, 1fr);
    gap: 0.75rem;
    transform: translateY(calc(-50% + 2rem)) scale(0.98);
  }

  .grouped-stage.is-active {
    transform: translateY(-50%) scale(1);
  }

  .grouped-cards {
    display: grid;
    min-height: 0;
    grid-template-rows: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
  }

  .grouped-cards .merged-card {
    width: 100%;
    min-height: 0;
  }

  .split-panel,
  .merged-card {
    border: 1px solid rgba(255, 255, 255, 0.9);
    background: rgba(255, 255, 255, 0.78);
    box-shadow: 0 20px 50px rgba(45, 53, 46, 0.09);
    backdrop-filter: blur(14px);
  }

  .split-panel {
    min-width: 0;
    border-radius: 1.5rem;
    padding: 0.85rem;
  }

  .product-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(4.5rem, 5.5rem);
    gap: 0.75rem;
    align-items: center;
  }

  .panel-copy h3,
  .free-panel h3 {
    color: #292c29;
    font-size: clamp(1rem, 5vw, 1.8rem);
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: -0.035em;
  }

  .panel-copy p,
  .free-panel p,
  .merged-copy p,
  .final-card p {
    color: #666b64;
    line-height: 1.5;
  }

  .panel-copy p,
  .free-panel p {
    margin-top: 0.45rem;
    font-size: clamp(0.65rem, 2.6vw, 0.9rem);
  }

  .contact-actions a:focus-visible {
    outline: 3px solid rgba(82, 104, 86, 0.3);
    outline-offset: 3px;
  }

  .phone-preview {
    position: relative;
    width: 100%;
    max-width: 5.5rem;
    aspect-ratio: 9 / 17;
    margin: 0 auto;
    overflow: hidden;
    border: 0.18rem solid #30332f;
    border-radius: 1.25rem;
    padding: 0.2rem 0.1rem 0.1rem;
    background: #30332f;
    box-shadow: 0 16px 38px rgba(39, 44, 38, 0.2);
  }

  .image-phone {
    transform: rotate(-2deg);
  }

  .web-phone {
    transform: rotate(2deg);
  }

  .phone-speaker {
    position: absolute;
    z-index: 2;
    top: 0.05rem;
    left: 50%;
    width: 22%;
    height: 0.1rem;
    border-radius: 9999px;
    background: #777b75;
    transform: translateX(-50%);
  }

  .phone-screen {
    display: block;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 0.95rem;
    background: #f7f3ea;
  }

  .image-menu-screen img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
  }

  .web-menu-screen {
    padding: 9% 7%;
    color: #373a34;
    font-size: clamp(0.28rem, 1.2vw, 0.5rem);
    text-align: left;
  }

  .web-menu-hero,
  .web-menu-item {
    display: flex;
    align-items: center;
  }

  .web-menu-hero {
    gap: 0.45em;
    padding: 5% 2% 8%;
  }

  .web-menu-hero strong,
  .web-menu-hero small,
  .web-menu-item b,
  .web-menu-item small {
    display: block;
  }

  .web-menu-hero strong {
    font-family: Georgia, serif;
    font-size: 1.45em;
  }

  .web-menu-hero small,
  .web-menu-item small {
    margin-top: 0.15em;
    color: #85877f;
    font-size: 0.75em;
  }

  .web-menu-mark {
    display: grid;
    width: 2.4em;
    height: 2.4em;
    place-items: center;
    border-radius: 50%;
    background: #566451;
    color: white;
    font-family: Georgia, serif;
  }

  .web-menu-tabs {
    display: flex;
    gap: 0.5em;
    border-block: 1px solid #e3ded2;
    padding-block: 0.6em;
  }

  .web-menu-section {
    display: block;
    margin-top: 1.2em;
    font-family: Georgia, serif;
    font-size: 1.15em;
    font-weight: 700;
  }

  .web-menu-item {
    justify-content: space-between;
    gap: 0.4em;
    border-bottom: 1px solid #e7e2d7;
    padding-block: 0.7em;
  }

  .free-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    column-gap: 0.75rem;
    align-content: center;
    text-align: left;
  }

  .free-panel h3 {
    grid-column: 1;
    grid-row: 1;
  }

  .free-panel p {
    grid-column: 1;
    grid-row: 2;
  }

  .free-panel h3 mark {
    border-radius: 0.25em;
    padding: 0.02em 0.18em 0.07em;
    background: #dce7d7;
    color: #405744;
    font: inherit;
  }

  .free-icon {
    display: grid;
    width: 3rem;
    height: 3rem;
    grid-column: 2;
    grid-row: 1 / 3;
    margin: 0;
    place-items: center;
    border-radius: 1rem;
    background: #526856;
    color: white;
    box-shadow: 0 14px 32px rgba(57, 75, 61, 0.2);
  }

  .free-icon svg {
    width: 1.4rem;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .final-stage {
    display: grid;
    place-items: center;
  }

  .merged-card {
    display: grid;
    width: min(100%, 42rem);
    grid-template-columns: minmax(7rem, 0.8fr) minmax(0, 1.2fr);
    gap: 1rem;
    align-items: center;
    border-radius: 1.75rem;
    padding: 1rem;
  }

  .merged-copy h3 {
    color: #292c29;
    font-size: clamp(1.5rem, 7vw, 3.2rem);
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.04em;
    overflow-wrap: anywhere;
  }

  .merged-copy p {
    margin-top: 0.6rem;
    font-size: clamp(0.75rem, 2.5vw, 1rem);
  }

  .translation-visual {
    display: grid;
    gap: 0.4rem;
  }

  .translation-visual div {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr);
    gap: 0.4rem;
    align-items: center;
    border: 1px solid #e0e3dc;
    border-radius: 0.7rem;
    padding: 0.45rem 0.55rem;
    background: white;
    color: #4a504a;
    font-size: 0.62rem;
  }

  .translation-visual strong {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .qr-scene-visual {
    position: relative;
    display: grid;
    place-items: center;
  }

  .qr-orbit {
    position: absolute;
    width: 90%;
    aspect-ratio: 1;
    border: 1px solid rgba(82, 104, 86, 0.18);
    border-radius: 50%;
  }

  .qr-visual {
    position: relative;
    display: grid;
    width: min(100%, 8.5rem);
    aspect-ratio: 1;
    place-items: center;
    overflow: hidden;
    border: 1px solid #e0e3dc;
    border-radius: 1.2rem;
    padding: 0.45rem;
    background: white;
    box-shadow: 0 12px 30px rgba(45, 53, 46, 0.1);
  }

  .qr-visual :global(canvas),
  .qr-visual :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }

  .maps-visual,
  .editor-visual {
    overflow: hidden;
    border: 1px solid #e0e3dc;
    border-radius: 1.1rem;
    background: white;
    box-shadow: 0 12px 30px rgba(45, 53, 46, 0.1);
  }

  .mini-map {
    position: relative;
    min-height: 6.5rem;
    overflow: hidden;
    background-color: #e9eee6;
    background-image:
      linear-gradient(32deg, transparent 46%, white 47% 53%, transparent 54%),
      linear-gradient(112deg, transparent 45%, white 46% 52%, transparent 53%),
      linear-gradient(rgba(111, 133, 106, 0.12) 1px, transparent 1px),
      linear-gradient(90deg, rgba(111, 133, 106, 0.12) 1px, transparent 1px);
    background-size:
      auto,
      auto,
      1.6rem 1.6rem,
      1.6rem 1.6rem;
  }

  .maps-label {
    position: absolute;
    top: 0.5rem;
    left: 0.55rem;
    color: #5b625a;
    font-size: 0.5rem;
    font-weight: 750;
  }

  .map-pin {
    position: absolute;
    top: 50%;
    left: 54%;
    width: 2rem;
    color: #b95d51;
    transform: translate(-50%, -50%);
  }

  .business-preview {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    padding: 0.55rem;
  }

  .business-preview strong,
  .business-preview span {
    display: block;
  }

  .business-preview strong {
    font-size: 0.55rem;
  }

  .business-preview div > span {
    margin-top: 0.15rem;
    color: #ba7b34;
    font-size: 0.42rem;
    white-space: nowrap;
  }

  .menu-link {
    border-radius: 9999px;
    padding: 0.3rem 0.45rem;
    background: #e6ece2;
    color: #4c5c4e;
    font-size: 0.45rem;
    font-weight: 750;
  }

  .editor-visual {
    padding-bottom: 0.5rem;
  }

  .editor-header {
    display: flex;
    gap: 0.25rem;
    border-bottom: 1px solid #e9ece6;
    padding: 0.45rem 0.55rem;
  }

  .editor-header span {
    width: 0.32rem;
    height: 0.32rem;
    border-radius: 50%;
    background: #c8cec5;
  }

  .editor-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    margin: 0.4rem;
    border: 1px solid #e7eae4;
    border-radius: 0.65rem;
    padding: 0.45rem;
    color: #3e463f;
  }

  .editor-row-active {
    border-color: #aebda9;
    box-shadow: 0 0 0 2px rgba(82, 104, 86, 0.08);
  }

  .editor-row strong,
  .editor-row small {
    display: block;
  }

  .editor-row strong {
    font-family: Georgia, serif;
    font-size: 0.55rem;
  }

  .editor-row small {
    margin-top: 0.1rem;
    color: #858b84;
    font-size: 0.45rem;
  }

  .editor-row > span {
    color: #526856;
    font-size: 0.55rem;
    font-weight: 750;
  }

  .editor-save {
    display: grid;
    width: 1.65rem;
    height: 1.65rem;
    margin: 0 auto;
    place-items: center;
    border-radius: 50%;
    background: #526856;
    color: white;
  }

  .editor-save svg {
    width: 0.85rem;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .final-card {
    width: min(100%, 42rem);
    border-radius: 2rem;
    padding: clamp(2rem, 8vw, 4rem) 1.5rem;
    background: linear-gradient(135deg, #526856, #3f5444);
    color: white;
    box-shadow: 0 26px 65px rgba(45, 53, 46, 0.2);
    text-align: center;
  }

  .final-card h2 {
    color: white;
    font-size: clamp(2rem, 9vw, 4.5rem);
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.04em;
  }

  .final-card p {
    margin: 0.8rem auto 0;
    color: rgba(255, 255, 255, 0.78);
    font-size: 0.88rem;
  }

  .final-step {
    color: rgba(255, 255, 255, 0.62);
  }

  .contact-actions {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    margin-top: 1.5rem;
  }

  .contact-actions a {
    display: inline-flex;
    min-height: 2.8rem;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 9999px;
    padding: 0.7rem 1.15rem;
    color: white;
    font-size: 0.82rem;
    font-weight: 700;
  }

  .contact-actions a:first-child {
    border-color: white;
    background: white;
    color: #405445;
  }

  @media (min-width: 700px) {
    .journey-intro {
      padding-top: 9.25rem;
      padding-bottom: 0;
    }

    .journey-intro h1 {
      max-width: none;
    }

    .story-scenes {
      padding: 6rem 2rem 2rem;
    }

    .story-scroll {
      height: calc(100svh + 410svh);
    }

    .story-progress {
      display: none;
    }

    .story-scene {
      inset: 6rem 2rem 2rem;
    }

    .split-stage {
      inset: 50% 2rem auto;
      height: min(calc(100% - 10rem), 32rem);
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: auto 1fr;
      gap: 1.5rem;
    }

    .free-stage {
      height: min(calc(100% - 10rem), 22rem);
    }

    .grouped-stage {
      inset: 50% 2rem auto;
      height: min(calc(100% - 10rem), 30rem);
      gap: 1rem;
    }

    .grouped-cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: 1fr;
      gap: 1.5rem;
    }

    .grouped-cards .merged-card {
      grid-template-columns: minmax(9rem, 0.8fr) minmax(0, 1.2fr);
      gap: 1.5rem;
      padding: 1.5rem;
    }

    .grouped-cards .merged-copy h3 {
      font-size: clamp(1.8rem, 3vw, 2.8rem);
    }

    .stage-heading h2 {
      font-size: clamp(1.65rem, 3vw, 2.5rem);
    }

    .split-panel {
      border-radius: 2rem;
      padding: 1.75rem;
    }

    .product-panel {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(7rem, 10rem);
      gap: 1rem;
      align-items: center;
    }

    .panel-copy h3,
    .free-panel h3 {
      font-size: clamp(1.7rem, 3vw, 2.8rem);
    }

    .panel-copy p,
    .free-panel p {
      font-size: clamp(0.85rem, 1.2vw, 1rem);
    }

    .phone-preview {
      width: 100%;
      max-width: 10rem;
      margin: 0 auto;
    }

    .free-icon {
      width: 4.5rem;
      height: 4.5rem;
      border-radius: 1.4rem;
    }

    .free-panel {
      display: flex;
      flex-direction: column;
      justify-content: center;
      text-align: center;
    }

    .free-panel .free-icon {
      margin: 0 auto 1rem;
    }

    .free-icon svg {
      width: 2rem;
    }

    .merged-card {
      width: min(100%, 52rem);
      grid-template-columns: minmax(14rem, 0.8fr) minmax(0, 1.2fr);
      gap: 2.5rem;
      border-radius: 2.25rem;
      padding: 2.5rem;
    }

    .merged-copy h3 {
      font-size: clamp(2.5rem, 5vw, 4.5rem);
    }

    .translation-visual {
      gap: 0.6rem;
    }

    .translation-visual div {
      grid-template-columns: 2rem minmax(0, 1fr);
      gap: 0.7rem;
      padding: 0.7rem 0.8rem;
      font-size: 0.78rem;
    }

    .qr-visual {
      width: min(100%, 12rem);
    }

    .mini-map {
      min-height: 10rem;
    }

    .business-preview {
      padding: 0.8rem;
    }

    .business-preview strong {
      font-size: 0.72rem;
    }

    .business-preview div > span {
      font-size: 0.55rem;
    }

    .menu-link {
      padding: 0.4rem 0.65rem;
      font-size: 0.58rem;
    }

    .editor-row strong {
      font-size: 0.72rem;
    }

    .editor-row small,
    .editor-row > span {
      font-size: 0.58rem;
    }

    .contact-actions {
      flex-direction: row;
      justify-content: center;
    }

    .contact-actions a {
      min-width: 9rem;
    }
  }

  @media (min-width: 1200px) and (min-height: 1000px) {
    .story-scroll {
      margin-top: clamp(-36rem, calc(18rem - 50svh), -10rem);
    }
  }

  @media (max-height: 600px) and (prefers-reduced-motion: no-preference) {
    .story-scroll {
      margin-top: -4rem;
    }

    .story-scenes {
      padding-top: 4.25rem;
      padding-bottom: 0.5rem;
    }

    .story-scene {
      inset: 4.25rem 0.75rem 0.5rem;
    }

    .split-stage {
      inset: 50% 0.75rem auto;
      height: min(calc(100% - 6rem), 24rem);
    }

    .free-stage {
      height: min(calc(100% - 6rem), 18rem);
    }

    .grouped-stage {
      inset: 50% 0.75rem auto;
      height: min(calc(100% - 5rem), 27rem);
    }

    .split-panel {
      padding: 0.65rem;
    }

    .panel-copy h3,
    .free-panel h3 {
      font-size: clamp(0.9rem, 4.5vh, 1.35rem);
    }

    .panel-copy p,
    .free-panel p {
      font-size: 0.62rem;
      line-height: 1.35;
    }

    .phone-preview {
      width: min(55%, 4.5rem);
    }

    .free-icon {
      width: 2.5rem;
      height: 2.5rem;
      margin-bottom: 0.6rem;
    }

    .merged-card {
      padding: 0.75rem;
    }

    .merged-copy h3 {
      font-size: clamp(1.35rem, 6vh, 2.4rem);
    }

    .grouped-cards .merged-copy h3 {
      font-size: clamp(1.15rem, 5vh, 1.55rem);
    }

    .merged-copy p {
      margin-top: 0.35rem;
      font-size: 0.68rem;
      line-height: 1.4;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .cue-line,
    .cue-arrowhead {
      opacity: 1;
      stroke-dashoffset: 0;
      animation: none;
    }

    .story-scroll {
      height: auto;
      margin-top: 0;
      padding: 1rem 0.75rem 5rem;
    }

    .story-progress {
      display: none;
    }

    .story-stage {
      position: static;
      height: auto;
      overflow: visible;
    }

    .story-scenes {
      display: grid;
      height: auto;
      gap: 1rem;
      padding: 0;
    }

    .story-scene {
      position: static;
      min-height: 34rem;
      opacity: 1;
      transform: none;
      visibility: visible;
      transition: none;
    }

    .split-stage {
      height: auto;
      grid-template-rows: auto repeat(2, minmax(14rem, auto));
    }

    .grouped-stage {
      height: auto;
      transform: none;
    }

    .grouped-cards {
      grid-template-rows: repeat(2, minmax(14rem, auto));
    }

    .final-stage {
      min-height: 26rem;
    }
  }
</style>
