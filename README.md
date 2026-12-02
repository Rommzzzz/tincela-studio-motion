# Studio motion design de Tincela

Le moteur de motion design réservé aux abonnés de [Tincela](https://tincela.com), chiffré.

Ton IA l'installe pour toi : elle demande la clé et la licence du jour à Tincela (outil `studio_motion` du connecteur),
puis :

```bash
git clone --depth 1 <ce dépôt> ~/studio-motion-paquets/depot
node ~/studio-motion-paquets/depot/ouvrir.mjs <version> <clé>
```

Sans abonnement à jour, il n'y a ni clé ni licence, et le studio ne démarre pas.
