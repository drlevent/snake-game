import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const GRID_SIZE = 25; // Number of cells in a row/column
export const CELL_SIZE = Math.floor(width * 0.9 / GRID_SIZE);
export const BOARD_SIZE = CELL_SIZE * GRID_SIZE;
export const GAME_SPEED = 100; // ms
