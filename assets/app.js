// Travel Blue · assistant voyage WhatsApp 24/7
(function () {
  'use strict';
  var I = window.ico;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$('i[data-i]').forEach(function (n) { n.outerHTML = I(n.getAttribute('data-i'), n.getAttribute('class') || ''); });

  var AUTO = /[?&]auto=1/.test(location.search);
  var chat = $('#chat'), st = $('#wa-st'), sheet = $('#sheet');
  var run = 0, horloge, jour;
  var JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

  /* ---------- horloge ---------- */
  function hhmm(d) { var m = d.getMinutes(); return d.getHours() + ':' + (m < 10 ? '0' : '') + m; }
  function montre() {
    $('#sb-h').textContent = hhmm(horloge);
    $('#ag-h').textContent = JOURS[horloge.getDay()] + ' ' + horloge.getDate() + '/' + (horloge.getMonth() + 1) + ' · ' + hhmm(horloge);
  }
  function avance(min) { horloge = new Date(horloge.getTime() + (min || 0) * 60000); montre(); }
  function attend(ms, id) {
    return new Promise(function (ok, ko) { setTimeout(function () { id === run ? ok() : ko('stop'); }, AUTO ? 0 : ms); });
  }

  /* ---------- bulles ---------- */
  function bas() { chat.scrollTop = chat.scrollHeight; }
  function bulle(cote, html, cls) {
    var d = document.createElement('div');
    d.className = 'm ' + cote + (cls ? ' ' + cls : '');
    d.innerHTML = html + '<span class="tm">' + hhmm(horloge) + (cote === 'out' ? I('check-check') : '') + '</span>';
    chat.appendChild(d); bas(); return d;
  }
  function etiquette(t, cls) { var d = document.createElement('div'); d.className = 'm ' + (cls || 'day'); d.innerHTML = t; chat.appendChild(d); bas(); }
  function client(html, id, ms, min) {
    return attend(ms == null ? 1000 : ms, id).then(function () { avance(min || 0); bulle('out', html); });
  }
  function bot(html, id, ms, min, cls) {
    return attend(500, id).then(function () {
      st.textContent = 'en train d\u2019écrire\u2026';
      var t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<span></span><span></span><span></span>';
      chat.appendChild(t); bas();
      return attend(ms || 1200, id).then(function () { t.remove(); st.textContent = 'en ligne'; avance(min || 0); return bulle('in', html, cls); });
    });
  }

  /* ---------- message à choix (liste WhatsApp) ---------- */
  function choix(id, texte, bouton, titre, options, pick) {
    return bot(texte + '<span class="lbtn">' + I('list') + bouton + '</span>', id, 1300, 0, 'list').then(function (b) {
      return new Promise(function (ok, ko) {
        var fini = false, timer;
        function ouvrir() {
          if (id !== run) return ko('stop');
          $('#sheet-t').textContent = titre;
          var l = $('#sheet-l'); l.innerHTML = '';
          var envoyer = $('#sheet-send'); envoyer.className = '';
          options.concat([{ t: 'Autre', s: 'Écrire ma demande' }]).forEach(function (o, i) {
            var r = document.createElement('div');
            r.className = 'opt' + (i === pick ? ' go' : '');
            r.innerHTML = '<span class="ot"><b>' + o.t + '</b><small>' + o.s + '</small></span><span class="rd"></span>';
            if (i === pick) r.addEventListener('click', valider);
            l.appendChild(r);
          });
          sheet.hidden = false;
          timer = setTimeout(valider, AUTO ? 0 : 2600);
        }
        function valider() {
          if (fini) return; fini = true; clearTimeout(timer);
          if (id !== run) { sheet.hidden = true; return ko('stop'); }
          var r = $$('#sheet-l .opt')[pick]; r.classList.add('sel'); $('#sheet-send').className = 'ok';
          attend(700, id).then(function () {
            sheet.hidden = true; avance(1);
            bulle('out', '<b>' + options[pick].t + '</b><br>' + options[pick].s);
            ok();
          }, ko);
        }
        b.querySelector('.lbtn').addEventListener('click', function () { if (sheet.hidden && !fini) { clearTimeout(timer); ouvrir(); } });
        timer = setTimeout(ouvrir, AUTO ? 0 : 1000);
      });
    });
  }

  /* ---------- côté agence ---------- */
  var FICHE = {};
  function dossier(ref, titre, champs) {
    $('#ag-ref').textContent = ref; $('#ag-titre').textContent = titre;
    var f = $('#fiche'); f.innerHTML = ''; FICHE = {};
    champs.forEach(function (c) {
      var d = document.createElement('div');
      if (c.w) d.className = 'w';
      if (c.tot) d.className += ' tot';
      d.innerHTML = I(c.i) + '<span><dt>' + c.l + '</dt><dd class="vide">En attente</dd></span>';
      f.appendChild(d); FICHE[c.k] = d.querySelector('dd');
    });
    $('#tl').innerHTML = '<li class="vide"><time></time><span class="dot"></span><span>Le fil se remplit avec la conversation</span></li>';
    $('#tm').hidden = true;
  }
  function champ(k, v) { var d = FICHE[k]; if (!d) return; d.className = ''; d.innerHTML = v; void d.offsetWidth; d.className = 'neuf'; }
  function statut(t, cls, ic) { var p = $('#ag-pill'); p.className = 'pill' + (cls ? ' ' + cls : ''); p.innerHTML = I(ic || 'bell') + '<span>' + t + '</span>'; }
  function fil(t, cls) {
    var tl = $('#tl'); var v = tl.querySelector('.vide'); if (v) v.remove();
    var li = document.createElement('li'); if (cls) li.className = cls;
    li.innerHTML = '<time>' + hhmm(horloge) + '</time><span class="dot"></span><span>' + t + '</span>';
    tl.appendChild(li); tl.scrollTop = tl.scrollHeight;
  }
  function manager(t, p) { $('#tm-t').textContent = t; $('#tm-p').innerHTML = p; $('#tm').hidden = false; }

  /* ---------- 1. demande du dimanche soir ---------- */
  function demande(id) {
    horloge = new Date(2026, 11, 6, 21, 40); montre();
    dossier('Dossier TB-D-2026-1206', 'Mission Paris · Mme Aïssata Touré', [
      { k: 'voy', i: 'user', l: 'Voyageuse' }, { k: 'ent', i: 'building-2', l: 'Entreprise' },
      { k: 'mis', i: 'map-pin', l: 'Mission' }, { k: 'pol', i: 'shield-check', l: 'Politique voyage' },
      { k: 'vol', i: 'plane', l: 'Vols' }, { k: 'hot', i: 'hotel', l: 'Hébergement' },
      { k: 'vis', i: 'stamp', l: 'Visa et assurance' }, { k: 'tot', i: 'receipt', l: 'Devis', tot: 1 }
    ]);
    statut('Nouvelle demande', '', 'bell');
    etiquette('Dimanche 6 décembre');
    return client('Bonsoir, mission à Paris du 14 au 18 décembre, réunion client le 15 à 9\u00a0h à La Défense.', id, 700)
      .then(function () {
        fil('Message WhatsApp reçu de Mme Touré, reconnue par son numéro', 'k');
        champ('voy', 'Mme Aïssata Touré<small>Consultante senior</small>');
        champ('ent', 'Lagune Énergie Conseil<small>Plateau · 60 salariés</small>');
        champ('mis', 'Paris, du 14 au 18/12<small>Réunion mar. 15/12 à 9\u00a0h, La Défense</small>');
        statut('En cours', '', 'hourglass');
        return bot('Bonsoir Madame Touré. C\u2019est noté pour <b>Lagune Énergie Conseil</b> : Paris du lundi 14 au vendredi 18 décembre, réunion le 15 à 9\u00a0h à La Défense.<div class="card-in">' + I('shield-check') + '<span>Votre politique voyage : <b>économique</b> sous 7\u00a0h de vol, premium au-delà ; hôtel 4 étoiles jusqu\u2019à <b>180 € TTC la nuit</b>.</span></div>', id, 1600, 0);
      })
      .then(function () {
        champ('pol', 'Économique sous 7\u00a0h<small>Hôtel 4 étoiles, 180 € TTC max. la nuit</small>');
        fil('Politique voyage Lagune Énergie Conseil appliquée');
        return choix(id, 'Voici trois vols qui vous posent à Paris avant la réunion du mardi. Prix aller-retour TTC.', 'Voir les vols', 'Vols Abidjan → Paris', [
          { t: 'AF 703 direct · Premium economy', s: 'Lun. 14/12 23\u00a0h\u00a035 → 7\u00a0h\u00a010 · 6\u00a0h\u00a035 de vol · 1 285 000 FCFA TTC' },
          { t: 'AF 703 direct · Économique', s: 'Même vol, conforme à la politique · 845 000 FCFA TTC' },
          { t: 'Royal Air Maroc via Casablanca', s: 'Dim. 13/12, arrivée la veille · 1 escale · 690 000 FCFA TTC' }
        ], 0);
      })
      .then(function () {
        return bot('Bon choix pour arriver reposée. Le vol fait 6\u00a0h\u00a035, la premium economy sort donc de votre politique : je la garde et je la signale à votre travel manager, qui fait valider l\u2019écart par Lagune Énergie Conseil avant l\u2019émission.<br><br>Retour proposé : <b>AF 702</b>, vendredi 18/12, départ Paris CDG 13\u00a0h\u00a055, arrivée Abidjan 18\u00a0h\u00a035.', id, 1800, 1);
      })
      .then(function () {
        champ('vol', 'AF 703 · lun. 14/12 23\u00a0h\u00a035<small>Retour AF 702 ven. 18/12 · Premium economy</small>');
        fil('Vol AF 703 choisi · écart premium economy à valider', 'w');
        return choix(id, 'Pour l\u2019hôtel, deux 4 étoiles près de La Défense, sous votre plafond. Prix par nuit TTC.', 'Voir les hôtels', 'Hôtels, 4 nuits du 14 au 18/12', [
          { t: 'Novotel Paris La Défense', s: '4 étoiles · à pied de la réunion · 165 € TTC la nuit' },
          { t: '4 étoiles à Courbevoie', s: '12 min en navette · 149 € TTC la nuit' }
        ], 0);
      })
      .then(function () {
        champ('hot', 'Novotel Paris La Défense<small>4 nuits · 165 € TTC la nuit · 432 900 FCFA TTC</small>');
        champ('vis', 'Schengen court séjour<small>RDV TLScontact Abidjan · assurance incluse</small>');
        fil('Novotel Paris La Défense retenu, 4 nuits');
        return bot('Voici votre devis récapitulatif.', id, 1300, 11);
      })
      .then(function () {
        return bot('<a class="doc" href="assets/devis-TB-D-2026-1206.pdf" target="_blank" rel="noopener"><img src="assets/img/devis-apercu.png" alt="Aperçu du devis TB-D-2026-1206"><span class="dl">' + I('file-text') + '<span><b>Devis TB-D-2026-1206.pdf</b><small>1 page · PDF</small></span></span></a>' +
          '<ul><li>Billet AF 703 / AF 702, premium economy : 1 285 000 FCFA TTC</li><li>Novotel, 4 nuits : 432 900 FCFA TTC</li><li>Transferts aéroport : 65 000 FCFA TTC</li><li>Frais de service : 35 000 FCFA TTC</li></ul><b>Total : 1 817 900 FCFA TTC</b>, assurance voyage et accompagnement du visa Schengen compris.<br><br>Répondez <b>OK</b> pour que je transmette le dossier à l\u2019émission.', id, 1700, 0);
      })
      .then(function () {
        champ('tot', '1 817 900 FCFA TTC<small>Devis TB-D-2026-1206 · PDF envoyé</small>');
        fil('Devis TB-D-2026-1206 envoyé · 1 817 900 FCFA TTC', 'k');
        statut('Devis envoyé', '', 'receipt');
        return client('OK, je valide. Merci !', id, 1500, 2);
      })
      .then(function () {
        return bot('Merci Madame Touré, c\u2019est transmis. Votre travel manager émet les billets <b>lundi 7 décembre à 8\u00a0h</b>, après validation de l\u2019écart premium ; billets et confirmation d\u2019hôtel arriveront ici.<br><br>Pour le visa, je vous propose le rendez-vous TLScontact Abidjan dès que l\u2019émission est faite. Bonne fin de soirée.', id, 1600, 0);
      })
      .then(function () {
        fil('Accord de la voyageuse reçu');
        fil('Travel manager prévenu pour l\u2019émission', 'k');
        statut('Prêt pour émission', 'ok', 'circle-check');
        manager('Travel manager prévenu', 'Dossier complet pour l\u2019émission <b>lundi 7/12 à 8\u00a0h</b>. À trancher : l\u2019écart premium economy avec Lagune Énergie Conseil, puis le rendez-vous TLScontact.');
      });
  }

  /* ---------- 2. rebooking du vendredi ---------- */
  function rebooking(id) {
    horloge = new Date(2026, 11, 18, 8, 10); montre();
    dossier('Dossier TB-D-2026-1206', 'Retour Paris · Mme Aïssata Touré', [
      { k: 'voy', i: 'user', l: 'Voyageuse' }, { k: 'ini', i: 'plane-takeoff', l: 'Vol prévu' },
      { k: 'inc', i: 'triangle-alert', l: 'Imprévu' }, { k: 'sol', i: 'rotate-ccw', l: 'Nouveau vol' },
      { k: 'hot', i: 'bed-double', l: 'Hôtel' }, { k: 'cou', i: 'wallet', l: 'Coût ajouté' }
    ]);
    champ('voy', 'Mme Aïssata Touré<small>Lagune Énergie Conseil</small>');
    champ('ini', 'AF 702 · ven. 18/12 13\u00a0h\u00a055<small>Paris CDG → Abidjan · arrivée 18\u00a0h\u00a035</small>');
    statut('Surveillance du vol', '', 'clock');
    etiquette('Vendredi 18 décembre');
    fil('Air France annonce un retard de 6\u00a0h sur l\u2019AF 702', 'w');
    champ('inc', 'Retard de 6\u00a0h<small>Départ estimé 19\u00a0h\u00a055, arrivée Abidjan 0\u00a0h\u00a035</small>');
    statut('Imprévu', 'warn', 'triangle-alert');
    return bot('Bonjour Madame Touré. Air France annonce <b>6\u00a0h de retard</b> sur votre vol retour AF 702 de ce soir.<div class="card-in alert-in">' + I('triangle-alert') + '<span>Départ estimé 19\u00a0h\u00a055 au lieu de 13\u00a0h\u00a055, arrivée à Abidjan vers 0\u00a0h\u00a035.</span></div>', id, 1400, 0)
      .then(function () {
        fil('Voyageuse alertée avant qu\u2019elle ne parte pour l\u2019aéroport');
        return choix(id, 'Deux possibilités, préparées avec votre travel manager :', 'Voir les options', 'Votre retour', [
          { t: 'Partir samedi 19/12, AF 702', s: 'Départ 13\u00a0h\u00a055, arrivée 18\u00a0h\u00a035 · une nuit de plus au Novotel, 165 € TTC' },
          { t: 'Garder le vol retardé de ce soir', s: 'Arrivée à Abidjan vers 0\u00a0h\u00a035 · transfert de nuit organisé' }
        ], 0);
      })
      .then(function () {
        return client('Samedi c\u2019est mieux, je ne veux pas arriver en pleine nuit.', id, 1100, 0);
      })
      .then(function () {
        return bot('C\u2019est fait :<ul><li><b>AF 702 samedi 19/12</b>, départ 13\u00a0h\u00a055, arrivée 18\u00a0h\u00a035</li><li>Novotel Paris La Défense prolongé d\u2019<b>une nuit</b>, 165 € TTC</li><li>Transfert vers Roissy samedi à 10\u00a0h\u00a030</li></ul>Votre nouvelle carte d\u2019embarquement arrive ici dès l\u2019ouverture de l\u2019enregistrement.', id, 1800, 3);
      })
      .then(function () {
        champ('sol', 'AF 702 · sam. 19/12 13\u00a0h\u00a055<small>Arrivée Abidjan 18\u00a0h\u00a035 · confirmé</small>');
        champ('hot', 'Novotel Paris La Défense<small>+1 nuit, du 18 au 19/12</small>');
        champ('cou', '165 € TTC · 108 233 FCFA TTC<small>Nuit d\u2019hôtel ajoutée au dossier</small>');
        fil('Rebooking confirmé sur l\u2019AF 702 du samedi', 'k');
        fil('Nuit d\u2019hôtel ajoutée · 165 € TTC');
        statut('Rebooké', 'ok', 'circle-check');
        return client('Parfait, merci beaucoup.', id, 1200, 1);
      })
      .then(function () {
        return bot('Avec plaisir. Bonne dernière journée à Paris.', id, 900, 0);
      })
      .then(function () {
        manager('Travel manager prévenu', 'Rebooking fait. À voir avec Lagune Énergie Conseil : la nuit ajoutée (165 € TTC) et la demande d\u2019indemnisation à Air France pour le retard.');
      });
  }

  /* ---------- 3. note vocale visa Chine ---------- */
  function visa(id) {
    horloge = new Date(2026, 11, 9, 7, 15); montre();
    dossier('Dossier TB-V-2026-0412', 'Visa Chine · M. Serge Bamba', [
      { k: 'voy', i: 'user', l: 'Voyageur' }, { k: 'ent', i: 'building-2', l: 'Entreprise' },
      { k: 'obj', i: 'globe', l: 'Voyage' }, { k: 'dem', i: 'stamp', l: 'Demande' },
      { k: 'pie', i: 'file-text', l: 'Pièces', w: 1 }, { k: 'rdv', i: 'calendar-days', l: 'Rendez-vous' }
    ]);
    statut('Nouvelle demande', '', 'bell');
    etiquette('Mercredi 9 décembre');
    var w = ''; [8, 14, 20, 11, 24, 16, 9, 18, 26, 13, 7, 19, 23, 12, 17, 22, 10, 15, 21, 8, 14, 25, 11, 6, 16, 20, 9].forEach(function (h) { w += '<i style="height:' + h + 'px"></i>'; });
    return attend(700, id).then(function () {
      var b = bulle('out', '<div class="voice"><span class="pl">' + I('play') + '</span><span class="wave">' + w + '</span><span class="vav">SB</span></div><div class="trans"><small>' + I('mic') + 'Transcription · 0:21</small>« Bonjour, c\u2019est Serge Bamba de Banco Logistique. Je dois aller à Canton fin janvier voir des fournisseurs. Il me faut quoi pour le visa Chine ? »</div>');
      return b;
    })
      .then(function () {
        fil('Note vocale reçue, transcrite automatiquement', 'k');
        champ('voy', 'M. Serge Bamba<small>Reconnu par son numéro</small>');
        champ('ent', 'Banco Logistique<small>Transitaire · Vridi</small>');
        champ('obj', 'Canton, fin janvier 2027<small>Rencontre de fournisseurs</small>');
        champ('dem', 'Visa Chine, affaires');
        statut('En cours', '', 'hourglass');
        return bot('Bonjour Monsieur Bamba. Pour un visa d\u2019affaires vers la Chine, voici les pièces à réunir :<ul><li>Passeport valable au moins 6 mois après le retour, avec 2 pages vierges</li><li>Formulaire rempli en ligne sur le site consulaire chinois</li><li>Photo d\u2019identité récente, fond blanc</li><li>Lettre d\u2019invitation de votre fournisseur à Canton</li><li>Attestation de travail de Banco Logistique</li><li>Billet et réservation d\u2019hôtel : nous les fournissons</li></ul>Le dépôt se fait à l\u2019ambassade de Chine à Abidjan. Votre travel manager vérifie la liste à jour avec l\u2019ambassade avant le dépôt.', id, 2000, 1);
      })
      .then(function () {
        champ('pie', 'Passeport, formulaire en ligne, photo, invitation, attestation de travail<small>Billet et hôtel fournis par l\u2019agence</small>');
        fil('Liste des pièces envoyée');
        return choix(id, 'On fait le point sur votre dossier avant le dépôt ? Choisissez un créneau.', 'Voir les créneaux', 'Point visa avec votre travel manager', [
          { t: 'Jeudi 10/12 à 10 h', s: 'À l\u2019agence' },
          { t: 'Jeudi 10/12 à 15 h', s: 'Par téléphone, 20 minutes' },
          { t: 'Vendredi 11/12 à 9\u00a0h\u00a030', s: 'En visio' }
        ], 1);
      })
      .then(function () {
        return bot('C\u2019est réservé : <b>jeudi 10 décembre à 15\u00a0h</b>, votre travel manager vous appelle. D\u2019ici là, demandez la lettre d\u2019invitation à votre fournisseur : c\u2019est souvent la pièce la plus longue à obtenir.', id, 1500, 0);
      })
      .then(function () {
        champ('rdv', 'Jeu. 10/12 à 15\u00a0h<small>Appel du travel manager</small>');
        fil('Rendez-vous pris jeudi 10/12 à 15 h', 'k');
        statut('Rendez-vous pris', 'ok', 'calendar-days');
        manager('Travel manager prévenu', 'Appel jeudi 10/12 à 15\u00a0h avec M. Bamba. Avant l\u2019appel : confirmer la liste des pièces auprès de l\u2019ambassade de Chine à Abidjan.');
      });
  }

  /* ---------- pilotage ---------- */
  var SC = { demande: demande, rebooking: rebooking, visa: visa };
  var courant = 'demande';
  function lancer(nom) {
    courant = nom; run++;
    var id = run;
    sheet.hidden = true; chat.innerHTML = ''; st.textContent = 'en ligne';
    $$('#scen button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === nom); });
    SC[nom](id).catch(function (e) { if (e !== 'stop') console.error(e); });
  }
  $$('#scen button').forEach(function (b) { b.addEventListener('click', function () { lancer(b.getAttribute('data-s')); }); });
  $('#replay').addEventListener('click', function () { lancer(courant); });
  $('#sheet .sheet-h svg').addEventListener('click', function () { sheet.hidden = true; });
  var q = (location.search.match(/[?&]s=(\w+)/) || [])[1];
  lancer(SC[q] ? q : 'demande');
})();
