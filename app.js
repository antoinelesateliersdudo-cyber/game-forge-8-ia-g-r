const $ = (selector) => document.querySelector(selector);

const idea = $("#idea");
const ideaCount = $("#ideaCount");
const step2 = $("#step2");
const step3 = $("#step3");
const step4 = $("#step4");
const promptBox = $("#generatedPrompt");
const aiResponse = $("#aiResponse");
const parseError = $("#parseError");
const preview = $("#preview");
const gameTitle = $("#gameTitle");

let finalPrompt = "";
let generatedHtml = "";
let previewUrl = "";


// MODE VOCAL ROBUSTE
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceStart = $("#voiceStart"), voiceStop = $("#voiceStop"), voiceClear = $("#voiceClear");
const voiceStatus = $("#voiceStatus"), voiceDot = $("#voiceDot"), voiceStartLabel = $("#voiceStartLabel"), voiceHelp = $("#voiceHelp");
let recognition = null;
let isListening = false;
let voiceFinalText = "";
let micStream = null;

function updateIdeaCount(){ ideaCount.textContent = idea.value.length; }
function setVoiceState(state,msg){
  voiceStatus.textContent=msg;
  voiceDot.classList.toggle("listening",state==="listening");
  voiceDot.classList.toggle("error",state==="error");
  voiceStart.classList.toggle("listening",state==="listening");
  voiceStop.classList.toggle("hidden",state!=="listening");
  voiceStartLabel.textContent=state==="listening"?"Écoute en cours...":"Dicter mon jeu";
}
function stopMicStream(){
  if(micStream){ micStream.getTracks().forEach(t=>t.stop()); micStream=null; }
}
function showWindowsFallback(message){
  setVoiceState("error",message);
  voiceHelp.innerHTML='Clique dans la zone de description puis appuie sur <strong>Windows + H</strong> pour utiliser la dictée vocale de Windows.';
  idea.focus();
}
async function requestMicrophone(){
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    showWindowsFallback("Ce navigateur ne permet pas de tester le microphone");
    return false;
  }
  try{
    micStream=await navigator.mediaDevices.getUserMedia({audio:true});
    return true;
  }catch(err){
    const msg=err && err.name==="NotAllowedError" ? "Autorisation du microphone refusée" : "Microphone indisponible";
    showWindowsFallback(msg);
    return false;
  }
}
function createRecognition(){
  if(!SpeechRecognition) return null;
  const r=new SpeechRecognition();
  r.lang="fr-FR";
  r.continuous=true;
  r.interimResults=true;
  r.maxAlternatives=1;
  r.onstart=()=>{
    isListening=true;
    voiceFinalText=idea.value.trim();
    setVoiceState("listening","Je t’écoute… parle maintenant");
  };
  r.onresult=e=>{
    let interim="", finalChunk="";
    for(let i=e.resultIndex;i<e.results.length;i++){
      const txt=e.results[i][0].transcript;
      if(e.results[i].isFinal) finalChunk+=txt+" "; else interim+=txt;
    }
    if(finalChunk) voiceFinalText=(voiceFinalText+" "+finalChunk.trim()).trim();
    idea.value=(voiceFinalText+(interim?" "+interim:"")).trim().slice(0,2200);
    updateIdeaCount();
  };
  r.onerror=e=>{
    isListening=false;
    stopMicStream();
    const m={
      "not-allowed":"Autorisation du microphone refusée",
      "service-not-allowed":"Service vocal bloqué par le navigateur",
      "no-speech":"Je n’ai rien entendu",
      "audio-capture":"Aucun microphone détecté",
      "network":"Le service vocal du navigateur est indisponible"
    };
    showWindowsFallback(m[e.error]||"Erreur du mode vocal");
  };
  r.onend=()=>{
    stopMicStream();
    if(isListening){
      try{ r.start(); return; }catch{}
    }
    isListening=false;
    setVoiceState("idle","Microphone inactif");
  };
  return r;
}
voiceStart.addEventListener("click",async()=>{
  if(isListening && recognition){
    isListening=false;
    recognition.stop();
    return;
  }
  const ok=await requestMicrophone();
  if(!ok) return;
  stopMicStream();
  if(!SpeechRecognition){
    showWindowsFallback("Reconnaissance vocale non prise en charge par ce navigateur");
    return;
  }
  if(!recognition) recognition=createRecognition();
  try{ recognition.start(); }
  catch{ showWindowsFallback("Impossible de démarrer la reconnaissance vocale"); }
});
voiceStop.addEventListener("click",()=>{
  isListening=false;
  if(recognition) recognition.stop();
  stopMicStream();
});
voiceClear.addEventListener("click",()=>{
  idea.value="";
  voiceFinalText="";
  updateIdeaCount();
  idea.focus();
});

