# Apple iTunes

Pilotez iTunes sur votre PC : lecture, pause, volume, morceau en cours et listes de lecture.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Apple iTunes** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

L'intégration dialogue avec le serveur [itunes-api](https://github.com/maddox/itunes-api), à installer sur le PC Windows où tourne iTunes (même réseau que Gladys, local uniquement, sans compte).

1. Lancez itunes-api sur le PC (port 8181 par défaut).
2. Dans l'onglet **Configuration**, saisissez l'adresse du PC et le port, puis enregistrez.
3. Cliquez sur **Tester la connexion**.

## Utilisation

Découvrez l'appareil **iTunes** : état de lecture, volume, sourdine, précédent/suivant, titre, artiste et album. Gladys l'interroge chaque minute et le rafraîchit juste après chaque commande.

## Scènes et tableaux de bord

- **Déclencheurs** : _Morceau changé_ (variables `title`, `artist`, `album`) et _État de lecture changé_ (filtre lecture / pause / arrêt).
- **Actions** : _Contrôler la lecture_ (lecture, pause, suivant, précédent), _Régler le volume_ (0-100) et _Lancer une liste de lecture_ (par son nom).
- **Widget** : _iTunes en cours_ affiche l'état, le morceau et le volume, avec les boutons précédent / lecture / pause / suivant.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-apple-itunes/issues).
