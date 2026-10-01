import type { AuthorPage } from '../types';
import { johnGottman } from './john-gottman';
import { marshallRosenberg } from './marshall-rosenberg';
import { samanthaJoel } from './samantha-joel';
import { guyBodenmann } from './guy-bodenmann';
import { breneBrown } from './brene-brown';
import { johnBowlby } from './john-bowlby';
import { maryAinsworth } from './mary-ainsworth';
import { hazanShaver } from './cindy-hazan-phillip-shaver';
import { echelleEcrR } from './echelle-ecr-r';
import { levineHeller } from './amir-levine-rachel-heller';
import { sueJohnson } from './sue-johnson';
import { garyChapman } from './gary-chapman';
import { robertSternberg } from './robert-sternberg';
import { arthurAron } from './arthur-aron';
import { helenFisher } from './helen-fisher';
import { estherPerel } from './esther-perel';
import { rosemaryBasson } from './rosemary-basson';
import { emilyNagoski } from './emily-nagoski';
import { davidSchnarch } from './david-schnarch';

/**
 * Pages auteur en anglais. Même `slug` que la page française.
 * Un slug absent ici serait servi en français (voir getAuthorPage dans ../index.ts).
 */
export const authorPagesEn: AuthorPage[] = [
  johnGottman,
  marshallRosenberg,
  johnBowlby,
  maryAinsworth,
  hazanShaver,
  echelleEcrR,
  sueJohnson,
  levineHeller,
  garyChapman,
  estherPerel,
  rosemaryBasson,
  emilyNagoski,
  davidSchnarch,
  robertSternberg,
  helenFisher,
  guyBodenmann,
  breneBrown,
  arthurAron,
  samanthaJoel,
];