// Raccourci de secours clairement annoncé dès le chargement.
if(!SpeechRecognition){
  voiceHelp.innerHTML='Reconnaissance intégrée indisponible. Clique dans la description et utilise <strong>Windows + H</strong>.';
}


idea.addEventListener("input", () => {
  updateIdeaCount();
});

function buildPrompt() {
  const userIdea = idea.value.trim();
  const difficulty = $("#difficulty").value;
  const visualStyle = $("#visualStyle").value;
  const orientation = $("#orientation").value;
  const realism = $("#realism").value;
  const controls = $("#controls").value;
  const renderEngine = $("#renderEngine").value;
  const generationDepth = $("#generationDepth").value;

  return `Tu es un concepteur et programmeur expert de jeux web.

MISSION
Crée un jeu ORIGINAL, COMPLET et réellement jouable à partir de la demande ci-dessous.

DEMANDE DE L'UTILISATEUR
${userIdea}

PARAMÈTRES
- Difficulté : ${difficulty}
- Style visuel : ${visualStyle}
- Format : ${orientation}\n- Niveau de réalisme : ${realism}\n- Moteur graphique : ${renderEngine}\n- Temps de génération : ${generationDepth}\n- Contrôles : ${controls}

EXIGENCES DE RENDU CINÉMATIQUE ET DE RÉALISME
- Le mot « hyper réaliste » signifie ici un rendu visuel crédible et cinématique, pas un simple changement d’icônes.
- N’utilise jamais d’emojis, de bonhommes bâtons, de simples carrés colorés ou de sprites symboliques pour les personnages principaux.
- Si le moteur demandé est « 3D WebGL cinématique », utilise WebGL natif dans le fichier HTML : caméra perspective, matrices 3D, profondeur, éclairage, brouillard, ombres simulées, shaders GLSL intégrés et géométrie procédurale.
- Si une vraie 3D complète est trop ambitieuse, utilise une pseudo-3D très travaillée avec perspective, profondeur, parallaxe multicouche, éclairage directionnel et silhouettes articulées.
- Construis un environnement riche : terrain, relief, végétation, architecture, ciel, météo, particules, plans avant et arrière, variations de matière et objets de décor.
- Crée les textures de manière procédurale avec Canvas, bruit, dégradés, motifs et ombrage. N’affiche jamais de grandes surfaces uniformes sans détail.
- Le personnage doit avoir une silhouette détaillée et plusieurs animations visibles : repos, marche, course, saut, attaque, esquive, blessure et mort lorsque pertinent.
- Les ennemis doivent posséder des silhouettes distinctes, des animations, une IA avec états et des réactions aux impacts.
- Ajoute une caméra cinématique : suivi amorti, zoom contextuel, secousse légère, cadrage du boss et transitions.
- Ajoute éclairage dynamique, cycle ou variation atmosphérique, brouillard de profondeur, ombres de contact, reflets simulés, poussière, fumée, étincelles, débris et flashes d’impact.
- Les mécaniques doivent également sembler crédibles : inertie, accélération, friction, gravité, hitboxes cohérentes, endurance, recul, temps de récupération et anticipation ennemie.
- Pour un jeu d’aventure proche de l’esprit Zelda, crée une exploration originale avec terrain, ruines, végétation, combat en temps réel, verrouillage de cible simplifié, esquive, objets à collecter, énigmes, mini-carte et boss original. N’utilise aucun nom, personnage, musique, symbole ou élément protégé de Zelda.
- Le HUD doit être discret et intégré visuellement.
- Le jeu doit viser une impression de produit fini, pas de démonstration technique.
- Utilise le temps nécessaire et produis un code long lorsque cela améliore réellement le résultat.

EXIGENCES POUR LES CONTRÔLES MANETTE
- Si les contrôles incluent une manette, utilise navigator.getGamepads().
- Joystick gauche ou croix directionnelle : déplacement.
- A / Croix : saut ou validation.
- X / Carré : attaque principale.
- B / Rond : esquive ou retour.
- Y / Triangle : action secondaire.
- Gâchettes : attaque spéciale, accélération ou visée.
- Start : pause.
- Ajoute une zone morte analogique.
- Lis les entrées avec requestAnimationFrame.
- Garde le clavier comme solution de secours sauf demande contraire.
- Affiche "Manette détectée" lorsqu'une manette est disponible.
- Le jeu doit continuer à fonctionner si la manette est débranchée.
- Utilise la vibration seulement si elle est prise en charge et pour de courts impacts.

EXIGENCES ABSOLUES
1. Réponds uniquement avec un document HTML complet commençant par <!DOCTYPE html>.
2. Mets tout dans un seul fichier : HTML, CSS et JavaScript intégrés.
3. N'utilise aucune bibliothèque, image, police, son, API ou ressource externe.
4. Le jeu doit fonctionner hors ligne dans Chrome, Edge, Firefox et Safari.
5. Ne reprends pas simplement un modèle en changeant les couleurs ou les icônes.
6. Programme réellement les mécaniques demandées : mouvements, collisions, collecte, attaques, ennemis, niveaux, boss, victoire ou défaite selon la demande.
7. Ajoute :
   - un écran d'accueil ;
   - des instructions claires ;
   - un bouton Démarrer ;
   - un bouton Recommencer ;
   - un score ou une progression visible ;
   - une vraie condition de victoire et une vraie condition de défaite.
8. Utilise requestAnimationFrame pour l'animation.
9. Le jeu doit être agréable visuellement, avec formes détaillées, décors, effets, particules ou animations quand cela convient.
10. Le jeu doit être compatible clavier. Ajoute aussi des boutons tactiles visibles sur téléphone si les déplacements sont nécessaires.
11. Empêche le défilement de la page avec les touches du jeu.
12. Adapte le canvas ou l'interface à la taille de l'écran.
13. N'utilise jamais :
    - fetch ;
    - WebSocket ;
    - localStorage ;
    - document.cookie ;
    - eval ;
    - Function() ;
    - window.open ;
    - navigation vers un autre site ;
    - téléchargement automatique ;
    - accès à window.parent.
14. Vérifie mentalement la cohérence du code avant de répondre.
15. Ne donne aucune explication, aucun commentaire extérieur et aucun bloc Markdown.
16. Ta réponse doit contenir uniquement le fichier HTML final.`;
}


