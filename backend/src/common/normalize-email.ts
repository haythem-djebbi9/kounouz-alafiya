import { Transform } from 'class-transformer';

/**
 * Une adresse e-mail est la même quelle que soit sa casse : « Client@… » (la
 * majuscule qu'ajoute un clavier de téléphone) et « client@… » désignent le même
 * compte. À poser sur tout champ e-mail qui identifie un compte, à la création
 * comme à la connexion : sinon un compte enregistré d'une façon devient
 * introuvable de l'autre.
 */
export const NormalizeEmail = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));
