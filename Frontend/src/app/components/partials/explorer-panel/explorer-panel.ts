import { Component } from '@angular/core';

interface NavigationItem {
  label: string;
  icon: string;
  iconSrc?: string;
  children?: string[];
}

@Component({
  imports: [],
  selector: 'app-explorer-panel',
  styleUrl: './explorer-panel.css',
  templateUrl: './explorer-panel.html',
})
export class ExplorerPanel {
  isExpanded = false;
  activeItem = 'Reports';
  private openGroups = new Set<string>(['Reports']);

  // Set to '/your-logo.svg' when you add a logo file under Frontend/public.
  readonly logoSrc: string | null = null;

  readonly items: NavigationItem[] = [
    { label: 'Dashboard', icon: '', iconSrc: '/icons/dashboard-outline-badged.svg' },
    {
      label: 'Offerings',
      icon: '',
      iconSrc: '/icons/offering.svg',
      children: ['Courses', 'Programs'],
    },
    {
      label: 'Test Portal',
      icon: '',
      iconSrc: '/icons/testPortral.svg',
      children: ['Tests', 'Results'],
    },
    {
      label: 'Reports',
      icon: '',
      iconSrc: '/icons/reports.svg',
      children: ['Sales', 'Orders', 'Users'],
    },
    {
      label: 'Marketing',
      icon: '',
      iconSrc: '/icons/marketing.svg',
      children: ['Campaigns', 'Announcements'],
    },
    {
      label: 'Support',
      icon: '',
      iconSrc: '/icons/support.svg',
      children: ['Help Center', 'Contact Support'],
    },
    {
      label: 'Settings',
      icon: '',
      iconSrc: '/icons/settings.svg',
      children: ['Profile', 'Preferences'],
    },
    { label: 'Custom Sections', icon: '⌘', children: ['Manage Sections'] },
  ];

  expand(): void {
    this.isExpanded = true;
  }

  collapse(): void {
    this.isExpanded = false;
  }

  isGroupOpen(label: string): boolean {
    return this.openGroups.has(label);
  }

  select(item: NavigationItem): void {
    if (!this.isExpanded) this.expand();
    this.activeItem = item.label;
    if (item.children) {
      if (this.openGroups.has(item.label)) this.openGroups.delete(item.label);
      else this.openGroups.add(item.label);
    }
  }

  selectChild(label: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activeItem = label;
  }
}