function visualRefinementPrompt(){
  return `Reprends intégralement le jeu HTML que tu viens de produire et fais une deuxième passe consacrée à la qualité visuelle et au réalisme. Ne donne aucune explication. Renvoie uniquement le fichier HTML complet corrigé.\n\nOBJECTIFS DE LA PASSE 2 :\n- éliminer tous les carrés, emojis, bonhommes simples et placeholders ;\n- enrichir les personnages avec silhouettes détaillées et animations par états ;\n- renforcer le terrain, les décors, la perspective, la profondeur et la parallaxe ;\n- améliorer l’éclairage, les ombres, le brouillard, les matières, la météo et les particules ;\n- ajouter caméra amortie, secousses discrètes, zooms contextuels et transitions ;\n- améliorer l’interface pour qu’elle paraisse professionnelle et discrète ;\n- conserver toutes les mécaniques fonctionnelles ;\n- corriger toute régression ;\n- ne charger aucune ressource externe ;\n- répondre uniquement avec <!DOCTYPE html> suivi du jeu complet.`;
}
function finalRefinementPrompt(){
  return `Effectue maintenant une troisième et dernière passe de production sur le jeu précédent. Teste mentalement toutes les mécaniques et renvoie uniquement le HTML complet final.\n\nPASSE 3 — FINITION :\n- corrige les erreurs JavaScript, collisions, contrôles clavier/manette et redimensionnement ;\n- améliore les performances et évite les créations d’objets inutiles à chaque image ;\n- ajoute écran d’accueil, pause, reprise, victoire, défaite et recommencer fiables ;\n- améliore l’IA des ennemis et le boss ;\n- vérifie que le rendu reste détaillé à toutes les résolutions ;\n- ajoute les derniers effets cinématiques sans masquer la lisibilité ;\n- garde un seul fichier autonome sans dépendance externe ;\n- ne donne aucune explication, uniquement le document HTML final.`;
}
async function copyTextFeedback(text, button, original){
  try{await navigator.clipboard.writeText(text);}catch{promptBox.value=text;promptBox.focus();promptBox.select();document.execCommand("copy");}
  button.textContent="Copié ! Colle-le dans la même conversation";
  setTimeout(()=>button.textContent=original,2200);
}
$("#copyVisualPass").addEventListener("click",()=>copyTextFeedback(visualRefinementPrompt(),$("#copyVisualPass"),"Passage 2 — améliorer les graphismes"));
$("#copyFinalPass").addEventListener("click",()=>copyTextFeedback(finalRefinementPrompt(),$("#copyFinalPass"),"Passage 3 — corriger et finaliser"));

