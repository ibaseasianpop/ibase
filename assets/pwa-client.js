(() => {
  const manifestLink = document.querySelector('link[rel="manifest"]');
  let appRoot = null;
  if (manifestLink) {
    const manifestUrl = new URL(manifestLink.getAttribute('href'), location.href);
    appRoot = new URL('./', manifestUrl);
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(new URL('sw.js', appRoot).href, { scope: appRoot.pathname })
          .catch((error) => console.warn('IBASE : service worker indisponible', error));
      }, { once: true });
    }
  }

  const button = document.getElementById('pwaInstallButton');
  const status = document.getElementById('pwaInstallStatus');
  const steps = document.getElementById('pwaInstallSteps');
  const details = document.getElementById('pwaInstallDetails');
  if (!button || !steps || !details) return;

  let installPrompt = null;
  const ua = navigator.userAgent || '';
  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  if (isStandalone) {
    button.textContent = 'IBASE est installée';
    button.disabled = true;
    if (status) status.textContent = 'Tu utilises IBASE comme une application.';
    details.hidden = true;
  } else if (isAppleMobile) {
    steps.textContent = 'Sur iPhone ou iPad, ouvre cette page dans Safari, touche Partager, puis « Ajouter à l’écran d’accueil ». IBASE se lancera ensuite depuis son icône.';
    if (status) status.textContent = 'Installation iPhone : Safari → Partager → Ajouter à l’écran d’accueil.';
  } else {
    steps.textContent = 'Sur Android, accepte « Installer l’application » si la fenêtre apparaît. Sinon, ouvre le menu ⋮ de Chrome et choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Sur ordinateur, utilise l’icône d’installation de la barre d’adresse si elle est proposée.';
    if (status) status.textContent = 'Installation Android : Chrome peut proposer l’installation après le chargement du site.';
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    button.hidden = false;
    button.textContent = 'Installer IBASE';
  });

  button.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (status) status.textContent = choice && choice.outcome === 'accepted' ? 'IBASE est en cours d’installation.' : 'Installation non lancée. Tu peux réessayer depuis le menu du navigateur.';
      installPrompt = null;
      button.hidden = true;
    } else {
      details.open = true;
      details.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  window.addEventListener('appinstalled', () => {
    button.textContent = 'IBASE est installée';
    button.disabled = true;
    button.hidden = false;
    if (status) status.textContent = 'Tu peux maintenant ouvrir IBASE depuis ton écran d’accueil.';
  });
})();
