import { aurora } from './aurora';
import { riviera } from './riviera';
import { starlite } from './starlite';
import type { Theme } from './types';

/** Themes offered on the postcards. The first is the default. Leave one in the list to hide the picker. */
export const THEMES: Theme[] = [starlite, riviera, aurora];

export type { Theme };