$("#prepare").addEventListener("click", () => {
  if (idea.value.trim().length < 20) {
    alert("Décris ton jeu avec au moins 20 caractères.");
    idea.focus();
    return;
  }
  finalPrompt = buildPrompt();
  promptBox.value = finalPrompt;
  step2.classList.remove("hidden");
  step3.classList.remove("hidden");
  step2.scrollIntoView({ behavior: "smooth", block: "start" });
});

async function copyPrompt() {
  if (!finalPrompt) return;
  try {
    await navigator.clipboard.writeText(finalPrompt);
    return true;
  } catch {
    promptBox.focus();
    promptBox.select();
    document.execCommand("copy");
    return true;
  }
}

$("#copyPrompt").addEventListener("click", async () => {
  await copyPrompt();
  $("#copyPrompt").textContent = "Consigne copiée !";
  setTimeout(() => $("#copyPrompt").textContent = "Copier seulement la consigne", 1800);
});

$("#openChatGPT").addEventListener("click", async () => {
  await copyPrompt();
  window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer");
});

$("#openGrok").addEventListener("click", async () => {
  await copyPrompt();
  window.open("https://grok.com/", "_blank", "noopener,noreferrer");
});

function extractHtml(input) {
  let text = String(input || "").trim();
  if (!text) return "";

  const fenced = text.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fenced && /<html|<!doctype/i.test(fenced[1])) text = fenced[1].trim();

  const doctypeIndex = text.search(/<!doctype html>/i);
  const htmlIndex = text.search(/<html[\s>]/i);
  const start = doctypeIndex >= 0 ? doctypeIndex : htmlIndex;

  if (start >= 0) text = text.slice(start);

  const end = text.toLowerCase().lastIndexOf("</html>");
  if (end >= 0) text = text.slice(0, end + 7);

  return text.trim();
}

function validateHtml(html) {
  if (html.length < 500) return "Le code trouvé est trop court pour être un jeu complet.";
  if (!/<html[\s>]/i.test(html)) return "GameForge ne trouve pas la balise <html>.";
  if (!/<body[\s>]/i.test(html)) return "GameForge ne trouve pas la balise <body>.";
  if (!/<script[\s>]/i.test(html)) return "Le jeu ne contient aucun programme JavaScript.";
  if (!/<\/html>/i.test(html)) return "Le fichier HTML semble incomplet : la fin </html> manque.";
  if (/<script[^>]+src=/i.test(html) || /<link[^>]+href=/i.test(html)) {
    return "Le jeu utilise des fichiers externes. Demande à l’IA de produire un fichier totalement autonome.";
  }
  return "";
}

