import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppearanceStore } from './appearance';
import { LocalStore } from './localStore';
export type { Person } from './model';
export const localStore = new LocalStore(AsyncStorage);
export const appearanceStore = new AppearanceStore(AsyncStorage);
