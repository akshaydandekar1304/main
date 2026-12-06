import type { actionIcons } from '../shared/action-icons';

export interface UserAction {
  label: string;
  icon: keyof typeof actionIcons;
  action?: 'details' | 'enabled';
}