$("#buildGame").addEventListener("click", () => {
  parseError.classList.add("hidden");
  const html = extractHtml(aiResponse.value);
  const validationError = validateHtml(html);

  if (validationError) {
    parseError.textContent = validationError;
    parseError.classList.remove("hidden");
    return;
  }

  generatedHtml = html;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(new Blob([generatedHtml], { type: "text/html" }));
  preview.src = previewUrl;

  const titleMatch = generatedHtml.match(/<title>([\s\S]*?)<\/title>/i);
  gameTitle.textContent = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : "Jeu généré";
  step4.classList.remove("hidden");
  step4.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#clearResponse").addEventListener("click", () => {
  aiResponse.value = "";
  parseError.classList.add("hidden");
});

$("#restartPreview").addEventListener("click", () => {
  if (previewUrl) preview.src = previewUrl;
});

$("#fullscreen").addEventListener("click", () => {
  preview.requestFullscreen?.();
});

$("#download").addEventListener("click", () => {
  if (!generatedHtml) return;
  const safeName = (gameTitle.textContent || "mon-jeu")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([generatedHtml], { type: "text/html" }));
  link.href = url;
  link.download = `${safeName || "mon-jeu"}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});


// TESTEUR DE MANETTE
const gpName = $("#gamepadName");
const gpHint = $("#gamepadHint");
const gpDot = $("#gamepadDot");
const gpTester = $("#gamepadTester");
const buttonGrid = $("#buttonGrid");
const leftStick = $("#leftStick");
const rightStick = $("#rightStick");
const buttonNames = ["A / Croix","B / Rond","X / Carré","Y / Triangle","LB / L1","RB / R1","LT / L2","RT / R2","Select / Back","Start","L3","R3","Haut","Bas","Gauche","Droite","Home"];
let activeGamepadIndex = null;
let renderedButtonCount = 0;

function deadzone(v){ return Math.abs(v) < 0.12 ? 0 : v; }
function setStick(el,x,y){ el.style.transform=`translate(${deadzone(x)*22}px,${deadzone(y)*22}px)`; }

function makeButtons(count){
  if(count===renderedButtonCount)return;
  renderedButtonCount=count;
  buttonGrid.innerHTML="";
  for(let i=0;i<count;i++){
    const el=document.createElement("div");
    el.className="padButton";
    el.dataset.index=i;
    el.innerHTML=`<span>${buttonNames[i]||"Bouton "+i}</span><b>0.00</b>`;
    buttonGrid.appendChild(el);
  }
}

function updateGamepad(){
  const pads=navigator.getGamepads?navigator.getGamepads():[];
  let gp=activeGamepadIndex!==null?pads[activeGamepadIndex]:null;
  if(!gp){
    gp=Array.from(pads).find(Boolean)||null;
    if(gp)activeGamepadIndex=gp.index;
  }
  if(!gp){
    gpName.textContent="Aucune manette détectée";
    gpHint.textContent="Branche la manette puis appuie sur un bouton.";
    gpDot.classList.remove("connected");
    gpTester.classList.add("hidden");
    requestAnimationFrame(updateGamepad);
    return;
  }
  gpName.textContent=gp.id||"Manette détectée";
  gpHint.textContent=`${gp.buttons.length} boutons · ${gp.axes.length} axes`;
  gpDot.classList.add("connected");
  gpTester.classList.remove("hidden");
  makeButtons(gp.buttons.length);
  gp.buttons.forEach((btn,i)=>{
    const el=buttonGrid.querySelector(`[data-index="${i}"]`);
    if(!el)return;
    el.classList.toggle("pressed",btn.pressed||btn.value>0.5);
    el.querySelector("b").textContent=Number(btn.value||0).toFixed(2);
  });
  setStick(leftStick,gp.axes[0]||0,gp.axes[1]||0);
  setStick(rightStick,gp.axes[2]||0,gp.axes[3]||0);
  requestAnimationFrame(updateGamepad);
}
window.addEventListener("gamepadconnected",e=>{activeGamepadIndex=e.gamepad.index;});
window.addEventListener("gamepaddisconnected",e=>{if(activeGamepadIndex===e.gamepad.index)activeGamepadIndex=null;});
requestAnimationFrame(updateGamepad);
