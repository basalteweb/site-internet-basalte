# Installer le studio sur un VPS OVH (préparation, non exécutée)

Cette procédure nécessite un accès administrateur SSH au VPS. Ne pas modifier le service Make Your Story ni remplacer le Caddyfile existant. Vérifier la capacité du serveur, la version de Node (>=20), les ports disponibles et la sauvegarde du Caddyfile. Utiliser un nom DNS dédié choisi par le propriétaire, par exemple studio.basalte-web.fr, pointant vers le VPS. Ne pas ouvrir le port 4177 sur Internet.

## 1. Code et compte de service
Cloner la branche studio-ai-internal dans /opt/basalte-studio (dépôt public : ne jamais y enregistrer les projets clients ni les secrets).
Créer un utilisateur système dédié sans shell, basalte-studio. Le code doit être lisible par ce compte et non modifiable par lui. Vérifier le chemin de node par command -v node.

## 2. Secrets
Créer /etc/basalte-studio.env, propriétaire root:root, mode 0600. Éditer directement via SSH (sudoedit), ne pas envoyer son contenu dans ChatGPT. Exemple de noms de variables :
```dotenv
OPENAI_API_KEY=
OPENAI_MODEL=gpt-6.2-astra
STUDIO_PASSWORD=
STUDIO_PUBLIC_ORIGIN=https://studio.basalte-web.fr
STUDIO_PORT=4177
STUDIO_DAILY_GENERATIONS=10
```
Renseigner la nouvelle clé et un mot de passe unique aléatoire de 24 caractères ou plus (par exemple générer localement 32 octets aléatoires en hexadécimal). L'identifiant sera admin. Adapter l'origine au DNS effectivement choisi, sans slash final. Le studio refuse le mode distant sans HTTPS et mot de passe conforme. La limite quotidienne est en mémoire, repart à zéro au redémarrage et n'est pas un plafond financier garanti. Définir aussi des alertes de budget sur le projet OpenAI et vérifier le modèle accessible. Sans clé, le mode manuel reste possible.

## 3. Service
Adapter puis installer studio/deploy/basalte-studio.service dans /etc/systemd/system/basalte-studio.service. Vérifier l'unité avec systemd-analyze verify, puis systemctl daemon-reload et systemctl enable --now basalte-studio. Vérifier systemctl status basalte-studio. Ne pas publier les secrets ni les journaux contenant des données privées.

## 4. HTTPS
Dans la configuration Caddy existante, ajouter uniquement un bloc pour le nouveau nom DNS (adapter au besoin) :
```caddy
studio.basalte-web.fr {
    reverse_proxy 127.0.0.1:4177
}
```
Ce bloc suppose que Caddy tourne sur l'hôte, pas dans un conteneur séparé. Si Caddy est conteneurisé, inspecter le réseau avant de modifier quoi que ce soit. Ne pas rendre le port backend public. Conserver une sauvegarde de la configuration, valider avec caddy validate et recharger seulement après validation. Caddy doit transmettre l'en-tête Host et Authorization d'origine. Le serveur du studio écoute sur loopback par défaut.

## 5. Recette obligatoire
- Accès HTTPS, sans mot de passe : 401 ; mot de passe erroné : 401 ; correct : 200.
- Requête de génération sans authentification : 401. Origine non autorisée ou jeton absent : 403.
- Génération simultanée : 429 ; limite journalière en mémoire : 429.
- Vérifier le mode manuel, aperçu mobile et ordinateur, absence de publication, export après contrôles.
- Tester l'API avec un brief fictif uniquement ; vérifier consommation et qualité. Ne pas déclarer le studio prêt avant recette.
- Vérifier que Make Your Story continue de fonctionner après rechargement Caddy.

Le studio actuel reste un prototype de maquette. La persistance des projets, la génération d'images, les sites multipages et le contrôle visuel IA ne sont pas encore implémentés.
