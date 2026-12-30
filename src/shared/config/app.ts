import appConfig from '../../../app.json';
import type { TabName } from './tabs';

export const APP_NAME = appConfig.expo.name;
export const APP_VERSION = appConfig.expo.version;
export const MAX_SAVED_ACCOUNTS = 10;
export const SUPPORT_EMAIL = 'srmapi.dev@gmail.com';
export const SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL ?? 'https://srmapi.mrpan.in';
export const REPOSITORY_URL = 'https://github.com/StoreVia/Srmapi-Native';

export const TOP_CARD_BUTTON: { enabled: boolean; page: Exclude<TabName, 'insights'> } = {
  enabled: true,
  page: 'files'
};