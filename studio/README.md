# BASALTE STUDIO — atelier interne (prototype)

Ce dossier est isolé du site public. Ne pas fusionner ni publier tel quel. Aucun contenu client, aucune clé API dans Git. Le serveur écoute uniquement sur 127.0.0.1.

## Démarrage local

Node.js 20 ou plus récent. Depuis la racine du dépôt, sur la branche studio-ai-internal :

```sh
node studio/server.mjs
```

Ouvrir http://127.0.0.1:4177. Le mode manuel fonctionne sans API. Pour la génération IA, fournir OPENAI_API_KEY dans l'environnement du serveur (jamais dans le navigateur, Git ou un fichier public). OPENAI_MODEL est optionnel, vérifier la disponibilité et le coût du modèle avant utilisation. Le modèle reçoit le brief texte seulement, jamais les images. Les médias sont traités localement dans le navigateur. Les brouillons ne sont pas persistés après fermeture; l'export est local.

## Exigence artistique

- Trois compositions initiales réellement distinctes : éditoriale asymétrique, atelier organique, architecture minimaliste.
- Pas de témoignages, statistiques, certifications, promesses ou prestations inventées. Pas de logo ni photo d'un tiers sans droits.
- La proposition de l'IA et ses textes sont éditables; le contrôle esthétique humain n'est pas remplacé par un score automatique.
- L'export est conditionné à la validation des informations, des médias, de la composition sur mobile et ordinateur, et du caractère non officiel.
- Les maquettes sont non indexables et les formulaires inactifs. Un HTML téléchargé n'est pas un lien protégé : ne jamais le publier sur un serveur public sans protection d'accès.

## Avant mise en production privée

1. Tester localement la syntaxe, les erreurs API, la génération et le rendu sur plusieurs navigateurs et appareils. La version actuelle est un prototype non validé.
2. Ajouter un espace authentifié, la sauvegarde et le versionnement des projets, stockage privé des médias, gestion des droits et expiration des démonstrations.
3. Développer une bibliothèque plus riche et des compositions par métier, un choix de typographies et palettes éditables, une médiathèque autorisée, cadrage des photos et génération d'images si souhaitée.
4. Mettre en place captures desktop/mobile automatiques, contrôle contraste/accessibilité, navigation, performances, analyse visuelle par IA et boucle de correction. Tester au moins cinq métiers et refuser les propositions génériques.
5. Implémenter les vrais parcours multipages Premium et Signature. Les offres actuelles produisent seulement un concept d'accueil.
6. Ajouter un module séparé de conversion du concept validé en site officiel : consentement, données vérifiées, formulaires, mentions légales, SEO technique, AI Ready (données structurées et identité cohérente, sans garantie d'indexation), tests et déploiement après validation explicite.
7. Mesurer les coûts IA, plafonner les appels, limiter la taille et la fréquence, établir des règles de rétention et suppression. Hébergement HTTPS authentifié indispensable pour un accès mobile distant.

Aucune clé API n'est créée ou configurée par ce prototype. Aucun changement de production.
