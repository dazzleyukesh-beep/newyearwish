(() => {
  const HAND_X = 532;
  const HAND_Y = 864;

  // Each balloon+thread is a single unified element anchored at the star's hand (532, 864)
  // maxRightRot keeps every balloon strictly inside the right dashed stroke border and bounces back on contact
  const balloons = [
    { id: 'red', el: document.getElementById('balloon-red'), ampRot: 2.2, maxRightRot: 2.2, ampScale: 0.02, speed: 0.00135, phase: 0.0, boost: 0 },
    { id: 'orange', el: document.getElementById('balloon-orange'), ampRot: 2.4, maxRightRot: 0.9, ampScale: 0.022, speed: 0.0012, phase: 1.4, boost: 0 },
    { id: 'green', el: document.getElementById('balloon-green'), ampRot: 2.6, maxRightRot: 0.4, ampScale: 0.018, speed: 0.00145, phase: 2.7, boost: 0 },
    { id: 'blue', el: document.getElementById('balloon-blue'), ampRot: 2.4, maxRightRot: 2.4, ampScale: 0.021, speed: 0.00128, phase: 3.9, boost: 0 },
    { id: 'yellow', el: document.getElementById('balloon-yellow'), ampRot: 2.1, maxRightRot: 1.5, ampScale: 0.019, speed: 0.0015, phase: 5.1, boost: 0 },
  ];

  function animateBalloons(time) {
    // Pause balloon loop when tab is hidden or a modal overlay is covering the screen
    const modalOpen =
      envelopeOverlay.classList.contains('visible') ||
      createWishOverlay.classList.contains('open') ||
      sharePromptOverlay.classList.contains('open') ||
      shareSheetOverlay.classList.contains('open');

    if (!document.hidden && !modalOpen) {
      for (const b of balloons) {
        const t = time * b.speed + b.phase;
        let rot = Math.sin(t) * b.ampRot + Math.cos(t * 0.65) * 0.6;

        // Bounce back inward when reaching the dashed stroke boundary
        if (rot > b.maxRightRot) {
          rot = b.maxRightRot - (rot - b.maxRightRot) * 0.9;
        }

        const scaleY = 1 + Math.sin(t * 1.15) * b.ampScale + Math.min(b.boost, 18) * 0.0022;
        const scaleX = 1 - Math.sin(t * 1.15) * (b.ampScale * 0.35);

        if (b.boost > 0.05) {
          b.boost *= 0.92;
        } else {
          b.boost = 0;
        }

        b.el.setAttribute(
          'transform',
          `translate(${HAND_X}, ${HAND_Y}) rotate(${rot.toFixed(2)}) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}) translate(${-HAND_X}, ${-HAND_Y})`
        );
      }
    }

    requestAnimationFrame(animateBalloons);
  }

  requestAnimationFrame(animateBalloons);

  // Replay hand-scribble heart animation cleanly
  function replayHearts() {
    const paths = document.querySelectorAll('.scribble-path');
    paths.forEach((p) => {
      p.style.animation = 'none';
      // Force reflow
      void p.getBoundingClientRect();
      p.style.animation = '';
    });
  }

  // Scrapbook-themed sparkle burst (4-point paper-cutout stars & confetti dots)
  const sparklesGroup = document.getElementById('sparklesGroup');
  const overlaySvg = document.getElementById('overlaySvg');
  const sparkleColors = ['#F6D967', '#FB8B81', '#FFF3D6', '#6AA5FF', '#FB595C', '#78B861'];

  function createPaperStar(x, y, size, color) {
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    // 4-point hand-cut paper sparkle star
    const s = size;
    const i = size * 0.28;
    star.setAttribute(
      'd',
      `M 0 ${-s} Q ${i * 0.4} ${-i * 0.4} ${s} 0 Q ${i * 0.4} ${i * 0.4} 0 ${s} Q ${-i * 0.4} ${i * 0.4} ${-s} 0 Q ${-i * 0.4} ${-i * 0.4} 0 ${-s} Z`
    );
    star.setAttribute('fill', color);
    star.setAttribute('stroke', '#4B2730');
    star.setAttribute('stroke-width', '1.2');
    star.setAttribute('stroke-opacity', '0.35');
    star.style.transformOrigin = '0 0';
    star.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(0.3) rotate(0deg)`;
    star.style.transition =
      'transform 820ms cubic-bezier(0.18, 0.85, 0.28, 1), opacity 820ms ease-out';
    return star;
  }

  function spawnSparkleAtSvg(svgX, svgY, count = 8, spread = 60) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const dist = 24 + Math.random() * spread;
      const tx = svgX + Math.cos(angle) * dist;
      const ty = svgY + Math.sin(angle) * dist - 14;
      const color = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
      const rot = (Math.random() - 0.5) * 140;

      let el;
      if (i % 2 === 0) {
        el = createPaperStar(svgX, svgY, 12 + Math.random() * 10, color);
      } else {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        el.setAttribute('cx', '0');
        el.setAttribute('cy', '0');
        el.setAttribute('r', (4.5 + Math.random() * 4.5).toFixed(1));
        el.setAttribute('fill', color);
        el.style.transform = `translate(${svgX.toFixed(1)}px, ${svgY.toFixed(1)}px) scale(0.5)`;
        el.style.transition =
          'transform 760ms cubic-bezier(0.18, 0.85, 0.28, 1), opacity 760ms ease-out';
      }

      sparklesGroup.appendChild(el);

      requestAnimationFrame(() => {
        el.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(1.05) rotate(${rot.toFixed(0)}deg)`;
        el.style.opacity = '0';
      });

      setTimeout(() => el.remove(), 860);
    }
  }

  function spawnSparkles(clientX, clientY, count = 8, spread = 55) {
    const ctm = overlaySvg.getScreenCTM();
    let svgX;
    let svgY;
    if (ctm) {
      const pt = overlaySvg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgPt = pt.matrixTransform(ctm.inverse());
      svgX = svgPt.x;
      svgY = svgPt.y;
    } else {
      const rect = overlaySvg.getBoundingClientRect();
      svgX = ((clientX - rect.left) * 824) / rect.width;
      svgY = ((clientY - rect.top) * 1834) / rect.height;
    }
    spawnSparkleAtSvg(svgX, svgY, count, spread);
  }

  // Magical scrapbook reveal on first touch/click
  const card = document.getElementById('card');
  const scribbleCover = document.getElementById('scribbleCover');
  let isRevealed = false;

  function revealCard(clientX, clientY) {
    if (isRevealed) return;
    isRevealed = true;

    scribbleCover.classList.add('revealing');
    card.classList.add('revealed');
    replayHearts();

    // Immediate burst at tap/click point
    if (typeof clientX === 'number' && typeof clientY === 'number') {
      spawnSparkles(clientX, clientY, 14, 120);
    }

    // Scattered scrapbook sparkles twinkling across the page during reveal
    const burstPoints = [
      [190, 260],
      [620, 310],
      [340, 690],
      [180, 560],
      [580, 880],
      [420, 1280],
      [250, 1480],
      [610, 1520],
    ];

    burstPoints.forEach(([bx, by], idx) => {
      setTimeout(() => {
        spawnSparkleAtSvg(bx, by, 5, 75);
      }, idx * 75);
    });

    setTimeout(() => {
      scribbleCover.remove();
    }, 1050);
  }

  // 3D scrapbook envelope popup (3 seconds after reveal) & personalized wish sharing
  const envelopeOverlay = document.getElementById('envelopeOverlay');
  const envelope = document.getElementById('envelope');
  const envCard = document.getElementById('envCard');
  const wishCloseBtn = document.getElementById('wishCloseBtn');
  const msgTriggerBtn = document.getElementById('msgTriggerBtn');
  const wishFriendBtn = document.getElementById('wishFriendBtn');
  const sharePromptOverlay = document.getElementById('sharePromptOverlay');
  const sharePromptCloseBtn = document.getElementById('sharePromptCloseBtn');
  const sharePromptActionBtn = document.getElementById('sharePromptActionBtn');
  const createWishOverlay = document.getElementById('createWishOverlay');
  const createWishForm = document.getElementById('createWishForm');
  const createCloseBtn = document.getElementById('createCloseBtn');
  const friendNameInput = document.getElementById('friendNameInput');
  const friendMsgInput = document.getElementById('friendMsgInput');
  const previewWishBtn = document.getElementById('previewWishBtn');
  const previewShareBtn = document.getElementById('previewShareBtn');
  const shareStatus = document.getElementById('shareStatus');
  const shareSheetOverlay = document.getElementById('shareSheetOverlay');
  const shareSheetCloseBtn = document.getElementById('shareSheetCloseBtn');
  const shareCodeInput = document.getElementById('shareCodeInput');
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const shareWhatsappBtn = document.getElementById('shareWhatsappBtn');
  const shareInstagramBtn = document.getElementById('shareInstagramBtn');
  const shareSmsBtn = document.getElementById('shareSmsBtn');
  const shareSheetStatus = document.getElementById('shareSheetStatus');
  const dearTextEl = document.getElementById('dearText');
  const envFrontTitleEl = document.querySelector('.env-front-title');
  const wishMessageTextEl = document.getElementById('wishMessageText');

  let popupTimerId = null;
  let envelopeOpened = false;
  let receivedName = 'Friend';
  let receivedMsg = 'Wish you Happy New Year my dear.';
  let outgoingName = 'Friend';
  let outgoingMsg = 'Wish you Happy New Year my dear.';

  function toTitleCase(name) {
    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  function applyPersonalization(rawName, rawMsg) {
    const cleanName = toTitleCase(rawName || 'Friend') || 'Friend';
    const cleanMsg = (rawMsg || 'Wish you Happy New Year my dear.').trim() || 'Wish you Happy New Year my dear.';
    dearTextEl.textContent = `Dear ${cleanName}`;
    envFrontTitleEl.textContent = `For ${cleanName}`;
    wishMessageTextEl.textContent = cleanMsg;
    previewShareBtn.textContent = `Share with ${cleanName}`;
  }

  function applyPreviewCard(rawName, rawMsg) {
    const cleanName = toTitleCase(rawName || 'Friend') || 'Friend';
    const cleanMsg = (rawMsg || 'Wish you Happy New Year my dear.').trim() || 'Wish you Happy New Year my dear.';
    outgoingName = cleanName;
    outgoingMsg = cleanMsg;
    envFrontTitleEl.textContent = `For ${cleanName}`;
    wishMessageTextEl.textContent = cleanMsg;
    previewShareBtn.textContent = `Share with ${cleanName}`;
  }

  function buildShareUrl(name, msg) {
    const shareUrl = new URL(window.location.href);
    shareUrl.search = '';
    shareUrl.searchParams.set('w', encodeWishToken(name, msg));
    return shareUrl.toString();
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      shareCodeInput.select();
      return document.execCommand('copy');
    }
  }

  function openShareSheet(name, msg) {
    const finalUrl = buildShareUrl(name, msg);
    const shareText = `Happy New Year ${name}! I made a special card for you: ${finalUrl}`;
    shareCodeInput.value = finalUrl;
    shareWhatsappBtn.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    shareSmsBtn.href = `sms:?body=${encodeURIComponent(shareText)}`;
    shareSheetStatus.textContent = '';
    shareSheetOverlay.classList.add('open');
  }

  // URL-safe Base64 encoding/decoding for ?w=... links (hides name & message in URL)
  function encodeWishToken(name, msg) {
    const json = JSON.stringify({ t: name, m: msg });
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (const b of bytes) {
      binary += String.fromCharCode(b);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeWishToken(token) {
    try {
      let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) base64 += '=';
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (parsed && typeof parsed === 'object') {
        return { name: parsed.t || '', msg: parsed.m || '' };
      }
    } catch {
      return null;
    }
    return null;
  }

  // Check URL parameters: ?w= (encoded) or ?to= (legacy)
  const urlParams = new URLSearchParams(window.location.search);
  const encodedToken = urlParams.get('w');
  const decodedWish = encodedToken ? decodeWishToken(encodedToken) : null;
  const hasSharedWish = Boolean(decodedWish || urlParams.has('to'));

  if (decodedWish) {
    receivedName = toTitleCase(decodedWish.name || 'Friend') || 'Friend';
    receivedMsg = (decodedWish.msg || 'Wish you Happy New Year my dear.').trim() || 'Wish you Happy New Year my dear.';
    applyPersonalization(receivedName, receivedMsg);
  } else if (urlParams.has('to')) {
    receivedName = toTitleCase(urlParams.get('to') || 'Friend') || 'Friend';
    receivedMsg = (urlParams.get('msg') || 'Wish you Happy New Year my dear.').trim() || 'Wish you Happy New Year my dear.';
    applyPersonalization(receivedName, receivedMsg);
  } else {
    applyPersonalization(receivedName, receivedMsg);
    // Direct visit without a shared wish: reveal scene & open creator immediately
    isRevealed = true;
    card.classList.add('revealed');
    scribbleCover.remove();
    createWishOverlay.classList.add('open');
  }

  function showEnvelopePopup(isPreview = false) {
    if (popupTimerId) {
      clearTimeout(popupTimerId);
      popupTimerId = null;
    }
    // Reset envelope to closed front face so it can be opened fresh
    envelopeOpened = false;
    envelope.classList.remove('flipped', 'flap-open', 'card-out');
    envelope.classList.toggle('is-preview', Boolean(isPreview));
    envelopeOverlay.classList.add('visible');
  }

  function scheduleMessagePopup() {
    if (popupTimerId) clearTimeout(popupTimerId);
    popupTimerId = setTimeout(() => {
      showEnvelopePopup();
    }, 5000);
  }

  function openEnvelopeSequence(clientX, clientY) {
    if (envelopeOpened) return;
    envelopeOpened = true;

    // 1. Flip/turn envelope to the back side
    envelope.classList.add('flipped');

    // 2. Open the top triangular flap
    setTimeout(() => {
      envelope.classList.add('flap-open');
    }, 480);

    // 3. Slide the card out from the envelope & burst sparkles
    setTimeout(() => {
      envelope.classList.add('card-out');
      if (typeof clientX === 'number' && typeof clientY === 'number') {
        spawnSparkles(clientX, clientY, 14, 110);
      }
    }, 880);
  }

  function closeEnvelopeOverlay() {
    const wasPreview = envelope.classList.contains('is-preview');
    envelopeOverlay.classList.remove('visible');

    if (wasPreview) {
      // Restore the user's own received envelope/card content after closing a preview
      setTimeout(() => {
        envelope.classList.remove('is-preview');
        applyPersonalization(receivedName, receivedMsg);
      }, 250);
      return;
    }

    if (envelopeOpened) {
      setTimeout(() => {
        sharePromptOverlay.classList.add('open');
      }, 1000);
    }
  }

  function openCreateWishModal() {
    shareStatus.textContent = '';
    createWishOverlay.classList.add('open');
  }

  msgTriggerBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    showEnvelopePopup();
  });

  wishFriendBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    openCreateWishModal();
  });

  sharePromptActionBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    sharePromptOverlay.classList.remove('open');
    openCreateWishModal();
  });

  sharePromptCloseBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    sharePromptOverlay.classList.remove('open');
  });

  sharePromptOverlay.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target === sharePromptOverlay) {
      sharePromptOverlay.classList.remove('open');
    }
  });

  createCloseBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    createWishOverlay.classList.remove('open');
  });

  createWishOverlay.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target === createWishOverlay) {
      createWishOverlay.classList.remove('open');
    }
  });

  previewWishBtn.addEventListener('click', () => {
    const name = friendNameInput.value.trim() || 'Friend';
    const msg = friendMsgInput.value.trim() || 'Wish you Happy New Year my dear.';
    applyPreviewCard(name, msg);
    createWishOverlay.classList.remove('open');
    showEnvelopePopup(true);
  });

  previewShareBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    openShareSheet(outgoingName, outgoingMsg);
  });

  createWishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = toTitleCase(friendNameInput.value) || 'Friend';
    const msg = friendMsgInput.value.trim() || 'Wish you Happy New Year my dear.';
    outgoingName = name;
    outgoingMsg = msg;
    createWishOverlay.classList.remove('open');
    openShareSheet(name, msg);
  });

  copyCodeBtn.addEventListener('pointerdown', async (e) => {
    e.stopPropagation();
    const ok = await copyToClipboard(shareCodeInput.value);
    shareSheetStatus.textContent = ok
      ? 'Code copied! Paste it anywhere.'
      : 'Select and copy the link above.';
  });

  shareInstagramBtn.addEventListener('pointerdown', async (e) => {
    e.stopPropagation();
    const shareText = `Happy New Year ${outgoingName}! I made a special card for you: ${shareCodeInput.value}`;
    await copyToClipboard(shareText);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Happy New Year, ${outgoingName}!`,
          text: outgoingMsg,
          url: shareCodeInput.value,
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    shareSheetStatus.textContent = 'Copied! Opening Instagram to paste in DM.';
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
  });

  shareSheetCloseBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    shareSheetOverlay.classList.remove('open');
  });

  shareSheetOverlay.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.target === shareSheetOverlay) {
      shareSheetOverlay.classList.remove('open');
    }
  });

  envelope.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    openEnvelopeSequence(e.clientX, e.clientY);
  });

  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const rect = envelope.getBoundingClientRect();
      openEnvelopeSequence(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  });

  envCard.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });

  wishCloseBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    closeEnvelopeOverlay();
  });

  envelopeOverlay.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (envelopeOpened) {
      closeEnvelopeOverlay();
    }
  });

  scribbleCover.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    revealCard(e.clientX, e.clientY);
    scheduleMessagePopup();
  });

  scribbleCover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const rect = card.getBoundingClientRect();
      revealCard(rect.left + rect.width / 2, rect.top + rect.height / 2);
      scheduleMessagePopup();
    }
  });

  // Tap a balloon to give it an extra playful float boost
  balloons.forEach((b) => {
    b.el.addEventListener('pointerdown', (e) => {
      if (!isRevealed) return;
      e.stopPropagation();
      b.boost = 22;
      spawnSparkles(e.clientX, e.clientY);
    });
  });

  // Tap anywhere on the revealed card to replay the hand-scribble hearts & burst sparkles
  card.addEventListener('pointerdown', (e) => {
    if (!isRevealed) return;
    replayHearts();
    spawnSparkles(e.clientX, e.clientY);
  });
})();
