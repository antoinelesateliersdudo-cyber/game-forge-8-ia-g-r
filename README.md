# GameForge gratuit — ChatGPT ou Grok

Cette version ne nécessite :

- aucune clé API ;
- aucune variable d’environnement ;
- aucun paiement API ;
- aucun serveur Node.js.

## Fonctionnement

1. L’utilisateur décrit son jeu.
2. GameForge prépare et copie une consigne détaillée.
3. L’utilisateur ouvre ChatGPT ou Grok et colle la consigne.
4. Il copie la réponse contenant le HTML.
5. Il colle cette réponse dans GameForge.
6. GameForge extrait, vérifie, lance et télécharge le jeu.

## Mise à jour du projet Vercel

À la racine du dépôt GitHub, remplace les anciens fichiers par ceux de ce dossier :

- index.html
- styles.css
- app.js
- confidentialite.html
- mentions-legales.html
- vercel.json
- robots.txt
- sitemap.xml

Le dossier `api` et le fichier `api/generate.js` ne sont plus nécessaires.

Dans Vercel, supprime les variables `OPENAI_API_KEY` et `OPENAI_MODEL` si tu le souhaites.
Un nouveau commit GitHub provoque normalement un redéploiement automatique.


## Option hyper réaliste

Le formulaire propose maintenant les niveaux standard, réaliste et hyper réaliste.
Le mode hyper réaliste renforce la consigne avec éclairage cinématique, ombres, brouillard,
particules, profondeur, parallaxe, animations détaillées, réactions physiques et comportements
ennemis plus avancés, toujours sans ressource externe.


## Manettes
Choix clavier/manette, détection automatique, test des boutons et joysticks, zone morte analogique et consignes de génération adaptées.


## Mode vocal
Bouton de dictée française, transcription en direct, arrêt, effacement et gestion des autorisations du microphone. Le clavier reste disponible.


## Mode cinématique 3D et génération en trois passes
Cette version ajoute un moteur graphique 3D WebGL cinématique, un réglage de durée de génération et deux passes de raffinement. Le premier prompt construit le jeu, le second améliore fortement le rendu, et le troisième corrige et finalise. Un rendu réellement comparable à un grand jeu commercial reste impossible sans modèles, textures, sons, équipe et moteur spécialisé, mais ce processus produit des résultats nettement plus détaillés qu’une génération unique.
