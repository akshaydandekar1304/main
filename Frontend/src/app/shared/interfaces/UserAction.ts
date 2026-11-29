import type { actionIcons } from '../action-icons';

export interface UserAction {
  label: string;
  icon: keyof typeof actionIcons;
  action?: 'details' | 'enabled';
}
